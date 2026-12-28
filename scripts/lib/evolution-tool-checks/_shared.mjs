/* Shared helpers for the Evolution tool validators (one per
   tool, scripts/lib/evolution-tool-checks/<slug>.mjs, run by
   check-evolution-content.mjs). Not a validator itself: its name starts with "_"
   and no data file is named after it. Forked from
   scripts/lib/apenv-tool-checks/_shared.mjs.

   runtime(slug?) loads the browser's pure tool code in a vm sandbox, the
   same files the tool page loads: evolution/assets/evo-expr.js
   (EvoExpr), evo-math.js (EvoTex), evo-calc.js (EvoCalc, every
   calculation recipe), evo-grade.js (EvoGrade), tools/evo-tool-math.js
   (EvoMath, the shared helpers) and tools/evo-plot.js (EvoPlot, its pure
   svg()) and tools/evo-pedigree.js, then, given a slug, that tool's own model
   evolution/assets/tools/math/<slug>.js (EvoMath.<camelSlug>).
   So a validator recomputes every number with the code students run, and
   each tool's validator loads only its own model (no builder waits on
   another). Each slug gets its own sandbox, cached. */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { ROOT } from '../evolution-build.mjs';

const cache = new Map();
export function runtime(slug) {
  const key = slug || '';
  if (cache.has(key)) return cache.get(key);
  const ctx = {};
  ctx.window = ctx;
  vm.createContext(ctx);
  const files = ['evo-expr.js', 'evo-math.js', 'evo-calc.js', 'evo-grade.js', 'tools/evo-tool-math.js', 'tools/evo-plot.js', 'tools/evo-pedigree.js'].map(f => join(ROOT, 'evolution', 'assets', f));
  if (slug) files.push(join(ROOT, 'evolution', 'assets', 'tools', 'math', `${slug}.js`));
  for (const p of files) if (existsSync(p)) vm.runInContext(readFileSync(p, 'utf8'), ctx, { filename: p.slice(ROOT.length + 1) });
  const M = ctx.EvoMath;
  const out = { M, Expr: ctx.EvoExpr, Tex: ctx.EvoTex, Calc: ctx.EvoCalc, Grade: ctx.EvoGrade, Plot: ctx.EvoPlot, Pedigree: ctx.EvoPedigree, model: slug && M ? M[M.camel(slug)] : undefined };
  cache.set(key, out);
  return out;
}

/* A tool's topic must be a topic of the map (docs/evolution-dependency-map.json). */
export const topicOk = (id, map) => !!(map && map.topicById(id));
// The map's skills (docs/evolution-dependency-map.json, practices).
export const SKILLS = new Set(['1', '2', '3', '4', '5', '6']);
export const LEVELS = ['recall', 'apply', 'analyze'];
// An explanation never names an option by letter or position (options are shuffled).
export const POS_RE = /\b[Oo]ptions?\s+(one|two|three|four|five|[1-6]|[A-F])\b|\b(first|second|third|fourth|fifth|last|above|below)\s+(option|choice|answer)\b|\b(choice|answer)\s+[A-F]\b|\(\s*[A-E]\s*\)|\b[A-E]\s+(and|or)\s+[A-E]\b/;
