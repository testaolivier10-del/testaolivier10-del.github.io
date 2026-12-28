/* LevlPrep Ask — the site's built-in tutor.
 *
 * Two layers, and the first one is always there:
 *
 *   1. Retrieval (always on, free, offline, no account). Builds a BM25 index
 *      over the current course's own pages — study notes, glossary, mnemonics, flow
 *      diagrams, skills guide, scenarios, study plan — and answers by quoting
 *      the passage that actually covers the question, with a link back to it.
 *      Nothing leaves the browser.
 *
 *   2. An optional generative layer. If (and only if) the reader has saved an
 *      endpoint under Settings, the same retrieved passages are POSTed to it
 *      along with the question, and the model phrases a direct answer that is
 *      grounded in those passages. See worker/ for a $0 Cloudflare Worker that
 *      implements the endpoint. If it's unset, erroring, or out of quota, we
 *      fall back to layer 1 rather than showing a broken chat.
 *
 * Grounding is the whole point: this is exam-prep material, and a model
 * free-styling protocol details would be worse than no answer at all. Layer 2
 * is only ever allowed to rephrase what layer 1 found.
 *
 * Drop `<script src="assets/tutor.js" defer></script>` on a page and a launcher
 * appears bottom-right. ask.html hosts the same engine full-page by setting
 * window.LEVLPREP_TUTOR_INLINE before this file loads.
 */
(function(){
  'use strict';

  var ENDPOINT_KEY = 'levlprep_ai_endpoint';
  var MET_KEY = 'levlprep_ai_met';

  // Which course the reader is in. site-chrome.js sets this when it renders
  // the header; the path sniff is the fallback for anything that loads the
  // tutor on its own, and anything outside a course folder is the registry's
  // first course (NREMT).
  // courses:begin COURSE_LIST key,dir (generated from assets/courses.js by scripts/build-courses.mjs; edit there)
  var COURSE_LIST = [
    { key: 'nremt', dir: 'nremt' },
    { key: 'ochem', dir: 'ochem' },
    { key: 'anp', dir: 'anatomy-physiology' },
    { key: 'apbio', dir: 'bio' },
    { key: 'apchem', dir: 'chem' },
    { key: 'apphys', dir: 'physics' },
    { key: 'apcalc', dir: 'calculus' },
    { key: 'apstat', dir: 'statistics' },
    { key: 'apenv', dir: 'environmental-science' },
    { key: 'appsych', dir: 'psychology' },
    { key: 'apprecalc', dir: 'precalculus' },
    { key: 'apcalcbc', dir: 'calculus-bc' },
    { key: 'apmacro', dir: 'macroeconomics' },
    { key: 'apmicro', dir: 'microeconomics' },
    { key: 'aphug', dir: 'human-geography' },
    { key: 'genetics', dir: 'genetics' },
    { key: 'biochemistry', dir: 'biochemistry' },
    { key: 'microbiology', dir: 'microbiology' },
    { key: 'cellbiology', dir: 'cellbiology' },
    { key: 'generalchemistry', dir: 'generalchemistry' },
    { key: 'collegephysics', dir: 'collegephysics' },
    { key: 'evolution', dir: 'evolution' },
  ];
  // courses:end
  function courseKey(){
    var declared = window.LEVLPREP_COURSE && window.LEVLPREP_COURSE.key;
    if(declared) return declared;
    for(var i = 0; i < COURSE_LIST.length; i++){
      if(location.pathname.indexOf('/' + COURSE_LIST[i].dir) === 0) return COURSE_LIST[i].key;
    }
    return COURSE_LIST[0].key;
  }

  // NREMT's reference pages. questions.json is deliberately absent: 2.3MB of
  // question bank costs more to index than it returns, so domain-flavored
  // questions get a deep link into practice.html's ?domain= filter instead.
  var NREMT_PAGES = [
    // The forty chapters moved out of the page into a JSON file, so the
    // served HTML is a 58 KB shell with no prose in it. `data` says where
    // the prose actually is; without it the assistant silently lost the
    // largest body of teaching text on the site.
    { file: '/nremt/study-notes.html', title: 'Study Notes', data: '/nremt/assets/study-notes.json' },
    { file: '/nremt/glossary.html',    title: 'Glossary', data: '/nremt/assets/glossary.json' },
    { file: '/nremt/mnemonics.html',   title: 'Mnemonics' },
    { file: '/nremt/flowcharts.html',  title: 'Flow Diagrams' },
    { file: '/nremt/skillsheets.html', title: 'Skills Guide' },
    { file: '/nremt/scenario-sim.html',title: 'Scenarios' },
    { file: '/nremt/exam-day.html',    title: 'Exam Day' }
  ];

  // Ochem's prose is one fragment per topic under ochem/notes/. curriculum.js
  // is the site's source of truth for which topics exist, so the list is read
  // from there rather than hard-coded here — a topic added to the curriculum
  // is indexed without touching this file. Module ids match the same pattern
  // and resolve to a note that doesn't exist; the 404 costs one request and
  // is discarded, which is cheaper than a second list to keep in sync.
  function ochemPages(){
    return fetch('/ochem/assets/curriculum.js')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.text(); })
      .then(function(src){
        var out = [], seen = Object.create(null), m;
        var re = /\{\s*id:\s*['"]([a-z0-9-]+)['"]\s*,\s*title:\s*['"]([^'"]+)['"]/g;
        while((m = re.exec(src)) !== null){
          if(seen[m[1]]) continue;
          seen[m[1]] = 1;
          out.push({ file: '/ochem/notes/' + m[1] + '.html', title: m[2] });
        }
        // The glossary page draws its definitions from the JSON file
        // (scripts/build-ochem-glossary.mjs), keyed term/def.
        out.push({ file: '/ochem/glossary.html', title: 'Glossary', data: '/ochem/assets/glossary.json' });
        return out;
      })
      .catch(function(){ return []; });
  }

  // A&P's notes pages that exist, listed by the course generator
  // (scripts/build-anp.mjs) so the assistant indexes only built topics.
  function anpPages(){
    return fetch('/anatomy-physiology/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .catch(function(){ return []; });
  }

  // AP® Biology's published notes pages (scripts/build-apbio.mjs writes the
  // list; it is empty until a unit is published) and its glossary page.
  function bioPages(){
    return fetch('/bio/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(list){ return list.length ? list.concat([{ file: '/bio/glossary.html', title: 'Glossary', data: '/bio/assets/glossary.json' }]) : list; })
      .catch(function(){ return []; });
  }

  // AP® Chemistry's, the same way (scripts/build-apchem.mjs).
  function chemPages(){
    return fetch('/chem/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(list){ return list.length ? list.concat([{ file: '/chem/glossary.html', title: 'Glossary', data: '/chem/assets/glossary.json' }]) : list; })
      .catch(function(){ return []; });
  }

  // AP® Physics 1's, the same way (scripts/build-apphys.mjs).
  function physPages(){
    return fetch('/physics/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(list){ return list.length ? list.concat([{ file: '/physics/glossary.html', title: 'Glossary', data: '/physics/assets/glossary.json' }]) : list; })
      .catch(function(){ return []; });
  }

  // AP® Calculus AB's, the same way (scripts/build-apcalc.mjs).
  function calcPages(){
    return fetch('/calculus/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(list){ return list.length ? list.concat([{ file: '/calculus/glossary.html', title: 'Glossary', data: '/calculus/assets/glossary.json' }]) : list; })
      .catch(function(){ return []; });
  }

  // AP® Calculus BC's, the same way (scripts/build-apcalcbc.mjs).
  function calcBcPages(){
    return fetch('/calculus-bc/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(list){ return list.length ? list.concat([{ file: '/calculus-bc/glossary.html', title: 'Glossary', data: '/calculus-bc/assets/glossary.json' }]) : list; })
      .catch(function(){ return []; });
  }

  // AP® Statistics's, the same way (scripts/build-apstat.mjs).
  function statPages(){
    return fetch('/statistics/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(list){ return list.length ? list.concat([{ file: '/statistics/glossary.html', title: 'Glossary', data: '/statistics/assets/glossary.json' }]) : list; })
      .catch(function(){ return []; });
  }

  // AP® Environmental Science's, the same way (scripts/build-apenv.mjs).
  function envPages(){
    return fetch('/environmental-science/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(list){ return list.length ? list.concat([{ file: '/environmental-science/glossary.html', title: 'Glossary', data: '/environmental-science/assets/glossary.json' }]) : list; })
      .catch(function(){ return []; });
  }

  // AP® Psychology's, the same way (scripts/build-appsych.mjs).
  function psyPages(){
    return fetch('/psychology/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(list){ return list.length ? list.concat([{ file: '/psychology/glossary.html', title: 'Glossary', data: '/psychology/assets/glossary.json' }]) : list; })
      .catch(function(){ return []; });
  }

  // AP® Precalculus's, the same way (scripts/build-apprecalc.mjs).
  function pcalcPages(){
    return fetch('/precalculus/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(list){ return list.length ? list.concat([{ file: '/precalculus/glossary.html', title: 'Glossary', data: '/precalculus/assets/glossary.json' }]) : list; })
      .catch(function(){ return []; });
  }

  // AP® Macroeconomics's, the same way (scripts/build-apmacro.mjs).
  function macPages(){
    return fetch('/macroeconomics/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(list){ return list.length ? list.concat([{ file: '/macroeconomics/glossary.html', title: 'Glossary', data: '/macroeconomics/assets/glossary.json' }]) : list; })
      .catch(function(){ return []; });
  }

  // AP® Microeconomics's, the same way (scripts/build-apmicro.mjs).
  function micPages(){
    return fetch('/microeconomics/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(list){ return list.length ? list.concat([{ file: '/microeconomics/glossary.html', title: 'Glossary', data: '/microeconomics/assets/glossary.json' }]) : list; })
      .catch(function(){ return []; });
  }

  // AP® Human Geography's, the same way (scripts/build-aphug.mjs).
  function hugPages(){
    return fetch('/human-geography/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(list){ return list.length ? list.concat([{ file: '/human-geography/glossary.html', title: 'Glossary', data: '/human-geography/assets/glossary.json' }]) : list; })
      .catch(function(){ return []; });
  }

  // Genetics's, the same way (scripts/build-genetics.mjs).
  function genPages(){
    return fetch('/genetics/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(list){ return list.length ? list.concat([{ file: '/genetics/glossary.html', title: 'Glossary', data: '/genetics/assets/glossary.json' }]) : list; })
      .catch(function(){ return []; });
  }

  // Evolution's, the same way (scripts/build-evolution.mjs).
  function evoPages(){
    return fetch('/evolution/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(list){ return list.length ? list.concat([{ file: '/evolution/glossary.html', title: 'Glossary', data: '/evolution/assets/glossary.json' }]) : list; })
      .catch(function(){ return []; });
  }

  // College Physics's, the same way (scripts/build-collegephysics.mjs).
  function cphPages(){
    return fetch('/collegephysics/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(list){ return list.length ? list.concat([{ file: '/collegephysics/glossary.html', title: 'Glossary', data: '/collegephysics/assets/glossary.json' }]) : list; })
      .catch(function(){ return []; });
  }

  // General Chemistry's, the same way (scripts/build-generalchemistry.mjs).
  function gchPages(){
    return fetch('/generalchemistry/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(list){ return list.length ? list.concat([{ file: '/generalchemistry/glossary.html', title: 'Glossary', data: '/generalchemistry/assets/glossary.json' }]) : list; })
      .catch(function(){ return []; });
  }

  // Cell and Molecular Biology's, the same way (scripts/build-cellbiology.mjs).
  function celPages(){
    return fetch('/cellbiology/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(list){ return list.length ? list.concat([{ file: '/cellbiology/glossary.html', title: 'Glossary', data: '/cellbiology/assets/glossary.json' }]) : list; })
      .catch(function(){ return []; });
  }

  // Microbiology's, the same way (scripts/build-microbiology.mjs).
  function mbiPages(){
    return fetch('/microbiology/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(list){ return list.length ? list.concat([{ file: '/microbiology/glossary.html', title: 'Glossary', data: '/microbiology/assets/glossary.json' }]) : list; })
      .catch(function(){ return []; });
  }

  // Biochemistry's, the same way (scripts/build-biochemistry.mjs).
  function bchPages(){
    return fetch('/biochemistry/assets/notes-index.json')
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(list){ return list.length ? list.concat([{ file: '/biochemistry/glossary.html', title: 'Glossary', data: '/biochemistry/assets/glossary.json' }]) : list; })
      .catch(function(){ return []; });
  }

  function resolvePages(){
    var k = courseKey();
    if(k === 'ochem') return ochemPages();
    if(k === 'anp') return anpPages();
    if(k === 'apbio') return bioPages();
    if(k === 'apchem') return chemPages();
    if(k === 'apphys') return physPages();
    if(k === 'apcalc') return calcPages();
    if(k === 'apcalcbc') return calcBcPages();
    if(k === 'apstat') return statPages();
    if(k === 'apenv') return envPages();
    if(k === 'appsych') return psyPages();
    if(k === 'apprecalc') return pcalcPages();
    if(k === 'apmacro') return macPages();
    if(k === 'apmicro') return micPages();
    if(k === 'aphug') return hugPages();
    if(k === 'genetics') return genPages();
    if(k === 'evolution') return evoPages();
    if(k === 'collegephysics') return cphPages();
    if(k === 'generalchemistry') return gchPages();
    if(k === 'cellbiology') return celPages();
    if(k === 'microbiology') return mbiPages();
    if(k === 'biochemistry') return bchPages();
    return Promise.resolve(NREMT_PAGES);
  }

  // Where "I couldn't find that" should send someone next.
  function fallbackLink(q){
    var k = courseKey();
    if(k === 'ochem') return '<a href="/ochem/learn.html">search the textbook</a>';
    if(k === 'anp') return '<a href="/anatomy-physiology/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    if(k === 'apbio') return '<a href="/bio/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    if(k === 'apchem') return '<a href="/chem/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    if(k === 'apphys') return '<a href="/physics/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    if(k === 'apcalc') return '<a href="/calculus/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    if(k === 'apcalcbc') return '<a href="/calculus-bc/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    if(k === 'apstat') return '<a href="/statistics/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    if(k === 'apenv') return '<a href="/environmental-science/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    if(k === 'appsych') return '<a href="/psychology/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    if(k === 'apprecalc') return '<a href="/precalculus/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    if(k === 'apmacro') return '<a href="/macroeconomics/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    if(k === 'apmicro') return '<a href="/microeconomics/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    if(k === 'aphug') return '<a href="/human-geography/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    if(k === 'genetics') return '<a href="/genetics/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    if(k === 'evolution') return '<a href="/evolution/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    if(k === 'collegephysics') return '<a href="/collegephysics/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    if(k === 'generalchemistry') return '<a href="/generalchemistry/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    if(k === 'cellbiology') return '<a href="/cellbiology/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    if(k === 'microbiology') return '<a href="/microbiology/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    if(k === 'biochemistry') return '<a href="/biochemistry/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
    return '<a href="/nremt/search.html?q=' + encodeURIComponent(q) + '">full search</a>';
  }

  // NREMT's six topic areas (the bank's system labels), for deep-linking a
  // drill: practice.html reads ?domain=Trauma as the Trauma topic area.
  var DOMAINS = [
    { domain: 'Assessment', words: ['assessment','scene size-up','size up','primary survey','secondary survey','vital','opqrst','sample','reassess'] },
    { domain: 'Airway & Respiratory', words: ['airway','respiratory','breathing','ventilat','oxygen','copd','asthma','pneumothorax','suction','bvm','opa','npa','capnograph'] },
    { domain: 'Cardiac & Medical', words: ['cardiac','chest pain','arrest','cpr','aed','stroke','diabet','seizure','overdose','allerg','anaphylax','myocardial','hypoglyc'] },
    { domain: 'Trauma', words: ['trauma','bleed','hemorrhage','shock','fracture','wound','burn','head injury','spinal','tourniquet','splint'] },
    { domain: 'OB/Peds & Special Populations', words: ['pediatric','peds','obstetric','pregnan','delivery','newborn','neonate','geriatric','child','infant'] },
    { domain: 'EMS Operations', words: ['operations','mci','mass casualty','triage','documentation','ambulance','hazmat','scene safety','radio report','consent'] }
  ];

  // EMS runs on abbreviations, and readers type them both ways. Expanding the
  // query in both directions is what makes "what's an MI" find the pages that
  // only ever write "myocardial infarction".
  var SYNONYMS = {
    // Kept tight on purpose: expanding "MI" to "heart" made every passage that
    // happens to say the word heart a candidate, and a DNR definition beat the
    // infarction entry.
    'mi':['myocardial','infarction'], 'acs':['acute','coronary','syndrome'],
    'sob':['shortness','breath','dyspnea'], 'ams':['altered','mental','status'],
    'loc':['level','consciousness'], 'cpr':['compressions','resuscitation'],
    'aed':['defibrillator','defibrillation'], 'bvm':['bag','valve','mask'],
    'opa':['oropharyngeal','airway'], 'npa':['nasopharyngeal','airway'],
    'copd':['chronic','obstructive','pulmonary'], 'chf':['congestive','heart','failure'],
    'cva':['stroke','cerebrovascular'], 'tia':['transient','ischemic'],
    'dka':['diabetic','ketoacidosis'], 'mci':['mass','casualty'],
    'ppe':['personal','protective','equipment'], 'bsi':['body','substance','isolation'],
    'als':['advanced','life','support'], 'bls':['basic','life','support'],
    'ecg':['ekg','electrocardiogram'], 'ekg':['ecg','electrocardiogram'],
    'bp':['blood','pressure'], 'hr':['heart','rate','pulse'],
    'rr':['respiratory','rate'], 'gcs':['glasgow','coma'],
    'ntg':['nitroglycerin'], 'epi':['epinephrine'], 'narcan':['naloxone'],
    'kids':['pediatric','child','infant'], 'child':['pediatric'],
    'heart':['cardiac'], 'lungs':['respiratory','pulmonary'], 'breathing':['respiratory','ventilation'],
    'attack':['infarction'], 'bleeding':['hemorrhage'], 'pregnant':['obstetric','pregnancy'],
    // The vital-signs tables say "respirations"; people ask about the "respiratory rate".
    'respiratory':['respirations']
  };

  var STOP = new Set(('a an the is are was were be been being of for to in on at by with from as it its this that these those and or but if then than so what whats when where which who whom how why do does did doing can could should would will shall may might must i you he she they we me my your their there here about into over under again further once all any both each few more most other some such no nor not only own same too very just also get got have has had').split(' '));

  // Words that shape a question without being its subject. These are dropped
  // from queries only — documents keep every word — because the "rarest term
  // is the subject" rule reads rarity as importance, and these break it:
  // "indicated" occurs in three passages and "tourniquet" in six, so "when is
  // a tourniquet indicated?" treated the qualifier as the topic and answered
  // with a spinal immobilization chart. Rare here means incidental, not
  // central.
  var QUALIFIERS = ('indicate indicated indicates indication indications use used uses using '
    + 'need needs needed difference differences different between compare comparison versus vs '
    + 'mean means meaning explain explained describe tell know work works example examples like').split(' ');
  QUALIFIERS.forEach(function(w){ STOP.add(w); });

  // ---------------------------------------------------------------- utilities
  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function tokenize(s){
    return String(s || '').toLowerCase().replace(/[^a-z0-9\s/-]/g,' ').split(/[\s/-]+/).filter(Boolean);
  }
  // Crude but effective for medical prose: fold plurals and -ing/-ed so
  // "seizures", "seizure" and "bleeding", "bleed" collapse to one term.
  function stem(w){
    if(w.length > 4 && /ies$/.test(w)) return w.slice(0,-3) + 'y';
    if(w.length > 4 && /(sses|shes|ches|xes)$/.test(w)) return w.slice(0,-2);
    if(w.length > 3 && /s$/.test(w) && !/ss|us|is$/.test(w)) return w.slice(0,-1);
    if(w.length > 5 && /ing$/.test(w)) return w.slice(0,-3);
    if(w.length > 4 && /ed$/.test(w)) return w.slice(0,-2);
    return w;
  }
  // A word and its expansions are one *concept*, not competing terms. "OPA"
  // and "oropharyngeal" are the same idea asked two ways, so a passage should
  // be credited once for matching either — not penalized for using the word
  // the reader didn't type. Expansions count for less than what was actually
  // typed, since they're a guess at intent.
  var NUMBER_TERMS = new Set(('one two three four five six seven eight nine ten eleven twelve '
    + '0 1 2 3 4 5 6 7 8 9 10 11 12 first second third fourth fifth').split(' '));
  var SYN_WEIGHT = 0.6;
  function queryConcepts(q){
    var raw = tokenize(q), concepts = [];
    raw.forEach(function(w){
      if(STOP.has(w) || w.length < 2) return;
      var variants = [{ term: stem(w), weight: 1 }];
      (SYNONYMS[w] || []).forEach(function(syn){
        var st = stem(syn);
        if(!variants.some(function(v){ return v.term === st; })) variants.push({ term: st, weight: SYN_WEIGHT });
      });
      concepts.push(variants);
    });
    return concepts;
  }
  // Flat list, for highlighting matched words in a quoted passage.
  function queryTerms(q){
    var out = [];
    queryConcepts(q).forEach(function(variants){
      variants.forEach(function(v){ out.push(v.term); });
    });
    return out;
  }
  // Set this to a deployed Worker URL (see worker/README.md) and every visitor
  // gets AI answers with nothing to configure. Left empty, the assistant stays
  // in local-search mode unless someone sets an endpoint by hand in settings.
  var DEFAULT_ENDPOINT = 'https://api.levlprep.com'; // site-config:API_URL

  function readEndpoint(){
    try {
      var saved = (localStorage.getItem(ENDPOINT_KEY) || '').trim();
      if(saved) return saved === OFF ? '' : saved;
    } catch(e){}
    return DEFAULT_ENDPOINT;
  }
  // "Turn off" has to be storable, or clearing the key would just fall back to
  // the built-in default and the switch would appear to do nothing.
  var OFF = 'off';
  function writeEndpoint(v){
    try {
      if(v) localStorage.setItem(ENDPOINT_KEY, v);
      else if(DEFAULT_ENDPOINT) localStorage.setItem(ENDPOINT_KEY, OFF);
      else localStorage.removeItem(ENDPOINT_KEY);
    } catch(e){}
  }

  // ------------------------------------------------------------------- index
  var INDEX = null, indexPromise = null, AVG_LEN = 1, DF = Object.create(null), N = 0;

  // Pulling the readable text out of these pages takes two passes, because
  // the site stores its material two different ways.
  //
  //   1. The DOM pass handles anything present in the served HTML. It walks
  //      down until a subtree is small enough to stand as one passage, which
  //      keeps a mnemonic card or a table row whole instead of shredding it
  //      into spans — and it doesn't care what tags a page happens to use.
  //
  //   2. The script pass handles the rest. study-notes, glossary, mnemonics
  //      and scenario-sim render from inline JS data (CHAPTERS, TERMS,
  //      SCENARIOS…), which DOMParser never executes, so the served HTML is
  //      nearly empty. Rather than hard-code each page's schema — which would
  //      rot the first time one changes — we read the string literals out of
  //      the inline scripts and use their key names to tell a heading from a
  //      body. Any future page that follows the same title/text shape gets
  //      indexed for free.
  var MAX_CHARS = 900;
  var MIN_CHARS = 40;

  // Lookbehind would be tidier, but it throws a SyntaxError at parse time on
  // older iOS Safari — which would take the whole tutor down, not just links.
  function splitSentences(text){
    var out = [], start = 0;
    for(var i = 0; i < text.length; i++){
      if(/[.!?]/.test(text[i]) && (i + 1 >= text.length || /\s/.test(text[i+1]))){
        out.push(text.slice(start, i + 1).trim());
        start = i + 1;
      }
    }
    if(start < text.length) out.push(text.slice(start).trim());
    return out.filter(Boolean);
  }

  function norm(s){ return String(s || '').replace(/\s+/g,' ').trim(); }

  // A long topic becomes several passages rather than one truncated one —
  // split on sentence boundaries so each piece still reads as prose.
  function pushChunk(chunks, page, heading, text){
    text = norm(text);
    if(text.length < MIN_CHARS) return;
    heading = norm(heading).slice(0,120) || page.title;

    var parts = text.length <= MAX_CHARS ? [text] : [];
    if(!parts.length){
      var sentences = splitSentences(text), cur = '';
      for(var i = 0; i < sentences.length; i++){
        var sentence = sentences[i];
        // A single run-on longer than the budget still has to be cut somewhere.
        while(sentence.length > MAX_CHARS){
          if(cur){ parts.push(cur); cur = ''; }
          parts.push(sentence.slice(0, MAX_CHARS));
          sentence = sentence.slice(MAX_CHARS);
        }
        if(cur.length + sentence.length + 1 > MAX_CHARS){ parts.push(cur); cur = sentence; }
        else cur = cur ? cur + ' ' + sentence : sentence;
      }
      if(cur) parts.push(cur);
    }
    parts.forEach(function(part){
      if(part.length >= MIN_CHARS) chunks.push({ page: page.title, file: page.file, heading: heading, text: part });
    });
  }

  var SKIP_TAGS = /^(script|style|noscript|svg|canvas|nav|footer|form|select|option|button|input|textarea|iframe|template)$/;

  // Much of the study material is comparison tables. Taking textContent
  // flattens them into a run-on — "Condition Key signs Pneumothorax
  // Diminished/absent breath sounds…" — so rebuild them with the cell and row
  // boundaries still visible. Costs nothing for retrieval and makes the
  // difference between a quote a reader can use and a wall of words.
  function tableText(table){
    var rows = table.querySelectorAll('tr'), out = [];
    for(var r = 0; r < rows.length; r++){
      var cells = rows[r].querySelectorAll('th,td'), parts = [];
      for(var c = 0; c < cells.length; c++){
        var cell = norm(cells[c].textContent);
        if(cell) parts.push(cell);
      }
      if(parts.length) out.push(parts.join(' · '));
    }
    return out.join(' — ');
  }

  function elementText(el){
    return el.tagName.toLowerCase() === 'table' ? tableText(el) : norm(el.textContent);
  }

  function extractFromDom(doc, page, chunks){
    var heading = page.title;
    (function walk(parent){
      var kids = parent.children;
      for(var i = 0; i < kids.length; i++){
        var el = kids[i], tag = el.tagName.toLowerCase();
        if(SKIP_TAGS.test(tag)) continue;
        if(el.hasAttribute('hidden') || el.getAttribute('aria-hidden') === 'true') continue;
        if(/^h[1-6]$/.test(tag)){
          var ht = norm(el.textContent);
          if(ht) heading = ht;
          continue;
        }
        var text = elementText(el);
        if(!text) continue;
        // Small enough to be a passage on its own: take it whole and stop.
        if(text.length <= MAX_CHARS){ pushChunk(chunks, page, heading, text); continue; }
        // Too big, and nothing to descend into: keep the head of it.
        if(!el.children.length){ pushChunk(chunks, page, heading, text); continue; }
        walk(el);
      }
    })(doc.body);
  }

  // Key names that read as a title vs. the body of a passage. Anything else
  // (ids, css classes, config) is ignored.
  var KEY_HEADING = /^(title|heading|term|name|label|question|prompt|mnemonic|step)$/i;
  var KEY_BODY = /^(def|definition|html|text|body|desc|description|content|detail|details|answer|explanation|rationale|feedback|note|notes|summary|intro|tip|meaning|usedFor|used_for|stands_for|standsFor)$/i;
  var LITERAL_RE = /(?:"([A-Za-z_$][\w$]*)"|'([A-Za-z_$][\w$]*)'|([A-Za-z_$][\w$]*))\s*:\s*(`(?:[^`\\]|\\[\s\S])*`|"(?:[^"\\\n]|\\[\s\S])*"|'(?:[^'\\\n]|\\[\s\S])*')/g;

  function unquote(lit){
    var body = lit.slice(1, -1);
    return body.replace(/\\([\s\S])/g, function(_, c){
      return c === 'n' ? '\n' : c === 't' ? ' ' : c === 'r' ? '' : c;
    });
  }
  // Most of the study-notes material is HTML inside a template literal, tables
  // included, so this has to understand structure the same way the DOM pass
  // does — regex-stripping the tags turned every comparison table into a
  // run-on sentence. DOMParser documents are inert: nothing executes and
  // nothing loads.
  function toPlainText(raw){
    if(raw.indexOf('<') === -1 && raw.indexOf('&') === -1) return norm(raw);
    var doc = new DOMParser().parseFromString(
      '<!doctype html><body>' + raw.replace(/<br\s*\/?>/gi, ' '), 'text/html');

    doc.body.querySelectorAll('annotation').forEach(function(n){ n.remove(); });
    var tables = doc.body.querySelectorAll('table');
    for(var i = 0; i < tables.length; i++){
      tables[i].replaceWith(doc.createTextNode(' ' + tableText(tables[i]) + ' '));
    }
    // Block boundaries have to become whitespace, or adjacent list items run
    // their last and first words together.
    doc.body.querySelectorAll('li,p,div,tr,dd,dt,h1,h2,h3,h4,h5,h6').forEach(function(el){
      el.appendChild(doc.createTextNode(' '));
    });
    return norm(doc.body.textContent);
  }

  function extractFromScripts(html, page, chunks){
    var scripts = html.match(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi) || [];
    scripts.forEach(function(block){
      var src = block.replace(/^<script\b[^>]*>/i, '').replace(/<\/script>$/i, '');
      if(src.length < 200) return;               // theme bootstrap and friends
      var heading = page.title, buf = [], bufLen = 0, m;

      function flush(){
        if(bufLen) pushChunk(chunks, page, heading, buf.join(' '));
        buf = []; bufLen = 0;
      }

      LITERAL_RE.lastIndex = 0;
      while((m = LITERAL_RE.exec(src)) !== null){
        var key = m[1] || m[2] || m[3];
        var value = toPlainText(unquote(m[4]));
        if(!value) continue;
        if(KEY_HEADING.test(key)){
          // A title starts a new passage; anything already buffered belonged
          // to the previous one.
          if(value.length <= 140){ flush(); heading = value; continue; }
        }
        if(!KEY_BODY.test(key)) continue;
        if(value.length < 25) continue;          // UI strings, not material
        buf.push(value); bufLen += value.length + 1;
        if(bufLen >= MAX_CHARS) flush();
      }
      flush();
    });
  }

  // The third pass. Some pages keep their material in a JSON file rather than
  // inline, and a fetched object is better input than the string-literal
  // scraping above: the keys are real keys, not a regex's guess at them. Same
  // key names, so a page that moves its data out keeps being indexed the same
  // way it was when the data was inline.
  function extractFromData(value, page, chunks, heading){
    if(value == null) return;
    if(Array.isArray(value)){
      for(var i = 0; i < value.length; i++) extractFromData(value[i], page, chunks, heading);
      return;
    }
    if(typeof value !== 'object') return;

    var own = heading, body = [], bodyLen = 0, nested = [];
    for(var key in value){
      if(!Object.prototype.hasOwnProperty.call(value, key)) continue;
      var v = value[key];
      if(typeof v === 'string'){
        var text = toPlainText(v);
        if(!text) continue;
        if(KEY_HEADING.test(key) && text.length <= 140){ own = text; continue; }
        if(!KEY_BODY.test(key)) continue;
        if(text.length < 25) continue;
        body.push(text); bodyLen += text.length + 1;
      } else if(v && typeof v === 'object'){
        nested.push(v);
      }
    }
    // The heading this object declares covers its own prose AND everything
    // under it, which is what makes a chapter title reach its topics.
    if(bodyLen) pushChunk(chunks, page, own, body.join(' '));
    for(var j = 0; j < nested.length; j++) extractFromData(nested[j], page, chunks, own);
  }

  function dedupe(chunks){
    var seen = Object.create(null), out = [];
    for(var i = 0; i < chunks.length; i++){
      var key = chunks[i].file + '|' + chunks[i].text.slice(0, 120);
      if(seen[key]) continue;
      seen[key] = 1;
      out.push(chunks[i]);
    }
    return out;
  }

  function extractChunks(html, page){
    var chunks = [];
    var doc = new DOMParser().parseFromString(html.replace(/<br\s*\/?>/gi, ' '), 'text/html');
    // annotation: the TeX kept inside each AP® Calculus AB formula, not text to quote.
    doc.querySelectorAll('script,style,noscript,annotation').forEach(function(n){ n.remove(); });
    extractFromDom(doc, page, chunks);
    extractFromScripts(html, page, chunks);
    return dedupe(chunks);
  }

  function buildStats(){
    N = INDEX.length;
    var total = 0;
    DF = Object.create(null);
    INDEX.forEach(function(c){
      var tf = Object.create(null), tokens = 0;
      tokenize(c.heading + ' ' + c.text).forEach(function(w){
        if(w.length < 2) return;
        var s = stem(w);
        tf[s] = (tf[s] || 0) + 1;
        tokens++;
      });
      c.tf = tf;
      // Total tokens, not distinct ones: length normalization is meant to
      // compare like with like, and counting distinct terms made a dense
      // 900-character table look longer than it is, so short glossary stubs
      // beat the passage that actually answered the question.
      c.len = tokens || 1;
      c.headTerms = new Set(tokenize(c.heading).map(stem));
      total += c.len;
      for(var t in tf) DF[t] = (DF[t] || 0) + 1;
    });
    AVG_LEN = total / (N || 1);
  }

  // Ochem indexes 60+ note fragments, so fetches run a few at a time rather
  // than all at once — a phone on a slow connection shouldn't open 60 sockets
  // to answer one question.
  function mapLimit(items, limit, worker){
    var results = new Array(items.length), i = 0;
    function next(){
      if(i >= items.length) return Promise.resolve();
      var idx = i++;
      return worker(items[idx]).then(function(v){ results[idx] = v; return next(); });
    }
    var runners = [];
    for(var k = 0; k < Math.min(limit, items.length); k++) runners.push(next());
    return Promise.all(runners).then(function(){ return results; });
  }

  // The question bank's explanations are a second tier, fetched only when the
  // notes come up short. It is 1.5MB — worth having, not worth making every
  // reader download to answer something the glossary already covers. Once
  // fetched it stays in the index for the rest of the session.
  var BANKS = {
    nremt: { file: '/nremt/assets/tutor-bank.json', label: 'Question bank',
             href: function(row){ return '/nremt/practice.html?domain=' + encodeURIComponent(row.d || ''); } },
    ochem: { file: '/ochem/assets/tutor-bank.json', label: 'Practice explanations',
             href: function(){ return '/ochem/practice.html'; } }
  };

  var bankPromise = null;
  function ensureBank(){
    var bank = BANKS[courseKey()];
    if(!bank) return Promise.resolve(false);
    if(bankPromise) return bankPromise;
    bankPromise = fetch(bank.file)
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(rows){
        var added = rows.map(function(row){
          return {
            page: bank.label,
            file: bank.href(row),
            // No text fragment: the explanation isn't on the practice page as
            // written, so a fragment link would scroll to nothing.
            noFragment: true,
            heading: row.t || 'Question bank',
            text: (row.q ? row.q + ' — ' : '') + row.e
          };
        });
        // Grow the existing array rather than replacing it. ensureIndex()
        // resolves once and hands out that array; swapping in a new one left
        // every earlier caller holding the pre-bank copy.
        for(var i = 0; i < added.length; i++) INDEX.push(added[i]);
        buildStats();
        return true;
      })
      .catch(function(){ return false; });
    return bankPromise;
  }

  function ensureIndex(){
    if(indexPromise) return indexPromise;
    indexPromise = resolvePages().then(function(pages){
      return mapLimit(pages, 8, function(page){
        var htmlChunks = fetch(page.file)
          .then(function(r){ if(!r.ok) throw new Error(r.status); return r.text(); })
          .then(function(html){ return extractChunks(html, page); })
          .catch(function(){ return []; });
        if(!page.data) return htmlChunks;
        var dataChunks = fetch(page.data)
          .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
          .then(function(json){
            var chunks = [];
            extractFromData(json, page, chunks, page.title);
            return dedupe(chunks);
          })
          .catch(function(){ return []; });
        return Promise.all([htmlChunks, dataChunks]).then(function(pair){
          return pair[0].concat(pair[1]);
        });
      });
    }).then(function(all){
      INDEX = all.reduce(function(a, b){ return a.concat(b); }, []);
      buildStats();
      return INDEX;
    });
    return indexPromise;
  }

  var K1 = 1.4, B = 0.5;

  function idfOf(term){
    var df = DF[term] || 0;
    return Math.log(1 + (N - df + 0.5) / (df + 0.5));
  }

  var CHILD_RE = /\b(newborns?|neonat\w*|infants?|toddlers?|child(ren)?|pediatric\w*|preschool\w*|school-age|adolescen\w*|babies|baby)\b/gi;
  var ADULT_RE = /\b(adults?|elderly|geriatric)\b/gi;
  // Which age group a question or passage is mostly about, when it says. A
  // passage on toddlers usually mentions adults once, for comparison, so this
  // counts mentions rather than asking whether either appears.
  function ageGroupOf(text){
    var child = (text.match(CHILD_RE) || []).length, adult = (text.match(ADULT_RE) || []).length;
    if(child > adult) return 'child';
    if(adult > child) return 'adult';
    return null;
  }

  function search(q, limit){
    if(!INDEX || !INDEX.length) return [];
    var ageGroup = ageGroupOf(q);
    var concepts = queryConcepts(q);
    if(!concepts.length) return [];
    var phrase = q.toLowerCase().trim();
    var usePhrase = phrase.length >= 5 && phrase.split(/\s+/).length <= 6;

    // Each concept is worth its best variant's rarity.
    var weights = concepts.map(function(variants){
      var best = 0;
      variants.forEach(function(v){ best = Math.max(best, idfOf(v.term) * v.weight); });
      return best;
    });
    var totalIdf = weights.reduce(function(a, b){ return a + b; }, 0);
    if(!totalIdf) return [];

    // The rarest concept is almost always the subject of the question. A
    // passage that misses it gets pushed down — softly, so an odd phrasing
    // still returns the next best thing rather than nothing.
    // Numbers are almost never what a question is about — "the five rights",
    // "three shockable rhythms", "12-lead" all hang off a real subject — but
    // they are rare enough across the notes to win a rarity contest, and
    // twice already the rarest word turned out to be the wrong one. Skip them
    // when something else is available.
    var keyIdx = -1, numericFallback = -1;
    for(var wi = 0; wi < weights.length; wi++){
      var isNumber = concepts[wi].some(function(v){ return NUMBER_TERMS.has(v.term); });
      if(isNumber){
        if(numericFallback === -1 || weights[wi] > weights[numericFallback]) numericFallback = wi;
        continue;
      }
      if(keyIdx === -1 || weights[wi] > weights[keyIdx]) keyIdx = wi;
    }
    if(keyIdx === -1) keyIdx = numericFallback === -1 ? 0 : numericFallback;

    var scored = [];
    for(var i = 0; i < INDEX.length; i++){
      var c = INDEX[i], score = 0, matchedIdf = 0, hasKey = false;

      for(var ci = 0; ci < concepts.length; ci++){
        var best = 0, bestIdf = 0, inHeading = false;
        // Credit the concept once, via whichever variant scores highest.
        for(var vi = 0; vi < concepts[ci].length; vi++){
          var v = concepts[ci][vi], f = c.tf[v.term];
          if(!f) continue;
          var idf = idfOf(v.term) * v.weight;
          var contribution = idf * (f * (K1 + 1)) / (f + K1 * (1 - B + B * (c.len / AVG_LEN)));
          if(contribution > best){ best = contribution; bestIdf = idf; inHeading = c.headTerms.has(v.term); }
        }
        if(!best) continue;
        score += best + (inHeading ? bestIdf * 0.9 : 0);
        matchedIdf += bestIdf;
        if(ci === keyIdx) hasKey = true;
      }

      if(!matchedIdf) continue;
      score *= (0.35 + 0.65 * (matchedIdf / totalIdf));
      if(!hasKey) score *= 0.45;
      // Age group. "Normal adult respiratory rate" once came back with the
      // toddler passage (22 to 34 a minute): the numbers matched, the patient
      // did not. A passage about the other age group is pushed well down.
      if(ageGroup && ageGroupOf(c.text + ' ' + c.heading) === (ageGroup === 'adult' ? 'child' : 'adult')) score *= 0.3;
      if(usePhrase && c.text.toLowerCase().indexOf(phrase) !== -1) score += 3.5;
      if(usePhrase && c.heading.toLowerCase().indexOf(phrase) !== -1) score += 5;
      scored.push({ chunk: c, score: score });
    }
    scored.sort(function(a, b){ return b.score - a.score; });

    // Keep the results varied: at most two passages from any one heading.
    var seen = Object.create(null), out = [];
    for(var k = 0; k < scored.length && out.length < (limit || 6); k++){
      var key = scored[k].chunk.file + '|' + scored[k].chunk.heading;
      if((seen[key] = (seen[key] || 0) + 1) > 2) continue;
      out.push(scored[k]);
    }
    return out;
  }

  function matchDomain(q){
    if(courseKey() !== 'nremt') return null;
    var ql = ' ' + q.toLowerCase() + ' ';
    for(var i = 0; i < DOMAINS.length; i++){
      for(var j = 0; j < DOMAINS[i].words.length; j++){
        if(ql.indexOf(DOMAINS[i].words[j]) !== -1) return DOMAINS[i].domain;
      }
    }
    return null;
  }

  // Deep-link straight to the sentence using a text fragment, so the reader
  // lands on the passage rather than the top of a 300KB notes page.
  function sourceHref(chunk, q){
    if(chunk.noFragment) return chunk.file;
    var terms = tokenize(q).filter(function(w){ return !STOP.has(w) && w.length > 2; });
    var target = '';
    var sentences = splitSentences(chunk.text);
    for(var i = 0; i < sentences.length && !target; i++){
      var sl = sentences[i].toLowerCase();
      for(var j = 0; j < terms.length; j++){
        if(sl.indexOf(terms[j]) !== -1){ target = sentences[i]; break; }
      }
    }
    if(!target) target = sentences[0] || '';
    target = target.split(/\s+/).slice(0, 9).join(' ').replace(/[.,;:]$/,'');
    return chunk.file + (target ? '#:~:text=' + encodeURIComponent(target) : '');
  }

  // --------------------------------------------------------- local answering
  var CONFIDENT = 4.0;

  function highlightPassage(text, q){
    var terms = queryTerms(q).filter(function(t){ return t.length > 2; });
    var html = esc(text);
    terms.slice(0, 8).forEach(function(t){
      var re = new RegExp('\\b(' + t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&') + '[a-z]{0,3})\\b','ig');
      html = html.replace(re, '<mark>$1</mark>');
    });
    return html;
  }

  function answerLocally(q, hits){
    if(!hits.length || hits[0].score < 1.2){
      var domain = matchDomain(q);
      return {
        html: '<p>I couldn’t find that in this course’s material. Try rewording it, or use the ' + fallbackLink(q) + '.</p>'
            + (domain ? '<p>If you’re after practice on this, the <b>' + esc(domain) + '</b> bank is the closest fit.</p>' : ''),
        sources: [], domain: domain
      };
    }
    var top = hits[0].chunk;
    // Below the confidence line, quoting a passage presents a guess as the
    // answer. Offer the pages instead, labeled as related rather than as an
    // answer, and let the student read them in context.
    if(hits[0].score < CONFIDENT){
      var related = hits.slice(0, 4).filter(function(h){ return h.score >= Math.max(1.2, hits[0].score * 0.5); });
      return {
        html: '<p>I couldn’t find a passage that answers that directly. These pages in your course are related and may help:</p>'
          + '<ul class="lp-more-list">' + related.map(function(h){
              return '<li><a href="' + esc(sourceHref(h.chunk, q)) + '">' + esc(h.chunk.heading) + '</a> <span>— ' + esc(h.chunk.page) + '</span></li>';
            }).join('') + '</ul>'
          + '<p>Or try rewording it, or use the ' + fallbackLink(q) + '.</p>',
        sources: [], domain: matchDomain(q)
      };
    }
    var lead = 'Here’s what your <b>' + esc(top.page) + '</b> says about that:';

    var html = '<p>' + lead + '</p>'
      + '<blockquote class="lp-quote"><b>' + esc(top.heading) + '</b>'
      + '<span>' + highlightPassage(top.text, q) + '</span></blockquote>';

    var extra = hits.slice(1, 3).filter(function(h){ return h.score >= Math.max(2, hits[0].score * 0.6); });
    if(extra.length){
      html += '<p class="lp-more">Also relevant:</p><ul class="lp-more-list">'
        + extra.map(function(h){
            return '<li><a href="' + esc(sourceHref(h.chunk, q)) + '">' + esc(h.chunk.heading) + '</a> '
                 + '<span>— ' + esc(h.chunk.page) + '</span></li>';
          }).join('')
        + '</ul>';
    }
    // Only cite what actually supports the answer — a passage scoring a
    // fraction of the top hit is noise, not a source.
    var cited = hits.filter(function(h){ return h.score >= Math.max(2, hits[0].score * 0.5); })
                    .slice(0, 4).map(function(h){ return h.chunk; });
    return { html: html, sources: cited, domain: matchDomain(q) };
  }

  // Answers are cached per browser. The daily model allowance is one pool
  // shared by every student, and a class asked the same handful of questions
  // will spend it re-deriving identical answers. A repeat now costs nothing
  // and returns instantly. Keyed by course too, since "what is resonance"
  // should not answer an EMT with organic chemistry.
  var ANSWER_CACHE_KEY = 'levlprep_ai_cache_v1';
  var ANSWER_CACHE_MAX = 60;
  var ANSWER_CACHE_TTL = 30 * 24 * 60 * 60 * 1000;

  function cacheKey(q){
    return courseKey() + '|' + q.toLowerCase().replace(/\s+/g, ' ').replace(/[^\w\s]/g, '').trim();
  }
  function readCache(q){
    try {
      var store = JSON.parse(localStorage.getItem(ANSWER_CACHE_KEY) || '{}');
      var hit = store[cacheKey(q)];
      if(hit && Date.now() - hit.t < ANSWER_CACHE_TTL) return hit.a;
    } catch(e){}
    return null;
  }
  function writeCache(q, answer){
    try {
      var store = JSON.parse(localStorage.getItem(ANSWER_CACHE_KEY) || '{}');
      store[cacheKey(q)] = { a: answer, t: Date.now() };
      var keys = Object.keys(store);
      if(keys.length > ANSWER_CACHE_MAX){
        // Drop the oldest rather than clearing, so a heavy user keeps their
        // recent answers instead of starting from nothing every so often.
        keys.sort(function(a, b){ return store[a].t - store[b].t; });
        keys.slice(0, keys.length - ANSWER_CACHE_MAX).forEach(function(k){ delete store[k]; });
      }
      localStorage.setItem(ANSWER_CACHE_KEY, JSON.stringify(store));
    } catch(e){}
  }

  // --------------------------------------------------------------- LLM layer
  // The endpoint gets the question and the passages we retrieved, and is asked
  // to answer from those passages only. Anything other than a clean response
  // (offline, quota exhausted, misconfigured) falls back to the local answer —
  // never an error state the reader has to interpret.
  function askEndpoint(endpoint, q, hits, history){
    var context = hits.slice(0, 6).map(function(h){
      return { page: h.chunk.page, heading: h.chunk.heading, text: h.chunk.text, href: h.chunk.file };
    });
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = setTimeout(function(){ ctrl && ctrl.abort(); }, 30000);

    return sessionHeader(endpoint).then(function(auth){
      if(auth === false) throw new Error('sign in to get AI answers');
      var headers = { 'Content-Type': 'application/json' };
      if(auth) headers.Authorization = auth;
      return fetch(endpoint, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ question: q, context: context, history: (history || []).slice(-4), course: courseKey() }),
        signal: ctrl ? ctrl.signal : undefined
      });
    }).then(function(r){
      if(!r.ok){
        // The endpoint explains itself in the body — rate limited, model
        // unavailable, origin refused. Losing that and reporting a bare status
        // code is what made this undiagnosable from the page.
        return r.json().catch(function(){ return null; }).then(function(body){
          var why = body && (body.detail || body.error);
          throw new Error(why ? String(why).slice(0, 140) : 'HTTP ' + r.status);
        });
      }
      return r.json();
    }).then(function(data){
      clearTimeout(timer);
      var answer = (data && (data.answer || data.text || data.response) || '').trim();
      if(!answer) throw new Error('empty');
      return answer;
    }).catch(function(err){ clearTimeout(timer); throw err; });
  }

  /* The site's own Worker answers signed-in students only (worker/src/index.js),
     so it gets the Supabase session token. Resolves to the header value, to
     false when the default endpoint is set but nobody is signed in (no request
     is made; the course's own material answers), or to null for an endpoint
     someone set by hand, which is never handed a session token. */
  function sessionHeader(endpoint){
    if(String(endpoint).replace(/\/+$/, '') !== DEFAULT_ENDPOINT) return Promise.resolve(null);
    var A = window.StudyHubAccount;
    if(!A || !A.user || !A.user() || !A.accessToken) return Promise.resolve(false);
    return A.accessToken().then(function(t){ return t ? 'Bearer ' + t : false; }, function(){ return false; });
  }

  // Model output is plain text; render the handful of shapes it actually uses
  // (paragraphs, bullets, **bold**) and escape everything else.
  function renderModelText(text){
    var blocks = esc(text).split(/\n{2,}/), html = '';
    blocks.forEach(function(block){
      var lines = block.split('\n').filter(function(l){ return l.trim(); });
      var bullets = lines.every(function(l){ return /^\s*[-*•]\s+/.test(l); });
      if(bullets && lines.length){
        html += '<ul>' + lines.map(function(l){ return '<li>' + inline(l.replace(/^\s*[-*•]\s+/,'')) + '</li>'; }).join('') + '</ul>';
      } else {
        html += '<p>' + inline(lines.join(' ')) + '</p>';
      }
    });
    return html;
    function inline(s){ return s.replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'<code>$1</code>'); }
  }

  // ------------------------------------------------------------------- view
  // The Assistant — the site's mascot, and the only way into the tutor.
  // One drawing, used at 58px in the corner and 26px in the panel header, so
  // the character stays the same object wherever it appears. The antenna light
  // pulses on idle and the eyes widen on hover; both stop under
  // prefers-reduced-motion.
  function mascotSvg(cls){
    return '<svg class="' + (cls || '') + '" viewBox="0 0 120 120" aria-hidden="true" focusable="false">'
      +   '<rect width="120" height="120" rx="26" fill="#16332E"/>'
      +   '<g class="lp-bob">'
      +     '<path d="M60 31 L60 19" stroke="#2C9C8B" stroke-width="4" stroke-linecap="round"/>'
      +     '<circle class="lp-blip" cx="60" cy="15" r="5.2" fill="#C9973A"/>'
      +     '<rect x="27" y="30" width="66" height="53" rx="17" fill="#2C9C8B"/>'
      +     '<rect x="35" y="42" width="50" height="27" rx="13.5" fill="#16332E"/>'
      +     '<circle class="lp-eye" cx="49" cy="55.5" r="4.6" fill="#3FBBA6"/>'
      +     '<circle class="lp-eye" cx="71" cy="55.5" r="4.6" fill="#3FBBA6"/>'
      +     '<rect x="45" y="86" width="30" height="8" rx="4" fill="#2C9C8B" opacity=".75"/>'
      +   '</g>'
      + '</svg>';
  }

  var CSS = [
    '.lp-launch{position:fixed;right:20px;bottom:20px;z-index:42;width:58px;height:58px;padding:0;',
      'border:none;background:transparent;cursor:pointer;line-height:0;',
      'filter:drop-shadow(0 4px 10px rgba(0,0,0,.26));transition:transform .16s ease;}',
    '.lp-launch svg{width:100%;height:100%;display:block;border-radius:18px;}',
    '.lp-launch:hover{transform:translateY(-2px) scale(1.04);}',
    '.lp-launch:active{transform:translateY(1px) scale(.98);}',
    '.lp-launch:hover .lp-eye{r:5.6;}',
    // A mascot with no label is a mystery button on first visit, so it says
    // what it is until someone has actually opened it once.
    '.lp-tip{position:fixed;right:86px;bottom:34px;z-index:42;background:var(--navy);color:#fff;',
      'font:800 12.5px var(--font-ui);padding:7px 12px;border-radius:10px;white-space:nowrap;',
      'pointer-events:none;opacity:0;transform:translateX(6px);transition:opacity .18s ease, transform .18s ease;}',
    '.lp-tip.show{opacity:1;transform:translateX(0);}',
    '.lp-bob{transform-box:fill-box;transform-origin:center;animation:lpbob 4.2s ease-in-out infinite;}',
    '@keyframes lpbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}}',
    '.lp-blip{animation:lppulse 2.4s ease-in-out infinite;}',
    '@keyframes lppulse{0%,100%{opacity:1}50%{opacity:.35}}',
    '.lp-avatar{width:26px;height:26px;flex:none;}',
    '.lp-avatar svg{width:100%;height:100%;border-radius:8px;display:block;}',
    '@media(prefers-reduced-motion:reduce){.lp-bob,.lp-blip{animation:none;}.lp-launch{transition:none;}}',
    // Phones: a smaller mascot parked just above the bottom tab bar (74px
    // tall), and tucked away while the reader scrolls down so it never sits on
    // the line being read; it comes back on any scroll up, or at the page end.
    // body.lp-has-fab gives the page enough bottom padding (theme.css) that
    // the last lines can always be scrolled clear of it.
    '.lp-launch{transition:transform .16s ease, opacity .2s ease;}',
    '@media(max-width:640px){.lp-launch{right:12px;bottom:calc(84px + env(safe-area-inset-bottom));width:42px;height:42px;}',
      '.lp-launch svg{border-radius:13px;}.lp-tip{display:none;}',
      'html.lp-tucked .lp-launch{opacity:0;transform:translateY(16px);pointer-events:none;}}',
    '.lp-panel{position:fixed;right:20px;bottom:20px;z-index:901;width:min(408px,calc(100vw - 32px));',
      'height:min(620px,calc(100vh - 40px));display:flex;flex-direction:column;background:var(--paper);',
      'border:var(--bw) solid var(--line);border-radius:20px;box-shadow:0 14px 40px rgba(0,0,0,.22);overflow:hidden;}',
    '@media(max-width:520px){.lp-panel{right:0;bottom:0;width:100vw;height:100dvh;border-radius:0;}}',
    '.lp-inline .lp-panel{position:static;width:100%;height:min(640px,70vh);box-shadow:var(--lift-sm);right:auto;bottom:auto;}',
    '.lp-head{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:var(--bw) solid var(--line);background:var(--white);}',
    '.lp-head b{font:900 15px var(--font-ui);color:var(--ink);flex:1;}',
    '.lp-head .lp-sub{display:block;font:700 11px var(--font-mono);color:var(--muted);letter-spacing:.02em;}',
    '.lp-icon{border:none;background:transparent;cursor:pointer;color:var(--muted);padding:5px;border-radius:8px;font:900 15px var(--font-ui);line-height:1;}',
    '.lp-icon:hover{background:var(--tint-accent);color:var(--accent);}',
    '.lp-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:14px;background:var(--paper);}',
    '.lp-msg{max-width:100%;font-size:14px;font-weight:600;line-height:1.55;color:var(--ink);}',
    '.lp-msg p{margin:0 0 9px;} .lp-msg p:last-child{margin-bottom:0;}',
    '.lp-msg ul{margin:0 0 9px;padding-left:20px;} .lp-msg li{margin-bottom:4px;}',
    '.lp-msg a{color:var(--accent);font-weight:800;}',
    '.lp-msg.user{align-self:flex-end;background:var(--accent);color:var(--on-accent);padding:10px 14px;border-radius:16px 16px 4px 16px;font-weight:700;max-width:85%;}',
    '.lp-msg.bot{background:var(--white);border:var(--bw) solid var(--line);border-radius:16px 16px 16px 4px;padding:13px 15px;}',
    '.lp-quote{margin:0 0 10px;padding:11px 13px;background:var(--tint-accent);border-left:3px solid var(--accent);border-radius:0 10px 10px 0;}',
    '.lp-quote b{display:block;font-size:12.5px;font-weight:900;color:var(--accent);margin-bottom:5px;}',
    '.lp-quote span{display:block;font-size:13.5px;font-weight:600;}',
    '.lp-quote mark{background:#FDE9A0;color:inherit;border-radius:2px;}',
    ':root[data-theme="dark"] .lp-quote mark{background:#6b5a1f;}',
    '.lp-more{font:900 11px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:10px 0 5px!important;}',
    '.lp-more-list{list-style:none;padding:0!important;margin:0!important;}',
    '.lp-more-list li{font-size:13px;margin-bottom:4px;}',
    '.lp-more-list span{color:var(--muted);font-weight:700;font-size:12px;}',
    '.lp-src{display:flex;flex-wrap:wrap;gap:6px;margin-top:11px;padding-top:10px;border-top:1px dashed var(--line);}',
    '.lp-src a{font:800 11.5px var(--font-ui);text-decoration:none;color:var(--accent);background:var(--tint-accent);',
      'border-radius:999px;padding:5px 11px;}',
    '.lp-src a:hover{background:var(--accent);color:var(--on-accent);}',
    '.lp-note{font:700 11px var(--font-mono);color:var(--muted);margin-top:9px;line-height:1.45;}',
    '.lp-chips{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px;}',
    '.lp-chip{border:var(--bw) solid var(--line);background:var(--white);border-radius:999px;padding:7px 12px;',
      'font:800 12.5px var(--font-ui);color:var(--ink);cursor:pointer;text-align:left;}',
    '.lp-chip:hover{border-color:var(--accent);color:var(--accent);}',
    '.lp-form{display:flex;gap:8px;padding:12px;border-top:var(--bw) solid var(--line);background:var(--white);}',
    '.lp-form input{flex:1;min-width:0;padding:11px 13px;border:var(--bw) solid var(--line);border-radius:12px;',
      'font:700 14px var(--font-ui);background:var(--paper);color:var(--ink);}',
    '.lp-form input:focus{outline:2px solid var(--accent);outline-offset:1px;}',
    '.lp-form button{border:none;background:var(--accent);color:var(--on-accent);border-radius:12px;padding:0 16px;',
      'font:900 14px var(--font-ui);cursor:pointer;box-shadow:var(--btn-shadow-accent);}',
    '.lp-form button:disabled{opacity:.5;cursor:default;}',
    '.lp-dots span{display:inline-block;width:6px;height:6px;margin-right:4px;border-radius:50%;background:var(--muted);animation:lpb 1s infinite;}',
    '.lp-dots span:nth-child(2){animation-delay:.15s}.lp-dots span:nth-child(3){animation-delay:.3s}',
    '@keyframes lpb{0%,60%,100%{opacity:.25}30%{opacity:1}}',
    '.lp-settings{padding:16px;border-top:var(--bw) solid var(--line);background:var(--white);}',
    '.lp-settings label{display:block;font:900 11px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-bottom:6px;}',
    '.lp-settings input{width:100%;padding:10px 12px;border:var(--bw) solid var(--line);border-radius:10px;',
      'font:700 13px var(--font-mono);background:var(--paper);color:var(--ink);margin-bottom:9px;}',
    '.lp-settings p{font:700 11.5px var(--font-mono);color:var(--muted);line-height:1.5;margin:0 0 10px;}',
    '.lp-settings .row{display:flex;gap:8px;}',
    '.lp-settings button{flex:1;border:var(--bw) solid var(--line);background:var(--white);color:var(--ink);',
      'border-radius:10px;padding:9px;font:900 12.5px var(--font-ui);cursor:pointer;}',
    '.lp-settings button.primary{background:var(--accent);color:var(--on-accent);border-color:var(--accent);}'
  ].join('');

  // STARTERS and GREETING: one entry per course in assets/courses.js
  // (scripts/check-courses.mjs).
  var STARTERS = {
    nremt: [
      'What’s the difference between a hemothorax and a pneumothorax?',
      'Explain shock like I’m five',
      'Walk me through OPQRST',
      'When is a tourniquet indicated?'
    ],
    ochem: [
      'What makes a good leaving group?',
      'Explain E1 vs E2 simply',
      'Why is benzene aromatic?',
      'Give me an analogy for resonance'
    ],
    anp: [
      'Walk me through the cardiac cycle',
      'Why does osmosis move water?',
      'Explain negative feedback with an example',
      'What sets the resting membrane potential?'
    ],
    apbio: [
      'Why does water have a high specific heat?',
      'How does a competitive inhibitor change enzyme activity?',
      'Walk me through how a chi-square test works',
      'Explain water potential simply'
    ],
    apchem: [
      'Why does a larger atom have a lower ionization energy?',
      'How do I know which way an equilibrium shifts?',
      'When is pH equal to pKa on a titration curve?',
      'Explain entropy without saying disorder'
    ],
    apphys: [
      'Which forces go on a free-body diagram?',
      'When is momentum conserved but kinetic energy not?',
      'What does the slope of a velocity-time graph mean?',
      'If the length doubles, what happens to a pendulum\'s period?'
    ],
    apcalc: [
      'When do I need the chain rule?',
      'How do I justify a relative maximum?',
      'What is the difference between a definite and an indefinite integral?',
      'Which hypotheses does the Mean Value Theorem need?'
    ],
    apcalcbc: [
      'How do I find an interval of convergence?',
      'When do I use the ratio test instead of a comparison test?',
      'How do I find the area inside a polar curve?',
      'What is the difference between the alternating series and Lagrange error bounds?'
    ],
    apstat: [
      'What does 95% confident actually mean?',
      'How do I write a conclusion for a significance test?',
      'When do I use a t procedure instead of a z procedure?',
      'What is the difference between a Type I and a Type II error?'
    ],
    apenv: [
      'How do I set up a percent change calculation?',
      'What is the difference between the greenhouse effect and ozone depletion?',
      'How do I write a testable hypothesis?',
      'What is the difference between bioaccumulation and biomagnification?'
    ],
    appsych: [
      'What is the difference between an experiment and a correlational study?',
      'How do I write an operational definition?',
      'What is the difference between negative reinforcement and punishment?',
      'How do I cite a source on the evidence-based question?'
    ],
    apprecalc: [
      'How do I find a hole versus a vertical asymptote?',
      'How do I write end behavior in limit notation?',
      'What does concave up say about the average rates of change?',
      'How do I find the period and phase shift of a sinusoid?'
    ],
    apmacro: [
      'Which curve shifts when input costs rise?',
      'How does the Fed change interest rates with ample reserves?',
      'How do I use the multiplier to close a recessionary gap?',
      'Which way do I label the axes of a foreign exchange graph?'
    ],
    apmicro: [
      'Why does MC cross ATC at its minimum?',
      'Where does a monopolist read its price?',
      'How do I show a dominant strategy with both comparisons?',
      'Which area is the deadweight loss of a tax?'
    ],
    aphug: [
      'What is the difference between scale of analysis and map scale?',
      'How do I tell physiological density from arithmetic density?',
      'What does an expansive population pyramid show?',
      'What is the difference between relocation and expansion diffusion?'
    ],
    genetics: [
      'How do I find the chance of one genotype in a dihybrid cross?',
      'When do I multiply probabilities and when do I add them?',
      'What does a test cross tell me?',
      'How do I read a chi-square result against the critical value?'
    ],
    evolution: [
      'How do I read a phylogenetic tree?',
      'How do I test for Hardy-Weinberg?',
      'What is the difference between drift and selection?',
      'What does dN/dS tell me?'
    ],
    collegephysics: [
      'How do I choose which way is positive?',
      'How do I draw a free body diagram?',
      'How do I solve a circuit with two loops?',
      'Is this image real or virtual?'
    ],
    generalchemistry: [
      'How do I find the limiting reactant?',
      'How do I draw a Lewis structure?',
      'When can I drop x in an ICE table?',
      'What does the sign of delta G tell me?'
    ],
    cellbiology: [
      'How does a protein get to the right part of the cell?',
      'How do I read a Western blot?',
      'What do cyclins and CDKs do?',
      'How do I order a signaling pathway from mutants?'
    ],
    microbiology: [
      'How do gram-positive and gram-negative walls differ?',
      'How do I calculate generation time?',
      'What is the difference between selective and differential media?',
      'How do bacteria become resistant to antibiotics?'
    ],
    biochemistry: [
      'How do I use the Henderson-Hasselbalch equation?',
      'What does Km tell me about an enzyme?',
      'How do I tell competitive from mixed inhibition?',
      'Why is the actual free energy different from the standard one?'
    ]
  };

  var GREETING = {
    nremt: 'Ask me anything from this course — the notes, glossary, mnemonics, flow diagrams and skill sheets are all indexed. I can define a term, explain it a different way, or point you at the page it came from.',
    ochem: 'Ask me anything from this course — the textbook section for all 123 topics is indexed. I can define a term, explain a mechanism another way, or point you at the section it came from.',
    anp: 'Ask me anything from this course — every Anatomy & Physiology notes page is indexed. I can define a term, explain a mechanism step by step, or point you at the page it came from.',
    apbio: 'Ask me anything from this course — every published Biology notes page and the glossary are indexed. I can define a term, explain a process step by step, or point you at the page it came from.',
    apchem: 'Ask me anything from this course — every published Chemistry notes page and the glossary are indexed. I can define a term, explain a calculation step by step, or point you at the page it came from.',
    apphys: 'Ask me anything from this course — every published Physics notes page and the glossary are indexed. I can define a term, explain a calculation step by step, or point you at the page it came from.',
    apcalc: 'Ask me anything from this course — every published Calculus notes page and the glossary are indexed. I can define a term, explain a derivative or an integral step by step, or point you at the page it came from.',
    apcalcbc: 'Ask me anything from this course: every published Calculus BC notes page and the glossary are indexed. I can define a term, explain a series test or an integral step by step, or point you at the page it came from.',
    apstat: 'Ask me anything from this course: every published Statistics notes page and the glossary are indexed. I can define a term, explain a calculation or a conclusion step by step, or point you at the page it came from.',
    apenv: 'Ask me anything from this course: every published Environmental Science notes page and the glossary are indexed. I can define a term, explain a calculation or a cause-and-effect chain step by step, or point you at the page it came from.',
    appsych: 'Ask me anything from this course: every published Psychology notes page and the glossary are indexed. I can define a term, apply a concept to a situation, or point you at the page it came from.',
    apmacro: 'Ask me anything from this course: every published Macroeconomics notes page and the glossary are indexed. I can define a term, walk a policy through its causal chain, or point you at the page it came from.',
    apmicro: 'Ask me anything from this course: every published Microeconomics notes page and the glossary are indexed. I can define a term, walk a graph through its shift or its areas, or point you at the page it came from.',
    aphug: 'Ask me anything from this course: every published Human Geography notes page and the glossary are indexed. I can define a term, apply a model to a real place, or point you at the page it came from.',
    genetics: 'Ask me anything from this course: every published Genetics notes page and the glossary are indexed. I can define a term, work a cross or a probability step by step, or point you at the page it came from.',
    evolution: 'Ask me anything from this course: every published Evolution notes page and the glossary are indexed. I can define a term, read a tree or work a population problem step by step, or point you at the page it came from.',
    collegephysics: 'Ask me anything from this course: every published College Physics notes page and the glossary are indexed. I can define a term, set up a problem or explain an idea step by step, or point you at the page it came from.',
    generalchemistry: 'Ask me anything from this course: every published General Chemistry notes page and the glossary are indexed. I can define a term, work a calculation or explain an idea step by step, or point you at the page it came from.',
    cellbiology: 'Ask me anything from this course: every published Cell and Molecular Biology notes page and the glossary are indexed. I can define a term, explain a process or an experiment step by step, or point you at the page it came from.',
    microbiology: 'Ask me anything from this course: every published Microbiology notes page and the glossary are indexed. I can define a term, explain a process or work a count step by step, or point you at the page it came from.',
    biochemistry: 'Ask me anything from this course: every published Biochemistry notes page and the glossary are indexed. I can define a term, explain a pathway or a calculation step by step, or point you at the page it came from.',
    apprecalc: 'Ask me anything from this course: every published Precalculus notes page and the glossary are indexed. I can define a term, work through a function step by step, or point you at the page it came from.'
  };

  function Tutor(mount, opts){
    opts = opts || {};
    var self = this;
    this.history = [];
    this.busy = false;

    var root = document.createElement('div');
    root.className = 'lp-panel';
    // A floating panel is a non-modal dialog: named, Esc closes it and focus
    // goes back to the button that opened it. Answers land in a polite live
    // log so a screen reader hears them (audit 2026-10, fix-first 12).
    root.setAttribute('role', opts.inline ? 'region' : 'dialog');
    root.setAttribute('aria-labelledby', 'lpTitle');
    root.innerHTML =
      '<div class="lp-head">'
      +  '<span class="lp-avatar">' + mascotSvg() + '</span>'
      +  '<b id="lpTitle">Ask LevlPrep<span class="lp-sub" data-role="mode"></span></b>'
      +  '<button class="lp-icon" data-act="settings" title="Settings" aria-label="Tutor settings">⚙</button>'
      +  (opts.inline ? '' : '<button class="lp-icon" data-act="close" title="Close" aria-label="Close">✕</button>')
      + '</div>'
      + '<div class="lp-log" data-role="log" role="log" aria-live="polite" aria-label="Conversation"></div>'
      + '<div class="lp-settings" data-role="settings" hidden></div>'
      + '<form class="lp-form" data-role="form">'
      +  '<input type="text" placeholder="Ask me anything…" aria-label="Your question" autocomplete="off">'
      +  '<button type="submit">Ask</button>'
      + '</form>';
    mount.appendChild(root);

    this.root = root;
    this.log = root.querySelector('[data-role=log]');
    this.form = root.querySelector('[data-role=form]');
    this.input = root.querySelector('input');
    this.modeEl = root.querySelector('[data-role=mode]');
    this.settingsEl = root.querySelector('[data-role=settings]');

    this.form.addEventListener('submit', function(e){
      e.preventDefault();
      var q = self.input.value.trim();
      if(q && !self.busy){ self.input.value = ''; self.ask(q); }
    });
    root.querySelector('[data-act=settings]').addEventListener('click', function(){ self.toggleSettings(); });
    var closeBtn = root.querySelector('[data-act=close]');
    if(closeBtn) closeBtn.addEventListener('click', function(){ opts.onClose && opts.onClose(); });

    this.refreshMode();
    this.greet();
    ensureIndex();
  }

  Tutor.prototype.refreshMode = function(){
    var ep = readEndpoint();
    var A = window.StudyHubAccount;
    var ai = ep && (String(ep).replace(/\/+$/, '') !== DEFAULT_ENDPOINT || (A && A.user && A.user()));
    this.modeEl.textContent = ai ? 'AI answers · grounded in your course'
      : ep ? 'Answers from this course’s material · sign in for AI answers'
      : 'Answers from this course’s material';
  };

  Tutor.prototype.scroll = function(){ this.log.scrollTop = this.log.scrollHeight; };

  Tutor.prototype.bubble = function(cls, html){
    var el = document.createElement('div');
    el.className = 'lp-msg ' + cls;
    el.innerHTML = html;
    this.log.appendChild(el);
    this.scroll();
    return el;
  };

  Tutor.prototype.greet = function(){
    var self = this;
    var course = courseKey();
    var el = this.bubble('bot',
      '<p>' + GREETING[course] + '</p>'
      + '<div class="lp-chips">' + (STARTERS[course] || STARTERS.nremt).map(function(s){
          return '<button class="lp-chip" type="button">' + esc(s) + '</button>';
        }).join('') + '</div>');
    el.querySelectorAll('.lp-chip').forEach(function(btn){
      btn.addEventListener('click', function(){ if(!self.busy) self.ask(btn.textContent); });
    });
  };

  // Short follow-ups ("what about kids?", "why?") carry no searchable terms of
  // their own — fold in the previous question so retrieval still has something
  // to work with.
  // Phrases that say HOW to answer, not WHAT about. They have to come out
  // before retrieval: "explain shock like I'm five" put the word "five" in the
  // query, "five" is rarer in the notes than "shock", and the rarest-word rule
  // duly decided the question was about the Five Rights of medication
  // administration. The model still receives the question verbatim, so it
  // still knows to keep the answer simple.
  var STYLE_PHRASES = [
    /\blike i\s*'?m\s+(five|5|ten|10|a\s+child|a\s+kid|new|dumb|stupid)\b/gi,
    /\bexplain\s+(it\s+)?like\s+i\s*'?m\s+\d+\b/gi,
    /\beli\s*5\b/gi,
    /\bin\s+(simple|plain|basic)\s+(terms|english|words|language)\b/gi,
    /\bfor\s+dummies\b/gi,
    /\blike\s+a\s+(child|kid|beginner|five\s*year\s*old|5\s*year\s*old)\b/gi,
    /\bin\s+your\s+own\s+words\b/gi,
    /\bdumb(ed)?\s+down\b/gi
  ];
  function stripStyle(q){
    // Normalize curly punctuation first. The suggested question on the
    // greeting chip is "Explain shock like I’m five" with a typographic
    // apostrophe, and a pattern written with a straight one silently missed
    // it — so the phrase this exists to strip was the one case it skipped,
    // and the model was handed passages about the Five Rights.
    var out = q.replace(/[\u2018\u2019\u02BC]/g, "'").replace(/[\u201C\u201D]/g, '"');
    STYLE_PHRASES.forEach(function(re){ out = out.replace(re, ' '); });
    out = out.replace(/\s+/g, ' ').trim();
    // If stripping left nothing to search for, the phrasing was the question.
    return out || q;
  }

  // Which turns are follow-ups that need the previous question folded in.
  // Length alone can't tell: "explain resonance" and "E1 vs E2" are short but
  // complete, and gluing the last question onto them answered the wrong topic
  // entirely. What actually marks a follow-up is having nothing of its own to
  // search for — either no content words at all ("why?"), or a connective
  // opener plus a single word ("what about kids?").
  var FOLLOWUP_CUE = /^(what about|how about|and|but|so|then|why|what if|ok(ay)? but)\b/i;

  Tutor.prototype.expand = function(q){
    var last = this.history.length ? this.history[this.history.length - 1].q : '';
    if(!last) return q;
    var content = tokenize(q).filter(function(w){ return !STOP.has(w); });
    var isFollowUp = content.length === 0 || (FOLLOWUP_CUE.test(q.trim()) && content.length <= 1);
    return isFollowUp ? last + ' ' + q : q;
  };

  Tutor.prototype.ask = function(q){
    var self = this;
    this.busy = true;
    this.form.querySelector('button').disabled = true;
    this.bubble('user', esc(q));
    var thinking = this.bubble('bot', '<span class="lp-dots"><span></span><span></span><span></span></span>');

    var ESCALATE = 4.0;
    ensureIndex().then(function(){
      var query = stripStyle(self.expand(q));
      var hits = search(query, 6);
      // A weak best hit means the reference pages don't really cover this.
      // Before giving up, look through the question bank's explanations.
      if((!hits.length || hits[0].score < ESCALATE) && BANKS[courseKey()] && !bankPromise){
        thinking.innerHTML = '<span class="lp-dots"><span></span><span></span><span></span></span>'
          + '<span class="lp-note" style="margin-left:8px">checking the question bank…</span>';
        return ensureBank().then(function(){ return search(query, 6); });
      }
      return bankPromise ? ensureBank().then(function(){ return search(query, 6); }) : hits;
    }).then(function(hits){
      var endpoint = readEndpoint();
      var local = answerLocally(q, hits);

      function finish(html, sources, domain, note){
        thinking.innerHTML = html + self.sourcesHtml(sources, q, domain) + (note ? '<p class="lp-note">' + note + '</p>' : '');
        self.scroll();
        self.history.push({ q: q, a: html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0, 600) });
        self.busy = false;
        self.form.querySelector('button').disabled = false;
        self.input.focus();
      }

      // The model is asked even when retrieval came back empty. That is
      // precisely the case the reader cares about — "explain this another
      // way", "how does this relate to X" — and refusing there would put back
      // the limit this whole layer exists to remove. The empty-handed case is
      // labelled differently so nobody mistakes a general answer for course
      // material.
      if(endpoint){
        var cached = readCache(q);
        if(cached){
          finish(renderModelText(cached), local.sources, local.domain,
            'Written by an AI from this course’s material — check anything clinical against your protocols.');
          return;
        }
        askEndpoint(endpoint, q, hits, self.history).then(function(answer){
          writeCache(q, answer);
          finish(renderModelText(answer), local.sources, local.domain, hits.length
            ? 'Written by an AI from this course’s material — check anything clinical against your protocols.'
            : 'Not covered in this course’s material, so this is the AI answering generally — treat it as a starting point, not a source.');
        }).catch(function(err){
          var why = (err && err.message) ? err.message : 'no response';
          // A blocked request never reaches the endpoint, and "Failed to fetch"
          // means nothing to a reader — name the two causes that produce it.
          if(/failed to fetch|networkerror|load failed/i.test(why)){
            why = 'could not be reached — offline, or the connection was blocked';
          }
          finish(local.html, local.sources, local.domain,
            'The AI didn’t answer (' + esc(why) + '), so this is the course’s own material instead.');
        });
      } else {
        finish(local.html, local.sources, local.domain, null);
      }
    });
  };

  Tutor.prototype.sourcesHtml = function(sources, q, domain){
    var chips = (sources || []).slice(0, 4).map(function(c){
      return '<a href="' + esc(sourceHref(c, q)) + '">' + esc(c.page) + ' › ' + esc(c.heading.slice(0, 34)) + '</a>';
    });
    if(domain){
      chips.push('<a href="/nremt/practice.html?domain=' + encodeURIComponent(domain) + '">Practice ' + esc(domain) + '</a>');
    }
    return chips.length ? '<div class="lp-src">' + chips.join('') + '</div>' : '';
  };

  Tutor.prototype.toggleSettings = function(){
    var self = this, box = this.settingsEl;
    if(!box.hidden){ box.hidden = true; return; }
    box.innerHTML =
      '<label for="lpEndpoint">AI endpoint (optional)</label>'
      + '<input id="lpEndpoint" type="url" placeholder="https://your-worker.workers.dev" value="' + esc(readEndpoint()) + '">'
      + '<p>Leave this empty and answers come straight from your course’s pages — nothing is sent anywhere, and it works offline. '
      + 'With an endpoint set, your question and the matching passages are sent there so a model can write the answer. '
      + 'See <code>worker/</code> in the repo for a free one you can deploy.</p>'
      + '<div class="row"><button type="button" data-act="save" class="primary">Save</button>'
      + '<button type="button" data-act="clear">Turn off</button></div>';
    box.hidden = false;
    box.querySelector('[data-act=save]').addEventListener('click', function(){
      writeEndpoint(box.querySelector('#lpEndpoint').value.trim());
      self.refreshMode(); box.hidden = true;
    });
    box.querySelector('[data-act=clear]').addEventListener('click', function(){
      writeEndpoint(''); self.refreshMode(); box.hidden = true;
    });
  };

  // ------------------------------------------------------------------ launch
  function injectCss(){
    if(document.getElementById('lp-tutor-css')) return;
    var s = document.createElement('style');
    s.id = 'lp-tutor-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function initFloating(){
    injectCss();
    /* Normally assets/tutor-launcher.js has already drawn the button, tip and
       scroll tucking, and loaded this file on the first reach for it (site
       audit 2026-10: the assistant is no longer downloaded on every page).
       A page that loads tutor.js directly still gets its own. */
    var btn = document.querySelector('.lp-launch');
    var tip = document.querySelector('.lp-tip');
    if(!btn){
      btn = document.createElement('button');
      btn.className = 'lp-launch';
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Ask the study assistant');
      btn.innerHTML = mascotSvg();
      document.body.appendChild(btn);
      document.body.classList.add('lp-has-fab');
      tuckOnScroll();
      tip = document.createElement('div');
      tip.className = 'lp-tip';
      tip.textContent = 'Ask me anything';
      document.body.appendChild(tip);
    }
    btn.removeAttribute('aria-busy');

    var met = false;
    try { met = localStorage.getItem(MET_KEY) === '1'; } catch(e){}
    if(!met && !tip.classList.contains('show')) setTimeout(function(){ tip.classList.add('show'); }, 1200);
    btn.addEventListener('mouseenter', function(){
      tip.classList.add('show');
      // Reaching for the button is the earliest honest signal that someone is
      // about to ask something, so start reading the course's pages now
      // instead of after they have typed and hit send.
      ensureIndex();
    });
    btn.addEventListener('mouseleave', function(){ if(met) tip.classList.remove('show'); });

    var host = null, tutor = null;
    // z-index 42: above the phone tab bar (40), below the More sheet's scrim
    // (44) and sheet (45), so an open sheet is never covered by a FAB.
    function close(){
      if(!host || host.style.display === 'none') return;
      var inside = host.contains(document.activeElement);
      host.style.display = 'none';
      btn.style.display = '';
      if(inside || document.activeElement === document.body) btn.focus();
    }
    function meet(){
      met = true;
      tip.classList.remove('show');
      try { localStorage.setItem(MET_KEY, '1'); } catch(e){}
    }
    btn.addEventListener('click', function(){
      if(!host){
        host = document.createElement('div');
        document.body.appendChild(host);
        tutor = new Tutor(host, { onClose: close });
      } else {
        host.style.display = '';
      }
      btn.style.display = 'none';
      meet();
      setTimeout(function(){ tutor.input.focus(); }, 50);
    });
    // Pressed before this file had arrived: open now, and start reading the
    // course so the first answer is not waiting on it.
    ensureIndex();
    if(window.__levlTutorOpenOnLoad){ window.__levlTutorOpenOnLoad = false; btn.click(); }
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape' && host && host.style.display !== 'none') close();
    });
  }

  /* Sets html.lp-tucked while the page is scrolling down, so the phone-width
     CSS above can move the floating buttons off the text being read (ochem's
     periodic-table button follows the same class). Scrolling up, stopping near
     the end of the page, or a page too short to scroll brings them back. */
  function tuckOnScroll(){
    var root = document.documentElement, lastY = window.scrollY || 0, ticking = false;
    function update(){
      ticking = false;
      var y = window.scrollY || 0;
      var atEnd = y + window.innerHeight >= root.scrollHeight - 40;
      if(atEnd || y < 80 || y < lastY - 4) root.classList.remove('lp-tucked');
      else if(y > lastY + 4) root.classList.add('lp-tucked');
      if(Math.abs(y - lastY) > 4) lastY = y;
    }
    window.addEventListener('scroll', function(){
      if(!ticking){ ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
  }

  function initInline(){
    injectCss();
    var mount = document.getElementById(window.LEVLPREP_TUTOR_INLINE);
    if(mount){
      mount.classList.add('lp-inline');
      new Tutor(mount, { inline: true });
    }
  }

  function boot(){
    if(window.LEVLPREP_TUTOR_INLINE) initInline();
    else initFloating();
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.LevlPrepTutor = { search: search, ensureIndex: ensureIndex };
})();
