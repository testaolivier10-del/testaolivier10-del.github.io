/* The Calculus math runtime, for node: the very files the
   browser runs (collegecalculus/assets/ccl-expr.js, ccl-math.js,
   ccl-calc.js, ccl-grade.js, tools/ccl-plot.js and
   tools/ccl-pedigree.js), loaded once into a vm
   context, so the generator, the content check and the tests parse, render,
   compute and plot exactly as a student's page does.

     import { Expr, Tex, Plot, Calc, Grade, mathHtml, renderDeep } from './collegecalculus-mathlib.mjs';
     Expr  = CclExpr  (parse, evaluate, dims, gradeSetup, toTex)
     Tex   = CclTex   (render, html, text, plain, check)
     Plot  = CclPlot  (svg, expand, frame, ticks)
     Pedigree = CclPedigree (check, layout, text, svg, html)
     Calc  = CclCalc  (every calculation recipe)
     Grade = CclGrade (numbers, probabilities typed any way, builders)
     mathHtml(str)     $...$ rendered to MathML, strict: a typo throws; long chains wrap
     renderDeep(value, skip)  every string field with $ rendered, except the keys in `skip` */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const ctx = { Math, Number, String, Array, Object, JSON, Error, isFinite, parseFloat, RegExp };
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ['ccl-expr.js', 'ccl-cas.js', 'ccl-math.js', 'ccl-calc.js', 'ccl-grade.js', 'tools/ccl-plot.js', 'tools/ccl-pedigree.js', 'pages/exam-pick.js'])
  vm.runInContext(readFileSync(join(ROOT, 'collegecalculus', 'assets', f), 'utf8'), ctx, { filename: f });

export const Expr = ctx.CclExpr;
export const Cas = ctx.CclCas;   // expressions a student types: trig, exact values, + C
export const Tex = ctx.CclTex;
export const Plot = ctx.CclPlot;
export const Pedigree = ctx.CclPedigree;
export const Calc = ctx.CclCalc;
// What an exam counts as a problem: a numeric, a setup or an item in a set.
export const isProblem = q => ctx.CclExamPick.isProblem(q);
export const Grade = ctx.CclGrade;
// wrap: long inline chains may break at = (ccl-math.js), for authored prose and options.
export const mathHtml = s => Tex.html(s, { strict: true, wrap: true });

// Fields that hold keys, ids, units or expressions in the student syntax: never TeX.
export const RAW_KEYS = new Set(['id', 'slug', 'topic', 'unit', 'units', 'type', 'kind', 'answer', 'expr', 'fn', 'vars', 'mode', 'practice', 'stimulus', 'figure', 'cls', 'level', 'diff', 'href', 'src', 'set', 'from', 'pedigree']);
export function renderDeep(v, skip = RAW_KEYS) {
  if (typeof v === 'string') return v.includes('$') ? mathHtml(v) : v;
  if (Array.isArray(v)) return v.map(x => renderDeep(x, skip));
  if (v && typeof v === 'object') {
    const out = {};
    for (const [k, x] of Object.entries(v)) out[k] = skip.has(k) ? x : renderDeep(x, skip);
    return out;
  }
  return v;
}
