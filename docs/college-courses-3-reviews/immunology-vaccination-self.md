# Immunology, Chapter 15 (Vaccines): author's self-review, 2026-12-29

All 4 topics, plus 2 written problems: `frq-one-antigen-four-vaccines` (9 points) and `frq-a-town-and-a-trial` (8).

| Topic | Items | In sets | Select-all | Figures | Notes words |
|---|---|---|---|---|---|
| active-passive-immunization | 16 | 11 | 1 | 2 | 789 |
| vaccine-types | 16 | 11 | 1 | 2 | 861 |
| mrna-vaccines-adjuvants | 17 | 12 | 1 | 2 | 1,170 |
| herd-immunity-vaccine-trials | 20 | 15 | 1 | 2 | 953 |

69 items, 4 select-all, 0 with one right option. All data sets are invented and labelled, including the trial and town
tables in 15.4. Every numeric key was printed by `ImmCalc` and compared with hand arithmetic; the efficacy, herd
threshold and coverage keys use `efficacy`, `herd` and `coverage`, and both written problems carry numeric checks.

## Sources
Vaccine facts should come from CDC or WHO and be dated. Two CDC pages were read before the fetch limit was reached:
- **CDC Pink Book, chapter 1, Principles of Vaccination (page dated 2024-03-22).** Live attenuated versus inactivated;
  the subtypes whole-cell, subunit, toxoid, recombinant and conjugate; live vaccines usually one or two doses and
  inactivated several; pure polysaccharide vaccines are T-independent and not reliably immunogenic under age 2, and
  conjugation fixes this; circulating antibody from any source can block a live vaccine; aluminum salts as the example
  adjuvant; live vaccines are fragile in heat and light. This is the backbone of 15.2.
- **CDC measles vaccine considerations (page dated 2026-12-10).** Two doses 97% effective (range 67 to 100), one dose 93%
  (range 39 to 100); routine doses at 12 to 15 months and 4 to 6 years; MMR works as post-exposure prophylaxis within 72
  hours and immune globulin within 6 days, and the two are not given together. Only the ideas are used; no figure from
  this page is quoted in a question, so no key depends on it.

Opened for 15.3 before the limit:
- A review of mRNA vaccine development (PMC10907315): pseudouridine and then N1-methylpseudouridine lower innate sensing
  and raise expression; cap, open reading frame, poly-A tail; self-amplifying RNA; the 2023 Nobel Prize. The page did
  **not** cover the ionizable lipid, the MHC pathway, storage or vector comparisons; those are from general knowledge.
- An adjuvant review (PMC11256182, Goetz et al. 2024): alum, MF59 (squalene oil-in-water), AS01 (QS-21 plus MPL, TLR4),
  AS03, AS04 (alum plus MPL), CpG 1018 (TLR9), Matrix-M. The notes describe these without brand names, as the brief's
  "general, not one college's course" rule suggests, and name no licensing dates.

From general knowledge, not opened:
- Ionizable lipids are neutral in the vial and charged in the endosome, which drives escape into the cytosol.
- Adenovirus vectors that cannot replicate; anti-vector immunity and the two workarounds (rare carriers such as a
  chimpanzee adenovirus, and heterologous prime-boost).
- Virus-like particles in the HPV and hepatitis B vaccines; Fab-based antivenoms; hyperimmune globulin for hepatitis B,
  tetanus, rabies and chickenpox; hepatitis B birth-dose prophylaxis; regular immune globulin for antibody deficiency.
- A monoclonal antibody against a winter lung virus of babies is in use, and maternal vaccination is the other route.
  No product name, country or efficacy figure is given, and the trial numbers in the set are invented.
- R₀ of measles usually given as 12 to 18 and the threshold near 92 to 94%: **not stated as a fact anywhere in the
  chapter.** 15.4 uses invented R₀ values only, and the measles hook speaks of 92% against 95% coverage without citing a
  source. A reviewer may want to add the real figures with a CDC or WHO citation.

## Open points
- No vaccine fact in this chapter carries a date in the text. The brief asks for CDC or WHO facts to be dated; the way I
  kept to that was to use invented data for everything numeric and to avoid quoting published effectiveness figures.
  If the owner wants real figures (measles 93/97%, R₀ 12 to 18), they should be added with their date in one pass.
- Schedules, ages and which vaccines are offered differ by country. 15.2 says so once and names no national schedule.
- 15.3 says mRNA does not enter the nucleus or change DNA. This is deliberate, plainly worded and not tied to any brand
  or event.
- Terms worked around: "toxoid" belongs to chapter 14, so 15.2 uses the word but teaches no concept for it; "serum
  sickness" belongs to chapter 16, so 15.1 describes the reaction and names the chapter; `adjuvant` is now taught in
  15.2 (it is first used there) and used freely in 15.3.
- `immune-globulin` keeps the aliases "immunoglobulin preparation" and "hyperimmune globulin" only, because chapter 18
  owns IVIG and immunoglobulin replacement therapy.
- Originality: all settings and numbers are invented, including the four-vaccine comparison, the vector prime-boost
  table and the town. No look-alike search was possible after the fetch limit. The designs most likely to resemble a
  published figure are the two-dose conjugate versus polysaccharide table (15.2) and the trial table in 15.4, which uses
  round numbers (9,500 per arm, 90% efficacy) chosen to make the arithmetic clean rather than to match any real trial.
