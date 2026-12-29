# audited, voiced 2026-12-28
# Audits 2026-12-28: why audit and teach back (cold listener, then a second fresh listener: PASS), human read, fact check with sources
#   (about 45 claims, then every changed line again). Fixed: bloody gloves in the mask scene, bird flu wording, face shield goes with a mask,
#   source testing by the employer, TB retest wording, sharps. 60 to 300 of 1000 (HBV) and about 3 of 1000 (HIV) come from CDC figures.
#   Runtime estimate about 16:00 at 15 characters a second: check after voicing, first cuts are x6, d5 and the end of g7.
"""Script for long video NREMT 03: standard precautions and PPE.
Source: levlprep.com/nremt/notes/well-being-of-the-emt.html section 2.1 (standard precautions, PPE types, diseases of concern,
infection control and the law). The healthy habits part of 2.1 is taught in NREMT 04 with stress, where it belongs.
Scene (the example): Nadia, an EMT, at a bakery before sunrise with Leo, the baker, who has cut his forearm and also has a cough.
{n} marks a visual cue. 'pause' = seconds for a practice pause. «spoken|shown» respellings."""
ID = "yt-nremt-03-standard-precautions"
SPELL = (("EMTs", "E M Ts"), ("EMT", "E M T"), ("EMS", "E M S"), ("PPE", "P P E"), ("TB", "T B"), ("HIV", "H I V"), ("CPR", "C P R"), ("CDC", "C D C"))

CHAPTERS = [
 dict(id="standard", title="Standard precautions", beats=[
  dict(key="open", vo="{1}Standard precautions are the steps you take to protect yourself from infection on every single call. {2}The rule behind them is simple. You treat all blood and all body fluids as if they're infectious, no matter who the patient is. {3}To do that, you wear protective equipment, like gloves, eye protection, and masks, and you clean your hands after every patient. [pause]"),
  dict(key="hook", story=True, vo="{1}To see how this works, we're going to follow one call. It's five in the morning, and this is Nadia. She's an EMT. {2}The patient is Leo, who owns this bakery. A broken jar cut his forearm, and he's bleeding into a towel. {3}Nadia has to choose what to wear before she touches him. Partway through the call, she'll need to add something."),
  dict(key="s1", vo="{1}Why treat every patient as infectious, when most of them aren't? Because you can't tell by looking. [pause] {2}A pathogen is a germ that causes disease, like a virus or a bacterium. A person can carry a pathogen for weeks or even years and feel completely fine. {3}The time between catching a pathogen and the first symptoms is called the incubation period. {4}So if you only wore gloves for people who looked sick, you'd miss the ones who don't know they're sick yet."),
  dict(key="s2", vo="{1}How does a pathogen get from a patient to you? On a call, there are two main routes. {2}The first route is blood and body fluids. Diseases that travel this way are called bloodborne. The fluid has to get into your body, for example through a needlestick, through broken skin, or by splashing into your eyes, nose, or mouth. {3}The second route is the air. A sick person coughs, and you breathe in what comes out. {4}Germs also spread by touch, from skin and dirty surfaces, and that's another reason for gloves and clean hands. [pause]"),
  dict(key="s3", vo="{1}The air route comes in two kinds, and the difference matters when you pick a mask. {2}Some germs, like the flu, travel mostly in droplets. Droplets are heavier, so most of them fall within a few feet. {3}Other germs ride on particles so small that they float. They can hang in the air of a closed room for hours. {4}Those diseases are called airborne, and the one to remember for the exam is tuberculosis, or TB. [pause] {5}Each piece of protective equipment blocks one of these routes. So on every call, ask yourself what could get into your body, and how it would get there. [long pause]"),
  dict(key="s4", story=True, vo="{1}Nadia asked herself that question in the doorway, before she reached Leo. That moment is part of the scene size up, the quick look you take before you start care. {2}She could see blood on the towel and blood on the floor, so she expected blood on her hands. She put on gloves. {3}She'll keep asking the question for the whole call, because a patient's condition can change. [pause]"),
  dict(key="p1q", vo="{1}Your patient is a healthy looking teenager with a nosebleed. Your partner says, he's just a kid, we don't need gloves for this. {2}Is your partner right?", pause=6),
  dict(key="p1a", vo="No, your partner needs gloves. {1}Gloves have nothing to do with how healthy the teenager looks. A nosebleed means blood, and all blood is treated as infectious."),
 ]),
 dict(id="ppe", title="PPE: what to wear and when", beats=[
  dict(key="g1", vo="{1}Protective equipment is called PPE, which stands for personal protective equipment. We'll start with gloves, because you'll use them the most. {2}Wear gloves any time you might touch blood or body fluids. That includes controlling bleeding, giving breaths, doing CPR, and suctioning, which means clearing fluid out of the airway. {3}Choose gloves that aren't latex, because some patients and some EMTs are allergic to it. {4}Carry at least two pairs. Gloves tear, and you need a clean pair for each patient. {5}For cleaning the ambulance or handling broken glass, thin exam gloves aren't enough. You switch to heavy duty gloves."),
  dict(key="g2", vo="{1}Next, think about your face, because your eyes, nose, and mouth are all ways into your body. {2}If fluid could splash, wear eye protection and a surgical mask together. {3}Suctioning can spray fluid straight at you, so for suctioning, wear a surgical mask with a full face shield over it. The shield covers your eyes too. {4}Now picture blood spurting from an artery, or a baby being born. That much fluid soaks through clothes, so you add a gown. You'd also wear one for a patient with several serious injuries. [long pause]"),
  dict(key="g3", vo="{1}Now the part students mix up most, which is the two kinds of masks. {2}A surgical mask fits loosely. It stops splashes and large droplets. But air still leaks in around the edges, and tiny floating particles come in with it. {3}An N ninety five respirator seals against your face, so the air you breathe has to go through the filter. {4}That's why you need the N ninety five when a patient might have TB. {5}It only works if it seals, so your employer has to check the seal on your face before you use one. That check is called a fit test. [pause]", hold=1.5),
  dict(key="g4", story=True, vo="{1}Back at the bakery, Nadia has a dressing on Leo's arm, and the bleeding is under control. Then he turns away and coughs, hard. {2}She asks how long he's had that cough. About six weeks, he says. He's been waking up soaked in sweat, and he's lost weight without trying. {3}A cough that lasts for weeks, night sweats, and weight loss are all warning signs of TB. {4}The call was for bleeding, but now Nadia has to protect her lungs too. [pause] {5}So she steps back, takes off her bloody gloves, and cleans her hands. She puts on her N ninety five and clean gloves, and she puts a surgical mask on Leo."),
  dict(key="g5", vo="{1}Leo gets the surgical mask, and not the N ninety five, because the two masks are doing different jobs. [pause] {2}Leo's mask catches what he coughs out, right where it leaves his mouth. {3}Nadia's respirator filters whatever still gets into the air. {4}If Leo needed oxygen, he'd get an oxygen mask instead, because breathing comes first. Nadia's respirator would still protect her. [long pause]"),
  dict(key="g6", vo="{1}After the call, the outside of your gloves is dirty, so take them off carefully. {2}Peel the first glove off inside out, and hold it in your other hand. {3}Then slide a bare finger under the cuff of the second glove, where it's clean, and roll it down over the first one. {4}The dirty sides end up on the inside. If you wore eye protection or a gown, those come off next. {5}The respirator comes off last, after you've left the patient, because the air around them may still carry the germ."),
  dict(key="g7", vo="{1}Then you wash your hands, even though you wore gloves. Gloves can have holes too small to see, and it's easy to touch the outside while you're taking them off. {2}An alcohol based hand cleaner is fine most of the time. {3}But use soap and water when your hands are visibly dirty, because alcohol doesn't work well through blood and dirt. Use soap and water after a patient with bad diarrhea too, and if anthrax is suspected, because alcohol doesn't kill some of those germs. [long pause]"),
  dict(key="p2q", vo="Try this one. {1}A nursing home patient has been coughing up bloody mucus for a month. She's breathing well, and she doesn't need oxygen. {2}Which mask goes on you, which mask goes on her, and why aren't they the same?", pause=7),
  dict(key="p2a", vo="A cough that long, with blood in it, could be TB. {1}So the N ninety five goes on you, because it filters the tiny particles that float in the air. {2}The surgical mask goes on her, because it catches what she coughs out."),
 ]),
 dict(id="disease", title="The diseases to know", beats=[
  dict(key="d1", vo="{1}Which diseases are you protecting yourself from? The main four are hepatitis B, hepatitis C, HIV, and TB. {2}The first three are bloodborne, {3}and TB is airborne."),
  dict(key="d2", vo="{1}Hepatitis B and hepatitis C are viruses that infect the liver. {2}The most important difference between them is the vaccine. Hepatitis B has a vaccine, and your employer has to offer it to you for free. {3}Hepatitis C has no vaccine. There are medicines that cure most people who catch it, but the way to avoid it on the job is to keep blood out of your body. [pause]"),
  dict(key="d3", vo="{1}Which of these is easiest to catch from a needlestick? It's hepatitis B, even though most people guess HIV. [pause] {2}Picture a thousand EMTs, each stuck by a needle from a patient who has HIV. About three of them would be infected, if none of them got treatment afterward. {3}Now picture a thousand EMTs who were never vaccinated, each stuck by a needle from a patient who has hepatitis B. This time, somewhere between sixty and three hundred would be infected. [long pause]", hold=2.0),
  dict(key="d4", vo="{1}TB is a bacterial infection, usually in the lungs. {2}You normally catch TB by sharing the same air with a sick person for a long time. {3}But the back of an ambulance is a small, closed space, so even a short ride can put you at risk. {4}If a cough has lasted three weeks or more, or it brings up blood, suspect TB. Your textbook may be stricter, and count any cough that brings something up."),
  dict(key="d5", vo="{1}Some diseases show up mostly in outbreaks. {2}Your textbook names Ebola, SARS, MERS, and bird flu. {3}Outbreaks often start in certain places, and people mostly catch bird flu from infected animals. {4}So ask a sick patient about recent travel, and about contact with animals. [pause]"),
  dict(key="p3q", vo="{1}Two EMTs each get stuck by a used needle. One patient has HIV, and the other has hepatitis B. Neither EMT was ever vaccinated. {2}Who's more likely to be infected, and what could have lowered that risk before the shift even started?", pause=7),
  dict(key="p3a", vo="The EMT with the hepatitis B exposure is in more danger. {1}That risk is at least twenty times higher than the risk from HIV. {2}And the hepatitis B vaccine could have prevented that infection. There's no vaccine for HIV."),
 ]),
 dict(id="exposed", title="If you're exposed", beats=[
  dict(key="x1", vo="{1}What if your precautions fail, and a needle sticks you, or blood splashes in your eye? That's called an exposure. {2}The first thing to do is wash. Wash the skin with soap and water, or flush your eyes with water. {3}Then get medical care right away, and report the exposure. {4}Speed matters because there's medicine that can stop some infections before they take hold. For HIV, it works best in the first few hours, and it has to start within about three days. {5}You can also prevent most needlesticks. Never put the cap back on a used needle. Drop it straight into a sharps container, a hard box that needles can't poke through. [long pause]"),
  dict(key="x2", vo="{1}By law, you and your employer each have a part in keeping you safe. {2}The employer's part comes from OSHA, the federal agency for safety at work. Your employer has to provide the PPE, the training, the hepatitis B vaccine, and a written exposure control plan. That plan says how the agency prevents exposures, and what happens after one. {3}Your part is to follow the plan, and to report every exposure."),
  dict(key="x3", vo="{1}How do you find out if your patient had something? You have a legal right to be told. {2}That right comes from the Ryan White CARE Act, and it covers certain serious diseases. {3}Every agency has a designated officer, the person who handles this between you and the hospital. [pause]"),
  dict(key="x4", vo="{1}How the news reaches you depends on the route. {2}With an airborne disease like TB, you may have no idea that you were exposed. So the hospital has to speak up first. The hospital tells the designated officer, and the designated officer tells you. [pause] {3}With a bloodborne exposure, you're the one who knows it happened, because you felt the needle or the splash. The hospital might have no idea. {4}So you have to ask. You go to the designated officer, who asks the hospital what it knows about the patient. {5}Tell your employer right away too, because they have to arrange to get the patient's blood tested, if the patient agrees or the law allows it. [long pause]", hold=1.5),
  dict(key="x5", story=True, vo="{1}Three days after the bakery call, Nadia's phone rings. It's her agency's designated officer. {2}Leo has TB. Nadia never had to ask, because TB is airborne, so the hospital reported it. {3}She wore her N ninety five for most of the call, but not for the first few minutes. {4}So she gets a TB test now. She'll get another one in eight to ten weeks, because a new infection can take up to eight weeks to show up on a test."),
  dict(key="x6", vo="{1}EMTs are also tested for TB when they're first hired. {2}Some states and employers repeat that test every year, but the CDC no longer recommends it for everyone. [pause]"),
  dict(key="p4q", vo="Your turn. {1}During a call, a patient's blood splashes into your eye. You rinse it out, and you feel fine. A week later, nobody from the hospital has called. {2}Does that mean the patient's blood was safe? And what should you have done?", pause=7),
  dict(key="p4a", vo="No. Not getting a call doesn't tell you anything. {1}Blood in your eye is a bloodborne exposure, and the hospital may not know it happened. {2}You should have gotten medical care right after you rinsed your eye, reported it to your employer, and asked the designated officer to find out about the patient."),
 ]),
 dict(id="mixed", title="Putting it together", beats=[
  dict(key="m1q", vo="The last two questions mix everything together, the way the exam does. {1}You're called for a woman in labor, and the baby is coming now. {2}Which PPE do you put on, and what does each piece protect?", pause=8),
  dict(key="m1a", vo="Childbirth involves a lot of blood and fluid, and it can splash. {1}So you wear gloves for your hands, a gown for your body, and eye protection with a surgical mask for your eyes, nose, and mouth. {2}You don't need an N ninety five, unless something makes you suspect an airborne disease. [long pause]"),
  dict(key="m2q", vo="{1}Here's the last one. You start a call with gloves on, for a man who fell and scraped his knee. On the way to the hospital, he starts vomiting, and you have to suction his airway. {2}What do you change?", pause=8),
  dict(key="m2a", vo="You add protection for your face. {1}Gloves were enough for a scraped knee. But suctioning can spray fluid at you, so now you need a surgical mask and a face shield. {2}Change your gloves too, if they're dirty."),
 ]),
 dict(id="end", title="Back to the bakery", beats=[
  dict(key="rc", vo="Let's go back over it with Leo's call. {1}Nadia treated his blood as infectious, because she couldn't tell by looking. {2}She wore gloves because of the blood, and she put on an N ninety five because of the cough. {3}And when she turned out to be exposed, the designated officer made sure she knew. [pause]"),
  dict(key="end", story=True, vo="{1}Ten weeks later, Nadia's second test is negative. Leo is taking his medicine, and he's back in his bakery. {2}You'll find free notes and practice questions on standard precautions at «levl prep dot com|levlprep.com». {3}In the next video, we'll talk about stress on the job, and how to handle it."),
 ]),
]

import re
_MARK = re.compile(r"«([^|»]*)\|([^»]*)»")


def clean(vo):
    return re.sub(r"\s+", " ", re.sub(r"\{\d+\}", "", _MARK.sub(r"\1", vo))).strip()


def _shown(src):
    d = _MARK.sub(r"\2", re.sub(r"\[[^\]]+\]\s*", "", re.sub(r"\{\d+\}", "", src)))
    return re.sub(r"\s+", " ", d).strip()


for _ch in CHAPTERS:
    for _b in _ch["beats"]:
        _b.setdefault("src", _b["vo"])
        _b["disp"] = _shown(_b["src"])
        _v = _MARK.sub(r"\1", _b["src"])
        for _w, _sp in SPELL:
            _v = re.sub(r"\b" + _w + r"\b", _sp, _v)
        _b["vo"] = _v

if __name__ == "__main__":
    tot = 0; pz = 0; nb = 0
    for ch in CHAPTERS:
        n = sum(len(re.sub(r"\[[^\]]+\]\s*", "", clean(b["vo"]))) + 1 for b in ch["beats"])
        pz += sum(b.get("pause", 0) for b in ch["beats"]); nb += len(ch["beats"])
        tot += n; print(f'{ch["id"]:12s} {n:5d}')
    print("total", tot, "chars", nb, "beats", pz, "s pauses")
