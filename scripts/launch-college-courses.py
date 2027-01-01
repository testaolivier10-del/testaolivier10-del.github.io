"""Registers hidden college courses as live and, with products, on sale. The same edits as 24917b65f and acd75fbf8.
Usage, in the checkout to change: python3 launch-college-courses.py 3|4"""
import json, re, sys, os
GROUPS = {
 '3': dict(mig='2026-12j-college-three.sql', prevmig='2026-12i-college-science.sql', doc='docs/college-courses-3.md', prev='evolution', courses=[
  ('generalbiology','General Biology','gbi','from atoms to ecosystems','General Biology 1 and 2 in 36 chapters, from atoms and cells to genetics, evolution, plants, animals and ecology','plant-mass-lab','a college general biology course (1 and 2) with notes, lessons, problems and tools for diffusion, photosynthesis, gills and life cycles.','LevlPrep Gen Bio'),
  ('biostatistics','Biostatistics','bst','what does the data say?','College biostatistics in 18 chapters, from describing data to tests, regression, survival and study design','survival-lab','a college biostatistics course with notes, lessons, problems and tools for p-values, odds ratios, cutoffs and survival curves.','LevlPrep Biostats'),
  ('humanphysiology','Human Physiology','hph','follow the feedback loop','College human physiology in 22 chapters, from membranes and nerves to the heart, lungs, kidneys and hormones','blood-flow-lab','a college human physiology course with notes, lessons, problems and tools for blood pressure, acid-base balance, the loop of Henle and heart loops.','LevlPrep Physiology'),
  ('ecology','Ecology','eco','everything is connected','College ecology in 19 chapters, from climate and populations to food webs, nutrient cycles and conservation','food-web-routes-lab','a college ecology course with notes, lessons, problems and tools for competition, predators and prey, food webs and harvests.','LevlPrep Ecology'),
  ('immunology','Immunology','imm','know who does what','College immunology in 20 chapters, from innate defenses and antibodies to T cells, vaccines, allergy and cancer','germinal-center-lab','a college immunology course with notes, lessons, problems and tools for V(D)J joining, MHC, flow cytometry and transplant matching.','LevlPrep Immunology')]),
 '4': dict(mig='2027-01a-college-four.sql', prevmig='2026-12j-college-three.sql', doc='docs/college-courses-4.md', prev='immunology', courses=[
  ('collegecalculus','Calculus','ccl','','Calculus 1 and 2 in 21 chapters, from limits and derivatives to integrals, series and polar curves','','a college calculus course (1 and 2) with notes, lessons, problems and tools for limits, accumulation and series.','LevlPrep Calculus'),
  ('intropsychology','Introductory Psychology','ips','','College introductory psychology in 15 chapters, from research methods and the brain to memory, disorders and treatment','','a college introductory psychology course with notes, lessons, problems and tools for memory, learning and research methods.','LevlPrep Intro Psych'),
  ('sociology','Sociology','sgy','','College sociology in 22 chapters, from theory and research to class, race, family, work and social change','','a college sociology course with notes, lessons, problems and tools for networks, inequality and population.','LevlPrep Sociology'),
  ('developmentalpsychology','Developmental Psychology','dvp','','College developmental psychology in 20 chapters, from genes and prenatal growth to old age, dying and grief','','a college developmental psychology course with notes, lessons, problems and tools for research designs, attachment and aging.','LevlPrep Dev Psych'),
  ('nutrition','Nutrition','ntr','','College nutrition in 19 chapters, from digestion and the nutrients to life stages, food safety and food systems','','a college nutrition course with notes, lessons, problems and tools for energy balance, protein and sodium.','LevlPrep Nutrition')])}
G = GROUPS[sys.argv[1]]; C = G['courses']; K = [c[0] for c in C]; P = G['prev']; DATE = '2027-01-01'
rd = lambda p: open(p, encoding='utf8').read()
def wr(p, s): open(p, 'w', encoding='utf8').write(s)
def sub(p, pairs):
    s = rd(p)
    for a, b in pairs:
        assert a in s, (p, a[:90]); s = s.replace(a, b)
    wr(p, s)
topics = {k: sum(len(c['topics']) for c in json.load(open(f'docs/{k}-dependency-map.json'))['chapters']) if 'topics' in json.load(open(f'docs/{k}-dependency-map.json'))['chapters'][0] else len(json.load(open(f'docs/{k}-dependency-map.json'))['topics']) for k in K}
chapters = {k: len(json.load(open(f'docs/{k}-dependency-map.json'))['chapters']) for k in K}
pages = {k: json.load(open(f'{k}/data/pages.json')) for k in K}
def tools(k): d = pages[k]; return d.get('tools', d) if isinstance(d, dict) else d
free = {k: [t['slug'] for t in tools(k) if t.get('premium') != 'tools'] for k in K}
freech = {k: re.search(r"FREE_CHAPTERS = (\[[^\]]*\])", rd(f'scripts/lib/{k}-build.mjs'))[1] for k in K}
hand = {}
home = json.load(open('scripts/lib/course-homes.json'))
for c in C:
    m = re.search(r"'%s': dict\(.*?hand='((?:[^'\\]|\\.)*)'" % c[0], rd('scripts/register-college-course.py'), re.S); hand[c[0]] = c[3] or m[1]
print(topics, chapters, free, hand)
Q = lambda ks: ''.join(f", '{k}'" for k in ks)
# live flags
s = rd('assets/courses.js')
for k in K:
    i = s.index(f"key: '{k}'"); j = s.index('order:', i); b = s[i:j]; assert "paid: false, status: 'hidden'" in b
    s = s[:i] + b.replace("paid: false, status: 'hidden'", "paid: true, status: 'live'") + s[j:]
wr('assets/courses.js', s)
# premium.js: a copy of the Evolution entry
s = rd('assets/premium.js'); i = s.index("    evolution: {\n      name:"); e = s.index('\n    },\n', i) + 8; E = s[i:e]
at = s.index(f"    {P}: {{\n      name:"); at = s.index('\n    },\n', at) + 8; add = ''
for c in C:
    b = E.replace('evolution', c[0]).replace("name: 'Evolution'", f"name: '{c[1]}'"); b = re.sub(r'freeChapters: \[.*?\]', 'freeChapters: ' + freech[c[0]], b)
    assert len(free[c[0]]) == 1, (c[0], free[c[0]])
    b = b.replace("      dailyFree: 15,", f"      // Live since {DATE}, everything open until its Polar products exist. To sell it: create them, add their ids to\n      // LIVE_PRODUCTS in worker/src/premium.js, then delete this line ({G['doc']}).\n      onSale: false,\n      dailyFree: 15,", 1)
    add += b
wr('assets/premium.js', s[:at] + add + s[at:])
# classes
s = rd('assets/class/class-model.js'); m = re.search(r"\n    %s: \{[^\n]*\}" % P, s); assert m
s = s.replace(m[0], m[0] + ''.join(f",\n    {c[0]}: {{ dir: '{c[0]}', name: '{c[1]}', cur: '{c[0]}/assets/{c[2]}-curriculum.js', g: '{c[2].capitalize()}Curriculum', ap: false, unitWord: 'Chapter' }}" for c in C))
assert f"'{P}'];" in s; s = s.replace(f"'{P}'];", f"'{P}'{Q(K)}];"); wr('assets/class/class-model.js', s)
# worker
s = rd('worker/src/premium.js'); a = f"  '{P}-year': {{ course: '{P}', days: 365 }},\n"; assert a in s
s = s.replace(a, a + ''.join(f"  '{k}-semester': {{ course: '{k}', days: 150 }},\n  '{k}-year': {{ course: '{k}', days: 365 }},\n" for k in K))
pn = {'evolution': 'Evolution', 'immunology': 'Immunology'}[P]; a = f"{P}: '{pn}' }};"; assert s.count(a) == 1
s = s.replace(a, a[:-3] + ''.join(f", {c[0]}: '{c[1]}'" for c in C) + ' };'); wr('worker/src/premium.js', s)
# SQL
def sql(t): return t.replace(f"'{P}')", f"'{P}'{Q(K)})").replace(f"'{P}']", f"'{P}'{Q(K)}]").replace(f"|{P})$", f"|{P}|" + '|'.join(K) + ')$')
wr('scripts/sql/schema.sql', sql(rd('scripts/sql/schema.sql')))
wr('scripts/sql/reports.sql', rd('scripts/sql/reports.sql').replace(f"('{P}'))", f"('{P}')" + ''.join(f", ('{k}')" for k in K) + ')'))
m = rd('scripts/sql/migrations/' + G['prevmig']); names = ', '.join(c[1] for c in C)
wr('scripts/sql/migrations/' + G['mig'], f"""-- {names}: the database half of registering the five courses ({G['doc']}).
-- Keys {', '.join(K)}, added after '{P}'. The same lists as schema.sql. NOT APPLIED until it is run (launch, {DATE}).
--
""" + m[m.index('-- Idempotent:'):m.index('-- ---------------------------------------------------------------------------\n-- 1.')] + sql(m[m.index('-- ---------------------------------------------------------------------------\n-- 1.'):]))
# generators
s = rd('scripts/build-pricing.mjs'); m = re.search(r"\n  \{ key: '%s', name: [^\n]*" % P, s); esc = lambda t: t.replace("'", "\\'")
s = s.replace(m[0], m[0] + ''.join(f"\n  {{ key: '{c[0]}', name: '{c[1]}', hand: '{esc(hand[c[0]])}', line: '{c[4]}, with free notes for every topic.' }}," for c in C))
s = s.replace(f"{P}: N.{P} }}", f"{P}: N.{P}" + ''.join(f", {k}: N.{k}" for k in K) + ' }') if f"{P}: N.{P} }}" in s else s.replace(f"{P}: N.{P}", f"{P}: N.{P}" + ''.join(f", {k}: N.{k}" for k in K))
i = s.index('const MANIFEST_NAMES'); j = s.index('\n', i); l = s[i:j]; a = f"{P}: '{pn}'"; assert a in l
s = s[:i] + l.replace(a, a + ''.join(f", {c[0]}: '{c[1]}'" for c in C)) + s[j:]
i = s.index(f"  '{P}/manifest.json': {{"); j = s.index('\n  },\n', i) + 6
s = s[:j] + ''.join(f"  '{c[0]}/manifest.json': {{\n    name: 'LevlPrep {c[1]}',\n    short_name: '{c[7]}',\n    description: `{c[4]}, with free notes, lessons, practice, tests and interactive tools.`,\n  }},\n" for c in C) + s[j:]
old = re.search(r"(college physics)((?:, [a-z ]+)*) and ([a-z ]+)\. Students join", s); assert old
s = s.replace(old[0], old[1] + old[2] + ', ' + old[3] + ''.join(', ' + c[1].lower() for c in C[:-1]) + ' and ' + C[-1][1].lower() + '. Students join'); wr('scripts/build-pricing.mjs', s)
for f in ['scripts/lib/premium-data.mjs', 'scripts/lib/course-home.mjs', 'scripts/build-chatgpt-app.mjs']: sub(f, [(f"'{P}']", f"'{P}'{Q(K)}]")])
# checks
s = rd('scripts/check-a11y.mjs'); a = re.findall(r"  \['/%s/notes/[^\n]*\n" % P, s)[-1]
first = {k: json.load(open(f'docs/{k}-dependency-map.json')) for k in K}
def ft(k):
    c0 = first[k]['chapters'][0]; t = c0.get('topics') or [t for t in first[k]['topics'] if t.get('chapter') == c0['id']]; t = t[1]; return t if isinstance(t, str) else t['id']
T = {k: ft(k) for k in K}; print(T)
s = s.replace(a, a + f"  // {names} (live since {DATE}, {G['doc']}).\n" + ''.join(f"  ['/{k}/', '{n}: course home'],\n  ['/{k}/practice.html', '{n}: practice builder'],\n  ['/{k}/exams.html', '{n}: tests app'],\n  ['/{k}/tools/{free[k][0]}.html', '{n}: first tool'],\n  ['/{k}/lessons/{T[k]}.html', '{n}: lesson'],\n  ['/{k}/notes/{T[k]}.html', '{n}: notes page'],\n" for k, n, *_ in C)); wr('scripts/check-a11y.mjs', s)
s = rd('scripts/check-console.mjs'); i = s.index('/* Evolution Practice (live'); j = s.index('\n}\n', i) + 3; B = s[i:j]
at = s.index(f"/* {pn} Practice (live"); at = s.index('\n}\n', at) + 3
s = s[:at] + ''.join(B.replace('/evolution/', f'/{c[0]}/').replace('hardy-weinberg-principle', T[c[0]]).replace('.evo-', f'.{c[2]}-').replace('Evolution', c[1]).replace('2026-12-28', DATE) for c in C) + s[at:]; wr('scripts/check-console.mjs', s)
s = rd('scripts/check-weight.mjs'); i = s.index('/* The same for Evolution (evolution/'); j = s.index('\n}\n', i) + 3; B = s[i:j]
at = s.index(f'/* The same for {pn} ({P}/'); at = s.index('\n}\n', at) + 3
s = s[:at] + ''.join(B.replace('evolution', c[0]).replace('Evolution', c[1]) for c in C) + s[at:]
i = s.index("const EVO_BANK_DIR"); j = s.index('\n', s.index("DATA_BUDGETS.push(['evolution/assets/glossary.json'", i)) + 1; B = s[i:j]
at = s.index(f"DATA_BUDGETS.push(['{P}/assets/glossary.json'"); at = s.index('\n', at) + 1
s = s[:at] + ''.join(B.replace('EVO_', c[2].upper() + '_').replace('evolution', c[0]) for c in C) + s[at:]; wr('scripts/check-weight.mjs', s)
# CI, both places
s = rd('scripts/ci-local.sh'); a = f"check-{P}-map build-{P} check-{P}-content"; assert a in s
wr('scripts/ci-local.sh', s.replace(a, a + ''.join(f" check-{k}-map build-{k} check-{k}-content" for k in K)))
s = rd('.github/workflows/checks.yml'); i = s.index('      # Evolution, the same three checks'); e = 'run: node scripts/check-evolution-content.mjs --check\n'; j = s.index(e, i) + len(e); B = s[i:j]
e = f'run: node scripts/check-{P}-content.mjs --check\n'; at = s.index(e) + len(e)
s = s[:at] + ''.join(B.replace('docs/college-science-courses.md', G['doc']).replace('EvoCalc', c[2].capitalize() + 'Calc').replace('evolution', c[0]).replace('Evolution', c[1]) for c in C) + s[at:]; wr('.github/workflows/checks.yml', s)
# lists for people
s = rd('llms.txt'); m = re.search(r"\n- \[%s\][^\n]*" % pn, s); s = s.replace(m[0], m[0] + ''.join(f"\n- [{c[1]}](https://levlprep.com/{c[0]}/): {c[6]}" for c in C))
m = re.search(r"physics((?:, [a-z ]+)*) and ([a-z ]+)\. Every course has", s); s = s.replace(m[0], 'physics' + m[1] + ', ' + m[2] + ''.join(', ' + c[1].lower() for c in C[:-1]) + ' and ' + C[-1][1].lower() + '. Every course has'); wr('llms.txt', s)
s = rd('404.html'); m = re.search(r'    <a class="card nf-card" href="/%s/">.*?</a>\n' % P, s, re.S)
E4 = re.search(r'    <a class="card nf-card" href="/evolution/">.*?</a>\n', s, re.S)[0]
s = s.replace(m[0], m[0] + ''.join(re.sub(r'<p>.*?</p>', f'<p>{c[4]}, with free notes for every topic.</p>', E4).replace('evolution', c[0], 2).replace('<h2>Evolution</h2>', f'<h2>{c[1]}</h2>') for c in C)); wr('404.html', s)
s = rd('teach/index.html'); m = re.search(r'\n[^\n]*covers/thumb/%s\.svg[^\n]*' % P, s); ev = re.search(r'\n[^\n]*covers/thumb/evolution\.svg[^\n]*', s)[0]
s = s.replace(m[0], m[0] + ''.join(ev.replace('evolution', c[0]).replace('Evolution', c[1]) for c in C)); wr('teach/index.html', s)
s = rd('search.html'); m = re.search(r', <a href="evolution/">Evolution</a>' if P == 'evolution' else r', <a href="%s/">%s</a>' % (P, pn), s) or re.search(r'(?: and|,) <a href="%s/">[^<]*</a>' % P, s); assert m
s = s.replace(m[0], m[0] + ''.join(f', <a href="{c[0]}/">{c[1]}</a>' for c in C)); wr('search.html', s)
# tests
s = rd('scripts/test/class-model.test.mjs'); m = re.search(r"slice\(-(\d+)\)\], \[([^\]]*)\]", s); s = s.replace(m[0], f"slice(-{int(m[1])+5})], [{m[2]}{Q(K)}]"); wr('scripts/test/class-model.test.mjs', s)
s = rd('scripts/test/college-launch.test.mjs'); m = re.search(r"(\['%s', \d+, \d+\])\]\) \{" % P, s)
s = s.replace(m[0], m[1] + ',\n  ' + ', '.join(f"['{k}', {chapters[k]}, {topics[k]}]" for k in K) + ']) {').replace(f"'{P}']) {{\n    const html", f"'{P}'{Q(K)}]) {{\n    const html")
s = s.replace("assert.equal(P.onSale, undefined, ", f"assert.equal(P.onSale, [{Q(K)[2:]}].includes(key) ? false : undefined, ") if "P.onSale, undefined" in s else re.sub(r"P\.onSale, \[([^\]]*)\]", lambda m: f"P.onSale, [{m[1]}{Q(K)}]", s); wr('scripts/test/college-launch.test.mjs', s)
sub('scripts/test/site-search.test.mjs', [(f"'{P}']);", f"'{P}'{Q(K)}]);")])
sub('scripts/test/signup-trial-sql.test.mjs', [(G['prevmig'], G['mig']), (f", '{P}'\"", f", '{P}'{Q(K)}\"")])
open('/tmp/launch-info.json', 'w').write(json.dumps(dict(K=K, T=T, free=free, topics=topics, chapters=chapters)))
# publish
for k in K:
    f = f'{k}/data/published.json'; d = json.load(open(f)); d['chapters'] = [c['id'] for c in first[k]['chapters']]; wr(f, json.dumps(d, indent=1) + '\n')
print('edited')
