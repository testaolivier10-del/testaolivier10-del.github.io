# Microbiology Chapter 3, Eukaryotic microbes: author's self-check

Topics written (4): `fungi` (20 items), `protozoa` (19), `algae-slime-molds` (19), `helminths` (19). 77 items in all.
Written problem: `frq-camp-water-outbreak` (8 points, camp drinking water and a lake advisory).
Figures (7, all drawn in code): fungal-body-plans, thermal-dimorphism, trophozoite-cyst-cycle, protozoan-movement,
lake-bloom, slime-mold-stages, two-host-cycle, worm-eggs-scale.

## Counts per topic
- Items 19 to 20; apply or analyze above 60%; problems above half; 40%+ in sets of 3 to 5; two select-all items each,
  keys at most half the options. `check-microbiology-content.mjs --topic <id>` ok for all four; `check-microbiology-map.mjs` clean.
- Notes 900 to 1,150 words each, two worked problems, one or two figures, a comparison table, "Slips to watch for".

## Numbers
Every numeric and setup key was recomputed in plain Python without the course calculator (percent removal, per-liter
counts, parasitemia, mean egg counts, share ratios, hyphal extension, 4-hour yeast counts, oxygen drops). All agreed.

## Facts checked against sources
- WHO intensity classes for *Ascaris*: light 1 to 4,999, moderate 5,000 to 49,999, heavy 50,000+ eggs per gram
  (searched 2026-12-27; WHO thresholds as reported in the parasitology literature). Used as a threshold in a stimulus; the
  counts themselves are invented.
- Chlorine tolerance of protozoan cysts at drinking-water doses, filtration and boiling as the effective steps: standard
  public-health guidance.
- Roundworm egg output "on the order of 200,000 eggs a day" for one common species: stated as an order of magnitude.
- "Phytoplankton produce about half the oxygen released each year, by most estimates": sources give 50% to 80%, so the
  text says "by most estimates, about half".

## Decisions and open points
- Chapter 1 already owns the concepts `protozoan`, `alga`, `helminth` and `fungus`; my first drafts registered duplicates
  and they were removed (commit "concepts chapter 1 already owns dropped"). My topics teach the next layer down
  (hypha, mycelium, trophozoite, cyst, bloom, definitive host, and so on).
- Words owned by later chapters were avoided on purpose: generation time, fermentation, prevalence, incidence, reservoir,
  disinfectant, agar, photosynthesis. That makes a few sentences longer than they would otherwise be.
- Open point for a second reader: the oxygen figures in the pond set are invented but chosen to match the size of swings
  reported for eutrophic ponds; worth a sanity check by someone with limnology background.
- Originality: every data set is invented (camp, nursery, village survey, two flasks, soil isolates). None was taken from
  a textbook or question bank; the settings were chosen to avoid the standard ones (Giardia case vignette, maize mold
  plates, the usual malaria smear question).
