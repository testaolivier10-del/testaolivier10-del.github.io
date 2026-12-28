/* The College Physics math runtime, for node: the very files the
   browser runs (collegephysics/assets/cph-expr.js, cph-math.js,
   cph-calc.js, cph-grade.js, tools/cph-plot.js and
   tools/cph-pedigree.js), loaded once into a vm
   context, so the generator, the content check and the tests parse, render,
   compute and plot exactly as a student's page does.

     import { Expr, Tex, Plot, Calc, Grade, mathHtml, renderDeep } from './collegephysics-mathlib.mjs';
     Expr  = CphExpr  (parse, evaluate, dims, gradeSetup, toTex)
     Tex   = CphTex   (render, html, text, plain, check)
     Plot  = CphPlot  (svg, expand, frame, ticks)
     Pedigree = CphPedigree (check, layout, text, svg, html)
     Calc  = CphCalc  (every calculation recipe)
     Grade = CphGrade (numbers, probabilities typed any way, builders)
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
for (const f of ['cph-expr.js', 'cph-math.js', 'cph-calc.js', 'cph-grade.js', 'tools/cph-plot.js', 'tools/cph-pedigree.js', 'pages/exam-pick.js'])
  vm.runInContext(readFileSync(join(ROOT, 'collegephysics', 'assets', f), 'utf8'), ctx, { filename: f });

export const Expr = ctx.CphExpr;
export const Tex = ctx.CphTex;
export const Plot = ctx.CphPlot;
export const Pedigree = ctx.CphPedigree;
export const Calc = ctx.CphCalc;
// What an exam counts as a problem: a numeric, a setup or an item in a set.
export const isProblem = q => ctx.CphExamPick.isProblem(q);
export const Grade = ctx.CphGrade;
// wrap: long inline chains may break at = (cph-math.js), for authored prose and options.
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
