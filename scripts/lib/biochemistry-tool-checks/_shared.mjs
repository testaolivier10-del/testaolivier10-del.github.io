/* Shared helpers for the Biochemistry tool validators (one per
   tool, scripts/lib/biochemistry-tool-checks/<slug>.mjs, run by
   check-biochemistry-content.mjs). Not a validator itself: its name starts with "_"
   and no data file is named after it. Forked from
   scripts/lib/apenv-tool-checks/_shared.mjs.

   runtime(slug?) loads the browser's pure tool code in a vm sandbox, the
   same files the tool page loads: biochemistry/assets/bch-expr.js
   (BchExpr), bch-math.js (BchTex), bch-calc.js (BchCalc, every
   calculation recipe), bch-grade.js (BchGrade), tools/bch-tool-math.js
   (BchMath, the shared helpers) and tools/bch-plot.js (BchPlot, its pure
   svg()) and tools/bch-pedigree.js, then, given a slug, that tool's own model
   biochemistry/assets/tools/math/<slug>.js (BchMath.<camelSlug>).
   So a validator recomputes every number with the code students run, and
   each tool's validator loads only its own model (no builder waits on
   another). Each slug gets its own sandbox, cached. */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { ROOT } from '../biochemistry-build.mjs';

const cache = new Map();
export function runtime(slug) {
  const key = slug || '';
  if (cache.has(key)) return cache.get(key);
  const ctx = {};
  ctx.window = ctx;
  vm.createContext(ctx);
  const files = ['bch-expr.js', 'bch-math.js', 'bch-calc.js', 'bch-grade.js', 'tools/bch-tool-math.js', 'tools/bch-plot.js', 'tools/bch-pedigree.js'].map(f => join(ROOT, 'biochemistry', 'assets', f));
  if (slug) files.push(join(ROOT, 'biochemistry', 'assets', 'tools', 'math', `${slug}.js`));
  for (const p of files) if (existsSync(p)) vm.runInContext(readFileSync(p, 'utf8'), ctx, { filename: p.slice(ROOT.length + 1) });
  const M = ctx.BchMath;
  const out = { M, Expr: ctx.BchExpr, Tex: ctx.BchTex, Calc: ctx.BchCalc, Grade: ctx.BchGrade, Plot: ctx.BchPlot, Pedigree: ctx.BchPedigree, model: slug && M ? M[M.camel(slug)] : undefined };
  cache.set(key, out);
  return out;
}

/* A tool's topic must be a topic of the map (docs/biochemistry-dependency-map.json). */
export const topicOk = (id, map) => !!(map && map.topicById(id));
// The map's skills (docs/biochemistry-dependency-map.json, practices).
export const SKILLS = new Set(['1', '2', '3', '4', '5', '6']);
export const LEVELS = ['recall', 'apply', 'analyze'];
// An explanation never names an option by letter or position (options are shuffled).
export const POS_RE = /\b[Oo]ptions?\s+(one|two|three|four|five|[1-6]|[A-F])\b|\b(first|second|third|fourth|fifth|last|above|below)\s+(option|choice|answer)\b|\b(choice|answer)\s+[A-F]\b|\(\s*[A-E]\s*\)|\b[A-E]\s+(and|or)\s+[A-E]\b/;
