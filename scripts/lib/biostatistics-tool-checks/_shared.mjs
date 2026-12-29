/* Shared helpers for the Biostatistics tool validators (one per
   tool, scripts/lib/biostatistics-tool-checks/<slug>.mjs, run by
   check-biostatistics-content.mjs). Not a validator itself: its name starts with "_"
   and no data file is named after it. Forked from
   scripts/lib/apenv-tool-checks/_shared.mjs.

   runtime(slug?) loads the browser's pure tool code in a vm sandbox, the
   same files the tool page loads: biostatistics/assets/bst-expr.js
   (BstExpr), bst-math.js (BstTex), bst-calc.js (BstCalc, every
   calculation recipe), bst-grade.js (BstGrade), tools/bst-tool-math.js
   (BstMath, the shared helpers) and tools/bst-plot.js (BstPlot, its pure
   svg()) and tools/bst-pedigree.js, then, given a slug, that tool's own model
   biostatistics/assets/tools/math/<slug>.js (BstMath.<camelSlug>).
   So a validator recomputes every number with the code students run, and
   each tool's validator loads only its own model (no builder waits on
   another). Each slug gets its own sandbox, cached. */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { ROOT } from '../biostatistics-build.mjs';

const cache = new Map();
export function runtime(slug) {
  const key = slug || '';
  if (cache.has(key)) return cache.get(key);
  const ctx = {};
  ctx.window = ctx;
  vm.createContext(ctx);
  const files = ['bst-expr.js', 'bst-math.js', 'bst-calc.js', 'bst-grade.js', 'tools/bst-tool-math.js', 'tools/bst-plot.js', 'tools/bst-pedigree.js'].map(f => join(ROOT, 'biostatistics', 'assets', f));
  if (slug) files.push(join(ROOT, 'biostatistics', 'assets', 'tools', 'math', `${slug}.js`));
  for (const p of files) if (existsSync(p)) vm.runInContext(readFileSync(p, 'utf8'), ctx, { filename: p.slice(ROOT.length + 1) });
  const M = ctx.BstMath;
  const out = { M, Expr: ctx.BstExpr, Tex: ctx.BstTex, Calc: ctx.BstCalc, Grade: ctx.BstGrade, Plot: ctx.BstPlot, Pedigree: ctx.BstPedigree, model: slug && M ? M[M.camel(slug)] : undefined };
  cache.set(key, out);
  return out;
}

/* A tool's topic must be a topic of the map (docs/biostatistics-dependency-map.json). */
export const topicOk = (id, map) => !!(map && map.topicById(id));
// The map's skills (docs/biostatistics-dependency-map.json, practices).
export const SKILLS = new Set(['1', '2', '3', '4', '5', '6']);
export const LEVELS = ['recall', 'apply', 'analyze'];
// An explanation never names an option by letter or position (options are shuffled).
export const POS_RE = /\b[Oo]ptions?\s+(one|two|three|four|five|[1-6]|[A-F])\b|\b(first|second|third|fourth|fifth|last|above|below)\s+(option|choice|answer)\b|\b(choice|answer)\s+[A-F]\b|\(\s*[A-E]\s*\)|\b[A-E]\s+(and|or)\s+[A-E]\b/;
