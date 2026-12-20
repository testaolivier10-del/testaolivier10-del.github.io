/* One course's Free vs Premium card: the cover and name, the table, the buy area (founding price, per-day price,
   Unlock and Start free, the refund line), the competitor comparison and the fine print, all from assets/premium.js.
   Written by courseSection() for premium.html (scripts/build-pricing.mjs, folded, one per course) and for the
   course home of a visitor without Premium (scripts/lib/r3-home.mjs, open; course redesign r4, decision 2), so the
   two can never say different things. The page that shows it carries premium.js (the buy button, data-premium-buy,
   and the per-day price, .pp-day) and the small scripts that swap the founding price after its date and switch
   between two passes. */
import { premiumData, money, foundingPrice, longDate, compareTable, guaranteeText, SURE, dayAfterUS } from './premium-data.mjs';
import { PAID } from './courses.mjs';

const { COURSES, FOUNDING } = premiumData();
const founding = FOUNDING && FOUNDING.until ? FOUNDING : null;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const lowest = (c) => c.passes.reduce((a, b) => (b.price < a.price ? b : a));

export const COURSE_URL = Object.fromEntries(PAID.map((c) => [c.key, c.path]));

/* Where each "For comparison" line in premium.js comes from (checked on the
   competitors' own pages, 2026-10-25). Re-check before changing a sentence. */
const AP_SOURCES = [['Fiveable', 'https://fiveable.me/pricing']];
const COMPARE_SOURCES = {
  nremt: [['App Store', 'https://apps.apple.com/us/app/pocket-prep-ems-2026/id1503584128']],
  apbio: AP_SOURCES, apchem: AP_SOURCES, apphys: AP_SOURCES, apcalc: AP_SOURCES, apstat: AP_SOURCES, apenv: AP_SOURCES, appsych: AP_SOURCES, apprecalc: AP_SOURCES, apcalcbc: AP_SOURCES, apmacro: [...AP_SOURCES, ['UWorld', 'https://collegeprep.uworld.com/ap/']], apmicro: AP_SOURCES, aphug: [...AP_SOURCES, ['UWorld', 'https://collegeprep.uworld.com/ap/']],
};

/* A price that changes on its own when the founding offer ends, with no
   rebuild: the page's script swaps [data-founding-until] for
   [data-founding-after] after the date. */
export function priceSpans(price) {
  return founding
    ? `<span data-founding-until="${founding.until}">${money(foundingPrice(price))}</span><span data-founding-after="${founding.until}" hidden>${money(price)}</span>`
    : money(price);
}
/* "Founding price · $25 from February 1, 2027": when the full price starts,
   never a struck-through price nobody has paid yet (FTC 16 CFR 233). */
function foundingNote(p) {
  return founding ? `<span data-founding-until="${founding.until}">Founding price &middot; ${money(p.price)} from ${dayAfterUS(founding.until)}</span>` : '';
}

/* One <details> per course (polish 2026-10-17, A8): on premium.html the page opens on the course the visitor came
   from and the rest stay folded to one line with their lowest price. Inside, the Free vs Premium table and one buy
   button that goes straight to checkout (owner 2026-10-28); a course with two passes gets a switch above it.
   o (the course home): { up: path to the site root, open: true, start: the Start free link, source: the analytics
   source of the buy button, h: the heading level } */
export function courseSection(key, o = {}) {
  const up = o.up || '';
  const c = COURSES[key];
  const low = lowest(c);
  const multi = c.passes.length > 1;
  const h = o.h || 'h2';
  const head = multi
    ? c.passes.map((p) => `<span data-pp-for="${p.id}"${p === low ? '' : ' hidden'}>${priceSpans(p.price)}</span>`).join('')
    : priceSpans(low.price);
  const sw = multi ? `
          <fieldset class="pp-switch"><legend class="sr-only">Pass length</legend>${c.passes.map((p) => `<label><input type="radio" name="pp-pass-${key}" value="${p.id}"${p === low ? ' checked' : ''}><span>${esc(p.label)}</span></label>`).join('')}</fieldset>` : '';
  if (o.split) return splitSection(key, c, low, multi, h, sw, o, up);
  return `
        <details class="pp-course" id="${key}" data-path="${COURSE_URL[key]}"${o.open ? ' open' : ''}>
          <summary><img class="pp-cover" src="${up}assets/covers/thumb/${key}.svg" alt="" width="640" height="320" loading="lazy" decoding="async"><${h} id="pp-${key}">${esc(c.name)}</${h}><span class="pp-from">${multi ? 'from ' : ''}${priceSpans(low.price)}${c.passes.length === 1 ? `<small class="pp-len">${c.passes[0].until ? 'school year' : esc(c.passes[0].label)}</small>` : ''}</span></summary>
          <div class="pp-body" data-premium-scope>${sw}
          ${compareTable(c, head)}
          <div class="pp-buy">
            <p class="pp-note">${c.passes.map((p) => `<span data-pp-for="${p.id}"${p === low ? '' : ' hidden'}>${p.until ? `One pass, valid through ${esc(longDate(p.until))} whenever you buy it. ` : `One payment for ${esc(p.label.toLowerCase())}. `}${foundingNote(p)}<small class="pp-day" data-pass="${p.id}"></small></span>`).join('')}</p>
            <p class="pp-actions"><button type="button" class="btn-press pp-cta" data-premium-buy="${low.id}" data-premium-source="${o.source || 'pricing-page'}">Unlock for ${c.passes.map((p) => `<span data-pp-for="${p.id}"${p === low ? '' : ' hidden'}>${priceSpans(p.price)}</span>`).join('')}</button> <a href="${o.start || COURSE_URL[key]}">Start free</a></p>
            <p class="pp-sure">${esc(SURE)}</p>
            <p class="pp-msg" data-premium-msg role="status"></p>
          </div>${c.compare ? `
          <p class="pp-compare">For comparison: ${esc(c.compare)} Source: ${(COMPARE_SOURCES[key] || []).map(([n, u]) => `<a href="${u}" rel="noopener">${esc(n)}</a>`).join(', ')}.</p>` : ''}
          ${c.guarantee ? `<details class="pp-guarantee" id="pass-or-extend"><summary>Pass-or-extend: if you don&rsquo;t pass the NREMT during your pass, you can claim more days free.</summary><p>${esc(guaranteeText())} <a href="${up}terms.html#pass-or-extend">The full terms</a>.</p></details>` : ''}
          <p class="pp-terms"><a href="${up}terms.html#premium">Fine print and terms</a></p>
          </div>
        </details>`;
}

/* The scripts a page showing courseSection() needs (premium.html carries its own, longer copies; the course home
   uses this one): the founding price ends on its date without a rebuild, a two-pass course's switch picks what the
   button buys, and premium.js writes each pass's price per day once it has loaded. */
export const SECTION_SCRIPT = `<script>(function(){var n=Date.now();[].forEach.call(document.querySelectorAll('.pp-course [data-founding-until]'),function(e){if(n>Date.parse(e.getAttribute('data-founding-until')+'T23:59:59Z'))e.hidden=true;});[].forEach.call(document.querySelectorAll('.pp-course [data-founding-after]'),function(e){if(n>Date.parse(e.getAttribute('data-founding-after')+'T23:59:59Z'))e.hidden=false;});document.addEventListener('change',function(e){var r=e.target;if(!r||r.type!=='radio'||!/^pp-pass-/.test(r.name))return;var b=r.closest('.pp-body');b.querySelector('[data-premium-buy]').setAttribute('data-premium-buy',r.value);[].forEach.call(b.querySelectorAll('[data-pp-for]'),function(x){x.hidden=x.getAttribute('data-pp-for')!==r.value;});});document.addEventListener('DOMContentLoaded',function(){var P=window.LevlPremium;if(P&&P.perDay)[].forEach.call(document.querySelectorAll('.pp-day[data-pass]'),function(x){x.textContent=P.perDay(x.getAttribute('data-pass'));});});})();</script>`;


/* The course home's card (owner 2026-11-24, from the decluttered mockup): Free and Premium side by side as two short
   lists, one price, one button, and the small print under them. It reads the same rows and passes as the table on
   premium.html (compareTable), so the two cannot disagree; only the layout differs. */
function splitSection(key, c, low, multi, h, sw, o, up) {
  const item = (label, v) => (v === 'yes' ? esc(label) : `${esc(label)}: ${esc(v)}`);
  const free = c.rows.filter((r) => r[1] !== 'no').map((r) => `<li>${item(r[0], r[1])}</li>`).join('');
  const prem = c.rows.filter((r) => r[1] === 'no' || (r[1] !== 'yes' && r[2] !== 'no')).map((r) => `<li>${item(r[0], r[2])}</li>`).join('');
  const passSpans = (fn) => c.passes.map((p) => `<span data-pp-for="${p.id}"${p === low ? '' : ' hidden'}>${fn(p)}</span>`).join('');
  const price = passSpans((p) => priceSpans(p.price));
  const sub = passSpans((p) => (founding ? foundingNote(p) : esc(p.label)));
  const sure = passSpans((p) => (p.until ? `One pass through ${esc(longDate(p.until))}` : `One payment for ${esc(p.label.toLowerCase())}`));
  return `
        <details class="pp-course" id="${key}" data-path="${COURSE_URL[key]}"${o.open ? ' open' : ''}>
          <summary><img class="pp-cover" src="${up}assets/covers/thumb/${key}.svg" alt="" width="640" height="320" loading="lazy" decoding="async"><${h} id="pp-${key}">${esc(c.name)}</${h}><span class="pp-from">${multi ? 'from ' : ''}${priceSpans(low.price)}</span></summary>
          <div class="pp-body" data-premium-scope>${sw}
          <div class="sp">
            <div class="sp-free"><p class="sp-h">Free</p><p class="sp-p"><b>$0</b></p><ul>${free}</ul><a class="sp-start" href="${o.start || COURSE_URL[key]}">Start free</a></div>
            <div class="sp-prem"><p class="sp-h">Premium <span>everything in Free, plus</span></p><p class="sp-p"><b>${price}</b><small>${sub}</small></p><ul>${prem}</ul>
              <button type="button" class="btn-press pp-cta" data-premium-buy="${low.id}" data-premium-source="${o.source || 'pricing-page'}">Unlock Premium</button></div>
          </div>
          <p class="pp-msg" data-premium-msg role="status"></p>
          <p class="sp-sure">${sure} &middot; ${esc(SURE)}</p>${c.compare ? `
          <p class="sp-sure sp-2">For comparison: ${esc(c.compare)} Source: ${(COMPARE_SOURCES[key] || []).map(([n, u]) => `<a href="${u}" rel="noopener">${esc(n)}</a>`).join(', ')}. &middot; <a href="${up}terms.html#premium">Fine print and terms</a></p>` : `
          <p class="sp-sure sp-2"><a href="${up}terms.html#premium">Fine print and terms</a></p>`}${c.guarantee ? `
          <details class="pp-guarantee" id="pass-or-extend"><summary>Pass-or-extend: if you don&rsquo;t pass the NREMT during your pass, you can claim more days free.</summary><p>${esc(guaranteeText())} <a href="${up}terms.html#pass-or-extend">The full terms</a>.</p></details>` : ''}
          </div>
        </details>`;
}

/* premium.html's card (owner 2026-12-12, "Premium page rethink"): one course at a time, picked from the chips above
   it. Left, what Premium adds: only the rows that differ, and the rows the same in both as one "Free in both" line.
   Right, the buy column: the price (or the two pass lengths as choices), one button, and the three promises right
   under it, where doubt peaks. The founding price shows when the full price starts, never struck through (FTC 16
   CFR 233). Same data, buy button and scripts (data-premium-buy, data-pp-for, pp-pass-<key>, .pp-day) as
   courseSection(). */
const SHORT = [[/^NREMT-EMT Prep$/, 'NREMT'], [/^Organic Chemistry$/, 'Org Chem'], [/^Anatomy & Physiology$/, 'A&P'], [/Calculus/, 'Calc'], [/Precalculus/, 'Precalc'], [/Environmental Science/, 'Env Sci'], [/Macroeconomics/, 'Macro'], [/Microeconomics/, 'Micro'], [/Human Geography/, 'Human Geo']];
export function shortName(key) { let n = COURSES[key].name; for (const [re, s] of SHORT) n = n.replace(re, s); return n; }
/* The card on premium.html, made calmer (owner 2026-12-19, "too much going on"): no subtitle, no column headings on
   screen, a dash for "not included", the free-in-both list and Pass-or-extend each cut to a few words, two short
   promises, no per-day price, no comparison line, no "keep studying free" line. */
const PROMISES = ['Refund within 7 days', 'Never renews'];
function shortFounding(p) {
  if (!founding) return '';
  const d = new Date(Date.parse(founding.until + 'T12:00:00Z') + 864e5);
  return `<span data-founding-until="${founding.until}">${money(p.price)} from ${d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })} ${d.getUTCDate()}.</span>`;
}
/* At most four rows on the card, short answers (owner 2026-12-19): practice, exams and lessons first, then the
   course's next feature; the Premium cell cut at its first ", " or " with ". The course home keeps the full list. */
const CARD_FIRST = [/practice and review/i, /exam/i, /lesson/i];
const shortCell = (v) => (v === 'yes' || v === 'no' ? v : v.split(/, | with /)[0]);
// The free side keeps what it lists, dropping only a trailing ", and ... lessons/refreshers" (it never undersells).
const shortFree = (v) => (v === 'yes' || v === 'no' ? v : v.replace(/, and [^,]* (lessons|refreshers)$/, ''));
function cardRows(c) {
  const rows = c.rows.filter((r) => !(r[1] === 'yes' && r[2] === 'yes') && !(c.guarantee && r[0] === 'Pass-or-extend'));
  const picked = [];
  for (const re of CARD_FIRST) { const r = rows.find((x) => re.test(x[0]) && !picked.includes(x)); if (r) picked.push(r); }
  for (const r of rows) if (picked.length < 4 && !picked.includes(r)) picked.push(r);
  return rows.filter((r) => picked.includes(r)).map((r) => [r[0], shortFree(r[1]), shortCell(r[2])]);
}

export function cardSection(key, o = {}) {
  const up = o.up || '';
  const c = COURSES[key];
  const low = lowest(c);
  const multi = c.passes.length > 1;
  const val = (v) => (v === 'yes' ? 'Included' : v === 'no' ? '<span aria-hidden="true">&mdash;</span><span class="sr-only">Not included</span>' : esc(v));
  const both = c.rows.filter((r) => r[1] === 'yes' && r[2] === 'yes');
  const adds = cardRows(c);
  const table = `<div class="table-wrap pm-tw"><table class="pm-t"><caption class="sr-only">Free and Premium in ${esc(c.name)}</caption><thead class="sr-only"><tr><th scope="col">What you get</th><th scope="col" class="f">Free</th><th scope="col" class="p">Premium</th></tr></thead><tbody>${adds.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td class="f">${val(r[1])}</td><td class="p">${val(r[2])}</td></tr>`).join('')}</tbody></table></div>`;
  const len = (p) => (p.until ? `One payment for the school year, through ${esc(longDate(p.until))}.` : `One payment for ${esc(p.label.toLowerCase())}.`);
  const price = multi
    ? `<fieldset class="pp-switch pm-opts"><legend class="sr-only">Pass length</legend>${c.passes.map((p) => `<label class="pm-opt"><input type="radio" name="pp-pass-${key}" value="${p.id}"${p === low ? ' checked' : ''}><span class="pm-ol"><b>${esc(p.label)}</b></span><span class="pm-op">${priceSpans(p.price)}</span></label>`).join('')}</fieldset>`
    : `<p class="pm-price">${priceSpans(low.price)}</p>`;
  const notes = `<p class="pm-len">${c.passes.map((p) => `<span data-pp-for="${p.id}"${p === low ? '' : ' hidden'}>${len(p)} ${shortFounding(p)}</span>`).join('')}</p>`;
  return `
      <section class="pm-card pp-body" id="${key}" data-path="${COURSE_URL[key]}" aria-labelledby="pm-${key}" data-premium-scope>
        <div class="pm-cmp">
          <div class="pm-cmp-h"><img src="${up}assets/covers/thumb/${key}.svg" alt="" width="640" height="320" loading="lazy" decoding="async"><h2 id="pm-${key}">${esc(c.name)}</h2></div>
          ${table}
          <p class="pm-fine">${both.length ? 'Notes and your progress always stay free. ' : ''}<a href="${up}terms.html#premium">Fine print</a></p>
        </div>
        <div class="pm-buy">
          ${founding ? `<p class="pm-k" data-founding-until="${founding.until}">founding price</p>` : ''}
          ${price}
          ${notes}
          <button type="button" class="pm-go pp-cta" data-premium-buy="${low.id}" data-premium-source="${o.source || 'pricing-page'}">Unlock ${esc(c.name)}</button>
          <p class="pp-msg" data-premium-msg role="status"></p>
          <ul class="pm-trust">${PROMISES.map((t) => `<li>${esc(t)}</li>`).join('')}${c.guarantee ? `<li id="pass-or-extend"><a href="${up}terms.html#pass-or-extend">Pass-or-extend</a> included</li>` : ''}</ul>
        </div>
      </section>`;
}
