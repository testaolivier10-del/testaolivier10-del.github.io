# Immunology, Chapter 20 (Tumors and immunotherapy): author's self-review, 2026-12-29

All 6 topics, plus 2 written problems: `frq-why-the-tumor-came-back` (9 points) and `frq-four-ways-to-treat-one-tumor` (8).

| Topic | Items | In sets | Select-all | Figures | Notes words |
|---|---|---|---|---|---|
| tumor-antigens-surveillance | 18 | 15 | 2 | 2 | 935 |
| tumor-immune-evasion | 18 | 13 | 2 | 2 | 915 |
| therapeutic-antibodies | 18 | 12 | 2 | 2 | 875 |
| checkpoint-inhibitors | 17 | 11 | 2 | 2 | 882 |
| car-t-cells | 17 | 13 | 2 | 2 | 1001 |
| cancer-vaccines-cytokines | 17 | 12 | 2 | 2 | 953 |

105 items, 12 worked problems, 12 figures (each looked at as a PNG and redrawn where labels collided). Every numeric and setup key was
printed from its recipe and read against the arithmetic in its explanation. Each topic passes `check-immunology-content.mjs`.

## Sources opened (WebFetch returns a page summary, not raw text)
- Checkpoint drugs and first approval years (ipilimumab 2011, nivolumab and pembrolizumab 2014, atezolizumab 2016, relatlimab 2022): PMC11008728 table 1.
- CheckMate 067 ten-year results (945 people, 43/37/19% alive, serious events 63/25/30%): OncLive report of Wolchok 2024 (NEJM). Also used as a sourced data set.
- Mismatch repair deficient tumors, 86 people, 46 responses, 18 complete, ~1,700 against ~70 mutations, May 2017 approval: Memorial Sloan Kettering page on Le 2017.
- Immunoediting, RAG2 and STAT1 mice, ~40% of tumors from mice without lymphocytes rejected: PMC1857231 (Dunn/Schreiber review); Shankaran 2001 abstract (PubMed 11323675).
- Cancer after transplant, 175,732 transplants, SIR 2.10, lymphoma 7.54, liver 11.56, kidney 4.65, lung 1.97: Engels 2011 (PubMed 22045767). Sourced data set.
- HLA loss of heterozygosity in 40% of non-small cell lung cancers: McGranahan 2017 (PubMed 29107330).
- Antibody formats and first approvals (muromonab 1986, rituximab 1997, trastuzumab and infliximab 1998, adalimumab 2002, omalizumab 2003, tocilizumab 2010, brentuximab vedotin 2011, blinatumomab 2014): table 1 of J Biomed Sci 2019 (s12929-019-0592-z). 159 US antibody approvals to end of 2024, 14 bispecific, 13 conjugates: PMC12454936.
- CAR structure, costimulatory domains, antigen escape shares, CRS and neurotoxicity ranges, secondary T cell malignancies (at least 22 of more than 27,000): PMC11808657. Approved products and the two-week monitoring rule: AACR blog 2026-07-29 and the FDA REMS removal notice of 2025-06-26.
- Tecelra (MAGE-A4 TCR-T), 2024-08-02, 19 of 44 responded; Amtagvi (TIL), 2024-02-16, first cell therapy for a solid tumor: cancer.gov blogs.
- CAR T in autoimmune disease: miv-cel (CD19) accepted for review 2026-12-15, decision due 2027-06-15, none approved yet: NeurologyLive, BioSpace.
- INTerpath-001 (intismeran autogene, up to 34 neoantigens, 1,137 people, 82.2% against 70.0%, 14.2% against 13.4%): Healio 2026-10-23; priority review and June 2027 decision date: OncLive 2026-12-22. Sourced data set.
- HPV vaccine in Sweden (1.7 million women, 19 against 538 cases, 63% lower overall, 88% for those vaccinated before 17): cancer.gov blog and Karolinska news on Lei 2020. Sourced data set.
- IL-2: approvals 1992 and 1998, melanoma 16% response with 6% complete in 270 people; capillary leak: oncodaily drug page. Nogapendekin alfa with BCG, 2024-04-22, 77 people, 62% complete response: FDA approval notice.
- Sipuleucel-T, 512 men, 25.8 against 21.7 months, HR 0.78, no change in time to progression: PubMed 20818862. Immune-related adverse events (colitis 11.3% with ipilimumab against 2.2% with nivolumab, hypophysitis, thyroid, myocarditis rates, steroids and infliximab): PMC7359990.

## From general knowledge, for a reviewer to check
Prehn and Main style transplant protection experiments (chapter 20.1 set is modelled on that design, numbers invented); MAGE first described 1991; Coley 1891; Eshhar's first chimeric receptors; nude mice and the 1970s setback; the renaming of antibody drugs (-tug, -bart, -mig) after 2021; IDO and tryptophan; the donor-derived melanoma after transplant (told as a type of case, not a named report); IL-2 receptor half-filling levels used in the worked problem.

## Open points
- Everything in this chapter moves fast. Each approval or application is dated in the text ("at the end of 2026"), so a later reviewer can see what to refresh. Three claims are time-stamped and will need checking: no CAR T approved for a solid tumor, none approved for an autoimmune disease, and intismeran autogene not approved.
- Books split tumor antigens either into four groups (used here) or into tumor-specific against tumor-associated. The notes say so in one line.
- `cytokine storm` is chapter 3's term, so 20.5 uses "cytokine release syndrome" only in the plain sense and leans on 3.6. `regulatory T cell` belongs to 12.7 and is used as a named term there; here it appears in options and figure labels as Treg with a plain-words gloss, which the order check accepts because 12.7 was already written.
- `preventive-cancer-vaccine` first depended on a chapter 15 concept id that does not exist in the map; it now depends on `viral-tumor-antigen` only. Chapter 15 (vaccines) was not written when this was built, so if it later claims "adjuvant", "live vaccine" or "efficacy", rerun the order check on 20.6.
- Chapter 19 (transplants) was also unwritten. 20.1 uses the transplant cancer study and 20.5 lymphodepletion without leaning on its terms.
- Originality: searched the web for the melanoma 10-year trial, the mismatch repair study, the Swedish HPV study, the melanoma mRNA vaccine trial and the immunoediting transplant experiment, and used them as sourced data rather than as invented sets. The invented sets (four built receptors, three biopsies, three relapses, four versions of one antibody, four proteins in four tissues, three local treatments) were not searched one by one.
