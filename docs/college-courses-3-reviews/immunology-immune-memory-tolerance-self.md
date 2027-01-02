# Immunology, Chapter 12 (Memory, tolerance and regulation): author's self-review, 2026-12-29

All 8 topics, plus 2 written problems: `frq-the-second-time-around` (9 points) and `frq-why-nothing-happens` (8).

| Topic | Items | In sets | Select-all | Figures | Notes words |
|---|---|---|---|---|---|
| immune-response-timeline | 18 | 13 | 1 | 2 | 907 |
| memory-t-cells | 17 | 11 | 1 | 2 | 789 |
| memory-b-cells | 18 | 13 | 1 | 2 | 801 |
| trained-immunity | 17 | 12 | 1 | 2 | 881 |
| immunity-across-life | 18 | 13 | 1 | 2 | 891 |
| peripheral-tolerance | 17 | 12 | 1 | 2 | 912 |
| regulatory-t-cells | 18 | 13 | 1 | 2 | 842 |
| neuroimmunology | 17 | 12 | 1 | 2 | 935 |

140 items, 8 select-all, 0 with one right option (worth adding in a later pass: the brief asks for about one in four).
Every data set is invented and labelled. Every numeric key was printed by `ImmCalc` and read against the arithmetic in its
explanation, which was done by hand. Both written problems have a numeric check part that was recomputed the same way.

## Sources used while writing
The web fetch limit was reached early in this chapter and the owner was asleep, so most of what follows was **checked by
search result text only or written from general knowledge**. Nothing in the chapter depends on a number that a reviewer
cannot redo. The list below is deliberately long so that the reviewer knows where to look.

Opened before the limit (WebFetch returns a summary, not the page):
- CDC measles vaccine considerations page (dated 2026-12-10): one dose 93% effective, two doses 97%; MMR within 72 hours
  of exposure, immune globulin within 6 days, not together. Used in chapter 15, not here.

Seen only as a search result title or snippet (treat as unconfirmed):
- Hammarlund et al. 2003, *Nature Medicine*, duration of antiviral immunity after smallpox vaccination: antiviral T cells
  with a half-life of about 8 to 15 years, antibody stable for decades. Used as the hook of `memory-t-cells` ("halved
  every 8 to 15 years", "75 years"). **The number a reviewer should check first.**
- Amanna, Carlson and Slifka 2007, antibody half-lives to common vaccine antigens. Not quoted; it only shaped the claim
  that antibody can be found decades later.
- Transplacental IgG transfer review (PMC7516031): transfer rises steeply in the third trimester, term babies can exceed
  the mother's level. Both statements are in `immunity-across-life` and were not read in full.
- 2025 Nobel Prize in Physiology or Medicine for regulatory T cells (Brunkow, Ramsdell, Sakaguchi). The chapter says the
  1995 CD25 depletion work and the gene behind it won the 2025 prize; the prize year and subject come from the search
  result, and the existing course page `history-of-immunology` already states it.
- FDA approval of a vagus nerve stimulation device for rheumatoid arthritis in the United States in 2025 (Healio,
  Epocrates, FDA P240039 in the result list). `neuroimmunology` says "one was approved in the United States in 2025".

From general knowledge, not opened (short list, as the brief asks):
- T cell expansion of 1,000 to 10,000-fold and contraction to 5 to 10%; memory precursor cells keep IL-7 receptor.
- Central, effector and resident memory markers (CCR7, CD45RA/CD45RO, CD103, S1P receptor); parabiosis as the test for
  residence.
- Trained immunity: beta-glucan and BCG, H3K4me3 and H3K27ac, shift toward glycolysis, training of marrow progenitors,
  endotoxin tolerance. The mixed results of BCG trials are stated as mixed, with no figure given.
- IPEX and scurfy; FOXP3 on the X chromosome; Helios as a marker enriched in thymic regulatory T cells (stated as
  "mostly", which is how the literature puts it).
- The inflammatory reflex: vagus, splenic nerve, noradrenaline, ChAT-expressing T cells, α7 receptor, less TNF. The text
  says the anatomy between vagus and splenic nerve is still argued over.

## Open points
- **Smallpox T cell half-life (8 to 15 years)** and the "75 years" in the hook of 12.2: title-level evidence only.
- The 2025 Nobel sentence in the hook of 12.7 should be confirmed against `history-of-immunology`, which already lists it.
- The 2025 US device approval in 12.8 is named without a product name and should be checked or softened.
- Terms I had to work around, because a later topic owns them: "regulatory T cells" in 12.6 (a declared preview box plus
  plain words), "live vaccine" in 12.4 and 12.5 ("a vaccine made of a weakened microbe"), "adjuvant" and "correlate" in
  12.5, "original antigenic sin" and "imprinting" in 12.3 (chapter 14 owns them; the effect is described and the chapter
  named), "blocking antibody" in 12.7 (chapter 17 owns it).
- Concept id note: 12.3's concept is `memory-b-cell` (term "memory B cell subset") because `immune-evasion` in chapter 14
  already depends on an id of that name. If the reviewer prefers, rename both together.
- `trained-immunity` is the thinnest topic in the outline's own judgment. The notes say plainly which part is solid
  (laboratory) and which is argued over (trials in people).
- Originality: settings, numbers and organisms are invented. The designs that could resemble published work (parabiosis,
  CD25 depletion transfer, suppression assay with blocking antibodies, the four-fate T cell table) are classic designs,
  not classic data sets; no web search for look-alikes was possible after the limit. A reviewer with searches left should
  check the parabiosis table in 12.2 and the CD25 depletion table in 12.7 first.
