#!/usr/bin/env node
/* Accuracy pass helper: print the readable text of a site page (notes, lesson, tool) so a reviewer can
   read what a student reads without the page chrome. Keeps figure labels (SVG <text>), alt text and
   aria labels, marks headings, drops scripts, styles and the site header and footer.

   node scripts/accuracy/page-text.mjs ochem/notes/orbitals.html [more files]

   The output is for reading only. To patch, find the exact source string in the file itself
   (grep -n) and put that in the patch's "find". See docs/accuracy-pass-2026-12.md. */
import { readFileSync } from 'node:fs';

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rarr: '→',
  larr: '←', harr: '↔', deg: '°', times: '×', minus: '−', plusmn: '±', middot: '·', hellip: '…', rsquo: '’',
  lsquo: '‘', rdquo: '”', ldquo: '“', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ', mu: 'μ',
  pi: 'π', sigma: 'σ', le: '≤', ge: '≥', ne: '≠', asymp: '≈', reg: '®', copy: '©', sup2: '²', sup3: '³' };
const decode = (s) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&([a-z0-9]+);/gi, (m, n) => ENT[n] ?? m);

// Lesson steps, quizzes and explanations often live in a big inline script. Print its string literals
// (the words a student sees), in order, so they get checked too.
function inlineStrings(html) {
  const out = [];
  for (const m of html.matchAll(/<script(?:\s+type="application\/json")?[^>]*>([\s\S]*?)<\/script>/gi)) {
    const js = m[1];
    if (js.length < 2000 || /^\s*\{\s*"@context"/.test(js)) continue;
    for (const s of js.matchAll(/(["'`])((?:\\.|(?!\1)[^\\\n])*)\1/g)) {
      let t = s[2].replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
        .replace(/\\(.)/g, '$1').replace(/<[^>]+>/g, ' ');
      t = decode(t).replace(/\s+/g, ' ').trim();
      if (t.split(' ').length >= 3 && /[a-z]{3}/i.test(t) && !/^[\w.$-]+$/.test(t)) out.push(t);
    }
  }
  return out.length ? `\n\n----- inline lesson text (string literals) -----\n${out.join('\n')}` : '';
}

function text(html) {
  return body(html) + inlineStrings(html);
}

function body(html) {
  let h = html;
  h = h.replace(/<head[\s\S]*?<\/head>/i, '');
  h = h.replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, ' ');
  h = h.replace(/<!--[\s\S]*?-->/g, ' ');
  h = h.replace(/<(header|footer)\b[^>]*class="[^"]*(site|levl)[^"]*"[\s\S]*?<\/\1>/gi, ' ');
  h = h.replace(/<nav\b[\s\S]*?<\/nav>/gi, ' ');
  // figure labels and accessible text
  h = h.replace(/<text\b[^>]*>([\s\S]*?)<\/text>/gi, (_, t) => ` [label: ${t.replace(/<[^>]+>/g, '')}] `);
  h = h.replace(/<img\b[^>]*\balt="([^"]*)"[^>]*>/gi, (_, a) => (a ? ` [image: ${a}] ` : ' '));
  h = h.replace(/<svg\b[^>]*\baria-label="([^"]*)"[^>]*>/gi, (m, a) => ` [figure: ${a}] ${m}`);
  h = h.replace(/<h([1-6])\b[^>]*>/gi, (_, n) => `\n\n${'#'.repeat(+n)} `);
  h = h.replace(/<\/h[1-6]>/gi, '\n');
  h = h.replace(/<(li)\b[^>]*>/gi, '\n- ');
  h = h.replace(/<(br|hr)\b[^>]*>/gi, '\n');
  h = h.replace(/<\/(p|div|section|article|tr|table|ul|ol|figure|figcaption|details|summary|blockquote)>/gi, '\n');
  h = h.replace(/<(td|th)\b[^>]*>/gi, ' | ');
  h = h.replace(/<sup>([\s\S]*?)<\/sup>/gi, '^$1');
  h = h.replace(/<sub>([\s\S]*?)<\/sub>/gi, '_$1');
  h = h.replace(/<[^>]+>/g, '');
  h = decode(h);
  return h.split('\n').map((l) => l.replace(/[ \t]+/g, ' ').trim()).filter(Boolean).join('\n')
    .replace(/\n{3,}/g, '\n\n');
}

for (const f of process.argv.slice(2)) {
  console.log(`===== ${f} =====`);
  console.log(text(readFileSync(f, 'utf8')));
}
