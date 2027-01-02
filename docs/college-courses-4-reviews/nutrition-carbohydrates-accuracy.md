# Nutrition chapter 4, carbohydrates: second reader (2026-12-30)
187 items solved without their keys, then compared: no wrong key. Numeric keys worked again in plain Python (see the chapter 3 report). 12 figures looked at, and two of them measured.
Content check, order check, `checkFrq` and the term scan: clean. Searches and pages are shared with chapter 3.

## Changed: food values
- `fiber` set 1: beans, pear and almonds agree with the Dietary Guidelines food table (USDA data, 2019), and the rice fiber fits the USDA list per 100 g. Energy of rice and chicken was not found. The source line now says which is which.
- `carbohydrate-intake` set 1 (three flours): all 12 values match a table on another site that names no source, and 7 of the 8 for whole and enriched flour fit a paper's table (PMC2743277; its fiber is rounded up). No USDA page was read, so the line is now "Based on USDA food table values, rounded".
- `glycemic-response` set 1: nobody opened the carbohydrate column. It is now "typical values, rounded".
- `fiber` notes: "about 16 g" is the author's reading of the survey tables, and the page says so now.

## Changed: other
- `sweeteners` lesson: "trials show a small gain over sugar" for weight read as weight gain. The same in `carbohydrate-intake` 17 ("small gains in cholesterol and weight"). Both reworded.
- `blood-glucose` 11: a caller with 310 mg/dL who missed insulin. The explanation now says that this needs medical help the same day.
- `sweeteners` 17: "Select all that apply" question worded for one answer. Reworded.
- `sweeteners` notes: maltitol at 3 kcal per gram is Health Canada's value, and US tables are lower (from memory). Marked as the value taken here.
- `carbohydrate-intake` figure: three dips add up to 34 minutes, not 40, and the ratio is 3.4, not 3.2. Label "about 35", alt text "more than 3 times".
- `glycemic-response` figure: the alt text put the peak at 40 minutes, and the curve peaks at 30.

## Read on a page
- Diabetes: CDC (September 16, 2026): 40.1 million, 12.0%, 11.0 million undiagnosed, year 2023. CDC: type 2 is 90 to 95% of cases, type 1 is 5 to 10%, both at any age. A1C formula 28.7 × A1C − 46.7 (PubMed 18540046).
- Carbohydrate RDA 130, 175 and 210 g (National Academies table). WHO free sugars under 10% and 5%, definition included (WHO, 2015). Aspartame group 2B on limited evidence, ADI kept at 40 mg/kg (IARC and WHO, July 14, 2023).

## Could not be confirmed (from memory, nothing opened)
- Diagnosis lines of the American Diabetes Association (the author read them, I did not). WHO line of 110 mg/dL. Kidney limit near 180 mg/dL. Loss of weight that brings glucose back below the line.
- EAR 100 g; folic acid in flour since 1998; index first tested in Toronto, 1981; relative sweetness; glycogen 100 g and 400 g with 3 g of water per gram; brain 120 g a day; pH 5.5; origin of lactase variants; blinded sugar trials; erythritol studies; ADI of 40 in Europe.
- The author's other sources (Atkinson 2008, Whitehead 2014, Reynolds 2019, Diabetes Prevention Program, FDA sweetener table, NIDDK on lactose and low glucose) were not opened again.

## Not done
No search for lookalikes: breath tests, lifeboat table, candy table and the two written problems are still unsearched. `college_overlap.py`: stock wording only.
