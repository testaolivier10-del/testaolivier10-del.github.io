# Microbiology Chapter 4, Viruses and prions: author's self-check

Topics written (6): `virus-structure` (17 items), `bacteriophage-cycles` (17), `animal-virus-replication` (17),
`virus-genome-strategies` (19), `counting-viruses` (18), `prions-viroids` (19). 107 items in all.
Written problem: `frq-new-virus-in-the-laboratory` (9 points: plaque assay, MOI, route out, particle-to-PFU ratio).
Figures (12, all drawn in code): virion-structure, virus-sizes, phage-cycles, phage-one-round, animal-virus-cycle,
virus-release, routes-to-mrna, segment-mixing, plaque-assay, cytopathic-effect, prion-conversion, subviral-agents.

## Counts per topic
- 17 to 19 items each; apply or analyze above 60%; problems above half; 40%+ in sets of 3 to 5; select-all keys at most
  half the options. All six pass `check-microbiology-content.mjs --topic <id>`, and the full course run is clean.
- Notes 950 to 1,200 words each, two worked problems, one or two figures, a comparison table, "Slips to watch for".

## Numbers
Recomputed without the course calculator: burst size and three rounds (190, 190³), induction fold, micrograph sizes
(10 mm at ×100,000 = 100 nm), volume ratio for virions in a bacterium, 2⁸ segment combinations and the two-segment case,
PFU/mL for three dishes, MOI volumes, percent reductions, case rates per million, powers-of-ten reductions. All agreed.

## Facts checked against sources
- Prion decontamination: standard steam cycles are not reliable; 134 °C for 18 minutes in a prevacuum sterilizer, or
  1 N sodium hydroxide, are the recommended options (CDC infection control for CJD; Rutala and Weber guideline; searched
  2026-12-27). The table's "share left" figures are invented to show the pattern, not quoted values.
- Phage burst sizes "around a hundred to a few hundred" and a latent stretch of roughly 20 to 30 minutes: consistent with
  published one-step growth curves for T4-like phages (latent period 25 to 27 min, burst 80 to 200).
- Virion sizes 20 to 300 nm, influenza near 100 nm, a rod 300 by 18 nm, bacterium 1,000 by 2,000 nm: textbook values.
- RNA virus copying error "about 1 in 10,000 nucleotides": the usual quoted range is 10⁻⁴ to 10⁻⁵ per nucleotide; the
  worked example uses the top of that range and says so in round terms.
- Sporadic prion disease "roughly one or two cases per million people a year in countries that look for them": stated as
  approximate; the surveillance table itself is invented.

## Decisions and open points
- Safety: disease content stays at general-college level (what the agent is, how it spreads, how it is recognized,
  treated and prevented). Nothing about producing, growing at scale, stabilizing or enhancing any agent. The prion
  decontamination material is standard infection-control guidance for instruments.
- Terms owned by later chapters were avoided: virulent, transduction, plate count, autoclave, sterilize, disinfectant,
  log reduction, D value, incubation period, incidence, prevalence, contact time, antiviral drug names, vaccine, antigen.
  Where a word was needed, it is said in plain language ("steam at 134 °C for 18 minutes", "a fall of five powers of ten").
- Three aliases I first registered clashed with other authors' text and were dropped: `monolayer` (archaeal membranes),
  `assembled` (used in two earlier virus topics), `segments` (used in chapter 1).
- Open points for a second reader: (1) the 100:1 and 20:1 particle-to-PFU ratios are plausible but vary widely by virus,
  so the wording says "often" rather than giving a rule; (2) the Baltimore material covers four routes in depth and names
  seven groups, which is the level I judged right for a general course, worth confirming against the course's scope;
  (3) the statement that negative-sense viruses carry their polymerase in the virion is given without exceptions.
- Originality: all data sets invented (four isolates, four compounds, the nursery, the surveillance years, the assay
  dilutions). The plaque-assay arithmetic and the one-step growth shape are standard methods rather than copied items;
  settings were chosen to avoid the usual textbook vignettes.
