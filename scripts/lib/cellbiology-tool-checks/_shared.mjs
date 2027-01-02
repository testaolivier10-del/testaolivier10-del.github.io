/* Shared helpers for the Cell and Molecular Biology tool validators (one per
   tool, scripts/lib/cellbiology-tool-checks/<slug>.mjs, run by
   check-cellbiology-content.mjs). Not a validator itself: its name starts with "_"
   and no data file is named after it. Forked from
   scripts/lib/apenv-tool-checks/_shared.mjs.

   runtime(slug?) loads the browser's pure tool code in a vm sandbox, the
   same files the tool page loads: cellbiology/assets/cel-expr.js
   (CelExpr), cel-math.js (CelTex), cel-calc.js (CelCalc, every
   calculation recipe), cel-grade.js (CelGrade), tools/cel-tool-math.js
   (CelMath, the shared helpers) and tools/cel-plot.js (CelPlot, its pure
   svg()) and tools/cel-pedigree.js, then, given a slug, that tool's own model
   cellbiology/assets/tools/math/<slug>.js (CelMath.<camelSlug>).
   So a validator recomputes every number with the code students run, and
   each tool's validator loads only its own model (no builder waits on
   another). Each slug gets its own sandbox, cached. */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { ROOT } from '../cellbiology-build.mjs';

const cache = new Map();
export function runtime(slug) {
  const key = slug || '';
  if (cache.has(key)) return cache.get(key);
  const ctx = {};
  ctx.window = ctx;
  vm.createContext(ctx);
  const files = ['cel-expr.js', 'cel-math.js', 'cel-calc.js', 'cel-grade.js', 'tools/cel-tool-math.js', 'tools/cel-plot.js', 'tools/cel-pedigree.js'].map(f => join(ROOT, 'cellbiology', 'assets', f));
  if (slug) files.push(join(ROOT, 'cellbiology', 'assets', 'tools', 'math', `${slug}.js`));
  for (const p of files) if (existsSync(p)) vm.runInContext(readFileSync(p, 'utf8'), ctx, { filename: p.slice(ROOT.length + 1) });
  const M = ctx.CelMath;
  const out = { M, Expr: ctx.CelExpr, Tex: ctx.CelTex, Calc: ctx.CelCalc, Grade: ctx.CelGrade, Plot: ctx.CelPlot, Pedigree: ctx.CelPedigree, model: slug && M ? M[M.camel(slug)] : undefined };
  cache.set(key, out);
  return out;
}

/* A tool's topic must be a topic of the map (docs/cellbiology-dependency-map.json). */
export const topicOk = (id, map) => !!(map && map.topicById(id));
// The map's skills (docs/cellbiology-dependency-map.json, practices).
export const SKILLS = new Set(['1', '2', '3', '4', '5', '6']);
export const LEVELS = ['recall', 'apply', 'analyze'];
// An explanation never names an option by letter or position (options are shuffled).
export const POS_RE = /\b[Oo]ptions?\s+(one|two|three|four|five|[1-6]|[A-F])\b|\b(first|second|third|fourth|fifth|last|above|below)\s+(option|choice|answer)\b|\b(choice|answer)\s+[A-F]\b|\(\s*[A-E]\s*\)|\b[A-E]\s+(and|or)\s+[A-E]\b/;
