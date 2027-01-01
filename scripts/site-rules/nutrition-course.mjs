/* Every Nutrition page reads as a college course and can be reported on: no AP® course's words left over from the
   engine it was forked from (AP®, College Board, "Unit 3", free response, Beta), no line about who has or has not
   reviewed it (owner rule: About and Sources say that), a "Report a problem" button with its script, and, while no
   chapter is published, noindex on every page. */
import { readFileSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const WORDS = [[/\bAP(?:®|&reg;)/, 'AP®'], [/College Board/, 'College Board'], [/\bUnit \d+\b/, 'a numbered unit (say chapter)'], [/\bfree[- ]response\b/i, 'free response (say written problem)'],
  [/\bBeta\b(?![\s-]*(?:carotene|oxidation|cells?|cryptoxanthin|glucans?|blockers?|agonists?|alanine|hydroxy\w*|lactoglobulin)\b)/i, 'a Beta label'], [/not (?:yet )?been reviewed|reviewed by (?:an?|our) /i, 'a claim about review']];
export default function nutritionCourse({ ROOT, fail, htmlFiles }) {
  const pf = join(ROOT, 'nutrition', 'data', 'published.json');
  const hidden = !existsSync(pf) || !JSON.parse(readFileSync(pf, 'utf8')).chapters.length;
  for (const file of htmlFiles) {
    const rel = relative(ROOT, file).split(sep).join('/');
    if (!rel.startsWith('nutrition/') || rel.startsWith('nutrition/data/')) continue;
    const html = readFileSync(file, 'utf8');
    if (hidden && existsSync(pf) && !/<meta name="robots" content="noindex/.test(html)) fail(`${rel}: the course is not published, so every page is noindex`);
    if (/<meta http-equiv="refresh"/i.test(html)) continue;
    const words = html.replace(/<script\b(?![^>]*json)[\s\S]*?<\/script>/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ');
    for (const [re, what] of WORDS) if (re.test(words)) fail(`${rel}: ${what}: "${words.match(re)[0]}"`);
    if (rel === 'nutrition/videos.html') continue;
    if (!/class="report-btn"[^>]*data-report-course="nutrition"/.test(html)) fail(`${rel}: no "Report a problem" button for the course`);
    if (!/assets\/report-question\.js/.test(html)) fail(`${rel}: has a Report button but does not load assets/report-question.js`);
    const m = rel.match(/^nutrition\/notes\/([^/]+)\.html$/);
    if (m && !html.includes(`data-report-question="notes:${m[1]}"`)) fail(`${rel}: the notes page has no page report (notes:${m[1]})`);
  }
}
