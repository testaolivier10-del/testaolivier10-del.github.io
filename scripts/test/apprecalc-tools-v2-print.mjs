/* Shared by the AP® Precalculus tools v2 tests (symbolic steps, rate of change, polar graphs): misprints an exact form
   must never show ("= ≈", "1x", "+ -", a power of 1, "+ 0", "0x", NaN). Not a test itself. */
export const PRINT_BAD = [[/=\s*\\approx|=\s*≈/, '"= ≈"'], [/(^|[^\d.\w}])1(x|u|\\sin|\\cos|\\tan|\\ln|\\log|e\^)/, '"1x"'], [/(^|[^\d.\w])-1(x|u|\\sin|\\cos|\\tan|\\ln|\\log)/, '"-1x"'],
  [/[+-]\s+-\s?\d/, '"+ -" or "- -"'], [/\^\{1\}/, 'a power of 1'], [/\+ 0(?![.\d])/, '"+ 0"'], [/(^|[^\d.])0(x|\\sin|\\cos)/, '"0x"'], [/NaN|undefined\$|Infinity/, 'NaN']];
// Rendered HTML is read through each formula's TeX (its annotation) and its words, never its MathML tags.
const plainOf = s => String(s).replace(/<math[\s\S]*?<annotation[^>]*>([\s\S]*?)<\/annotation>[\s\S]*?<\/math>/g, (m, t) => '$' + t.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>') + '$').replace(/<span class="sr-only">[\s\S]*?<\/span>/g, '').replace(/<[^>]+>/g, '');
export function printProblems(strs) {
  const out = [];
  for (const s0 of strs) { const s = plainOf(s0); for (const [re, n] of PRINT_BAD) if (re.test(s)) out.push(`${n}: ${s.slice(0, 140)}`); }
  return out;
}
