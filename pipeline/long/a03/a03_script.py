# audited, voiced 2026-11-30
# Audit log (2026-11-30 Monday long build):
# SPLIT: map entry 3 (body-planes and body-cavities pages) would run far past 15 minutes, so it was split. This is part 1
#   (planes and sections, with CT as the imaging example). Part 2 is yt-ap-03b (body cavities and serous membranes).
#   X ray, MRI, PET and ultrasound mechanisms are left to the notes page.
# WHY AUDIT (independent agent, 25 items): why a slice in line with a crack shows no line; the danger of sitting up;
#   "flat like a tabletop" fixed for a lying patient; vertebra defined; nothing is really cut by a CT; why bone shows;
#   two meanings of cross section; axial explained; planes sit at any level; the ball or tube answer is said; recap
#   names parasagittal and oblique; microscope slide explained; display rule called an agreed rule.
# FACT CHECK (independent agent; OpenStax A&P 2e 1.6 and 1.7, StatPearls, Radiopaedia, AJR 2006, NIBIB, radiogyan):
#   26 claims, practice answers matched. Fixed overstatements: "doesn't see a clear break", "looks close to normal",
#   "easy to see" (not impossible to miss), no "later that week". Pictures: the crack lies INSIDE a slice, in its plane
#   (never between slices); the fracture line runs from the spinous process through the pedicle into the body, widest
#   at the back; navel level slice has bowel, vertebra, canal, aorta and vena cava, no liver or kidneys.
# HUMAN READ (independent agent, 28 marks): b1, b3, b4, b5, c2, p3a and rc rewritten for rhythm; "which is called"
#   and "So" openers thinned; the one fragment in s3 fixed; "para" said plainly.
#   RECHECK of the reworded lines: two fixes (b6 wording; s2 picture note). Five plain statements could not be opened
#   in a source because the search tool ran out of credits (slides are thin enough for light; bone blocks more x ray
#   than soft tissue; front at the top of a transverse image; the heart sits tilted; a plane can sit at any level);
#   they are standard textbook statements and were kept.
# SHIP GATE 1 (spaCy en_core_web_sm): 0 flags (gate1.py).
"""Script for long video A&P 03: body planes and sections.
Source: levlprep.com/anatomy-physiology/notes/body-planes.html. Builds on A&P 02 (anatomical position, directional terms).
Pilot format for structure, premium standard, 2026-11-05 rules, SHORTS PARITY (2026-11-17), ship gates (2026-11-18),
pacing rules (2026-11-24: natural tempo, aim for 15:00, over is fine).
Story (runs through the whole video): Leo, 23, was a back seat passenger wearing a lap belt when the car hit a tree. His
lower back hurts and he wants to sit up and go home. Dana, a radiologist (the main person), reads the CT of his spine.
The transverse slices show no crack. The puzzle: would you let him get up? Answer (chapter 3): the lap belt injury makes
a flat crack that lies in the same direction as the transverse slices; the same data rebuilt as a sagittal view shows it.
Each chapter: teaching, a story moment (story=True) where the idea happens, then a practice problem.
{n} marks a visual cue. 'pause' = seconds for pause and try beats. «spoken|shown» respellings. energy = delivery note.
"""
ID = "yt-ap-03-body-planes"

CHAPTERS = [
 dict(id="intro", title="Start here", beats=[
  dict(key="hook", story=True, energy="curious", vo="{1}Leo is twenty three, and he's lying flat on a hospital bed, because an hour ago the car he was riding in hit a tree. He was wearing a lap belt, his lower back hurts, and all he wants is to sit up and go home. {2}Down the hall, a doctor named Dana is reading a scan of his spine. The scan is a stack of flat slices, and in slice after slice, she doesn't see a clear break. {3}[curious] So would you let him get up? {4}Dana won't, not yet. If a bone in his spine is broken and he sits up, the pieces could shift and hurt the nerves inside it, and so far she has only looked at his spine in ONE direction."),
  dict(key="promise", energy="warm", vo="By the end of this video, you'll know the three planes that anatomy uses to cut the body. They're called {1}the sagittal plane, {2}the frontal plane {3}and the transverse plane. {4}You'll also be able to look at a slice of the body and work out which way it was cut."),
  dict(key="why", energy="steady", vo="[curious] Why does this come so early in anatomy? {1}Almost every picture you'll study in this course is a slice. That's true of the figures in your textbook, it's true of hospital scans, and it's true of microscope slides, which hold a slice of tissue so thin that light shines through it. {2}If you can't tell the direction of the cut, the picture won't make sense, and that includes the pictures on your exams. {3}Once you can tell, even a strange looking image turns into something you can read."),
 ]),
 dict(id="basics", title="Planes and sections", beats=[
  dict(key="a1", energy="warm", vo="Let's start with a loaf of bread. {1}If you slice the loaf straight across, each slice shows a small, rounded face. {2}If you cut the same loaf lengthwise, from one end to the other, you get one long face. {3}[thoughtful] The loaf hasn't changed at all. Only the direction of the cut has changed, and that one idea runs through this whole video."),
  dict(key="a2", energy="steady", vo="Anatomy has two words for this, and people mix them up all the time. {1}A plane is an imaginary flat surface that passes through the body, and you can picture it as a sheet of glass. {2}A section is the actual cut surface you see when the body is divided along that plane. {3}The plane tells you the direction, and the section is the picture you look at."),
  dict(key="a3", energy="steady", vo="Every plane is named from one starting pose. It's called the anatomical position. {1}In that pose, the body stands upright and faces forward, the arms hang at the sides, and the palms are turned to the front. {2}We covered that pose in the last video, and it matters here because the names of the planes don't change when a patient lies down. {3}Leo is flat on his back, but his planes are still described as if he were standing."),
  dict(key="s1", story=True, energy="curious", vo="{1}The scan Dana is reading is a «C T|CT» scan. Those two letters are short for computed tomography. {2}Inside the scanner, an x ray tube spins around Leo, while detectors on the far side measure how much of each beam gets through his body. Bone blocks more of the beam than soft tissue does, so a computer can work out where the bone is. {3}From those measurements, the computer calculates thin, flat slices, and it stacks them up from his chest down to his hips. {4}Nothing is really cut, of course. Each slice is a picture of what a cut straight across his body would show, and we read it the same way we read a real section."),
  dict(key="p1q", energy="curious", vo="[curious] Now it's your turn. {1}You take an apple, and you cut it straight down through the stem. {2}What do we call the flat direction that the knife traveled along? And what do we call the cut face you're looking at now, with the seeds showing?", pause=6),
  dict(key="p1a", energy="warm", vo="The flat direction the knife traveled along is the plane, {1}and the cut face with the seeds is the section. {2}[thoughtful] The common mistake is using those two words as if they meant the same thing. A plane is imaginary, so you never actually see one. What you see in a figure or on a scan is always a section."),
 ]),
 dict(id="three", title="The three main planes", beats=[
  dict(key="b1", energy="steady", vo="There are three main planes, and each one divides the body in a different way. {1}The first is the sagittal plane. In a standing body, this plane is vertical, and it runs from front to back. That means it divides the body into a right part and a left part. {2}The name comes from «sa jit uh|sagitta», the Latin word for arrow. An arrow flying straight at your nose would travel from front to back along this plane, with your right side on one side of it and your left side on the other."),
  dict(key="b2", energy="steady", vo="The sagittal plane comes in two versions. {1}A cut exactly down the midline is the midsagittal plane, which is also called the median plane, and it gives two equal halves. {2}A cut anywhere off to the side is a parasagittal plane, and it gives two unequal parts. The first part of that word, para, means beside. {3}There is only one midsagittal plane, but beside it there is room for as many parasagittal planes as you like."),
  dict(key="b3", energy="warm", vo="The second one is the frontal plane. {1}Like the sagittal plane, it is vertical, but this one runs from side to side. That means it divides the body into a front part and a back part, and the words for those are anterior and posterior. {2}Its other name is the coronal plane, from the Latin word for crown. [warmly] Think of a headband that goes over the top of your head, from one ear to the other. {3}The frontal plane follows that headband straight down through the body."),
  dict(key="b4", energy="steady", vo="The third one is the transverse plane, and this one is horizontal. {1}It divides the body into an upper part and a lower part, and the words for those are superior and inferior. {2}You'll also hear it called the horizontal plane, and people who work with scanners call it the axial plane, because it cuts across the long axis of the body, the line from head to feet. {3}A section cut along it is called a cross section, and each of Leo's «C T|CT» slices is exactly that. Like the other two planes, it can sit at any level you choose, from the top of the head down to the feet."),
  dict(key="b5", energy="curious", vo="Now look at what each cut shows you. {1}Let's take a midsagittal section of the head first. You see half of the nose, and the brain cut down the middle, like a view from the side. {2}A frontal section through the chest is different, because both lungs sit side by side, with the heart between them. {3}And if you make a transverse section at the level of the navel, you get a ring of muscle around the intestines, with the backbone at the back. [thoughtful] It is the same body all three times, and only the cut is different."),
  dict(key="b6", energy="steady", vo="There's one more thing about transverse images that trips people up. {1}By an agreed rule, they are displayed as if you were standing at the patient's feet and looking toward the head, so that scans read the same way from one hospital to the next. {2}That means the patient's RIGHT side appears on the LEFT side of the screen, the same way it does when you face another person. {3}And because the patient is lying face up, the front of the body is at the top of the picture, and the back is at the bottom."),
  dict(key="s2", story=True, energy="serious", vo="{1}Dana is looking at Leo in just that way. The spine is a column of separate bones stacked one on top of another, and each of those bones is called a vertebra. She scrolls down through his lower back, one cross section at a time, and in every slice, the vertebra looks close to normal. {2}[serious] But she knows what kind of crash this was. A lap belt holds the hips still while the upper body folds forward over it, and that can pull a vertebra apart in a crack that runs straight across the bone. If Leo were standing, that crack would lie level, like a tabletop. {3}A level crack lies in the very same direction as her slices, and a slice that runs along a crack doesn't cut across it, so no sharp line appears on her screen."),
  dict(key="p2q", energy="curious", vo="[curious] It's your turn again. {1}One section passes through the right eye only, and it shows the head from the side. {2}Another section separates the front of the chest from the back of the chest. Can you name the plane for each one, and be as precise as you can?", pause=6),
  dict(key="p2a", energy="warm", vo="The first one is a parasagittal plane. {1}It shows the head from the side, so it is a sagittal cut. But it passes through one eye, and that means it can't be on the midline. {2}The second one is the frontal plane, which you'll also see as the coronal plane, because it separates front from back. {3}[thoughtful] Many people stop at the word sagittal for the first one, and that isn't precise enough. A midsagittal cut would split the nose and pass between the eyes."),
 ]),
 dict(id="cut", title="The direction of the cut", beats=[
  dict(key="c1", energy="steady", vo="Not every cut lines up with one of the three main planes. {1}A plane that runs at a slant between them is called an oblique plane. {2}Oblique sections are harder to read, because structures you know well show up in shapes you don't expect. {3}Sometimes a slant is still the best choice. The heart sits tilted in the chest, so a cut along its length has to be tilted too."),
  dict(key="c2", energy="curious", vo="The same words work for a single organ, and even for a single tube. Let's take a blood vessel as the example. {1}Cut straight across it, and you get a cross section, which looks like a ring. For an organ, a cross section means a cut across the organ's own length, whichever way that organ lies in the body. {2}Now let's cut the vessel along its length instead. That is a longitudinal section, and it looks like two parallel walls with a channel between them. {3}And if your cut goes through at a slant, the oblique section looks like an oval."),
  dict(key="c3", energy="thoughtful", vo="There's one rule I'd like you to take away from this. {1}The shape you see in a section depends on the direction of the cut just as much as it depends on the structure. {2}[curious] If you see a round shape under a microscope, is it a ball, or is it a tube that was cut across? You can't tell from one section. {3}You find out by looking at a section that was cut in a different direction. Here, the second section shows two parallel walls, so the round shape was a tube and not a ball."),
  dict(key="s3", story=True, energy="serious", vo="{1}Dana does the very same thing with Leo's scan. The computer has taken the same stack of slices and rebuilt it as a sagittal view, so now she is looking at his spine from the side, with every vertebra stacked in one picture. {2}[softly] And there it is. She sees a thin dark line that runs straight across one of the vertebrae in his lower back. {3}In the transverse slices, that crack ran in line with the cuts, so it barely showed. {4}From the side, the picture cuts across the crack, and now the crack is easy to see."),
  dict(key="p3q", energy="curious", vo="[curious] Here's the last one. {1}A microscope slide shows one thin section through a tangle of very small tubes in the kidney. In that single section, you can see some rings, some ovals, and in some places two long parallel walls. {2}Do those shapes come from three different kinds of structures? Try to explain what you're really looking at.", pause=6),
  dict(key="p3a", energy="warm", vo="Those shapes can all come from the same kind of tube. {1}The tubes twist and turn, so one flat cut meets them in different directions. A ring is a tube that the cut crossed straight across. {2}An oval is a tube that the cut met at a slant, {3}and two long walls are a tube that the cut ran along. [thoughtful] It's easy to count three shapes and assume there are three different structures."),
 ]),
 dict(id="recap", title="Recap", beats=[
  dict(key="rc", energy="steady", vo="Let's put all of it into one picture. {1}A sagittal plane divides right from left. When it sits on the midline we call it the midsagittal plane, and beside the midline it is parasagittal. {2}The frontal plane, which you'll also see as the coronal plane, divides front from back. {3}The transverse plane divides upper from lower, and a section cut along it is a cross section. A cut at a slant is oblique. {4}Remember that a plane only gives you the direction, while a section is what you actually see. And the shape of that section depends on the direction of the cut."),
 ]),
 dict(id="outro", title="Back to Leo", beats=[
  dict(key="end", story=True, energy="warm", vo="{1}Dana calls the emergency department right away. Leo stays flat on his back, and the spine team comes to see him before he moves at all. {2}[warmly] He does get to go home, once the team has made sure the broken bone can't shift. {3}Nothing about Leo changed between the first view and the second one. The only thing that changed was the direction of the cut. {4}The notes and the practice for this topic are free, and you'll find them on «levl prep dot com|levlprep.com». {5}And next time, we'll open up the body cavities, the spaces inside the body that hold your organs."),
 ]),
]

import re
_CAPS_KEEP = {'AP', 'CT', 'MRI'}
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
