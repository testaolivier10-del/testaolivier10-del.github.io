/* Social influence model: ApPsychMath.socialInfluence (docs/appsych-architecture.md, "Tools";
   tools v2 brief docs/tools-v2-appsych-social-influence-brief.md). OWNED BY THIS TOOL ONLY. Pure functions, no DOM,
   so the validator (scripts/lib/appsych-tool-checks/social-influence.mjs) and the tests run exactly this code.

   The classic studies, with the published numbers Explore draws and what later work found (nothing here is
   invented and presented as real; conditions a study did not run are never drawn):
     ASCH       conformity on the line task by the size of a unanimous majority (1, 2, 3, 4, 8, 10 to 15) and
                with one partner who answers correctly (Asch, 1951, 1952, 1956). Later: Franzen and Mader (2023),
                about 33% in Bern; Bond and Smith (1996), higher in collectivist cultures, lower in later US work.
     MILGRAM    the percent of 40 men who went to the last switch (450 V) in seven of Milgram's conditions
                (Milgram, 1963, 1974). COMBOS lists which learner place and authority were run together.
                Later: Burger (2009), 70% past 150 V (Milgram's comparable 82.5%); Haslam and colleagues (2014),
                about 43% across 21 conditions.
     DARLEY     reported the "seizure" before it ended, and the mean seconds to report, by how many others the
                participant believed could hear (Darley and Latané, 1968).
     FACIL      pool shots made, good and poor players, watched by four people or not (Michaels and colleagues, 1982).
     LOAF       shouting effort per person, as a percent of shouting alone, in groups people believed were real
                (Latané, Williams and Harkins, 1979).
     FEST       how enjoyable a dull task was rated later (scale -5 to +5) after telling the next student it was
                fun for $1 or $20, or not at all (Festinger and Carlsmith, 1959).
     DECIDE, PERSUADE   teaching sketches for Explore's Group decisions and Persuasion tabs, labeled as sketches
                (no published numbers are drawn there).

   generate(r, ctx, type) -> one seeded drill problem. Every scenario is invented and labeled; a step about a
   real study names it. Each kind draws its scenes from a family of look-alike concepts, so the concept key
   varies and only one concept fits each scene (normative vs informational, groupthink vs polarization, loafing
   vs facilitation, diffusion vs a calm crowd's informational influence, confirmation bias vs belief
   perseverance, central vs peripheral route). Kinds:
     conformity   normative or informational influence; predict a change; what research on Asch found
     obedience    obedience, conformity or foot-in-the-door; predict a change to an order; Milgram's record
     bystander    diffusion of responsibility or a calm crowd's informational influence; predict; a percent; research
     groups       facilitation (easy or hard task), loafing, polarization, groupthink, deindividuation
     attribution  the kind of explanation, then the bias (fundamental attribution error, actor-observer, self-serving)
     compliance   foot-in-the-door, door-in-the-face, reciprocity, halo; then why it works
     dissonance   cognitive dissonance, confirmation bias or belief perseverance; a dissonance prediction; research
     persuasion   central or peripheral route; the message that would work; how long the change lasts */
(function(G){
  'use strict';
  var M = G.ApPsychMath;
  if(!M) return;
  function S(){ return G.ApPsychStats; }

  /* ------------------------------------------------------------ published values */
  var ASCH = {
    source: 'Asch (1951, 1956)',
    sizes: [[0, 0.7], [1, 2.8], [2, 12.8], [3, 33.3], [4, 35], [8, 32], [16, 31.3]],
    errors: { 1: 0.33, 2: 1.53, 3: 4.0, 4: 4.2, 8: 3.84, 16: 3.75 },
    plateau: 36.8,
    partner: 5.5,
    everOnce: 74
  };
  /* Asch's ally was tested with a majority of about six or more, so the ally is drawn only from 6 people up
     (review 2026-12-23); below that the board says "not run". */
  var ALLY_MIN = 6;
  function aschPct(n, partner){
    if(partner && n >= ALLY_MIN) return ASCH.partner;
    if(partner && n > 0) return null;
    var z = ASCH.sizes;
    if(n <= 0) return z[0][1];
    for(var i = 1; i < z.length; i++) if(n <= z[i][0]){ var a = z[i - 1], b = z[i]; return a[1] + (b[1] - a[1]) * (n - a[0]) / (b[0] - a[0]); }
    return z[z.length - 1][1];
  }
  function aschMeasured(n){ return ASCH.sizes.some(function(q){ return q[0] === n; }); }
  var MILGRAM = [
    { id: 'remote', name: 'Learner in another room, silent but for pounding on the wall', short: 'Wall', pct: 65, n: 40, src: 'Milgram (1963)' },
    { id: 'voice', name: 'Learner heard protesting through the wall', short: 'Voice', pct: 62.5, n: 40, src: 'Milgram (1974)' },
    { id: 'proximity', name: 'Learner in the same room', short: 'Same room', pct: 40, n: 40, src: 'Milgram (1974)' },
    { id: 'touch', name: 'Teacher must press the learner\'s hand onto the plate', short: 'Touch', pct: 30, n: 40, src: 'Milgram (1974)' },
    { id: 'phone', name: 'Experimenter gives orders by telephone', short: 'By phone', pct: 22.5, n: 40, src: 'Milgram (1974)' },
    { id: 'office', name: 'Run in a run-down office building, not at Yale', short: 'Office', pct: 47.5, n: 40, src: 'Milgram (1974)' },
    { id: 'peers', name: 'Two other "teachers" (actors) refuse to go on', short: 'Peers rebel', pct: 10, n: 40, src: 'Milgram (1974)' }
  ];
  /* Which learner place was run with which authority: with the experimenter in the room at Yale, all four
     places; the phone, office and refusing-peers variations were run with the learner heard through the wall. */
  var PLACES = ['remote', 'voice', 'proximity', 'touch'], AUTH = ['lab', 'office', 'phone', 'peers'];
  function milgramCond(place, auth){
    if(auth === 'lab' || !auth) return place;
    return place === 'voice' ? auth : null;
  }
  var DARLEY = { source: 'Darley and Latané (1968)', others: [0, 1, 4], beforeEnd: [85, 62, 31], eventually: [100, 85, 62], seconds: [52, 93, 166] };
  var FACIL = { source: 'Michaels and colleagues (1982)', good: [71, 80], poor: [36, 25] };
  var LOAF = { source: 'Latané, Williams and Harkins (1979)', others: [0, 1, 5], effort: [100, 82, 74] };
  var FEST = { source: 'Festinger and Carlsmith (1959)', conds: ['none', 'one', 'twenty'], rating: { none: -0.45, one: 1.35, twenty: -0.05 }, min: -5, max: 5 };
  /* Sketches (not data): Explore draws them and "?" says so. */
  var DECIDE = {
    like: { start: [5.2, 6.0, 6.4, 5.6, 6.8, 6.0], end: [7.8, 8.4, 8.6, 8.0, 9.0, 8.4] },
    harmony: { start: [8.2, 4.0, 6.6, 3.4, 7.0, 5.4], leader: 0, doubts: [1, 3] }
  };
  var PERSUADE = { high: { strong: 2.4, weak: -0.6, famousAdds: 0.2 }, low: { strong: 0.5, weak: 0.4, famousAdds: 1.6 } };

  var CONCEPTS = {
    normative: { name: 'Normative influence', why: 'Normative social influence is going along to be liked or to avoid standing out, even when you think the group is wrong.' },
    informational: { name: 'Informational influence', why: 'Informational social influence is going along because you believe the others know better, usually when the right answer is unclear.' },
    obedience: { name: 'Obedience to authority', why: 'Obedience is following a direct order from someone seen as an authority.' },
    conformity: { name: 'Conformity', why: 'Conformity is changing what you do to match a group, with no one ordering you to.' },
    diffusion: { name: 'Diffusion of responsibility', why: 'Diffusion of responsibility is each person feeling less responsible to act because others are there too.' },
    facilitation: { name: 'Social facilitation', why: 'Social facilitation is doing easy, well-practiced tasks better, and hard or new tasks worse, when others are watching.' },
    loafing: { name: 'Social loafing', why: 'Social loafing is putting in less effort when your work is pooled with a group\'s and not judged on its own.' },
    deindividuation: { name: 'Deindividuation', why: 'Deindividuation is losing self-awareness and restraint in a group where you feel anonymous.' },
    polarization: { name: 'Group polarization', why: 'Group polarization is a group\'s shared leaning growing more extreme after its members discuss it.' },
    groupthink: { name: 'Groupthink', why: 'Groupthink is a close group wanting harmony so much that doubts go unsaid and other options are not weighed.' },
    fae: { name: 'Fundamental attribution error', why: 'The fundamental attribution error is explaining another person\'s behavior by their personality and underrating the situation.' },
    actorObserver: { name: 'Actor-observer bias', why: 'The actor-observer bias is explaining your own behavior by the situation but the same behavior in others by their personality.' },
    selfServing: { name: 'Self-serving bias', why: 'The self-serving bias is taking credit for your successes and blaming your failures on the situation.' },
    foot: { name: 'Foot-in-the-door technique', why: 'Foot-in-the-door is getting agreement to a small request first, which makes a larger one more likely.' },
    door: { name: 'Door-in-the-face technique', why: 'Door-in-the-face is making a large request that will be refused, then a smaller one that seems reasonable by contrast.' },
    halo: { name: 'Halo effect', why: 'The halo effect is letting one good trait, such as looks or charm, color judgments of unrelated traits.' },
    reciprocity: { name: 'Reciprocity norm', why: 'The reciprocity norm is the expectation that we return favors, even ones we did not ask for.' },
    dissonance: { name: 'Cognitive dissonance', why: 'Cognitive dissonance is the discomfort of acting against your own attitude, which people often ease by changing the attitude to fit the action.' },
    confirmation: { name: 'Confirmation bias', why: 'Confirmation bias is seeking out and noticing information that supports what you already believe, and overlooking what does not.' },
    perseverance: { name: 'Belief perseverance', why: 'Belief perseverance is holding on to a belief even after the evidence it rested on has been shown to be false.' },
    central: { name: 'Central route', why: 'The central route to persuasion is being convinced by the quality of the arguments, when you care about the topic and can think it through.' },
    peripheral: { name: 'Peripheral route', why: 'The peripheral route to persuasion is being swayed by surface cues, such as a famous face or catchy music, when you are not thinking hard about the message.' }
  };

  /* ------------------------------------------------------------ scene banks
     Tokens: # the person's name, #s she/he, #o her/him, #p her/his, #self herself/himself, {n} and {n2} numbers.
     FACT[class] is one line true of every scene in that class; feedback uses it ("Here, ..."). */
  var FACT = {
    normative: '# went along to fit in or avoid standing out, while privately seeing it differently',
    informational: '# was unsure and went along believing the others knew better',
    obedience: 'someone with authority gave # a direct order',
    peer: 'no one gave an order: # simply matched what the people around #o were doing',
    foot: 'a small request came first and a bigger one followed',
    door: 'a large request was refused first and a smaller one followed',
    reciprocity: 'someone did # a favor first, and # felt #s should return it',
    halo: 'one appealing trait shaped how # judged other, unrelated traits',
    diffusion: 'everyone could tell help was needed, and each person left it to someone else',
    calm: '# could not tell whether it was an emergency and took the calm of the others as a sign it was not',
    facilEasy: 'a well-practiced task was done while others watched, and each person\'s own performance could be seen',
    facilHard: 'a new or hard task was done while others watched, and each person\'s own performance could be seen',
    loafing: 'everyone\'s effort was pooled, and no one\'s own share was measured',
    polarization: 'people who already leaned the same way talked it over and came out leaning further that way',
    groupthink: 'a close group pushed for agreement, doubts went unsaid and other options were not weighed',
    deindividuation: 'people felt anonymous in a crowd and lost their usual restraint',
    fae: '# judged someone else\'s behavior by personality and did not weigh the situation',
    actorObserver: '# explained the same behavior by the situation for #self and by personality for someone else',
    selfServing: '# took credit for a success and blamed a failure on the situation',
    situational: '# weighed the other person\'s circumstances instead of blaming character',
    dissonance: '# acted against #p own attitude and then changed the attitude to fit the action',
    confirmation: '# paid attention to what fit #p belief and overlooked what did not',
    perseverance: '# kept a belief even after the evidence for it was shown to be false',
    central: '# cared about the decision and was convinced by the quality of the reasons',
    peripheral: '# was not thinking hard about the message and was swayed by surface cues'
  };
  var BANK = {
    normative: [
      'In a class poll by show of hands, the answer to an easy math question is obvious, but the first {n} students raise their hands for the wrong answer. # raises a hand with them, while privately sure they are wrong.',
      'At a party, # is asked which of two songs is longer. The answer is obvious, but {n} friends name the shorter one first, laughing. # agrees out loud, though #s knows they are wrong.',
      '# thinks a new movie was boring. When {n} friends at lunch all say they loved it, # says it was great too, so as not to seem odd.',
      'All {n} players on #p team wear the same brand of sneakers. # buys a pair to fit in, though #s likes #p old ones better.',
      'In a taste test held in front of {n} classmates, everyone before # picks the cola # is sure tastes worse. # picks it too, rather than stand out.',
      '# knows the capital of Australia is Canberra, but {n} teammates at trivia night loudly say Sydney. # goes along so the group will not laugh at #o.',
      'At a new job, # sees that all {n} coworkers stay quiet in meetings even when they disagree. Wanting to be accepted, # stays quiet too, still sure #p idea is better.',
      '{n} friends start laughing at a joke # does not find funny. # laughs along so as not to seem left out.',
      'Asked to rate a classmate\'s song in front of the class, the {n} students before # all give it a 9. # also says 9, though #p private rating was a 5.',
      '# clearly sees that line C matches the standard line, but the {n} people before #o all say line A out loud. # says line A as well.',
      '# thinks a new school rule is unfair, but when {n} friends in the group chat all praise it, # posts that it is fine, to avoid an argument.',
      'At a family dinner, {n} relatives say a dish is far too spicy. # finds it mild but agrees out loud, not wanting to be the odd one out.',
      '# has worked out the right answer to a riddle, but after {n} classmates give a different answer in front of everyone, # says #s agrees with them to avoid looking foolish.',
      'On a hike, {n} friends insist the shorter trail on the map is longer. # can see the map clearly but nods along, wanting to keep the peace.'
    ],
    informational: [
      'On a hike in thick fog, # is unsure which trail leads back. {n} other hikers take the left fork, so # follows them, believing they must know the way.',
      'New at work, # does not know the dress code for a client visit. Seeing {n} coworkers in blazers, # goes home to change, assuming they know what is expected.',
      'At a formal dinner abroad, # does not know which fork to use first. # watches the {n} other guests and copies them, trusting that they know the custom.',
      'In a dark room, a tiny point of light seems to drift. # cannot tell how far it moves, so # adopts the estimate {n} others give, believing they judged it better.',
      'Riding a subway in a new city, # cannot make out an unclear announcement. Seeing {n} riders get off at the next stop, # gets off too, guessing they understood it.',
      'During a fire drill in an unfamiliar building, # is not sure where the exit is and follows the {n} people heading left, assuming they know.',
      '# is unsure how to answer a tricky question on a topic #s has just started. After {n} classmates explain why they chose B, # switches to B, persuaded they understand it better.',
      'Choosing between two restaurants in a town #s has never visited, # picks the one with {n} people waiting outside, reasoning that the locals must know it is good.',
      'At a museum, # cannot tell whether photos are allowed. Seeing {n} visitors taking pictures, # starts taking them too, assuming it must be permitted.',
      'In a lab task, # must judge which of two very similar shades of gray is darker, which is hard to tell. After {n} others choose the left one, # chooses it too, trusting their eyes.',
      '# starts at a new school and does not know where students eat lunch. #s follows {n} classmates to the courtyard, figuring they know where to go.',
      'Unsure how much to tip in a country #s is visiting, # asks {n} locals and leaves the amount they suggest, believing they know the custom.',
      'In an online class poll about a date in history #s has never studied, # has no idea and picks the answer {n} classmates have already chosen, assuming they know.',
      'At #p first rock-climbing gym visit, # is unsure how to tie in. # copies the knot the {n} climbers nearby are using, trusting that they know how.'
    ],
    obedience: [
      'A coach tells # to keep running laps after # says #s feels dizzy. # keeps running.',
      'A security guard orders # to move #p car from a spot that is not marked as reserved. # moves it.',
      'A manager tells # to stay late and enter numbers that # suspects are wrong. # does it.',
      'A teacher tells # to delete a photo of a classmate from #p phone. # deletes it right away.',
      'A doctor in a white coat tells # to skip breakfast before a test. # skips it.',
      'A shift supervisor orders # to throw away food that still looks fine. # does it, though #s thinks it is wasteful.',
      'A flight attendant tells # to turn off #p laptop for landing. # closes it at once.',
      'A drill sergeant orders # to run through a muddy field in new shoes. # runs.',
      'The principal tells # to take down a poster # put up in the hallway. # takes it down.',
      'A lifeguard orders # out of the pool as thunder starts. # climbs out.',
      'A camp director tells # to hand #p phone over until the weekend. # hands it over.',
      'A store manager tells # to refuse a customer\'s return without a receipt. # refuses it, though #s feels bad.',
      'A museum guard orders # to leave a room that is closing. # leaves at once.',
      'A police officer at a parade tells # to step back behind the rope. # steps back.'
    ],
    peer: [
      'At a concert, everyone around # starts waving phone lights. No one asks #o to, but # waves #p light too.',
      'Every student in the stairwell walks on the right side. # does the same, though no one ever told #o to.',
      'At a new gym, # notices that all {n} people wipe down the machines after use. Nobody asks, but # starts wiping them too.',
      'When the {n} friends at #p table all order salads, # orders one too, though no one suggested it.',
      'All the other parents at the game cheer loudly for every play, so # starts cheering with them without being asked.',
      'In a group chat, {n} friends start signing off with the same new emoji. # starts using it too, though no one asked.',
      'On game day, all of #p teammates wear their jerseys to school, so # wears #p jersey too, without being asked.',
      'Everyone in the library is whispering, so # lowers #p voice to match, though there is no sign.',
      'Most of #p {n} coworkers bring lunch from home, so # starts bringing #p own lunch too, though no one suggested it.',
      'When the {n} other students in #p study group start taking notes by hand, # puts away #p laptop and does the same, though nobody asked.'
    ],
    foot: [
      'A volunteer asks # to sign a small petition. A week later, the same group asks #o to volunteer every Saturday, and # agrees.',
      'A neighbor asks # to water a plant for one day. A month later, the neighbor asks #o to care for the whole garden for two weeks, and # agrees.',
      'A charity asks # to sign a short pledge card. A week later, it asks for a $50 donation, and # gives it.',
      'A classmate borrows one page of #\'s notes, then later asks to borrow the whole notebook for the weekend, and #s says yes.',
      'A caller asks # two quick survey questions, then asks for a 30-minute interview, and # agrees.',
      'A friend asks # for a ride to the corner, then asks to be driven across town, and # agrees.',
      'A company asks # to answer one quick question about its app, then asks #o to sign up for a full year, and # signs up.',
      '# agrees to put a small "Drive safely" card in a window. Two weeks later, # agrees to put a large sign on the lawn too.',
      'A coworker asks # to cover a 10-minute break, then later asks #o to take a whole shift, and # agrees.',
      'A club asks # to like its page, then asks #o to help run its booth all day, and # agrees.'
    ],
    door: [
      'A friend asks # to lend $500. When # says no, the friend asks for $20 instead, and # agrees.',
      'A charity asks # to mentor teens two hours a week for two years. # declines, then agrees to take them to the zoo for one afternoon.',
      'A coworker asks # to take over a whole project. # says no, then agrees to review just one section of it.',
      'A friend asks # to help move apartments for a whole weekend. # declines, then agrees to help for one hour.',
      'A neighbor asks # to dog-sit for a month. When # refuses, the neighbor asks for one evening, and # agrees.',
      'A club asks # to lead its whole fundraiser. # declines, then agrees to bake one tray of brownies for it.',
      'A sibling asks # to pay for a $90 concert ticket. # refuses, then agrees to lend $10 for snacks.',
      'A teacher proposes a 10-page extra report. When # and the class protest, the teacher asks for a one-page summary instead, and they agree.',
      'A store asks # to sign up for a $40-a-month plan. # says no, then agrees to a $5 trial.',
      'A friend asks # to edit #p whole 20-page paper tonight. # declines, then agrees to read the first page.'
    ],
    reciprocity: [
      'A store gives # a free sample of cheese. # then feels obliged to buy something.',
      'A charity mails # a free notepad along with a request to donate. # feels #s should send money.',
      'A classmate spends an evening helping # study. Later, when the classmate asks for help moving, # feels #s must say yes.',
      'A waiter leaves a small chocolate with the check. # leaves a bigger tip than usual.',
      'A neighbor brings # homemade cookies. A week later, # offers to carry the neighbor\'s groceries, feeling #s owes it.',
      'A person at the airport hands # a flower as a "gift," then asks for a donation. # gives some money.',
      'A coworker covers #\'s shift on short notice. Later, #s agrees to cover two of the coworker\'s shifts.',
      'A salesperson spends 20 minutes giving # free advice. # feels #s should buy something before leaving.',
      'A friend sends # a birthday present. # makes sure to send one back for the friend\'s birthday.',
      'A cousin helps # paint #p room for free. When the cousin asks for help with a move, # agrees at once.'
    ],
    halo: [
      '# assumes a good-looking job candidate must also be smart and honest.',
      '# assumes a well-dressed stranger must be kind and trustworthy.',
      '# thinks an actor #s finds charming must also give good advice about health.',
      '# rates a polite job applicant as more skilled, without checking the applicant\'s skills.',
      '# assumes a famous athlete must be wise about politics.',
      '# believes a friendly mechanic must also be the most skilled one in town.',
      'On a jury, # assumes an attractive defendant is less likely to be guilty.',
      'Because a new classmate is funny, # assumes the classmate must also be smart.',
      '# trusts a cereal brand more because the person on the box is good-looking.',
      '# assumes a confident speaker must also know a lot about the topic.'
    ],
    diffusion: [
      'A student faints in a crowded hallway with {n} people nearby. Everyone sees it, but each waits for someone else to act.',
      'A cyclist falls hard on a busy sidewalk where {n} people are walking. Each one sees the fall and assumes someone else will help.',
      'In a group chat of {n} people, someone posts that they urgently need a ride to the hospital. Everyone reads it, and each assumes another person will reply.',
      'On a crowded train, a passenger collapses. All {n} riders in the car see it, but each waits for someone else to call for help.',
      'In a dorm, {n} students hear a crash and a clear call for help from a room. Each figures another student will go check.',
      'At a beach, {n} people watch a swimmer waving and shouting for help. Each assumes someone closer will act.',
      'On a video call of {n} classmates, one student says she feels faint and slumps down. Everyone sees it, and each assumes someone else will tell the teacher.',
      'At a crowded park, a small child is crying alone, clearly lost. {n} adults walk past, each expecting another to step in.',
      'In a class of {n}, a student starts having an allergic reaction. Everyone can see it, but each hesitates, assuming someone else will run for the nurse.',
      '{n} shoppers see an older man fall and cry out in a store aisle. Each keeps walking, thinking a worker or another shopper will handle it.',
      'A pipe bursts in a shared office kitchen and water pours across the floor. All {n} coworkers see it, and each assumes another has already reported it.',
      'Smoke pours from a stalled car on a highway with someone still inside. {n} other drivers have pulled over nearby, so each assumes help is already being called.',
      'A man is trapped under a fallen shelf in a crowded warehouse store, calling for help. {n} people nearby each wait for a worker to come.',
      'A post in a neighborhood group of {n} people says an older neighbor has not been seen for days and may need help. Many read it; each assumes someone else will knock.'
    ],
    calm: [
      'Smoke begins to seep into a waiting room. # is unsure whether it is serious and glances at the {n} others, who keep filling out forms calmly, so # decides it must be nothing.',
      '# hears shouting from an apartment but cannot tell whether it is a fight or a loud TV. Seeing {n} neighbors on the stairs looking unconcerned, # decides it is not an emergency.',
      'A man lies very still on a park bench. # is unsure whether the man is ill or asleep, and since the {n} people nearby seem unbothered, # concludes the man is just napping.',
      'A beeping alarm goes off in a lecture hall. # cannot tell whether it is real, and the {n} students nearby keep taking notes, so # stays seated.',
      'A loud bang outside a cafe could be fireworks or something worse. The {n} other customers keep chatting, so # decides it was fireworks.',
      '# sees a child shouting at an adult in a parking lot and cannot tell whether it is a tantrum or trouble. Seeing {n} other shoppers pay no attention, # assumes it is just a tantrum.',
      'Water drips from a ceiling light in a classroom. # wonders whether it is dangerous, but the {n} classmates seem calm, so # assumes it is fine.',
      '# catches a faint smell of gas in a hallway but is not sure. {n} neighbors walk by without reacting, so # decides #s must be imagining it.',
      'A woman on a train sways and sits down on the floor. # cannot tell whether the woman is unwell or just tired; the {n} other riders look on calmly, so # decides the woman is fine.',
      'During a storm, a siren sounds that # does not recognize. The {n} other people in the store keep shopping, so # concludes it is not a warning that matters.'
    ],
    facilEasy: [
      '# is an expert typist and types a familiar report {aud}.', '# is a varsity sprinter and runs the 100 meters, a race #s has run hundreds of times, {aud}.',
      '# rides #p bike over a route #s knows by heart {aud}.', '# plays a piano piece #s has practiced for a year {aud}.',
      '# is a veteran cashier and rings up a long line of customers {aud}.', '# juggles three balls, a trick #s has done every day for years, {aud}.',
      '# is a barista and makes the drink #s has made thousands of times {aud}.', '# performs a gymnastics routine #s has fully mastered {aud}.',
      '# is a strong swimmer and swims laps in #p best stroke {aud}.', '# reads aloud an easy passage #s knows well {aud}.',
      '# shoots free throws, which #s rarely misses, {aud}.', '# dances a routine #s has performed in every show this year {aud}.'
    ],
    facilHard: [
      '# is learning to juggle for the first time {aud}.', '# tries a dance step #s learned an hour ago {aud}.',
      '# tries to solve a hard puzzle #s has never seen before {aud}.', '# gives #p first short speech in a language #s just started learning {aud}.',
      '# types on an unfamiliar keyboard layout for the first time {aud}.', '# tries to memorize a long list of nonsense syllables {aud}.',
      '# plays a piano piece #s started learning yesterday {aud}.', '# uses a complicated new software program for the first time {aud}.',
      '# attempts a skateboard trick for the first time {aud}.', '# reads aloud a passage full of words #s does not know {aud}.',
      '# works through difficult math proofs #s has not studied yet {aud}.', '# tries to parallel park for the first time {aud}.'
    ],
    loafing: [
      '# is one of {n} students on a group poster, and the teacher gives one grade to the whole group.',
      'In a tug-of-war team of {n}, no one can tell how hard each person is pulling.',
      '# is one of {n} people clapping together for a recording, and only the total loudness is measured.',
      '# joins {n} volunteers picking up litter, and only the total number of bags is counted.',
      'In a brainstorming group of {n}, only the group\'s total list of ideas is collected, not who suggested what.',
      '# is one of {n} rowers in a boat, and only the boat\'s finishing time is recorded.',
      'A group of {n} pushes a stalled car, and no one can tell who is pushing hard.',
      '# works on a shared slide deck with {n} classmates, and the teacher grades only the finished deck.',
      '# is one of {n} people shouting as loudly as they can, and only the combined sound is measured.',
      'At a fundraiser, {n} students sell raffle tickets toward one shared total, and no one tracks who sold what.',
      '# helps {n} coworkers stuff envelopes into one big pile, and no one counts each person\'s share.',
      '# sings in a choir section of {n}, where no single voice can be picked out or graded.'
    ],
    polarization: [
      'A jury of {n} people who all lean toward a moderate fine discusses the case for an hour and settles on the largest fine allowed.',
      '{n} students who mildly dislike a new school rule talk it over at lunch. Afterward, they oppose it strongly.',
      'A group of {n} voters who lean slightly toward a candidate spend an evening discussing the race. They leave far more certain and enthusiastic.',
      '{n} gamers who think a game update is a bit unfair post together in a forum all week. By the end, they call it a disaster.',
      '{n} parents who are somewhat worried about screen time meet to talk it over. Afterward, they favor banning phones entirely.',
      '{n} coworkers who slightly prefer working from home discuss it. Afterward, they insist the office should close.',
      '{n} friends who think a movie is good discuss it for an hour and leave calling it a masterpiece.',
      '{n} neighbors who are mildly against a new parking lot meet to talk. After the meeting, they vow to fight it at every step.',
      'A club of {n} members who lean toward a somewhat risky trip talk it over and choose an even riskier version.',
      '{n} fans who mildly dislike a referee\'s call discuss it after the game and leave furious.',
      '{n} teens who are a little cautious about a new app talk about it and decide it is far too dangerous to use.',
      '{n} hikers who lean toward a cautious plan discuss the weather report and decide to cancel the trip altogether.'
    ],
    groupthink: [
      'A club board of {n} close friends approves a risky plan in minutes. One member has doubts but stays silent so the meeting stays friendly.',
      'A close-knit team of {n} engineers approves a launch date. Two members have safety doubts but keep quiet so the team stays united, and no one looks at other options.',
      '{n} friends planning a trip agree on the first idea. One notices the hotel is far from everything but says nothing, not wanting to spoil the mood.',
      'A company\'s {n} top managers, all loyal to the CEO, approve a merger in one meeting. No one mentions the warning signs in a report they all read.',
      'A student council of {n} close friends approves a costly dance without looking at cheaper choices, because questioning it feels disloyal.',
      'A band of {n} longtime friends signs a bad contract. One member has doubts but says nothing to avoid a fight.',
      'A tight group of {n} coaches agrees on a game plan without discussing the other team\'s strengths, each assuming the others are sure.',
      'A committee of {n} picks the vendor its chair favors. Members who know of problems keep quiet, and the vote is unanimous.',
      '{n} roommates agree to a party plan that breaks their lease. Each privately worries, but no one wants to be the one to object.',
      'A city planning board of {n} close colleagues rushes to approve a stadium and waves off outside experts as negative.',
      'A project team of {n} that prides itself on getting along skips testing a design because the leader says it is fine, and no one objects.',
      'A hiring panel of {n} friends approves the leader\'s favorite candidate without considering the others, since disagreeing would feel rude.'
    ],
    deindividuation: [
      'At a costume party with {n} masked guests, # does things #s would never do as #self.',
      'In an online game where players are anonymous, # posts insults #s would never say face to face.',
      'In a huge stadium crowd of strangers, # joins a rude chant #s would never shout alone.',
      'Using a fake username, # leaves cruel comments under a video.',
      'During a masked Halloween parade, # sprays silly string at strangers, something #s would never do unmasked.',
      'In a dark, packed concert crowd, # shoves forward, ignoring the people #s bumps.',
      'In an invented lab game, students in hoods that hide their faces press a noise button for longer than students wearing name tags.',
      'As one of hundreds of fans celebrating in the street at night, # tips over a trash can.',
      'On an anonymous app, # spreads a rumor #s would never repeat under #p own name.',
      'Wearing the same hooded team costume as {n} other fans, # throws popcorn at the referees.'
    ],
    fae: [
      'A driver cuts # off on the highway. # mutters, "What a selfish jerk."',
      'A new coworker is quiet in a first meeting. # decides, "That coworker must be shy," without thinking about the coworker being new.',
      'A waiter forgets #p order. # decides the waiter is lazy, without noticing the restaurant is packed and short-staffed.',
      'A classmate gives a dull speech on a topic the teacher assigned. # thinks, "He is just a boring person."',
      'A cashier is short with # at the end of a twelve-hour shift. # concludes the cashier is a rude person.',
      'A player misses an easy shot in the rain. # yells that the player is useless.',
      '# sees a student trip on a wet staircase and thinks, "What a clumsy person."',
      'A new neighbor does not wave back while carrying heavy boxes. # decides the neighbor is unfriendly.',
      'An actor plays a cruel villain on TV. # assumes the actor must be mean in real life.',
      'A student falls asleep in an early class. # decides the student is lazy, not knowing the student works nights.',
      'A support agent reads from a required script in a flat voice. # thinks the agent is cold and uncaring.',
      'A bus driver closes the door just as a runner arrives. # decides the driver is heartless, not knowing the bus is behind schedule.'
    ],
    actorObserver: [
      'When # skips a party, it is because #s had a long day. When a friend skips one, # decides the friend is antisocial.',
      '# honks because the light turned green. When another driver honks, # thinks that driver is aggressive.',
      '# chose a major because of a great teacher in high school. # thinks a roommate chose a major only out of ambition.',
      '# orders a big dessert because it has been a long day. When a stranger does the same, # thinks the stranger has no self-control.',
      '# talks loudly on the phone because the bus is noisy. When someone else does, # thinks that person is rude.',
      '# was quiet in a meeting because #s was tired. When a coworker is quiet, # takes it as a sign the coworker is shy.',
      '# runs a yellow light while rushing to pick up a sibling. When another driver does it, # thinks that driver is reckless.',
      '# changes seats in class because of the glare. When a classmate changes seats, # decides the classmate is picky.',
      '# checks #p phone at dinner because of a family text. When a friend does, # decides the friend is hooked on the phone.',
      '# stays up late because of a deadline. # assumes a roommate who stays up late is just disorganized.',
      '# snaps at a sibling because #s slept badly. When the sibling snaps back, # calls the sibling mean.',
      '# wears sweatpants to class because #p jeans are in the wash. To #o, a classmate in sweatpants seems lazy.'
    ],
    selfServing: [
      '# aces a test and says, "I\'m smart." After failing the next one, # says, "The questions were unfair."',
      'When #p team wins, # credits #p great passing. When it loses, # blames the referee.',
      '# gets one job offer and credits #p talent. After a rejection elsewhere, # says the interviewer was biased.',
      '# sells many tickets one week and says #s is persuasive. The next week, selling few, # blames the weather.',
      '#p cookies win a bake-off: "I\'m a natural." When the next batch burns: "This oven is terrible."',
      '# beats a friend at chess and credits #p strategy. Losing the rematch, # says the room was too noisy.',
      'A high essay grade shows, to #o, #p writing skill. A low grade on the next essay means the teacher was harsh.',
      '# runs a fast race and credits #p training. A slow time the next week is blamed on the heat.',
      'When #p plant thrives, # says #s has a green thumb. When the next one dies, # says the pot was bad.',
      '# wins a debate and credits #p preparation. After losing the next one, # blames unfair judges.',
      'When #p project gets praise, # says #s worked hard. When the next one is criticized, # says #p group let #o down.',
      '# guesses a quiz answer right and says #s knew it all along. After guessing wrong, # says the question was a trick.'
    ],
    situational: [
      'A waiter forgets #p order. Looking around the packed restaurant, # decides the staff must be stretched thin tonight.',
      'A classmate gives a dull speech. # remembers that the teacher assigned everyone the same dry topic, and blames the topic.',
      'A new coworker is quiet in a first meeting. # figures that almost anyone would be quiet on day one.',
      'A cashier is short with # near the end of a long, busy shift. # decides the shift must have been exhausting.',
      'A driver cuts # off, then swerves into the hospital entrance. # guesses the driver was rushing to an emergency.',
      'A player misses an easy shot on a field soaked by rain. # says the conditions made it hard for anyone.',
      'A neighbor does not wave back while carrying heavy boxes. # figures the neighbor\'s hands were full.',
      'A student falls asleep in an early class. # wonders whether the student works a night job and is worn out.',
      'A bus driver closes the door just as a runner arrives. # notices the bus is running late and decides the driver has a schedule to keep.',
      'A friend snaps at # during exam week. # puts it down to the stress of exams.',
      'A teammate shows up late to practice. # hears about a crash on the highway and decides the traffic held the teammate up.',
      'A support agent reads from a script in a flat voice. # figures the company requires the script.'
    ],
    dissonance: [
      '# spends a whole Saturday on a dull volunteer task for no pay. Afterward, # tells friends the work was actually very meaningful.',
      '# pays $200 for concert tickets to a show #s found dull, and then insists it was worth every penny.',
      '# is paid only $1 to tell a new student that a boring task was fun. Later, # rates the task as fairly enjoyable.',
      '# smokes while knowing smoking is harmful, and starts telling people the health risks are exaggerated.',
      'After choosing between two very similar colleges, # rates the chosen one much higher, and the other much lower, than before deciding.',
      '# goes through a long, embarrassing tryout to join a club, and afterward values the club far more than members who joined easily.',
      'With no reward offered, # writes an essay for a view #s disagrees with. Afterward, #p own view has moved toward the essay\'s side.',
      '# cheats once on a quiz and then decides that cheating is not a big deal.',
      '# buys an expensive phone that turns out to be average, and keeps telling everyone it is the best phone ever made.',
      '# says #s cares about the environment but drives everywhere, and begins claiming that one driver makes no difference.',
      'After agreeing to clean up a park for free, # tells #p family that #s has always cared deeply about parks.',
      '# eats meat and also loves animals, and begins to believe that farm animals do not feel much.'
    ],
    confirmation: [
      '# believes a full moon makes people act strangely, and remembers every odd night that had a full moon, but none of the ordinary ones.',
      'Sure that #p team\'s coach is great, # reads only the articles that praise the coach.',
      '# thinks a new classmate is rude, and notices every time the classmate does not say hello, but not the times the classmate does.',
      'Believing a supplement works, # searches online for "proof this supplement works" and stops at the first site that agrees.',
      '# is convinced that left-handed people are more creative, and keeps listing creative left-handers without checking right-handers.',
      '# thinks #p sister is messy, and points out the sister\'s untidy days while ignoring the tidy ones.',
      'Sure that a certain car brand breaks down often, # follows only the forums where owners complain.',
      '# believes #s is unlucky, and remembers every red light #s hits, but not the green ones.',
      'Expecting a teacher to grade harshly, # focuses on one low score and overlooks the many fair ones.',
      '# believes a news channel is biased, and watches only the clips that show its mistakes.'
    ],
    perseverance: [
      '# reads a study claiming a certain food causes headaches and stops eating it. Even after learning the study was retracted for faked data, # still believes it.',
      '# is told #s scored poorly on a test of social skill, then learns the scores were made up. # still believes #s is socially awkward.',
      'A rumor says a classmate stole money. After the real thief confesses, # still feels the classmate is untrustworthy.',
      '# believed a celebrity said something offensive. Even after the quote is shown to be fake, # keeps disliking the celebrity.',
      'After reading that a new medicine causes memory loss, # stays worried even after learning the article was made up.',
      '# hears that a restaurant failed a health inspection. When the report turns out to be about a different restaurant, # still will not eat there.',
      'Shown a graph suggesting a company is doing well, # keeps believing in it even after being told the graph was invented.',
      '# hears that a coworker is lazy. Even after the boss explains the rumor was a mix-up, # still sees the coworker as lazy.',
      '# is told #s is great at spotting fake reviews. After learning the feedback was random, # still believes #s has the skill.',
      '# read that a famous architect designed a local bridge. Even after reading it was someone else, # keeps telling people the first story.'
    ],
    central: [
      'Choosing a laptop for college, # reads reviews comparing battery life and speed, and is convinced by the test results.',
      '# hears a debate about a local tax that will affect #p family, and changes #p mind after weighing the evidence each side gives.',
      'A health class shows data linking sleep and grades. # thinks it through carefully and decides to go to bed earlier.',
      'Before a vote on a school policy that affects #o, # reads both sides\' arguments carefully and is persuaded by the stronger reasons.',
      '# compares two phone plans line by line and picks one because its numbers are better.',
      'An ad lists detailed crash test results for a car. # studies them closely and decides to buy that car.',
      '# is persuaded to recycle after a talk that explains, step by step, how recycling cuts landfill use in #p town.',
      'A doctor explains the evidence for a treatment. # asks questions, thinks it over, and agrees to it.',
      'Reading a long article with statistics on screen time, # is persuaded by its well-supported points.',
      '# changes #p view on a city park plan after studying the cost figures presented at a meeting.',
      'Shopping for running shoes for a marathon, # is convinced by a chart of cushioning tests rather than the brand\'s logo.',
      '# decides to join a study group after a friend lays out clear evidence that it raises test scores.'
    ],
    peripheral: [
      'Scrolling quickly, # decides #s likes a drink because a famous singer holds the can in the ad.',
      '# picks a toothpaste because its ad has upbeat music and smiling actors.',
      '# agrees with a speaker mostly because the speaker is good-looking and confident, without really listening to the points made.',
      'Half-watching TV, # decides a phone must be great because the ad flashes "Number 1!" in big letters.',
      '# buys a snack because the package shows a cartoon character #s loved as a kid.',
      '# trusts a skin cream because the ad shows an actor wearing a lab coat.',
      '# likes a candidate after seeing a rally with flags and loud cheering, without hearing any of the candidate\'s plans.',
      '# signs up for a gym because the ad is full of happy, attractive people, not because of what the gym offers.',
      'Rushing past, # takes a flyer and agrees with it because a popular classmate is handing it out.',
      '# decides a movie must be good because the trailer has dramatic music and a famous star.',
      '# chooses a brand of sneakers because a pro athlete wears them in an ad.',
      'Skimming a petition, # signs it because it lists so many reasons, without reading any of them.'
    ]
  };

  /* ------------------------------------------------------------ helpers */
  var NAMES = [['Maya', 0], ['Leo', 1], ['Jordan', 0], ['Sofia', 0], ['Kai', 1], ['Amara', 0], ['Noah', 1], ['Priya', 0], ['Mateo', 1], ['Zoe', 0], ['Elijah', 1], ['Lina', 0], ['Omar', 1], ['Hana', 0], ['Jonah', 1], ['Diego', 1], ['Mei', 0], ['Theo', 1], ['Nia', 0], ['Samir', 1], ['Ines', 0], ['Malik', 1], ['Rosa', 0], ['Ivan', 1]];
  var PRON = [{ s: 'she', o: 'her', p: 'her', self: 'herself' }, { s: 'he', o: 'him', p: 'his', self: 'himself' }];
  function who(r){ var n = r.pick(NAMES); return { name: n[0], pr: PRON[n[1]] }; }
  function fill(t, w, n, n2){
    var s = String(t).replace(/\{n\}/g, String(n)).replace(/\{n2\}/g, String(n2 == null ? '' : n2))
      .replace(/#self/g, w.pr.self).replace(/#s\b/g, w.pr.s).replace(/#o\b/g, w.pr.o).replace(/#p\b/g, w.pr.p).replace(/#/g, w.name);
    return s.replace(/(^|[.!?]\s+)([a-z])/g, function(m, a, c){ return a + c.toUpperCase(); });
  }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  /* A scene class's fact, to follow "Here, ": lower case unless it starts with the person's name. */
  function factOf(cls, w){ var f = fill(FACT[cls], w); return f.indexOf(w.name) === 0 ? f : f.charAt(0).toLowerCase() + f.slice(1); }
  function choice(key, label, opts, practice, level){
    var c = -1; opts.forEach(function(o, i){ if(o.ok) c = i; });
    return { key: key, kind: 'choice', label: label, options: opts.map(function(o){ return o.t; }), why: opts.map(function(o){ return (o.ok ? 'Yes. ' : 'Not this one. ') + o.why; }), correct: c, practice: practice || '1.A', level: level || 'apply' };
  }
  /* The concept step: the key, its twin (the concept students mix it up with) and others from the kind's pool.
     Every explanation ends with the scene's own fact, which is true of the case shown. */
  function conceptStep(r, key, label, right, twin, pool, fact){
    var others = M.shuffle(r, pool.filter(function(k){ return k !== right && k !== twin; })).slice(0, twin ? 2 : 3);
    var keys = [right].concat(twin ? [twin] : []).concat(others);
    return choice(key, label, keys.map(function(k){ return { t: CONCEPTS[k].name, ok: k === right, why: CONCEPTS[k].why + ' Here, ' + fact + '.' }; }));
  }
  /* A prediction step. dir is 'higher', 'lower' or 'same' (or 'better' / 'worse' with the group words); the options
     read "More likely", "Less likely", "About as likely" so no option is given away by its length. */
  var DIR_WORDS = { higher: 'more likely', lower: 'less likely', 'about the same': 'about as likely' };
  function dirStep(key, label, dir, whyRight, words){
    if(!words){ words = ['more likely', 'less likely', 'about as likely']; dir = DIR_WORDS[dir] || dir; }
    return choice(key, label, words.map(function(w){ return { t: cap(w), ok: w === dir, why: w === dir ? whyRight : 'The research points the other way: ' + whyRight.charAt(0).toLowerCase() + whyRight.slice(1) }; }), '1.A', 'analyze');
  }
  /* A research step: one true finding from the pool and three false ones. Every entry is [text, feedback, topic].
     The citation lives in the feedback, never in an option, and no option uses an absolute word ("every", "never",
     "always", "only" and the like), so the key cannot be found by its form (review 2026-12-23, M1). A false finding
     on the key's own topic (its mirror) is never shown beside it. Most of the time at least one false one is as long
     as the true one, so the key is not given away by its length either. */
  function studyStep(r, key, label, st){
    var t = r.pick(st.right), all = M.shuffle(r, st.wrongs.filter(function(w){ return w[2] !== t[2]; })), wr = all.slice(0, 3);
    if(r() < 0.8 && !wr.some(function(w){ return w[0].length >= t[0].length; })){ var long = all.filter(function(w){ return w[0].length >= t[0].length; })[0]; if(long) wr[2] = long; }
    return choice(key, label, [{ t: t[0], ok: true, why: 'That is what the research found. ' + t[1] }].concat(wr.map(function(w){ return { t: w[0], ok: false, why: w[1] }; })), '2.A', 'analyze');
  }
  /* A scene with the predict changes that fit it (FIT, below): scene(r, cls) -> { cls, i, t, fit }. */
  function scene(r, cls){ var i = r.int(0, BANK[cls].length - 1); return { cls: cls, i: i, t: BANK[cls][i], fit: FIT[cls] ? FIT[cls][i] : null }; }
  function weighted(r, list){ var x = r(), a = 0; for(var i = 0; i < list.length; i++){ a += list[i][1]; if(x < a) return list[i][0]; } return list[list.length - 1][0]; }
  var AUD = ['while {n} coworkers watch', 'in front of {n} spectators', 'as {n} classmates look on', 'with {n} people watching closely', 'while {n} friends gather to watch'];
  /* Pick one of the changes a scene lists; a text of 1 means the kind's default wording. */
  function pickChange(r, sc, DEF){ var ids = Object.keys(sc.fit), id = r.pick(ids), t = sc.fit[id]; return { id: id, t: t === 1 ? DEF[id] : t }; }

  /* ------------------------------------------------------------ the changes that fit each scene (review M3)
     A predict step only draws a change from its scene's own list, so every change makes sense in the scene and
     its key is right there: no uniform for an authority already in uniform, no "answers privately" where nobody
     answers, no shouted "Help!" where there is no person in trouble. Indexes follow BANK[cls]. */
  var CONF_DEF = {
    partner: 'Before # answers, one of the others breaks from the group and says what # thinks.',
    private: 'Everyone now answers privately, in writing, instead of in front of the others.',
    smaller: 'Only one other person, not {n}, says this before #.',
    larger: 'Instead of {n}, about {n2} people say this first, all agreeing.',
    friends: 'The others are a group # badly wants to be accepted by.',
    clear: 'The situation becomes clear, so # can easily see the right answer.',
    experts: 'The others are known experts at exactly this kind of question.',
    harder: 'The situation becomes even harder for # to judge.'
  };
  var OBEY_DEF = {
    phone: 'The person giving the order leaves and gives it by phone instead.',
    peers: 'Two other people given the same order refuse, in front of #.',
    peersObey: 'This time, # sees two other people given the same order obey it at once.',
    office: 'The same order comes from a little-known firm in a run-down office building, not a famous, respected institution.'
  };
  var BY_DEF = {
    alone: 'Only one person had been there to notice.',
    more: 'Three times as many people had been there.',
    named: 'Someone points at one onlooker and says, "You, in the red jacket, call for help."',
    aloneMe: '# had been there alone, with no one else to watch.',
    moreCalm: 'Three times as many people had been there, all just as calm.'
  };
  var FIT = {
    normative: [
      { partner: 'Before # votes, one of the others raises a hand for the right answer.', private: 'The poll is now taken privately, on paper, instead of by a show of hands.', smaller: 'Only one other student, not {n}, raises a hand for the wrong answer first.', larger: 'Instead of {n}, about {n2} students raise their hands for the wrong answer first.', friends: 1 },
      { partner: 1, private: 1, smaller: 1, larger: 1 },
      { partner: 'Before # speaks, one friend says the movie was boring.', smaller: 'Only one friend, not {n}, says the movie was great before # speaks.', larger: 'Instead of {n}, about {n2} friends say they loved it first.' },
      { partner: 'One other player keeps wearing a different brand.', smaller: 'Only one other player, not all {n}, wears that brand.', larger: 'Instead of {n}, about {n2} players on the team wear that brand.' },
      { partner: 'Before # chooses, one of the others picks the cola # thinks tastes better.', private: 'Everyone now marks a choice privately on a card.', smaller: 'Only one classmate, not {n}, picks that cola first.', larger: 'Instead of {n}, about {n2} classmates pick that cola first.', friends: 1 },
      { partner: 'Before # answers, one teammate says Canberra.', private: 'Each teammate now writes an answer privately instead of saying it.', smaller: 'Only one teammate, not {n}, says Sydney first.' },
      { partner: 'One coworker starts speaking up in meetings when disagreeing.', private: 'Ideas are now collected through an anonymous online form instead of in the meeting.' },
      { partner: 'One of the friends does not laugh either.', smaller: 'Only one friend, not {n}, laughs at the joke.' },
      { partner: 'Before # answers, one student gives the song a 5.', private: 'Ratings are now written privately on cards.', smaller: 'Only one student, not {n}, gives it a 9 before #.', larger: 'Instead of {n}, about {n2} students give it a 9 first.', friends: 1 },
      { partner: 'Before # answers, one of the others says line C.', private: 'Everyone now writes the answer privately instead of saying it out loud.', smaller: 'Only one person, not {n}, says line A before #.', larger: 'Instead of {n}, about {n2} people say line A first.', friends: 1 },
      { partner: 'Before # posts, one friend writes that the rule is unfair.', private: 'The class is asked about the rule in an anonymous poll instead of the group chat.', smaller: 'Only one friend, not {n}, praises the rule in the chat.', larger: 'Instead of {n}, about {n2} friends praise the rule in the chat.' },
      { partner: 'Before # speaks, one relative says the dish is mild.', smaller: 'Only one relative, not {n}, says the dish is too spicy.' },
      { partner: 'Before # answers, one classmate gives the answer # worked out.', private: 'Everyone now writes the answer privately instead of saying it.', smaller: 'Only one classmate, not {n}, gives the other answer first.', larger: 'Instead of {n}, about {n2} classmates give the other answer first.', friends: 1 },
      { partner: 'One friend says the map shows the shorter trail is shorter.', smaller: 'Only one friend, not {n}, insists the shorter trail is longer.' }
    ],
    informational: [
      { partner: 'One of the other hikers takes the right fork instead.', clear: 'The fog lifts, and the trail sign is easy to read.', experts: 'The other hikers are park rangers who know these trails.', harder: 'The fog gets even thicker, so # can barely see the trail.' },
      { clear: 'An email from the boss spells out the dress code for the visit.' },
      { clear: 'A card at each seat shows which fork to use first.', experts: 'The other guests are known experts on table manners in this country.' },
      { partner: 'One of the others gives a very different estimate first.', experts: 'The others are known experts at judging distances in the dark.', harder: 'The light becomes even fainter and harder to judge.' },
      { partner: 'One rider near # stays on the train.', clear: 'The announcement is repeated clearly on a screen.', harder: 'The next announcement is even harder to make out.' },
      { partner: 'One of the others heads right instead.', clear: 'Lit exit signs point the way.' },
      { partner: 'One classmate explains why they chose A instead.', clear: 'The teacher gives a hint that makes the answer easy to see.', experts: 'The classmates who chose B are the best in the class at this topic.', harder: 'The question is reworded so it is even harder to follow.' },
      { clear: 'A trusted review site shows both restaurants\' ratings.', experts: 'The people waiting are local food critics.' },
      { partner: 'One visitor nearby puts the camera away.', clear: 'A sign at the door says whether photos are allowed.', experts: 'The visitors taking pictures are museum staff.' },
      { partner: 'One of the others chooses the right one first.', clear: 'The two shades are made very different, so the darker one is easy to see.', experts: 'The others are known experts at judging shades.', harder: 'The two shades are made even more alike.' },
      { clear: 'A sign in the hall points to the lunchroom.' },
      { clear: 'The menu prints the usual tip for the country.' },
      { partner: 'One classmate picks a different answer first.', experts: 'The classmates who chose it are known history buffs.' },
      { clear: 'A poster on the wall shows how to tie in, step by step.', experts: 'The climbers nearby are the gym\'s instructors.' }
    ],
    obedience: [
      { phone: 'The coach leaves and gives the order by phone instead.', peers: 'Two teammates given the same order stop running, in front of #.', peersObey: 'This time, # sees two teammates given the same order keep running without a word.' },
      { peers: 'Two other drivers told to move refuse, in front of #.', peersObey: 'This time, # sees two other drivers told to move do it at once.' },
      { phone: 'The manager leaves and gives the order by phone instead.', peers: 'Two coworkers given the same order refuse, in front of #.', peersObey: 1, office: 'The same manager gives the order at a little-known firm in a run-down office building, not a famous company.' },
      { phone: 'The teacher gives the order in a phone call instead of in person.', peers: 'Two classmates given the same order refuse, in front of #.' },
      { peers: 'Two other patients told to skip breakfast eat anyway, in front of #.', office: 'The same doctor gives the order from a run-down clinic no one has heard of, not a well-known hospital.' },
      { phone: 'The supervisor leaves and gives the order by phone instead.', peers: 'Two coworkers given the same order refuse, in front of #.', peersObey: 1 },
      { peers: 'Two other passengers told the same thing keep typing, in front of #.', peersObey: 'This time, # sees two other passengers close their laptops at once.' },
      { peers: 'Two other recruits given the same order refuse, in front of #.', peersObey: 1 },
      { phone: 'The principal gives the order in a phone call instead of in person.', peers: 'Two other students told to take down their posters refuse, in front of #.' },
      { peers: 'Two other swimmers ordered out stay in the pool, in front of #.', peersObey: 'This time, # sees two other swimmers climb out at once.' },
      { phone: 'The camp director leaves and gives the order by phone instead.', peers: 'Two other campers told the same thing refuse, in front of #.', peersObey: 1 },
      { phone: 'The store manager leaves and gives the order by phone instead.', peers: 'Two coworkers given the same order refuse, in front of #.', office: 'The same manager gives the order at a run-down shop no one has heard of, not a well-known store.' },
      { peers: 'Two other visitors told to leave stay put, in front of #.', peersObey: 'This time, # sees two other visitors leave at once.' },
      { peers: 'Two other people told to step back stay where they are, in front of #.', peersObey: 'This time, # sees two other people step back at once.' }
    ],
    diffusion: [
      { alone: 1, more: 1, named: 1 }, { alone: 1, more: 1, named: 1 },
      { alone: 'The message had gone to only one friend.', more: 'The message had gone to a group three times as large.', named: 'The message had named one friend and asked that friend directly.' },
      { alone: 1, more: 1, named: 1 }, { alone: 1, more: 1, named: 1 }, { alone: 1, more: 1, named: 'Someone points at one onlooker and says, "You, in the red cap, call for help."' },
      { alone: 'Only one classmate had been on the call.', more: 'Three times as many classmates had been on the call.', named: 'Another student had said one classmate\'s name and asked that classmate to tell the teacher.' },
      { alone: 1, more: 1, named: 1 }, { alone: 1, more: 1, named: 1 }, { alone: 1, more: 1, named: 1 }, { alone: 1, more: 1, named: 1 }, { alone: 1, more: 1, named: 1 }, { alone: 1, more: 1, named: 1 },
      { alone: 'The post had gone to only one neighbor.', more: 'The post had gone to a group three times as large.', named: 'The post had named one neighbor and asked that neighbor to knock.' }
    ],
    calm: [
      { aloneMe: 1, moreCalm: 1, clear: 'The smoke turns thick and black, and flames show under the door.' },
      { aloneMe: 1, moreCalm: 1, clear: 'The shouting had clearly been a cry of "Help, call the police!"' },
      { aloneMe: 1, moreCalm: 1, clear: 'The man had clearly called out, "Help, I can\'t breathe!"' },
      { aloneMe: 1, moreCalm: 1, clear: 'The alarm had been followed by an announcement: "This is not a drill. Leave the building now."' },
      { aloneMe: 1, moreCalm: 1, clear: 'Someone runs in shouting that a car has crashed outside and people are hurt.' },
      { aloneMe: 1, moreCalm: 1, clear: 'The child had clearly shouted, "Help! I don\'t know this man!"' },
      { aloneMe: 1, moreCalm: 1, clear: 'Sparks start to fly from the wet light.' },
      { aloneMe: 1, moreCalm: 1, clear: 'The smell of gas becomes strong and unmistakable.' },
      { aloneMe: 1, moreCalm: 1, clear: 'The woman had clearly said, "Please help me, I feel faint."' },
      { aloneMe: 1, moreCalm: 1, clear: 'An alert on everyone\'s phone says a tornado warning is in effect: take shelter now.' }
    ]
  };

  /* ------------------------------------------------------------ research steps (pools, so the key is never one fixed sentence) */
  var CONF_STUDY = {
    right: [
      ['A large 2023 replication in Switzerland found that about a third of answers still went along.', 'Franzen and Mader (2023) found about 33%, close to Asch\'s rate.', 'replic'],
      ['A review of 133 line studies found that conformity was higher in more collectivist cultures.', 'Bond and Smith (1996) reviewed 133 studies from 17 countries.', 'culture'],
      ['A review of line studies found that conformity in US samples had declined steadily since the 1950s.', 'Bond and Smith (1996) found the US rate fell over the decades.', 'trend'],
      ['In Asch\'s own studies, about one participant in four kept to the correct answer throughout the critical trials.', 'Asch (1956): about a quarter never went along; about three quarters went along at least once.', 'resist'],
      ['Answering privately instead of aloud lowered conformity, a sign of normative influence at work.', 'Deutsch and Gerard (1955) found less conformity when answers were private.', 'private']
    ],
    wrongs: [
      ['A large 2023 replication in Switzerland found that about 5% of answers went along with the group, far below Asch\'s rate.', 'It found about 33%, close to Asch\'s rate (Franzen and Mader, 2023).', 'replic'],
      ['Later line studies found that about 80% of answers on the critical trials went along with the wrong group.', 'About a third of answers went along, and about a quarter of people did not go along at all.', 'replic'],
      ['A review of 133 line studies found that conformity was higher in more individualist cultures.', 'It was higher in more collectivist cultures (Bond and Smith, 1996).', 'culture'],
      ['Conformity kept rising steadily as the group grew, up to groups of ten to fifteen people.', 'It leveled off after about three or four people.', 'size'],
      ['Later work traced the wrong answers to the participants\' poor eyesight rather than to the group.', 'People judging alone made errors on fewer than 1% of trials, so they could see the lines.', 'eyes'],
      ['Answering privately instead of aloud raised conformity, a sign of informational influence.', 'Private answers lowered conformity: there was no one to stand out in front of (Deutsch and Gerard, 1955).', 'private'],
      ['A review of line studies found that conformity in US samples had risen sharply since the 1950s.', 'It declined over the decades in US studies (Bond and Smith, 1996).', 'trend']
    ]
  };
  var OBEY_STUDY = {
    right: [
      ['A partial replication that stopped at 150 volts found that 70% went past that point, close to Milgram\'s 82.5%.', 'Burger (2009) stopped at 150 volts for ethical reasons.', 'replic'],
      ['Across 21 of Milgram\'s conditions, an average of about 43% of participants went on to the last switch.', 'Haslam and colleagues (2014) pooled the conditions.', 'avg'],
      ['When the experimenter gave orders by phone instead of in person, 22.5% of participants went to the last switch.', 'Milgram (1974): against 65% with the experimenter in the room.', 'phone'],
      ['When two other "teachers" (actors) refused to go on, 10% of participants went to the last switch.', 'Milgram (1974): 4 of 40 men.', 'peers'],
      ['With the learner in the same room instead of behind a wall, obedience to the last switch fell to 40%.', 'Milgram (1974): and to 30% when the teacher had to touch the learner.', 'room']
    ],
    wrongs: [
      ['Across Milgram\'s many conditions, obedience to the last switch stayed above 85% in most of the ones he ran.', 'In the conditions shown here, 10% to 65% went to the end; across all of Milgram\'s conditions, from none to over 90%.', 'avg'],
      ['An ethics board today would likely approve the original study as it was first run, deception included.', 'Its deception and stress led to stronger research protections; a full replication is not allowed today.', 'ethics'],
      ['Obedience to the end was about the same whether the experimenter stayed in the room or phoned in orders.', 'By phone, obedience to the end fell to 22.5% (Milgram, 1974).', 'phone'],
      ['Moving the learner into the same room as the teacher raised obedience to the end to about 80%.', 'Obedience fell as the learner came closer: 40% in the same room, 30% with touch (Milgram, 1974).', 'room'],
      ['Later work found that the participants\' personalities explained their obedience far better than the situation did.', 'The same kinds of people obeyed far less when the situation changed, which is the point of the studies.', 'person'],
      ['A partial replication that stopped at 150 volts found that about 20% went past that point.', 'Burger (2009) found 70%, close to Milgram\'s comparable 82.5%.', 'replic']
    ]
  };
  var BY_STUDY = {
    right: [
      ['A review of more than 100 studies found the bystander effect is real but weaker when the danger is clear.', 'Fischer and colleagues (2011) reviewed the studies.', 'review'],
      ['In camera footage of real public conflicts, at least one bystander helped in about 9 of 10 cases.', 'Philpot and colleagues (2020) studied footage from three countries.', 'footage'],
      ['In the intercom study, 85% who thought they were alone reported the seizure in time, against 31% with four others.', 'Darley and Latané (1968).', 'intercom'],
      ['In a smoke-filled room study, 75% of people waiting alone reported the smoke, far more than people with calm strangers.', 'Latané and Darley (1968).', 'smoke'],
      ['The newspaper that first told the Kitty Genovese story later admitted it had exaggerated how many people saw the attack.', 'The New York Times later called its count of 38 witnesses an exaggeration.', 'genovese']
    ],
    wrongs: [
      ['In camera footage of real public conflicts, a bystander helped in about 1 of 10 cases.', 'In about 9 of 10 recorded conflicts at least one bystander helped (Philpot and colleagues, 2020).', 'footage'],
      ['The story that 38 neighbors watched the Kitty Genovese attack and did nothing has since been confirmed as accurate.', 'The newspaper that told it later said the number of witnesses was exaggerated.', 'genovese'],
      ['A review of more than 100 studies found the bystander effect is strongest when the danger is clear.', 'It is weaker when the danger is clear (Fischer and colleagues, 2011).', 'review'],
      ['In the intercom study, people who thought they were alone and people in groups reported the seizure about equally often.', 'Alone, 85% reported the seizure in time; with four others, 31% (Darley and Latané, 1968).', 'intercom'],
      ['In a smoke-filled room study, people waiting with calm strangers reported the smoke more often than people waiting alone.', 'Alone, 75% reported it; with calm strangers, far fewer did (Latané and Darley, 1968).', 'smoke'],
      ['The bystander effect shows up in online settings and group chats but not in face-to-face emergencies.', 'The classic studies were in person (the smoke-filled room had people sitting together), and a review of more than 100 studies found the effect across many face-to-face settings (Fischer and colleagues, 2011).', 'online']
    ]
  };
  var FEST_STUDY = {
    right: [
      ['Students paid $1 to call a dull task fun later rated it as more enjoyable than students paid $20 did.', 'Festinger and Carlsmith (1959): +1.35 for $1 against −0.05 for $20.', 'pay'],
      ['Students paid $20 had a good outside reason for calling the task fun, so they felt little need to change their view.', 'Festinger and Carlsmith (1959).', 'reason'],
      ['People who went through a harder initiation to join a group later liked the group more.', 'Aronson and Mills (1959).', 'effort'],
      ['After choosing between two similar items, people rated the one they chose higher than before choosing.', 'Brehm (1956).', 'choice']
    ],
    wrongs: [
      ['Students paid $20 to call the dull task fun later rated it as more enjoyable than students paid $1 did.', 'The $1 group rated it higher: $20 was a good enough reason for the lie (Festinger and Carlsmith, 1959).', 'pay'],
      ['Students paid $1 had a good outside reason for calling the task fun, so they felt little need to change their view.', 'A dollar is a poor reason for a lie; the $20 group had the good outside reason.', 'reason'],
      ['To ease dissonance, people usually change their behavior and rarely change their attitudes.', 'The classic finding is an attitude that changes to fit what was already done.', 'mode'],
      ['People who went through an easier initiation to join a group later liked the group more.', 'A harder, more embarrassing initiation led to more liking (Aronson and Mills, 1959).', 'effort'],
      ['After choosing between two similar items, people rated the one they turned down higher than before.', 'They rated the chosen item higher and the rejected one lower (Brehm, 1956).', 'choice'],
      ['Actions people freely choose create less dissonance than the same actions when they are forced into them.', 'Choice increases dissonance: a forced action already has an outside reason.', 'freedom']
    ]
  };

  /* ------------------------------------------------------------ kinds */
  function genConformity(r, ctx){
    var cls = r() < 0.5 ? 'normative' : 'informational', sc = scene(r, cls), n = r.int(3, 6), w = who(r);
    var ch = pickChange(r, sc, CONF_DEF), n2 = n + r.int(7, 9);
    var dir = { partner: 'lower', private: 'lower', smaller: 'lower', larger: 'about the same', friends: 'higher', clear: 'lower', experts: 'higher', harder: 'higher' }[ch.id];
    var whyDir = {
      partner: 'One person who breaks the group\'s agreement makes it easier to resist; in Asch\'s studies a single partner cut conformity to about a sixth of its usual level.',
      private: 'Answering in private removes the fear of standing out, so normative conformity drops.',
      smaller: 'With only one other person, conformity is far lower: about 3% of answers went along with one person in Asch\'s studies, against about 33% with three.',
      larger: 'Beyond three or four people, adding more barely changes conformity: about 33% with three and about 31% with ten to fifteen in Asch\'s studies.',
      friends: 'A group whose approval matters more brings more pressure to fit in, so normative conformity rises.',
      clear: 'Informational influence depends on being unsure; once the answer is clear, there is less reason to rely on others.',
      experts: 'People rely more on others who seem to know better, so informational conformity rises with the others\' expertise.',
      harder: 'The less sure people are, the more they rely on others, so informational conformity rises.'
    }[ch.id];
    var text = fill(sc.t, w, n);
    return {
      type: 'conformity', ctx: ctx.id, topic: ctx.topic, given: { cls: cls, scene: cls + ':' + sc.i, n: n, change: ch.id, name: w.name },
      text: '<p>Invented scenario. ' + text + '</p>',
      steps: [conceptStep(r, 'concept', 'Which kind of influence explains what ' + w.name + ' does?', cls, cls === 'normative' ? 'informational' : 'normative', ['obedience', 'groupthink', 'polarization', 'diffusion', 'deindividuation', 'facilitation'], factOf(cls, w)),
        dirStep('predict', 'Now this changes: ' + fill(ch.t, w, n, n2) + ' Compared with before, how likely is ' + w.name + (cls === 'informational' ? ' to rely on what the others do?' : ' to go along?'), dir, whyDir),
        studyStep(r, 'study', 'Asch\'s line studies are the classic test of conformity. What did research on them find?', CONF_STUDY)],
      solution: [CONCEPTS[cls].why + ' Here, ' + factOf(cls, w) + '.', whyDir, 'Asch\'s line studies: about a third of answers went along with a wrong majority of three or more; one ally cut that sharply.'],
      figure: { kind: 'conformity', n: n, partner: ch.id === 'partner', cls: cls }
    };
  }
  function genObedience(r, ctx){
    var cls = weighted(r, [['obedience', 0.6], ['peer', 0.2], ['foot', 0.2]]), sc = scene(r, cls), w = who(r), n = r.int(3, 6);
    var key = cls === 'peer' ? 'conformity' : cls;
    var steps = [conceptStep(r, 'concept', 'Which concept best describes what ' + w.name + ' does?', key, key === 'obedience' ? 'conformity' : 'obedience', ['obedience', 'conformity', 'foot', 'facilitation', 'deindividuation', 'diffusion', 'reciprocity'].filter(function(k){ return k !== key; }), factOf(cls, w))];
    var sol = [CONCEPTS[key].why + ' Here, ' + factOf(cls, w) + '.'], ch = null;
    if(cls === 'obedience'){
      ch = pickChange(r, sc, OBEY_DEF);
      var dir = ch.id === 'peersObey' ? 'higher' : 'lower';
      var whyDir = { phone: 'An authority who is not physically present gets less obedience: in Milgram\'s phone condition 22.5% went to the end, against 65% with the experimenter in the room.',
        peers: 'Seeing others refuse makes it easier to disobey: when two actors refused, 4 of 40 (10%) went to the end.',
        office: 'A less prestigious, less legitimate setting brings less obedience: when the same study ran in a run-down office building under a little-known firm\'s name, 47.5% went to the end, against 65% at Yale.',
        peersObey: 'Seeing others carry out an order makes going along feel normal and refusing feel harder, so obedience is likely to rise. No study ran this exact case, but Milgram found that peers pull hard both ways: when two peers refused, 10% went to the end, and when a peer pressed the switches while the participant only read the words, 92.5% did.' }[ch.id];
      steps.push(dirStep('predict', 'Now this changes: ' + fill(ch.t, w, n) + ' Compared with before, how likely is ' + w.name + ' to obey?', dir, whyDir));
      sol.push(whyDir);
    }
    steps.push(studyStep(r, 'study', 'Milgram\'s studies are the classic test of obedience. What did research on obedience find?', OBEY_STUDY));
    sol.push('Milgram: 65% obeyed to the end in the first study; less when the learner was closer, the authority less present or less legitimate, or peers refused.');
    return {
      type: 'obedience', ctx: ctx.id, topic: ctx.topic, given: { cls: cls, scene: cls + ':' + sc.i, change: ch && ch.id, name: w.name },
      text: '<p>Invented scenario. ' + fill(sc.t, w, n) + '</p>', steps: steps, solution: sol,
      figure: { kind: 'obedience', cond: ch ? (ch.id === 'peersObey' ? 'voice' : ch.id) : 'voice' }
    };
  }
  function genBystander(r, ctx){
    var cls = r() < 0.56 ? 'diffusion' : 'calm', sc = scene(r, cls), n = r.int(6, 20), w = who(r);
    var key = cls === 'diffusion' ? 'diffusion' : 'informational';
    var total = r.pick([20, 25, 40, 50]), helped = r.int(Math.round(total * 0.15), Math.round(total * 0.45));
    var pct = S().evaluate({ fn: 'mul', args: [{ fn: 'div', args: [helped, total] }, 100] });
    var cell = M.cell(pct, 0.005, [{ value: S().evaluate({ fn: 'div', args: [helped, total] }), why: 'That is the fraction. Multiply by 100 to get a percent.' }, { value: S().evaluate({ fn: 'sub', args: [100, pct] }), why: 'That is the percent of scenes in which no one stepped in.' }], 0.051);
    var ch = pickChange(r, sc, BY_DEF), cid = ch.id === 'aloneMe' ? 'alone' : ch.id === 'moreCalm' ? 'more' : ch.id;
    var whyDir = {
      alone: 'Alone, a person cannot pass the job to anyone else: in the intercom study 85% of people who thought they were alone reported the seizure in time, against 31% who thought four others heard it.',
      more: cls === 'calm' ? 'More calm faces make the situation look even less like an emergency, and spread the job thinner: in the smoke-filled room, people with calm strangers reported far less often than people alone.' : 'Each added onlooker spreads the job thinner, so each person is less likely to act.',
      named: 'Picking out one person by name puts the responsibility on that person, so that person is more likely to act.',
      clear: 'A clear emergency removes the doubt that a calm crowd feeds on, so people are more likely to act; the bystander effect is weaker when the danger is clear.'
    }[cid];
    return {
      type: 'bystander', ctx: ctx.id, topic: ctx.topic, given: { cls: cls, scene: cls + ':' + sc.i, n: n, total: total, helped: helped, change: cid },
      text: '<p>Invented scenario. ' + fill(sc.t, w, n) + '</p><p>Invented survey for practice: researchers staged a scene like this ' + total + ' times; in ' + helped + ' of them, someone stepped in (helped or reported it) within one minute.</p>',
      steps: [conceptStep(r, 'concept', 'Which concept best explains why no one acts?', key, key === 'diffusion' ? 'informational' : 'diffusion', ['loafing', 'fae', 'obedience', 'deindividuation'], factOf(cls, w)),
        dirStep('predict', 'Suppose instead: ' + fill(ch.t, w, n) + ' Compared with the scene, how likely is a person there to step in?', cid === 'more' ? 'lower' : 'higher', whyDir),
        { key: 'percent', kind: 'num', label: 'In the invented survey, in what percent of the scenes did someone step in within one minute?', hint: 'Divide the scenes where someone stepped in by all the scenes, then multiply by 100.', cell: cell, d: 1, unit: '%', practice: '3.B', level: 'apply' },
        studyStep(r, 'study', 'What did research on the bystander effect find?', BY_STUDY)],
      solution: [CONCEPTS[key].why + ' Here, ' + factOf(cls, w) + '.', whyDir, 'Percent = ' + helped + ' / ' + total + ' × 100 = ' + M.fixed(pct, 1) + '%.', 'In the intercom study, 85% alone and 31% with four others reported the seizure before it ended (Darley and Latané, 1968).'],
      figure: { kind: 'bystander', others: n > 4 ? 4 : n }
    };
  }
  var FIX = {
    polarization: ['Add members who start out with different views before the discussion begins.', 'Bring in people who lean the other way, so both sides are heard in the talk.'],
    groupthink: ['Have one member argue against the plan on purpose, and invite outside experts.', 'Ask the leader to hold back an opinion and invite every doubt before voting.'],
    deindividuation: ['Make people identifiable, for example with name tags, real names and no masks.', 'Use real names and visible faces, so that each person can be seen and known.']
  };
  /* Wrong fixes, per effect, so each one is a fix someone might try for that setting (review S3). */
  var BAD_FIX = {
    talk: [
      ['Make the group much larger and keep the vote anonymous until the end.', 'A bigger group of like-minded people does not bring in other views.'],
      ['Give the group less time to talk and more pressure to reach agreement fast.', 'Pressure to agree feeds these effects instead of easing them.'],
      ['Let the most confident member do the talking while the others listen.', 'Silencing other voices makes these effects worse.'],
      ['Seat close friends who already agree with one another strongly on the issue.', 'A group of like-minded friends is where these effects grow.'],
      ['Have the leader announce a favorite choice at the start of the meeting.', 'A leader\'s early choice adds pressure to go along.'],
      ['Remind everyone, again and again, that the group must look united to outsiders.', 'A push to look united silences doubts.']
    ],
    deindividuation: [
      ['Hand out matching masks or hoods, so that the people in the crowd look alike.', 'Matching disguises make people feel more anonymous, which feeds deindividuation.'],
      ['Turn the lights down low, so that faces in the crowd are harder to make out.', 'Darkness adds to the sense of being anonymous.'],
      ['Let people post under random usernames that change automatically each day.', 'Changing usernames make people harder to identify, not easier.'],
      ['Make the crowd much bigger, so that each person is a smaller part of it.', 'A bigger crowd makes each person feel less noticed.'],
      ['Remove the cameras and the staff, so that people in the crowd feel unwatched.', 'Feeling unwatched lowers self-awareness and restraint.']
    ]
  };
  function genGroups(r, ctx){
    var cls = weighted(r, [['facilEasy', 0.17], ['facilHard', 0.17], ['loafing', 0.18], ['polarization', 0.17], ['groupthink', 0.17], ['deindividuation', 0.14]]);
    var sc = scene(r, cls), w = who(r), n = r.int(3, 8), aud = r.int(0, AUD.length - 1);
    var t = fill(sc.t.replace('{aud}', AUD[aud]), w, n);
    var key = cls === 'facilEasy' || cls === 'facilHard' ? 'facilitation' : cls;
    var twin = { facilitation: 'loafing', loafing: 'facilitation', polarization: 'groupthink', groupthink: 'polarization', deindividuation: 'loafing' }[key];
    var pool = ['facilitation', 'loafing', 'deindividuation', 'polarization', 'groupthink', 'diffusion'];
    var fact = factOf(cls, w), steps, sol;
    if(key === 'facilitation' || key === 'loafing'){
      var whyDir = cls === 'facilEasy' ? 'An audience raises arousal, which helps on easy, well-practiced tasks: good pool players went from 71% to 80% of shots when four people watched (Michaels and colleagues, 1982).' :
        cls === 'facilHard' ? 'An audience raises arousal, which hurts on hard or new tasks: weaker pool players went from 36% to 25% of shots when four people watched (Michaels and colleagues, 1982).' :
        'When effort is pooled and no one is judged alone, each person tends to slack: people who believed five others were shouting with them shouted at 74% of their solo effort (Latané, Williams and Harkins, 1979).';
      steps = [key === 'loafing' ? dirStep('predict', 'Compared with working alone, each person will most likely put in:', 'less effort than alone', whyDir, ['more effort than alone', 'less effort than alone', 'about the same effort'])
        : dirStep('predict', 'Compared with doing it alone, ' + w.name + '\'s performance will most likely be:', cls === 'facilEasy' ? 'better than alone' : 'worse than alone', whyDir, ['better than alone', 'worse than alone', 'about the same']),
        conceptStep(r, 'concept', 'Which concept explains this?', key, twin, pool, fact)];
      sol = [whyDir, CONCEPTS[key].why + ' Here, ' + fact + '.'];
    } else {
      var fx = r.pick(FIX[key]), bad = M.shuffle(r, BAD_FIX[key === 'deindividuation' ? 'deindividuation' : 'talk']).slice(0, 3);
      steps = [conceptStep(r, 'concept', 'Which group effect is this?', key, twin, pool, fact),
        choice('which', 'Which change would most likely reduce it?', [{ t: fx, ok: true, why: { polarization: 'Polarization grows when like-minded people discuss; mixed views slow it.', groupthink: 'Inviting dissent and outside views breaks the pressure for harmony.', deindividuation: 'Deindividuation depends on feeling anonymous; being identifiable restores self-awareness.' }[key] }].concat(bad.map(function(b){ return { t: b[0], ok: false, why: b[1] }; })), '1.B', 'analyze')];
      sol = [CONCEPTS[key].why + ' Here, ' + fact + '.', 'To reduce it: ' + fx.charAt(0).toLowerCase() + fx.slice(1)];
    }
    return {
      type: 'groups', ctx: ctx.id, topic: ctx.topic, given: { cls: cls, scene: cls + ':' + sc.i, concept: key, aud: aud },
      text: '<p>Invented scenario. ' + t + '</p>', steps: steps, solution: sol,
      figure: { kind: 'groups', setting: key === 'loafing' ? 'pooled' : key === 'facilitation' ? 'watched' : key, task: cls === 'facilEasy' ? 'easy' : cls === 'facilHard' ? 'hard' : 'none', n: n }
    };
  }
  /* Attribution (review S1): step 1 asks how one act is explained (whose act, or which outcome, varies), so the
     key is dispositional or situational and never spells out the bias step 2 asks for. The situational class is
     someone explaining another person's act by the circumstances: step 2 then asks which bias blaming the person's
     character would have shown. */
  var ATTR_KIND = {
    dispositional: 'Dispositional: by the person\'s traits or ability',
    situational: 'Situational: by the circumstances at that moment',
    mixed: 'Both, given about equal weight',
    none: 'Neither: # gives no reason for it'
  };
  var ASK = { other: 'the other person\'s behavior', own: '#p own behavior', success: '#p success', failure: '#p failure' };
  function genAttribution(r, ctx){
    var cls = weighted(r, [['fae', 0.2], ['actorObserver', 0.315], ['selfServing', 0.315], ['situational', 0.17]]), sc = scene(r, cls), w = who(r);
    var ask = cls === 'fae' || cls === 'situational' ? 'other' : cls === 'actorObserver' ? (r() < 0.5 ? 'own' : 'other') : (r() < 0.5 ? 'success' : 'failure');
    var kk = cls === 'situational' || ask === 'own' || ask === 'failure' ? 'situational' : 'dispositional';
    var kindWhy = {
      dispositional: 'A dispositional explanation points to the person\'s own traits, character or ability.',
      situational: 'A situational explanation points to the circumstances.',
      mixed: 'Here one explanation clearly wins out over the other.',
      none: 'The scene does give an explanation.'
    };
    var said = { other: { fae: 'blames the other person\'s character', actorObserver: 'blames the other person\'s character', situational: 'points to the other person\'s circumstances' }, own: { actorObserver: 'points to the circumstances' }, success: { selfServing: 'credits #p own ability or effort' }, failure: { selfServing: 'blames the circumstances' } }[ask][cls];
    var kindFact = 'Here, # ' + said + '.';
    var concept = cls === 'situational'
      ? conceptStep(r, 'concept', 'Suppose ' + w.name + ' had blamed the other person\'s character instead. Which bias would that show?', 'fae', null, ['fae', 'actorObserver', 'selfServing', 'halo'], factOf('situational', w))
      : conceptStep(r, 'concept', 'Which bias does this show?', cls, null, ['fae', 'actorObserver', 'selfServing', 'halo'], factOf(cls, w));
    return {
      type: 'attribution', ctx: ctx.id, topic: ctx.topic, given: { cls: cls, scene: cls + ':' + sc.i, concept: cls === 'situational' ? 'fae' : cls, kind: kk, ask: ask },
      text: '<p>Invented scenario. ' + fill(sc.t, w, 0) + '</p>',
      steps: [choice('kind', fill('How does # explain ' + ASK[ask] + '?', w), ['dispositional', 'situational', 'mixed', 'none'].map(function(k){ return { t: fill(ATTR_KIND[k], w), ok: k === kk, why: fill(kindWhy[k] + ' ' + kindFact, w) }; })), concept],
      solution: [fill(ATTR_KIND[kk] + '. ' + kindFact, w), (cls === 'situational' ? CONCEPTS.fae.why + ' Here, ' + factOf('situational', w) + ', so ' + w.name + ' avoided it.' : CONCEPTS[cls].why + ' Here, ' + factOf(cls, w) + '.')],
      figure: { kind: 'attribution', cls: cls === 'situational' ? 'fae' : cls }
    };
  }
  /* Compliance (review S4): step 2 asks which other situation shows the same concept, from a fresh scene of the
     same class beside scenes of the other three, so it is a transfer question and not step 1 again. */
  var THE = { foot: 'the foot-in-the-door technique', door: 'the door-in-the-face technique', reciprocity: 'the reciprocity norm', halo: 'the halo effect' };
  var MECH = {
    foot: 'Saying yes to the small request made #o see #self as a helper, so the bigger one felt consistent.',
    door: 'After refusing the big request, the smaller one looked reasonable, like a concession to return.',
    reciprocity: 'Getting something first left # feeling #s owed something back.',
    halo: 'One appealing trait spread to #p judgment of traits #s had no evidence about.'
  };
  /* door-in-the-face works partly through reciprocity, so on a door scene the reciprocity option says so (recheck) */
  function doorNote(st, cls){
    if(cls !== 'door') return st;
    var i = st.options.indexOf(CONCEPTS.reciprocity.name);
    if(i > -1) st.why[i] = st.why[i].replace(CONCEPTS.reciprocity.why, 'Door-in-the-face works partly through reciprocity (a smaller request feels like a concession to return), but the technique named for this pattern is door-in-the-face.');
    return st;
  }
  function genCompliance(r, ctx){
    var CL = ['foot', 'door', 'reciprocity', 'halo'], cls = r.pick(CL), sc = scene(r, cls), w = who(r);
    var fact = factOf(cls, w), used = [w.name];
    function other(){ var x = who(r); while(used.indexOf(x.name) > -1) x = who(r); used.push(x.name); return x; }
    var alt = M.shuffle(r, CL.filter(function(k){ return k !== cls; }));
    var same = r.int(0, BANK[cls].length - 2); if(same >= sc.i) same++;
    var opts = [{ c: cls, i: same }].concat(alt.map(function(k){ return { c: k, i: r.int(0, BANK[k].length - 1) }; }));
    var shown = opts.map(function(o){ var x = other(); return { t: fill(BANK[o.c][o.i], x, 0), ok: o.c === cls, why: o.c === cls ? 'This is ' + THE[cls] + ' too: ' + fill(FACT[o.c], x) + '.' : 'This is ' + THE[o.c] + ': ' + fill(FACT[o.c], x) + '. In the first scene, ' + fact + '.' }; });
    return {
      type: 'compliance', ctx: ctx.id, topic: ctx.topic, given: { cls: cls, scene: cls + ':' + sc.i, concept: cls, same: cls + ':' + same, alt: opts.slice(1).map(function(o){ return o.c + ':' + o.i; }) },
      text: '<p>Invented scenario. ' + fill(sc.t, w, 0) + '</p>',
      steps: [doorNote(conceptStep(r, 'concept', 'Which concept explains this?', cls, null, CL, fact), cls),
        choice('why', 'Which of these other invented situations shows the same concept?', shown, '1.A', 'analyze')],
      solution: [CONCEPTS[cls].why + ' Here, ' + fact + '.', fill(MECH[cls], w)],
      figure: { kind: 'compliance', cls: cls }
    };
  }
  var REWARD = [[1, 20], [2, 50], [5, 100], [1, 25]];
  function genDissonance(r, ctx){
    var cls = weighted(r, [['dissonance', 0.4], ['confirmation', 0.3], ['perseverance', 0.3]]), sc = scene(r, cls), w = who(r);
    var twin = { dissonance: 'perseverance', confirmation: 'perseverance', perseverance: 'confirmation' }[cls];
    var fact = factOf(cls, w);
    var v = r.pick(['pay', 'effort', 'choice']), pr = r.pick(REWARD), a = who(r), b = who(r);
    while(b.name === a.name) b = who(r);
    var pq, po;
    if(v === 'pay'){
      pq = a.name + ' and ' + b.name + ' each do a dull task and then tell the next student it was fun. ' + a.name + ' is paid $' + pr[0] + '; ' + b.name + ' is paid $' + pr[1] + '. Who will later rate the task as more enjoyable?';
      po = [{ t: 'The one paid $' + pr[0] + ', who has no good outside reason', ok: true, why: 'A small payment does not explain the lie, so the attitude shifts to fit it: in Festinger and Carlsmith\'s study the $1 group rated the task at +1.35, the $20 group at −0.05.' },
        { t: 'The one paid $' + pr[1] + ', who has the bigger reward', ok: false, why: 'A big payment explains the lie, so there is little dissonance and little attitude change.' },
        { t: 'Both about the same, because the task was the same', ok: false, why: 'The task was the same, but the reasons for the lie were not, and that changed the ratings.' },
        { t: 'Neither, since payment has little effect on attitudes', ok: false, why: 'Payment mattered: the smaller one led to more attitude change.' }];
    } else if(v === 'effort'){
      pq = a.name + ' and ' + b.name + ' join the same club. ' + a.name + ' had to pass a long, embarrassing tryout; ' + b.name + ' just signed up. Who will likely value the club more?';
      po = [{ t: a.name + ', who went through the hard tryout to get in', ok: true, why: 'Effort that might have been wasted creates dissonance, eased by valuing the group more (Aronson and Mills, 1959).' },
        { t: b.name + ', who got in with no effort at all', ok: false, why: 'With no effort to justify, there is no dissonance to ease, so no extra liking.' },
        { t: 'Both about equally, since it is the same club', ok: false, why: 'The effort spent to join changed how much each valued it.' },
        { t: 'Neither, since effort has little effect on liking', ok: false, why: 'Effort to join raised liking for the group in the classic study.' }];
    } else {
      pq = a.name + ' and ' + b.name + ' each write an essay for a view they disagree with. ' + a.name + ' was simply told to; ' + b.name + ' was asked and freely agreed. Whose own view will likely move more toward the essay?';
      po = [{ t: b.name + '\'s, because ' + b.pr.s + ' chose to write it freely', ok: true, why: 'A freely chosen act has no outside excuse, so dissonance is higher and the view shifts more.' },
        { t: a.name + '\'s, because ' + a.pr.s + ' was told to write it', ok: false, why: 'Being told to is an outside reason, so there is less dissonance to ease.' },
        { t: 'Both about equally, since the essays were the same', ok: false, why: 'Choice made the difference: the free choice created more dissonance.' },
        { t: 'Neither, since writing has little effect on views', ok: false, why: 'Writing for a view by choice moved writers\' own views in classic studies.' }];
    }
    return {
      type: 'dissonance', ctx: ctx.id, topic: ctx.topic, given: { cls: cls, scene: cls + ':' + sc.i, concept: cls, variant: v },
      text: '<p>Invented scenario. ' + fill(sc.t, w, 0) + '</p>',
      steps: [conceptStep(r, 'concept', 'Which concept best explains what ' + w.name + ' does?', cls, twin, ['dissonance', 'confirmation', 'perseverance', 'selfServing', 'foot', 'fae', 'groupthink'].filter(function(k){ return k !== cls && k !== twin; }), fact),
        choice('predict', 'A cognitive dissonance prediction. ' + pq, po, '1.A', 'analyze'),
        studyStep(r, 'study', 'What did research on cognitive dissonance find?', FEST_STUDY)],
      solution: [CONCEPTS[cls].why + ' Here, ' + fact + '.', po[0].why, 'Festinger and Carlsmith (1959): $1 for calling a dull task fun, rated +1.35 later; $20, −0.05; no lie, −0.45 (scale −5 to +5).'],
      figure: { kind: 'dissonance', cls: cls }
    };
  }
  /* Persuasion (review S2): step 1 pairs each route with what drives it, so the two routes and their misreadings are
     the choices; step 2 changes the person's motivation or ability to think (distraction, time, personal stakes)
     and asks which route now decides, so its key does not follow from step 1; step 3 asks what would work in that
     new situation; step 4 asks how long the change in the original scene lasts. */
  var ROUTE_OPT = {
    cA: 'Central route: the strength of the arguments persuades',
    cB: 'Central route: who delivers the message persuades',
    pA: 'Peripheral route: surface cues like the speaker persuade',
    pB: 'Peripheral route: the strength of the arguments persuades'
  };
  var SHIFT = {
    central: [
      ['# now sees the same message while distracted by a loud phone call.', 'peripheral', 'Distraction takes away the ability to think the arguments through, so surface cues take over.'],
      ['# now has only a few seconds to decide, with a line waiting behind.', 'peripheral', 'Time pressure takes away the chance to weigh the arguments, so surface cues take over.'],
      ['The decision no longer affects # at all; it is for someone far away.', 'peripheral', 'With little at stake, the motivation to think hard drops, so surface cues take over.'],
      ['The message is printed out, so # can reread it slowly at home.', 'central', 'More time and attention keep the person thinking about the arguments.'],
      ['# learns the decision will cost #p own family real money.', 'central', 'Even more at stake keeps the person weighing the arguments.']
    ],
    peripheral: [
      ['# learns the decision will directly affect #p own money or health.', 'central', 'Personal stakes raise the motivation to think, so the arguments start to matter.'],
      ['# now has a quiet hour to look at the message closely, with nothing else to do.', 'central', 'Time and attention give the ability to think it through, so the arguments start to matter.'],
      ['# is told a friend will ask #o to explain the choice tomorrow.', 'central', 'Having to justify a choice raises the motivation to think it through.'],
      ['# now sees the message while also texting a friend.', 'peripheral', 'With attention split, surface cues still do the work.'],
      ['The same message now flashes past even faster, between two songs.', 'peripheral', 'Even less time to think keeps surface cues in charge.']
    ]
  };
  var MSG = {
    central: [['Stronger evidence and clearer, well-tested reasons', 'With a person thinking it through, the quality of the arguments is what persuades.'], ['Better-supported arguments that use real facts', 'A person who cares and pays attention is moved by strong arguments.']],
    peripheral: [['A more famous, attractive and likable spokesperson', 'With a person not thinking hard, surface cues such as a likable or famous source do the persuading.'], ['Catchier music and a well-known, friendly face', 'A person paying little attention is swayed by cues like music and a familiar face.']]
  };
  var BAD_MSG = [['Showing the message once, briefly, with the sound off', 'A message the person barely notices persuades by neither route.'], ['Making the message harder to understand', 'A confusing message persuades less by either route.'], ['Removing both the reasons and the spokesperson', 'With nothing to think about and no cue to follow, there is nothing to persuade.']];
  function genPersuasion(r, ctx){
    var cls = r() < 0.5 ? 'central' : 'peripheral', sc = scene(r, cls), w = who(r), fact = factOf(cls, w);
    var shI = r.int(0, SHIFT[cls].length - 1), sh = SHIFT[cls][shI], now = sh[1], twin = now === 'central' ? 'peripheral' : 'central';
    var good = r.pick(MSG[now]), other = r.pick(MSG[twin]), bad = M.shuffle(r, BAD_MSG).slice(0, 2);
    var routeKey = cls === 'central' ? 'cA' : 'pA';
    var routeWhy = { cA: CONCEPTS.central.why, cB: 'The speaker is a surface cue, which belongs to the peripheral route.', pA: CONCEPTS.peripheral.why, pB: 'The strength of the arguments belongs to the central route.' };
    return {
      type: 'persuasion', ctx: ctx.id, topic: ctx.topic, given: { cls: cls, scene: cls + ':' + sc.i, concept: cls, shift: now, shiftI: shI },
      text: '<p>Invented scenario. ' + fill(sc.t, w, 0) + '</p>',
      steps: [choice('concept', 'Which route to persuasion is this, and what does the persuading?', ['cA', 'cB', 'pA', 'pB'].map(function(k){ return { t: ROUTE_OPT[k], ok: k === routeKey, why: routeWhy[k] + ' Here, ' + fact + '.' }; })),
        choice('shift', 'Now this changes: ' + fill(sh[0], w) + ' Which route would most likely decide ' + w.name + '\'s view now?', [
          { t: 'The central route, through the reasons', ok: now === 'central', why: sh[2] },
          { t: 'The peripheral route, through the cues', ok: now === 'peripheral', why: sh[2] },
          { t: 'Both routes, weighed about equally', ok: false, why: 'One route wins out, depending on motivation and ability to think. ' + sh[2] },
          { t: 'Neither route, so no message could work', ok: false, why: 'A message can still persuade by one route or the other. ' + sh[2] }], '1.A', 'analyze'),
        choice('message', 'In that new situation, which change to the message would most likely work best on ' + w.name + '?', [{ t: good[0], ok: true, why: good[1] }, { t: other[0], ok: false, why: 'That works by the other route. ' + sh[2] }].concat(bad.map(function(b){ return { t: b[0], ok: false, why: b[1] }; })), '1.A', 'analyze'),
        choice('last', 'Back in the original scene: if ' + w.name + ' is persuaded that way, the new attitude is most likely to be:', [
          { t: 'Long-lasting and resistant to counterarguments', ok: cls === 'central', why: 'Attitudes changed by the central route are thought through, so they last and resist counterarguments.' },
          { t: 'Short-lived and easily reversed by counterarguments', ok: cls === 'peripheral', why: 'Attitudes changed by the peripheral route rest on surface cues, so they fade and reverse easily.' },
          { t: 'Turned against the message within the hour', ok: false, why: 'Being persuaded moves the attitude toward the message, not away from it.' },
          { t: 'No different from how it was before seeing the message', ok: false, why: fill('# was persuaded, so the attitude did change.', w) }
        ], '1.A', 'analyze')],
      solution: [CONCEPTS[cls].why + ' Here, ' + fact + '.', sh[2], good[1], cls === 'central' ? 'Central-route attitudes last longer and resist counterarguments.' : 'Peripheral-route attitudes are weaker and easier to reverse.'],
      figure: { kind: 'persuasion', cls: cls }
    };
  }
  var GEN = { conformity: genConformity, obedience: genObedience, bystander: genBystander, groups: genGroups, attribution: genAttribution, compliance: genCompliance, dissonance: genDissonance, persuasion: genPersuasion };
  var TYPES = Object.keys(GEN);
  function generate(r, ctx, type){
    var t = type || r.pick(ctx.types || TYPES);
    if(!GEN[t]) throw new Error('social-influence: unknown type ' + t);
    return GEN[t](r, ctx);
  }
  function byId(list, id){ return list.filter(function(x){ return x.id === id; })[0]; }

  M.register('socialInfluence', {
    ASCH: ASCH, MILGRAM: MILGRAM, PLACES: PLACES, AUTH: AUTH, milgramCond: milgramCond, DARLEY: DARLEY, FACIL: FACIL, LOAF: LOAF, FEST: FEST, DECIDE: DECIDE, PERSUADE: PERSUADE,
    CONCEPTS: CONCEPTS, FACT: FACT, BANK: BANK, FIT: FIT, AUD: AUD, CONF_STUDY: CONF_STUDY, OBEY_STUDY: OBEY_STUDY, BY_STUDY: BY_STUDY, FEST_STUDY: FEST_STUDY, MECH: MECH, FIX: FIX,
    aschPct: aschPct, aschMeasured: aschMeasured, ALLY_MIN: ALLY_MIN, byId: byId, fill: fill, NAMES: NAMES, PRON: PRON, SHIFT: SHIFT, MSG: MSG, TYPES: TYPES, generate: generate
  });
})(typeof window !== 'undefined' ? window : globalThis);
