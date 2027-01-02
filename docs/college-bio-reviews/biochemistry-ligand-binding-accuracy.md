# Biochemistry, Ligand binding: independent accuracy review (2026-12-27)

86 items, notes, lessons, glossary, 10 figures and 2 written problems. Solved without keys first; numbers redone in plain Python.
**Wrong keys: none.** Two items had a flawed or second defensible answer (below). Content and map checks clean.

## Changes
- `binding-equilibria-8`: asked about the "preference" of a compound, which the notes define as a ratio of Kd values. That ratio does not
  change, so "stays the same" was defensible. It now asks about the gap in how full the two proteins are.
- `myoglobin-hemoglobin-17`: the key said oxygen moves from one protein to the other "at 15 mmHg". At one shared pressure nothing moves.
  The option now says that protein 1 is fuller.
- `binding-equilibria-15`: new numbers (9.0, 2.0 and 8.0 µM; Kd 1.0). A CMU problem set also uses 10 µM protein in a dialysis bag, and with
  the old numbers half the sites were full, so the Kd could be read off without the method.
- `bohr-effect-bpg-8`: explanation now says why the shift stops helping (loading falls about as much as unloading improves). With the set's
  numbers the total delivered is 22.4% and 23.1%, so the shift does not lower delivery.
- Figure `binding-equilibria-sites`: showed 14 free ligand dots at Kd/9 and 4 at Kd, the reverse of the idea. Now 1, 4 and 26.
  Caption says the dots are not to scale; alt text and `<desc>` updated.
- Lesson `cooperativity`: hook claimed "nearly empty to nearly full" for a twofold change. Even with n = 4 it is about 20% to 80%.
- Notes `hemoglobin-variants`, voxelotor: now has the 2024 withdrawal, the EU decision and the US withdrawal of approval.

## Voxelotor status (checked)
- US: approval withdrawn 30 November 2026 (Federal Register 2026-24166, govinfo.gov). Reason: benefit does not outweigh pain crises and death.
- EU: suspended after the CHMP advice of 26 September 2024; CHMP kept it on 16 October 2025; Commission decision 9 December 2025 (EMA page).
  The EMA page says suspended, not withdrawn.

## Checked in sources opened
- Kempsey, Kansas, methemoglobin under 2%, over 1,000 variants: PMC3579210. Fibers of 14 strands: PMC5437829.
- βVal6 pocket, BPG residues Lys82, His2, His143: LibreTexts, Roosevelt BCHM 355. 7.74 million people (2021): PubMed 37331373.
- About 100,000 people in the US, December 2023 approval, higher HbF: FDA press release. Red cell life under 20 days against 120: WSU handout.
- Turn of about 15° between the αβ pairs: Tymoczko 3e, section 9.3.
- Free heme prefers CO about 20,000 times and sperm whale myoglobin about 25 times: PMC2376230.

## Could not be confirmed, or sources differ
- Iron out of the plane: 0.4 Å in BioNumbers 104201 (from Fermi and Perutz, 1984), 0.2 Å in LibreTexts. We keep 0.4.
- Delay of fibers: PMC5437829 gives about the 30th power. Our set and notes use the 20th and call it a model.
- From memory: P50 near 12 mmHg without BPG, Bohr slope 0.48, avidin 10^-15 M, Hb Kansas P50 near 70, BPG near 5 mM, CO2 shares.
- The two gas constants in `myoglobin-hemoglobin-s2` (marked invented) look close to published His64Leu values; no table was found.

## Originality
Searched: variant with a changed αβ contact (written problem), dialysis bag. The HbA and HbF with and without BPG set shares its theme with
common textbook problems; the numbers and tasks are ours. The other sets were not searched.
