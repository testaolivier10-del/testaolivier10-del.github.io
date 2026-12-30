# Nutrition chapter 2, diet-planning: second reader (2026-12-30)
136 items worked through (`dietary-reference-intakes` with its keys in view, the other seven topics before the keys); all numeric and setup keys and every listed mistake value worked again in plain Python. No wrong key; one wrong table value. 10 figures looked at: no change. Both written problems worked through.

## Dietary Guidelines numbers (done first)
- **2025-2030**, read in two copies of the PDF (New Mexico State Extension, foodpolitics.com), with AAFP and Harvard as a check. All match: protein 1.2 to 1.6 g per kg; saturated fat 10% or less; sodium under 2,300 mg from 14; added sugars none recommended, 10 g a meal; 3 dairy, 3 vegetables, 2 fruit, 2 to 4 whole grains at 2,000 kcal; no alcohol number.
- Children: the guidelines say avoid added sugars from birth to 4 and recommend none at 5 to 10. "None through age 10" is a fair short form.
- **2020-2025**: sugars under 10% from age 2 and none before, saturated fat under 10%, sodium, 2 and 1 drinks: read on dietaryguidelines.gov. Low-fat dairy and December 2020: Harvard Health and the FDA Law Blog. The PDF itself did not open. "Protein followed the RDA and AMDR" is from memory.
- Servings at 2,000 and 2,800 kcal and the serving sizes: match the CACFP copy of the USDA and HHS table.
- Harvard's day (17 g dairy, 7 g butter, 2 g olive oil, 22 g limit): matches; the source line now names Harvard alone.
- The official file (realfood.gov) was not opened.

## Changed
- `dietary-reference-intakes` table: the magnesium EAR for women of 19 to 30 was 265 mg, the value for 31 to 50. It is 255 (Health Canada table). No key used it.
- `nutrient-density` 7 asked for a number that the lesson figure prints (6.5). It now asks for the ratio of bread to potato (3.1).
- `nutrient-density`: salmon and eggs were named as foods of high energy density; they are in the middle. Nuts and seeds stay.
- `amdr` 9: two mistakes had the same value, 360, so the second message never showed. One message now covers both, and 90 (grams) is new.
- `frq-hostel-breakfast-bar` a: the listed mistake is 365, not 369.
- `world-eating-patterns` 6: "several clinics", not "one clinic" (Harvard page on PREDIMED).
- `label-claims`: the white bread in the "healthy" table is fortified (FDA). Question 13 asked for the one that "helps most" and also "select all": reworded.
- `nutrition-facts-label` notes: "the last four" are the vitamins and minerals that a label has to show; fiber has to be there too.
- Plural wording for "Select all that apply": `food-group-plans` 15, `nutrition-facts-label` 15.

## Read on a page as well
DRI values and AMDRs (National Academies, Appendix J; its summary gave 350 for the magnesium EAR of young men, Health Canada gives 330, which fits the RDA of 400). PREDIMED. FDA "healthy" examples and the 5 g limit for grains. Front label: a trade page of May 2026 still calls it a proposal.

## Could not be confirmed (from memory, nothing opened)
Daily Values and claim cutoffs (they fit what I know); compliance in February 2028; law of 1990 and first edition 1980; pyramid and plate dates; Canada 2019; WHO limits; food values in worked problems; front label status after May 2026.

## Not done
No search for lookalikes. 9 WebSearch calls (one over the limit of 8), 20 WebFetch. `college_overlap.py`: stock wording only.
