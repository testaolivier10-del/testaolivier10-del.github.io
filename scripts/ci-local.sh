#!/bin/bash
# Runs every job in .github/workflows/checks.yml locally, in one go.
# BROWSER=1 adds check-a11y, check-console, check-tool-use and check-legibility (changed pages) (needs playwright + axe-core
# installed with `npm ci --ignore-scripts`, from package.json).
# Usage: [BROWSER=1] scripts/ci-local.sh [repo-dir]
cd "${1:-$(dirname "$0")/..}"
export CHROMIUM_PATH=${CHROMIUM_PATH:-/opt/pw-browsers/chromium}
fail=0
run() { out=$("$@" 2>&1) || { echo "FAIL: $*"; echo "$out" | tail -20; fail=1; }; }
run node scripts/check-site.mjs
for s in build-og-tags build-sitemap build-notes-pages build-videos build-from-video build-ochem-glossary build-nremt-glossary check-curriculum \
         check-anp-map build-anp check-anp-content check-apbio-map build-apbio check-apbio-content check-apchem-map build-apchem check-apchem-content check-apphys-map build-apphys check-apphys-content check-apcalc-map build-apcalc check-apcalc-content check-apstat-map build-apstat check-apstat-content check-apenv-map build-apenv check-apenv-content check-appsych-map build-appsych check-appsych-content check-apprecalc-map build-apprecalc check-apprecalc-content check-apcalcbc-map build-apcalcbc check-apcalcbc-content check-apmacro-map build-apmacro check-apmacro-content check-apmicro-map build-apmicro check-apmicro-content check-aphug-map build-aphug check-aphug-content check-genetics-map build-genetics check-genetics-content check-biochemistry-map build-biochemistry check-biochemistry-content check-microbiology-map build-microbiology check-microbiology-content check-cellbiology-map build-cellbiology check-cellbiology-content check-generalchemistry-map build-generalchemistry check-generalchemistry-content check-collegephysics-map build-collegephysics check-collegephysics-content check-evolution-map build-evolution check-evolution-content check-generalbiology-map build-generalbiology check-generalbiology-content check-biostatistics-map build-biostatistics check-biostatistics-content check-humanphysiology-map build-humanphysiology check-humanphysiology-content check-ecology-map build-ecology check-ecology-content check-immunology-map build-immunology check-immunology-content check-collegecalculus-map build-collegecalculus check-collegecalculus-content check-intropsychology-map build-intropsychology check-intropsychology-content check-sociology-map build-sociology check-sociology-content check-developmentalpsychology-map build-developmentalpsychology check-developmentalpsychology-content check-nutrition-map build-nutrition check-nutrition-content build-ochem-home build-course-homes build-r3-inner build-r3-tools build-lesson-meta build-leads-to build-crumbs \
         build-tool-pages build-nremt-notes-toc build-nremt-lessons build-nremt-notes-pages build-ochem-figures build-ochem-lesson-text build-nremt-sim-text build-notes-figures build-flashcards \
         build-nremt-flashcards build-question-bank build-ochem-bank build-worker build-site-config build-courses check-courses build-paths build-path-pages build-practice-panel build-pricing check-weight; do
  run node "scripts/$s.mjs" --check
done
node scripts/build-tutor-bank.mjs >/dev/null 2>&1
git diff --quiet -- nremt/assets/tutor-bank.json ochem/assets/tutor-bank.json || { echo "FAIL: tutor banks stale"; fail=1; }
run node --test scripts/test/*.test.mjs
if [ "$BROWSER" = 1 ]; then
  # Random ports so parallel runs (several worktrees) do not collide.
  export CHECK_A11Y_PORT=$((20000 + RANDOM % 20000)) CHECK_CONSOLE_PORT=$((40000 + RANDOM % 20000))
  run node scripts/check-a11y.mjs --check
  run node scripts/check-console.mjs --check
  CHECK_TOOL_USE_PORT=$((10000 + RANDOM % 9000)) run node scripts/check-tool-use.mjs --check
  lfiles=$(git diff --name-only --diff-filter=d origin/main...HEAD -- '*.html' '*.svg' 2>/dev/null | grep -v -E '(^|/)(data|docs)/' || true)
  [ -n "$lfiles" ] && run env CHROME="${CHROME:-$CHROMIUM_PATH}" node scripts/check-legibility.mjs $lfiles
fi
[ $fail = 0 ] && echo "ALL PASS"
exit $fail
