# Tools v2: Organic Chemistry Acid/Base Comparator (brief and build notes)

Status file for the v2 rebuild of `ochem/tools/acid-base.html` (Premium; rollout row 30, group M). Standard:
`docs/tools-v2-standard.md`; process: `docs/tools-v2-builder-brief.md` (lean process, 2026-12-16). Plan:
`docs/tools-v2-plans/ochem-acid-base.md`. Branch `claude/tools-v2-ochem-lean1` (with the Spectroscopy Lab), cut from
`claude/tools-v2-all`. NOT merged: one independent review with an ochem accuracy check runs first.

## The one idea
**The more the conjugate base holds or spreads its negative charge, the more easily the acid gives up its proton
(the lower its pKa).** Four tabs, one factor each, in the course's ARIO order: Atom, Resonance, Induction, Orbital.

## Navigation map (written before the UI)

| Screen | What is on it | Each control: where it leads | Way back |
| --- | --- | --- | --- |
| Explore (opens here) | Purpose line and "Show me how"; four tabs (1 Atom, 2 Resonance, 3 Induction, 4 Orbital); the picture: the acid large, its acidic H a white ball on its bond, a pKa ruler at the right edge (under the molecule on a phone) with water 15.7 as a fixed landmark and this acid's marker, the series knob along the foot of the picture; the cause line under the picture | Tabs: the series of that factor (the H state is kept). Drag the H off (or press Enter on it, or tap it): the H leaves as H⁺, its bond pair stays as a lone pair, the charge glows on every atom that shares it, the cause line explains. Tap the floating H⁺ (or drag it back, or Enter): the H goes back on. Series knob (drag, arrows, Home, End): the next acid of the series morphs in place, the ruler marker slides; with the H off the new acid is shown off too. "Test yourself" (top bar): Test yourself. "?": the help sheet | Leaving the tool: the back arrow in the top bar |
| Test yourself: Compare two | "What to practice" dropdown on the stage; both acids as cards on the stage; side panel: the task with "Question n", "Which loses its proton more easily?" chips, New pair, "Pick your own pair" | A chip: the verdict and the finished card. Finished card: "Next pair" (main), "Try this pair again", "Full explanation" (the factor walk), "Quiz: 6 questions", "Read the lesson" | "Explore" (top bar), the dropdown |
| Test yourself: Rank four | The pKa line and four cards on the stage; side panel: Check order, New set | Check: the verdict and the finished card ("Next set", "Try this set again", "Full explanation", quiz, lesson) | as above |
| Test yourself: Which proton? | The molecule on the stage (tap a hydrogen); side panel: molecule picker, site chips | A site: the verdict and the finished card ("Next molecule", "Try this molecule again", "Full explanation", quiz, lesson) | as above |
| Test yourself: Which side wins? (new) | The equation drawn on the stage (acid + base ⇌ conjugate base + conjugate acid, structures), with the two pKa hidden until the answer; side panel: "Which side is favored?" chips | A chip: the arrows' lengths change to show the favored side, both pKa appear, the finished card ("Next reaction", "Try this one again", "Full explanation", quiz, lesson) | as above |
| Test yourself: Quiz: 6 questions | The page's quiz (`OchemToolQuiz`) in the side panel, the picture left free | Start, Next question, results; "Another round" | Results: "Back to <part>"; "Explore" |
| "?" help sheet | How to read the picture (glow, ruler, knob), the factor table (the old one), the rules disagree cases (ethanol against water), "pKa values are approximate", sources, "Show me how" | Show me how: closes the sheet and starts the tour in Explore | Close button or Esc |

Deep links: `?mode=rank` opens Rank four, `?mode=site` (with `m=`) Which proton?, `?a=&b=` Compare two on that pair;
no key: Explore tab 1. Every element id the old script built (`abMode`, `abCards`, `abGuess`, ...) is kept; the old
mode switch is hidden and driven by the dropdown.

## Explore design (counted at the end of the build)
- **Picture:** a lit wall (the ochem board's look, `push-board.css`), the acid as a ball and stick model with element
  colours and shading, its acidic H a white ball on its bond. With the H off: the H⁺ floats above, a pair of dots on
  the atom it left (the bond pair stays), the charge as a red glow on each atom that shares it, brightness and size
  from its share (one O; two O equal; O plus three ring C with the O largest), and one 1 to 3 word label ("− on 1 C",
  "− shared by 2 O", "− on O and 3 C"). Induction: thin blue pull arrows beside each C–Cl bond, pointing at the Cl.
  Orbital: the carbanion's lone pair drawn as an orbital lobe whose length shrinks as s character grows (sp³ 25%,
  sp² 33%, sp 50%), labelled with the hybrid. Atom: the anion's size drawn to scale down a column (F, Cl, Br).
- **Ruler:** pKa from 50 at the bottom to −10 at the top ("stronger acid" up), water 15.7 as a fixed grey landmark,
  every acid of the tab as a faint tick, this acid as the marker with its value.
- **Main control:** the H itself (drag it off); the series knob along the foot of the picture. One cue on a first
  visit: "Pull the H off" at the H.
- **Every change animated:** the H leaving and returning, the pair settling, the glow growing; a series step morphs the
  atoms (a Cl grows in, a C=O forms, the ring opens out) and the ruler marker slides with the same frame; numbers and
  the cause line wait for the end of the morph. Reduced motion: a short cross fade and the end state.
- **Cause line:** "2 Cl pull electrons → charge on O thinner → base more stable → pKa 1.29". H on: "Pull the H off →
  see where the charge goes".
- **Takeaway** at a series end: "The acid is strong when its conjugate base is happy with the charge."

## Test yourself
Compare two, Rank four and Which proton? are the old modes, unchanged in content (same ids, same records, same
analyse() reasoning). Which side wins? is new (equilibrium direction: the side with the weaker acid, higher pKa, is
favored; K ≈ 10^(ΔpKa)). The quiz is last.

## Practice depth (counted by `scripts/test/ochem-acid-base-v2.test.mjs`)
| Part | Pool |
| --- | --- |
| Compare two | 39 acids: New pair draws from 204 pairs (pKa 0.3 to 8 apart, and the four factors call them right); any of 741 by Pick your own pair, where the 143 pairs the factors get wrong say their real cause (a cation against a neutral acid, two-O resonance against atom size, what the charge spreads onto, solvation only under 2 units) |
| Rank four | 57,561 sets of four acids, every two at least 1 pKa apart |
| Which side wins? (new) | 1,306 reactions HA + B⁻ (every ordered pair of the 39 acids at least 2 pKa apart) |
| Which proton? | 14 molecules, 32 sites (6 added: lactic acid, propargyl alcohol, ethanolammonium, 2-mercaptoethanol, serine, aspartic acid). Real measured values cannot be generated, so this part stays a curated set |
| Quiz | 542 pairs at least 1.5 pKa apart that the factors call right |

## Sources
OpenStax *Organic Chemistry* 2.8 (pKa table), 9.7 (alkyne acidity: ethylene 44, acetylene 25; methane about 60) and
20.4 (substituent effects, distance falloff: 2-, 3- and 4-chlorobutanoic acids 2.86, 4.05, 4.52; acetic acid 4.76);
LibreTexts Organic Chemistry, acidity of organic compounds; Klein, *Organic Chemistry*, chapter 3 (ethane 50, the
course's table). Amino acid values: Lehninger tables (serine 2.21, 9.15; aspartic acid 1.88, 3.65, 9.60). Propargyl
alcohol 13.6, ethanolammonium 9.50, 2-mercaptoethanol thiol 9.6, lactic acid 3.86: standard tables; alcohol O–H in the
new molecules given as approximate (shown with a tilde).

## Checks
Sweep `scripts/tools-v2/acid-base-sweep.mjs` at all ten widths, light and dark: 41 states and about 425 checks per
width and theme, 0 failures on the final runs. Content tests `scripts/test/ochem-acid-base-v2.test.mjs`; check-site,
check-weight, build-tool-pages --check pass; check-tool-use (local copy with both tools) reports one of each event.

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. No hydroxide in Explore: the plan drew one beside the acid, but showing hydroxide take the H off ethane (pKa 50)
   would teach the wrong equilibrium. The H is lifted off by the finger; equilibrium direction is its own Test yourself
   part (Which side wins?).
2. The pull distance does not grow with pKa (the plan's idea): a harder pull is not what a pKa means. Every acid lets go
   at the same distance; the glow and the ruler carry the difference.
3. The Atom series runs across a row (C, N, O, F) then down a column (Cl, Br) on one knob, the cause line saying which
   rule applies (electronegativity across, size down).
4. Induction adds 3-chloropropanoic acid (4.0) between acetic and chloroacetic acid so distance falloff is on the same
   knob.
5. Which side wins? is new; Which proton? gains six molecules.
6. The old score pill is gone; each part counts its question ("Pair 3", "Reaction 2", "Molecule 4 of 14").

## Review 1 (2026-12-17, BLOCK) and the fixes
Which side wins? now says the weaker acid's conjugate base ends up protonated; New pair and the quiz draw only pairs the
factor walk calls right, and a wrong call (Pick your own pair) names its real cause; each pair's reason is the deciding
factor's text, not the acid's own blurb; nitromethane's charge sits on its O (carrier); aspartic acid's side chain is one
carbon further; glycine's COOH leaves the neutral zwitterion. Should fixes: the hint sits in the side panel before an
answer (Compare two, Which proton?), a wrong finished card has no green check (frame: `done({ tone: 'bad' })` in
`assets/course/tool-studio.js`), Which side wins? stays on one row on a desktop, the knob's end stops clear their tick
names, the desktop ruler says "↑ stronger acid", alkynes drawn straight. Sweep: deep links checked (`?mode=rank`, `site`,
`side`, `?a=&b=`). Tests for each content fix.

## Open points
In `docs/ochem-needs-author.md` under "ab-v2".
