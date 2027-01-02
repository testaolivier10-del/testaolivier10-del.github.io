/* Shared helpers for the Developmental Psychology tool validators (one per
   tool, scripts/lib/developmentalpsychology-tool-checks/<slug>.mjs, run by
   check-developmentalpsychology-content.mjs). Not a validator itself: its name starts with "_"
   and no data file is named after it. Forked from
   scripts/lib/apenv-tool-checks/_shared.mjs.

   runtime(slug?) loads the browser's pure tool code in a vm sandbox, the
   same files the tool page loads: developmentalpsychology/assets/dvp-expr.js
   (DvpExpr), dvp-math.js (DvpTex), dvp-calc.js (DvpCalc, every
   calculation recipe), dvp-grade.js (DvpGrade), tools/dvp-tool-math.js
   (DvpMath, the shared helpers) and tools/dvp-plot.js (DvpPlot, its pure
   svg()) and tools/dvp-pedigree.js, then, given a slug, that tool's own model
   developmentalpsychology/assets/tools/math/<slug>.js (DvpMath.<camelSlug>).
   So a validator recomputes every number with the code students run, and
   each tool's validator loads only its own model (no builder waits on
   another). Each slug gets its own sandbox, cached. */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { ROOT } from '../developmentalpsychology-build.mjs';

const cache = new Map();
export function runtime(slug) {
  const key = slug || '';
  if (cache.has(key)) return cache.get(key);
  const ctx = {};
  ctx.window = ctx;
  vm.createContext(ctx);
  const files = ['dvp-expr.js', 'dvp-math.js', 'dvp-calc.js', 'dvp-grade.js', 'tools/dvp-tool-math.js', 'tools/dvp-plot.js', 'tools/dvp-pedigree.js'].map(f => join(ROOT, 'developmentalpsychology', 'assets', f));
  if (slug) files.push(join(ROOT, 'developmentalpsychology', 'assets', 'tools', 'math', `${slug}.js`));
  for (const p of files) if (existsSync(p)) vm.runInContext(readFileSync(p, 'utf8'), ctx, { filename: p.slice(ROOT.length + 1) });
  const M = ctx.DvpMath;
  const out = { M, Expr: ctx.DvpExpr, Tex: ctx.DvpTex, Calc: ctx.DvpCalc, Grade: ctx.DvpGrade, Plot: ctx.DvpPlot, Pedigree: ctx.DvpPedigree, model: slug && M ? M[M.camel(slug)] : undefined };
  cache.set(key, out);
  return out;
}

/* A tool's topic must be a topic of the map (docs/developmentalpsychology-dependency-map.json). */
export const topicOk = (id, map) => !!(map && map.topicById(id));
// The map's skills (docs/developmentalpsychology-dependency-map.json, practices).
export const SKILLS = new Set(['1', '2', '3', '4', '5', '6']);
export const LEVELS = ['recall', 'apply', 'analyze'];
// An explanation never names an option by letter or position (options are shuffled).
export const POS_RE = /\b[Oo]ptions?\s+(one|two|three|four|five|[1-6]|[A-F])\b|\b(first|second|third|fourth|fifth|last|above|below)\s+(option|choice|answer)\b|\b(choice|answer)\s+[A-F]\b|\(\s*[A-E]\s*\)|\b[A-E]\s+(and|or)\s+[A-E]\b/;
