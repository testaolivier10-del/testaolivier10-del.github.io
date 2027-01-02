/* Pages that show a visitor's own state (progress, account, a review queue,
   search results) rather than content. They have nothing for a search engine
   to index, and an empty dashboard is a poor landing page.

   Site audit 2026-10 (SEO, sitemap row): dashboards, account and search pages
   were listed in sitemap.xml and indexable, and nremt/dashboard.html was
   noindex yet listed. Each of these carries NOINDEX in its <head>, and
   build-sitemap.mjs leaves out every page that is noindex. Site rule
   sitemap-noindex holds both. Paths are repo-relative. */
export const APP_STATE_PAGES = [
  'account.html',
  'settings.html',
  'search.html',
  'nremt/dashboard.html',
  'nremt/review.html',
  'nremt/search.html',
  'ochem/dashboard.html',
  'ochem/review.html',
  'ochem/search.html',
  'anatomy-physiology/dashboard.html',
  'anatomy-physiology/review.html',
  'anatomy-physiology/search.html',
  'bio/dashboard.html',
  'bio/review.html',
  'bio/search.html',
  'chem/dashboard.html',
  'chem/review.html',
  'chem/search.html',
  'physics/dashboard.html',
  'physics/review.html',
  'physics/search.html',
  'calculus/dashboard.html',
  'calculus/review.html',
  'calculus/search.html',
  'calculus-bc/dashboard.html',
  'calculus-bc/review.html',
  'calculus-bc/search.html',
  'statistics/dashboard.html',
  'statistics/review.html',
  'statistics/search.html',
  'environmental-science/dashboard.html',
  'environmental-science/review.html',
  'environmental-science/search.html',
  'precalculus/dashboard.html',
  'precalculus/review.html',
  'precalculus/search.html',
  'macroeconomics/dashboard.html',
  'macroeconomics/review.html',
  'macroeconomics/search.html',
  'microeconomics/dashboard.html',
  'microeconomics/review.html',
  'microeconomics/search.html',
  'human-geography/dashboard.html',
  'human-geography/review.html',
  'human-geography/search.html',
  'genetics/dashboard.html',
  'nutrition/dashboard.html',
  'developmentalpsychology/dashboard.html',
  'sociology/dashboard.html',
  'intropsychology/dashboard.html',
  'collegecalculus/dashboard.html',
  'generalbiology/dashboard.html',
  'immunology/dashboard.html',
  'biostatistics/dashboard.html',
  'humanphysiology/dashboard.html',
  'ecology/dashboard.html',
  'evolution/dashboard.html',
  'collegephysics/dashboard.html',
  'generalchemistry/dashboard.html',
  'cellbiology/dashboard.html',
  'microbiology/dashboard.html',
  'biochemistry/dashboard.html',
  'genetics/review.html',
  'nutrition/review.html',
  'developmentalpsychology/review.html',
  'sociology/review.html',
  'intropsychology/review.html',
  'collegecalculus/review.html',
  'generalbiology/review.html',
  'immunology/review.html',
  'biostatistics/review.html',
  'humanphysiology/review.html',
  'ecology/review.html',
  'evolution/review.html',
  'collegephysics/review.html',
  'generalchemistry/review.html',
  'cellbiology/review.html',
  'microbiology/review.html',
  'biochemistry/review.html',
  'genetics/search.html',
  'nutrition/search.html',
  'developmentalpsychology/search.html',
  'sociology/search.html',
  'intropsychology/search.html',
  'collegecalculus/search.html',
  'generalbiology/search.html',
  'immunology/search.html',
  'biostatistics/search.html',
  'humanphysiology/search.html',
  'ecology/search.html',
  'evolution/search.html',
  'collegephysics/search.html',
  'generalchemistry/search.html',
  'cellbiology/search.html',
  'microbiology/search.html',
  'biochemistry/search.html',
  // The guided study path (docs/guided-path.md): one per course, the student's own path.
  'nremt/path.html',
  'ochem/path.html',
  'anatomy-physiology/path.html',
  'bio/path.html',
  'chem/path.html',
  'physics/path.html',
  'calculus/path.html',
  'calculus-bc/path.html',
  'statistics/path.html',
  'environmental-science/path.html',
  'psychology/path.html',
  'precalculus/path.html',
  'macroeconomics/path.html',
  'microeconomics/path.html',
  'human-geography/path.html',
  'genetics/path.html',
  'nutrition/path.html',
  'developmentalpsychology/path.html',
  'sociology/path.html',
  'intropsychology/path.html',
  'collegecalculus/path.html',
  'generalbiology/path.html',
  'immunology/path.html',
  'biostatistics/path.html',
  'humanphysiology/path.html',
  'ecology/path.html',
  'evolution/path.html',
  'collegephysics/path.html',
  'generalchemistry/path.html',
  'cellbiology/path.html',
  'microbiology/path.html',
  'biochemistry/path.html',
];

export const NOINDEX = '<meta name="robots" content="noindex, follow">';

export const isNoindex = (html) => /<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i.test(html);

/* Course app pages kept out of Google (owner, 2026-12-12). Every course has the
   same practice, exams, flashcards, justify, free response and tools hub
   screens, about 80 to 230 words each and built from one template, which is
   the "many near-identical pages" pattern behind the October search drop
   (Project doc claude/levlprep-google-recovery-research-2026-12-12.md).
   Students see no change: the deploy adds noindex, follow to the deployed copy
   (scripts/build-deploy.mjs) and build-sitemap.mjs leaves them out. The NREMT
   practice and exams pages are their own builds with real text (328 and 851
   words) and match what people search ("nremt practice test"), so they stay. */
export const SEARCH_HIDDEN_PAGES = ['practice.html', 'exams.html', 'flashcards.html', 'justify.html', 'frq.html', 'tools.html'];
const SEARCH_KEEP = new Set(['nremt/practice.html', 'nremt/exams.html']);
export function isSearchHidden(rel, courseDirs) {
  const parts = rel.split('/');
  return parts.length === 2 && courseDirs.includes(parts[0]) && SEARCH_HIDDEN_PAGES.includes(parts[1]) && !SEARCH_KEEP.has(rel);
}
export const addNoindex = (html) => isNoindex(html) ? html : html.replace(/<\/head>/i, `${NOINDEX}\n</head>`);
