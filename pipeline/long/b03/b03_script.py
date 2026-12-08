# audited, voiced 2026-12-07 (end beat line 2 re voiced 2026-12-07 after review round 2)
"""Script for long video AP Biology 03: carbohydrates.
Source: levlprep.com/bio/notes/carbohydrates.html. Builds on AP Bio 02 (elements of life, the four families of
macromolecules, hydroxyl groups, dehydration synthesis named once). The "structure determines function" part cut from
02 lives here (same monomer, different bond, different function).
Pilot format for structure, premium standard, 2026-11-05 rules, SHORTS PARITY (2026-11-17), ship gates (2026-11-18),
pacing rules (2026-11-24: natural tempo, aim for 15:00, over is fine).
Story (runs through the whole video): Sam, 26, took a wrong fork on a day hike and has been lost in a forest since
yesterday afternoon. He ate his last two crackers this morning. The puzzle: every trunk around him is close to half
cellulose, which is pure glucose, the sugar his body runs on, so why can't he eat the wood? Answer (chapter 4): the
crackers are starch (alpha bonds, his amylase fits them); wood is cellulose (beta bonds, no human enzyme cuts it). A deer
nearby eats twigs because microbes in its stomach make the enzyme. A search team reaches him that evening.
Each chapter: teaching, a story moment (story=True) where the idea happens, then a practice problem.
{n} marks a visual cue. 'pause' = seconds for pause and try beats. «spoken|shown» respellings. energy = delivery note.
"""
ID = "yt-apbio-03-carbohydrates"

CHAPTERS = [
 dict(id="intro", title="Start here", beats=[
  dict(key="hook", story=True, energy="curious", vo="{1}Sam has been lost in this forest since yesterday afternoon. He took a wrong fork on a day hike, he spent a cold night against a tree, and this morning he ate the last food in his pack, which was two crackers. {2}Now his stomach is empty, and something about that is strange. Close to half of the dry wood in every trunk around him is built from glucose, and glucose is the exact sugar that his body runs on. {3}[curious] So why can't Sam just eat the wood? {4}Those two crackers were built from glucose as well, and his body took them apart with no trouble at all. The wood and the crackers are made of the same sugar, and the whole difference comes down to the direction of ONE bond."),
  dict(key="promise", energy="warm", vo="By the end of this video, you'll know the three sizes that carbohydrates come in. {1}There are single sugars like glucose, {2}there are double sugars like table sugar, {3}and there are giant chains like starch, glycogen and cellulose. {4}You'll also be able to explain why your body can digest some of those chains and not others, which is exactly the kind of question that AP Biology likes to ask."),
  dict(key="why", energy="steady", vo="Last time, we met the four families of large molecules in a cell, and carbohydrates were the first family. {1}We'll need two ideas from that video today. First, a carbohydrate is built from carbon, hydrogen and oxygen. {2}Second, a hydroxyl group is an oxygen bonded to a hydrogen, and it's polar, so it's attracted to water. {3}[thoughtful] Keep an eye on those hydroxyl groups, because in this video they do almost all of the work."),
 ]),
 dict(id="mono", title="Single sugars", beats=[
  dict(key="m1", energy="steady", vo="The simplest carbohydrates are called monosaccharides, and that name just means one sugar. {1}The most important one is glucose, and its formula is C six H twelve O six. {2}You can see a pattern in that formula. For every carbon there are two hydrogens and one oxygen, and most simple sugars follow that same ratio, with one carbon, two hydrogens and one oxygen. {3}Glucose is the sugar that plants make in photosynthesis, and it's the sugar that your cells break down first when they need energy."),
  dict(key="m2", energy="curious", vo="{1}Two other sugars have that very same formula. One is fructose, which is the sugar in fruit, and the other is galactose, which is part of the sugar in milk. {2}[curious] So how can three different sugars share one formula? They contain the same atoms, but the atoms are arranged differently, and molecules like that are called isomers. {3}A different arrangement gives each sugar a different shape, and enzymes, the proteins that speed up reactions, work by fitting shapes, so your cells can tell these sugars apart."),
  dict(key="m3", energy="steady", vo="{1}Now let's look closely at glucose. It has five hydroxyl groups, and every one of them is polar, so glucose dissolves easily in water, which is how your blood can carry it. {2}Glucose starts out as a chain of six carbons, but in water that chain curls around and bonds to itself, so almost all of the glucose in your body is a ring. {3}We number the carbons from one to six, and the carbon to watch is carbon number one."),
  dict(key="m4", energy="thoughtful", vo="{1}When the ring closes, the hydroxyl group on carbon one can end up in either of two positions. If it points down, below the ring, the sugar is called alpha glucose. {2}If it points up, above the ring, the sugar is called beta glucose. {3}[thoughtful] That looks like nothing. It's one small group that points down instead of up... {4}and yet that one difference decides whether a chain of glucose becomes food or becomes wood."),
  dict(key="s1", story=True, energy="serious", vo="{1}Right now, Sam's body is running on glucose. It's dissolved in his blood, and his blood is carrying it to every cell he has. {2}His brain alone uses about a hundred and twenty grams of glucose every day, and it doesn't stop when the food does. {3}So his body needs a steady supply, and the crackers are long gone."),
  dict(key="p1q", energy="curious", vo="[curious] Now it's your turn. {1}Here is a sugar ring with the formula C six H twelve O six, and on carbon one, the hydroxyl group points up, above the ring. {2}Would you call this alpha glucose or beta glucose? And fructose has that same formula, so what word describes glucose and fructose, compared with each other?", pause=6),
  dict(key="p1a", energy="warm", vo="{1}It's beta glucose, because the hydroxyl group on carbon one points up. If you mix the two up, remember the letters «A, B, B, A|ABBA»: alpha is below, and beta is above. {2}Glucose and fructose are isomers, because they have the same atoms in a different arrangement. {3}The trap is to say they're the same molecule because the formulas match. A formula only counts the atoms, and it doesn't show how they're arranged."),
 ]),
 dict(id="join", title="Joining sugars", beats=[
  dict(key="g1", energy="curious", vo="[curious] So how do you build something bigger out of single sugars? {1}Let's put two glucose rings side by side, and look at the hydroxyl group on carbon one of the first sugar and the one on carbon four of the second. {2}The first sugar gives up its whole hydroxyl group, and the second gives up just a hydrogen, and those three atoms leave together as one molecule of water. {3}What stays behind is a single oxygen that bridges the two sugars, and that bridge is called a glycosidic bond. Because carbon one made it, the bond is alpha or beta, just like the sugar it came from. {4}Because a water molecule comes out as the bond forms, the reaction is called dehydration synthesis."),
  dict(key="g2", energy="steady", vo="{1}Two sugars joined this way make a disaccharide, which means two sugars, and there are three that you should know. {2}Glucose joined to glucose is maltose, which shows up when starch is being digested. {3}Swap the second glucose for fructose, and what do you get? You get sucrose, which is ordinary table sugar. {4}And glucose joined to galactose is lactose, which is the sugar in milk."),
  dict(key="g3", energy="warm", vo="{1}The reaction also runs backward. To break a glycosidic bond, an enzyme adds a water molecule back across it, and the two sugars come apart. That's called hydrolysis, and it's how you digest carbohydrates. {2}Each kind of bond needs an enzyme that fits it. Lactose is a good example, and the enzyme that splits it is called lactase. {3}[warmly] A lot of adults make very little lactase, so the lactose in milk passes through undigested until bacteria in the large intestine feed on it and make gas. That's lactose intolerance, and the cause is one missing enzyme for one kind of bond."),
  dict(key="s2", story=True, energy="steady", vo="{1}That's what happened to Sam's crackers this morning. The flour in a cracker is mostly starch, and starch is a long chain of glucose. {2}His saliva and his small intestine contain enzymes that added water at one bond after another, until the chain was clipped into single glucose molecules. {3}Those were small enough to pass into his blood, and that was his breakfast."),
  dict(key="p2q", energy="curious", vo="[curious] It's your turn again. {1}Sucrose is one glucose joined to one fructose, and each of those is C six H twelve O six. {2}What is the formula of sucrose? Be careful, because the obvious answer is wrong.", pause=8),
  dict(key="p2a", energy="warm", vo="{1}If you just add the two sugars together, you get twelve carbons, twenty four hydrogens and twelve oxygens, and that's the trap. {2}Forming the glycosidic bond releases one water molecule, so you have to take away two hydrogens and one oxygen. {3}That leaves you with twelve carbons, twenty two hydrogens and eleven oxygens, and that is the real formula of sucrose. {4}Whenever sugars join by dehydration synthesis, you subtract one water for every bond."),
 ]),
 dict(id="store", title="Storing energy", beats=[
  dict(key="t1", energy="curious", vo="{1}Keep adding glucose, one glycosidic bond at a time, and you get a polysaccharide, which means many sugars. A single chain can hold hundreds or even thousands of them. {2}[curious] Why would a cell bother? Every dissolved molecule draws water toward it, and a chain of a thousand glucoses counts as only one molecule, so a cell that wants to save glucose for later packs it into chains. {3}Polysaccharides do two big jobs. They store energy and they build structure, and we'll take storage first."),
  dict(key="t2", energy="steady", vo="{1}A plant stores its glucose as starch, and starch is made of alpha glucose. Carbon one's hydroxyl points down in alpha glucose, so the bond that it makes comes out at an angle, and each sugar tilts a little from the one before it, until the whole chain has curled into a compact spiral. {2}Some starch is one unbranched spiral, and that's called amylose. {3}But most of it has a side branch every twenty five units or so, and that form is called amylopectin. {4}[curious] Where do you find starch? Potatoes, rice, wheat and corn are packed with it, and so were Sam's crackers."),
  dict(key="t3", energy="curious", vo="{1}An animal stores its glucose as glycogen, mostly in the liver and the muscles. Glycogen is made of alpha glucose too, but it branches far more often, about every ten units. {2}[curious] Why is the branching so important? The enzymes that release stored glucose can only work at the ends of a chain, and every branch adds another end. {3}More ends mean more places to work at once, so an animal can release a LOT of glucose in a hurry, which is what you need when you sprint."),
  dict(key="s3", story=True, energy="serious", vo="{1}Sam has glycogen as well. An adult's liver holds roughly a hundred grams of it, and its job is to keep glucose in the blood between meals. {2}That's less than his brain alone uses in a day. After about a day with almost no food, the glycogen in the liver is nearly used up, {3}[serious] so Sam's body has started to burn fat, and to build new glucose out of other molecules. That keeps him going, but he feels weak and very hungry."),
  dict(key="p3q", energy="curious", vo="[curious] The next one is about storage. {1}A scientist isolates a polysaccharide from a sample of liver. It's made only of alpha glucose, and it has a branch about every ten units. {2}Which polysaccharide is it? And why is all of that branching useful to the animal?", pause=6),
  dict(key="p3a", energy="warm", vo="{1}It's glycogen, and the clues are the liver, the alpha glucose and the very frequent branches. {2}Amylopectin is the tempting wrong answer, because it's branched too, but it comes from plants and it branches much less often. {3}The branching helps because every branch end is a place where an enzyme can release glucose, so the animal can get energy out quickly."),
 ]),
 dict(id="build", title="Building structure", beats=[
  dict(key="c1", energy="steady", vo="{1}Now we come to the second job. Cellulose is the main material in the wall around every plant cell, and it's a chain of glucose, just like starch. The key difference is that it's built from BETA glucose. {2}Now carbon one's hydroxyl points up, while the next sugar's carbon four hydroxyl points down, so every second glucose has to flip over to reach. {3}Those flips cancel each other out, so the chain doesn't curl at all. It runs straight."),
  dict(key="c2", energy="steady", vo="{1}Straight chains can lie right next to each other, like pencils in a box. {2}Do you remember those hydroxyl groups? They line up along neighboring chains and form hydrogen bonds with each other instead of with water. {3}One hydrogen bond is weak, but thousands of them lock a bundle of chains into a tight cable called a microfibril. {4}Those cables are a big part of why celery is stringy and why wood can hold up a tree. There is so much of it that cellulose is the most abundant organic molecule on Earth."),
  dict(key="c3", energy="steady", vo="{1}Cellulose has a close cousin called «kite in|chitin». It's built the same way, from beta linked sugars in straight chains, but each sugar carries a group that contains nitrogen in place of one hydroxyl group. {2}[curious] Where would you find «kite in|chitin»? It's the hard outer skeleton of insects, crabs and spiders, {3}and it's also in the cell walls of fungi, and mushrooms are fungi."),
  dict(key="c4", energy="thoughtful", vo="{1}[curious] So why can you digest starch but not cellulose? An enzyme works by fitting the shape of the bond that it cuts. {2}Your starch enzyme, which is called amylase, fits the alpha bond. {3}The beta bond holds the two sugars at a different angle, so amylase can't grip it, and humans don't make ANY enzyme that can cut cellulose. {4}[thoughtful] So the sugar is the same, but the bond is different. That changes the shape, and the shape changes what the molecule can do. Biologists call this idea structure determines function, and starch and cellulose are a clear example of it."),
  dict(key="s4", story=True, energy="serious", vo="{1}And that is Sam's problem. Close to half of the dry weight of every trunk around him is cellulose, which is pure glucose, and his enzymes can't cut a single one of those beta bonds. {2}If he chewed the wood, the cellulose would pass straight through him as fiber. {3}[softly] A few steps away, a deer is calmly eating twigs. The deer doesn't make the enzyme either... {4}but microbes living in its stomach do, and they break the cellulose down for it."),
  dict(key="p4q", energy="curious", vo="[curious] This is the last one. {1}Researchers discover a new polysaccharide in the stem of a rainforest plant. It's made of beta glucose, and its chains are long, straight and unbranched. {2}Is it more likely to store energy or to give support? And would your amylase be able to digest it?", pause=6),
  dict(key="p4a", energy="warm", vo="{1}It most likely gives support, because straight chains can pack side by side and bond to each other, the way cellulose does. {2}Amylase couldn't digest it, because amylase fits alpha bonds and these are beta bonds. {3}Notice that knowing it's made of glucose wasn't enough to answer. You had to know HOW the glucose is linked."),
 ]),
 dict(id="recap", title="Recap", beats=[
  dict(key="rc", energy="steady", vo="Let's put the whole topic in one picture. {1}A monosaccharide is a single sugar like glucose, and fructose and galactose are its isomers, so they share its formula. {2}Join two sugars with a glycosidic bond and you have a disaccharide, and every bond that forms releases one water. {3}[curious] So what are the long chains, the polysaccharides? Starch and glycogen are chains of alpha glucose that coil and branch, and they store energy. Starch does that in plants, and glycogen does it in animals. {4}Cellulose and chitin are built with beta bonds, so their chains are straight... they pack together, and they build structure. {5}[warmly] And what can your enzymes do? They fit the alpha bonds in starch, but they can't cut cellulose."),
 ]),
 dict(id="outro", title="How it ends", beats=[
  dict(key="end", story=True, energy="warm", vo="{1}As the light fades that evening, Sam sees flashlights moving between the trees, and a search team reaches him before dark. {2}[warmly] They have brought food, and the first thing out of the pack is a sandwich. It's bread, which means it's starch, with alpha bonds that his body can start opening right away. {3}For a night and a day he had tons of glucose all around him, and he couldn't use any of it, because every bond in it pointed the wrong way for his enzymes. {4}The notes and the practice for this topic are free, and you'll find them on «levl prep dot com|levlprep.com». {5}And next time, we'll move on to lipids, the fats and oils, and we'll see why they refuse to mix with water."),
 ]),
]

import re
_CAPS_KEEP = {'AP', 'ABBA'}
_MARK = re.compile(r"«([^|»]*)\|([^»]*)»")


def clean(vo):
    return re.sub(r"\s+", " ", re.sub(r"\{\d+\}", "", _MARK.sub(r"\1", vo))).strip()


def _shown(src):
    d = _MARK.sub(r"\2", re.sub(r"\[[^\]]+\]\s*", "", re.sub(r"\{\d+\}", "", src)))
    d = re.sub(r"\b[A-Z]{2,}\b", lambda m: m.group(0) if m.group(0) in _CAPS_KEEP else m.group(0).lower(), d)
    return re.sub(r"\s+", " ", d).strip()


for _ch in CHAPTERS:
    for _b in _ch["beats"]:
        _b.setdefault("src", _b["vo"])
        _b["disp"] = _shown(_b["src"])
        _b["vo"] = _MARK.sub(r"\1", _b["src"])

if __name__ == "__main__":
    tot = 0; pz = 0; nb = 0
    for ch in CHAPTERS:
        n = sum(len(re.sub(r"\[[^\]]+\]\s*", "", clean(b["vo"]))) + 1 for b in ch["beats"])
        pz += sum(b.get("pause", 0) for b in ch["beats"]); nb += len(ch["beats"])
        tot += n; print(f'{ch["id"]:12s} {n:5d}')
    print("total", tot, "chars", nb, "beats", pz, "s pauses")
