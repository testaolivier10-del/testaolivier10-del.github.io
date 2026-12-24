"""Writes anki.html (every deck) and nremt/anki-deck.html (the NREMT deck) from anki/decks.json. Run after build.py."""
import html, json, re
D = json.load(open('anki/decks.json')); by = {d['folder']: d for d in D}; E = html.escape
def lab(s): return re.sub(r'^AP ', 'AP&reg; ', E(s))
total = sum(d['cards'] for d in D)
def ld(url, name, desc, crumbs, faq):
    g = [{"@type": "LearningResource", "@id": url + "#resource", "name": name, "url": url, "description": desc, "learningResourceType": "Flashcards", "inLanguage": "en", "isAccessibleForFree": True, "provider": {"@id": "https://levlprep.com/#org"}},
         {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(crumbs)]},
         {"@type": "FAQPage", "@id": url + "#faq", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub('<[^>]+>', '', a)}} for q, a in faq]}]
    return '<!-- levlprep-structured-data -->\n<script type="application/ld+json">\n' + json.dumps({"@context": "https://schema.org", "@graph": g}, indent=2, ensure_ascii=False) + '\n</script>'
def head(s, title, desc, url):
    s = re.sub(r'<title>.*?</title>', f'<title>{title}</title>', s, count=1)
    for k in ('name="description"', 'property="og:description"'): s = re.sub(rf'<meta {k} content="[^"]*">', f'<meta {k} content="{desc}">', s, count=1)
    s = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{title}">', s, count=1)
    s = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url}">', s, count=1)
    return re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{url}">', s, count=1)
STYLE = '''<style>
  .ank h2{font-size:21px;margin:34px 0 10px}
  .ank p,.ank li{font-size:16px;font-weight:600;color:var(--muted);line-height:1.6;max-width:66ch}
  .ank strong{color:var(--ink);font-weight:800}
  .ank ol,.ank ul{padding-left:20px;margin:8px 0 0}.ank li{margin-bottom:7px}
  .ank-t{width:100%;max-width:760px;border-collapse:collapse;margin:10px 0 0}
  .ank-t th,.ank-t td{text-align:left;vertical-align:top;padding:12px 14px 12px 0;border-bottom:1px solid var(--line);font-size:15.5px;font-weight:600;color:var(--muted);line-height:1.45}
  .ank-t th{font-weight:800;color:var(--ink)}
  .ank-t .n{white-space:nowrap}
  .ank-dl{display:inline-block;font-weight:800;color:var(--accent-text);white-space:nowrap;padding:6px 0}
  .ank-big{display:inline-block;background:var(--ink);color:var(--white);font:800 17px var(--font-ui);padding:14px 24px;border-radius:14px;text-decoration:none;margin:14px 0 4px}
  .ank .small{font-size:14px}
  @media (max-width:560px){.ank-t .sp{display:none}}
</style>'''
STEPS = '''<ol>
          <li>Get Anki free at <a href="https://apps.ankiweb.net/" rel="noopener">apps.ankiweb.net</a> (Windows, Mac, Linux; AnkiDroid is free on Android, the iPhone app is paid).</li>
          <li>Download the deck and open the file. Anki adds it for you.</li>
          <li>Start with about 20 new cards a day and do your reviews first.</li>
        </ol>'''
TRACK = '''<script>
document.addEventListener('click', function(e){
  var a = e.target.closest && e.target.closest('a[href$=".apkg"]');
  if(a && window.LevlAnalytics && window.LevlAnalytics.event) window.LevlAnalytics.event('anki-download', { deck: a.getAttribute('data-deck') });
});
</script>'''

# ---- NREMT page, in the course's own frame (nremt/flashcards.html)
n = by['nremt']; f = open('nremt/flashcards.html', encoding='utf-8').read()
cards = json.load(open('nremt/assets/flashcards.json'))['cards']
facts = sum(c['src'] == 'fact' for c in cards); terms = sum(c['src'] == 'glossary' for c in cards); other = len(cards) - facts - terms
pick = ['f:tra-tamponade', 'f:tra-tq-where', 'f:car-lkw', 'f:air-fbao-preg', 'f:op-start-treat', 'f:tra-nosebleed']
c_by = {c['id']: c for c in cards}
samples = ''.join(f'<tr><th scope="row">{c_by[i]["q"]}</th><td>{c_by[i]["a"][0][1]}</td></tr>' for i in pick)
parts = ''.join(f'<tr><th scope="row">{E(k)}</th><td class="n">{v} cards</td></tr>' for k, v in n['parts'].items())
url = 'https://levlprep.com/nremt/anki-deck.html'
title = 'Free NREMT Anki Deck for EMTs (2025 Outline) | LevlPrep'
desc = f'Download an Anki deck for the NREMT-EMT, free: {n["cards"]} cards in six topics, matched to the 2025 exam outline, each linked to the note that explains it. No sign up.'
faq = [('Is there a free Anki deck for the NREMT?', f'Yes. This one has {n["cards"]} cards for the EMT exam and is free to download with no sign up. The older shared decks on AnkiWeb often follow one textbook, and many were last updated before the exam changed in April 2025.'),
       ('Is it up to date with the 2025 exam?', 'It is written from the LevlPrep notes, which follow the 2025 outline and the 2025 American Heart Association guidelines. Your course and local protocols always come first.'),
       ('Is Anki enough to pass the NREMT?', 'No. Cards are good for facts, numbers and terms. The exam mostly asks what you would do next with a patient, so use the cards for recall and practice questions for judgment.'),
       ('What happens when the deck is updated?', 'Download it again and open the file. Anki updates the cards you have, adds new ones and keeps your progress.')]
main = f'''<main id="main" class="xshell ank">
  <header class="page-head">
    <div class="eyebrow">NREMT-EMT</div>
    <h1>Free NREMT Anki deck</h1>
    <p class="lede">{n["cards"]} cards for the EMT exam, matched to the 2025 outline. Every card links to the note that explains it.</p>
    <a class="ank-big" href="../anki/{n["file"]}" download data-deck="nremt">Download the deck</a>
    <p class="small">{n["kb"]} KB, no sign up. Prefer your browser? <a href="flashcards.html">Use the same cards here</a>.</p>
  </header>
  <h2>What is in it</h2>
  <p>{facts} questions on facts and care, {terms} terms and {other} mnemonics and reference cards, in six parts you can study one at a time.</p>
  <div class="table-wrap"><table class="ank-t"><tbody>{parts}</tbody></table></div>
  <h2>Sample cards</h2>
  <div class="table-wrap"><table class="ank-t"><tbody>{samples}</tbody></table></div>
  <h2>How to use it</h2>
  {STEPS}
  <p>Then test yourself with <a href="practice.html">practice questions</a>. Cards help you remember; questions teach you to choose.</p>
  <h2>Questions</h2>
  {"".join(f"<p><strong>{q}</strong><br>{a}</p>" for q, a in faq)}
  <p class="small">LevlPrep is made by <a href="../about.html">Olivier Testa</a>, a nationally certified EMT, with AI helping to draft the content (<a href="../sources.html">how it is made</a>). These are not real exam questions, and the National Registry does not endorse this site. Studying something else? <a href="../anki.html">All free decks</a>.</p>
</main>'''
s = head(f, title, desc, url)
assert s.count('application/ld+json') == 1
s = re.sub(r'(?:<!-- levlprep-structured-data -->\s*)?<script type="application/ld\+json">.*?</script>', lambda m: ld(url, 'Free NREMT Anki deck', desc, [('LevlPrep', 'https://levlprep.com/'), ('NREMT-EMT', 'https://levlprep.com/nremt/'), ('Anki deck', url)], faq), s, count=1, flags=re.S)
s = s.replace('</head>', STYLE + '\n</head>', 1)
s = re.sub(r'<main id="main".*?</main>', lambda m: main, s, count=1, flags=re.S)
for x in ('<script src="../ochem/assets/flashcard-scheduler.js" defer></script>\n', '<script src="../assets/course/study.js" defer></script>\n', '<script src="assets/flashcards-page.js" defer></script>\n'):
    assert x in s, x; s = s.replace(x, '')
s = s.replace('</body>', TRACK + '\n</body>', 1).replace('aria-current="page">Flashcards<', 'aria-current="page">Anki deck<')
open('nremt/anki-deck.html', 'w', encoding='utf-8').write(s)

# ---- every deck, in the site page frame (changelog.html)
f = open('changelog.html', encoding='utf-8').read(); url = 'https://levlprep.com/anki.html'
title = 'Free Anki Decks: NREMT, AP® Exams, Orgo, A&amp;P | LevlPrep'
desc = f'{len(D)} free Anki decks with {total:,} cards: NREMT, organic chemistry, anatomy and physiology, and eight AP courses. Sorted by unit, no sign up.'
rows = ''.join(f'''<tr id="{d['folder']}"><th scope="row">{lab(d['label'])}</th><td class="n">{d['cards']:,} cards</td><td class="sp">{'By chapter' if d['folder'] in ('ochem', 'anatomy-physiology') else 'By topic' if d['folder'] == 'nremt' else 'By unit'}</td><td><a class="ank-dl" href="anki/{d['file']}" download data-deck="{d['folder']}">Download<span class="sr-only"> the {lab(d['label'])} deck</span></a></td></tr>''' for d in D)
faq = [('Are these Anki decks really free?', 'Yes, with no sign up. They are made from the free flashcards and glossaries on LevlPrep.'),
       ('Do the decks follow the course units?', 'Yes. The AP® Exam decks are split by unit, organic chemistry and anatomy and physiology by chapter, and the NREMT deck by topic, so you can study only what you have covered.'),
       ('What if a deck is updated?', 'Download it again and open the file. Anki updates your cards, adds new ones and keeps your progress.'),
       ('Can I share a deck with my class?', 'Yes. Send them this page so they get the newest version.')]
main = f'''<div class="xshell" id="main" role="main" data-skip-target tabindex="-1">
  <div class="sp-hero sp-hero--text">
    <div>
    <span class="sp-pill">Free downloads</span>
    <h1>Free Anki decks, <span>sorted by unit.</span></h1>
    <p class="hand">every card links to its explanation</p>
    <p class="lede">{total:,} cards for {len(D)} courses. No sign up.</p>
    </div>
  </div>

  <div class="xsection ank">
        <div class="table-wrap"><table class="ank-t"><thead><tr><th scope="col">Deck</th><th scope="col">Size</th><th scope="col" class="sp">Split</th><th scope="col"><span class="sr-only">Download</span></th></tr></thead><tbody>{rows}</tbody></table></div>
        <p>Taking the EMT exam? <a href="nremt/anki-deck.html">See what is in the NREMT deck</a>.</p>
        <h2>How to use them</h2>
        {STEPS}
        <h2>Questions</h2>
        {"".join(f"<p><strong>{q}</strong><br>{a.replace('AP®', 'AP&reg;')}</p>" for q, a in faq)}
        <p class="small">Written for LevlPrep, with AI helping to draft them (<a href="sources.html">how the content is made</a>). Found a mistake? <a href="mailto:hello@levlprep.com">Tell us</a>. AP&reg; is a trademark registered by the College Board, which is not affiliated with, and does not endorse, this site.</p>
  </div>
</div>
<div class="xshell">
  <div>
    <footer'''
s = head(f, title, desc, url)
s = re.sub(r'<style>.*?</style>\n</head>', lambda m: STYLE + '\n' + ld(url, 'Free Anki decks', desc, [('LevlPrep', 'https://levlprep.com/'), ('Free Anki decks', url)], faq) + '\n</head>', s, count=1, flags=re.S)
s = re.sub(r'<div class="xshell" id="main".*?<footer', lambda m: main, s, count=1, flags=re.S)
s = s.replace('<script src="assets/site-toc.js" defer></script>\n', '').replace('</body>', TRACK + '\n</body>', 1)
open('anki.html', 'w', encoding='utf-8').write(s)
print(len(title), len(desc), total)
