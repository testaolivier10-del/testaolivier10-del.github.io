# Immunology: how the outline was chosen (2026-12-28)

20 chapters, 117 topics, in `docs/immunology-dependency-map.json`. 30 web calls used (the limit). Pages were read through WebFetch, which
returns a summary of the page, not the raw text.

## College outlines opened and tallied (15)
- Two year: College of San Mateo BIOL 122 (a short biotechnology seminar), Portland Community College BI 287.
- State: Radford BIOL 412, Cal State LA MICR 4600, Texas A&M San Antonio, UC Berkeley MCB 150, Toledo BIOL 4050, Brooklyn College BIOL 4013.
- Private and small: Columbia UN3073, Penn BIOL 4004, Miami MIC 321, Reed BIOL 463.
- Outside the US: Edinburgh Immunology 3, Leeds MICR2221, University of Nicosia MED 307 (a medical course, the most detailed of all).

## Other pages opened
- American Association of Immunologists (AAI) undergraduate recommendations, 2021: the 14 key topics were readable. The tables of subtopics are
  images, so **the subtopics were not read**. All 14 key topics are covered here.
- The survey of undergraduate immunology teachers (PMC7861212) and the American Society for Microbiology article about it.
- Contents of Janeway's Immunobiology (10th edition) and an older Kuby Immunology: chapter titles only.
- Opened but no topic list on the page: Skyline BIOL 430, a bookseller's page for Abbas, the Iowa record of the AAI paper.

## Seen only as a search result, not used
Imperial, Aberdeen, Sussex, Newcastle, Adelaide, London School of Hygiene, Louisville, Nebraska Kearney, Citrus, Channel Islands, Queens (CUNY),
Parham's and Abbas's contents pages. Texas A&M San Antonio lists Parham chapter numbers, so only its exam topics were counted.

## What `seen` means
The number of the 15 whose page names the topic, **or names a heading that the topic is a standard part of** ("hypersensitivity" counts for types
I to IV; "immunotherapies" counts for CAR T cells). Many pages list only headings, so a low number often means "not spelled out", not "not taught".
It is a judgment, good for ranking topics, not a measurement.

## Close calls, kept
| Topic | Seen | Why it is in |
|---|---|---|
| Innate lymphoid, gamma delta and NKT cells | 0 | No outline spells them out; from general knowledge of the field, a current course may teach them |
| Trained immunity | 0 | Same reason; the thinnest evidence here |
| Immunity to fungi | 0 | Leeds and others teach "different groups of pathogens"; leaving one group out would be a gap |
| JAK-STAT, mRNA vaccines and adjuvants | 1 | Nicosia covers how cytokines act, adjuvants and emerging vaccines; Kuby has a cytokine signaling chapter |
| T-independent antigens, allelic exclusion, complement regulation, HLA matching, graft-versus-host, herd immunity | 1 | Named by Nicosia; each belongs to a heading nearly all teach |
| Parasites; nerves, hormones and stress | 1 | Named by Leeds |
| Newborns, pregnancy and old age | 1 | Nicosia names newborn antibody gaps and harm across the placenta; old age is our addition |
| Gut microbiota, hygiene hypothesis | 1, 2 | Columbia gives them a lecture |
| T cell metabolism | 0 | In the teacher survey, near the bottom for time; kept as part of the IL-2 topic, not alone |
| Evolution of immunity (2 topics) | 3 | Edinburgh, Brooklyn, San Antonio, and the teacher survey |

## Left out
- Lab bench skills: cell culture, antibody purification, animal handling, making antibodies for sale, marketplace needs. Methods are taught as ideas and data.
- Nicosia's clinical rheumatology and vasculitis list (Kawasaki, Takayasu, Behcet, ANCA disease, dermatomyositis, histiocytosis): medical school detail.
- Local material: journal clubs, guest talks, student presentations.
- Folded in, not dropped: superantigens (extracellular bacteria), immune privilege (peripheral tolerance), Fc receptors (antibody functions),
  mouse strains (MHC restriction), HIV drugs (AIDS), autoimmune treatment (each disease topic, and immunosuppressive drugs).

## Order, and the choices a reviewer may question
- Complement comes after antibody structure and classes, because the classical pathway starts with bound antibody. Many courses put it with innate immunity.
- Killer cells (NK) are named in chapter 1 but taught in chapter 10, because missing self needs MHC class I.
- Antibody methods come right after antibodies; T cell assays wait for T cells.
- Clonal selection (1.7) must introduce antibody, antigen and the B and T cell split in plain words, since chapters 2 and 3 lean on them.
- Autoimmune treatment is met before therapeutic antibodies (20.3), so chapter 17 has to explain any antibody drug it names.

## Size
117 is above the 80 to 105 expected. If it must be 105, merge these first: JAK-STAT into cytokines; trained immunity into memory T cells; fungi with parasites;
secretory IgA with mucosal tissue; oral tolerance with microbiota; hygiene hypothesis with allergic diseases; the two evolution topics; autoinflammatory
with autoimmunity causes; T-independent antigens with T cell help; cancer vaccines with CAR T cells; allelic exclusion with receptor diversity; graft types with rejection.

## Overlap with other LevlPrep courses
- Microbiology chapters 12 and 13 cover the same ground in 11 topics at survey depth, and 11.2, 11.3 and 14 cover pathogens. Here each is several topics.
- Cell and Molecular Biology: receptor signaling, blots, knockouts, apoptosis. Biochemistry: binding and dissociation constants. Evolution: arms races, evolution of virulence.
- No topic or chapter id here is used by any other course map now in `docs/`.
