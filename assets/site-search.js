/* The search behind both courses' search pages.

   Each course knows what it is made of and builds its own index — NREMT's
   reference pages and question bank, ochem's textbook fragments, lessons,
   mechanisms, tools and practice bank. What neither of them should own is
   *how searching works*: matching, ranking and snippet highlighting are the
   same problem in both, and the version of this that lived inline in
   nremt/search.html was about to be copied into a second page, which is how
   the two per-course copies of theme.css began.

   A chunk is `{ page, file, heading, text }` plus whatever the caller wants to
   carry through. rank() returns the matching chunks, best first, each with a
   `score` and a `snippet` already escaped and marked up.

   Tested in scripts/test/site-search.test.mjs. */
(function (window) {
  'use strict';

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function escapeRe(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function tokenize(q) {
    return String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
  }

  /* A window of the text around the first matching term, escaped, with every
     term marked.

     The order here is the whole trick and it took two wrong versions to get
     to. Marking the raw string and escaping afterwards eats its own <mark>
     tags; marking raw text with a raw pattern misses any term containing
     & < > ' or ". So: slice, escape, then match the ESCAPED term against the
     ESCAPED text. */
  function highlight(text, terms, opts) {
    var o = opts || {};
    var lead = o.lead === undefined ? 60 : o.lead;
    var span = o.span === undefined ? 220 : o.span;
    var lower = String(text).toLowerCase();

    var first;
    for (var i = 0; i < terms.length; i++) {
      var at = lower.indexOf(terms[i]);
      if (at !== -1 && (first === undefined || at < first)) first = at;
    }

    // o.whole: a title, marked in full. With lead 0 a title was cut at its first match ("… Memory" for
    // "Introduction to Memory"), so a result no longer said which topic it was (AP® Psychology launch).
    var start = first === undefined || o.whole ? 0 : Math.max(0, first - lead);
    var end = o.whole ? text.length : Math.min(text.length, start + span);
    var snippet = escapeHtml(text.slice(start, end));
    if (start > 0) snippet = '… ' + snippet;
    if (end < text.length) snippet = snippet + ' …';

    // One pass with every term at once (longest first), never one term after another: a second pass found
    // "a" inside the first pass's own <mark> tags and printed "ark>" all over the results (owner 2026-12-12,
    // "what is is a polymer"). A word of one or two letters ("a", "is") is marked only as a whole word, so it
    // no longer lights up a letter inside every other word.
    var parts = terms.filter(function (t, k) { return t && terms.indexOf(t) === k; })
      .sort(function (a, b) { return b.length - a.length; })
      .map(function (t) { var e = escapeRe(escapeHtml(t)); return t.length < 3 ? '\\b' + e + '\\b' : e; });
    if (parts.length) snippet = snippet.replace(new RegExp('(' + parts.join('|') + ')', 'ig'), '<mark>$1</mark>');
    return snippet;
  }

  /* Every term has to appear somewhere in the chunk — AND, not OR. That is
     what makes a natural phrase like "chest pain nitroglycerin" work at all:
     matching the whole query as one literal substring returned nothing for
     anything but an exact quotation, and OR returns the entire bank for any
     query containing a common word.

     A term in the heading is worth more than one in the body, and the whole
     phrase appearing intact is worth more than a scattering of its words. A
     chunk may declare its own `weight` to tilt the ordering between kinds of
     result — a lesson's title should outrank the hundredth practice question
     that happens to mention it. */
  function score(chunk, terms, phrase) {
    var h = String(chunk.heading || '').toLowerCase();
    var t = String(chunk.text || '').toLowerCase();
    var total = 0;

    for (var i = 0; i < terms.length; i++) {
      var inH = h.indexOf(terms[i]) !== -1;
      var inT = t.indexOf(terms[i]) !== -1;
      if (!inH && !inT) return null;
      total += (inH ? 2 : 0) + (inT ? 1 : 0);
    }
    if (terms.length > 1 && phrase && (h.indexOf(phrase) !== -1 || t.indexOf(phrase) !== -1)) total += 4;
    return total * (typeof chunk.weight === 'number' ? chunk.weight : 1);
  }

  function rank(index, query, opts) {
    var o = opts || {};
    var limit = o.limit || 40;
    var terms = tokenize(query);
    if (!terms.length) return [];
    var phrase = String(query).toLowerCase().trim();

    var out = [];
    for (var i = 0; i < index.length; i++) {
      var s = score(index[i], terms, phrase);
      if (s === null) continue;
      var hit = {};
      for (var k in index[i]) if (Object.prototype.hasOwnProperty.call(index[i], k)) hit[k] = index[i][k];
      hit.score = s;
      hit.snippet = highlight(index[i].text || '', terms, o);
      out.push(hit);
    }

    // Stable within a score: the index is built in a meaningful order (course
    // order, chapter order), and a sort that scrambles equal hits makes the
    // same query look different on every keystroke.
    out.sort(function (a, b) { return b.score - a.score; });
    if (o.maxPerSource) out = capPerSource(out, o.maxPerSource);
    return out.slice(0, limit);
  }

  /* A link that scrolls the reader to the match rather than the top of a long
     page. Built from the longest term rather than the whole query, which
     rarely appears verbatim — a text fragment that does not match is ignored
     by the browser, so a wrong guess costs the scroll, not the link.

     A URL has exactly one fragment, and the text directive is part of it,
     after `:~:`. Ochem's textbook links already carry a hash naming the
     section ('learn.html#e2'), and appending '#:~:text=' to that produced
     'learn.html#e2#:~:text=...' — a second '#' that makes the whole fragment
     'e2#:~:text=...', which matches no element and is not a text directive
     either, so the link silently stopped opening the right chapter. */
  function textFragment(file, terms) {
    if (!terms.length) return file;
    var longest = terms.slice().sort(function (a, b) { return b.length - a.length; })[0];
    var sep = String(file).indexOf('#') === -1 ? '#' : '';
    return file + sep + ':~:text=' + encodeURIComponent(longest);
  }

  /* At most `max` hits from any one place. A long section matching a common
     term fills the whole first screen with cards that read identically — same
     page, same heading, a different paragraph each time — which looks like a
     broken result list rather than a thorough one. */
  function capPerSource(hits, max) {
    var seen = {};
    var out = [];
    for (var i = 0; i < hits.length; i++) {
      var k = (hits[i].file || '') + '\u0000' + (hits[i].heading || '');
      seen[k] = (seen[k] || 0) + 1;
      if (seen[k] <= max) out.push(hits[i]);
    }
    return out;
  }

  /* "Did you mean": the query with each word nothing contains swapped for the nearest word the index does
     contain, or '' when there is no close one. Near is one edit for 4 or 5 letters and two for longer words,
     a swap of neighbours counting as one; ties go to the same first letter, then a glossary term ("aortic
     disection" means dissection, not direction), then the commoner word. Only run
     when a search finds nothing, and the word list is kept until the index grows. */
  var wordsOf = { key: '', list: null };
  function vocabulary(index) {
    var key = index.length + '|' + (index.length ? index[0].heading + '|' + index[index.length - 1].heading : '');
    if (wordsOf.key === key && wordsOf.list) return wordsOf.list;
    var n = Object.create(null), g = Object.create(null);
    for (var i = 0; i < index.length; i++) {
      var m = (String(index[i].heading || '') + ' ' + String(index[i].text || '')).toLowerCase().match(/[a-z]{4,}/g) || [];
      for (var j = 0; j < m.length; j++) n[m[j]] = (n[m[j]] || 0) + 1;
      if (index[i].kind === 'Glossary') (String(index[i].heading || '').toLowerCase().match(/[a-z]{4,}/g) || []).forEach(function (w) { g[w] = 1; });
    }
    wordsOf = { key: key, list: n, terms: g };
    return n;
  }
  function edits(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var two = [], prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      var best = i;
      for (j = 1; j <= b.length; j++) {
        var same = a[i - 1] === b[j - 1] ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + same);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], two[j - 2] + 1);
        if (cur[j] < best) best = cur[j];
      }
      if (best > max) return max + 1;
      two = prev; prev = cur;
    }
    return prev[b.length];
  }
  function suggest(index, query) {
    var terms = tokenize(query), changed = false;
    if (!terms.length || !index.length) return '';
    var words = vocabulary(index), all = Object.keys(words);
    var out = terms.map(function (t, k) {
      if (!/^[a-z]{4,}$/.test(t) || words[t]) return t;
      var max = t.length < 6 ? 1 : 2, near = [];
      for (var i = 0; i < all.length; i++) {
        var w = all[i];
        if (w.indexOf(t) !== -1) return t; // part of a real word: the search already matches it
        var d = edits(t, w, max);
        if (d > max) continue;
        var s = d * 10 + (w[0] === t[0] ? 0 : 5) - Math.min(4, Math.log(words[w] + 1)) - (wordsOf.terms[w] ? 4 : 0);
        near.push({ w: w, d: d, s: s });
      }
      if (!near.length) return t;
      changed = true;
      near.sort(function (a, b) { return a.s - b.s; });
      // Equally close words: the one that turns up most beside the rest of the search.
      if (terms.length > 1) {
        near = near.filter(function (x) { return x.d === near[0].d; }).slice(0, 5);
        near.forEach(function (x) { x.n = rank(index, terms.map(function (o, i) { return i === k ? x.w : o; }).join(' '), { limit: 60 }).length; });
        near.sort(function (a, b) { return b.n - a.n || a.s - b.s; });
      }
      return near[0].w;
    }).join(' ');
    return changed && rank(index, out, { limit: 1 }).length ? out : '';
  }

  /* The course a question names ("how do i pass the nremt"), offered when nothing matches it: { name, href } or null. */
  function courseNamed(query, courses) {
    var q = ' ' + String(query).toLowerCase().replace(/[^a-z0-9&]+/g, ' ') + ' ', best = null, top = 0;
    (courses || []).forEach(function (c) {
      var words = (String(c.label || '') + ' ' + c.name + ' ' + (c.aliases || []).join(' ')).toLowerCase().replace(/[^a-z0-9&]+/g, ' ').split(' ');
      var n = words.filter(function (w, i) { return (w.length > 3 || w === 'emt' || w === 'a&p') && !/^(exam|prep|course|college|with)$/.test(w) && words.indexOf(w) === i && q.indexOf(' ' + w + ' ') > -1; }).length;
      if (n > top) { top = n; best = c; }
    });
    return best && { name: best.name, href: '/' + best.base };
  }

  window.LevlSearch = {
    courseNamed: courseNamed,
    suggest: suggest,
    escapeHtml: escapeHtml,
    tokenize: tokenize,
    highlight: highlight,
    score: score,
    rank: rank,
    textFragment: textFragment,
    capPerSource: capPerSource,
  };
})(window);
