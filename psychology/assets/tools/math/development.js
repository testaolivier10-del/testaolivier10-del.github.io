/* Development model: ApPsychMath.development (docs/appsych-architecture.md, "Tools").
   OWNED BY THIS TOOL ONLY (docs/appsych-briefs/t4.md): no other tool edits
   this file, and this tool edits no shared file. Pure functions, no DOM, so
   the validator (scripts/lib/appsych-tool-checks/development.mjs) and the
   test (scripts/test/appsych-tool-development.test.mjs) run exactly this code.

   The lifespan, as the CED's topics 3.1, 3.4 and 3.6 teach it
   (docs/appsych-ced-map.json; no psychosexual stages, which the CED excludes):
     PIAGET    the four cognitive stages with their usual ages and hallmarks
     ERIKSON   the eight psychosocial stages with their usual ages
     LANES     the timeline's rows (thinking, identity, relationships, body
               and adolescence to adulthood), each a list of bands
     ATTACH    the four attachment patterns as the strange situation shows them
     PARENT    parenting styles on two dimensions (warmth, demands)
     ADULT     crystallized and fluid intelligence across adulthood, and
               dementia as disease, not normal aging (a relative curve,
               labeled as a sketch of the pattern, not data)
   Ages are the usual textbook ages: children vary, and later research found
   several abilities earlier than Piaget thought (said in the tool's Why).

   generate(r, ctx, type) -> one seeded drill problem:
     piaget      a child's behavior: the stage, then the concept
     erikson     a person's struggle: the psychosocial stage, then the next one
     attachment  a strange-situation reunion: the pattern, then what the
                 evidence does and does not allow you to conclude
     parenting   a parent's rules and warmth: the style, then the claim
     adolescence a teen or young adult: the concept, then Erikson's stage
     adultcog    an adult's thinking: the concept, then the research trend
     methods     a study of age: the design, its weak point, then a mean
                 (ApPsychStats) from its invented data
   Every person is invented, and every study in a drill is invented and says so. */
(function(G){
  'use strict';
  var M = G.ApPsychMath;
  if(!M) return;
  function S(){ return G.ApPsychStats; }

  var PIAGET = [
    { id: 'sensorimotor', name: 'Sensorimotor', from: 0, to: 2, range: '0 to 2', short: 'Sensorimotor', hallmark: 'Learns through the senses and actions; object permanence develops.' },
    { id: 'preoperational', name: 'Preoperational', from: 2, to: 7, range: '2 to 7', short: 'Preoperational', hallmark: 'Uses words and pretend play; egocentric; does not yet conserve.' },
    { id: 'concrete', name: 'Concrete operational', from: 7, to: 12, range: '7 to 11', short: 'Concrete', hallmark: 'Thinks logically about real things; conserves quantity.' },
    { id: 'formal', name: 'Formal operational', from: 12, to: 90, range: '12 and up', short: 'Formal', hallmark: 'Reasons about abstract and hypothetical ideas.' }
  ];
  var ERIKSON = [
    { id: 'trust', name: 'Trust vs. mistrust', from: 0, to: 1, short: 'Trust', q: 'Can I trust the people who care for me?' },
    { id: 'autonomy', name: 'Autonomy vs. shame and doubt', from: 1, to: 3, short: 'Autonomy', q: 'Can I do things myself?' },
    { id: 'initiative', name: 'Initiative vs. guilt', from: 3, to: 6, short: 'Initiative', q: 'Is it OK to plan and start things?' },
    { id: 'competence', name: 'Industry vs. inferiority', from: 6, to: 12, short: 'Industry', q: 'Can I make it in the world of people and things?' },
    { id: 'identity', name: 'Identity vs. role confusion', from: 12, to: 20, short: 'Identity', q: 'Who am I, and what can I be?' },
    { id: 'intimacy', name: 'Intimacy vs. isolation', from: 20, to: 40, short: 'Intimacy', q: 'Can I love and be close to someone?' },
    { id: 'generativity', name: 'Generativity vs. stagnation', from: 40, to: 65, short: 'Generativity', q: 'Can I make my life count for others?' },
    { id: 'integrity', name: 'Integrity vs. despair', from: 65, to: 90, short: 'Integrity', q: 'Has it been a meaningful life?' }
  ];
  /* The timeline's rows. Each band: [from, to, label, short, key]. */
  var LANES = [
    { id: 'think', name: 'Thinking', theory: 'Piaget, then adult intelligence', bands: PIAGET.map(function(p){ return [p.from, p.to === 90 ? 20 : p.to, p.name, p.short, p.id]; }).concat([[20, 90, 'Crystallized grows, fluid slowly declines', 'Adult', 'adult']]) },
    { id: 'self', name: 'Identity', theory: 'Erikson\'s psychosocial stages', bands: ERIKSON.map(function(e){ return [e.from, e.to, e.name, e.short, e.id]; }) },
    { id: 'bond', name: 'Relationships', theory: 'Attachment, play and parenting', bands: [[0, 0.6, 'Bonding begins', 'Bonding', 'bond'], [0.6, 2, 'Attachment; separation anxiety', 'Attachment', 'attach'], [2, 6, 'Parallel, then pretend play', 'Play', 'play'], [6, 12, 'Friendships; parenting style matters', 'Friends', 'friends'], [12, 18, 'Peers matter more', 'Peers', 'peers'], [18, 30, 'Close partners', 'Partners', 'partners'], [30, 65, 'Raising and guiding others', 'Guiding', 'guide'], [65, 90, 'Keeping close ties', 'Ties', 'ties']] },
    { id: 'grow', name: 'Body and roles', theory: 'Adolescence to adulthood', bands: [[0, 10, 'Childhood', 'Childhood', 'child'], [10, 18, 'Puberty and adolescence: imaginary audience, personal fable', 'Adolescence', 'teen'], [18, 25, 'Emerging adulthood', 'Emerging', 'emerging'], [25, 65, 'Adult roles on the social clock', 'Adulthood', 'adult'], [65, 90, 'Later adulthood', 'Later life', 'late']] }
  ];
  var ATTACH = [
    { id: 'secure', name: 'Secure', leave: 'is upset', back: 'goes to the parent for comfort, calms quickly and goes back to playing', play: 'explores the toys, checking back with the parent' },
    { id: 'avoidant', name: 'Avoidant', leave: 'shows little distress', back: 'looks away from the parent and keeps playing, ignoring the return', play: 'plays alone and seldom checks on the parent' },
    { id: 'anxious', name: 'Anxious (ambivalent)', leave: 'is very upset', back: 'reaches for the parent, then pushes away angrily and is hard to soothe', play: 'stays close to the parent and explores little' },
    { id: 'disorganized', name: 'Disorganized', leave: 'reacts in a confused, contradictory way', back: 'walks toward the parent with the head turned away, then freezes', play: 'moves between approaching and avoiding without a clear pattern' }
  ];
  /* Warmth and demands, 0 to 10 each; the quadrant names the style. */
  var PARENT = [
    { id: 'authoritative', name: 'Authoritative', warm: true, demand: true, line: 'High warmth, high demands: clear rules, explained, with room to talk.' },
    { id: 'authoritarian', name: 'Authoritarian', warm: false, demand: true, line: 'Low warmth, high demands: strict rules, obeyed without question.' },
    { id: 'permissive', name: 'Permissive', warm: true, demand: false, line: 'High warmth, few demands: loving, with few rules or limits.' },
    { id: 'uninvolved', name: 'Uninvolved', warm: false, demand: false, line: 'Low warmth, few demands: little guidance or attention. Many textbooks add this fourth style.' }
  ];
  function parentStyle(w, d){ var wm = w >= 5, dm = d >= 5; return PARENT.filter(function(p){ return p.warm === wm && p.demand === dm; })[0]; }
  /* Adult intelligence: a relative sketch of the well-known pattern (fluid
     peaks in the early 20s and declines gradually; crystallized grows into
     late adulthood and declines only late). Index 100 at age 20. */
  function crystallized(age){ age = Math.max(20, Math.min(90, age)); return 130 - 30 / 2025 * (age - 65) * (age - 65); }
  function fluid(age){ age = Math.max(20, Math.min(90, age)); return 100 - 0.5 * (age - 20) - 0.004 * (age - 20) * (age - 20); }

  function stageAt(list, age){ for(var i = 0; i < list.length; i++) if(age >= list[i].from && age < list[i].to) return list[i]; return list[list.length - 1]; }
  function bandAt(lane, age){ for(var i = 0; i < lane.bands.length; i++){ var b = lane.bands[i]; if(age >= b[0] && age < b[1]) return b; } return lane.bands[lane.bands.length - 1]; }
  function byId(list, id){ return list.filter(function(x){ return x.id === id; })[0]; }

  /* The people in a scene: invented names, varied. */
  var NAMES = [['Maya', 0], ['Leo', 1], ['Aiden', 1], ['Sofia', 0], ['Kai', 1], ['Amara', 0], ['Noah', 1], ['Priya', 0], ['Mateo', 1], ['Zoe', 0], ['Elijah', 1], ['Lina', 0], ['Omar', 1], ['Hana', 0], ['Jonah', 1], ['Ava', 0], ['Diego', 1], ['Mei', 0], ['Theo', 1], ['Nia', 0], ['Rafael', 1], ['Ines', 0], ['Samir', 1], ['Grace', 0]];
  var PRON = [['she', 'her', 'her'], ['he', 'him', 'his']];
  /* who(r) -> [name, pronouns]: one draw, so a name always gets its pronouns. */
  function who(r){ var n = r.pick(NAMES); return [n[0], PRON[n[1]]]; }

  /* ------------------------------------------------ piaget concepts */
  var CONCEPTS = {
    'object-permanence': { name: 'Object permanence', why: 'Object permanence is knowing that things still exist when they are out of sight.' },
    conservation: { name: 'Conservation', why: 'Conservation is knowing that an amount stays the same when only its shape or arrangement changes.' },
    egocentrism: { name: 'Egocentrism', why: 'Egocentrism (Piaget\'s sense) is trouble taking another person\'s point of view, not selfishness.' },
    'theory-of-mind': { name: 'Theory of mind', why: 'Theory of mind is understanding that other people have their own thoughts and beliefs, which can be false.' },
    abstract: { name: 'Abstract (hypothetical) reasoning', why: 'Abstract reasoning is thinking about ideas and "what if" possibilities that are not in front of you.' },
    scaffolding: { name: 'Scaffolding', why: 'Scaffolding is support from a more skilled person that is reduced as the learner gains skill (Vygotsky).' },
    pretend: { name: 'Pretend play', why: 'Pretend play uses one thing to stand for another, a sign of symbolic thought.' }
  };
  /* [age range, concept, text (# = name, $ = he/she, % = his/her, ^ = him/her), what it shows, distractors (optional)].
     A story about egocentrism never offers theory of mind, and a false-belief failure never offers egocentrism: a
     child who cannot take another's view fails both, so the twin would be a second defensible answer (review M4). */
  var NO_TWIN = ['conservation', 'object-permanence', 'scaffolding'], NO_TWIN_TOM = ['object-permanence', 'conservation', 'pretend'];
  var PIAGET_T = [
    [[0.5, 0.7], 'object-permanence', 'A parent hides a rattle under a blanket while # (age @ months) watches. # looks away and does not search for it, as if it no longer exists.', 'has not yet developed object permanence: out of sight is out of mind'],
    [[1, 1.5], 'object-permanence', '# (age @ months) watches a ball roll behind the couch, then crawls around the couch to find it.', 'shows object permanence: the ball still exists when hidden'],
    [[0.75, 1.5], 'object-permanence', 'During peekaboo, # (age @ months) pulls the cloth off the caregiver\'s face, expecting to find it there.', 'shows object permanence: the face is still there under the cloth'],
    [[4, 6], 'conservation', 'Juice from a short, wide glass is poured into a tall, thin glass while # (age @) watches. # says the tall glass now has more juice.', 'does not yet conserve: the taller glass looks like more, though the amount is the same'],
    [[3, 5], 'conservation', 'Two rows have the same number of coins. When one row is spread out, # (age @) says the longer row has more coins.', 'does not yet conserve number: spreading the coins out did not add any'],
    [[8, 10], 'conservation', 'A ball of clay is rolled into a long snake. # (age @) says it is still the same amount of clay because nothing was added or taken away.', 'shows conservation: a change of shape is not a change of amount'],
    [[3, 5], 'egocentrism', 'On a video call, # (age @) holds up a drawing facing $self and asks Grandma, "Do you like it?" sure she can see it.', 'shows egocentrism: assuming Grandma sees what # sees', NO_TWIN],
    [[3, 4], 'egocentrism', '# (age @) picks a toy truck as a birthday present for Mom, because # loves trucks.', 'shows egocentrism: choosing from # own point of view, not Mom\'s', NO_TWIN],
    [[3, 3.6], 'theory-of-mind', 'A doll puts a marble in a basket and leaves; the marble is moved to a box. Asked where the doll will look, # (age @) points to the box, where the marble really is.', 'has not yet developed theory of mind: # does not see that the doll holds a false belief', NO_TWIN_TOM],
    [[4.5, 6], 'theory-of-mind', '# (age @) hides a cookie and grins: "Dad thinks it\'s still in the jar, but it\'s not!"', 'shows theory of mind: # knows Dad can hold a false belief'],
    [[13, 17], 'abstract', 'In a debate class, # (age @) argues about what society would be like if no one could ever lie, testing each "what if" in turn.', 'shows abstract, hypothetical reasoning'],
    [[14, 17], 'abstract', 'To find what makes a pendulum swing faster, # (age @) changes one thing at a time: length, then weight, then push.', 'shows abstract reasoning: testing hypotheses one variable at a time'],
    [[5, 6], 'scaffolding', '# (age @) is learning to tie shoes. A parent first ties along with ^, then only gives tips, then just watches.', 'is being scaffolded: help is pulled back as skill grows'],
    [[8, 10], 'scaffolding', 'A tutor helps # (age @) with long division by doing the first step together, then letting # do more of each problem alone.', 'is being scaffolded: help is pulled back as skill grows'],
    [[3, 4], 'pretend', '# (age @) holds a banana to % ear and says, "Hello? Pizza please!"', 'shows pretend play: the banana stands for a phone'],
    [[0.6, 0.8], 'object-permanence', '# (age @ months) reaches for a toy, but when a cloth is dropped over it, # stops reaching and turns to something else.', 'has not yet developed object permanence: the hidden toy seems gone'],
    [[4, 6], 'conservation', 'Two equal balls of clay are made; one is flattened into a pancake. # (age @) says the pancake has more clay because it is bigger around.', 'does not yet conserve: flattening the clay did not add any'],
    [[7, 10], 'conservation', 'Water is poured from a tall glass into a wide bowl. # (age @) says, "It\'s the same water. You could pour it back."', 'shows conservation: pouring changes the shape, not the amount'],
    [[3, 4], 'egocentrism', 'Playing hide-and-seek, # (age @) covers % own eyes in the middle of the room and calls, "You can\'t see me!"', 'shows egocentrism: if $ cannot see you, $ assumes you cannot see ^', NO_TWIN],
    [[4, 6], 'egocentrism', 'Sitting at a table with a model of three mountains, # (age @) is asked what a doll on the other side sees and picks the picture of % own view.', 'shows egocentrism: describing % own view, not the doll\'s', NO_TWIN],
    [[4.5, 6], 'theory-of-mind', 'Shown a crayon box that turns out to hold candles, # (age @) laughs: "Sam will think there are crayons in there!"', 'shows theory of mind: # knows Sam can hold a false belief'],
    [[3, 3.6], 'theory-of-mind', 'Shown a candy box that turns out to hold pencils, # (age @) says a friend who has not looked inside will think it holds pencils.', 'has not yet developed theory of mind: # does not see that the friend would hold a false belief', NO_TWIN_TOM],
    [[13, 17], 'abstract', 'Asked, "If all blorks are green and this is a blork, what color is it?", # (age @) answers "green" at once, though no blork exists.', 'shows abstract reasoning: following logic about something imaginary'],
    [[6, 8], 'scaffolding', 'A coach holds the back of #\'s bike seat (# is @), then lets go for a few seconds at a time, then just runs alongside.', 'is being scaffolded: help is pulled back as skill grows'],
    [[2.5, 4], 'pretend', '# (age @) lines up chairs as a "train" and sells pretend tickets to stuffed animals.', 'shows pretend play: the chairs stand for a train']
  ];
  /* Which concepts confuse with which (distractors first from these). */
  var CONFUSE = {
    'object-permanence': ['conservation', 'egocentrism', 'theory-of-mind'],
    conservation: ['egocentrism', 'object-permanence', 'abstract'],
    egocentrism: ['theory-of-mind', 'conservation', 'pretend'],
    'theory-of-mind': ['egocentrism', 'object-permanence', 'conservation'],
    abstract: ['conservation', 'egocentrism', 'scaffolding'],
    scaffolding: ['abstract', 'conservation', 'egocentrism'],
    pretend: ['egocentrism', 'object-permanence', 'theory-of-mind']
  };

  /* --------------------------------------------- erikson scenarios */
  /* Five scenes a stage, with settings, behaviors and both resolutions (trust and mistrust, industry and
     inferiority...), so the stage is read from the struggle, not from one stock line (review M5). */
  var ERIKSON_T = [
    ['trust', [0.3, 0.9], 'When # (age @ months) cries, someone usually comes, and # is starting to settle when picked up.'],
    ['trust', [0.3, 0.9], '# (age @ months) is fed and held whenever hungry, and now smiles and reaches for familiar caregivers.'],
    ['trust', [0.4, 0.9], '# (age @ months) relaxes in a caregiver\'s arms at bath time and babbles back when spoken to.'],
    ['trust', [0.4, 0.9], 'In an understaffed orphanage where cries often go unanswered, # (age @ months) has started to turn away from adults who come near.'],
    ['trust', [0.3, 0.9], '#\'s caregivers come some days and not others when # (age @ months) cries, and $ is slow to settle even when held.'],
    ['autonomy', [1.5, 2.8], '# (age @) insists, "Me do it!" while trying to put on % own shoes and gets upset when helped.'],
    ['autonomy', [1.6, 2.8], '# (age @) proudly climbs into % car seat alone and wants to buckle the first strap without help.'],
    ['autonomy', [1.5, 2.8], 'Every time # (age @) tries to feed $self, a parent snaps at the mess, and $ now hides % face and waits to be fed.'],
    ['autonomy', [1.5, 2.8], '# (age @) wants to choose % own shirt each morning and beams when allowed to pick between two.'],
    ['autonomy', [2, 2.9], 'After being scolded for accidents during toilet training, # (age @) looks ashamed and no longer tries to use the potty alone.'],
    ['initiative', [4, 5.5], '# (age @) organizes the other kids into a game of "rescue team," assigning everyone a job.'],
    ['initiative', [3.5, 5.5], '# (age @) announces a plan to build a fort out of couch cushions and starts gathering blankets for it.'],
    ['initiative', [4, 5.8], '# (age @) used to invent games, but after hearing again and again that % ideas are silly and messy, $ now waits for others to decide.'],
    ['initiative', [3.5, 5.5], '# (age @) sets up a pretend restaurant, scribbling menus and taking everyone\'s orders.'],
    ['initiative', [4, 5.8], 'When # (age @) tries to help bake and spills flour, an adult says $ ruins everything; now $ apologizes before trying anything new.'],
    ['competence', [8, 11], '# (age @) compares % grades and soccer skills with classmates and worries about not being as good.'],
    ['competence', [7, 10], '# (age @) practices multiplication facts every night and is proud to move up a level in the class math program.'],
    ['competence', [9, 11], '# (age @) builds a working model volcano for the science fair and glows when classmates ask how it works.'],
    ['competence', [8, 11], 'After struggling with reading all year, # (age @) says, "I\'m just bad at school," and stops trying in class.'],
    ['competence', [7, 10], '# (age @) earns a new belt in karate after weeks of practice and tells everyone at dinner how hard the moves were.'],
    ['identity', [15, 18], '# (age @) tries out different friend groups, styles and future careers, asking "Who am I really?"'],
    ['identity', [14, 17], '# (age @) joins the debate team, then drama, then quits both, trying to work out what % interests and values really are.'],
    ['identity', [15, 19], '# (age @) argues with % parents about religion and politics while working out what $ personally believes.'],
    ['identity', [14, 18], 'At @, # feels pulled between what % parents expect and what % friends expect, and says, "I don\'t know who I\'m supposed to be."'],
    ['identity', [15, 18], '# (age @) starts writing songs, dyes % hair and tries out a new nickname with friends, exploring who $ wants to be.'],
    ['intimacy', [24, 32], '# (age @) has many coworkers but feels lonely and wonders whether $ can let someone get close.'],
    ['intimacy', [23, 33], '# (age @) has been dating someone for a year and is learning to share fears and plans openly with that partner.'],
    ['intimacy', [24, 35], '# (age @) pulls away whenever a relationship starts to get serious and spends most evenings alone.'],
    ['intimacy', [25, 35], '# (age @) moves across the country to be with a partner and works at building a close, lasting relationship.'],
    ['intimacy', [22, 32], 'At @, # wants a close partner and deep friendships but worries that letting anyone in will mean getting hurt.'],
    ['generativity', [45, 58], '# (age @) starts mentoring new employees and coaching a youth team, wanting to give back.'],
    ['generativity', [42, 60], '# (age @) volunteers on weekends to tutor kids at the library, saying it feels good to help the next generation.'],
    ['generativity', [45, 62], '# (age @) feels stuck in the same routine, cares about little beyond % own comfort and says nothing $ does matters to anyone.'],
    ['generativity', [42, 55], '# (age @) spends evenings helping % teenage children plan for college and coaching their friends through applications too.'],
    ['generativity', [48, 62], '# (age @) starts a community garden so neighborhood kids can learn to grow their own food.'],
    ['integrity', [72, 85], '# (age @) looks through old photos, feeling that, mistakes and all, % life has been worthwhile.'],
    ['integrity', [70, 88], '# (age @) tells % grandchildren stories from % life and says $ is at peace with how things turned out.'],
    ['integrity', [70, 86], '# (age @) dwells on old mistakes, saying % life was wasted and that it is too late to change anything now.'],
    ['integrity', [68, 84], 'At @, # writes a memoir for the family, looking back on successes and regrets with acceptance.'],
    ['integrity', [72, 88], '# (age @) feels bitter looking back on % life and says, "I never did anything that mattered."']
  ];
  /* ---------------------------------------- adolescence scenarios */
  var TEEN = {
    'imaginary-audience': { name: 'Imaginary audience', why: 'The imaginary audience is the belief that everyone is watching and judging you.' },
    'personal-fable': { name: 'Personal fable', why: 'The personal fable is the belief that you are unique and that bad things will not happen to you.' },
    foreclosure: { name: 'Identity foreclosure', why: 'Foreclosure is committing to an identity without exploring, often one chosen by others.' },
    moratorium: { name: 'Identity moratorium', why: 'Moratorium is actively exploring options without yet committing.' },
    achievement: { name: 'Identity achievement', why: 'Achievement is committing to an identity after exploring.' },
    diffusion: { name: 'Identity diffusion', why: 'Diffusion is neither exploring nor committing.' },
    emerging: { name: 'Emerging adulthood', why: 'Emerging adulthood is the period from about 18 to the mid-20s, between adolescence and settled adult roles, in many cultures today.' },
    'social-clock': { name: 'Social clock', why: 'The social clock is a culture\'s expected timing for life events such as marriage, children or retirement.' }
  };
  var TEEN_T = [
    ['imaginary-audience', [13, 15], '# (age @) refuses to go to school after a bad haircut, sure that everyone will stare at it all day.'],
    ['imaginary-audience', [12, 14], '# (age @) spills a drink at lunch and is convinced the whole cafeteria will remember it for years.'],
    ['personal-fable', [15, 17], '# (age @) texts while driving, saying, "Crashes happen to other people, not me."'],
    ['personal-fable', [14, 16], 'After a breakup, # (age @) says, "No one has ever felt pain like mine. Nobody could understand."'],
    ['foreclosure', [16, 17], '# (age @) has always planned to take over the family bakery and has never considered anything else.'],
    ['moratorium', [19, 21], '# (age @) has switched majors twice and is shadowing a nurse, a teacher and an engineer before deciding.'],
    ['achievement', [21, 24], 'After trying several jobs and classes, # (age @) has chosen social work and feels sure it fits.'],
    ['diffusion', [16, 17], '# (age @) has no plans after graduation and is not looking into any; "I don\'t really care."'],
    ['emerging', [21, 24], '# (age @) has finished college, lives with roommates, changes jobs often and says, "I don\'t feel like a full adult yet."'],
    ['social-clock', [28, 34], '# (age @) feels behind because cousins of the same age are married with kids and # is not.'],
    ['imaginary-audience', [12, 15], '# (age @) changes outfits five times before school, certain classmates will notice and comment on every detail.'],
    ['personal-fable', [15, 17], '# (age @) rides a dirt bike without a helmet, saying, "I won\'t get hurt. That only happens to other people."'],
    ['foreclosure', [16, 18], '# (age @) plans to be a doctor like both parents and has never questioned it or looked at any other path.'],
    ['moratorium', [18, 20], '# (age @) is taking a gap year, volunteering and trying different jobs to see what kind of work fits before choosing.'],
    ['achievement', [21, 24], 'After years of exploring different faiths and talking with mentors, # (age @) has settled on beliefs that feel like % own.'],
    ['diffusion', [17, 19], '# (age @) drifts between part-time jobs, has no idea what $ wants and is not trying to figure it out.'],
    ['emerging', [20, 24], '# (age @) shares an apartment, pays some bills but not all, and says, "I\'m not a kid, but I\'m not really an adult either."'],
    ['social-clock', [30, 36], '# (age @) feels pressure from relatives who ask at every holiday when $ will settle down and buy a house.']
  ];
  var PERIOD = {
    child: { name: 'Childhood', why: 'About birth to 10, before puberty begins.' },
    teen: { name: 'Adolescence', why: 'About 10 to 18, from puberty to independence.' },
    emerging: { name: 'Emerging adulthood', why: 'About 18 to 25, exploring before settled adult roles.' },
    adult: { name: 'Adulthood', why: 'About 25 to 65, the years of settled adult roles.' }
  };
  var TEEN_ERIK = { 'imaginary-audience': 'identity', 'personal-fable': 'identity', foreclosure: 'identity', moratorium: 'identity', achievement: 'identity', diffusion: 'identity', emerging: 'identity', 'social-clock': 'intimacy' };
  var TEEN_CONFUSE = {
    'imaginary-audience': ['personal-fable', 'egocentric-child', 'social-clock'],
    'personal-fable': ['imaginary-audience', 'foreclosure', 'emerging'],
    foreclosure: ['achievement', 'moratorium', 'diffusion'],
    moratorium: ['diffusion', 'achievement', 'foreclosure'],
    achievement: ['foreclosure', 'moratorium', 'diffusion'],
    diffusion: ['moratorium', 'foreclosure', 'achievement'],
    emerging: ['moratorium', 'social-clock', 'diffusion'],
    'social-clock': ['emerging', 'imaginary-audience', 'foreclosure']
  };
  TEEN['egocentric-child'] = { name: 'Egocentrism (preoperational)', why: 'Preoperational egocentrism is a young child not taking another view at all; a teen who imagines everyone watching shows the adolescent form called the imaginary audience.' };

  /* ---------------------------------------------- adult cognition */
  var ADULT = {
    crystallized: { name: 'Crystallized intelligence', why: 'Crystallized intelligence is accumulated knowledge and vocabulary; it tends to hold or grow into late adulthood.' },
    fluid: { name: 'Fluid intelligence', why: 'Fluid intelligence is reasoning quickly about new problems; it tends to decline gradually from early adulthood.' },
    dementia: { name: 'Dementia (a disease)', why: 'Dementia is a disease that impairs memory and daily functioning; it is not a normal part of aging.' },
    normal: { name: 'Normal aging', why: 'Normal aging slows processing and recall a little, but daily life stays intact.' }
  };
  var ADULT_T = [
    ['crystallized', [62, 75], '# (age @) beats % grandchildren at a vocabulary game and knows the answers to most history trivia.'],
    ['crystallized', [55, 70], '# (age @), a retired editor, still spots grammar errors faster than anyone in the office.'],
    ['fluid', [65, 78], '# (age @) takes much longer than % teenage grandchild to figure out a brand-new puzzle game with no instructions.'],
    ['fluid', [60, 72], 'On a timed test of new pattern problems, # (age @) scores lower than # did at 25.'],
    ['dementia', [74, 84], '# (age @) has started getting lost on the way home, forgets how to pay bills and no longer recognizes a longtime neighbor.'],
    ['normal', [68, 78], '# (age @) sometimes needs a moment to recall a name, but manages money, drives and keeps up with friends as before.'],
    ['crystallized', [64, 78], '# (age @), a retired history teacher, explains the causes of a war in rich detail, drawing on decades of reading.'],
    ['crystallized', [60, 80], '# (age @) finishes the Sunday crossword faster than ever, thanks to a huge store of words and facts.'],
    ['fluid', [62, 75], 'On a test of solving unfamiliar logic puzzles quickly, # (age @) scores lower than the average 25-year-old.'],
    ['fluid', [65, 80], 'In a study, # (age @) takes longer than younger adults to work out the rule in a set of brand-new shape patterns.'],
    ['dementia', [75, 86], '# (age @) repeats the same questions within minutes, has left the stove on several times and can no longer follow a favorite recipe.'],
    ['dementia', [76, 88], '# (age @) has become confused about the year, gets lost in % own neighborhood and needs help to dress.'],
    ['normal', [66, 80], '# (age @) misplaces % glasses now and then but keeps working part-time, cooks and travels on % own.'],
    ['normal', [70, 82], '# (age @) walks into a room and briefly forgets why, then remembers, and still runs a book club and pays all the bills.']
  ];
  var ADULT_TREND = {
    crystallized: 'It tends to hold steady or grow until late adulthood.',
    fluid: 'It tends to decline gradually, starting in early adulthood.',
    dementia: 'A disease, more common with age, but not a normal part of aging.',
    normal: 'Small slowing is normal; daily functioning stays intact.'
  };
  var TREND_WRONG = [
    'Every mental ability drops sharply at about the age of 65.',
    'It stays exactly the same at every age, so age does not matter.',
    'It peaks in the early teens and declines steadily from then on.'
  ];

  /* --------------------------------------- attachment and parenting */
  /* Claims about attachment research: one right, three wrong, drawn from small banks so the keyed claim changes. */
  var ATTACH_CLAIM_RIGHTS = [
    'Secure attachment is linked with better later relationships, but only as a correlation.',
    'The strange situation can show a pattern, but not that the parent caused it.',
    'Attachment predicts later outcomes on average, and patterns can change with caregiving.',
    'Children also differ in temperament, so attachment studies show links, not causes.'
  ];
  var ATTACH_CLAIM_WRONG = [
    ['The parent must have caused this pattern, because the strange situation is a true experiment.', 'No. The strange situation is a structured observation: no one was randomly assigned to a parent, so it cannot show cause.'],
    ['This attachment pattern is fixed for life and will never change after the toddler years.', 'No. Attachment patterns can change, for example when the caregiving situation changes.'],
    ['The way the toddler acts at the reunion shows a psychological disorder that needs treatment.', 'No. An attachment pattern describes a relationship, not a diagnosis.'],
    ['Crying when the parent leaves the room is the surest sign of an insecure attachment.', 'No. Securely attached toddlers often cry too; the reunion, not the crying, shows the pattern.'],
    ['Every securely attached child is certain to grow up with happy adult relationships later.', 'No. Secure attachment raises the odds on average; it does not decide one person\'s future.']
  ];
  var PARENT_T = [
    ['authoritative', '#\'s parents set a 10 p.m. curfew, explain why, and listen when # (age @) asks to change it for a special event.'],
    ['authoritative', 'When # (age @) breaks a rule, % parent talks through why it matters and agrees on a fair consequence together.'],
    ['authoritarian', '#\'s father sets strict rules about grades and chores, and when # (age @) asks why, he says, "Because I said so."'],
    ['authoritarian', '# (age @) is punished for questioning any household rule; % parents expect obedience without discussion.'],
    ['permissive', '#\'s parents are warm and affectionate but let # (age @) set % own bedtime and skip homework whenever # likes.'],
    ['permissive', '# (age @) gets hugs and praise at home but almost no rules; % mother says, "I just want to be your friend."'],
    ['uninvolved', '#\'s parents are rarely home and seldom ask about school, friends or rules; # (age @) mostly raises % self.'],
    ['authoritative', '#\'s mother expects # (age @) to finish homework before games, explains how it helps, and praises the effort.'],
    ['authoritative', 'When # (age @) wants a later bedtime, % parents listen, agree to try it on weekends, and keep school nights the same.'],
    ['authoritarian', '# (age @) must be home by 9, may not choose % own clothes, and is grounded for a week for any argument.'],
    ['authoritarian', '#\'s parents decide every after-school activity for # (age @) and never explain the rules.'],
    ['permissive', '#\'s father buys # (age @) whatever # asks for and never enforces a curfew, though he is loving and fun.'],
    ['permissive', '# (age @) can eat, sleep and play games whenever # wants; % parents are warm and say rules would upset #.'],
    ['uninvolved', '#\'s mother works long hours and, when home, rarely talks with # (age @) about school, friends or plans.'],
    ['uninvolved', 'No one checks whether # (age @) went to school or ate dinner; % parents seldom notice either way.']
  ];
  var PARENT_CLAIM_RIGHTS = [
    'Authoritative parenting is linked with higher social competence, but the link is correlational.',
    'Links between parenting style and outcomes differ across cultures, so one style is not best everywhere.',
    'Children\'s temperament can shape how parents act, so the influence runs both ways.',
    'Parents are not randomly assigned a style, so these studies show links, not causes.'
  ];
  var PARENT_CLAIM_WRONG = [
    ['Studies prove authoritarian parenting causes high grades in every culture.', 'No. These are correlational studies, and the links vary across cultures.'],
    ['The child\'s temperament plays no role at all in how the parents behave.', 'No. Children\'s temperament can shape parenting too: the influence runs both ways.'],
    ['Permissive parenting is linked with the most self-control of the four styles.', 'No. Permissive parenting is linked with less self-control on average.'],
    ['Experiments that randomly assign parents to styles show authoritative parenting causes success.', 'No. Parents cannot be randomly assigned a parenting style; the studies are correlational.'],
    ['Uninvolved parenting is linked with the best school outcomes on average.', 'No. Uninvolved parenting is linked with poorer outcomes on average.']
  ];
  /* -------------------------------------------------------- methods */
  /* Ten study descriptions a design (review M5): different measures, ages and intervals. ages: the three ages the
     figure draws; groups: [label, the usual mean, spread] for the group whose scores are printed. Scores follow
     the usual direction (reaction time falls through childhood and rises in later adulthood; vocabulary holds or
     grows), as a sample of a few scores, not the whole group (review should fix 11). Every cross-sectional text
     names its age groups tested at one time; every longitudinal text says "the same" people are tested again. */
  var METHOD_T = [
    { design: 'cross', unit: 'words correct', ages: [20, 40, 60], text: 'A researcher gives a vocabulary test to groups of 20-, 40- and 60-year-olds, all tested in the same week.',
      groups: [['the 20-year-old group', 31, 5], ['the 40-year-old group', 35, 5], ['the 60-year-old group', 37, 5]] },
    { design: 'cross', unit: 'milliseconds', ages: [25, 45, 65], text: 'To study reaction time and age, a lab tests age groups of 25-, 45- and 65-year-olds on the same day.',
      groups: [['the 25-year-old group', 250, 25], ['the 45-year-old group', 275, 25], ['the 65-year-old group', 315, 30]] },
    { design: 'cross', unit: 'digits recalled', ages: [6, 8, 10], text: 'A school psychologist gives the same memory span task to groups of 6-, 8- and 10-year-olds during one week in March.',
      groups: [['the 6-year-old group', 4, 1], ['the 8-year-old group', 5, 1], ['the 10-year-old group', 6, 1]] },
    { design: 'cross', unit: 'kilograms', ages: [30, 50, 70], text: 'To compare grip strength across adulthood, a clinic measures groups of people in their 30s, 50s and 70s during the same month.',
      groups: [['the group in their 30s', 40, 7], ['the group in their 50s', 36, 7], ['the group in their 70s', 27, 6]] },
    { design: 'cross', unit: 'puzzles solved', ages: [25, 45, 65], text: 'A team gives a timed test of brand-new pattern puzzles to groups of 25-, 45- and 65-year-olds, all in the same week.',
      groups: [['the 25-year-old group', 18, 3], ['the 45-year-old group', 15, 3], ['the 65-year-old group', 12, 3]] },
    { design: 'cross', unit: 'minutes of sleep', ages: [13, 15, 17], text: 'On one day at one school, a researcher asks groups of 13-, 15- and 17-year-olds how long they sleep on school nights.',
      groups: [['the 13-year-old group', 500, 30], ['the 15-year-old group', 460, 30], ['the 17-year-old group', 425, 30]] },
    { design: 'cross', unit: 'stories passed', ages: [3, 4, 5], text: 'To study theory of mind, a researcher reads ten false-belief stories to groups of 3-, 4- and 5-year-olds at one preschool in the same week.',
      groups: [['the 3-year-old group', 3, 2], ['the 4-year-old group', 6, 2], ['the 5-year-old group', 8, 1]] },
    { design: 'cross', unit: 'milliseconds', ages: [8, 12, 20], text: 'A lab compares how fast groups of 8-, 12- and 20-year-olds name pictures, testing everyone in the same month.',
      groups: [['the 8-year-old group', 900, 60], ['the 12-year-old group', 760, 50], ['the 20-year-old group', 650, 40]] },
    { design: 'cross', unit: 'words per minute', ages: [25, 50, 75], text: 'A library study times the reading speed of groups of readers aged 25, 50 and 75, all tested in the same week.',
      groups: [['the 25-year-old group', 250, 25], ['the 50-year-old group', 245, 25], ['the 75-year-old group', 215, 25]] },
    { design: 'cross', unit: 'close friends', ages: [25, 45, 70], text: 'In one survey this year, researchers ask groups of adults aged 25, 45 and 70 how many close friends they have.',
      groups: [['the 25-year-old group', 6, 2], ['the 45-year-old group', 5, 2], ['the 70-year-old group', 5, 2]] },
    { design: 'long', unit: 'words correct', ages: [20, 40, 60], text: 'A researcher gives the same group of people a vocabulary test at ages 20, 40 and 60.',
      groups: [['the first testing, at age 20', 31, 5], ['the last testing, at age 60', 37, 5]] },
    { design: 'long', unit: 'milliseconds', ages: [6, 12, 18], text: 'A team measures the reaction time of the same 200 children every two years from age 6 to age 18.',
      groups: [['the first testing, at age 6', 600, 50], ['the last testing, at age 18', 340, 30]] },
    { design: 'long', unit: 'words spoken', ages: [1.5, 2, 3], text: 'A study follows the same 120 toddlers and counts the different words each one says at 18, 24 and 36 months.',
      groups: [['the first testing, at 18 months', 50, 20], ['the last testing, at 36 months', 900, 150]] },
    { design: 'long', unit: 'kilograms', ages: [40, 60, 80], text: 'Researchers measure the grip strength of the same 300 adults every ten years from age 40 to age 80.',
      groups: [['the first testing, at age 40', 40, 7], ['the last testing, at age 80', 25, 5]] },
    { design: 'long', unit: 'scale points', ages: [12, 15, 18], text: 'Once a year from age 12 to age 18, a team asks the same 500 teenagers how much they worry about what peers think (a 40-point scale).',
      groups: [['the first testing, at age 12', 22, 5], ['the last testing, at age 18', 19, 5]] },
    { design: 'long', unit: 'puzzles solved', ages: [25, 45, 65], text: 'A study gives the same group of adults a timed test of brand-new pattern puzzles at ages 25, 45 and 65.',
      groups: [['the first testing, at age 25', 18, 3], ['the last testing, at age 65', 13, 3]] },
    { design: 'long', unit: 'tasks passed', ages: [4, 6, 9], text: 'The same 80 children try eight conservation tasks each year from age 4 to age 9.',
      groups: [['the first testing, at age 4', 2, 2], ['the last testing, at age 9', 6, 1]] },
    { design: 'long', unit: 'satisfaction points', ages: [30, 40, 50], text: 'A study follows the same 150 couples, who married at about 30, for 20 years, rating how satisfied each partner is with the relationship every five years (out of 50).',
      groups: [['the first rating, in year 1', 42, 5], ['the last rating, in year 20', 37, 6]] },
    { design: 'long', unit: 'hours a week', ages: [30, 50, 70], text: 'Researchers ask the same 400 people how many hours a week they volunteer, at ages 30, 50 and 70.',
      groups: [['the first testing, at age 30', 2, 2], ['the last testing, at age 70', 6, 2]] },
    { design: 'long', unit: 'words recalled', ages: [60, 70, 80], text: 'A team gives the same 250 adults a test of recalling a list of 20 words at ages 60, 70 and 80.',
      groups: [['the first testing, at age 60', 13, 3], ['the last testing, at age 80', 10, 3]] }
  ];
  var METHODS = {
    cross: { name: 'Cross-sectional study', why: 'A cross-sectional study compares different age groups at one time.' },
    long: { name: 'Longitudinal study', why: 'A longitudinal study follows the same people over time.' },
    exp: { name: 'Experiment', why: 'An experiment needs a manipulated variable and random assignment; age cannot be assigned.' },
    case: { name: 'Case study', why: 'A case study is an in-depth look at one person or a few people.' }
  };
  var LIMIT = {
    cross: { right: 'A cohort effect: the age groups grew up in different times, not just at different ages.', wrongs: ['Participants dropping out of the study over the many years that it keeps running.', 'Practice effects from the very same people taking the same test many times over.', 'The study takes decades to finish, so the results come far too late to be useful.'] },
    long: { right: 'People drop out over the years (attrition), and it is slow and costly.', wrongs: ['A cohort effect between the different age groups that were being compared.', 'No one can be followed over time in this design, so change is never seen.', 'Age was randomly assigned, so the results cannot be generalized to others.'] }
  };

  /* --------------------------------------------------------- helpers */
  function fill(t, name, pr, age){
    var ageText = age < 2 ? String(Math.round(age * 12)) : String(Math.round(age));
    return t.replace(/@/g, ageText).replace(/\$self/g, pr[0] === 'she' ? 'herself' : 'himself').replace(/#/g, name).replace(/\$/g, pr[0]).replace(/\^/g, pr[1]).replace(/%/g, pr[2]);
  }
  function ageIn(r, a){ var lo = a[0], hi = a[1]; if(hi - lo < 1) return M.round(lo + r() * (hi - lo), 2); return r.int(Math.ceil(lo), Math.floor(hi)); }
  function choice(key, label, opts, practice, level){
    // opts: [{ t, why, ok }]; the right one first in authoring, the page shuffles.
    var c = -1; opts.forEach(function(o, i){ if(o.ok) c = i; });
    return { key: key, kind: 'choice', label: label, options: opts.map(function(o){ return o.t; }), why: opts.map(function(o){ return (o.ok ? 'Yes. ' : 'Not this one. ') + o.why.replace(/^(No|Yes)\. /, ''); }), correct: c, practice: practice || '1.A', level: level || 'apply' };
  }
  function ageWords(age){ return age < 2 ? Math.round(age * 12) + ' months' : Math.round(age) + (Math.round(age) === 1 ? ' year' : ' years'); }

  /* ------------------------------------------------------------ types */
  function genPiaget(r, ctx){
    var t = r.pick(PIAGET_T), age = ageIn(r, t[0]), w = who(r), name = w[0], pr = w[1], concept = t[1];
    var st = stageAt(PIAGET, age), text = fill(t[2], name, pr, age);
    var stageOpts = PIAGET.map(function(p){ return { t: p.name, ok: p.id === st.id, why: p.id === st.id ? 'At ' + ageWords(age) + ', ' + name + ' is in the ' + p.name.toLowerCase() + ' stage (about ages ' + p.range + '). ' + p.hallmark : 'The ' + p.name.toLowerCase() + ' stage is about ages ' + p.range + '; ' + name + ' is ' + ageWords(age) + ' old. ' + p.hallmark }; });
    var pool = [concept].concat(t[4] || CONFUSE[concept]).slice(0, 4);
    var conOpts = pool.map(function(k){ return { t: CONCEPTS[k].name, ok: k === concept, why: CONCEPTS[k].why + (k === concept ? '' : ' That is not what ' + name + ' shows here.') }; });
    var shows = fill(t[3], name, pr, age).replace(name + ' own', pr[2] + ' own');
    return {
      type: 'piaget', ctx: ctx.id, topic: ctx.topic, given: { age: age, name: name, concept: concept, stage: st.id, tpl: PIAGET_T.indexOf(t) },
      text: '<p>' + text + '</p><p>Place ' + name + ' on the lifespan, then name what the behavior shows.</p>',
      steps: [choice('stage', 'Which of Piaget\'s stages is ' + name + ' in?', stageOpts), choice('concept', 'Which concept is this behavior about?', conOpts)],
      solution: ['At ' + ageWords(age) + ', ' + name + ' is in the ' + st.name.toLowerCase() + ' stage (usual ages; children vary).', name + ' ' + shows + '. ' + CONCEPTS[concept].why],
      figure: { kind: 'life', age: age, name: name, lane: 'think' }
    };
  }
  function genErikson(r, ctx){
    var t = r.pick(ERIKSON_T), age = ageIn(r, t[1]), w = who(r), name = w[0], pr = w[1], st = byId(ERIKSON, t[0]);
    var i = ERIKSON.indexOf(st), near = ERIKSON.filter(function(e, k){ return k !== i; }).sort(function(a, b){ return Math.abs(ERIKSON.indexOf(a) - i) - Math.abs(ERIKSON.indexOf(b) - i) || ERIKSON.indexOf(a) - ERIKSON.indexOf(b); }).slice(0, 3);
    var opts = [st].concat(near).map(function(e){ return { t: e.name, ok: e === st, why: e === st ? 'The question here is "' + e.q + '", the crisis of about ages ' + e.from + ' to ' + (e.to === 90 ? 'the end of life' : e.to) + '.' : e.name + ' asks "' + e.q + '" (about ages ' + e.from + ' to ' + (e.to === 90 ? 'the end of life' : e.to) + ').' }; });
    var nx = ERIKSON[i + 1];
    var step2;
    if(nx){
      var others = ERIKSON.filter(function(e){ return e !== nx; }).sort(function(a, b){ return Math.abs(ERIKSON.indexOf(a) - i - 1) - Math.abs(ERIKSON.indexOf(b) - i - 1) || ERIKSON.indexOf(a) - ERIKSON.indexOf(b); }).slice(0, 3);
      step2 = choice('next', 'Which crisis does Erikson place next in ' + name + '\'s life?', [nx].concat(others).map(function(e){ return { t: e.name, ok: e === nx, why: e === nx ? 'The stages come in a fixed order; after ' + st.short.toLowerCase() + ' comes ' + nx.name.toLowerCase() + '.' : e === st ? 'That is the crisis ' + name + ' is in now.' : ERIKSON.indexOf(e) < i ? 'That crisis comes earlier in life.' : 'That crisis comes later, not next.' }; }));
    } else {
      var prev = ERIKSON[i - 1], others2 = ERIKSON.filter(function(e){ return e !== prev; }).sort(function(a, b){ return Math.abs(ERIKSON.indexOf(a) - i + 1) - Math.abs(ERIKSON.indexOf(b) - i + 1) || ERIKSON.indexOf(a) - ERIKSON.indexOf(b); }).slice(0, 3);
      step2 = choice('next', 'Which crisis came just before this one in Erikson\'s order?', [prev].concat(others2).map(function(e){ return { t: e.name, ok: e === prev, why: e === prev ? 'Before integrity comes generativity vs. stagnation, in middle adulthood.' : e === st ? 'That is the crisis ' + name + ' is in now.' : 'That crisis comes earlier than middle adulthood.' }; }));
    }
    return {
      type: 'erikson', ctx: ctx.id, topic: ctx.topic, given: { age: age, name: name, stage: st.id, tpl: ERIKSON_T.indexOf(t) },
      text: '<p>' + fill(t[2], name, pr, age) + '</p><p>Which psychosocial crisis is ' + name + ' working through?</p>',
      steps: [choice('stage', 'Which of Erikson\'s stages fits?', opts), step2],
      solution: [name + ' is asking "' + st.q + '": ' + st.name.toLowerCase() + ' (about ages ' + st.from + ' to ' + (st.to === 90 ? 'the end of life' : st.to) + ').', nx ? 'Next comes ' + nx.name.toLowerCase() + '. The eight stages come in order across the whole lifespan.' : 'Just before it comes generativity vs. stagnation. The eight stages come in order across the whole lifespan.'],
      figure: { kind: 'life', age: age, name: name, lane: 'self' }
    };
  }
  var ATTACH_V = {
    secure: { play: ['explores the toys, checking back with the parent', 'stacks blocks and brings one to show the parent', 'wanders to the toy shelf, looking back at the parent now and then'],
      leave: ['is upset', 'cries and goes to the door', 'stops playing and fusses'], back: ['goes to the parent for comfort, calms quickly and goes back to playing', 'reaches up to be held, settles within a minute and returns to the toys', 'runs to the parent, is soothed by a hug and soon plays again'] },
    avoidant: { play: ['plays alone and seldom checks on the parent', 'busies $self with a puzzle, ignoring the parent', 'explores the room without looking back at the parent'],
      leave: ['shows little distress', 'keeps playing as if nothing happened', 'barely looks up'], back: ['looks away from the parent and keeps playing, ignoring the return', 'turns away and stays with the toys', 'moves away when the parent comes near'] },
    anxious: { play: ['stays close to the parent and explores little', 'clings to the parent\'s leg instead of playing', 'will not leave the parent\'s lap to play'],
      leave: ['is very upset', 'screams and cannot be distracted', 'cries hard and pounds on the door'], back: ['reaches for the parent, then pushes away angrily and is hard to soothe', 'clings to the parent but kicks and keeps crying', 'demands to be held, then arches away, still upset'] },
    disorganized: { play: ['moves between approaching and avoiding without a clear pattern', 'starts toward the parent, then stops and stares', 'plays, then suddenly stops and freezes'],
      leave: ['reacts in a confused, contradictory way', 'freezes, then rocks in place', 'looks dazed'], back: ['walks toward the parent with the head turned away, then freezes', 'approaches backward, then sits down still', 'goes toward the parent, then veers away and stares at the wall'] }
  };
  function genAttachment(r, ctx){
    var a = r.pick(ATTACH), w = who(r), name = w[0], pr = w[1], months = r.int(12, 20), V = ATTACH_V[a.id];
    var text = 'In a laboratory playroom (the strange situation), # (age ' + months + ' months) ' + r.pick(V.play) + '. When the parent leaves, # ' + r.pick(V.leave) + '. When the parent returns, # ' + r.pick(V.back) + '.';
    text = fill(text, name, pr, months / 12);
    var opts = ATTACH.map(function(x){ return { t: x.name, ok: x === a, why: x.name + ' attachment: when the parent leaves, the child ' + x.leave + '; on reunion, the child ' + x.back + '.' + (x === a ? '' : ' ' + name + '\'s reunion does not look like that.') }; });
    var claims = [{ t: r.pick(ATTACH_CLAIM_RIGHTS), ok: true, why: 'The strange situation observes; it does not assign children to parents, so a link is not proof of cause, and patterns can change.' }].concat(M.shuffle(r, ATTACH_CLAIM_WRONG).slice(0, 3).map(function(w){ return { t: w[0], ok: false, why: w[1] }; }));
    return {
      type: 'attachment', ctx: ctx.id, topic: ctx.topic, given: { age: months / 12, name: name, style: a.id },
      text: '<p>' + text + '</p>',
      steps: [choice('style', 'Which attachment pattern does ' + name + ' show?', opts), choice('claim', 'Which conclusion does the evidence on attachment support?', claims, '2.A', 'analyze')],
      solution: ['The reunion is the key moment: ' + name + ' ' + a.back + '. That is ' + a.name.toLowerCase() + ' attachment.', 'The strange situation is an observation, so attachment research shows links, not causes; temperament and the home differ too.'],
      figure: { kind: 'life', age: months / 12, name: name, lane: 'bond' }
    };
  }
  function genParenting(r, ctx){
    var t = r.pick(PARENT_T), age = r.int(13, 16), w = who(r), name = w[0], pr = w[1], st = byId(PARENT, t[0]), tpl = PARENT_T.indexOf(t);
    var opts = PARENT.map(function(p){ return { t: p.name, ok: p === st, why: p.line + (p === st ? '' : ' That does not match ' + name + '\'s home.') }; });
    var claims = [{ t: r.pick(PARENT_CLAIM_RIGHTS), ok: true, why: 'Parenting studies are mostly correlational: parents are not randomly assigned a style, children shape parents too, and cultures differ.' }].concat(M.shuffle(r, PARENT_CLAIM_WRONG).slice(0, 3).map(function(w){ return { t: w[0], ok: false, why: w[1] }; }));
    return {
      type: 'parenting', ctx: ctx.id, topic: ctx.topic, given: { age: age, name: name, style: st.id, tpl: tpl },
      text: '<p>' + fill(t[1], name, pr, age) + '</p>',
      steps: [choice('style', 'Which parenting style is this?', opts), choice('claim', 'Which statement about parenting research is accurate?', claims, '2.A', 'analyze')],
      solution: ['Rate the two dimensions: warmth and demands. ' + st.line, 'Parenting research is mostly correlational and varies by culture, so it shows links, not causes.'],
      figure: { kind: 'parent', warm: st.warm ? 8 : 2, demand: st.demand ? 8 : 2, name: name, age: age }
    };
  }
  function genTeen(r, ctx){
    var t = r.pick(TEEN_T), age = ageIn(r, t[1]), w = who(r), name = w[0], pr = w[1], k = t[0];
    var pool = [k].concat(TEEN_CONFUSE[k]).slice(0, 4);
    var opts = pool.map(function(x){ return { t: TEEN[x].name, ok: x === k, why: TEEN[x].why + (x === k ? '' : ' That is not what ' + name + ' shows.') }; });
    var grow = LANES[3], per = bandAt(grow, age), perOpts = grow.bands.slice(0, 4).map(function(b){ return { t: PERIOD[b[4]].name, ok: b === per, why: PERIOD[b[4]].why + (b === per ? '' : ' ' + name + ' is ' + Math.round(age) + '.') }; });
    return {
      type: 'adolescence', ctx: ctx.id, topic: ctx.topic, given: { age: age, name: name, concept: k, period: per[4], tpl: TEEN_T.indexOf(t) },
      text: '<p>' + fill(t[2], name, pr, age) + '</p>',
      steps: [choice('concept', 'Which concept best explains this?', opts), choice('period', 'At ' + Math.round(age) + ', which period of life is ' + name + ' in?', perOpts)],
      solution: [TEEN[k].why, 'At ' + Math.round(age) + ', ' + name + ' is in ' + PERIOD[per[4]].name.toLowerCase() + ' (' + PERIOD[per[4]].why.toLowerCase().replace(/\.$/, '') + ').'],
      figure: { kind: 'life', age: age, name: name, lane: 'grow' }
    };
  }
  function genAdult(r, ctx){
    var t = r.pick(ADULT_T), age = ageIn(r, t[1]), w = who(r), name = w[0], pr = w[1], k = t[0];
    // Intelligence scenes do not offer Normal aging (a slower score on new puzzles is normal aging too: a second right answer); daily-life scenes do not offer Fluid. Three options each, so the count gives nothing away.
    var set = (k === 'crystallized' || k === 'fluid') ? ['crystallized', 'fluid', 'dementia'] : ['dementia', 'normal', 'crystallized'];
    var opts = set.map(function(x){ return { t: ADULT[x].name, ok: x === k, why: ADULT[x].why + (x === k ? '' : ' That is not what ' + name + ' shows.') }; });
    var trend = [{ t: ADULT_TREND[k], ok: true, why: k === 'dementia' ? 'Dementia is more common in later life but is caused by disease; most older adults never develop it.' : k === 'normal' ? 'Some slowing is part of normal aging; losing the ability to manage daily life is not.' : 'This is the usual pattern in studies of adults; people vary a lot.' }].concat(TREND_WRONG.map(function(w){ return { t: w, ok: false, why: 'Abilities change gradually and differently; there is no single drop at one age, and they do not peak in the early teens.' }; }));
    return {
      type: 'adultcog', ctx: ctx.id, topic: ctx.topic, given: { age: age, name: name, concept: k, tpl: ADULT_T.indexOf(t) },
      text: '<p>' + fill(t[2], name, pr, age) + '</p>',
      steps: [choice('concept', 'Which concept does this describe?', opts), choice('trend', 'What does research show about this with age?', trend)],
      solution: [ADULT[k].why, ADULT_TREND[k]],
      figure: { kind: 'adult', age: age, name: name, concept: k }
    };
  }
  function genMethods(r, ctx){
    var t = r.pick(METHOD_T), n = r.int(5, 7), gp = r.pick(t.groups), group = gp[0], spread = gp[2];
    var base = gp[1] + r.int(-Math.ceil(spread / 3), Math.ceil(spread / 3));
    var data = M.repeat(n, function(){ return Math.max(0, base + r.int(-spread, spread)); });
    var mean = S().evaluate({ fn: 'mean', args: [data] });
    var median = S().evaluate({ fn: 'median', args: [data] }), sum = S().evaluate({ fn: 'sum', args: [data] });
    var unit = t.unit;
    var methodOpts = ['cross', 'long', 'exp', 'case'].map(function(k){ return { t: METHODS[k].name, ok: k === t.design, why: METHODS[k].why + (k === t.design ? '' : ' That is not this design.') }; });
    var L = LIMIT[t.design];
    var limitOpts = [{ t: L.right, ok: true, why: t.design === 'cross' ? 'Different age groups are also different generations (cohorts).' : 'Following the same people for years means some drop out, and it is slow and costly.' }].concat(L.wrongs.map(function(w){ return { t: w, ok: false, why: t.design === 'cross' ? 'That is a problem for following the same people over time, not for comparing age groups at one time.' : 'That is not a weakness of following the same people over time.' }; }));
    var cell = M.cell(mean, 0, [{ value: sum, why: 'That is the sum. Divide it by the number of scores (' + n + ').' }, { value: median, why: 'That is the median (the middle score in order). The mean adds the scores and divides by how many there are.' }], 0.051);
    return {
      type: 'methods', ctx: ctx.id, topic: ctx.topic, given: { design: t.design, data: data, unit: unit, group: group, tpl: METHOD_T.indexOf(t) },
      text: '<p>' + t.text + '</p><p>Invented study for practice. A sample of scores for ' + group + ' (' + unit + '): <b>' + data.join(', ') + '</b>.</p>',
      steps: [choice('method', 'Which research design is this?', methodOpts, '2.A'), choice('limit', 'Which is the main weakness of this design?', limitOpts, '2.A', 'analyze'),
        { key: 'mean', kind: 'num', label: 'What is the mean score for ' + group + '? Round to one decimal place.', hint: 'Add the ' + n + ' scores, then divide by ' + n + '.', cell: cell, d: 1, practice: '3.B', level: 'apply' }],
      solution: [METHODS[t.design].why, L.right, 'Mean = (' + data.join(' + ') + ') / ' + n + ' = ' + sum + ' / ' + n + ' = ' + M.fixed(mean, 1) + ' ' + unit + '.'],
      figure: { kind: 'design', design: t.design, data: data, unit: unit, ages: t.ages }
    };
  }
  var GEN = { piaget: genPiaget, erikson: genErikson, attachment: genAttachment, parenting: genParenting, adolescence: genTeen, adultcog: genAdult, methods: genMethods };
  var TYPES = Object.keys(GEN);
  function generate(r, ctx, type){
    var t = type || r.pick(ctx.types || TYPES);
    if(!GEN[t]) throw new Error('development: unknown type ' + t);
    return GEN[t](r, ctx);
  }

  M.register('development', {
    PIAGET: PIAGET, ERIKSON: ERIKSON, LANES: LANES, ATTACH: ATTACH, PARENT: PARENT,
    CONCEPTS: CONCEPTS, TEEN: TEEN, PERIOD: PERIOD, ADULT: ADULT, METHODS: METHODS,
    PIAGET_T: PIAGET_T, ERIKSON_T: ERIKSON_T, TEEN_T: TEEN_T, ADULT_T: ADULT_T, PARENT_T: PARENT_T, METHOD_T: METHOD_T,
    ATTACH_V: ATTACH_V, ATTACH_CLAIM_RIGHTS: ATTACH_CLAIM_RIGHTS, PARENT_CLAIM_RIGHTS: PARENT_CLAIM_RIGHTS, ATTACH_CLAIM_WRONG: ATTACH_CLAIM_WRONG, PARENT_CLAIM_WRONG: PARENT_CLAIM_WRONG,
    stageAt: stageAt, bandAt: bandAt, byId: byId, parentStyle: parentStyle, crystallized: crystallized, fluid: fluid, ageWords: ageWords,
    TYPES: TYPES, generate: generate
  });
})(typeof window !== 'undefined' ? window : globalThis);
