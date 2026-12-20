/* AP® Biology justification trainer's data (docs/apbio-architecture.md,
   "Justification trainer"), written by scripts/build-apbio.mjs. The free
   unit practice test pages were removed (owner, 2026-12-20). Forked from
   scripts/lib/apcalc-entry.mjs (Calculus, Physics and Chemistry build theirs
   the same way); no score calculator (owner, 2026-10-17).

     assets/justify.json         the justification trainer's prompts

   No path carries the token "ap" (spec decision 2). The helpers come from
   the generator (ctx) so the pages share its head, crumbs, footer and tail. */
import { loadJustify, FREE_JUSTIFY, JUSTIFY_SKILLS } from './apbio-exams.mjs';

export function entryPages(ctx) {
  const { map, C, head, tail, footer, crumbNav, crumbs, orgCrumbs, esc, SITE, BASE, COURSE_ID, BETA_PILL, LABEL, courseTitle, clampDesc, noindex, bodyOpen, questionHtml, questionForPage, groupSets, stimulusPanel, stimulusBody, isFreeTopic } = ctx;
  const out = {};


  /* ---------------------------------------------------- justification data */
  const prompts = loadJustify(C.data, map).filter(p => C.published.has(p.unit));
  out['assets/justify.json'] = JSON.stringify({
    skills: JUSTIFY_SKILLS,
    prompts: prompts.map((p, i) => ({ id: p.id, unit: p.unit, topic: p.topic, practice: p.practice, skill: p.skill, title: p.title, context: p.context || '', prompt: p.prompt, checklist: p.checklist, earns: p.earns, misses: p.misses, ...(i < FREE_JUSTIFY ? { free: true } : {}) })),
  });
  return { pages: out, prompts: prompts.length };
}
