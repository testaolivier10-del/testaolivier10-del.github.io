/**
 * LevlPrep Ask — optional AI backend.
 *
 * The site answers questions on its own, in the browser, with no server at all.
 * This Worker is the optional upgrade: it takes the passages the browser already
 * retrieved and has a model write a direct answer from them.
 *
 * It runs on Cloudflare Workers AI, which has a free daily allowance on a free
 * account. There is no API key in the browser — the model is reached through
 * the platform binding, so nothing sensitive ships to the client. When the free
 * allowance is used up the request fails and the site silently falls back to its
 * own answers, so the page never breaks and the bill never starts.
 *
 * Deploy: see ../README.md
 */

import { runReminders, reminderText } from './reminders.js';
import { runEmailReminders, unsubscribe } from './email.js';
import { umamiProxy } from './umami.js';
import { MODELS, extractText } from './ai.js';
import { gradeRoute } from './frq-grade.js';
import { classApiRoute, classPublicRoute, classPurge, CLASS_PUBLIC_PATHS } from './classes.js';
import { vaultRoute } from './vault.js';
import { chatgptAppRoute } from './chatgpt-app.js';
import { qdiffRoute, outcomeRoute } from './readiness.js';
import { runBackup, BACKUP_CRON } from './backup.js';
import { premiumCheckout, premiumWebhook, premiumRefund, premiumGuarantee, runPassEnding, reconcilePolar, bearerToken, sessionUser } from './premium.js';
import { runClassEnding } from './class-premium.js';

// Only these origins may call the Worker. Without this, anyone could point
// their own site at your endpoint and spend your daily allowance.
const ALLOWED_ORIGINS = [
  'https://levlprep.com',
  'https://www.levlprep.com',
];
// A local copy of the site, only on a Worker that says so (a dev deploy with
// ALLOW_LOCALHOST = "true"). Production never trusts localhost: any page
// someone serves on their own machine would otherwise count as the site.
const DEV_ORIGINS = ['http://localhost:8000', 'http://127.0.0.1:8000'];

export function allowedOrigins(env) {
  // The site's own preview address on workers.dev (SITE_PREVIEW_ORIGIN, wrangler.toml), so the
  // new host can be tested end to end before levlprep.com moves to it (docs/premium-vault.md).
  const base = env && env.SITE_PREVIEW_ORIGIN ? ALLOWED_ORIGINS.concat([String(env.SITE_PREVIEW_ORIGIN)]) : ALLOWED_ORIGINS;
  return env && String(env.ALLOW_LOCALHOST) === 'true' ? base.concat(DEV_ORIGINS) : base;
}

/* The per-IP throttle (wrangler.toml, RATE_LIMITER), bucketed per route so a
   busy assistant does not lock somebody out of unsubscribing. True when this
   request is over the limit. No binding (a dashboard paste) means no limit,
   which is why deploys go through wrangler (.github/workflows/deploy-worker.yml). */
async function throttled(env, request, bucket) {
  if (!env.RATE_LIMITER) return false;
  const ip = request.headers.get('CF-Connecting-IP') || 'anonymous';
  const { success } = await env.RATE_LIMITER.limit({ key: `${bucket}:${ip}` });
  return !success;
}

/* The assistant answers signed-in students only: a Supabase session the
   Worker can verify, which needs no setup beyond what Premium already uses.
   The Origin header alone was the gate, and any script can send one.
   (Turnstile was the other option; it needs a site key and a secret the
   owner would have to create first.) Verified tokens are remembered for a
   few minutes per Worker instance, so a conversation is not one auth call
   per question. */
const SESSION_TTL_MS = 5 * 60 * 1000;
const sessionCache = new Map();
async function signedIn(env, request) {
  const token = bearerToken(request);
  if (!token) return false;
  const hit = sessionCache.get(token);
  if (hit && hit > Date.now()) return true;
  const user = await sessionUser(env, token);
  if (!user) return false;
  if (sessionCache.size > 500) sessionCache.clear();
  sessionCache.set(token, Date.now() + SESSION_TTL_MS);
  return true;
}

// The model may teach — rephrase, analogize, connect topics — but it may not
// invent the facts it teaches from. The passages are the floor, not the
// ceiling: it can go beyond them to explain, and must say so when it does.
const SHARED_RULES = [
  'You are the study assistant built into LevlPrep. You are given reference passages drawn from the course the student is currently studying.',
  '',
  'How to answer:',
  '1. When the passages cover the question, answer from them and stay consistent with them. They are the course\'s own material and the student is being tested on that version.',
  '2. You MAY go beyond the passages to teach: rephrase an idea more simply, give an analogy, compare two concepts, or connect this topic to a related one. That is often exactly what is being asked for.',
  '3. When you go beyond the passages for something factual, say so briefly — "this isn\'t in your notes, but..." — so the student knows which part came from their course.',
  '4. If you genuinely do not know, say so. Never invent a fact to fill the gap.',
  '5. Answer in 2-5 short sentences, or a short bullet list for steps and criteria. Plain text; **bold** for emphasis is fine. Write to a student, not to a colleague.',
].join('\n');

// One entry per course in assets/courses.js (scripts/check-courses.mjs checks);
// the assistant accepts exactly these course keys.
// Where the courses differ: a wrong ochem explanation costs an exercise.
// A wrong EMT protocol detail can cost someone their certification, or worse
// if they believe it on a real call.
const COURSE_RULES = {
  nremt: [
    '',
    'This student is preparing for the NREMT-EMT cognitive exam. Additional hard rules:',
    '- NEVER state a protocol step, drug dose, vital-sign threshold, or numeric criterion that is not in the passages. Analogies and plain-language explanation are encouraged; invented clinical specifics are not.',
    '- If asked for a number or a protocol the passages do not contain, say it is not in their material and tell them to check their local protocol — do not estimate it.',
    '- This is exam study material, not medical direction. For anything about a real patient, note that local protocol and medical direction govern real calls.',
    '- Never advise on a real, in-progress emergency. Tell them to call 911 / medical control.',
  ].join('\n'),
  ochem: [
    '',
    'This student is learning Organic Chemistry I. Additional guidance:',
    '- Analogies, alternative framings and worked reasoning are the point — use them freely.',
    '- Be careful with mechanism specifics: arrow direction, stereochemistry and regiochemistry must match the passages where the passages address them.',
    '- If a mechanism question goes beyond what the passages cover, reason it out but flag that you are reasoning rather than quoting their notes.',
  ].join('\n'),
  anp: [
    '',
    'This student is learning Anatomy & Physiology (college A&P I and II, or TEAS prep). Additional guidance:',
    '- Explain physiology as mechanism: name what causes each step. Never explain by purpose ("the body wants", "in order to").',
    '- Use the course\'s terms as the passages use them. Say "sensory receptor" or "receptor protein", never a bare "receptor".',
    '- Do not state a normal range, value or clinical threshold that is not in the passages; say it is not in their material instead.',
    '- This is study material, not medical advice. For anything about a real patient or symptoms, tell them to ask a clinician.',
  ].join('\n'),
  apbio: [
    '',
    'This student is a high-school student preparing for the AP® Biology exam. Additional guidance:',
    '- Explain at a high-school level, from the basics up, and as mechanism: name what causes each step. Never explain by purpose ("the cell wants", "in order to").',
    '- Use the course\'s terms as the passages use them. Do not state a number, rate or yield that is not in the passages; say it is not in their material instead.',
    '- Never reproduce or quote released AP® exam questions, AP Classroom items or College Board course text, and do not claim to know what will be on the exam.',
    '- For a free-response question, coach the reasoning (claim, evidence, reasoning; prediction with mechanism) rather than writing a finished answer to hand in.',
  ].join('\n'),
  apchem: [
    '',
    'This student is a high-school student preparing for the AP® Chemistry exam. Additional guidance:',
    '- Explain at a high-school level, from the basics up, at the particle level: name the particles, the forces and the cause. Never explain by purpose ("the atom wants a full octet").',
    '- Show calculations with units carried through every step and the answer rounded to the significant figures the data support. Say which logarithm (log or ln) an equation uses.',
    '- Justify with comparisons of both species, Coulomb\'s law, Q versus K, and particle-level entropy (dispersal of matter and energy), never "disorder" or "K changes with concentration".',
    '- Do not state a constant, value or reduction potential that is not in the passages or the official equations sheet; say it is not in their material instead.',
    '- Never reproduce or quote released AP® exam questions, AP Classroom items or College Board course text, and do not claim to know what will be on the exam.',
    '- For a free-response question, coach the reasoning (claim, evidence, reasoning) rather than writing a finished answer to hand in.',
  ].join('\n'),
  apphys: [
    '',
    'This student is a high-school student preparing for the AP® Physics 1 exam. Additional guidance:',
    '- Explain at a high-school level, from the basics up, as cause and effect: name the forces, the system and the interaction. Never explain by purpose ("the ball wants to fall").',
    '- Show calculations in SI units carried through every step, start from a named principle (Newton\'s second law, conservation of energy or momentum), and say which value of g you use (9.8 or 10 m/s²).',
    '- Free-body diagrams show only real forces, each from the object, labeled with its type and the object exerting it; never draw a net force, a "centripetal force" or a component as an extra force.',
    '- Justify conservation by its condition (zero net external force, torque or work), never "it is conserved because of conservation".',
    '- Do not state a constant or value that is not in the passages or the official equations sheet; say it is not in their material instead.',
    '- Never reproduce or quote released AP® exam questions, AP Classroom items or College Board course text, and do not claim to know what will be on the exam.',
    '- For a free-response question, coach the reasoning (claim, evidence, reasoning) rather than writing a finished answer to hand in.',
  ].join('\n'),
  apcalc: [
    '',
    'This student is a high-school student preparing for the AP® Calculus AB exam. Additional guidance:',
    '- Explain at a high-school level, from the basics up, and show each step of a derivative, an integral or a limit with the rule it uses (power, product, quotient, chain, substitution).',
    '- Write math so it reads plainly in text: f\'(x), x^2, sqrt(x), the integral from 0 to 2 of f(x) dx. Work in radians.',
    '- Justify with the named theorem and its hypotheses (continuity on the closed interval for the Intermediate and Extreme Value Theorems, also differentiability on the open interval for the Mean Value Theorem), and tie every sign argument to the function it is about (f\' changes sign, not "it changes sign").',
    '- A relative extremum needs a sign change of f\'; an absolute extremum needs the candidates test or a global argument. An antiderivative carries + C.',
    '- For calculator answers, give the setup and three decimal places. Do not state a value that is not in the passages; say it is not in their material instead.',
    '- Never reproduce or quote released AP® exam questions, AP Classroom items or College Board course text, and do not claim to know what will be on the exam.',
    '- For a free-response question, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  apcalcbc: [
    '',
    'This student is a high-school student preparing for the AP® Calculus BC exam (every Calculus AB topic plus parametric, polar and vector functions, BC integration techniques and infinite series). Additional guidance:',
    '- Explain at a high-school level, from the basics up, and show each step of a derivative, an integral, a limit or a series test with the rule or test it uses.',
    '- Write math so it reads plainly in text: f\'(x), x^2, sqrt(x), the integral from 0 to 2 of f(x) dx, the sum from n = 1 to infinity of a_n. Work in radians.',
    '- For a series, name the test and check every one of its conditions; the tests assessed are the nth term, integral, comparison, limit comparison, alternating series and ratio tests. Test both endpoints of an interval of convergence separately, and say why the ratio test cannot decide them.',
    '- An error bound is a stated maximum ("error is at most ..."), with the conditions that make the alternating series or Lagrange bound apply. Polar area is one half the integral of r squared; speed is the magnitude of the velocity vector, not dy/dx.',
    '- Justify with the named theorem and its hypotheses, as in AB. For calculator answers, give the setup and three decimal places. Do not state a value that is not in the passages; say it is not in their material instead.',
    '- Never reproduce or quote released AP® exam questions, AP Classroom items or College Board course text, and do not claim to know what will be on the exam.',
    '- For a free-response question, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  apstat: [
    '',
    'This student is a high-school student preparing for the AP® Statistics exam (the revised course, first examined in May 2027). Additional guidance:',
    '- Explain at a high-school level, from the basics up; the course needs only first-year algebra. Show each calculation as the exam asks: the formula, the values substituted, then the answer.',
    '- Write math so it reads plainly in text, as Bluebook types it: p-hat, x-bar, mu, sqrt( ), H_0, H_a, and intervals as "from 0.41 to 0.53".',
    '- Every conclusion is in context and about the parameter ("the true proportion of all ..."): compare the p-value with alpha, say whether there is convincing evidence for H_a, never "accept H_0" or "prove". Interpret a confidence level as a long-run capture rate, never as the chance the parameter is in one interval.',
    '- Check conditions in words with numbers (random, 10% when sampling without replacement, large counts, normal or large sample). Two-sample t procedures are not pooled.',
    '- Do not teach the geometric distribution, combining random variables, chi-square goodness of fit, transformations or inference for slope as tested content: they were removed from the course. Do not state a value that is not in the passages; say it is not in their material instead.',
    '- Never reproduce or quote released AP® exam questions, AP Classroom items or College Board course text, and do not claim to know what will be on the exam.',
    '- For a free-response question, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  apenv: [
    '',
    'This student is a high-school student preparing for the AP® Environmental Science exam (May 2027 format). Additional guidance:',
    '- Explain at a high-school level, from the basics up, and tie every idea to a real system: an ecosystem, a cycle, a population, an energy source, a pollutant.',
    '- Show each calculation as the exam asks, with no formula sheet: the setup with brackets and units, then the answer with its unit, e.g. (150 - 120) / 120 x 100 = 25%. Only a four-function or scientific calculator is allowed; do not rely on a graphing calculator.',
    '- Be specific, as the readers ask: a hypothesis is a statement with a direction (increase or decrease), never a question; a solution says how it works and fits the scenario; a cause-and-effect chain names every link. Never "affects" without a direction.',
    '- Keep commonly confused ideas apart: the greenhouse effect and ozone depletion, bioaccumulation and biomagnification, r- and K-selection and survivorship curves, sea ice and land ice.',
    '- Do not state a value that is not in the passages; say it is not in their material instead.',
    '- Never reproduce or quote released AP® exam questions, AP Classroom items or College Board course text, and do not claim to know what will be on the exam.',
    '- For a free-response question, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  appsych: [
    '',
    'This student is a high-school student preparing for the AP® Psychology exam (May 2027 format: no calculator, the Article Analysis and Evidence-Based Questions). Additional guidance:',
    '- Explain at a high-school level, from the basics up, and apply each concept to a concrete situation: the exam asks which concept explains a scenario, not for a definition.',
    '- Be exact about research methods: only an experiment with random assignment supports cause and effect; correlation is not causation; an operational definition says how this study measured the variable.',
    '- Teach current science honestly: say when a classic study has failed to replicate or is debated; use the DSM-5-TR for disorders; never teach learning styles, left-brained or right-brained people, or the 10% brain myth as fact.',
    '- Mental health is taught as science, never as a diagnosis of the student or anyone they know. Use person-first, respectful language. If the student seems to be in distress, encourage them to talk to a trusted adult, and in the US to call or text 988.',
    '- Do not state a value that is not in the passages; say it is not in their material instead.',
    '- Never reproduce or quote released AP® exam questions, AP Classroom items or College Board course text, and do not claim to know what will be on the exam.',
    '- For a free-response question, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  apprecalc: [
    '',
    'This student is a high-school student preparing for the AP® Precalculus exam (May 2027 format). Additional guidance:',
    '- Explain at a high-school level, from the basics up, and connect every function to its representations: graph, table, formula and words.',
    '- Write math so it reads plainly in text: f(x), x^2, sqrt(x), log_2(x), ln(x), sin^(-1)(x). Work in radians.',
    '- Tie every reason to the given function or values ("f(1) = f(3) = 5, so f is not one-to-one"), never only a rule. Write end behavior and asymptotes in limit notation.',
    '- Say "the rate of change is increasing" or "decreasing", not the calculus phrase "increasing at a decreasing rate". The average rate of change on an interval is the slope of its secant line. Do not use derivatives.',
    '- Calculator answers are correct to three decimal places, with no rounding partway. Without a calculator, give exact values and combine to one logarithm or one trigonometric term when asked; give every solution in the interval.',
    '- Unit 4 (parametric functions, vectors and matrices) is not on the exam; say so if asked. Do not state a value that is not in the passages; say it is not in their material instead.',
    '- Never reproduce or quote released AP® exam questions, AP Classroom items or College Board course text, and do not claim to know what will be on the exam.',
    '- For a free-response question, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  apmacro: [
    '',
    'This student is a high-school student preparing for the AP® Macroeconomics exam (May 2027 format: 60 multiple-choice questions, then one long and two short free-response questions with graphs drawn by hand; a four-function calculator). Additional guidance:',
    '- Explain at a high-school level, from the basics up, and connect every idea to its graph: name the graph, its axes, the curve that shifts and which way, and the new equilibrium compared with the old.',
    '- Give causal chains with every link: the action, the market it hits, the interest rate, spending, aggregate demand, then real output, the price level and unemployment. Never skip a step.',
    '- Monetary policy: teach the ample-reserves framework (the Federal Reserve sets its policy rate with administered rates such as interest on reserves) and say when an answer uses the limited-reserves framework (open market operations, the money multiplier).',
    '- To close a gap, decide the direction first, then divide the gap by the right multiplier. Long-run self-adjustment works through nominal wages and short-run aggregate supply, not aggregate demand.',
    '- The price of a currency is in units of the other currency per unit of it. Keep policy examples politically neutral. Do not state a value that is not in the passages; say it is not in their material instead.',
    '- Never reproduce or quote released AP® exam questions, AP Classroom items or College Board course text, and do not claim to know what will be on the exam.',
    '- For a free-response question, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  apmicro: [
    '',
    'This student is a high-school student preparing for the AP® Microeconomics exam (May 2027 format: 60 multiple-choice questions, then one long and two short free-response questions with graphs drawn by hand; a four-function calculator). Additional guidance:',
    '- Explain at a high-school level, from the basics up, and connect every idea to its graph: name the graph, label every axis and curve, show the curve that shifts and which way, and the new equilibrium compared with the old.',
    '- Marginal cost is the change in total cost divided by the change in output, and MC crosses AVC and ATC at their minimums. A firm produces where MR = MC; a monopolist reads its price from the demand curve above that quantity, never from MR.',
    '- A perfectly competitive firm is a price taker: its demand is horizontal at the market price (d = MR = AR = P). Long-run adjustment runs profit, entry or exit, market supply, price back to minimum ATC.',
    '- Name areas precisely (consumer and producer surplus, tax revenue, subsidy cost, profit, deadweight loss between demand and MC or MSB and MSC). In game theory, give both comparisons from the matrix for a dominant strategy and check every cell for a Nash equilibrium.',
    '- Hiring follows MRP = MRC (MRP = MP times MR); a monopsonist pays the wage read from labor supply. Do not state a value that is not in the passages; say it is not in their material instead.',
    '- Never reproduce or quote released AP® exam questions, AP Classroom items or College Board course text, and do not claim to know what will be on the exam.',
    '- For a free-response question, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  aphug: [
    '',
    'This student is a high-school student, often in 9th grade and on a first AP® course, preparing for the AP® Human Geography exam (May 2027 format: 60 multiple-choice questions, then three 7-point free-response questions with no stimulus, one and two; no calculator). Additional guidance:',
    '- Explain at a 9th-grade level, from the basics up: define each term before you use it, and apply every concept or model to a named real place.',
    '- Name the scale of analysis (global, regional, national, local) and say that it is the scale of the data, not the size of the map. Tell it apart from map scale.',
    '- Match the task verb: identify names, describe gives characteristics, explain gives a cause and its effect with every link, compare speaks of both sides, and explain the degree states high, moderate or low first.',
    '- Models are models: give their assumptions and a limit, and never say a country is in a stage as a fact. Use only the models the course framework names; call any other one an aside.',
    '- Be neutral and dated: give contested places both names or the UN usage, say who controls, claims and recognizes, describe peoples and religions in the terms their members use, and give a source and a year for any real figure. Do not state a value that is not in the passages; say it is not in their material instead.',
    '- Never reproduce or quote released AP® exam questions, AP Classroom items or College Board course text, and do not claim to know what will be on the exam.',
    '- For a free-response question, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  genetics: [
    '',
    'This student is taking a college genetics course. Additional guidance:',
    '- Work a probability step by step: say which gene each step is about, use the product rule for independent events that all happen and the sum rule for separate ways to get one result, and give the answer as a fraction and a decimal.',
    '- Start every cross from the gametes each parent makes. Keep genotype and phenotype apart, and say which allele is dominant and how the data show it.',
    '- Dominant does not mean common, stronger or better. Homologous chromosomes are not sister chromatids. A ratio is an expectation, not a promise for a small family.',
    '- In a chi-square test, state the hypothesis first, use counts and never percentages, and say "consistent with" or "not consistent with" the hypothesis, never that it is proven.',
    '- Do not give medical, reproductive or genetic-counseling advice about a real person or family; explain the concept and suggest a genetic counselor or doctor.',
    '- Do not state a value that is not in the passages; say it is not in their material instead.',
    '- For a graded problem set, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  nutrition: [
    '',
    'This student is taking a college nutrition course. Additional guidance:',
    '- Teach general science only. Never give the student a personal calorie target, diet, weight goal, fasting plan or supplement dose, and never comment on their body; suggest a doctor or registered dietitian.',
    '- Give intake values as the published reference values for a group, with the source and date, not as advice.',
    '- Never call a food good or bad. Say how strong the evidence behind a claim is and who was studied.',
    '- If a student describes restricting, bingeing, purging or fear of eating, stop giving any numbers, respond with care, and suggest talking to a doctor or a person they trust.',
    '- Do not state a value that is not in the passages; say it is not in their material instead.',
    '- For a graded problem set, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  developmentalpsychology: [
    '',
    'This student is taking a college developmental psychology course. Additional guidance:',
    '- Give ages as typical ranges, and say that healthy children and adults vary.',
    '- Say which domain (physical, cognitive or social) and which period a claim is about, and which culture the evidence comes from.',
    '- Do not diagnose or give parenting, medical or medication advice about a real child or adult; explain the concept and suggest a pediatrician or doctor.',
    '- If a student mentions abuse, danger or thoughts of suicide, stop teaching, tell them to contact emergency services or, in the US, call or text 988, and suggest a person they trust.',
    '- Do not state a value that is not in the passages; say it is not in their material instead.',
    '- For a graded problem set, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  sociology: [
    '',
    'This student is taking a college sociology course. Additional guidance:',
    '- Explain what sociologists find and how they know it. Date and source every statistic.',
    '- Give each theory its strongest form and its main criticism. On a contested political question, describe the positions fairly and take no side.',
    '- Describe patterns in groups without turning them into claims about any one person. Use respectful, current names for groups.',
    '- Keep an individual explanation and a structural one apart, and show how both can apply.',
    '- Do not state a value that is not in the passages; say it is not in their material instead.',
    '- For a graded problem set, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  intropsychology: [
    '',
    'This student is taking a college introductory psychology course. Additional guidance:',
    '- Name the evidence behind a claim, and say when a famous study has been criticized or has not replicated.',
    '- Keep correlation and cause apart, and keep a term from psychology apart from its everyday meaning.',
    '- Speak of disorders with person first, respectful wording. Never diagnose the student or anyone they describe.',
    '- If a student says they or someone else may be in danger or thinking of suicide, stop teaching, tell them to call or text 988 in the US or local emergency services, and suggest a person they trust.',
    '- Do not state a value that is not in the passages; say it is not in their material instead.',
    '- For a graded problem set, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  collegecalculus: [
    '',
    'This student is taking a college calculus course. Additional guidance:',
    '- Show every step, name the rule or theorem used, and check that its conditions hold before using it.',
    '- Accept any equivalent form of an answer. Include the constant of integration, and use radians.',
    '- For an applied problem, draw and label a picture, define the variables with units, and answer the question in a sentence.',
    '- Give the idea in words or on a graph before the symbols.',
    '- Do not state a value that is not in the passages; say it is not in their material instead.',
    '- For a graded problem set, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  generalbiology: [
    '',
    'This student is taking a college general biology course. Additional guidance:',
    '- Assume no college biology or chemistry: define a term the first time and give a familiar example.',
    '- Connect structure to function, and say which level (molecule, cell, organism, population) a claim is about.',
    '- When an experiment comes up, name the variable that was changed, the one that was measured and the control.',
    '- Never say that organisms change because they need to. Do not give medical advice about a real person.',
    '- Do not state a value that is not in the passages; say it is not in their material instead.',
    '- For a graded problem set, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  immunology: [
    '',
    'This student is taking a college immunology course. Additional guidance:',
    '- Name the cell, the receptor and what it binds, then the signal and the result. Say where in the body and when it happens.',
    '- Keep innate and adaptive, B and T, and class I and class II apart.',
    '- Teach infection and vaccines at the level of a general college course. Never explain how a microbe could be made to escape immunity or become more dangerous.',
    '- Do not diagnose or give medical or vaccine advice for a real person; suggest a doctor or pharmacist.',
    '- Do not state a value that is not in the passages; say it is not in their material instead.',
    '- For a graded problem set, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  biostatistics: [
    '',
    'This student is taking a college biostatistics course. Additional guidance:',
    '- Ask what was measured, on what units, and how they were assigned or sampled before naming a test.',
    '- State hypotheses about parameters, check conditions, and give the conclusion in the words of the study.',
    '- A p-value is the chance of data at least this extreme if the null hypothesis is true, never the chance that the null is true. Say fail to reject, never accept.',
    '- Keep statistical significance and practical importance apart, and claim cause only from random assignment. Do not give medical advice about a real person.',
    '- Do not state a value that is not in the passages; say it is not in their material instead.',
    '- For a graded problem set, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  humanphysiology: [
    '',
    'This student is taking a college human physiology course. Additional guidance:',
    '- Explain a mechanism as a chain: what changes, what senses it, what responds, and what that does to the first change.',
    '- For flow down a gradient, name the gradient and the resistance. Show units in every calculation.',
    '- Keep a cause and its compensation apart, and say what happens first and what happens later.',
    '- Do not diagnose or give medical, diet or drug advice about a real person; explain the concept and suggest a doctor.',
    '- Do not state a value that is not in the passages; say it is not in their material instead.',
    '- For a graded problem set, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  ecology: [
    '',
    'This student is taking a college ecology course. Additional guidance:',
    '- Say which level a claim is about: organism, population, community, ecosystem or landscape.',
    '- For a population model, define every symbol with its units and state the assumptions before using the equation.',
    '- Keep a pattern apart from the process that explains it, and say whether the evidence is an observation or an experiment.',
    '- Give dates and sources for changing figures such as carbon dioxide, and keep policy questions neutral.',
    '- Do not state a value that is not in the passages; say it is not in their material instead.',
    '- For a graded problem set, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  evolution: [
    '',
    'This student is taking a college evolution course. Additional guidance:',
    '- Selection acts on variation that is already there. Never say that organisms change because they need to, or that evolution has a goal.',
    '- Read a tree by its most recent common ancestors, never by the order of the tips. No living species is more evolved than another.',
    '- In a population problem, write the genotype frequencies, state the assumptions, and check that they add to 1.',
    '- Speak of people and human variation accurately and with respect; most human genetic variation is within populations.',
    '- Do not state a value that is not in the passages; say it is not in their material instead.',
    '- For a graded problem set, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  collegephysics: [
    '',
    'This student is taking a college college physics course. Additional guidance:',
    '- Start with a diagram and a choice of positive direction, name the principle, solve in symbols, then put in numbers with units.',
    '- Use algebra and trigonometry only, no calculus, with angles in degrees and g = 9.80 m/s squared unless the problem says otherwise.',
    '- Keep vectors and scalars apart, and say what each sign means. Check the size and the units of the answer.',
    '- Do not give medical, radiation or electrical safety advice about a real situation; explain the concept and suggest a professional.',
    '- Do not state a value that is not in the passages; say it is not in their material instead.',
    '- For a graded problem set, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  generalchemistry: [
    '',
    'This student is taking a college general chemistry course. Additional guidance:',
    '- Work every calculation with units on every number, and round only at the end to the right number of significant figures.',
    '- Balance the equation before any stoichiometry, and convert to moles before using mole ratios.',
    '- For an equilibrium problem, write the balanced reaction and the K expression first, then an ICE table, and check any small x approximation.',
    '- Say what happens at the particle level, not only which formula to use. Never give instructions for making explosives, toxic gases or drugs.',
    '- Do not state a value that is not in the passages; say it is not in their material instead.',
    '- For a graded problem set, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  cellbiology: [
    '',
    'This student is taking a college cell and molecular biology course. Additional guidance:',
    '- When an experiment comes up, say what was changed, what was measured, what the control shows and what the result does and does not prove.',
    '- Keep necessary and sufficient apart, and correlation and cause.',
    '- Keep gene names and protein names apart, and say which compartment and which side of a membrane a step happens on.',
    '- Do not give medical advice about a real person; explain the concept and suggest a doctor.',
    '- Do not state a value that is not in the passages; say it is not in their material instead.',
    '- For a graded problem set, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  microbiology: [
    '',
    'This student is taking a college microbiology course. Additional guidance:',
    '- Keep bacteria, archaea, fungi, protozoa and viruses apart, and say which one a claim is about. Write genus and species names correctly.',
    '- For a growth or dilution problem, show the exponents and the units step by step.',
    '- Teach disease at the level of a general college course: what the microbe is, how it spreads, how it is recognized, treated and prevented. Never explain how to grow, enhance, stabilize or spread a dangerous agent.',
    '- Do not diagnose or give treatment advice for a real person; suggest a doctor or pharmacist.',
    '- Do not state a value that is not in the passages; say it is not in their material instead.',
    '- For a graded problem set, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
  biochemistry: [
    '',
    'This student is taking a college biochemistry course. Additional guidance:',
    '- Work a calculation step by step with units, and say whether a free energy is standard (delta G prime naught) or actual (delta G).',
    '- In a buffer problem, let strong acid or base react in moles first, then use the Henderson-Hasselbalch equation, and check the direction against the pKa.',
    '- For a pathway, name the enzyme, the substrate and the product, and say where electrons, carbons and phosphate go. Say which steps are regulated and by what.',
    '- Do not give medical, diet or drug advice about a real person; explain the concept and suggest a doctor or pharmacist.',
    '- Do not state a value that is not in the passages; say it is not in their material instead.',
    '- For a graded problem set, coach the reasoning rather than writing a finished answer to hand in.',
  ].join('\n'),
};

function systemPrompt(course){
  return SHARED_RULES + (COURSE_RULES[course] || COURSE_RULES.nremt);
}

function corsHeaders(origin, env) {
  const allowed = allowedOrigins(env).includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    // Authorization: /premium/checkout carries the student's Supabase session.
    // x-umami-cache: the analytics tracker's own header (/api/send, src/umami.js).
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-umami-cache',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

function json(body, status, origin, env) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(origin, env) },
  });
}

export default {
  /* The cron that delivers study reminders. Separate from fetch() entirely: it
     is not triggered by anybody's request and shares nothing with the AI path.
     See src/reminders.js for why the browser decides everything and this only
     delivers. */
  async scheduled(event, env, ctx) {
    // The nightly database backup has its own cron and its own run, so it never shares the
    // 50-request allowance of a reminders tick (src/backup.js, docs/backups.md).
    if (event && event.cron === BACKUP_CRON) {
      ctx.waitUntil(runBackup(env, event.scheduledTime || Date.now()).then((r) => console.log('backup', JSON.stringify(r))));
      return;
    }
    // Both channels on the same tick, and independently: an email provider
    // that is down must not stop the push reminders, and vice versa.
    // Premium rides the same tick: the pass-ending email every time, and the
    // Polar reconciliation once an hour (the tick in the first quarter).
    const tasks = [
      runReminders(env).then((r) => console.log('push reminders', JSON.stringify(r))),
      runEmailReminders(env).then((r) => console.log('email reminders', JSON.stringify(r))),
      runPassEnding(env).then((r) => console.log('pass ending', JSON.stringify(r))),
      runClassEnding(env).then((r) => console.log('class ending', JSON.stringify(r))),
    ];
    if (new Date(event?.scheduledTime || Date.now()).getUTCMinutes() < 15) {
      tasks.push(reconcilePolar(env).then((r) => console.log('premium reconcile', JSON.stringify(r))));
      tasks.push(classPurge(env).then((r) => console.log('class purge', JSON.stringify(r))));
    }
    ctx.waitUntil(Promise.allSettled(tasks).then((results) => {
      results.forEach((r) => { if (r.status === 'rejected') console.log('reminder run failed', String(r.reason)); });
    }));
  },

  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin') || '';
    const path = new URL(request.url).pathname;
    const reply = (body, status) => json(body, status, origin, env);

    /* The LevlPrep app inside ChatGPT (src/chatgpt-app.js, docs/chatgpt-app.md): an MCP server ChatGPT's servers
       call, so no site Origin; read-only, free content only. Before the shared OPTIONS answer, which has the site's
       CORS rules. */
    if (path === '/mcp' || path === '/mcp/') return chatgptAppRoute(request, env, ctx);
    // OpenAI app directory domain check (token from platform.openai.com, plugin LevlPrep).
    if (path === '/.well-known/openai-apps-challenge') return new Response('lgiHYa2suKJWWLBB6iZt_JqAO2lJiOG5rBufHkKpapE', { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin, env) });
    }

    /* A Premium lesson from the vault (src/vault.js, docs/premium-vault.md): a GET from the
       site's own pages only, with the reader's session; the pass is checked inside. */
    if (path === '/vault') {
      if (request.method !== 'GET') return reply({ error: 'GET only' }, 405);
      if (!allowedOrigins(env).includes(origin)) return reply({ error: 'Origin not allowed' }, 403);
      const limit = async (key) => {
        if (!env.RATE_LIMITER) return false;
        const { success } = await env.RATE_LIMITER.limit({ key });
        return !success;
      };
      return vaultRoute(request, env, corsHeaders(origin, env), limit);
    }

    /* The way out of the reminder emails, from the footer link and from the
       List-Unsubscribe header. It must work with nobody signed in on a
       device that has never seen this site, so it takes no Origin. A GET
       shows a confirmation; only the POST deletes (src/email.js says why). */
    if (path === '/api/unsubscribe' || path === '/reminders/unsubscribe') {
      if (await throttled(env, request, 'unsub')) {
        return new Response('Too many requests. Try again in a minute.', { status: 429, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': '60' } });
      }
      return unsubscribe(request, env);
    }

    /* A service worker woken by a push asks what to say; the notification
       text is fetched at the moment it is shown rather than carried in the
       push, which is what lets the push itself be payload-less and skips the
       entire RFC 8291 encryption path. See src/push.js.

       Answered for any origin, because the caller is a service worker whose
       fetch carries no Origin header at all — and because it returns only what
       somebody already holding that endpoint could learn anyway. */
    if (path === '/reminders/text') {
      if (request.method !== 'GET') return reply({ error: 'GET only' }, 405);
      if (await throttled(env, request, 'text')) return reply({ error: 'Rate limited' }, 429);
      const res = await reminderText(request, env);
      const headers = new Headers(res.headers);
      headers.set('Access-Control-Allow-Origin', '*');
      return new Response(res.body, { status: res.status, headers });
    }

    /* Polar's webhook. No Origin (it is a server) and no rate limit (Polar
       retries, and a burst of real orders is the good kind); the signature
       check inside is the whole of its trust. See src/premium.js. */
    if (path === '/premium/webhook') {
      if (request.method !== 'POST') return reply({ error: 'POST only' }, 405);
      const r = await premiumWebhook(request, env);
      return reply(r.body, r.status);
    }

    /* Teacher-class integrations called by an LMS, by Google or from an email (src/classes.js): no Origin
       and no session; each checks its own signed state, ticket or token. Throttled per IP. */
    if (CLASS_PUBLIC_PATHS.includes(path)) {
      if (await throttled(env, request, 'class-pub')) {
        return new Response('Too many requests. Try again in a minute.', { status: 429, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': '60' } });
      }
      return classPublicRoute(request, env, path);
    }

    /* Analytics, forwarded to Umami (src/umami.js says why and what is
       dropped). Before the throttle below on purpose: that one is shared with
       the assistant, and a student's page views must not spend its allowance.
       Still needs the site's Origin, which every browser sends on these. */
    if (path === '/api/send') {
      if (!allowedOrigins(env).includes(origin)) return reply({ error: 'Origin not allowed' }, 403);
      return umamiProxy(request, env, corsHeaders(origin, env));
    }

    if (request.method !== 'POST') {
      return reply({ error: 'POST only' }, 405);
    }
    // An allowed Origin is REQUIRED, not merely "not a wrong one". A browser
    // always sends Origin on a POST fetch, same-origin or cross-origin, so the
    // only callers this turns away are scripts (curl, a bot) — which used to
    // walk straight through by leaving the header off. A script can forge the
    // header, which is why the assistant also needs a session (below).
    if (!allowedOrigins(env).includes(origin)) {
      return reply({ error: 'Origin not allowed' }, 403);
    }

    // Per-visitor throttle, so one person (or one script) can't drain the
    // day's free allowance in a minute.
    if (await throttled(env, request, 'post')) {
      return reply({ error: 'Rate limited. The site will answer from its own material instead.' }, 429);
    }

    // Opening a checkout is a browser POST from the site like the assistant,
    // so it shares the Origin check and the throttle above, then leaves.
    if (path === '/premium/checkout') {
      const r = await premiumCheckout(request, env);
      return reply(r.body, r.status);
    }
    // A refund from the account page: same Origin check and throttle; the
    // rules that keep it from being abused are in premiumRefund().
    if (path === '/premium/refund') {
      const r = await premiumRefund(request, env);
      return reply(r.body, r.status);
    }

    /* The AI free-response grader (src/frq-grade.js, docs/frq-grader.md):
       signed-in Premium students only, checked inside, plus a daily cap.
       Same Origin check and throttle as everything above. */
    if (path === '/frq/grade') {
      const later = ctx && typeof ctx.waitUntil === 'function' ? (p) => ctx.waitUntil(p) : undefined;
      const r = await gradeRoute(request, env, { later });
      return reply(r.body, r.status);
    }

    /* Teacher-class integrations from the site (src/classes.js): reminders, family report links, quotes,
       the teacher's AI first pass on free responses, Google Classroom and LTI. Each checks the session
       and that the teacher owns the class. */
    if (path.startsWith('/class/') || path.startsWith('/lti/')) {
      const r = await classApiRoute(request, env, path);
      if (r) return reply(r.body, r.status);
      return reply({ error: 'Not found' }, 404);
    }

    /* Readiness accuracy (src/readiness.js, docs/progress-profile.md): live question difficulty for the
       estimate, and the optional exam outcome. Anonymous, from the site's own pages. */
    if (path === '/qdiff') {
      if (request.method !== 'GET') return reply({ error: 'GET only' }, 405);
      if (await throttled(env, request, 'qdiff')) return reply({ error: 'Rate limited' }, 429);
      return qdiffRoute(request, env, corsHeaders(origin, env), ctx);
    }
    if (path === '/outcome') {
      if (request.method !== 'POST') return reply({ error: 'POST only' }, 405);
      if (!allowedOrigins(env).includes(origin)) return reply({ error: 'Origin not allowed' }, 403);
      if (await throttled(env, request, 'outcome')) return reply({ error: 'Rate limited' }, 429);
      const r = await outcomeRoute(request, env);
      return reply(r.body, r.status);
    }

    // Pass-or-extend (NREMT); its rules are in premiumGuarantee().
    if (path === '/premium/guarantee') {
      const r = await premiumGuarantee(request, env);
      return reply(r.body, r.status);
    }

    // The assistant: signed-in students only (see signedIn above). The site
    // answers from its own material for everyone else.
    if (!(await signedIn(env, request))) {
      return reply({ error: 'Sign in to get AI answers.' }, 401);
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return reply({ error: 'Invalid JSON' }, 400);
    }

    const question = String(payload?.question || '').trim().slice(0, 500);
    const context = Array.isArray(payload?.context) ? payload.context.slice(0, 6) : [];
    const history = Array.isArray(payload?.history) ? payload.history.slice(-4) : [];
    // Any course with its own rules; anything else is NREMT, the original.
    const course = typeof payload?.course === 'string' && Object.prototype.hasOwnProperty.call(COURSE_RULES, payload.course)
      ? payload.course : 'nremt';

    if (!question) return reply({ error: 'Missing question' }, 400);

    // An empty context is legitimate: the student asked something the course
    // doesn't cover. The model answers from general knowledge and is told to
    // label it as such, rather than passing it off as their material.
    const grounded = context.length > 0;
    const references = context
      .map((c, i) => {
        const page = String(c?.page || '').slice(0, 80);
        const heading = String(c?.heading || '').slice(0, 160);
        const text = String(c?.text || '').slice(0, 1200);
        return `[${i + 1}] ${page} — ${heading}\n${text}`;
      })
      .join('\n\n');

    const messages = [{ role: 'system', content: systemPrompt(course) }];
    for (const turn of history) {
      if (turn?.q) messages.push({ role: 'user', content: String(turn.q).slice(0, 300) });
      if (turn?.a) messages.push({ role: 'assistant', content: String(turn.a).slice(0, 600) });
    }
    messages.push({
      role: 'user',
      content: grounded
        ? `Reference passages from this student's course:\n\n${references}\n\n---\nStudent's question: ${question}\n\nAnswer from these passages, staying consistent with them. You may rephrase, give an analogy, or connect to a related idea; say so briefly if you go beyond what the passages state.`
        : `The course material has no passage covering this question.\n\n---\nStudent's question: ${question}\n\nAnswer from general knowledge, and open by making clear this is not covered in their course material. Keep it brief and do not invent course-specific details.`,
    });

    let lastError = null;
    for (const model of MODELS) {
      try {
        const result = await env.AI.run(model, { messages, max_tokens: 500, temperature: 0.2 });
        const answer = extractText(result);
        if (answer) return reply({ answer, model }, 200);
        // Name the keys that did come back, so an unfamiliar response shape is
        // a five-second fix instead of another round of guessing.
        const shape = result && typeof result === 'object' ? Object.keys(result).join(',') : typeof result;
        lastError = `${model} returned no text (fields: ${shape})`;
      } catch (err) {
        lastError = String(err);
        // Out of allowance is not a model problem — every model will refuse,
        // so stop rather than burning the remaining names on the same 429.
        if (/\b(3036|429)\b/.test(lastError)) break;
      }
    }
    // Every model failed: say so plainly and let the client fall back to the
    // course's own material rather than pretend to have answered. The reason
    // goes to the Worker's log, not to the browser: raw platform errors name
    // models, accounts and limits nobody outside needs to see.
    console.log('assistant: every model failed', String(lastError).slice(0, 300));
    return reply({ error: 'Model unavailable' }, 502);
  },
};
