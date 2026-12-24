"""Builds the free Anki decks in anki/ from the site's own flashcards and glossaries (docs/anki-decks.md).

    pip install genanki && python3 scripts/anki/build.py

Card ids are stable, so a student who imports a newer file keeps their progress. Writes anki/decks.json (counts the
pages quote). Rerun after changing a flashcard or glossary file."""
import hashlib, html, json, os, re, sys
import genanki

SITE = 'https://levlprep.com/'
OUT = 'anki'
NUM = lambda s: int(hashlib.sha1(s.encode()).hexdigest()[:8], 16) % (1 << 30) + (1 << 30)

CSS = """.card{font-family:-apple-system,"Segoe UI",Roboto,Arial,sans-serif;font-size:21px;line-height:1.45;color:#0B1A33;background:#fff;text-align:center;padding:18px 14px}
.where{font-size:13px;font-weight:700;color:#5b6b85;margin-bottom:18px}
.ask{font-size:16px;color:#5b6b85;margin-top:10px}
.q{font-size:25px;font-weight:700}
.a{max-width:620px;margin:0 auto;text-align:left}
.a.one{text-align:center}
.a b{color:#0B8C81}
.a div{margin:7px 0}
.more{margin-top:26px;font-size:13px}
.more a{color:#0B8C81}
hr{border:0;border-top:1px solid #d9e1ec;margin:20px 0}
.nightMode.card,.nightMode .card{color:#EAF0F8;background:#0B1A33}
.nightMode .a b,.nightMode .more a{color:#2EE6D6}"""

MODEL = genanki.Model(NUM('levlprep-basic-v1'), 'LevlPrep',
    fields=[{'name': n} for n in ('Question', 'Ask', 'Answer', 'Where', 'Link')],
    templates=[{'name': 'Card',
        'qfmt': '<div class="where">{{Where}}</div><div class="q">{{Question}}</div>{{#Ask}}<div class="ask">{{Ask}}</div>{{/Ask}}',
        'afmt': '{{FrontSide}}<hr id="answer">{{Answer}}{{#Link}}<div class="more"><a href="{{Link}}">Read why on LevlPrep</a></div>{{/Link}}'}],
    css=CSS)

DECKS = [  # folder, file, deck name, sources
    ('nremt', 'nremt-emt', 'NREMT EMT', ['cards']),
    ('anatomy-physiology', 'anatomy-physiology', 'Anatomy and Physiology', ['terms']),
    ('ochem', 'organic-chemistry', 'Organic Chemistry', ['cards', 'terms']),
    ('bio', 'ap-biology', 'AP Biology', ['terms']),
    ('chem', 'ap-chemistry', 'AP Chemistry', ['terms']),
    ('psychology', 'ap-psychology', 'AP Psychology', ['terms']),
    ('human-geography', 'ap-human-geography', 'AP Human Geography', ['terms']),
    ('environmental-science', 'ap-environmental-science', 'AP Environmental Science', ['terms']),
    ('macroeconomics', 'ap-macroeconomics', 'AP Macroeconomics', ['terms']),
    ('microeconomics', 'ap-microeconomics', 'AP Microeconomics', ['terms']),
    ('physics', 'ap-physics-1', 'AP Physics 1', ['terms']),
]
load = lambda p: json.load(open(p, encoding='utf-8'))
# Some glossary text is plain, so a bare < or & must be escaped; text that already holds tags or entities is kept.
def esc(s):
    s = s or ''
    return s if re.search(r'</?[a-zA-Z][^<>]*>|&[a-zA-Z#0-9]+;', s) else html.escape(s, quote=False)
def link(folder, href):
    path, _, frag = href.partition('#')
    return f'{SITE}{folder}/{path}?ref=anki' + (f'#{frag}' if frag else '')
tag = lambda s: re.sub(r'[^A-Za-z0-9]+', '_', html.unescape(s)).strip('_')

def rows(folder, src):
    if src == 'terms':
        g = load(f'{folder}/assets/glossary.json')
        order = [c['id'] for c in g['chapters']]; title = {c['id']: c['title'] for c in g['chapters']}
        for t in sorted(g['terms'], key=lambda t: order.index(t['chapter']) if t['chapter'] in order else 99):
            yield dict(id='t:' + t['id'], sub=title.get(t['chapter'], 'Other terms'), q=esc(t['term']), ask='', a=f'<div class="a one">{esc(t["def"])}</div>',
                       where=esc(t['topicTitle']), href=link(folder, t['href']), kind='term')
    else:
        d = load(f'{folder}/assets/flashcards.json')
        if folder == 'nremt':
            title = {x['key']: x['label'] for x in d['domains']}; topic = None
        else:
            g = load(f'{folder}/assets/glossary.json'); topic = {t['topic']: (t['chapter'], t['topicTitle']) for t in g['terms']}
            title = {c['id']: c['title'] for c in g['chapters']}
        for c in d['cards']:
            if topic is None: sub, where, href = title[c['d']], c['ref'][1], c['ref'][0]
            else:
                ch, tt = topic.get(c['topic'], (None, c.get('from', '')))
                sub, where, href = title.get(ch, 'Other cards'), tt, f'notes/{c["topic"]}.html'
                if not os.path.exists(f'{folder}/{href}'): href = 'flashcards.html'
            a = c['a']
            if len(a) == 1 and not a[0][0]: body = f'<div class="a one">{esc(a[0][1])}</div>'
            else: body = '<div class="a">' + ''.join(f'<div>{f"<b>{esc(k)}</b>: " if k else ""}{esc(v)}</div>' for k, v in a) + '</div>'
            yield dict(id=c['id'], sub=sub, q=esc(c['q']), ask=esc(c.get('ask')), a=body, where=esc(where), href=link(folder, href), kind=c.get('src', 'card'))

summary = []
os.makedirs(OUT, exist_ok=True)
for folder, name, label, srcs in DECKS:
    decks, count, seen = {}, {}, set()
    for src in srcs:
        for r in rows(folder, src):
            guid = genanki.guid_for('levlprep', folder, r['id'])
            assert guid not in seen, r['id']; seen.add(guid)
            assert r['q'].strip() and re.sub('<[^>]+>', '', r['a']).strip(), r
            if srcs == ['cards', 'terms']: r['sub'] = ('Reactions and facts' if src == 'cards' else 'Terms') + '::' + r['sub']
            full = f"LevlPrep {label}::{html.unescape(r['sub'])}"
            deck = decks.setdefault(full, genanki.Deck(NUM('deck:' + full), full, description=f'Free from {SITE}{folder}/ . Every card links to the note that explains it.'))
            deck.add_note(genanki.Note(model=MODEL, guid=guid, tags=['LevlPrep', tag(label), tag(r['sub'].split('::')[-1])],
                                       fields=[r['q'], r['ask'], r['a'], r['where'], r['href']]))
            count[html.unescape(r['sub'])] = count.get(html.unescape(r['sub']), 0) + 1
    genanki.Package(list(decks.values())).write_to_file(f'{OUT}/levlprep-{name}.apkg', timestamp=1798000000)
    summary.append(dict(folder=folder, file=f'levlprep-{name}.apkg', label=label, cards=len(seen), kb=os.path.getsize(f'{OUT}/levlprep-{name}.apkg') // 1024, parts=count))
json.dump(summary, open(f'{OUT}/decks.json', 'w'), indent=1, ensure_ascii=False)
for s in summary: print(s['label'], s['cards'], f"{s['kb']} KB", len(s['parts']), 'parts')
