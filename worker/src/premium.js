/* Premium passes: the checkout and the webhook that records a purchase.

   The browser half is assets/premium.js; the table is premium_passes in
   scripts/sql/schema.sql; the plan is docs/premium.md.

   Two routes, and they trust different things:

   POST /premium/checkout  called by the site, with the student's Supabase
     session. We ask Supabase who that is, then ask Polar for a checkout page
     for that person and that pass, and hand the browser its URL. Nothing is
     written here: a checkout that is opened and abandoned leaves no trace.

   POST /premium/webhook   called by Polar, never by a browser. The only thing
     that makes it trustworthy is the Standard Webhooks signature, so that is
     checked before the body is even parsed. A paid order becomes one row in
     premium_passes; a refunded one gets refunded_at.

   Payment is confirmed by the webhook alone, never by the redirect back to the
   site. ?premium=success in a URL is something anybody can type.

   The cron (bottom of this file) sends the one "your pass ends soon" email
   and, hourly, reconciles against Polar's own order and dispute records. */

import { umamiServerEvent, isOwnerEmail, isSource } from './umami.js';
import { sb, sha256Hex, timedFetch, EMAIL_BATCH } from './store.js';
import { sendPassEndingEmail, sendTrialEndingEmail } from './email.js';
import { siteUrl } from './config.js';
import { isClassOrder, classPaid, classRefund } from './class-premium.js';

/* Must match `passes[].id` in assets/premium.js (scripts/test checks it), and
   sell every paid course in assets/courses.js (scripts/check-courses.mjs).
   `days` is what one purchase adds. Semester is five months, so a pass bought
   in late August covers finals in January.

   `until` instead makes a fixed-date pass: it runs to that moment whenever it
   is bought (never shorter; premium_add_pass's p_until), and is off sale after
   it. AP® Biology's ends with June 30, 2027 in Hawaii, the last US time zone
   to finish the day the site promises. Pass ids may reach a URL, so none
   carries the token "ap" (docs/apbio-spec.md decision 2). */
export const PASSES = {
  'nremt-90':       { course: 'nremt', days: 90 },
  'ochem-semester': { course: 'ochem', days: 150 },
  'ochem-year':     { course: 'ochem', days: 365 },
  'anp-semester':   { course: 'anp',   days: 150 },
  'anp-year':       { course: 'anp',   days: 365 },
  'bio-2027':       { course: 'apbio', until: '2027-06-30T23:59:59-10:00' },
  // AP® Chemistry mirrors AP® Biology (docs/apchem-spec.md decision 3).
  'chem-2027':      { course: 'apchem', until: '2027-06-30T23:59:59-10:00' },
  // AP® Physics 1 mirrors AP® Chemistry (docs/apphys-spec.md decision 3).
  'phys-2027':      { course: 'apphys', until: '2027-06-30T23:59:59-10:00' },
  // AP® Calculus AB mirrors AP® Physics 1 (docs/apcalc-spec.md decision 3).
  'calc-2027':      { course: 'apcalc', until: '2027-06-30T23:59:59-10:00' },
  // AP® Calculus BC mirrors AP® Calculus AB (docs/apcalcbc-spec.md decision 3).
  'cbc-2027':       { course: 'apcalcbc', until: '2027-06-30T23:59:59-10:00' },
  // AP® Statistics mirrors AP® Calculus AB (docs/apstat-spec.md decision 3).
  'stat-2027':      { course: 'apstat', until: '2027-06-30T23:59:59-10:00' },
  // AP® Environmental Science mirrors AP® Statistics (docs/apenv-spec.md decision 3).
  'env-2027':       { course: 'apenv', until: '2027-06-30T23:59:59-10:00' },
  // AP® Psychology mirrors AP® Environmental Science (docs/appsych-spec.md decision 3).
  'psy-2027':       { course: 'appsych', until: '2027-06-30T23:59:59-10:00' },
  // AP® Precalculus mirrors AP® Calculus AB (docs/apprecalc-spec.md decision 3).
  // Not sold until "pcalc-2027" is in the POLAR_PRODUCTS setting (owner checklist).
  'pcalc-2027':     { course: 'apprecalc', until: '2027-06-30T23:59:59-10:00' },
  // AP® Macroeconomics mirrors AP® Psychology (docs/apmacro-spec.md decision 3).
  // Not sold until "macro-2027" is in the POLAR_PRODUCTS setting (owner checklist).
  'macro-2027':     { course: 'apmacro', until: '2027-06-30T23:59:59-10:00' },
  // AP® Microeconomics mirrors AP® Macroeconomics (docs/apmicro-spec.md decision 3).
  // Not sold until "micro-2027" is in the POLAR_PRODUCTS setting (launch steps).
  'micro-2027':     { course: 'apmicro', until: '2027-06-30T23:59:59-10:00' },
  // AP® Human Geography mirrors AP® Psychology (docs/aphug-spec.md decision 3).
  // Not sold until "hug-2027" is in the POLAR_PRODUCTS setting (launch steps).
  'hug-2027':       { course: 'aphug', until: '2027-06-30T23:59:59-10:00' },
  // Genetics is a college course, so its passes run like Organic Chemistry's (docs/genetics-spec.md section 1).
  // Not sold until both are in the POLAR_PRODUCTS setting (launch steps); the course is hidden.
  'genetics-semester': { course: 'genetics', days: 150 },
  'genetics-year':     { course: 'genetics', days: 365 },
};

const isPass = (id) => typeof id === 'string' && Object.prototype.hasOwnProperty.call(PASSES, id);

/* A fixed-date pass is on sale until its end. */
export function passOnSale(pass, now = Date.now()) {
  return !pass.until || now < Date.parse(pass.until);
}

/* What premium_add_pass is given for a pass: a fixed-date pass sends its
   end as p_until and one day as the floor (a purchase that only starts after
   the date, behind another pass, still gets a day rather than nothing). */
export function passTerms(pass) {
  return pass.until ? { days: 1, until: new Date(Date.parse(pass.until)).toISOString() } : { days: pass.days, until: null };
}

/* A fixed-date pass only runs to its date, so buying it again while one
   already reaches that date adds nothing but premium_add_pass's one-day
   floor. That is a mistake (a double click, a second tab), never a choice:
   checkout refuses it, and an order that slips through anyway (two checkouts
   opened before either was paid) is refunded automatically by the webhook.
   Day-based passes are different: a second one really extends access. */
export function alreadyCovered(pass, rows, now = Date.now()) {
  if (!pass || !pass.until) return false;
  const end = Date.parse(pass.until);
  if (!(now < end)) return false;
  return (rows || []).some((r) => !r.refunded_at && Date.parse(r.expires_at) >= end - DAY_MS);
}

/* The order premium_add_pass just queued starts at or after the date, so it
   bought only the floor day: a duplicate (see alreadyCovered). Also how a
   refund of such an order is told apart, so it never uses up the buyer's
   one self-serve refund. */
export function isDuplicateFixedPass(passId, startsAt) {
  const pass = isPass(passId) ? PASSES[passId] : null;
  return !!(pass && pass.until && Date.parse(startsAt) >= Date.parse(pass.until) - 60000);
}

/* The course as a URL may name it. A key with the token "ap" in it never
   goes into a URL (docs/apbio-spec.md decision 2), so apbio travels as its
   folder, "bio"; assets/premium.js returnCourse() reads either. */
const URL_COURSE = { apbio: 'bio', apchem: 'chem', apphys: 'physics', apcalc: 'calculus', apcalcbc: 'calculus-bc', apstat: 'statistics', apenv: 'environmental-science', appsych: 'psychology', apprecalc: 'precalculus', apmacro: 'macroeconomics', apmicro: 'microeconomics', aphug: 'human-geography' };
export const urlCourse = (course) => URL_COURSE[course] || course;
// A course's home folder (assets/courses.js path): the URL name, except A&P's longer folder.
export const courseHome = (course) => (course === 'anp' ? 'anatomy-physiology' : urlCourse(course));

const SITE = 'https://levlprep.com';
const DAY_MS = 86400000;
// Standard Webhooks suggests five minutes, but Polar's "Redeliver" resends an
// event with its original timestamp, so a failed order could never be
// recovered once five minutes had passed. Three days is safe here because a
// replayed event cannot do anything twice: an order is recorded once (order_id
// is unique) and a refund only touches a pass not yet refunded.
const WEBHOOK_TOLERANCE_S = 3 * 24 * 60 * 60;

/* Where Polar may send the student back to. Only our own site: an open
   redirect on a payment page is a phishing kit somebody else gets for free. */
export function safeReturnTo(raw) {
  let u;
  try { u = new URL(String(raw || '')); } catch { return SITE + '/'; }
  if (u.protocol !== 'https:' || u.hostname !== 'levlprep.com' || u.port || u.username || u.password) {
    return SITE + '/';
  }
  return u.href;
}

/* returnTo plus what handleReturn() in assets/premium.js reads. The fragment
   goes, or the query added after it would land inside the hash. The checkout
   id is appended by hand: Polar replaces the literal `{CHECKOUT_ID}`, and
   URLSearchParams would percent-encode the braces out of recognition. */
export function successUrl(returnTo, course) {
  const u = new URL(safeReturnTo(returnTo));
  u.hash = '';
  u.searchParams.delete('checkout_id');
  u.searchParams.set('premium', 'success');
  u.searchParams.set('course', urlCourse(course));
  return u.href + '&checkout_id={CHECKOUT_ID}';
}

/* POLAR_PRODUCTS is JSON, passId -> Polar product id. Kept in a variable
   rather than in this file so sandbox and production can differ. */
export function productMap(env) {
  try {
    const m = JSON.parse(env.POLAR_PRODUCTS || '{}');
    return m && typeof m === 'object' ? m : {};
  } catch {
    return {};
  }
}

function passForProduct(env, productId) {
  if (!productId) return null;
  const hit = Object.entries(productMap(env)).find(([pass, id]) => id === productId && isPass(pass));
  return hit ? hit[0] : null;
}

function polarApi(env) {
  return (env.POLAR_API || 'https://api.polar.sh').replace(/\/+$/, '');
}

/* The Supabase user behind a session token, or null. Supabase answers for
   its own tokens; we never decode one ourselves, so an expired or revoked
   session is refused too. Used by every route that acts for a student,
   including the assistant (index.js). */
export function bearerToken(request) {
  return (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
}

export async function sessionUser(env, token) {
  if (!token || !env.SUPABASE_URL || !env.SUPABASE_SERVICE_KEY) return null;
  try {
    const who = await timedFetch(`${env.SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: env.SUPABASE_SERVICE_KEY, Authorization: `Bearer ${token}` },
    });
    if (!who.ok) return null;
    const user = await who.json();
    return user && user.id ? user : null;
  } catch {
    return null;
  }
}

/* Returns { status, body }; index.js adds the CORS headers. */
/* The video tag a buyer came from (assets/analytics.js VIDEO_REF), carried
   through Polar's metadata so the paid webhook can credit that video. */
export function isRef(ref) {
  return typeof ref === 'string' && /^(tt|yt|ig)-[a-z0-9-]{1,40}$/.test(ref);
}

export async function premiumCheckout(request, env) {
  const token = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return { status: 401, body: { error: 'Sign in first.' } };

  let payload;
  try { payload = await request.json(); } catch { return { status: 400, body: { error: 'Invalid JSON' } }; }

  const passId = String(payload?.pass || '');
  const pass = isPass(passId) ? PASSES[passId] : null;
  if (!pass) return { status: 400, body: { error: 'Unknown pass' } };
  if (!passOnSale(pass)) return { status: 410, body: { error: 'This pass is no longer on sale. Nothing was charged.' } };

  const products = productMap(env);
  const productId = Object.prototype.hasOwnProperty.call(products, passId) ? products[passId] : null;
  if (!env.POLAR_ACCESS_TOKEN || !productId || !env.SUPABASE_URL || !env.SUPABASE_SERVICE_KEY) {
    return { status: 503, body: { error: 'Checkout is not set up yet.' } };
  }

  const user = await sessionUser(env, token);
  if (!user) return { status: 401, body: { error: 'Your session has expired. Sign in again.' } };

  if (pass.until) {
    const have = await sb(env, `premium_passes?select=expires_at,refunded_at` +
      `&user_id=eq.${encodeURIComponent(user.id)}&course=eq.${encodeURIComponent(pass.course)}&refunded_at=is.null` +
      `&order=expires_at.desc&limit=1`);
    if (have.ok && alreadyCovered(pass, await have.json())) {
      return { status: 409, body: { error: 'You already have this pass, so there’s nothing to buy. Nothing was charged. Refresh the page if Premium isn’t showing yet.', owned: true } };
    }
  }

  const body = {
    products: [productId],
    external_customer_id: user.id,
    metadata: {
      user_id: user.id, pass: passId,
      ...(isRef(payload?.ref) ? { ref: payload.ref } : {}),
      ...(isSource(payload?.src) ? { src: payload.src } : {}),
    },
    success_url: successUrl(payload?.returnTo, pass.course),
  };
  if (user.email) body.customer_email = user.email;
  if (env.FOUNDING_DISCOUNT_ID) body.discount_id = env.FOUNDING_DISCOUNT_ID;

  const res = await timedFetch(`${polarApi(env)}/v1/checkouts/`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.POLAR_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    console.log('polar checkout failed', res.status, (await res.text()).slice(0, 300));
    return { status: 502, body: { error: 'Checkout is unavailable. Nothing was charged.' } };
  }
  const checkout = await res.json();
  if (!checkout?.url) return { status: 502, body: { error: 'Checkout is unavailable. Nothing was charged.' } };
  return { status: 200, body: { url: checkout.url } };
}

/* POST /premium/refund: a self-serve refund from the account page, with no
   approval step. The rules live here, not in the page, so they cannot be
   skipped by anyone calling this route directly:

   - the order must be the caller's own, a real purchase (not a free month
     or a guarantee extension) and not already refunded;
   - within REFUND_WINDOW_DAYS of buying, as the terms promise, counted
     from Polar's own order time (the reconcile can write the row up to 48
     hours after the purchase, and that delay must not lengthen the window);
   - once per account, ever. Any refund already on the account (self-serve
     or made by hand in Polar) means the next one goes through email, so a
     buy-use-refund loop runs exactly once. premium_ledger also records the
     person (as hashes): the email address normalized (case, +tags, Gmail
     dots), the Polar customer, and the account. Deleting the account does
     not clear it, so neither a new account nor an address alias resets the
     limit.

   Polar refunds the pre-tax amount and the tax with it. The pass is marked
   refunded here at once; order.refunded from Polar then finds nothing left
   to change. */
export const REFUND_WINDOW_DAYS = 7;

export function refundRefusal(row, priorRefunds, now) {
  if (!row || !row.order_id || !(row.amount_cents > 0)) return 'That purchase can’t be refunded here.';
  if (row.refunded_at) return 'That purchase has already been refunded.';
  const bought = Date.parse(row.order_created_at || row.created_at);
  if (!Number.isFinite(bought) || now - bought > REFUND_WINDOW_DAYS * DAY_MS) {
    return `Refunds are available for ${REFUND_WINDOW_DAYS} days after buying, and this purchase is older than that.`;
  }
  if (priorRefunds > 0) return 'This account has already had its one refund, so this purchase can’t be refunded.';
  return null;
}

export async function premiumRefund(request, env, now = Date.now()) {
  const token = bearerToken(request);
  if (!token) return { status: 401, body: { error: 'Sign in first.' } };
  let payload;
  try { payload = await request.json(); } catch { return { status: 400, body: { error: 'Invalid JSON' } }; }
  const orderId = String(payload?.order_id || '');
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return { status: 400, body: { error: 'Unknown purchase.' } };
  if (!env.POLAR_ACCESS_TOKEN || !env.SUPABASE_URL || !env.SUPABASE_SERVICE_KEY) {
    return { status: 503, body: { error: 'Refunds are not set up yet.' } };
  }

  const user = await sessionUser(env, token);
  if (!user) return { status: 401, body: { error: 'Your session has expired. Sign in again.' } };

  const uid = encodeURIComponent(user.id);
  const rowRes = await sb(env, `premium_passes?select=order_id,amount_cents,refunded_at,created_at,order_created_at,customer_id,course` +
    `&user_id=eq.${uid}&order_id=eq.${encodeURIComponent(orderId)}&limit=1`);
  if (!rowRes.ok) return { status: 500, body: { error: 'Couldn’t check that purchase. Try again.' } };
  const row = (await rowRes.json())[0];
  const keys = await ledgerKeys({ email: user.email, customerId: row && row.customer_id, userId: user.id });
  const [priorRes, ledger] = await Promise.all([
    sb(env, `premium_passes?select=id,pass,starts_at&user_id=eq.${uid}&order_id=not.is.null&refunded_at=not.is.null&limit=50`),
    ledgerHas(env, keys, 'refund'),
  ]);
  if (!priorRes.ok || ledger === null) return { status: 500, body: { error: 'Couldn’t check that purchase. Try again.' } };
  // A duplicate we refunded ourselves is our fix, not the buyer's one refund.
  const priorRows = (await priorRes.json()).filter((r) => !isDuplicateFixedPass(r.pass, r.starts_at));
  const prior = priorRows.length + (ledger ? 1 : 0);
  const refusal = refundRefusal(row, prior, now);
  if (refusal) return { status: 409, body: { error: refusal } };
  // Claimed before Polar is asked, so two clicks at once cannot both refund:
  // the second insert hits the unique key. Released if Polar clearly says no.
  const claimed = await ledgerAdd(env, keys, 'refund');
  if (claimed === 'taken') return { status: 409, body: { error: refundRefusal(row, 1, now) } };
  if (claimed !== 'ok') return { status: 500, body: { error: 'Couldn’t check that purchase. Try again.' } };

  let res = null;
  try {
    res = await timedFetch(`${polarApi(env)}/v1/refunds/`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.POLAR_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        order_id: orderId,
        reason: 'customer_request',
        amount: row.amount_cents,
        comment: 'Self-serve refund from the levlprep.com account page',
      }),
    });
  } catch (err) {
    console.log('polar refund: no answer', String(err));
  }
  if (!res || !res.ok) {
    if (res) console.log('polar refund failed', res.status, (await res.text()).slice(0, 300));
    // A timeout or a 5xx may still have refunded: the lock stays, so a second
    // click cannot refund twice, and the order.refunded webhook (or a person)
    // settles it. Only a clear refusal (4xx) gives the one refund back.
    if (res && res.status < 500) await ledgerRemove(env, keys, 'refund');
    return { status: 502, body: { error: 'The refund didn’t go through automatically. Email us and we’ll sort it out.' } };
  }
  await refundOrder(env, orderId, now);
  if (!(await isOwnerEmail(user.email))) {
    await umamiServerEvent('refund', { course: (row && row.course) || 'unknown', how: 'self' });
  }
  return { status: 200, body: { ok: true } };
}

/* premium_ledger: what a person has already used, kept after the account is
   deleted. Only hashes are stored, and only the Worker (service role) can
   read them. One row per key and kind, so inserting doubles as the lock.

   A person is several keys, any one of which counts as "already used":
   - the email address normalized: lower case, any +tag dropped, and for
     Gmail the dots dropped and googlemail.com read as gmail.com, so
     a.b+x@gmail.com and ab@gmail.com are one person;
   - the address as it was keyed before normalization (rows written before
     this change);
   - the Polar customer id, which follows the card holder across accounts;
   - the account id, which is also the lock when there is no address. */
export function normalizeEmail(email) {
  const s = String(email || '').trim().toLowerCase();
  const at = s.lastIndexOf('@');
  if (at < 1) return s;
  let local = s.slice(0, at);
  let domain = s.slice(at + 1);
  const plus = local.indexOf('+');
  if (plus > 0) local = local.slice(0, plus);
  if (domain === 'googlemail.com') domain = 'gmail.com';
  if (domain === 'gmail.com') local = local.replace(/\./g, '');
  return `${local}@${domain}`;
}

export async function emailKey(email) {
  if (!String(email || '').trim()) return null;
  return sha256Hex('levlprep-ledger:' + normalizeEmail(email));
}

export async function ledgerKeys({ email, customerId, userId }) {
  const keys = [];
  const raw = String(email || '').trim().toLowerCase();
  if (raw) {
    keys.push(await emailKey(raw));
    const legacy = await sha256Hex('levlprep-ledger:' + raw);
    if (!keys.includes(legacy)) keys.push(legacy);
  }
  if (customerId) keys.push(await sha256Hex('levlprep-ledger:polar:' + String(customerId)));
  if (userId) keys.push(await sha256Hex('levlprep-ledger:user:' + String(userId)));
  return keys;
}

async function ledgerHas(env, keys, kind) {
  if (!keys.length) return false;
  const res = await sb(env, `premium_ledger?select=kind&email_key=in.(${keys.join(',')})&kind=eq.${kind}&limit=1`);
  if (!res.ok) return null;
  return (await res.json()).length > 0;
}

/* The first key is the lock: two requests for the same person race on it
   and only one insert succeeds. The rest are recorded as well, so a later
   alias, card or account finds the use. */
async function ledgerAdd(env, keys, kind) {
  if (!keys.length) return 'ok';
  const res = await sb(env, 'premium_ledger', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ email_key: keys[0], kind }),
  });
  if (res.status === 409) return 'taken';
  if (!res.ok) return 'error';
  for (const key of keys.slice(1)) {
    await sb(env, 'premium_ledger', {
      method: 'POST',
      headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' },
      body: JSON.stringify({ email_key: key, kind }),
    });
  }
  return 'ok';
}

async function ledgerRemove(env, keys, kind) {
  if (!keys.length) return;
  await sb(env, `premium_ledger?email_key=in.(${keys.join(',')})&kind=eq.${kind}`, { method: 'DELETE' });
}

/* POST /premium/guarantee: Pass-or-extend (its old name was retired 2026-10), claimed from the account
   page with no approval step. Nobody can prove they failed (the National
   Registry publishes who is certified, not who failed), so the rules keep
   what a false claim can win small and make it checkable afterwards:

   - an NREMT pass that was bought (not a free month), not refunded;
   - the exam date falls inside that paid pass and is at most
     GUARANTEE.claimDays ago;
   - at least GUARANTEE.minExams full timed or adaptive exams taken during the paid
     pass and before the exam date, so the pass was actually used to
     prepare. They are counted from exam_completions, which the database
     stamps (record_exam_completion), never from the synced history the
     browser writes (a student can write anything there). Entries dated
     before EXAM_LOG_SINCE used to count too; that was dropped 2026-10-19,
     when no NREMT pass had been bought before the log started;
   - once per account and per email address, ever (premium_ledger again);
   - the claim records the legal name and state the candidate tested under,
     so it can be checked against the Registry's public certification
     lookup. The terms say a claim from someone already certified ends the
     extension.

   It adds GUARANTEE.extendDays, starting when the current pass ends, and
   records which bought pass it extends (funded_by): refunding that order
   takes the extension back (premium_refund_order in schema.sql). */
export const GUARANTEE = { claimDays: 30, extendDays: 90, minExams: 2 };

/* Server-stamped exam records start with the 2026-10 migration. */
export const EXAM_LOG_SINCE = Date.parse('2026-10-15T00:00:00Z');
/* A finished exam of at least this many questions counts: the 100-question
   timed exam, and the adaptive exam, which the page records only once it has
   run its course (70 to 120 questions; owner, 2026-10-27). Drills and an
   adaptive exam ended early stay below it or are never recorded. */
const FULL_EXAM_MIN_QUESTIONS = 50;

/* The exams that count: server records only. The browser-written history is
   not evidence, since the student controls it. */
export function countableExams(completions) {
  return (completions || [])
    .filter((c) => c && Number(c.questions) >= FULL_EXAM_MIN_QUESTIONS && Number.isFinite(Date.parse(c.finished_at)))
    .map((c) => ({ date: Date.parse(c.finished_at) }));
}

/* The bought pass the exam fell in: the one a guarantee extends. */
export function guaranteeFunding(passes, examDate) {
  const exam = Date.parse(examDate + 'T12:00:00Z');
  return (passes || []).find((p) => p.order_id && p.amount_cents > 0 && !p.refunded_at
    && exam >= Date.parse(p.starts_at) - DAY_MS && exam <= Date.parse(p.expires_at) + DAY_MS) || null;
}

export function guaranteeRefusal({ passes, examDate, history, used, now }) {
  const paid = (passes || []).filter((p) => p.order_id && p.amount_cents > 0 && !p.refunded_at);
  if (!paid.length) return 'Pass-or-extend comes with a bought NREMT pass, and this account doesn’t have one.';
  if (used) return 'This account has already used Pass-or-extend.';
  const exam = Date.parse(examDate + 'T12:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(examDate)) || !Number.isFinite(exam)) return 'Enter the date of your exam.';
  if (exam > now + DAY_MS) return 'The exam date can’t be in the future.';
  if (now - exam > GUARANTEE.claimDays * DAY_MS) {
    return `Claims are made within ${GUARANTEE.claimDays} days of the exam, and that date is older than that.`;
  }
  // A day either side, since the date is the candidate's own calendar day.
  const during = paid.find((p) => exam >= Date.parse(p.starts_at) - DAY_MS && exam <= Date.parse(p.expires_at) + DAY_MS);
  if (!during) return 'The exam has to fall within a bought NREMT pass.';
  const from = Math.min(...paid.map((p) => Date.parse(p.starts_at)));
  const exams = (history || []).filter((h) => h && Number(h.date) >= from && Number(h.date) <= exam + DAY_MS).length;
  if (exams < GUARANTEE.minExams) {
    return `Pass-or-extend needs at least ${GUARANTEE.minExams} full timed or adaptive exams taken during your pass, before the real exam. ` +
      `This account has ${exams}. (An exam counts when you finish it while signed in.)`;
  }
  return null;
}

// The synced NREMT exam history: user_progress.data is { v: 2, ns: { nremt } }
// (older rows are the nremt keys flat), each value the raw localStorage string.
export function examHistory(data) {
  const ns = data && data.v === 2 ? data.ns && data.ns.nremt : data;
  try {
    const list = JSON.parse((ns && ns.nremt_exam100_history) || '[]');
    return Array.isArray(list) ? list : [];
  } catch { return []; }
}

export async function premiumGuarantee(request, env, now = Date.now()) {
  const token = bearerToken(request);
  if (!token) return { status: 401, body: { error: 'Sign in first.' } };
  let payload;
  try { payload = await request.json(); } catch { return { status: 400, body: { error: 'Invalid JSON' } }; }
  const examDate = String(payload?.exam_date || '');
  const name = String(payload?.legal_name || '').trim().replace(/\s+/g, ' ');
  const state = String(payload?.state || '').trim().replace(/\s+/g, ' ');
  if (name.length < 3 || name.length > 100) return { status: 400, body: { error: 'Enter your full legal name as the Registry has it.' } };
  if (state.length < 2 || state.length > 40) return { status: 400, body: { error: 'Enter the state you tested for.' } };
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_KEY) return { status: 503, body: { error: 'This isn’t set up yet.' } };

  const user = await sessionUser(env, token);
  if (!user) return { status: 401, body: { error: 'Your session has expired. Sign in again.' } };

  const uid = encodeURIComponent(user.id);
  const [passRes, examRes] = await Promise.all([
    sb(env, `premium_passes?select=pass,order_id,amount_cents,refunded_at,starts_at,expires_at,customer_id&user_id=eq.${uid}&course=eq.nremt`),
    sb(env, `exam_completions?select=questions,finished_at&user_id=eq.${uid}&course=eq.nremt&order=finished_at.desc&limit=200`),
  ]);
  if (!passRes.ok || !examRes.ok) return { status: 500, body: { error: 'Couldn’t check your account. Try again.' } };
  const passes = await passRes.json();
  const history = countableExams(await examRes.json());
  const customer = (passes.find((p) => p.customer_id) || {}).customer_id;
  const keys = await ledgerKeys({ email: user.email, customerId: customer, userId: user.id });
  const ledger = await ledgerHas(env, keys, 'guarantee');
  if (ledger === null) return { status: 500, body: { error: 'Couldn’t check your account. Try again.' } };
  const used = ledger || passes.some((p) => p.pass === 'guarantee');
  const refusal = guaranteeRefusal({ passes, examDate, history, used, now });
  if (refusal) return { status: 409, body: { error: refusal } };
  const funding = guaranteeFunding(passes, examDate);

  const claimed = await ledgerAdd(env, keys, 'guarantee');
  if (claimed === 'taken') return { status: 409, body: { error: 'This account has already used Pass-or-extend.' } };
  if (claimed !== 'ok') return { status: 500, body: { error: 'Couldn’t check your account. Try again.' } };

  let added = null;
  try {
    added = await addPass(env, {
      userId: user.id, course: 'nremt', pass: 'guarantee', days: GUARANTEE.extendDays,
      fundedBy: funding ? funding.order_id : null,
    });
  } catch (err) {
    console.log('guarantee insert failed', String(err));
  }
  if (!added || !added.inserted) {
    await ledgerRemove(env, keys, 'guarantee');
    return { status: 500, body: { error: 'That didn’t go through. Try again in a moment.' } };
  }
  const claimRes = await sb(env, 'premium_guarantee_claims', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ user_id: user.id, legal_name: name, state, exam_date: examDate }),
  });
  if (!claimRes.ok) console.log('guarantee claim record failed', claimRes.status);
  return { status: 200, body: { ok: true, expires_at: new Date(added.expires_at).toISOString() } };
}

function bytesToBase64(bytes) {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

/* Standard Webhooks. Polar has used two keys, and which one signs depends on
   when the endpoint's secret was made (polar.sh/docs, webhook delivery):

   - secrets from September 8, 2026 on: plain Standard Webhooks. Drop the
     `whsec_` prefix and base64-decode the rest; those bytes are the key.
   - older secrets: the key is the UTF-8 bytes of the whole `whsec_...`
     string (polar-js used to base64-encode it before handing it over).

   Polar's own SDKs try both, so this does too. Shipping only the second one
   rejected every real order from a new endpoint with "Bad signature".
   Signed content: `${webhook-id}.${webhook-timestamp}.${raw body}`; the
   header holds space-separated `v1,<base64>` entries, any of which may match. */
function webhookKeys(secret) {
  const keys = [];
  const body = secret.startsWith('whsec_') ? secret.slice(6) : secret;
  try {
    const bin = atob(body);
    if (bin.length) keys.push(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch { /* not base64: only the legacy key applies */ }
  keys.push(new TextEncoder().encode(secret));
  return keys;
}

export async function verifyWebhook(rawBody, headers, secret, nowSeconds = Math.floor(Date.now() / 1000)) {
  const get = (k) => (typeof headers.get === 'function' ? headers.get(k) : headers[k]) || '';
  const id = get('webhook-id');
  const ts = get('webhook-timestamp');
  const sigs = get('webhook-signature');
  // A secret pasted into the dashboard can pick up a space or a newline.
  secret = String(secret || '').trim();
  if (!secret || !id || !ts || !sigs) {
    console.log('premium webhook: missing', JSON.stringify({ secret: !!secret, id: !!id, ts: !!ts, sigs: !!sigs }));
    return false;
  }

  const t = Number(ts);
  if (!Number.isInteger(t) || Math.abs(nowSeconds - t) > WEBHOOK_TOLERANCE_S) {
    console.log('premium webhook: timestamp outside tolerance', ts);
    return false;
  }

  const signed = new TextEncoder().encode(`${id}.${ts}.${rawBody}`);
  const expected = [];
  for (const raw of webhookKeys(secret)) {
    const key = await crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    expected.push(bytesToBase64(new Uint8Array(await crypto.subtle.sign('HMAC', key, signed))));
  }

  const ok = sigs.split(' ').some((entry) => {
    const [version, sig] = entry.split(',');
    if (version !== 'v1' || !sig) return false;
    return expected.some((exp) => {
      if (sig.length !== exp.length) return false;
      let diff = 0;
      for (let i = 0; i < sig.length; i++) diff |= sig.charCodeAt(i) ^ exp.charCodeAt(i);
      return diff === 0;
    });
  });
  // Never logs the secret; the prefix and length are enough to tell a
  // pasted access token or a truncated paste from the real thing.
  if (!ok) console.log('premium webhook: no signature matched', JSON.stringify({ secretPrefix: secret.slice(0, 6), secretLength: secret.length }));
  return ok;
}

/* Creating a pass is one database function, premium_add_pass() in
   scripts/sql/schema.sql: under a per-user lock it reads where the latest
   unrefunded pass ends, starts the new one there (or now), and inserts it,
   so a pass bought early never throws days away and the webhook and the
   reconcile racing on one order cannot stack two passes on the same days.
   It answers { inserted, starts_at, expires_at }; inserted is false for an
   order it already has. */
async function addPass(env, { userId, course, pass, days, until = null, orderId = null, amountCents = null, orderCreatedAt = null, customerId = null, fundedBy = null }) {
  const res = await sb(env, 'rpc/premium_add_pass', {
    method: 'POST',
    body: JSON.stringify({
      // p_until only for a fixed-date pass: the function took no such
      // parameter before migrations/2026-10b-apbio.sql, so leaving it out
      // keeps every other course's purchases working on either schema.
      p_user: userId, p_course: course, p_pass: pass, p_days: days, ...(until ? { p_until: until } : {}),
      p_order_id: orderId, p_amount_cents: amountCents, p_order_created_at: orderCreatedAt,
      p_customer_id: customerId, p_funded_by: fundedBy,
    }),
  });
  if (!res.ok) throw new Error(`add pass ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

/* A full refund, also one database function (premium_refund_order): marks
   the order's pass, takes back a guarantee it paid for, and re-chains the
   passes queued behind it. Returns how many bought passes it marked. */
async function refundOrder(env, orderId, now) {
  const res = await sb(env, 'rpc/premium_refund_order', {
    method: 'POST',
    body: JSON.stringify({ p_order_id: String(orderId), p_at: new Date(now).toISOString() }),
  });
  if (!res.ok) throw new Error(`refund pass ${res.status}`);
  return Number(await res.json()) || 0;
}

function isoOrNull(v) {
  const t = Date.parse(v || '');
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

async function recordPaid(env, order, now) {
  // Class Premium (src/class-premium.js): seats for a class, not a pass for the buyer.
  if (isClassOrder(order)) return await classPaid(env, order);
  const userId = order.metadata?.user_id || order.customer?.external_id || null;
  const passId = (isPass(order.metadata?.pass) ? order.metadata.pass : null)
    || passForProduct(env, order.product_id || order.product?.id);
  const pass = passId ? PASSES[passId] : null;
  if (!userId || !pass || !order.id) {
    // Retrying cannot fix this, so do not ask Polar to. The log is the trail.
    console.log('premium: order.paid not attributable', JSON.stringify({ order: order.id, userId, passId }));
    return { status: 200, body: { ok: true, ignored: 'unattributable' } };
  }

  const added = await addPass(env, {
    userId, course: pass.course, pass: passId, ...passTerms(pass),
    orderId: order.id,
    amountCents: Number.isInteger(order.net_amount) ? order.net_amount : null,
    orderCreatedAt: isoOrNull(order.created_at),
    customerId: order.customer_id || order.customer?.id || null,
  });
  // A second delivery of the same order adds nothing.
  if (!added || !added.inserted) return { status: 200, body: { ok: true, duplicate: true } };
  // Bought a fixed-date pass the buyer already had: give the money back now.
  if (isDuplicateFixedPass(passId, added.starts_at)) return await refundDuplicate(env, order, pass, now);
  // The funnel's last step, counted here where payment is a fact. Best
  // effort: a missed count must not make Polar redeliver the order.
  try {
    await sb(env, 'rpc/count_premium_paid', { method: 'POST', body: JSON.stringify({ p_course: pass.course }) });
  } catch { /* the count is not worth a retry */ }
  if (isRef(order.metadata?.ref)) {
    try {
      await sb(env, 'rpc/track_ref_paid', { method: 'POST', body: JSON.stringify({ p_ref: order.metadata.ref }) });
    } catch { /* same: best effort */ }
  }
  // And in Umami, so the funnel there ends in a purchase (src/umami.js).
  if (!(await isOwnerEmail(order.customer?.email))) {
    await umamiServerEvent('purchase', {
      course: pass.course,
      pass: passId,
      dollars: Number.isInteger(order.net_amount) ? Math.round(order.net_amount / 100) : 0,
      ref: isRef(order.metadata?.ref) ? order.metadata.ref : 'none',
      src: isSource(order.metadata?.src) ? order.metadata.src : 'unknown',
    });
  }
  return { status: 200, body: { ok: true } };
}

/* The full order back through Polar, then the floor-day pass marked refunded.
   Never counted as a sale or as the buyer's self-serve refund. If Polar does
   not answer, the pass stays (one harmless day) and the log asks a person to
   refund the order by hand; the webhook is not retried, since a retry would
   find the order already recorded. */
async function refundDuplicate(env, order, pass, now) {
  let res = null;
  try {
    res = await timedFetch(`${polarApi(env)}/v1/refunds/`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.POLAR_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        order_id: order.id,
        reason: 'duplicate',
        amount: Number.isInteger(order.net_amount) ? order.net_amount : order.total_amount,
        comment: 'Automatic refund: the buyer already had this pass',
      }),
    });
  } catch (err) {
    console.log('duplicate pass refund: no answer', order.id, String(err));
  }
  if (!res || !res.ok) {
    if (res) console.log('duplicate pass refund failed, refund by hand', order.id, res.status, (await res.text()).slice(0, 300));
    return { status: 200, body: { ok: true, duplicate_pass: true, refunded: false } };
  }
  await refundOrder(env, order.id, now);
  await umamiServerEvent('refund', { course: pass.course, how: 'duplicate' });
  return { status: 200, body: { ok: true, duplicate_pass: true, refunded: true } };
}

// Only a full refund takes the pass away. A partial one is a goodwill
// gesture, and revoking access for it would turn that into a penalty.
function isFullRefund(order) {
  return order.status === 'refunded'
    || (Number.isInteger(order.refunded_amount) && Number.isInteger(order.total_amount)
        && order.total_amount > 0 && order.refunded_amount >= order.total_amount);
}

async function recordRefund(env, order, now) {
  if (!order.id || !isFullRefund(order)) return { status: 200, body: { ok: true, ignored: 'partial' } };
  if (isClassOrder(order)) {
    await classRefund(env, order.id, now);
    return { status: 200, body: { ok: true, class: true } };
  }
  const changed = await refundOrder(env, order.id, now);
  // Counted once: a self-serve refund already marked the pass, so Polar's
  // own refund event for it changes nothing and is not counted again.
  if (changed > 0 && !(await isOwnerEmail(order.customer?.email))) {
    const passId = isPass(order.metadata?.pass) ? order.metadata.pass : null;
    await umamiServerEvent('refund', { course: passId ? PASSES[passId].course : 'unknown', how: 'polar' });
  }
  return { status: 200, body: { ok: true } };
}

/* Revoke the passes of these orders, the same way a refund does, so
   my_premium() stops counting them. Returns how many changed. */
async function revokeOrders(env, orderIds, now) {
  let changed = 0;
  for (const id of new Set(orderIds)) changed += await refundOrder(env, id, now);
  return changed;
}

/* Returns { status, body }. A 5xx makes Polar retry, which is what we want
   when the database blinked; everything else gets a 2xx so an event we do not
   handle never piles up as failed deliveries. */
export async function premiumWebhook(request, env, now = Date.now()) {
  const raw = await request.text();
  const ok = await verifyWebhook(raw, request.headers, env.POLAR_WEBHOOK_SECRET, Math.floor(now / 1000));
  if (!ok) return { status: 403, body: { error: 'Bad signature' } };

  let event;
  try { event = JSON.parse(raw); } catch { return { status: 400, body: { error: 'Invalid JSON' } }; }
  const order = event?.data || {};

  try {
    if (event?.type === 'order.paid') return await recordPaid(env, order, now);
    if (event?.type === 'order.refunded') return await recordRefund(env, order, now);
  } catch (err) {
    console.log('premium webhook failed', event?.type, String(err));
    return { status: 500, body: { error: 'Try again' } };
  }
  return { status: 202, body: { ok: true, ignored: event?.type || 'unknown' } };
}

/* ---------------------------------------------------------------------------
   The cron half (index.js scheduled()).

   runPassEnding    every tick: one email when a pass is about to end.
   reconcilePolar   hourly: whatever the webhook missed, from Polar's own
                    records. Both are idempotent, so a tick that dies halfway
                    is simply finished by the next one.
   --------------------------------------------------------------------------- */

/* For the email. Must match COURSES[].name in assets/premium.js (scripts/test
   checks it). */
// Each paid course in assets/courses.js, by its productName (scripts/check-courses.mjs).
export const COURSE_NAMES = { nremt: 'NREMT-EMT Prep', ochem: 'Organic Chemistry', anp: 'Anatomy & Physiology', apbio: 'AP® Biology', apchem: 'AP® Chemistry', apphys: 'AP® Physics 1', apcalc: 'AP® Calculus AB', apcalcbc: 'AP® Calculus BC', apstat: 'AP® Statistics', apenv: 'AP® Environmental Science', appsych: 'AP® Psychology', apprecalc: 'AP® Precalculus', apmacro: 'AP® Macroeconomics', apmicro: 'AP® Microeconomics', aphug: 'AP® Human Geography', genetics: 'Genetics' };

export const ENDING_NOTICE_DAYS = 3;

/* "October 3, 2026". UTC, because that is the day the row says. */
export function endsOnText(iso) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

/* Which rows get the notice, from every pass the candidate users hold. Per
   user and course, only the latest unrefunded pass counts: a pass with a
   later one queued behind it is not really ending. That latest pass gets the
   notice if it was bought (order_id: the copy says "a pass you bought", so a
   free founding month or a guarantee extension gets nothing), ends within
   ENDING_NOTICE_DAYS and has not had it yet. */
/* Invite rewards (docs/invites.md) carry an order id only so a reward is
   paid once; nobody bought them, so the "a pass you bought" notice skips them. */
export const GIFT_PASSES = new Set(['referral', 'referral-welcome', 'trial']);

export function passesEnding(rows, now) {
  const latest = new Map();
  for (const r of rows) {
    if (r.refunded_at) continue;
    const key = `${r.user_id}|${r.course}`;
    const cur = latest.get(key);
    if (!cur || Date.parse(r.expires_at) > Date.parse(cur.expires_at)) latest.set(key, r);
  }
  return [...latest.values()].filter((r) => {
    const end = Date.parse(r.expires_at);
    return r.order_id && !GIFT_PASSES.has(r.pass) && !r.ending_reminded_at && end > now && end <= now + ENDING_NOTICE_DAYS * DAY_MS;
  });
}

async function userEmail(env, userId) {
  const res = await timedFetch(`${env.SUPABASE_URL}/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
    headers: { apikey: env.SUPABASE_SERVICE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}` },
  });
  if (!res.ok) throw new Error(`admin user ${res.status}`);
  const user = await res.json();
  return user?.email || null;
}

export async function runPassEnding(env, now = Date.now()) {
  // Same rule as the study reminders: no provider, no noise.
  if (!env.RESEND_API_KEY || !env.SUPABASE_URL || !env.SUPABASE_SERVICE_KEY) {
    return { skipped: 'no email provider configured' };
  }
  const from = new Date(now).toISOString();
  const to = new Date(now + ENDING_NOTICE_DAYS * DAY_MS).toISOString();

  // Who might be due: a cheap first pass over the window.
  const candRes = await sb(env,
    `premium_passes?select=user_id&refunded_at=is.null&ending_reminded_at=is.null&order_id=not.is.null` +
    `&expires_at=gt.${from}&expires_at=lte.${to}&order=expires_at.asc&limit=200`);
  if (!candRes.ok) return { error: `read failed: ${candRes.status}` };
  const users = [...new Set((await candRes.json()).map((r) => r.user_id))];
  if (!users.length) return { due: 0 };

  // Everything those users still hold, so a queued later pass is seen.
  const rowsRes = await sb(env,
    `premium_passes?select=id,user_id,course,pass,order_id,expires_at,refunded_at,ending_reminded_at` +
    `&refunded_at=is.null&expires_at=gt.${from}&user_id=in.(${users.map(encodeURIComponent).join(',')})`);
  if (!rowsRes.ok) return { error: `read failed: ${rowsRes.status}` };
  const due = passesEnding(await rowsRes.json(), now).slice(0, EMAIL_BATCH);

  let sent = 0, noEmail = 0, dropped = 0, failed = 0;
  for (const row of due) {
    let result;
    try {
      const email = await userEmail(env, row.user_id);
      if (!email) {
        noEmail++;
      } else {
        result = await sendPassEndingEmail(env, {
          to: email, courseName: COURSE_NAMES[row.course] || row.course, endsOn: endsOnText(row.expires_at),
        });
        if (result.config) { failed++; break; } // our sender is wrong: stop, mark nothing
        if (!result.ok && !result.gone) { failed++; continue; } // next tick retries
        if (result.ok) sent++; else dropped++;
      }
    } catch (err) {
      console.log('pass ending: failed', row.id, String(err));
      failed++;
      continue;
    }
    // Recorded on the row, so it goes once. A rejected or missing address is
    // recorded too: retrying it every fifteen minutes cannot help.
    await sb(env, `premium_passes?id=eq.${encodeURIComponent(row.id)}&ending_reminded_at=is.null`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ ending_reminded_at: new Date(now).toISOString() }),
    });
  }
  return { due: due.length, sent, noEmail, dropped, failed };
}

/* The 3-day Premium trial (owner 2026-12-19, docs/trial.md): one email about a day before it ends, with what the
   student used (premium_trials.use, counted by the score card) and one button. Not sent to anyone who already
   bought, or who asked for no email. Pure parts are exported for the tests. */
export const TRIAL_NOTICE_HOURS = 26;
export function trialTop(use) {
  let best = null;
  for (const [course, n] of Object.entries(use || {})) {
    if (COURSE_NAMES[course] && Number(n) > 0 && (!best || Number(n) > best.n)) best = { course, n: Number(n) };
  }
  return best;
}
/* What Premium costs, as assets/premium.js states it (worker-trial.test.mjs fails if they drift): each course's
   cheapest pass, how many passes it has ("for" one, "from" several) and the founding discount. */
export const LOWEST_PRICE = { nremt: 29, ochem: 29, anp: 29, apbio: 25, apchem: 25, apphys: 25, apcalc: 25, apcalcbc: 25, apstat: 25, apenv: 25, appsych: 25, apmacro: 25, apmicro: 25, aphug: 25, apprecalc: 25, genetics: 29 };
export const MULTI_PASS = new Set(['ochem', 'anp', 'genetics']);
export const FOUNDING = { off: 30, until: '2027-01-31' };
function foundingLive(now) { return now < Date.parse(FOUNDING.until + 'T23:59:59-10:00'); }
function dollars(n) { return '$' + (Math.round(n * 100) / 100).toFixed(2); }
export function trialPrice(course, now) {
  const low = LOWEST_PRICE[course];
  if (!low) return null;
  const live = foundingLive(now);
  const until = new Date(FOUNDING.until + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  return {
    text: (MULTI_PASS.has(course) ? 'from ' : 'for ') + dollars(live ? low * (100 - FOUNDING.off) / 100 : low),
    terms: 'One time, no subscription.' + (live ? ` Founding price until ${until}.` : ''),
  };
}

/* onSale: which courses can be bought right now (a pass in the POLAR_PRODUCTS setting); null means "assume all". */
export function trialMessage(row, now, base = SITE, onSale = null) {
  const left = Date.parse(row.ends_at) - now;
  const when = left <= 14 * 3600000 ? 'today' : 'tomorrow';
  const sellable = (c) => !onSale || onSale.has(c);
  const top = trialTop(row.use);
  const title = `Your free Premium ends ${when}`;
  const checks = ['Unlimited questions', 'Unlimited exams', 'Every lesson'];
  const course = top && sellable(top.course) ? top.course : null;
  const price = course && trialPrice(course, now);
  const home = top ? `${base}/${courseHome(top.course)}/` : `${base}/`;
  return {
    name: row.first_name || '',
    title,
    preheader: top
      ? `${top.n} ${top.n === 1 ? 'question' : 'questions'} in your trial. Here’s how to keep it going.`
      : 'Unlimited questions until it ends, then the free plan.',
    body: 'Unlimited questions, every exam and every lesson are yours until it ends.',
    stat: top ? { course: COURSE_NAMES[top.course], n: top.n } : null,
    checks,
    cta: price ? `Keep Premium ${price.text}` : 'See Premium',
    terms: price ? price.terms : 'One time, no subscription.',
    url: course ? `${base}/premium.html?course=${encodeURIComponent(urlCourse(course))}` : `${base}/premium.html`,
    freeUrl: home,
  };
}

function sellableCourses(env) {
  try {
    const products = productMap(env);
    const ids = Object.keys(products || {});
    if (!ids.length) return null;
    return new Set(ids.filter((id) => PASSES[id]).map((id) => PASSES[id].course));
  } catch { return null; }
}

export async function runTrialEnding(env, now = Date.now()) {
  if (!env.RESEND_API_KEY || !env.SUPABASE_URL || !env.SUPABASE_SERVICE_KEY) {
    return { skipped: 'no email provider configured' };
  }
  const soon = new Date(now + TRIAL_NOTICE_HOURS * 3600000).toISOString();
  const after = new Date(now + 3600000).toISOString();
  const res = await sb(env,
    `premium_trials?select=id,user_id,first_name,ends_at,use,unsub_token&ending_emailed_at=is.null&user_id=not.is.null` +
    `&ends_at=gt.${after}&ends_at=lte.${soon}&order=ends_at.asc&limit=${EMAIL_BATCH}`);
  if (!res.ok) return { error: `read failed: ${res.status}` };
  const rows = await res.json();
  if (!rows.length) return { due: 0 };

  const ids = rows.map((r) => encodeURIComponent(r.user_id)).join(',');
  const skip = new Set();
  const [out, paid] = await Promise.all([
    sb(env, `email_optout?select=user_id&user_id=in.(${ids})`),
    sb(env, `premium_passes?select=user_id&user_id=in.(${ids})&amount_cents=gt.0&refunded_at=is.null&expires_at=gt.${new Date(now).toISOString()}`),
  ]);
  if (!out.ok || !paid.ok) return { error: 'read failed: skips' };
  (await out.json()).forEach((r) => skip.add(r.user_id));
  (await paid.json()).forEach((r) => skip.add(r.user_id));

  const onSale = sellableCourses(env);
  let sent = 0, skipped = 0, noEmail = 0, dropped = 0, failed = 0;
  for (const row of rows) {
    try {
      if (skip.has(row.user_id)) {
        skipped++;
      } else {
        const email = await userEmail(env, row.user_id);
        if (!email) {
          noEmail++;
        } else {
          const msg = trialMessage(row, now, siteUrl(env), onSale);
          const result = await sendTrialEndingEmail(env, { to: email, unsubToken: row.unsub_token, ...msg });
          if (result.config) { failed++; break; }
          if (!result.ok && !result.gone) { failed++; continue; }
          if (result.ok) sent++; else dropped++;
        }
      }
    } catch (err) {
      console.log('trial ending: failed', row.id, String(err));
      failed++;
      continue;
    }
    // Once per trial, whatever happened (a skip or a dead address is not retried).
    await sb(env, `premium_trials?id=eq.${encodeURIComponent(row.id)}&ending_emailed_at=is.null`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ ending_emailed_at: new Date(now).toISOString() }),
    });
  }
  return { due: rows.length, sent, skipped, noEmail, dropped, failed };
}

/* Reconciliation. The webhook is the normal path; this is the safety net for
   a delivery Polar gave up on, a secret pasted wrong, or a Worker that was
   down. Polar facts (from @polar-sh/sdk 1.0.1, API versions 2026-04 to
   2027-01):

   - GET /v1/orders/ takes created_after, product_id (repeatable), page,
     limit and sorting, answers { items, pagination: { total_count,
     max_page } }, and needs the token scope orders:read. Order.status is
     draft | pending | paid | refunded | partially_refunded | void, and
     nothing on an order says "disputed".
   - Polar sends no webhook for disputes (no dispute.* event type, and
     order.updated carries no dispute state). Disputes are only readable at
     GET /v1/disputes/ (scope disputes:read), with status prevented |
     early_warning | needs_response | under_review | lost | won. A
     "prevented" dispute is one Polar refunded, so order.refunded already
     covers it.

   A token without a scope gets 401/403: logged once per run and skipped, so
   the rest still works. */
const RECONCILE_HOURS = 48;
const RECONCILE_MAX_PAGES = 10;
/* A dispute takes the pass only once it is lost: the money is gone for good.
   While it is open the student keeps access, so a dispute the merchant wins
   does not leave them locked out with a "refunded" pass on their account. */
export const DISPUTE_REVOKES = ['lost'];
/* Only disputes opened in this window are acted on. Every run used to list
   (and re-apply) every lost dispute ever; an old one has long since been
   applied, and one somebody resolved by hand must not be undone hourly. */
export const DISPUTE_WINDOW_DAYS = 120;

async function polarList(env, path, params) {
  const items = [];
  for (let page = 1; page <= RECONCILE_MAX_PAGES; page++) {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...params, page, limit: 100 })) {
      for (const one of [].concat(v)) q.append(k, String(one));
    }
    const res = await timedFetch(`${polarApi(env)}${path}?${q}`, {
      headers: { Authorization: `Bearer ${env.POLAR_ACCESS_TOKEN}` },
    });
    if (res.status === 401 || res.status === 403) {
      console.log('premium reconcile: no access to', path, res.status, '(token scope?)');
      return null;
    }
    if (!res.ok) throw new Error(`polar ${path} ${res.status}`);
    const data = await res.json();
    items.push(...(data?.items || []));
    if (page >= (data?.pagination?.max_page || 1)) break;
  }
  return items;
}

export async function reconcilePolar(env, now = Date.now()) {
  if (!env.POLAR_ACCESS_TOKEN || !env.SUPABASE_URL || !env.SUPABASE_SERVICE_KEY) {
    return { skipped: 'not configured' };
  }
  const out = { orders: 0, added: 0, refunded: 0, disputesRevoked: 0 };

  const params = { created_after: new Date(now - RECONCILE_HOURS * 3600000).toISOString(), sorting: '-created_at' };
  const products = Object.values(productMap(env)).filter(Boolean);
  if (products.length) params.product_id = products;
  const orders = await polarList(env, '/v1/orders/', params);
  if (orders === null) {
    out.orders = 'no access';
  } else {
    out.orders = orders.length;
    const known = new Map();
    for (let i = 0; i < orders.length; i += 100) {
      const ids = orders.slice(i, i + 100).map((o) => `"${String(o.id).replace(/"/g, '')}"`).join(',');
      const res = await sb(env, `premium_passes?select=order_id,refunded_at&order_id=in.(${encodeURIComponent(ids)})`);
      if (!res.ok) throw new Error(`read passes ${res.status}`);
      for (const r of await res.json()) known.set(r.order_id, r);
    }
    for (const order of orders) {
      if (!order?.id) continue;
      const row = known.get(order.id);
      if (!row) {
        // Same as the webhook. A paid order later refunded in full never
        // needs a pass; a partial refund keeps it, as it does there.
        if (isClassOrder(order) && isFullRefund(order)) {
          // A class order is not in premium_passes; marking its refund twice changes nothing.
          await recordRefund(env, order, now);
        } else if ((order.status === 'paid' || order.status === 'partially_refunded') && !isFullRefund(order)) {
          const r = await recordPaid(env, order, now);
          if (r.body.ok && !r.body.duplicate && !r.body.ignored && !r.body.class) {
            out.added++;
            console.log('premium reconcile: added missing pass', order.id);
          }
        }
      } else if (!row.refunded_at && isFullRefund(order)) {
        await recordRefund(env, order, now);
        out.refunded++;
        console.log('premium reconcile: marked refunded', order.id);
      }
    }
  }

  const disputes = await polarList(env, '/v1/disputes/', { status: DISPUTE_REVOKES, sorting: '-created_at' });
  if (disputes === null) {
    out.disputesRevoked = 'no access';
  } else {
    const since = now - DISPUTE_WINDOW_DAYS * DAY_MS;
    const ids = disputes
      .filter((d) => d?.order_id && DISPUTE_REVOKES.includes(d.status))
      .filter((d) => !d.created_at || Date.parse(d.created_at) >= since)
      .map((d) => d.order_id);
    out.disputesRevoked = await revokeOrders(env, ids, now);
    if (out.disputesRevoked) console.log('premium reconcile: revoked for lost disputes', out.disputesRevoked);
  }
  return out;
}
