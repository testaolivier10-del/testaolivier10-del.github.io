/* Course cover art (site redesign 2026-10, docs/site-redesign.md): each course's
   own drawing in assets/covers/<key>.svg with its two-tone title and handwritten
   line written over it in HTML, so the headline uses the site's display face.
   Used by the homepage cards (scripts/build-pricing.mjs) and the banner at the
   top of every course home (the course builders, nremt/ and ochem/ by hand). */
export const COVERS = {
  nremt: { t1: 'NREMT', t2: 'EMT Prep', hand: '911 call to hospital' },
  ochem: { t1: 'Organic', t2: 'Chemistry', hand: 'push the arrows yourself' },
  anp: { t1: 'Anatomy &amp;', t2: 'Physiology', hand: 'how your body is built' },
  apbio: { t1: 'AP®', t2: 'Biology', hand: 'every unit, data questions' },
  apchem: { t1: 'AP®', t2: 'Chemistry', hand: 'units and sig figs, checked' },
  apphys: { t1: 'AP®', t2: 'Physics 1', hand: 'force by force' },
  apcalc: { t1: 'AP®', t2: 'Calculus AB', hand: 'typed like real math' },
  apcalcbc: { t1: 'AP®', t2: 'Calculus BC', hand: 'every AB topic, then series' },
  apstat: { t1: 'AP®', t2: 'Statistics', hand: 'conclusions in context' },
  apenv: { t1: 'AP® Environmental', t2: 'Science', hand: 'every calculation, with units' },
  appsych: { t1: 'AP®', t2: 'Psychology', hand: 'every concept, applied' },
  apprecalc: { t1: 'AP®', t2: 'Precalculus', hand: 'see every function move' },
  apmacro: { t1: 'AP®', t2: 'Macroeconomics', hand: 'every graph, every shift' },
  apmicro: { t1: 'AP®', t2: 'Microeconomics', hand: 'every curve, every area' },
  aphug: { t1: 'AP® Human', t2: 'Geography', hand: 'every model, every scale' },
  genetics: { t1: 'College', t2: 'Genetics', hand: 'work every cross yourself' },
  nutrition: { t1: 'College', t2: 'Nutrition', hand: 'what does it do in the body?' },
  developmentalpsychology: { t1: 'College', t2: 'Developmental Psychology', hand: 'from first breath to last' },
  sociology: { t1: 'College', t2: 'Sociology', hand: 'zoom out and look again' },
  intropsychology: { t1: 'College', t2: 'Introductory Psychology', hand: 'why did they do that?' },
  collegecalculus: { t1: 'College', t2: 'Calculus', hand: 'one small step at a time' },
  generalbiology: { t1: 'College', t2: 'General Biology', hand: 'from atoms to ecosystems' },
  immunology: { t1: 'College', t2: 'Immunology', hand: 'know who does what' },
  biostatistics: { t1: 'College', t2: 'Biostatistics', hand: 'what does the data say?' },
  humanphysiology: { t1: 'College', t2: 'Human Physiology', hand: 'follow the feedback loop' },
  ecology: { t1: 'College', t2: 'Ecology', hand: 'everything is connected' },
  evolution: { t1: 'College', t2: 'Evolution', hand: 'follow the branches back' },
  collegephysics: { t1: 'College', t2: 'Physics', hand: 'draw it, then solve it' },
  generalchemistry: { t1: 'College', t2: 'General Chemistry', hand: 'every step, every unit' },
  cellbiology: { t1: 'College', t2: 'Cell and Molecular Biology', hand: 'every experiment tells a story' },
  microbiology: { t1: 'College', t2: 'Microbiology', hand: 'meet the unseen majority' },
  biochemistry: { t1: 'College', t2: 'Biochemistry', hand: 'follow every electron' },
};

/* The banner over a course home's hero. Decorative: the course is named by the
   eyebrow and the headline right under it, so screen readers skip it. `up` is
   the path back to the site root ('../' from a course home). */
export function courseBanner(key, up = '../') {
  const c = COVERS[key];
  if (!c) throw new Error(`covers: no cover for "${key}"`);
  return `<div class="course-banner" data-cover="${key}" aria-hidden="true"><img src="${up}assets/covers/${key}.svg" alt="" width="640" height="320" decoding="async"><span class="cv-t"><b>${c.t1}<span>${c.t2}</span></b><em>${c.hand}</em></span></div>`;
}
