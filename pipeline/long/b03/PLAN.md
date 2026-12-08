# yt-apbio-03-carbohydrates: what appears on screen, beat by beat (cue numbers match {n} in b03_script.py)

Story beats (story.py) happen in a temperate forest: Sam, 26, a lost day hiker, sits against the base of a big tree.
Teaching beats are on the one navy grid board (never zooms). Course accent: AP Bio green (140, 200, 110).
Few words on screen; every label is spoken in that beat.

Fixed colours everywhere: ALPHA (the alpha carbon 1 hydroxyl, alpha bonds, starch, glycogen) amber (255, 190, 80);
BETA (the beta hydroxyl, beta bonds, cellulose, chitin) teal (63, 194, 169); water molecules blue (110, 170, 255);
the bridging oxygen of a glycosidic bond coral (240, 120, 100); enzymes lilac (156, 143, 224); glucose ring body
AP Bio green; fructose ring peach (245, 170, 120); galactose ring pink (240, 150, 190); the nitrogen group of chitin violet grey (170, 160, 210). Never use water blue for anything but water.

THE SUGAR (sugar.py, one module, used by every board and every story inset so a sugar looks the same all video):
- `ring`: glucose drawn as a Haworth ring: a flattened hexagon, the ring oxygen at the top right (back right) corner,
  carbon 1 at the right corner, carbon 2 lower right, carbon 3 lower left, carbon 4 at the left corner, carbon 5 top
  left, carbon 6 as a CH2OH arm standing up from carbon 5. Hydroxyl groups in alpha glucose: carbon 1 DOWN, carbon 2
  down, carbon 3 UP, carbon 4 down. Beta glucose is identical except the carbon 1 hydroxyl points UP. Galactose is
  glucose with the carbon 4 hydroxyl UP. Fructose is a five sided ring (ring oxygen at the top, four carbons in the
  ring, two CH2OH arms).
- `token`: a simple small ring (same hexagon, no atoms) for chains; a notch or dot marks carbon 1.
- alpha 1,4 chain: every ring the same way up, each bridge a shallow V below the ring line, each ring turned a little
  from the one before, so a long chain curls into a helix (about six rings per turn). Branches leave from carbon 6.
- beta 1,4 chain: every second ring flipped upside down (its CH2OH arm points down), bridges straight, chain straight.

## intro
- hook (STORY, overcast afternoon): 1 medium close on Sam sitting against the trunk, tired, breathing, eyes down; then a top down insert of his open palm with cracker crumbs and the empty wrapper on the moss beside it. 2 his view up the trunks to the canopy, light shafts and drifting mist; inside the nearest trunk a column of small green rings fades up, pill "glucose". 3 close on Sam's face, his eyes go up along the trunk beside him. 4 an insert on the moss: a cracker on the left and a chip of wood on the right, each with a short chain of the same green rings above it; one bond lights on each chain (amber on the cracker's, teal on the wood's), handwritten "one bond".
- promise (board): title "By the end". 1 one glucose ring, "single sugars". 2 two rings joined, "double sugars". 3 a long chain, "giant chains", with "starch", "glycogen", "cellulose" written under it. 4 a lilac enzyme shape clips one chain into rings (check) and cannot clip another (cross).
- why (board): 1 a "last video" card with four family chips, only "carbohydrates" carries text (the other three are dim and blank); three atom chips C, H, O. 2 one hydroxyl group drawn large (O bonded to H), "hydroxyl", "polar"; small water molecules turn toward it. 3 a full glucose ring whose five hydroxyl groups pulse.

## mono
- m1: title "monosaccharide = one sugar". 1 the glucose ring with handwritten "glucose" and "C6H12O6". 2 the formula's numbers regroup under C, H, O into "1 : 2 : 1". 3 two small pictures: a leaf in sunlight making a ring; a cell splitting a ring with an energy burst.
- m2: 1 three rings side by side with the same handwritten formula under each: glucose, fructose (a small apple beside it), galactose (a small glass of milk). 2 the differences light up: one hydroxyl of galactose points up where glucose's points down (carbon 4); fructose's five sided ring; handwritten "isomers". 3 three different lilac enzyme shapes, each fitting its own sugar, "enzyme".
- m3: 1 the full ring; its five hydroxyl groups (on carbons 1, 2, 3, 4 and the one at the end of the CH2OH arm on carbon 6, drawn with a visible O and H; never the ring oxygen) light one by one with a count 1 to 5; water molecules gather round it. 2 glucose as an open chain of six carbons bends round and closes into the ring (the bond forms between carbon 1 and the oxygen on carbon 5). 3 the numbers 1 to 6 are written at the carbons; carbon 1 gets a ring round it.
- m4: 1 the ring, its carbon 1 hydroxyl swings DOWN, "alpha glucose". 2 a second ring, carbon 1 hydroxyl UP, "beta glucose". 3 both side by side, only that group lit. 4 a small cracker under alpha and a small log under beta.
- s1 (STORY): 1 close on Sam (breathing, a blink); a round lens opens from his neck into a full frame view inside a blood vessel: red blood cells drift past and small green glucose rings ride along in the plasma. 2 rings leave through the vessel wall toward a backed label "brain: about 120 g of glucose a day". 3 back to Sam, then the top down insert of his empty palm with crumbs.
- p1q / p1a (practice 1 of 4, "name the sugar"): the panel shows one ring with the carbon 1 hydroxyl UP and "C6H12O6". Tasks: 1 "alpha or beta?" 2 "glucose and fructose are ...?". Answers: "beta glucose", "ABBA: alpha below, beta above", "isomers", trap line "a formula counts atoms, not arrangement". The ring must be glucose (carbon 4 hydroxyl down).

## join
- g1: 1 two alpha glucose rings side by side; the carbon 1 hydroxyl of the left ring and the carbon 4 hydroxyl of the right ring light. 2 the whole OH leaves carbon 1 of the LEFT ring and the H leaves the carbon 4 hydroxyl of the RIGHT ring; they lift away and become one blue water molecule, "H2O". 3 the oxygen left between the rings (the one that was on carbon 4) lights coral, "glycosidic bond"; then a small amber tag "alpha" on the bridge. 4 handwritten "dehydration synthesis".
- g2: title "disaccharide = two sugars". 2 glucose + glucose = "maltose" (a wheat ear beside it). 3 glucose + fructose = "sucrose" (a bowl of sugar cubes); the bridge runs from glucose carbon 1 to the fructose ring carbon that carries a CH2OH arm (carbon 2). 4 glucose + galactose = "lactose" (a glass of milk); chemically the bond leaves carbon 1 of GALACTOSE in the beta (up) position and goes to carbon 4 of glucose, so draw galactose on the left with a stepped bridge; bridges in g2 and g3 stay coral (no amber or teal here) and no label may say humans cannot cut beta bonds.
- g3: 1 a disaccharide; a water molecule arrives, the bridge splits, the rings separate, "hydrolysis". 2 lactose with a lilac enzyme that fits its bond and cuts it, "lactase". 3 a simple digestive tract: lactose pairs pass through the small intestine uncut and reach the large intestine, where rod shaped bacteria take them and bubbles of gas form; "lactose intolerance".
- s2 (STORY, flashback in warm morning mist): 1 top down insert: two crackers on Sam's open palm, pill "this morning"; a short "starch" chain of rings fades up beside the cracker. 2 full frame inside view: a long chain of rings; lilac enzymes cut bonds INSIDE the chain (a water molecule goes in at each cut), leaving pairs and short pieces; 3 at a wall of intestinal cells the pairs are cut into single rings, and the single rings pass through a wall of intestinal cells into a red vessel.
- p2q / p2a (practice 2 of 4, "write the formula"): panel: glucose ring + fructose ring -> sucrose, each sugar "C6H12O6". Task: "formula of sucrose?". Answers written line by line: "C12H24O12" then struck through, "minus H2O", "C12H22O11", rule "one water for every bond".

## store
- t1: 1 a chain grows ring by ring across the board, "polysaccharide = many sugars", "hundreds to thousands". 2 two cells side by side: one full of loose rings swells as water arrows flow in; the other holds the same rings packed into a few chains and stays calm. 3 two chips "store energy" and "build structure"; the first lights.
- t2: 1 a potato; an alpha chain where each ring tilts from the last and the chain curls into a spiral, "starch", "alpha glucose". 2 one spiral, "amylose: unbranched". 3 a chain with side branches, "amylopectin: a branch about every 25". 4 potato, rice, wheat, corn and a cracker in a row.
- t3: 1 a liver and a muscle with dark granules; a dense branched bush of chains, "glycogen", "a branch about every 10". 2 lilac enzymes sit on the chain ENDS and each removes a ring (this ends only rule is for glycogen release; never reuse it for starch digestion). 3 side by side: one unbranched chain releasing rings slowly from its end; the glycogen bush releasing many at once.
- s3 (STORY): 1 close on Sam; an opaque card beside him (never over his face): a liver with a gauge of glycogen, "liver: about 100 g". 2 a small sun and moon arc crosses the card ("about a day") while the gauge drains to nearly empty. 3 close on Sam: head back against the bark, eyes half closed.
- p3q / p3a (practice 3 of 4, "which polysaccharide?"): panel: three clue chips "liver", "alpha glucose", "a branch about every 10". Tasks: 1 "which polysaccharide?" 2 "why is branching useful?". Answers: "glycogen", "more ends = faster release", trap line "amylopectin: plants, fewer branches".

## build
- c1: 1 a plant cell with its wall lit, "cellulose", "beta glucose". 2 a beta chain: every second ring flipped (CH2OH arm up, down, up, down). 3 the alpha chain curling above, the beta chain straight below.
- c2: 1 several straight chains slide together side by side (a small box of pencils for the comparison). 2 dotted hydrogen bonds light between the hydroxyl groups of neighbouring chains, "hydrogen bonds". 3 the chains pull into one tight cable, "microfibril". 4 a celery stalk and a tree trunk drawn from such cables, "most abundant organic molecule on Earth".
- c3: 1 a straight chain, "chitin": each ring carries a small blue nitrogen group (on carbon 2) in place of one hydroxyl. 2 a beetle, a crab and a spider. 3 a mushroom.
- c4: 1 a lilac enzyme with a shaped notch. 2 "amylase" closes on the angled alpha bridge and cuts it (check). 3 the same amylase against the straight beta bridge: it does not fit and nothing is cut (cross). 4 handwritten "same sugar, different bond", then "structure determines function".
- s4 (STORY): 1 close on the bark beside Sam; inside it, straight teal chains packed side by side; pill "cellulose"; then a top down insert of his hand resting flat on the bark. 2 close on Sam looking at a chip of bark lying on his open palm; a small card: a chain passing through a gut tube uncut, "fiber". 3 a deer a few steps away among ferns, head down, nibbling twigs, an ear flicking; Sam watches (his eyes go to the deer). 4 a round opaque card beside the deer: microbes (rods and ovals) around a teal chain, cutting it into rings; "microbes".
- p4q / p4a (practice 4 of 4, "predict the job"): panel: a plant stem, clue chips "beta glucose", "long, straight, unbranched". Tasks: 1 "store energy or give support?" 2 "can amylase digest it?". Answers: "support: straight chains pack and bond", "no: amylase fits alpha bonds", closing line "it depends on how the glucose is linked".

## recap
- rc: one picture built left to right: 1 one ring with two small isomer rings, "monosaccharide". 2 a pair with its coral bridge and a water drop, "disaccharide". 3 a spiral and a branched bush in amber, "polysaccharides", "starch (plants)", "glycogen (animals)", "store energy". 4 straight bundled chains in teal, "cellulose", "chitin", "structure". 5 the lilac enzyme with a check on the alpha chain and a cross on cellulose.

## outro
- end (STORY, dusk): 1 between dark trunks, warm flashlight beams sweep through the mist; close on Sam as the warm light crosses his face and he looks up, relieved. 2 top down insert: half a sandwich in wax paper resting on his two open palms; a small amber chain, "starch". 3 his view up the trunks at dusk with the beams below. 4 "levlprep.com" drawn in the top third (the lower two thirds stay calm for the last 20 s). 5 a small card: drops of oil floating on water, "next: lipids".
