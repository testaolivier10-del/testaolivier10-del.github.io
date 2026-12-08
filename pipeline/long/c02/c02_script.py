# audited, voiced 2026-12-07 (eleven_v4; calc beats c4, c5, p3q voiced as their own take; the c1 line re-voiced)
# Audit log (2026-12-07 Monday long build; replies kept in replies/A1_why.md, A2_facts.md, A3_human.md):
# WHY AUDIT (independent agent, 25 items): why density identifies gold (hook); the payoff now shows both ranges (s2:
#   about 18 to 21, s3: close to 17.7) and says why 1.42 has three figures; the exam board no longer shows practice 3's
#   answer; a1 calls the estimate a judgment call and s2 and s3 say two estimated readings were subtracted; the outro's
#   moral fixed (honest digits showed the first test proved nothing, a finer measurement settled it); c2 says why the
#   fewest rule is fair; trailing zeros said once as a convention (b4, p2a); scientific notation tied to the last
#   video; exact numbers moved into the calc chapter (cx) where "limit" means something; whys for the meniscus bottom
#   and eye level; "metal block", "you lower it"; pure gold 19.32 throughout.
# FACT CHECK (independent agent; College Board 2023 to 2026 scoring guidelines, 2025 and 2026 free response directions,
#   2025 Chief Reader Report, OpenStax Chemistry 2e 1.5, LBMA): 41 of 42 items confirmed, practice answers matched.
#   NOT CONFIRMED and removed: "an answer may be off by one significant figure" (only in a 1994 document; current
#   guidelines give some points only for the correct number of significant figures). c5 rewritten to the current
#   pattern. Wording notes applied: "by its own volume" (not "exactly"), "does not match pure gold", no buret or
#   balance named as exam examples, exam page drawn as a plain paraphrase (no College Board layout or logo).
# HUMAN READ (independent agent, 30 marks): hook, promise, why, a1, a3, a4, p1q, p1a, b1 to b4, p2q, p2a, c1 to c5,
#   p3q, s2, s3, rc and end rewritten for the ear (long digit runs announced, look alike numbers separated).
# CUT for length and focus: the precision against accuracy beat (it is on the notes page; the why audit called it a
#   detour). SHIP GATE 1 (spaCy): 0 flags (gate1.py).
"""Script for long video AP Chem 02: significant figures (reading lab glassware and balances, counting significant
figures, rounding through calculations, the AP exam's rule).
Source: levlprep.com/chem/notes/math-sig-figs.html. Follows AP Chem 01 (units, scientific notation).
Pilot format for structure, premium standard, 2026-11-05 rules, SHORTS PARITY, ship gates, pacing rules of 2026-11-24.
Story (runs through the whole video): Nia, 17, bought a chain online that the seller swore was pure gold, and she has
until midnight to send it back. In the school chemistry lab she weighs it (25.12 g) and finds its volume by water
displacement in a 100 mL graduated cylinder (50.0 mL to 51.3 mL). Her calculator says 19.32307692 g/mL, and pure gold is
19.32. The puzzle: would you keep it? Answer: the volume, 1.3 mL, has only two significant figures, so the honest
density is 19 g/mL and the match is luck. With a 10 mL cylinder (5.00 mL to 6.42 mL) the volume is 1.42 mL and the
density is 17.7 g/mL: not pure gold. She sends it back.
Staging: Nia is always seen from the front, standing behind the lab bench (close and medium close shots), plus top
down or side inserts of her hands, the balance, the cylinders and the calculator. Nobody turns on screen.
Each chapter: teaching, a story moment (story=True) where the idea happens, then a practice problem.
{n} marks a visual cue. 'pause' = seconds for pause and try beats. «spoken|shown» respellings. energy = delivery note.
"""
ID = "yt-apchem-02-sig-figs"

CHAPTERS = [
 dict(id="intro", title="Start here", beats=[
  dict(key="hook", story=True, energy="curious", vo="{1}Nia has until midnight to decide whether she sends this gold chain back. The seller swore that it was pure gold, and she paid a pure gold price for it. {2}So after school, she tests it in the chemistry lab. She weighs the chain on a balance, and then she lowers it into a cylinder of water to find its volume. {3}Every piece of pure gold, big or small, has the same density, which is its mass divided by its volume, and other metals have different densities. So she divides, and her calculator fills its whole screen. It says nineteen point three two three zero seven six nine two, in grams per milliliter. The density of pure gold is nineteen point three two. {4}[curious] So would you keep the chain? It looks like a perfect match... but before you answer, there's one thing you need to know. How many of those digits did Nia actually MEASURE?"),
  dict(key="promise", energy="warm", vo="By the end of this video, you'll be able to answer that for any measurement. {1}First you'll learn how to read lab glassware to the right digit. {2}Then you'll learn how to count the digits that were really measured, which chemists call significant figures, {3}and how many of them to keep when you calculate. {4}You'll also find out whether Nia's chain is really gold."),
  dict(key="why", energy="steady", vo="[curious] Why does AP Chemistry care so much about this? {1}Every number you use in the lab comes from an instrument, whether it's a balance, a cylinder or a thermometer, and no instrument is perfect. {2}Your calculator doesn't know that, so it will happily hand you ten digits when you only measured three. {3}The exam cares too. The directions for the free response section tell you to pay attention to significant figures, and you'll feel that most on the questions built around lab data."),
 ]),
 dict(id="read", title="Reading a measurement", beats=[
  dict(key="a1", energy="warm", vo="Let's start with the cylinder Nia used, which is called a graduated cylinder. {1}Water in a glass tube curves up at the edges, and that curve is called the meniscus. You read the volume at the BOTTOM of the curve, because that's what the marks were made for. You also bring your eye down level with it, because from above or below, the water seems to sit on a different mark. {2}This cylinder has a mark at every milliliter. The bottom of the meniscus sits above the fifty one mark and below the fifty two mark, so you're certain of the fifty one. {3}Now you estimate how far it sits between those two marks. It's a judgment call, and here it looks like about three tenths of the way up, so you write fifty one point three milliliters."),
  dict(key="a2", energy="steady", vo="That last digit is a guess, but it's an educated guess, and it still tells you something real. {1}The significant figures in a measurement are all the digits you're certain of, plus that one estimated digit. {2}So fifty one point three has three significant figures. {3}[thoughtful] You can't earn a fourth one by squinting harder. With marks a whole milliliter apart, nobody can judge the hundredths."),
  dict(key="a3", energy="steady", vo="A finer instrument gives you more digits. {1}Take a small cylinder that only holds ten milliliters. Its marks are a tenth of a milliliter apart, so now you can estimate the hundredths. {2}You'll read a buret to the hundredths too, and that's the long glass tube you'll use later in this course. {3}A digital balance is different, because it does the estimating for you. You write down every digit on its display, and the last one is the uncertain one, because the balance has rounded it. Nia's balance shows hundredths of a gram."),
  dict(key="a4", energy="thoughtful", vo="Here's a detail that costs people points. {1}Suppose the meniscus sits exactly on the fifty line. Should you write fifty? {2}No, you should not, because you checked the tenths place, and you found a zero there. You write fifty point zero. {3}That zero is a measured digit, so it's significant. If you leave it off, you're telling the reader that your measurement was much rougher than it really was."),
  dict(key="s1", story=True, energy="curious", vo="{1}So here is what Nia actually wrote down. The balance read twenty five point one two grams, which is four significant figures. {2}A chain has no neat shape that she could measure with a ruler, so she used water instead. Before the chain went in, the water stood at fifty point zero milliliters. {3}She lowered the chain in until it was completely under water, and the level rose to fifty one point three milliliters. {4}The chain pushed the water up by its own volume. So she has three measurements, and each of them ends in one estimated digit."),
  dict(key="p1q", energy="curious", vo="[curious] Now it's your turn. {1}This is the small graduated cylinder, the one that holds ten milliliters. Its marks are a tenth of a milliliter apart, and the bottom of the meniscus sits exactly on the line for seven point four. {2}What volume should you record, and how many significant figures does it have?", pause=6),
  dict(key="p1a", energy="warm", vo="You should record seven point four zero milliliters, {1}and that reading has three significant figures. {2}[thoughtful] The common mistake is to write seven point four and stop. The marks are a tenth of a milliliter apart, so you can judge the hundredths, and here the hundredths digit is zero."),
 ]),
 dict(id="count", title="Counting significant figures", beats=[
  dict(key="b1", energy="steady", vo="Now let's flip it around. Someone hands you a number, and you need to know how many of its digits are significant. {1}Digits that aren't zero always count, so twenty five point one two has four significant figures. {2}Zeros that sit between other digits count too. The periodic table lists the mass of hydrogen as one point zero zero eight, and that number has four significant figures. {3}The only digits that cause trouble are the zeros at the front and the zeros at the end."),
  dict(key="b2", energy="curious", vo="Zeros at the front never count. {1}Let's take zero point zero zero two five grams. Those leading zeros only show where the decimal point goes, so this number has two significant figures. {2}[curious] How can you be sure? Write the same mass in milligrams, and it becomes two point five milligrams. {3}The measurement didn't change, so the number of significant figures can't change either. It had two significant figures all along."),
  dict(key="b3", energy="steady", vo="Zeros at the end depend on the decimal point. {1}If the number has a decimal point, the zeros at the end count, because somebody measured them. Fifty point zero has three significant figures, and two point five zero has three as well. {2}If there's no decimal point, you can't tell. {3}Think of a medicine cup with a line at thirty milliliters, like the one Maya used in the last video. If you write that as a plain thirty milliliters, nobody knows whether she trusted one digit or two."),
  dict(key="b4", energy="steady", vo="Scientific notation clears that up. In the last video, we wrote numbers as a few digits times a power of ten, and that form only shows the digits that count. {1}Three times ten to the first power is just thirty, written with one significant figure. {2}Three point zero times ten to the first power is thirty too, but now it shows two. {3}[curious] So what do you do with a plain number that ends in zeros and has no decimal point? The usual convention is to treat those zeros as NOT significant, unless something in the problem tells you they were measured."),
  dict(key="p2q", energy="curious", vo="[curious] Here's the next one for you. {1}The number on the screen is zero point zero four zero five zero grams. How many significant figures does it have? {2}And how would you write fifteen hundred milliliters so that it clearly shows three significant figures?", pause=6),
  dict(key="p2a", energy="warm", vo="The first number has four significant figures. {1}The two zeros at the front don't count. The zero in the middle counts, and so does the zero at the end, because the number has a decimal point. {2}For the second one, you write one point five zero times ten to the third milliliters. {3}[thoughtful] By the convention, a plain fifteen hundred only shows two, and it leaves the reader guessing. In scientific notation, there's nothing left to guess."),
 ]),
 dict(id="calc", title="Calculating with significant figures", beats=[
  dict(key="c1", energy="warm", vo="Now we come to the part that your calculator gets wrong. {1}Let's think about any chain for a second. It breaks at its weakest link, and it doesn't matter how strong the other links are. {2}A calculation works the same way, because the answer can't be better than the weakest measurement that went into it. {3}That idea gives us two rules, one for multiplying and dividing, and another for adding and subtracting."),
  dict(key="c2", energy="steady", vo="When you multiply or divide, the answer keeps as many significant figures as the measurement with the FEWEST. {1}Say you have some mercury. Its volume is twelve point five milliliters. Its density is thirteen point five three grams per milliliter. {2}When you multiply those, the calculator shows one hundred sixty nine point one two five grams. {3}The volume has three significant figures and the density has four, so the answer gets three, and you report one hundred sixty nine grams. {4}[curious] Why is that fair? If the volume were really twelve point four or twelve point six, the mass would shift by more than a gram, so the digits after one sixty nine tell you nothing."),
  dict(key="c3", energy="steady", vo="Adding and subtracting follow a different rule, and this is where most of the mistakes happen. Here you look at decimal places instead. {1}Say the first mass is one hundred five point two grams, and the second is one point three seven grams. Add them, and the calculator says one hundred six point five seven. {2}But the first mass only goes as far as the tenths place. Nobody knows its hundredths digit, so nobody can know the hundredths digit of the sum. {3}The answer stops at the tenths place too, so it's one hundred six point six grams."),
  dict(key="cx", energy="warm", vo="One kind of number never limits your answer, because it was never measured at all. {1}If you count twelve test tubes, you have exactly twelve, and nobody had to estimate anything. {2}Definitions work the same way, so one liter is exactly one thousand milliliters. {3}Exact numbers have no doubtful digit, so you skip them when you look for the fewest. Only measured values can limit your answer."),
  dict(key="s2", story=True, energy="serious", vo="{1}Now let's look at Nia's numbers again. The chain's volume is fifty one point three minus fifty point zero, which is one point three milliliters. {2}[thoughtful] Did you see what just happened? Both readings had three significant figures, but they both stop at the tenths place, so the difference stops there too. It has only TWO significant figures. {3}Then she divides twenty five point one two grams by one point three milliliters. The fewest significant figures here is two, so the honest answer is nineteen grams per milliliter. {4}[serious] The other digits on her calculator were never measured. And remember that the last digit of one point three was only an estimate, and it came from subtracting two estimated readings. If the true volume were one point four, the density would come out at about eighteen, and at one point two, it would be about twenty one. So the perfect match with gold was luck, and she can't trust it yet."),
  dict(key="c4", energy="steady", vo="A two step calculation like Nia's is where people round too soon, and that brings up one more habit. {1}You should round only ONCE, at the very end. {2}Suppose you have three numbers to multiply. They're one point four, two point six, and two point four. If you round after the first step, you end up with eight point six. {3}If you keep every digit in the calculator and round at the end, you get eight point seven. That's the right answer, because rounding early throws away part of the number, and those small errors pile up. {4}So you keep the extra digits while you work, and you keep track of how many significant figures each step has earned."),
  dict(key="c5", energy="steady", vo="[curious] So how strict is the AP exam about all this? {1}On most calculation points, the graders are looking for the right value. {2}But on recent exams, some points have been given only when the value had exactly the right number of significant figures, and the exam doesn't tell you which points those are. {3}In two recent years, that point was a heat calculation from lab data, where two temperatures are subtracted first. That's the same trap Nia just walked into. So the safe habit is simple. Every time, you report only the digits that your measurements have earned."),
  dict(key="p3q", energy="curious", vo="[curious] Here's the last one, and it puts everything together. {1}A metal block has a mass of fifteen point eight two grams. You lower it into a graduated cylinder. The water starts at twenty point zero milliliters, and it rises until it reads twenty five point nine milliliters. {2}What is the density of the metal, with the correct number of significant figures?", pause=8),
  dict(key="p3a", energy="warm", vo="The volume is twenty five point nine minus twenty point zero, which is five point nine milliliters. {1}That difference stops at the tenths place, so it has two significant figures. {2}When you divide fifteen point eight two by five point nine, the calculator shows two point six eight one, and you report two point seven grams per milliliter. {3}[thoughtful] The tempting mistake is to keep four digits because the mass had four. The subtraction had already cut you down to two."),
  dict(key="s3", story=True, energy="curious", vo="{1}Nia wants a better answer, so she needs a better measurement. This time she uses the small cylinder, the one with marks a tenth of a milliliter apart. {2}The water starts at five point zero zero milliliters, and with the chain in, it reads six point four two. {3}Both readings go to the hundredths place, so the volume is one point four two milliliters, and that has THREE significant figures. So her first estimate was a little low, just as we said it could be. {4}She divides twenty five point one two by one point four two. Three is now the fewest, so she rounds to three significant figures. [softly] The density is seventeen point seven grams per milliliter. {5}Only that last digit is in doubt, so the true value is close to seventeen point seven, and pure gold is nineteen point three two. Her first answer, somewhere from eighteen to twenty one, still had room for gold... but this one doesn't. The chain's density does not match pure gold."),
 ]),
 dict(id="recap", title="Recap", beats=[
  dict(key="rc", energy="steady", vo="Let's put all of it into one picture. {1}Every measurement is made of the digits you're certain of, plus one digit that you estimate, and all of them are significant. {2}Zeros at the front never count, and zeros in the middle always do. Zeros at the end only count when there's a decimal point. {3}When you multiply or divide, you keep the fewest significant figures. Adding and subtracting are different, because there you keep the fewest decimal places. Exact numbers never limit you. {4}And you round once, at the end."),
 ]),
 dict(id="outro", title="Back to Nia", beats=[
  dict(key="end", story=True, energy="warm", vo="{1}Nia puts the chain back in its box and prints the return label, with a few hours to spare. {2}[warmly] Her first calculation seemed to agree with the listing. The digits she had really measured showed that it proved nothing, and a finer measurement settled it. {3}The notes and the practice for this topic are free, and you'll find them on «levl prep dot com|levlprep.com». {4}And next time, we'll ask how many atoms are in a real gold chain. You can't count them one by one, but you CAN count them by weighing, and that's the idea behind the mole."),
 ]),
]

import re
_CAPS_KEEP = {'AP'}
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
