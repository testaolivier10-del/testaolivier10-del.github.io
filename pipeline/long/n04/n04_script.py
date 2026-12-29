# audited, voiced 2026-12-28
# Audits 2026-12-28: why audit and teach back (cold listener, then a second fresh listener: PASS), human read, fact check with sources, then every
#   changed line again. Fixed: the last answer now asks directly about suicide and gives 988 and 911; resistance scene; defusing vs debriefing;
#   safety with the angry father; stages said to come in any order. Runtime estimate about 15:35 at 15 characters a second: check after voicing.
#   On screen spellings needed: eustress, defusing, debriefing, eSCAPe, 988. The healthy habits part of 2.1 is taught here, not in NREMT 03.
#   Main sources: NIMH PTSD and suicide FAQ, Cochrane CD000560, 988/SAMHSA, OSU on the five stages.
"""Script for long video NREMT 04: stress and grief in EMS.
Source: levlprep.com/nremt/notes/well-being-of-the-emt.html section 2.2 (stress, reactions, managing stress, CISM, death and dying)
and the healthy habits part of 2.1. Scene safety is NREMT 04b.
Scene (the example): Elena, an EMT, and June, whose husband Frank has just died at home of a cardiac arrest. Quiet, nothing graphic.
{n} marks a visual cue. 'pause' = seconds for a practice pause. «spoken|shown» respellings."""
ID = "yt-nremt-04-stress-grief"
SPELL = (("EMTs", "E M Ts"), ("EMT", "E M T"), ("EMS", "E M S"), ("PTSD", "P T S D"), ("CPR", "C P R"), ("CISM", "C I S M"), ("CISD", "C I S D"))

CHAPTERS = [
 dict(id="stress", title="Stress in EMS", beats=[
  dict(key="open", vo="{1}This video covers stress in EMS, and the five stages of grief. Stress is the way your body and mind react when something demands a lot from you. {2}EMS is full of those demands, like night shifts, emergencies, and people who are hurt or scared. {3}Your patients and their families are under stress too, and sometimes they're grieving. We'll start with your own stress, and then we'll talk about their grief. [pause]"),
  dict(key="hook", story=True, vo="{1}We'll follow one call to see both sides of it. This is Elena, an EMT, and this is June. {2}June's husband, Frank, collapsed at breakfast. Elena's crew did CPR for a long time, but Frank died. {3}Elena is sitting with June at the kitchen table. June is grieving, and Elena's own heart is still pounding from the last half hour."),
  dict(key="s1", vo="{1}Is stress always a bad thing? No. [pause] A little stress makes you sharper. It helps you focus when a call comes in, or when you sit down for an exam. {2}Helpful stress like that is called eustress. It's spelled with an E U at the front, which is Greek for good. {3}Harmful stress is called distress. It's more than you can handle well, so you think less clearly and make more mistakes. [long pause]"),
  dict(key="s2", vo="{1}What does stress do inside the body? It takes the body through three stages. A scientist named Hans «Selyay|Selye» described them, and he called the whole response the general adaptation syndrome. {2}The first stage is alarm. Your body gets ready to fight or to run, which is why it's called the fight or flight response. {3}Your heart rate and blood pressure go up, your pupils get wider, and your body releases cortisol, a stress hormone that helps free up sugar for energy."),
  dict(key="s3", vo="{1}The second stage is resistance. The stress is still there, but your body adapts to it. {2}Your heart rate and blood pressure come back down toward normal, and you cope. {3}Resistance uses up energy, though, and the body can't keep it up forever. {4}If the stress is severe, or it goes on too long, you reach the third stage, which is exhaustion. {5}In exhaustion, the body's resources have run out. You're tired all the time, and you get sick more easily. [long pause]", hold=1.5),
  dict(key="s4", story=True, vo="{1}Elena's pounding heart at the kitchen table is the alarm stage. {2}Over the next hour, the call is still hard, but her pulse settles and she keeps working. Her body is adapting, and that's resistance. {3}One hard call doesn't usually push a person into exhaustion. Months of hard calls with no recovery in between can. [pause]"),
  dict(key="p1q", vo="{1}A new EMT is on her fourth month of extra shifts. Early on, she felt wired and alert, and then she got used to it. Now she's worn out all the time, and she's had three colds in two months. {2}Which stage is she in, and what tells you?", pause=7),
  dict(key="p1a", vo="{1}Feeling wired was alarm, and getting used to it was resistance. Now she's in exhaustion. {2}The constant tiredness and the repeated colds tell you that her body's resources have run out."),
 ]),
 dict(id="types", title="Three types of stress reactions", beats=[
  dict(key="t1", vo="{1}The three stages describe what stress does to the body. There are also three types of stress reactions, and those are about when the trouble shows up. [pause]"),
  dict(key="t2", vo="{1}The first type is an acute stress reaction. Acute means sudden, so this one happens during a call or shortly after it. {2}Someone might feel sick to their stomach, shaky, or unable to focus. [pause] {3}The second type is a delayed stress reaction. It shows up later, days, months, or even years after the event. {4}The example to know is PTSD, which stands for post traumatic stress disorder. {5}A person with PTSD might have flashbacks, which means feeling like the event is happening again. They might also have nightmares, get angry easily, or stay away from anything that reminds them of it. In PTSD, the symptoms last more than a month and get in the way of daily life."),
  dict(key="t3", vo="{1}The third type is a cumulative stress reaction, and most people know it as burnout. {2}Cumulative means it adds up. There's no single terrible call behind it. It builds from many smaller stresses, over months or years. {3}Often, the person first stops caring about work they used to love. {4}Then physical complaints can follow, like headaches and poor sleep. If nothing changes, it can lead to depression. [long pause]", hold=1.0),
  dict(key="t4", vo="{1}Some calls are more likely than others to cause a strong reaction. {2}They include calls with many patients at once, calls with babies or children, severe injuries, abuse or neglect, and the death of a coworker. {3}After a call like that, check on yourself and on your crew."),
  dict(key="t5", vo="{1}What are you checking for? You're looking for a change from how that person normally is. {2}Maybe they're irritable or anxious, or they can't concentrate. {3}Their sleep or their appetite might change. {4}Some people feel guilty about a call, or start pulling away from everyone. [long pause]"),
  dict(key="t6", story=True, vo="{1}Back at the station, Elena feels queasy, and she keeps going over the call in her head. That's an acute stress reaction. {2}It's a normal reaction to a hard morning, and for most people it fades. {3}Her partner, Marcus, notices how quiet she is. He sits down and asks how she's doing. [pause]"),
  dict(key="p2q", vo="Here's one to sort out. {1}An EMT worked a bad crash in the spring and felt all right afterward. In the fall, he starts having nightmares about it, and he stops driving down that road. It's been going on for six weeks. {2}Which type of reaction is this, and why isn't it burnout?", pause=7),
  dict(key="p2a", vo="This is a delayed stress reaction. {1}It showed up months after the event, and six weeks of nightmares and avoiding the road could be PTSD. He should talk to a professional. {2}It isn't burnout, because burnout builds from many stresses over time. His symptoms all go back to one event."),
 ]),
 dict(id="manage", title="Managing stress", beats=[
  dict(key="c1", vo="{1}How do you keep stress from piling up? Mostly with what you do before a bad call ever comes in. {2}Resilience is the ability to recover from something hard, and you build it with ordinary daily habits."),
  dict(key="c2", vo="{1}Sleep is one of the big ones. Tired EMTs are more likely to make medical errors, get hurt, and take unsafe shortcuts. {2}Exercise builds strength and stamina, and it helps your body wind down after stress. {3}Regular meals give you fuel for a long shift. {4}Go easy on alcohol and caffeine. Alcohol can make you drowsy, but the sleep you get is worse. And too much caffeine can make you jittery and keep you awake when you finally get to bed. [pause]"),
  dict(key="c3", vo="{1}The habit people skip is staying connected. Friends, family, and coworkers are a support system, and people who have one recover better. {2}Sometimes the job itself has to change for a while, so it's reasonable to ask for a different shift or station. [long pause]"),
  dict(key="c4", vo="{1}Many agencies also have a formal program, called critical incident stress management, or CISM. {2}A critical incident is a call that could overwhelm the people who worked it. {3}CISM is the whole program. It includes teaching crews about stress before anything happens, support from trained coworkers, and counseling. {4}Your textbook names two kinds of meetings in it. A defusing is a short, small meeting soon after the call, usually the same day. {5}A debriefing is a longer group meeting, one to three days after the call, with trained peers and a mental health professional. [pause]"),
  dict(key="c5", vo="{1}Debriefings aren't used as often as they once were. Research hasn't shown that a single debriefing prevents PTSD, and for some people, being pushed to relive the event right away may make things worse. {2}So nobody should be forced to sit through one of these meetings. [pause] {3}You should still get help when you need it, and plenty of good EMTs have. [long pause] {4}In the United States, if you're struggling or thinking about suicide, you can call or text nine eight eight at any hour. You don't have to be suicidal to call."),
  dict(key="p3q", vo="{1}After a call with a badly hurt child, your partner says, I'm fine, I just need a few drinks and I'll sleep it off. {2}What's wrong with that plan, and what could you do instead?", pause=7),
  dict(key="p3a", vo="Alcohol makes sleep worse, and it covers up the stress without dealing with it. {1}A call with a hurt child is also one of the calls most likely to cause a strong reaction. {2}So stay with your partner, ask how they're really doing, and help them reach peer support or a counselor if it doesn't ease up."),
 ]),
 dict(id="grief", title="The five stages of grief", beats=[
  dict(key="g1", vo="{1}Now we'll turn to grief. A person who is dying, and the family around them, may go through five emotional stages. {2}The stages are denial, anger, bargaining, depression, and acceptance. A doctor named Elisabeth «Koobler Ross|Kübler-Ross» described them after talking with many dying patients. [pause]"),
  dict(key="g2", vo="{1}In denial, the person can't take the news in. They might say, no, not me, there's been a mistake. {2}In anger, they ask why this is happening to them, and the anger often lands on whoever is closest. {3}In bargaining, they try to make a deal to put off the death. A patient might say, just let me live to see my granddaughter's wedding. {4}In depression, the loss sinks in. The person may be quiet, sad, and full of regret about things they never got to do. {5}In acceptance, they may still be sad, but they've begun to live with what's happening. [long pause]", hold=1.5),
  dict(key="g3", vo="{1}People don't always go through these stages in order. Some skip a stage, some go back to an earlier one, and some feel two of them at once. {2}So you never try to move someone along to the next stage. Just notice how they're feeling now, and respond to that. {3}The family may need a lot of support too, sometimes more than the patient. [pause]"),
  dict(key="g4", story=True, vo="{1}At the kitchen table, June says, he was making coffee. He's going to want his coffee. {2}That sounds like denial. Elena doesn't argue. She says gently, June, Frank died, and I'm so sorry. Then she lets June talk. [long pause] {3}After a while, June gets angry. You should have been here sooner, she says. {4}It hurts to hear, but Elena knows the anger comes from losing Frank. So she listens, and she doesn't take it personally. [long pause]"),
  dict(key="g5", vo="{1}What can you actually say to someone like June? Speak plainly, and be kind. {2}Use the word died, the way Elena did. Softer phrases, like passed on, can confuse someone who's just had terrible news. {3}Listen more than you talk, and don't hurry to fill the silence. {4}If the patient is still alive, talk to the patient directly, and not only to the family. {5}Never give false reassurance. Don't say everything will be all right, when it won't be. [pause]"),
  dict(key="g6", vo="{1}There's a memory aid for supporting people after something terrible happens. It's the word escape. The two E's stand for every patient, every time, and the letters in between tell you what to do. {2}S is for social support. Make sure the person isn't alone. {3}C is for choice and control. Offer small choices, because so much has just been taken out of their hands. {4}A is for anticipate. Tell them what will happen next, so nothing catches them off guard. {5}And P is for plan. Help them organize the next few steps, because it's hard to think clearly.", hold=1.5),
  dict(key="g7", story=True, vo="{1}Elena does all of this with June. She asks who June would like to have with her, and June says her sister. {2}She asks if June would rather wait here or in the living room. {3}She explains that a police officer will come, and that in their town, this is routine after a death at home. {4}Then she writes down the phone numbers June will need, and she stays until the sister arrives. [pause]"),
  dict(key="p4q", vo="Here's a harder one. {1}You're taking a man home from the hospital for end of life care. He looks at you and says, if I start eating right and going to church, maybe I'll get another year. {2}Which stage of grief does that sound like? And should you tell him that he might be right?", pause=7),
  dict(key="p4a", vo="He's offering something in exchange for more time, and that's bargaining. {1}Don't tell him he might be right. That would be false reassurance. {2}You also don't need to correct him. You can listen, and ask what he'd do with that year."),
 ]),
 dict(id="mixed", title="Putting it together", beats=[
  dict(key="m1q", vo="We'll finish with two questions that use the whole video. {1}You tell a father that his son has died. He shouts at you and slams his hand on the wall. He isn't threatening anyone. {2}What is he feeling, and how should you respond?", pause=8),
  dict(key="m1a", vo="He's in the anger stage of grief. {1}Stay calm, listen, and don't argue or take it personally. Make sure he isn't left alone. {2}But he did hit the wall, so give him some space, and keep a clear way out. If he becomes a threat to you, move away and call for police. [long pause]"),
  dict(key="m2q", vo="{1}For the last one, an EMT with twelve years on the job used to love teaching new hires. Now he avoids them. He has headaches most days, and he says nothing he does matters. He can't name one call that caused it. {2}Which type of stress reaction is this, and what should you do?", pause=8),
  dict(key="m2a", vo="It's a cumulative stress reaction, or burnout. {1}It built up over years, and there's no single call behind it. {2}When someone says nothing they do matters, it can be a sign of depression, and sometimes of suicidal thoughts. So take it seriously, and ask him directly if he's thinking about suicide. {3}If he is, stay with him and call nine eight eight, or nine one one if he's in immediate danger. {4}Either way, help him get support now, from a counselor or his doctor."),
 ]),
 dict(id="end", title="Back to Elena", beats=[
  dict(key="rc", vo="Let's look back at Elena's day. {1}Her body went from alarm into resistance, and rest will help keep her from reaching exhaustion. {2}Her queasiness was an acute reaction. A delayed one shows up later, and a cumulative one builds over time. {3}June showed her denial and anger. Bargaining, depression, and acceptance may come too, in any order. [pause]"),
  dict(key="end", story=True, vo="{1}That evening, Elena goes for a run, calls her brother, and gets a full night's sleep. A few weeks later, a card arrives at the station. It's from June, and it says, thank you for staying. {2}You'll find free notes and practice questions on stress and grief at «levl prep dot com|levlprep.com». {3}Next, we'll look at scene safety, and how to tell whether a scene is safe before you walk in."),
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
