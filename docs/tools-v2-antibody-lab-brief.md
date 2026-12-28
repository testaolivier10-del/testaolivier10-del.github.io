# Antibody Lab (Microbiology, `antibody-lab`)

Premium. Topic `immune-memory`, also `antibodies`, `vaccines`, `antigens-lymphocytes`.
Files: `microbiology/assets/tools/antibody-lab.js` and `.css`, `microbiology/assets/tools/math/antibody-lab.js`,
`microbiology/data/tools/antibody-lab.json`, `scripts/lib/microbiology-tool-checks/antibody-lab.mjs`,
`scripts/test/microbiology-tool-antibody-lab.test.mjs`, the builder's own check
`scripts/tools-v2/antibody-lab-sweep.mjs`, the cover `assets/covers/tools/microbiology/antibody-lab.svg`.

**The one idea.** The second answer to the same antigen is faster, larger and mostly IgG, because the memory cells
are already there.

## Rule 10: the best existing versions, opened and used

**(a) What was opened and used.**
1. **HHMI BioInteractive, "The Immune System"** (`media.hhmi.org/biointeractive/click/immune-system/`). Clicked
   through the whole Immune Response timeline, from "2 hours: First responders" to "Secondary immune response", and
   answered its question.
2. **heyprof, "Immunological memory: primary and secondary response"** (`heyprof.app/en/demo/immungedaechtnis-kurve`).
   Ran a first exposure, waited out the primary response, then triggered the second exposure and watched the curve.
3. **SciSim, "Antibodies & the Immune Response"** (`scisim.org/sims/biology/antibody_immune`). Used its shape-match
   slider and its primary-versus-secondary graph. Its 3D view needs WebGL, which the cloud browser does not have, so
   only the graph and the controls were used. It reads as one of a mass-produced set (56 biology simulations of the
   same shape, an "Ask AI" widget), so it was treated as a weak reference.
   HHMI's older Virtual Immunology Lab (the ELISA one) is Flash and could not be opened at all.

**(b) What is smart in them.**
- HHMI: a timeline with real clock times, so "a week" stops being a word; glossary terms inline as buttons; one
  "What do you think?" question on each page.
- heyprof: one curve on a real axis of days with the lag phase marked and named, the two peaks labelled where they
  happen, a "Different pathogen" button that shows a new antigen getting a primary response again, and a speed
  control with step-by-step playback.
- SciSim: a single slider for how well the antigen fits, with a threshold below which nothing binds.

**(c) What is confusing, missing or annoying.**
- All three draw the y axis as "relative amounts" with no units and no numbers, so "ten to a hundred times higher"
  never becomes something a student can read off or compute. heyprof's y axis label is clipped to "Antibo".
- All three draw one curve, or a bundle of unlabelled ones, so IgM against IgG is invisible: the class switch, which
  is the reason the second response is different, is only told in prose.
- None lets the student change anything that matters. heyprof has two buttons; HHMI is pages you click through.
- A new strain is all or nothing: nothing shows a strain that only partly matches, which is the case that explains
  why some vaccines are remade and others are not.
- Nothing connects any of it to what a laboratory actually reports. A student meets this material again as a pair of
  titers on a patient's result, and no existing tool prepares them for that.
- heyprof's control panel floats over the plot and covers the y axis.

**(d) What ours does better, in one sentence.** Ours puts the cells that explain the curve next to the curve, draws
IgM and IgG separately on a real titer scale, lets the day of the second meeting and how much of the strain still
matches be dragged and chosen, and then asks the student to read real patient titers off a drawn dilution series.

## What the student does

Three tabs, one main control each.

| Tab | Purpose line | Main control |
| --- | --- | --- |
| First meeting | What happens the first time an antigen arrives? | the day knob, dragged along the time axis |
| Second meeting | What is different the second time, and why? | the day knob, plus a second knob on the axis for the day the antigen comes back |
| Vaccine or a new strain | What does a vaccine do, and what if the strain has changed? | "What arrives": the same strain, a booster dose, a strain that half matches, a new strain (with a quiet second control for whether the first meeting was an infection or a vaccine) |

The picture: one lymph node cut open on the left (a canvas through `LevlFx.canvas`, so the cells drift, the clone
really divides in two, plasma cells really stream antibody out towards the blood), the IgM and IgG titers on log
paper on the right, a violet dashed line at each meeting, and a soft red band along the foot for the days the person
is ill. The readout beside the node gives the IgG titer, the IgM titer and the memory-cell count; the cause line
under the picture names the three steps for whatever the knob is on.

## Test yourself

Eight kinds, all generated, each with its own picture.

| Kind | What it asks | Picture |
| --- | --- | --- |
| `firstrepeat` | two samples' IgM and IgG: a first meeting, a repeat, an old one or nothing | three rows of a dilution series, the last positive tube marked with its titer |
| `howlong` | one sample: how long ago was the meeting | two rows of the same series |
| `fourfold` | paired samples: how many times higher, and does it count | two rows of the same series |
| `vaccine` | what a vaccine would have done; passive antibody; a booster after years; a vaccine given two days before travel | the three curves |
| `readcurve` | read the day of the second meeting, the fold change, the lag, the class | the real stage, with the flask the question describes |
| `newstrain` | what a part-matching strain does; why influenza vaccines are remade; what share of the memory fits | the three curves, or the strain's surface patch by patch |
| `class` | which of the five classes, three framings, twenty prompts | the five classes drawn to the same scale on five cards |
| `clone` | clonal expansion: cells, starting cells, rounds | the node with the clone drawn round by round, counts exact |

Every type gives at least 31 different problems in 400 seeds (most give 200 or more).

## The model (`MbiMath.antibodyLab`)

Nine compartments stepped every 0.02 days: antigen, responding cells from naive cells and from memory cells, the
plasma cells making IgM and IgG, long-lived plasma cells, memory cells, the two antibody levels, and the antibody
that was already there when the current antigen arrived. A naive cell is switched on 4 days after an exposure and a
memory cell after 1.5; each then divides every 12 hours for a burst of 6 days and goes on making plasma cells after
it. Antibody units are chosen so that 1 unit is a reported titer of 1:10.

Two parts of the model are worth naming because they are what make the second meeting behave:
- **Only antibody that binds this strain clears it.** The antibody already in the blood counts in proportion to the
  match; everything made since the exposure counts in full. Without this a strain that shares nothing would be
  cleared by antibody that cannot touch it.
- **Antibody already there hides the antigen from naive cells**, so a repeat makes little new IgM.

What the model produces, and the source each number answers to (all of it in the tool's "?" sheet):

| | Model | Source |
| --- | --- | --- |
| IgM first found, first meeting | day 4.9 | CDC surveillance manual ch. 7: IgM appears in the first days |
| IgM peak / gone | day 9.5, 1:640 / day 45 | CDC: peaks in the first week, found 6 to 8 weeks |
| IgG first found / peak | day 9.4 / day 17.9, 1:160 | CDC: detectable 7 to 10 days, peaks about two weeks in |
| Second meeting, fourfold rise | 5.3 days | anamnestic response = fourfold by week 1 (Kabuga, Vaccines 2026;13(1):4); CDC: as early as 6 days |
| Second peak | day 15.3, 1:5120, 32 times the first | the course notes: 10 to 100 times higher |
| IgM at the second meeting | 1:160 against 1:640 | the course notes: a second response is mostly IgG |
| Half-matching strain | peak 1:2560, fourfold in 6.0 days | between the two, by construction |
| Strain that shares nothing | a first meeting again, and an illness again | |
| Plateau after a response | falls with an 11-year half-life | Amanna, Carlson and Slifka, NEJM 2007;357:1903 (tetanus 11 y, diphtheria 19 y, varicella ~50 y, measles and mumps >200 y) |
| Serum half-lives | IgM 5 days, IgG 21 days | PMC6591018; PMC13614601 |
| Cells that fit a new antigen | 200, dividing every 12 hours | the course notes, Antigens and lymphocytes |

The CDC days are counted from the rash and the model's from the exposure, so the model runs a few days behind them;
the "?" sheet says so. Chosen for this tool, not measured: how many cells answer per unit of antigen, how much
antibody one plasma cell makes, and the antigen level that counts as an illness. They set the height of the picture,
not its shape, and the "?" sheet says that too.

The validator re-solves the whole system with its own RK4 solver at a quarter of the step (worst disagreement 0.1%)
and re-checks every row of that table, as well as 2,400 generated problems solved again with separate code.

## Decisions made for the owner (each is one line in `docs/tools-v2-owner-log.md`)

1. The y axis is a reported titer on a two-fold ladder (1:10 to 1:20,480), not an abstract "amount". It makes the
   fourfold rule two rungs, and it is what a student will see on a real result.
2. The node draws thirty cells whatever the real numbers are, and shows one green cell as soon as a single cell has
   been selected, so a rare cell can be seen. The exact counts are in the readout and on the graph, and "?" says so.
3. Affinity maturation is left out of the picture: the antibody here gets more plentiful, not better. It is covered
   in the notes, and drawing both at once would have made the curve mean two things.
4. T cells are not drawn. The one idea is why the second answer is faster and larger; adding helper T cells to the
   node would have doubled what is on screen without changing the curve.
5. An illness is drawn as a band of days when the antigen is above a chosen level. It is the only way the tool shows
   that the curve matters, and "?" says plainly that when a real person falls ill depends on far more than this.
6. No vaccine is named by brand, no schedule is given, and nothing anywhere says what anyone should be given. The
   tool says once, in "?", that this is a question for a doctor. A test enforces all of it.

## The builder's own check

`node scripts/tools-v2/antibody-lab-sweep.mjs /tmp/prev-antibody-lab --shots <dir>` drives the real page at 390x844,
844x390, 768x1024, 1024x768 and 1440x900, in light and dark, and once with motion off. It checks: no console error;
nothing out of the stage and no sideways scroll; every tab opens and the day knob reaches both ends with a readable
titer and a cause line at each; the drawn curve within 0.02 in log10 of the model; all eight question types open with
a drawn picture, a question and either four answers or a box; and that a wrong answer does not drop the keyboard
focus. It unlocks only its own throwaway copy of `premium.js`, never the repo's.

Last run: no problems at any of the ten combinations.
