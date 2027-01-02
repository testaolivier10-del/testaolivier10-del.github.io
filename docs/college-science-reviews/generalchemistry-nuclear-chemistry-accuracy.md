# General Chemistry, Nuclear chemistry: accuracy review

Reviewed 2026-12-28 by a reviewer who did not write the chapter. All 86 items and the written problem were solved from the questions before the keys were read.
No numeric key was wrong. One "select all" had a second defensible answer.

## Masses and binding energies
**The AME2020 table was not opened.** The IAEA and IMP hosts are blocked here, and the Argonne copy needed an approval that did not come. Used instead:
- NIST atomic masses: H-1, H-2, H-3 (3.0160492779), He-3 (3.0160293201), He-4, Li-7, C-14, Cr-52, Fe-56, Ni-62 (61.92834537), Pb-206, Pb-208, U-235, U-238. Ours agree to 1 in the sixth decimal.
- Saylor appendix I: Po-210, Rn-222, Ra-226, Co-60, Ni-60. Ours agree to 1 in the sixth decimal.
- Kr-92 91.926153 (KAERI, from the 1995 evaluation) and Ba-141 140.914404 (Wikipedia): 8.513 and 8.326 MeV per nucleon, as in our table.
- Curve: all 33 plotted points were read back from the SVG and recomputed in plain Python from NIST masses (hydrogen-1 is 0). All agree within 0.01 MeV. Ni-62 is the top, 8.795.

## Changes
- `nuclear-stability-band` figure: osmium-184 was drawn as stable. It decays (alpha, 1.1 × 10^13 years, Wikipedia). It is out, and tantalum-180m, which was missing,
  is in. The 251 marks now match Wikipedia's list of nuclides one for one.
- `nuclear-stability-s2`, question 5 and notes: counted from that list, the split is 144, 54, 48 and 5. We had 145 and 53, which another Wikipedia page prints. The key moves from
  57.8% to 57.4%, and both answers pass.
- `fission-fusion-uses-17`: "the fuel is rarer than uranium" was marked wrong, but hydrogen-3 is very rare. New distractor.
- `fission-fusion-uses` notes: "one neutron in each generation" is now one from each fission, and the long-lived heavy nuclides are no longer called pieces of the split.
- `decay-kinetics-dating` notes: the line on holding uranium ore without harm is gone (ore also holds radium and radon). It now gives the activity of a gram.
- Sources in `binding-energy` named the mass evaluation, which nobody opened. They now say "published tables".

## Could not be confirmed
- Medical half-lives, dose figures (3 mSv a year, 0.1 mSv for a chest X-ray), fuel enrichment, history dates, the 2022 laser result: general knowledge, no source opened.

## Originality
Originality was **not** searched: the session's shared web search limit (1,000) ran out before this step.

**Second pass, 2026-12-28** (replaces what is said above about searching). Web searches by setting and numbers, judged from result titles; no page opened.
- Searched: cobalt-60 problem, sewage tank, americium chain, two rock clocks, power plant, iodine-131.
- Changed: nothing.
- Kept: Power plant and iodine-131 are common types; numbers are ours.
- Still not searched: PET isotopes, potassium-40, oxygen isotopes, stable nuclides, light to heavy, wood and bone, three atoms, polonium-210, products and parent, choosing a nuclide, single items.
