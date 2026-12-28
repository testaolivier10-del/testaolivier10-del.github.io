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

## Independent review, 2026-12-28: **PASS**

Reviewed by someone who did not build it, against the full standard. Nothing blocks. Ten fixes were made by the
reviewer in this tool's own files; the two findings that are not this tool's are reported at the end.

**The model, recomputed from scratch.** The system was re-derived by hand from the equations in the model file's
header and solved with a separate RK4 solver (Python, step 0.005 d, a quarter of the tool's). Every row of the table
in section "The model" came back to the digit: IgM first found day 4.91, peak day 9.50 at 1:640, last found day
44.7; IgG first found day 9.4, peak day 17.87 at 1:160; a second meeting on day 120 rises fourfold in 5.31 days and
peaks 15.33 days later at 1:5120, 32 times the first, with IgM at 1:160 against 1:640; a half-matching strain peaks
at 1:2560 and rises fourfold in 5.98 days; a strain that shares nothing gives a first response again and 2.9 days of
illness. The IgM tail runs at a half-life of 5.00 days, the IgG tail at 21, and the plateau settles to 11.00 years,
as the long-lived plasma cells do. The repo's own validator re-solves with `X.der`, so it is independent of the
stepper but not of the equations; this check was independent of both.

**The sources, opened.** CDC, Manual for the Surveillance of Vaccine-Preventable Diseases, chapter 7 (measles):
IgM 1 to 4 days after rash onset, peaking in the first week, detectable 6 to 8 weeks; IgG detectable by 7 to 10 days
and peaking about two weeks in; a fourfold rise between acute and convalescent sera, the second serum taken at least
two weeks after the first. All of it as the tool states, and the tool is right to say its days run from the exposure.
Amanna, Carlson and Slifka (NEJM 2007;357:1903) carries the plateau half-lives. PMC13614601 (Bohländer and others,
PLoS One 2026) gives IgG1, IgG2 and IgG4 at 21 to 22 days and IgG3 at 7, and gives no IgM half-life; PMC6591018
gives IgM and IgA at 5 to 7 days, so the two citations were split to the claim each one carries. That paper's
authors are Baldwin, Valujskikh and Fairchild, not "Baldwin and Ochando": corrected. The Kabuga article could not be
opened, and Vaccines volume 13 is 2025, not 2026, so the year was corrected; the claim it is cited for (a fourfold
rise within the first week, IgG moving from day 6) is also carried by CDC chapter 7, which was verified.

**The eight kinds, re-solved.** 400 seeds of each kind were generated and answered again with separate code: the
ladder arithmetic, the clone arithmetic, the peaks and fourfold day read off a fresh run of the model, and an
independent reading of the one-sample and two-sample serology against the keyed answer. 0 disagreements, exactly one
correct option in every multiple choice, and no bad token in any problem. Distinct problems in 400 seeds:
firstrepeat 389, vaccine 368, fourfold 363, clone 227, howlong 207, newstrain 175, class 57, readcurve 31. The
brief's "at least 31" is right, and `readcurve` is the thin one.

**The three things this review was asked to press.**
1. *The IgM peak sits above the first IgG peak, beside "IgG is most of the antibody".* Both statements are true, of
   different quantities: the curves are two class-specific tests against this one antigen, and the notes' three
   quarters is total immunoglobulin across every antigen a person has met. The picture invited the wrong reading,
   and nothing said otherwise. A paragraph was added to "?" saying the two curves are read down their own ladder and
   not against each other, that IgM above IgG means the IgM test goes one tube further and not that there is more of
   it, and what the three quarters actually counts.
2. *Three constants are invented and named as such.* Naming them is honest, and no problem leans on them: the
   illness threshold is used only by the drawn band and the validator, never by a key, and every keyed fold change
   is a ratio in which the chosen secretion rates cancel. But the "?" line claimed they set "the height of the
   picture, not its shape", while how far the IgM line sits above the IgG line in the first week is set by the two
   chosen per-class secretion rates, and that is a shape claim. The line now says so, and says that nothing a
   question asks is read off those three numbers.
3. *The node's thirty cells.* Declared in "?", in the readout and in decision 2, with the real counts beside the
   picture and on the graph. Nothing to change.

**Vaccines.** No brand, no dose, no schedule, nothing anywhere saying what anyone should be given; "?" says once
that this is a question for a doctor, and a test enforces all of it. Checked by hand as well as by the test: nothing
to change.

**Rule 10.** Parts (a) to (d) are all there, and (d)'s four claims hold: the lymph node is drawn beside the curve,
IgM and IgG are drawn separately on a reported-titer ladder, both the day of the second meeting and how much of the
strain still matches are chosen by the student, and three of the eight kinds put real patient titers on a drawn
dilution series.

**A student who reads almost nothing, on a phone.** Upright at 390x844 the whole tool is on one screen, nothing
scrolls sideways, and the cue sits on the knob. On its side it was not: `.ab-scene{min-height:300px}` overrode
`fitHeight()`'s 230 to 240 px, so the picture stayed 300 px tall and the day knob and the cue fell below the fold at
667x375 and 800x360, clearing 844x390 (the only landscape size the sweep tries) by three pixels. A landscape media
query was added, and the knob and the cue now sit above the fold at 667x375, 800x360, 844x390, 852x393 and 932x430.
The readout and the cause line still need a scroll on a phone on its side; so do Plate Count Lab's and Growth Curve
Lab's, which both passed, because about 218 px of frame chrome sits above a 360 to 430 px viewport. That is the
frame's, not this tool's, and it is reported rather than blocked.

Driven at 390x844, 844x390, 768x1024, 1024x768 and 1440x900, light and in real dark mode (`nremt_theme`): no console
error anywhere, no sideways scroll, every tab opens and names what changed, the day knob reaches both ends with a
readable titer and a cause line that agrees with the readout at each end, and all eight kinds open with a drawn
picture and either four answers or a box, with nothing below the fold in Test yourself at any of the three sizes.

**The ten fixes made by the reviewer** (all in this tool's own files):
1. `.ab-scene` min-height gives way on a short landscape viewport, so the day knob and the cue are on the first
   screen on a phone on its side.
2. The "?" sheet says what the two curves are and are not, so IgM above IgG cannot be read as more IgM than IgG.
3. The "?" line on the three chosen constants no longer claims they touch only the height.
4. "Baldwin and Ochando" is now Baldwin, Valujskikh and Fairchild, and the two half-life sources are split to the
   claims they carry.
5. Vaccines 2026;13(1):4 is now 2025 (volume 13 is 2025), in the brief, the "?" sheet and the model header.
6. Paired samples are now 14 to 28 days apart, never 10 or 12, because the tool cites CDC's "at least two weeks".
7. The box takes a power of two. The message and the clone task both promise "a power of two or of ten is fine",
   but the shared reader `MbiGrade.readNumber` knows only powers of ten, so "2^10" was refused. A small `pow2()` in
   this tool works out `2^18`, `250 x 2^18` and `2^18 x 250` before the number is read; base ten is still the shared
   reader's. The shared reader was not touched.
8. The page's meta description is 137 characters, under the 160 `check-site.mjs` asks for.
9. The model header said a memory cell starts 1 day after the exposure where `Lm` is 1.5; the "?" sheet said "about
   1". Both now say a day and a half.
10. The uncommitted American spellings another agent had left in the working tree ("Gray", "labeled") are right and
    were kept.

Checks after the fixes: all 11 tests in `scripts/test/microbiology-tool-antibody-lab.test.mjs` pass, the 400-seed
re-solve still shows 0 disagreements and the same distinct counts, `node scripts/check-microbiology-content.mjs`
reports 0 failing, and `node scripts/check-site.mjs` no longer reports anything for this tool.

**Not this tool, for whoever owns them.** `node scripts/check-site.mjs` still fails on Plate Count Lab:
`microbiology/assets/tools/math/plate-count-lab.js:259` has "labelled", and `microbiology/tools/plate-count-lab.html`
has a 215-character meta description. And in this container the installed Playwright browser is build 1243 while the
pinned package wants 1148, so `scripts/tools-v2/antibody-lab-sweep.mjs` cannot launch as written; the page was driven
with the reviewer's own script and an explicit `executablePath`, over more sizes than the sweep tries.
