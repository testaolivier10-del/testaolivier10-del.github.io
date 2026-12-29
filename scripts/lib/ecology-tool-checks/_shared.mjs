/* Shared helpers for the Ecology tool validators (one per
   tool, scripts/lib/ecology-tool-checks/<slug>.mjs, run by
   check-ecology-content.mjs). Not a validator itself: its name starts with "_"
   and no data file is named after it. Forked from
   scripts/lib/apenv-tool-checks/_shared.mjs.

   runtime(slug?) loads the browser's pure tool code in a vm sandbox, the
   same files the tool page loads: ecology/assets/eco-expr.js
   (EcoExpr), eco-math.js (EcoTex), eco-calc.js (EcoCalc, every
   calculation recipe), eco-grade.js (EcoGrade), tools/eco-tool-math.js
   (EcoMath, the shared helpers) and tools/eco-plot.js (EcoPlot, its pure
   svg()) and tools/eco-pedigree.js, then, given a slug, that tool's own model
   ecology/assets/tools/math/<slug>.js (EcoMath.<camelSlug>).
   So a validator recomputes every number with the code students run, and
   each tool's validator loads only its own model (no builder waits on
   another). Each slug gets its own sandbox, cached. */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { ROOT } from '../ecology-build.mjs';

const cache = new Map();
export function runtime(slug) {
  const key = slug || '';
  if (cache.has(key)) return cache.get(key);
  const ctx = {};
  ctx.window = ctx;
  vm.createContext(ctx);
  const files = ['eco-expr.js', 'eco-math.js', 'eco-calc.js', 'eco-grade.js', 'tools/eco-tool-math.js', 'tools/eco-plot.js', 'tools/eco-pedigree.js'].map(f => join(ROOT, 'ecology', 'assets', f));
  if (slug) files.push(join(ROOT, 'ecology', 'assets', 'tools', 'math', `${slug}.js`));
  for (const p of files) if (existsSync(p)) vm.runInContext(readFileSync(p, 'utf8'), ctx, { filename: p.slice(ROOT.length + 1) });
  const M = ctx.EcoMath;
  const out = { M, Expr: ctx.EcoExpr, Tex: ctx.EcoTex, Calc: ctx.EcoCalc, Grade: ctx.EcoGrade, Plot: ctx.EcoPlot, Pedigree: ctx.EcoPedigree, model: slug && M ? M[M.camel(slug)] : undefined };
  cache.set(key, out);
  return out;
}

/* A tool's topic must be a topic of the map (docs/ecology-dependency-map.json). */
export const topicOk = (id, map) => !!(map && map.topicById(id));
// The map's skills (docs/ecology-dependency-map.json, practices).
export const SKILLS = new Set(['1', '2', '3', '4', '5', '6']);
export const LEVELS = ['recall', 'apply', 'analyze'];
// An explanation never names an option by letter or position (options are shuffled).
export const POS_RE = /\b[Oo]ptions?\s+(one|two|three|four|five|[1-6]|[A-F])\b|\b(first|second|third|fourth|fifth|last|above|below)\s+(option|choice|answer)\b|\b(choice|answer)\s+[A-F]\b|\(\s*[A-E]\s*\)|\b[A-E]\s+(and|or)\s+[A-E]\b/;
