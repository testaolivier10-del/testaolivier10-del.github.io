# AP® Environmental Science: open questions for a person

Things a person (the owner, or an AP® Environmental Science teacher) should decide or check. Add to this file
instead of guessing; mark an entry resolved with the date and move it to the end.

## practice-weights: the Section I and II practice weights are third party (open, 2026-10-20)

The CED pages that print the practice weights could not be read (WebFetch stops at about 112k characters of the
CED PDF, in Topic 3.7; the shell cannot reach collegeboard.org). The weights in `docs/apenv-dependency-map.json`
(`practices[].mcqWeight`: 1 30-38%, 2 12-19%, 3 6-8%, 4 2-4%, 5 12-19%, 6 6-9%, 7 17-23%) come from Wikipedia
(citing the CED) and Fiveable, which agree. So `checkForms` does not hold the practice exams to them: it checks
them only when the map sets `"practicesConfirmed": true`. A person with the CED should confirm or correct the
ranges (and the Section II weights, not recorded), then set the flag.

## mcq-options: four answer options (open, 2026-10-20)

No official page read states the number of options. Released practice exams since 2020 and every third-party
report use four (A-D), so the bank, the forms and the content check use four. Confirm in Bluebook's test preview
for AP® Environmental Science; if it is five, the content check (`single` with 4 options), `checkForms` and the
authoring guide change together.

## ced-text: learning objectives after Topic 3.7 were not read (open, 2026-10-20)

All 99 topic titles are official (the Course at a Glance poster; they agree with every title the CED extract
showed). The `objectives` and `knowledge` lines in `docs/apenv-ced-map.json` from 3.7 on are our summaries of the
titles and the course, not the CED's. Also unread: the CED's exclusion statements for Units 4-9, the exam
overview and the sample questions, and p. 226 (which practices FRQ 1 and 2 assess under the 2027 titles). Authors
write to the titles and mainstream science; a person should check Units 4-9 against the CED before launch.

## frq-solution-part: does Q2 or Q3 still ask for a solution in 2027? (open, 2026-10-20)

From 2027 Q2 is "Analyze and interpret quantitative data" (it was "Analyze an environmental problem and propose a
solution"). The 2026 Q3 still had a propose-and-justify part. Whether a solution part survives in Q2 or Q3 in 2027
is not stated. Phase 1 FRQs include a solution or consequence part in some `data` and `calc` FRQs (spec "build
for both"); revisit when 2027 sample questions appear.

## frq-scoring: the 10-point rubric split is an estimate (open, 2026-10-20)

Each FRQ is 10 points, one rubric line per point, split from the 2024-2026 scoring guidelines. Our split per part
is an estimate until 2027 scoring guidelines exist.

## calculator-desmos: the link opens Desmos' public scientific calculator (open, 2026-10-20)

Bluebook has its own built-in Desmos scientific calculator; the course links the public one
(https://www.desmos.com/scientific) in a new tab for practice. Confirm it matches what Bluebook offers.

## identity: accent, icon, headline, ranks (owner to confirm, 2026-10-20)

Olive (hue 63°): light `--cink #474A10` on `--ctint #EFF0DA` (8.0:1), dark `--cink #DCDB98` (11.2:1 on the card,
9.1:1 on its tint); a leaf over a globe line; "AP® Environmental Science, one system at a time."; ranks Field
Observer, Cycle Tracer, Systems Thinker, Resource Steward, Data Reader, Solution Builder, Environmental Science
Legend (spec decision 5). Short name in the header and manifest: "Env Science".

## free-tier: Units 1 and 2 and the math chapter (owner to confirm, 2026-10-20)

23 of 104 topics free (22%), within the 16-33% the other AP® courses give (spec decision 9). One place to change
it: `FREE_UNITS` in `scripts/lib/apenv-build.mjs` and `COURSES.apenv.freeChapters` in `assets/premium.js` (a
test keeps them equal).

## tools-premium: which trainers are free (owner to confirm, 2026-10-20)

`calculation-studio` (the flagship), `energy-flow` and `cycles` free; the other nine `premium: 'tools'`
(spec section 6).

## exam-date: Thursday 13 May 2027 (open, 2026-10-20)

From the student course page and the exam page (Session 2). The session's start time is not on the page; the cram
plan and the countdown use the date only.

## Author D (Unit 5): points for a person to check (partly resolved by the Unit 5 review, 2026-10-20)

Reviewer notes in `docs/apenv-reviews/u5.md`. Still open:

- **Irrigation efficiency order (partly settled).** Sources do not support a strict flood < furrow order. USDA ARS
  (Bjorneberg 2013, "Irrigation: Methods", Table 1) gives typical application efficiencies of furrow 50-70%, level
  basin 60-80%, border 60-75%, sprinklers 55-95%, microirrigation (drip) 80-95%. AP® prep sites, apparently
  echoing the CED, give water lost of flood about 20%, furrow about a third, spray a quarter or less, drip about
  5%, which makes flood more efficient than furrow; one (Cognito) gives flood 40-60%. The notes, lesson key idea and
  glossary now teach: drip most efficient (about 5% lost), spray next (a quarter or less), flood and furrow the
  cheap surface methods that lose the most (furrow about a third), and "use the numbers a question gives you". No
  item key depended on flood vs furrow. **A person with the CED should read 5.5's essential knowledge** (unread, see
  `ced-text`) and, if it gives flood about 20%, say so in the notes.
- **Maximum sustainable yield at K/2** is taught as the logistic-model result with a safety-margin caveat
  (`sustainability-4`, notes). Mainstream; a teacher may still want a line that real stocks rarely follow the model.
- **Bank rule, not Unit 5's alone:** select-all items with one correct option are 4 of 44 bank-wide (rule 20%);
  Unit 5 has 3 of its 11. Other units need to convert some of theirs.
- **Runtime limit found in review (for the lead):** `ApEnvExpr` cannot read "metric tons" in a typed setup
  ("250 ha * 150 metric tons/ha" is refused: "tric is not a unit"), and an item's `setup.units` does not fix it;
  "t/ha" works. Setups that ask for metric tons (`env-clearcutting-8` and similar) grade only when typed without
  units or with t. A multi-word unit alias in `env-expr.js` would fix it.

Resolved 2026-10-20 by the Unit 5 review:

- **About 70% of freshwater withdrawals go to agriculture**: consistent with FAO AQUASTAT (the 2025 FAO release
  says 72% in many regions); kept as a round figure, no key depends on it.
- **Ecological footprint figures**: Global Footprint Network gives biocapacity 1.6 gha per person (2022 edition,
  2018 data) and, in its 2025 nowcast, footprint 2.65 and biocapacity 1.49 gha per person. Notes now say biocapacity
  "about 1.5 to 1.6", footprint "about 2.6 to 2.7", about 1.7 to 1.8 Earths. The invented chart keeps its 1.6 line.
- **FAO 2022 aquaculture figures**: confirmed in the SOFIA 2024 key messages (aquaculture 94.4 million tonnes of
  aquatic animals, capture 91.0). The table `aquaculture-s2` held world-scale numbers but said "one world region";
  it is now titled as rounded world values, still marked invented, with the FAO 2022 values in its caption.
- **Feed conversion figures**: match Fry et al. 2018 (Environmental Research Letters 13 024017, Table 2, feed per
  kg of weight gained): beef 8.0, pigs 3.9, chicken 1.9, Atlantic salmon 1.3 (ranges 6-10, 2.7-5.0, 1.7-2.0,
  1.2-1.5). Per kg of edible meat they are higher (14, 5.3, 2.6, 1.8), so the `meat-production-s1` column now says
  "per kg of weight gained". Its invented land column (40, 12, 8 m² per kg) is far below the Poore and Nemecek 2018
  global means in Our World in Data (beef herd 326, dairy-herd beef 43, pig 17, poultry 12); the caption now says
  pasture beef uses far more land. Keys unchanged.

## Author B (Units 2 and 3): points for a person to check (open, 2026-10-20)

- **Replacement level 2.1** is used as the rule throughout 3.7 to 3.9 ("about 2.1 where few children die young;
  higher where many do"). Mainstream (UN), but a teacher may prefer to say "2.1 in developed countries".
- **Rule of 70 vs natural log.** The calc FRQ (frq-human-population-calc, part b) accepts the natural-log method
  (0.693 / r) as the 2026 scoring guidelines did; whether 2027 guidelines still accept it is not known.
- **Survivorship curve examples.** Songbirds and lizards are given as Type II, as most APES texts do; real
  songbird curves are often closer to Type II in adults only. A teacher may prefer other examples.
- **Real cases quoted from memory.** Resolved 2026-10-20 (review u2-u3): St. Matthew Island 29 (1944), about 6,000
  (1963), 42 (1966) match the Alaska Science Forum account of David Klein's counts; Mount St. Helens: USGS gives
  about 230 square miles (about 600 km²) devastated by the lateral blast; bowheads: NOAA Fisheries gives first
  breeding about 25, one calf every 3 to 4 years, protection under the 1931 League of Nations convention, under 3,000
  worldwide by 1921, about 15,200 western Arctic whales now; UN DESA: under 1 billion until about 1800, 8 billion on
  15 November 2022. Corrected: elephant seals now "more than 200,000" (about 225,000 in 2010, Lowry et al. 2014;
  the passage had "well over 100,000"), and the bowhead passage now says whaling ran into the early 1900s.
- **Sea level about 120 m lower 20,000 years ago.** Resolved 2026-10-20 (review u2-u3): USGS gives about 125 m at
  the last glacial maximum, about 21,000 years ago; "about 120 meters ... about 20,000 years ago" is within the
  published 120-130 m range and stays.
- **TFR from age-specific rates** (3.7 item and notes: sum × 5 / 1,000) goes slightly beyond what the CED is
  known to require for 3.7 (objectives after 3.7 unread, see ced-text). Kept as one apply item; drop if a
  teacher judges it out of scope.
- **Grader: no number inside a unit (review u2-u3, for the lead).** `ApEnvGrade.readNumber` refuses any digit in
  the unit part, so "22 births per 1,000 people" (and every spelling with 1,000) could never be graded right. The one
  item that asked for it (`env-human-population-6`) now asks for the number only (`askUnit: false`). A runtime
  fix (allow "per 1,000" / "per 1000" as a unit) would let rate items ask for the unit again.

## Author C (Unit 4): points for a person to check (open, 2026-10-20)

- **Plot runtime limit (for the lead, not authored content).** `env-plot.js` draws a `dual` plot's two axis labels and legend at fixed positions that collide at the default 360 px width; the `bar` category labels crowd at 5 categories. Author C's stimuli set `width: 480`/`520` and short labels to fit. A layout fix in the shared plot file would help other authors.

The other Author C points were settled by the Unit 4 review; see the resolved entry at the end of this file.

## Author G (Units 8.12-8.15 and 9): points for a person to check (open, 2026-10-20)

- **Map edit: nitrous oxide moved from 9.4 to 9.3.** `nitrous-oxide` was `taughtIn: greenhouse-gas-increases` (9.4), but 9.3 (the greenhouse effect) must name it among the principal greenhouse gases. Moved to `greenhouse-effect`; the only change in `docs/apenv-dependency-map.json` by author G. Confirm.
- **Real data used, from memory or a fetch.** (GWPs and eagle counts verified by the reviewer 2026-10-20, see `docs/apenv-reviews/u8b-u9.md`: AR5 Table 8.A.1 matches exactly; USFWS 2007 gives 417 nesting pairs in 1963 and 9,789 *breeding* pairs in 2007, wording fixed.) `greenhouse-gas-increases-s1` and the Keeling figure use NOAA GML Mauna Loa annual means (316.91 ppm 1960 ... 414.21 ppm 2020, 421.08 ppm 2023), fetched from `co2_annmean_mlo.txt` (file dated 2024-10-05). `greenhouse-effect-s2` uses IPCC AR5 100-year GWPs (CH4 28, N2O 265, HFC-134a 1,300, CFC-12 10,200; lifetimes 12.4, 121, 13.4, 100 yr) from memory: spot-check against AR5 WG1 Table 8.A.1. `endangered-species-s2` uses the US Fish and Wildlife Service bald eagle counts (417 nesting pairs in 1963, 9,789 in 2007): spot-check. `pathogens-s1` summarizes WHO fact sheets (routes of spread), not numbers.
- **NASA ozone hole areas not verified.** Still open: the reviewer's fetch of ozonewatch.gsfc.nasa.gov was also blocked. The NASA Ozone Watch annual table could not be fetched, so `ozone-depletion-s1` is labeled invented ("shaped like the satellite record"). If a person can confirm the NASA 7 Sep to 13 Oct mean areas, the set could cite them instead.
- **GWP values vary by IPCC report.** Resolved 2026-10-20 (lead decision): prose says methane traps roughly 25 to 30 times as much heat as CO2 over 100 years (AR4 25, AR5 28, AR6 27.0 non-fossil / 29.8 fossil; N2O 298, 265, 273), and every item that computes a CO2 equivalent states the GWP in its stem (`env-greenhouse-effect-9`, `-10`). The AR5 table stays as the stimulus.
- **Ozone recovery dates.** Resolved 2026-10-20: WMO's January 2023 release of the 2022 assessment gives about 2066 Antarctic, 2045 Arctic, 2040 for the rest of the world; the 2007 Montreal adjustment gives HCFCs 2020 (0.5% servicing to 2030) and 2030 (2.5% average servicing to 2040). Content matches.
- **Pesticide signal words.** Resolved 2026-10-20: 40 CFR 156.62 (oral LD50: I up to and including 50; II >50 thru 500; III >500 thru 5,000; IV >5,000 mg/kg) and 156.64 (DANGER, plus POISON and skull and crossbones for oral, dermal or inhalation category I; WARNING; CAUTION; category IV none required, CAUTION if used). Notes and `env-lethal-dose-50-7` now say so.
- **Ocean station data invented.** The `ocean-acidification-s1` table and the `frq-ocean-acidification-data` stimulus are invented but shaped like the BATS/HOT records (about -0.0019 pH per year). Real HOT or BATS values could replace them with a NOAA citation.
- **CED objectives for Unit 9 unread** (see `ced-text`). Content follows the titles and mainstream science; a person with the CED should check 8.12-9.10, particularly whether 9.3 expects named GWP values and whether 9.6 expects the thermohaline circulation.

## Author E (Unit 6): points for a person to check (open, 2026-10-20)

- **CED objectives for Unit 6 unread** (see `ced-text`). Content follows the official titles, the 2026-27 clarification for 6.5 (fracking can contaminate groundwater and release VOCs; the notes say "volatile chemicals" because VOCs are taught in 7.1) and mainstream science. A person with the CED should check 6.1-6.13, especially whether 6.4 expects named regions or countries, 6.6 expects named accidents and the isotope list, and 6.13 expects named policies (CAFE standards, ENERGY STAR).
- **Map edit: tar sands moved from 6.5 to 6.3.** `docs/apenv-dependency-map.json` concept `tar-sands` now has `taughtIn: "fuel-types"`, because the CED's 6.3 Fuel Types and Uses is where tar sands (with peat, coal ranks and natural gas) are listed. Confirm against the CED; reverting is a one-line change and 6.5 still uses the term.
- **Typical values used in invented data.** Rounded values near published estimates, all labeled invented for practice: life-cycle carbon dioxide per kWh (coal 820, natural gas 490, solar PV 45, nuclear 12, onshore wind 11 g, the IPCC AR5 medians); capacity factors (nuclear 90%, wind 35%, solar 25%, hydro 45%); fuel energy content (lignite 15, bituminous 27, anthracite 30, gasoline 46, natural gas 50 MJ/kg) and carbon dioxide per GJ; corn and sugarcane ethanol energy per hectare (75 and 135 GJ, net 20 and 120); hydrogen path efficiencies (about 27% source to wheels against about 79% for a battery car); natural gas 5.3 kg carbon dioxide per therm (EPA). A reviewer may want real sourced tables (EIA, IPCC) in place of some of these. (Plant step efficiencies: resolved by the Unit 6 review, see the end of this file.)
- **Shares stated as facts in notes.** Partly resolved 2026-10-20 by the Unit 6 review (see the end of this file). Still open: LEDs "at least 75% less electricity" (DOE Energy Saver wording; the page could not be fetched in review) and the fossil-fuel share's year (the notes now give a range, 80 to 86 percent, rather than one year's value).
- **Peat as a fuel type.** The map lists peat under 6.3; the notes treat it as the first stage of coal and a minor fuel. Confirm the CED does not expect more.
- **Data FRQ title.** `frq-global-energy-consumption-data` follows the 2027 Q2 "Analyze and interpret quantitative data" shape and ends with a consequence-and-solution part (2 points), per `frq-solution-part`.

## Author F (Units 7 and 8.1-8.11): points for a person to check (open, 2026-10-20)

- **Real data quoted, with sources.** Solid waste (8.9): EPA, *Advancing Sustainable Materials Management: 2018 Fact Sheet* (December 2020), Table 1: 292.4 million tons generated, 146.1 landfilled, 69.1 recycled, 24.9 composted, 34.6 combusted with energy recovery, 17.7 other food management; 4.9 lb per person per day. The per-person item uses about 327 million people for 2018 (Census estimate, rounded) and reproduces 4.9. Thermal pollution (8.6): dissolved oxygen at saturation in fresh water (USGS tables, sea-level pressure), quoted to one decimal: 14.6, 12.8, 11.3, 10.1, 9.1, 8.3, 7.6, 6.9 mg/L at 0-35 °C; I recomputed them from the Benson-Krause equation (7.56 at 30 °C rounds to 7.6). Noise (7.8): the lesson figure uses the CDC "What Noises Cause Hearing Loss?" ranges (conversation 65-80 dB, lawn mower 80-100, sports events 94-110, sirens 110-129, fireworks 140-160; 85 dB as the level where damage can begin over time). The noise question set itself uses invented values, because "CDC" is not in the content check's list of public sources (`PUBLIC_SOURCES`); consider adding CDC and NIH there.
- **Facts stated roughly in notes; confirm before launch.** Volcanoes emit roughly one hundredth of human CO2 each year (USGS: under about 1 billion t against more than 35 billion t); the lower 48 states lost about half their original wetlands since the 1780s (USFWS); recycling aluminum saves about 95% of the energy of primary production (the per-can energy in the setup item, 0.2 kWh, is stated as an assumption, because published per-can figures vary); United States SO2 from power plants fell by more than 90% after 1990; DDT banned for most uses in the United States in 1972, PCBs in 1979; Stockholm Convention 2001, more than 180 parties.
- **Ordering choices.** "Pathogen" is taught in 8.15, so sewage treatment (8.11) says "germs" and "disease-causing bacteria and viruses" for disinfection. DDT is taught in 8.7, so 8.3 leaves it out of the endocrine disruptor examples. Malaria (8.15) is described in 8.7 as "a deadly disease spread by mosquitoes". A reviewer may prefer preview boxes instead.
- **Runtime limits found while authoring (no change made).** `ApEnvExpr` cannot read `ng`, `s` as a bare unit after a rate (`50000 L/s * 86400 s`), or combine `m2` × `m` into `m3`; setups that would need them are written without units, and the answer step carries the unit. `ApEnvPlot` bar charts are linear only, so the biomagnification set (values from 0.00005 to 50 ppm) is a table, not a bar chart.
- **FRQ scoring.** `frq-photochemical-smog-data` follows the 2027 Q2 shape and ends with a solution part (2 points), per `frq-solution-part`. `frq-eutrophication-design` gives 1 point each to the hypothesis, the constant, the design change and the solution, and 2 to the variables, the control and the explanation, an estimate per `frq-scoring`.

## Author F points settled by the Unit 7 and 8.1-8.11 review (resolved, 2026-10-20)

- **Atrazine as an endocrine disruptor.** Resolved: the National Institute of Environmental Health Sciences
  (NIEHS) fact sheet *Endocrine Disruptors* lists atrazine ("one of the most commonly applied herbicides in the
  world") among endocrine disruptors, beside BPA and phthalates. The key of `env-endocrine-disruptors-10` now
  cites the NIEHS listing; the explanation keeps one clause noting that frog studies differ in effect size. The
  notes already say "in some studies" for the frog effect. Atrazine stays the key.
- **Mercury sources.** Resolved for the science: the UN Environment Programme *Global Mercury Assessment 2018*
  (as quoted by the EPA) puts artisanal and small-scale gold mining first (37.7% of human emissions) and
  stationary coal burning second (21%). The 8.8 notes now say so; the glossary, lesson and items keep "coal
  burning and small-scale gold mining" with coal named first, and `env-bioaccumulation-biomagnification-12`
  asks only about coal. The CED wording for 8.8 could not be read (see `ced-text`); nothing in our text
  contradicts a CED that names coal.

## Author C (Unit 4): resolved by the Unit 4 review (resolved 2026-10-20)

- **Soil erodibility in `frq-soil-properties-design`.** The pilot ranking sandy soil < loam < silt loam matches the USDA
  soil erodibility factor (K, from the Wischmeier nomograph used in NRCS soil surveys): soils dominated by silt and very
  fine sand have the highest K, sandy soils the lowest, loams in between (UC ANR Publication 8194, which uses NRCS
  SSURGO K values). Leaving clay out is right: well-aggregated clay has a low to moderate K, so a clay ranking would
  depend on the test. No change.
- **Real data in `atmosphere-s1` and `atmosphere-s2`.** The plotted points match the U.S. Standard Atmosphere, 1976
  layer table (base temperature 288.15 K and lapse rates -6.5, 0, +1.0, +2.8, 0, -2.8, -2.0 K/km at 0, 11, 20, 32,
  47, 51, 71 km gives 15, -56.5, -56.5, -44.5, -2.5, -2.5, -58.5 and -86.3 °C at 84.852 km). Carbon dioxide 0.042%
  matches NOAA GML's 2024 global mean, 422.8 ppm (climate.gov). The dry-air percents (78.08, 20.95, 0.93) are the
  standard reference values; the NASA Earth fact sheet and the NOAA JetStream page could not be fetched in the
  review session, so a person may still glance at the NASA page, but nothing found disagrees.
- **Insolation curve (`solar-radiation-seasons-s1`).** Recomputed from a solar constant of 1,361 W/m² and a 23.44°
  tilt: 415.5, 402.6, 365.2, 306.9, 236.3, 185.6, 172.3 W/m² at 0-90° N. Two plotted points moved to the nearest 5
  (15° N 400 to 405, 90° N 175 to 170); still labeled invented and rounded.

## Resolved by the Unit 6 review (2026-10-20)

- **Coal-plant step efficiencies.** The steam cycle was 45%, giving an overall 36.5%, above the average U.S. coal plant. EIA *Electric Power Annual*, Table 8.1 (2024 average operating heat rate, coal 10,777 Btu/kWh; 3,412 / 10,777 = 31.7% at the plant). Steam cycle set to 37%, so the chain (88 × 37 × 98 × 94) gives 30.0% delivered to homes, consistent with 31.7% at the plant less about 6% in the lines. Natural gas plants average 7,754 Btu/kWh (44%), so "about a third" is now said of coal plants, not of fossil fuel plants in general (`energy-conservation` notes).
- **Fossil fuel share of world energy.** Energy Institute *Statistical Review of World Energy* 2025 and 2026: fossil fuels 86% of primary energy in 2024 and 2025 (substitution method, which counts renewables at fossil-equivalent input). IEA's total energy supply method gives about 80%. Notes now say "about 80 percent ... (80 to 86 percent, depending on how a source counts renewables)"; items keep "about four fifths" / "most", which every source supports.
- **United States share.** EIA FAQ 87: about 4% of world population and about 16% of world primary energy (2022). "About 4 percent ... roughly one sixth" confirmed.
- **Clean cooking.** *Tracking SDG 7: The Energy Progress Report 2025* (IEA, IRENA, UNSD, World Bank, WHO): 2.1 billion people rely on polluting fuels and technologies (2023 data). Notes, lesson and item why changed from "about 2 billion" to "about 2.1 billion". The `biomass-energy` hook's "about a quarter of the world's people" fits (2.1 of about 8.1 billion).
- **Iceland geothermal electricity.** Orkustofnun electricity production data (via Wikipedia "Energy in Iceland", retrieved 2026): 70.5% hydro, 29.4% geothermal. Notes changed from "about a quarter" to "about 30 percent". About 90% of homes heated by geothermal water (Atlantic Council 2018) supports "most of its home heating".
- **Iowa wind.** EIA Iowa state profile (via Wikipedia "Wind power in Iowa"): about 64% of in-state generation in 2024. Lesson hook changed from "more than half" to "about two thirds".
- **Geothermal heat source.** Notes said "most" Earth heat comes from radioactive decay; geoneutrino and heat-flow studies put radiogenic heat at roughly half of Earth's surface heat flow. Notes and one item explanation now say "about half".

## Author A (Unit 1 and "Math you need"): points for a person to check (partly resolved, 2026-10-20)

Reviewer notes from `docs/apenv-reviews/u1-math.md`.

- **10% rule from NPP or GPP: resolved (2026-10-20).** The CED defines NPP as the rate of energy storage by
  producers after respiration (ENG-1.A.3), so NPP is the energy passed to primary consumers; mainstream texts
  (Miller, Friedland and Relyea) apply the 10% rule to the energy stored at each level. `frq-energy-flow-calc` (b)
  keeps NPP as the base, and the energy-flow notes now say so. No GPP alternative added.
- **Fertilizer and nitrogen fixation: resolved (2026-10-20).** Vitousek et al. (1997, Ecological Applications 7:737):
  human activity "has doubled (or more)" the transfer of nitrogen from the air to usable forms on land. The notes
  now say "about doubled (or more)". Galloway et al. give similar or larger factors.
- **Wolves and willows; otters and kelp: resolved as worded (2026-10-20).** The NPS article "The Big Scientific
  Debate: Trophic Cascades" calls the wolf effect unsettled and names other factors (elk reductions, cougars and
  bears, climate, water, beavers). The passage and notes already caution; the notes now name those factors. Keep
  the passage. A teacher may still prefer to drop it.
- **math-doubling builds only with Unit 3 (open, by design).** Its map anchor is `before: population-growth`, so the
  build skips it until Unit 3 is published.
- **Tool audit fixes (2026-10-27), for a teacher to glance at.** (a) Water pollution: below 2 mg/L the picture now
  shows mobile fish swimming out of the hypoxic water while one or two die; this follows NOAA's description of
  dead zones (mobile animals leave, sessile ones die). (b) Cycles: the carbon model stops burning when its 930 GtC
  fossil reservoir is empty (about year 98 at 9.5 GtC a year) and says real reserves are larger; the 45/25/30 split
  of emissions is unchanged. (c) Energy flow: to scale, the 90% between levels is labeled "not passed up (mostly
  heat)", since some is also left as uneaten or undigested matter.
- **Accuracy review of the tool audit fixes (2026-10-27), open points.** (a) Cycles: the end-of-fossil message now says
  the model's 930 GtC of reserves (IPCC AR6 figure 5.12) is used up and more carbon lies in deposits not yet worth
  mining; the earlier "real reserves are larger" contradicted the source of the 930. A teacher may prefer to drop the
  stop entirely, since students should not read "fossil fuels run out in about 100 years" as a forecast. (b) "Close"
  in the drills is now within 2x the tolerance and 25% of the key, with no 2% floor, and an authored slip that lands
  within 2.5x the tolerance of the key (10 x the pH difference vs 10 to that power when the difference is 0.9) is
  named instead of being called close. A teacher may want a wider "close" on graph reads.

## Cycles: human changes act on the whole planet (tool review 2026-11-10)

"Pave land (cities)" scales all of the world's infiltration by 0.3 and runoff by 1.6, so in 31 years lakes and rivers
rise 40% and groundwater falls; "Add fertilizer" nearly doubles plants and animals in 26 years (the nitrogen stores are
relative units, 100 each). Constructed impervious surface is about 0.43% of Earth's land (Elvidge et al. 2007, ORNL
"Global distribution and density of constructed impervious surfaces"), so a believable global share would show almost
nothing. Done for now: the model is unchanged and the tool says so (the change reads "an exaggerated case: as if all land
were paved like a city", the explanation gives the 0.4% and that inside a paved watershed the change is this large; the
fertilizer note says the nitrogen amounts are a relative sketch). Open for a teacher: keep the exaggerated case, or
recast the water cycle's human changes as one paved watershed with its own reservoirs.

## Energy flow tool, "Eat lower" (tools v2, 2026-11-18)
The chapter feeds one hectare of corn to people or to cattle. Numbers: about 40 million kcal of grain a hectare a year
(USDA NASS 2023 average 177.3 bushels an acre, about 11,100 kg a hectare; USDA FoodData Central about 365 kcal per
100 g, rounded down), 2,500 kcal a day a person (44 people), and the course's 10% rule for the cattle (4 people).
Real beef returns nearer 3% of feed calories and all livestock about 12% (Cassidy and others, 2013), so the tool's beef
is generous; "?" says so. Open for a teacher: keep the exam's 10% here (consistent with every drill), or use a real
beef figure. Also open: a real ecosystem's measured pyramid (Odum's Silver Springs is the classic) for "?" of the
10% rule chapter; the per level numbers could not be checked against the 1957 paper in this session, so none is shown.

## Age structure tool, Explore v2 (tools v2, 2026-11-24)
Explore draws a stable population: the age shares that a total fertility rate and a life expectancy lead to once they
have held for a long time, with no migration (`ApEnvMath.ageStructure.stable()`). Points for a person to check:
- The life table is a teaching model (a Siler style hazard solved to the exact life expectancy). Deaths before age 5
  are set near a West model level: about 38% for a life expectancy of 30, 22% at 45, 9.5% at 60, 3% at 72 and 0.9% at
  80 (recalibrated in review round 1; the first build had 46% at 30). Women are given 2.5 years more than the life expectancy set and men 2.5 fewer; 105 boys per 100
  girls; births by mother's age from the drills' schedule (peak 20 to 29).
- Replacement fertility is computed from that table (2.11 at 80 years, 2.39 at 60, 4.03 at 30; a West table gives
  about 3.9 to 4.0 at 30). The literature gives
  about 2.1 in low mortality countries and above 3 where mortality is high (Espenshade, Guzman and Westoff 2003; the
  journal page could not be opened in this session, only its press release).
- A stable population ages much more than a real low fertility country today (at 1.3 children and 84 years it is 9%
  under 15 and 42% 65 and over; Japan is about 11% and 29 to 30%, UN WPP 2024), because real countries still carry larger earlier
  generations. "?" says Explore shows where a setting leads, not a country now; the drills keep their model fitted to
  rounded UN shares. Open: whether a teacher prefers a projection (cohort component, as Our World in Data's simulator)
  over the stable shape.
- Population momentum: "?" cites UN World Population Prospects 2024, Key Messages: momentum "will account for 79 per
  cent of the population increase through 2054".
- The "?" stage table (the drills' `STAGES`, unchanged) pairs each stage's children per woman and life expectancy with
  today's birth and death rates for a country still moving through that stage. Explore at the same two settings shows
  where they lead in the long run, so its rates differ, and "?" now says so under the table. Stage 1's pair cannot be
  made consistent in any life table: 6 children at a life expectancy of 32 grows about 1.6% a year in this model
  (about 1.4% in other tables), not the 0.2% its rates (40 and 38 per 1,000) give; a near zero growth stage 1 needs
  about 4 children per woman at 32 years. Open for a teacher: change stage 1's typical TFR or
  life expectancy in the drills (this changes drill answers), or keep the table as today's rates.
- Shape and growth part at short lives: below a life expectancy of about 45, a wide base can still shrink (many
  children die before they have children) and a column can be steady or shrinking. "?" says the shape alone does not
  tell growth there; the shape rule is the drills' (base against the 25 to 39 bands).

## Tools v2 lean group 1: Cycles, Earth and climate, Population growth (2026-12-19)

- Population growth, context id `kaibab`: named for the Kaibab deer story, which is contested (Caughley 1970). Its text
  is a generic plateau with generated numbers and makes no claim about Kaibab; a person may want to rename the id's
  lead or drop the association. Record ids are kept.
- Population growth, new survivorship species (`surv-type-1/2/3`): textbook types for real species are idealized.
  Chimpanzees and mountain gorillas lose many young in the wild; they are listed Type I as the course's "great apes"
  (the drill's own `CURVE_INFO`). Robins, song sparrows and chickadees are Type II for adults; first year losses are
  higher. A person may want to swap any species a teacher finds borderline.
- Population growth, r and K screen: the mice's one year crowding delay that makes them swing past K is a teaching
  model, not a fitted rodent population.
- Cycles, "?" water residence: about 9 days in the air and about 3,200 years in the ocean (USGS); deep groundwater
  "thousands of years" is a round figure.
- Cycles, the new N₂O line: "about 270 times stronger than CO₂ over a century" (IPCC AR6 GWP100 273). Check the course
  uses the same figure.
- Earth and climate, rain shadow: the moist rate is a fixed 6 °C/km (course rounding; real moist rates run about 4 to
  9 °C/km); "?" says so.
- Earth and climate, El Niño Explore: the trade winds set the Niño 3.4 reading (a one way link for teaching; in the
  ocean the winds and the water drive each other); "?" says so.

## Tools v2 lean group 2: Climate change, Soil texture, Dose and response (2026-12-21)
Teaching models and figures a person may want to check (each is said in the tool's "?"):
- Climate change, Ozone layer: the column runs from 300 DU (no CFC chlorine) to 120 DU (peak chlorine, around 2000;
  25 molecules drawn, 12 DU each, so the floor is whole molecules; below 220 DU the pill says "an Antarctic spring hole");
  "Today" sits at 0.85 of the peak (Antarctic stratospheric chlorine about a third of the way back toward 1980 levels,
  WMO and UNEP 2022). That depth of loss is the Antarctic spring hole, drawn over one beach as a teaching model; global
  mean loss was a few percent. The control is "chlorine from CFCs in the stratosphere", not CFC use: use stopped
  decades ago while the chlorine lingers.
- Climate change, Greenhouse: the thermometer shows the long run (equilibrium) warming, 3 °C per doubling (AR6 best
  estimate); at today's 425 ppm that reads about +1.8 °C "over time", above the about 1.2 °C measured so far. "?" says
  why. The number of infrared rays sent back (4 at 280 ppm up to 8 at 1,200) is a picture of the idea, not a count.
- Climate change, Ocean pH: carbonate ions drawn in proportion to 10^(pH − 8.2) and H⁺ to 10^(8.2 − pH), with the
  course's simple fit pH = 8.2 − 0.6 log₁₀(CO₂/280). Real carbonate falls somewhat less steeply.
- Climate change drills: GWP kept at IPCC AR5 (CH₄ 28, N₂O 265), as the tool already used; AR6 gives 27.9 and 273.
- Soil texture: comparisons keyed from Rawls, Brakensiek and Saxton (1982) class means (porosity, water held at
  −33 kPa, conductivity). Silt has no class mean there: the drills never compare it on porosity, water held or
  drainage (since the 2026-12-22 review; its 0.5 cm/hr only paints the Explore column), and Explore uses 30% held for it
  (between loam and silt loam). A comparison is keyed only when the keyed sample also wins by the rule the course
  teaches: most sand and least clay for drainage, least sand and most clay for water held and pore space.
- Soil texture, Explore: every pour is the same water (30% of the column's volume); the column keeps up to its water
  held after draining. Soaking speeds are sped up for the screen (the class's typical rate is named).
- Soil texture, Horizons: depths are one typical forest soil (O 0 to 6 cm, A to 30, E to 50, B to 110, C to 160, R
  below); "?" says E is often missing under grassland or desert.
- Dose and response: the three chemicals stay invented; their curves now run to 240 mg/kg so Solvent Z's LD50
  (160) is inside the curve. The trout's mercury follows 0.5 × (1 − 0.7^age) ppm, a teaching curve.
- Dose and response, food chain: factors 2, 3, 5 and 10 per step (the exam's simple rule); dots are exact place value.

## Tools v2 lean group 3: Energy chain, Air pollution, Calculation studio (2026-12-22)
Teaching models and figures a person may want to check (each is said in the tool's "?"):
- Energy chain, lamp: incandescent 5% light (DOE says about 90% or more of its energy becomes heat), LED 33% (the same
  light from about 9 W instead of 60 W). Real LED radiant efficiency varies (roughly 30% to 45%).
- Energy chain, CO₂ by source (changed 2026-12-23, review M1): coal and gas are counted AT THE PLANT, the U.S. fleet's
  figure from EIA (2.31 and 0.96 lb per kWh = 1,048 and 435 g; EIA "How much carbon dioxide is produced per kWh",
  2023, which follows the heat rates used for the chain). The AR5 life cycle medians shown before (coal 820, gas 490)
  were for newer plants worldwide and sat below the U.S. stack figure in the same table, which cannot be. No U.S.
  fleet life cycle value was picked (it was not justified from sources at hand), so the tab says "at the plant" for
  coal and gas and "life cycle" for the others; a fossil life cycle value would only be higher (mining, drilling,
  methane leaks), so the comparison never flatters them. Wind, nuclear, hydro and solar keep the IPCC AR5 WGIII Annex
  III medians (11, 12, 24, 48 g CO₂-eq per kWh), applied to the kWh made (home use ÷ 0.95). OPEN: if the author
  wants a true like-for-like life cycle tab, pick and cite a U.S. fleet life cycle value for coal and gas that is at
  least 1,048 and 435 g (for example from NETL's life cycle studies) and set `life` in the model (the test
  `apenv-tool-lean3-review` M1 then needs the at-plant and life values kept apart).
- Energy chain, stage splits inside each plant are typical values chosen so the product matches the EIA heat rate
  within half a point (unchanged from the old tool).
- Air pollution, smog model: a one-box model fitted to the classic timing (NO with the morning rush, NO₂ an hour
  later, ozone early afternoon); ppb values are illustrative. The "cut exhaust 30%" drill answer (ozone falls) is the
  model's and the AP answer; real cities can be VOC-limited, where cutting NOx alone can raise ozone. The drill cuts
  both NOx and VOCs to stay true.
- Air pollution, EPA animal limits: snails and clams 6.0, bass, crayfish and mayflies 5.5, trout and salamanders 5.0,
  perch 4.5, frogs 4.0 (EPA "Effects of acid rain" chart; its text gives frogs about 4 and mayflies 5.5). Lake response
  to granite or limestone is illustrative.
- Air pollution, particulate matter is not asked primary or secondary (it is both); lead's fix is unleaded gasoline
  (historical U.S. phase-out).
- Calculation studio, coal plant chain (changed 2026-12-23, review M1): 10,777 BTU per kWh (EIA 2024 table 8.1),
  about 18.7 million BTU per short ton of coal for power (was 19) and 2.0 tons of CO₂ per ton burned (97 kg CO₂ per
  million BTU, EIA's coal factor). Together 2.31 lb (1.05 kg) of CO₂ per kWh, the same figure as Energy chain and the
  coal-plant drill (now 1.05 kg per kWh, was 0.9). Coal rank changes both (subbituminous about 17, bituminous about 25
  million BTU a ton).
- Air pollution, inversion soundings (2026-12-23, should fix 2): ground temperatures and times are set per city
  (Salt Lake City and Denver winter mornings −10 to 0 °C; Los Angeles summer marine layer 14 to 20 °C; Mexico City
  dry season mornings 2 to 8 °C; no-inversion soundings are breezy afternoons). Illustrative, chosen to be plausible.
- Air pollution, smog drill rush hour now 7:00 to 8:30 (2026-12-23, should fix 15); the one-box model is unchanged.
