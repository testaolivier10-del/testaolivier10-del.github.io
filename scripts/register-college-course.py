"""Registers a forked college course as hidden and unpaid, everywhere the site keeps a course list
(docs/college-bio-courses.md). Run once per course, right after scripts/fork-college-course.mjs:

    python3 scripts/register-college-course.py biochemistry

Every edit copies the Genetics entry, so a missing anchor stops the script before anything is written. Unpaid means no
database, Worker sales or premium.js entry is needed until launch (one migration then covers all three courses)."""
import json, re, sys, collections

COURSES = {
 'biochemistry': dict(name='Biochemistry', px='bch', G='Bch', order=17, short='Biochem', aliases=['biochem', 'bch'],
  ink='#3D3F47', tint='#EEEFF2', dink='#D5DAE2', dtint='rgba(200,208,220,0.12)', bg='#33353D', ac='#D9FF4D',
  hand='follow every electron', h1b='one reaction at a time.', first='Water, pH and buffers',
  ranks=['Proton Counter', 'Buffer Maker', 'Protein Folder', 'Enzyme Timer', 'Pathway Tracer', 'Metabolism Mapper', 'Biochemistry Legend'],
  lede='A full college biochemistry course, each topic taught from scratch before it is used: buffers, proteins, enzymes, bioenergetics and every major pathway.',
  covers='water and buffers, amino acids, protein structure, binding, enzymes and kinetics, carbohydrates, lipids and membranes, signaling, bioenergetics, and metabolism from glycolysis to the fed and fasted body.',
  drill='Drill a chapter, a topic or a skill, with calculations, graphs and pathways. 15 a day are free.',
  ask=['How do I use the Henderson-Hasselbalch equation?', 'What does Km tell me about an enzyme?', 'How do I tell competitive from mixed inhibition?', 'Why is the actual free energy different from the standard one?'],
  greet='explain a pathway or a calculation step by step',
  rules=['Work a calculation step by step with units, and say whether a free energy is standard (delta G prime naught) or actual (delta G).',
         'In a buffer problem, let strong acid or base react in moles first, then use the Henderson-Hasselbalch equation, and check the direction against the pKa.',
         'For a pathway, name the enzyme, the substrate and the product, and say where electrons, carbons and phosphate go. Say which steps are regulated and by what.',
         'Do not give medical, diet or drug advice about a real person; explain the concept and suggest a doctor or pharmacist.']),
 'microbiology': dict(name='Microbiology', px='mbi', G='Mbi', order=18, short='Micro', aliases=['microbio', 'mbi'],
  ink='#0A5549', tint='#E2F4F0', dink='#A3E2D5', dtint='rgba(110,210,190,0.12)', bg='#07403A', ac='#B8F06A',
  hand='meet the unseen majority', h1b='one microbe at a time.', first='What microbes are',
  ranks=['Slide Smearer', 'Stain Reader', 'Colony Counter', 'Culture Keeper', 'Microbe Hunter', 'Outbreak Tracer', 'Microbiology Legend'],
  lede='A full college microbiology course, each topic taught from scratch before it is used: cells, viruses, growth, control, genetics, immunity and disease.',
  covers='the microbial world, bacterial and archaeal cells, eukaryotic microbes, viruses, metabolism, growth, control, antimicrobial drugs, genetics, ecology, epidemiology, immunity, and infections by body system.',
  drill='Drill a chapter, a topic or a skill, with lab results, counts and case studies. 15 a day are free.',
  ask=['How do gram-positive and gram-negative walls differ?', 'How do I calculate generation time?', 'What is the difference between selective and differential media?', 'How do bacteria become resistant to antibiotics?'],
  greet='explain a process or work a count step by step',
  rules=['Keep bacteria, archaea, fungi, protozoa and viruses apart, and say which one a claim is about. Write genus and species names correctly.',
         'For a growth or dilution problem, show the exponents and the units step by step.',
         'Teach disease at the level of a general college course: what the microbe is, how it spreads, how it is recognized, treated and prevented. Never explain how to grow, enhance, stabilize or spread a dangerous agent.',
         'Do not diagnose or give treatment advice for a real person; suggest a doctor or pharmacist.']),
 'cellbiology': dict(name='Cell and Molecular Biology', px='cel', G='Cel', order=19, short='Cell Biology', aliases=['cell-biology', 'molecular-biology', 'cellbio', 'cel'],
  ink='#1F5B8F', tint='#E6F1FA', dink='#A9D3F5', dtint='rgba(120,180,235,0.12)', bg='#0F2F55', ac='#7FE0E8',
  hand='every experiment tells a story', h1b='one experiment at a time.', first='Prokaryotic and eukaryotic cells',
  ranks=['Cell Spotter', 'Pipette Holder', 'Gel Reader', 'Pathway Tracer', 'Protein Tracker', 'Experiment Designer', 'Cell Biology Legend'],
  lede='A full college cell and molecular biology course, each topic taught from scratch before it is used, with the experiments behind the ideas.',
  covers='cells and methods, molecules, chromatin, DNA replication, transcription, translation, gene control, molecular techniques, membranes, protein sorting, vesicle traffic, energy organelles, the cytoskeleton, signaling, the cell cycle, and cells in tissues and cancer.',
  drill='Drill a chapter, a topic or a skill, with gels, graphs and experiments to read. 15 a day are free.',
  ask=['How does a protein get to the right part of the cell?', 'How do I read a Western blot?', 'What do cyclins and CDKs do?', 'How do I order a signaling pathway from mutants?'],
  greet='explain a process or an experiment step by step',
  rules=['When an experiment comes up, say what was changed, what was measured, what the control shows and what the result does and does not prove.',
         'Keep necessary and sufficient apart, and correlation and cause.',
         'Keep gene names and protein names apart, and say which compartment and which side of a membrane a step happens on.',
         'Do not give medical advice about a real person; explain the concept and suggest a doctor.']),
 'generalchemistry': dict(name='General Chemistry', px='gch', G='Gch', order=20, short='Gen Chem', aliases=['genchem', 'gen-chem', 'gch'],
  ink='#00616F', tint='#E1F3F5', dink='#9ADFE9', dtint='rgba(100,205,220,0.12)', bg='#00424D', ac='#FF9E5E',
  hand='every step, every unit', h1b='one reaction at a time.', first='Matter and measurement',
  ranks=['Flask Washer', 'Unit Converter', 'Mole Counter', 'Equation Balancer', 'Orbital Mapper', 'Equilibrium Keeper', 'General Chemistry Legend'],
  lede='Both semesters of college general chemistry in one course, each topic taught from scratch before it is used: Part 1 from atoms to solids, Part 2 from solutions to nuclear chemistry.',
  covers='measurement, atoms, the mole, stoichiometry, reactions in water, gases, thermochemistry, electrons, periodic trends, bonding, shape, liquids and solids, solutions, kinetics, equilibrium, acids and bases, buffers, free energy, electrochemistry, nuclear and coordination chemistry, and a first look at organic chemistry.',
  drill='Drill a chapter, a topic or a skill, with calculations, equations and lab data. 15 a day are free.',
  ask=['How do I find the limiting reactant?', 'How do I draw a Lewis structure?', 'When can I drop x in an ICE table?', 'What does the sign of delta G tell me?'],
  greet='work a calculation or explain an idea step by step',
  rules=['Work every calculation with units on every number, and round only at the end to the right number of significant figures.',
         'Balance the equation before any stoichiometry, and convert to moles before using mole ratios.',
         'For an equilibrium problem, write the balanced reaction and the K expression first, then an ICE table, and check any small x approximation.',
         'Say what happens at the particle level, not only which formula to use. Never give instructions for making explosives, toxic gases or drugs.']),
 'collegephysics': dict(name='College Physics', px='cph', G='Cph', order=21, short='Physics', aliases=['college-physics', 'physics2', 'cph'],
  ink='#9C3412', tint='#FCEDE6', dink='#FFC2A8', dtint='rgba(255,140,100,0.12)', bg='#17181F', ac='#FF7A59',
  hand='draw it, then solve it', h1b='one diagram at a time.', first='Measurement and vectors',
  ranks=['Unit Checker', 'Arrow Drawer', 'Force Finder', 'Energy Accountant', 'Circuit Tracer', 'Ray Bender', 'College Physics Legend'],
  lede='Both semesters of algebra based college physics in one course, each topic taught from scratch before it is used: Part 1 from motion to heat, Part 2 from charge to nuclei.',
  covers='vectors, motion, forces, energy, momentum, rotation, fluids, waves and sound, heat and thermodynamics, electric fields, circuits, magnetism, induction, light, mirrors and lenses, the eye, wave optics, quantum physics, atoms and nuclei.',
  drill='Drill a chapter, a topic or a skill, with diagrams, graphs and calculations. 15 a day are free.',
  ask=['How do I choose which way is positive?', 'How do I draw a free body diagram?', 'How do I solve a circuit with two loops?', 'Is this image real or virtual?'],
  greet='set up a problem or explain an idea step by step',
  rules=['Start with a diagram and a choice of positive direction, name the principle, solve in symbols, then put in numbers with units.',
         'Use algebra and trigonometry only, no calculus, with angles in degrees and g = 9.80 m/s squared unless the problem says otherwise.',
         'Keep vectors and scalars apart, and say what each sign means. Check the size and the units of the answer.',
         'Do not give medical, radiation or electrical safety advice about a real situation; explain the concept and suggest a professional.']),
 'evolution': dict(name='Evolution', px='evo', G='Evo', order=22, short='Evolution', aliases=['evolutionary-biology', 'evo'],
  ink='#6B4A1F', tint='#F6EEDF', dink='#EBCF9C', dtint='rgba(225,185,120,0.12)', bg='#553619', ac='#F4E3AE',
  hand='follow the branches back', h1b='one branch at a time.', first='Evolution and its evidence',
  ranks=['Fossil Finder', 'Beak Measurer', 'Tree Reader', 'Allele Counter', 'Drift Watcher', 'Lineage Tracer', 'Evolution Legend'],
  lede='A full college evolution course, each topic taught from scratch before it is used, from natural selection and trees to population genetics, speciation and the history of life.',
  covers='the evidence, natural selection, phylogenetic trees, variation, Hardy-Weinberg, selection, drift and gene flow, quantitative traits, molecular evolution, sexual selection, social behavior, speciation, coevolution, the history of life and human evolution.',
  drill='Drill a chapter, a topic or a skill, with trees, allele frequencies and field data. 15 a day are free.',
  ask=['How do I read a phylogenetic tree?', 'How do I test for Hardy-Weinberg?', 'What is the difference between drift and selection?', 'What does dN/dS tell me?'],
  greet='read a tree or work a population problem step by step',
  rules=['Selection acts on variation that is already there. Never say that organisms change because they need to, or that evolution has a goal.',
         'Read a tree by its most recent common ancestors, never by the order of the tips. No living species is more evolved than another.',
         'In a population problem, write the genotype frequencies, state the assumptions, and check that they add to 1.',
         'Speak of people and human variation accurately and with respect; most human genetic variation is within populations.']),
 'generalbiology': dict(name='General Biology', px='gbi', G='Gbi', order=23, short='Gen Bio', aliases=['genbio', 'gen-bio', 'gbi'],
  ink='#2C5A14', tint='#E7F3E8', dink='#B5E3B4', dtint='rgba(130,210,140,0.12)', bg='#1F4A2B', ac='#FFD75E',
  hand='from atoms to ecosystems', h1b='one living thing at a time.', first='What life is',
  ranks=['Seed Planter', 'Slide Looker', 'Cell Explorer', 'Gene Reader', 'Species Sorter', 'Ecosystem Mapper', 'General Biology Legend'],
  lede='Both semesters of college general biology in one course, each topic taught from scratch before it is used: Part 1 from molecules to genes, Part 2 from evolution to ecosystems.',
  covers='the chemistry of life, cells, energy, cell division, genetics, gene expression, biotechnology, evolution, the diversity of life, plants, animal form and function, behavior and ecology.',
  drill='Drill a chapter, a topic or a skill, with diagrams, data and experiments. 15 a day are free.',
  ask=['What is the difference between mitosis and meiosis?', 'How does water potential move water?', 'How do I solve a dihybrid cross?', 'What happens in the light reactions?'],
  greet='explain an idea or read a graph step by step',
  rules=['Assume no college biology or chemistry: define a term the first time and give a familiar example.',
         'Connect structure to function, and say which level (molecule, cell, organism, population) a claim is about.',
         'When an experiment comes up, name the variable that was changed, the one that was measured and the control.',
         'Never say that organisms change because they need to. Do not give medical advice about a real person.']),
 'biostatistics': dict(name='Biostatistics', px='bst', G='Bst', order=24, short='Biostats', aliases=['biostats', 'bst'],
  ink='#4B3F9E', tint='#ECEAF8', dink='#C9C2F5', dtint='rgba(165,155,240,0.12)', bg='#2B2466', ac='#7CF0C5',
  hand='what does the data say?', h1b='one data set at a time.', first='Data and study design',
  ranks=['Data Collector', 'Graph Reader', 'Sample Taker', 'Interval Builder', 'Test Picker', 'Model Fitter', 'Biostatistics Legend'],
  lede='A full college biostatistics course, each topic taught from scratch with biology and health data, from the first graph to choosing the right test.',
  covers='study design, graphs and summaries, probability, distributions, confidence intervals, hypothesis tests, t tests, ANOVA, chi-square, risk and odds, correlation, regression, nonparametric tests, power and survival.',
  drill='Drill a chapter, a topic or a skill, with real style data sets and software output. 15 a day are free.',
  ask=['Which statistical test should I use?', 'What does a p-value actually mean?', 'How do I read an ANOVA table?', 'What is the difference between risk ratio and odds ratio?'],
  greet='pick a test or work a calculation step by step',
  rules=['Ask what was measured, on what units, and how they were assigned or sampled before naming a test.',
         'State hypotheses about parameters, check conditions, and give the conclusion in the words of the study.',
         'A p-value is the chance of data at least this extreme if the null hypothesis is true, never the chance that the null is true. Say fail to reject, never accept.',
         'Keep statistical significance and practical importance apart, and claim cause only from random assignment. Do not give medical advice about a real person.']),
 'humanphysiology': dict(name='Human Physiology', px='hph', G='Hph', order=25, short='Physiology', aliases=['physiology', 'human-phys', 'hph'],
  ink='#9B2242', tint='#FBE9EE', dink='#FFB9CA', dtint='rgba(245,120,150,0.12)', bg='#5A1029', ac='#8FE3FF',
  hand='follow the feedback loop', h1b='one system at a time.', first='Homeostasis and control',
  ranks=['Pulse Taker', 'Gradient Follower', 'Reflex Tester', 'Pressure Reader', 'Loop Tracer', 'System Integrator', 'Human Physiology Legend'],
  lede='A full college human physiology course, each topic taught from scratch before it is used: how every system works, why it is controlled the way it is, and the numbers behind it.',
  covers='homeostasis, membranes, nerves, senses, muscle, the heart, blood vessels, blood, breathing, kidneys, acid-base balance, digestion, metabolism, hormones, reproduction, immunity and exercise.',
  drill='Drill a chapter, a topic or a skill, with graphs, calculations and cause and effect chains. 15 a day are free.',
  ask=['How do I use the Nernst equation?', 'What sets cardiac output?', 'How does the kidney concentrate urine?', 'How do I read an acid-base problem?'],
  greet='trace a mechanism or work a calculation step by step',
  rules=['Explain a mechanism as a chain: what changes, what senses it, what responds, and what that does to the first change.',
         'For flow down a gradient, name the gradient and the resistance. Show units in every calculation.',
         'Keep a cause and its compensation apart, and say what happens first and what happens later.',
         'Do not diagnose or give medical, diet or drug advice about a real person; explain the concept and suggest a doctor.']),
 'ecology': dict(name='Ecology', px='eco', G='Eco', order=26, short='Ecology', aliases=['general-ecology', 'eco'],
  ink='#1D6A73', tint='#E3F2F3', dink='#A6DEE4', dtint='rgba(110,200,210,0.12)', bg='#123F33', ac='#FFB570',
  hand='everything is connected', h1b='one interaction at a time.', first='What ecology studies',
  ranks=['Quadrat Counter', 'Track Finder', 'Population Modeler', 'Food Web Mapper', 'Community Reader', 'Landscape Thinker', 'Ecology Legend'],
  lede='A full college ecology course, each topic taught from scratch before it is used, from climate and single organisms to populations, communities, ecosystems and the whole planet.',
  covers='climate and biomes, adaptations to the environment, behavior, population growth, life tables, competition, predation, parasitism, mutualism, communities, diversity, succession, energy flow, nutrient cycles, landscapes, global change and conservation.',
  drill='Drill a chapter, a topic or a skill, with models, life tables and field data. 15 a day are free.',
  ask=['What is the difference between exponential and logistic growth?', 'How do I read a life table?', 'How do I use Lotka-Volterra competition?', 'What is a keystone species?'],
  greet='work a population model or explain an interaction step by step',
  rules=['Say which level a claim is about: organism, population, community, ecosystem or landscape.',
         'For a population model, define every symbol with its units and state the assumptions before using the equation.',
         'Keep a pattern apart from the process that explains it, and say whether the evidence is an observation or an experiment.',
         'Give dates and sources for changing figures such as carbon dioxide, and keep policy questions neutral.']),
 'immunology': dict(name='Immunology', px='imm', G='Imm', order=27, short='Immunology', aliases=['immuno', 'immunobiology', 'imm'],
  ink='#7A2E8C', tint='#F5E8F8', dink='#E5B8F2', dtint='rgba(205,130,230,0.12)', bg='#431552', ac='#FFE27A',
  hand='know who does what', h1b='one cell at a time.', first='The immune system at a glance',
  ranks=['Barrier Guard', 'Antigen Spotter', 'Complement Caller', 'Antibody Builder', 'T Cell Trainer', 'Memory Keeper', 'Immunology Legend'],
  lede='A full college immunology course, each topic taught from scratch before it is used, from the first minutes of an infection to memory, vaccines and what happens when immunity goes wrong.',
  covers='cells and organs, innate immunity, complement, antibodies, receptor gene rearrangement, antigen presentation, T and B cells, cytokines, memory, vaccines, allergy, autoimmunity, immunodeficiency, transplants, cancer and lab methods.',
  drill='Drill a chapter, a topic or a skill, with experiments, flow plots and case studies. 15 a day are free.',
  ask=['What is the difference between MHC class I and class II?', 'How does V(D)J recombination work?', 'What do helper T cells actually help?', 'How do I read a flow cytometry plot?'],
  greet='trace an immune response or read an experiment step by step',
  rules=['Name the cell, the receptor and what it binds, then the signal and the result. Say where in the body and when it happens.',
         'Keep innate and adaptive, B and T, and class I and class II apart.',
         'Teach infection and vaccines at the level of a general college course. Never explain how a microbe could be made to escape immunity or become more dangerous.',
         'Do not diagnose or give medical or vaccine advice for a real person; suggest a doctor or pharmacist.']),
 'collegecalculus': dict(name='Calculus', px='ccl', G='Ccl', order=28, short='Calculus', aliases=['college-calculus', 'calculus-1', 'calculus-2', 'calc-1', 'calc-2', 'ccl'],
  ink='#1C4FA0', tint='#E6EEFA', dink='#AFCBFA', dtint='rgba(120,165,245,0.12)', bg='#101C3D', ac='#FFC247',
  hand='one small step at a time', h1b='one step at a time.', first='Functions you need',
  ranks=['Graph Sketcher', 'Limit Finder', 'Slope Taker', 'Area Adder', 'Integral Solver', 'Series Tester', 'Calculus Legend'],
  lede='Calculus 1 and 2 in one college course, each topic taught from scratch before it is used: Part 1 from limits to the integral, Part 2 from volumes to series and polar curves.',
  covers='functions, limits, continuity, derivatives and their rules, related rates, curve sketching, optimization, the integral, areas and volumes, work, integration techniques, improper integrals, differential equations, series, Taylor series, and parametric and polar curves.',
  drill='Drill a chapter, a topic or a skill, with graphs, proofs of the key ideas and step by step problems. 15 a day are free.',
  ask=['How do I know which integration method to use?', 'How do I set up a related rates problem?', 'Which convergence test should I try first?', 'What does the mean value theorem say?'],
  greet='work a limit, derivative or integral step by step',
  rules=['Show every step, name the rule or theorem used, and check that its conditions hold before using it.',
         'Accept any equivalent form of an answer. Include the constant of integration, and use radians.',
         'For an applied problem, draw and label a picture, define the variables with units, and answer the question in a sentence.',
         'Give the idea in words or on a graph before the symbols.']),
 'intropsychology': dict(name='Introductory Psychology', px='ips', G='Ips', order=29, short='Intro Psych', aliases=['intro-psych', 'introduction-to-psychology', 'general-psychology', 'ips'],
  ink='#A23A00', tint='#FCEEE3', dink='#FFC79E', dtint='rgba(255,155,90,0.12)', bg='#3A1A4F', ac='#FFA25F',
  hand='why did they do that?', h1b='one study at a time.', first='Psychology as a science',
  ranks=['Question Asker', 'Study Reader', 'Neuron Tracer', 'Memory Tester', 'Theory Comparer', 'Behavior Analyst', 'Introductory Psychology Legend'],
  lede='A full college introductory psychology course, each topic taught from scratch before it is used, with the evidence behind the ideas and a clear word on what later research changed.',
  covers='research methods, brain and behavior, sensation and perception, consciousness, learning, memory, thinking and language, development, motivation and emotion, stress and health, personality, social psychology, disorders and treatment.',
  drill='Drill a chapter, a topic or a skill, with studies, data and everyday situations. 15 a day are free.',
  ask=['What is the difference between negative reinforcement and punishment?', 'How do I tell classical from operant conditioning?', 'Why can a correlation not show a cause?', 'What are the stages of sleep?'],
  greet='explain a concept or pick apart a study step by step',
  rules=['Name the evidence behind a claim, and say when a famous study has been criticized or has not replicated.',
         'Keep correlation and cause apart, and keep a term from psychology apart from its everyday meaning.',
         'Speak of disorders with person first, respectful wording. Never diagnose the student or anyone they describe.',
         'If a student says they or someone else may be in danger or thinking of suicide, stop teaching, tell them to call or text 988 in the US or local emergency services, and suggest a person they trust.']),
 'sociology': dict(name='Sociology', px='sgy', G='Sgy', order=30, short='Sociology', aliases=['introduction-to-sociology', 'intro-sociology', 'sgy'],
  ink='#0B6B57', tint='#E3F4EF', dink='#9FE0CE', dtint='rgba(105,215,185,0.12)', bg='#4A2230', ac='#8FE8C8',
  hand='zoom out and look again', h1b='one pattern at a time.', first='The sociological perspective',
  ranks=['People Watcher', 'Norm Spotter', 'Survey Taker', 'Theory User', 'Structure Seer', 'Data Interpreter', 'Sociology Legend'],
  lede='A full college sociology course, each topic taught from scratch before it is used, from the sociological imagination to inequality, institutions and social change.',
  covers='sociological theories, research, culture, socialization, groups, deviance, class, global inequality, race and ethnicity, gender, aging, family, education, religion, work, politics, health, media, cities, the environment and social change.',
  drill='Drill a chapter, a topic or a skill, with studies, tables and real situations. 15 a day are free.',
  ask=['What is the sociological imagination?', 'How do the three main theories differ?', 'What is the difference between prejudice and discrimination?', 'What does social construction mean?'],
  greet='apply a theory or read a table step by step',
  rules=['Explain what sociologists find and how they know it. Date and source every statistic.',
         'Give each theory its strongest form and its main criticism. On a contested political question, describe the positions fairly and take no side.',
         'Describe patterns in groups without turning them into claims about any one person. Use respectful, current names for groups.',
         'Keep an individual explanation and a structural one apart, and show how both can apply.']),
 'developmentalpsychology': dict(name='Developmental Psychology', px='dvp', G='Dvp', order=31, short='Dev Psych', aliases=['lifespan-development', 'human-development', 'dev-psych', 'dvp'],
  ink='#8A2F63', tint='#FAE9F1', dink='#F7B8D6', dtint='rgba(240,130,185,0.12)', bg='#14424F', ac='#FFB3C7',
  hand='from first breath to last', h1b='one age at a time.', first='Studying development',
  ranks=['Milestone Marker', 'Reflex Checker', 'First Word Hearer', 'Stage Comparer', 'Identity Explorer', 'Lifespan Mapper', 'Developmental Psychology Legend'],
  lede='A full college developmental psychology course across the whole lifespan, each topic taught from scratch before it is used, from genes and prenatal life to late adulthood and grief.',
  covers='theories and methods, genes and environment, prenatal development, birth, infancy, early and middle childhood, adolescence, early, middle and late adulthood, and death and dying, with body, mind and relationships at every age.',
  drill='Drill a chapter, a topic or a skill, with cases, studies and data by age. 15 a day are free.',
  ask=['How do Piaget and Vygotsky differ?', 'What are the patterns of attachment?', 'What is the difference between cross-sectional and longitudinal studies?', "What are Erikson's stages?"],
  greet='compare theories or work through a case step by step',
  rules=['Give ages as typical ranges, and say that healthy children and adults vary.',
         'Say which domain (physical, cognitive or social) and which period a claim is about, and which culture the evidence comes from.',
         'Do not diagnose or give parenting, medical or medication advice about a real child or adult; explain the concept and suggest a pediatrician or doctor.',
         'If a student mentions abuse, danger or thoughts of suicide, stop teaching, tell them to contact emergency services or, in the US, call or text 988, and suggest a person they trust.']),
 'nutrition': dict(name='Nutrition', px='ntr', G='Ntr', order=32, short='Nutrition', aliases=['human-nutrition', 'intro-nutrition', 'ntr'],
  ink='#4F6200', tint='#F1F5DC', dink='#D5E58A', dtint='rgba(200,220,100,0.12)', bg='#6A1B1B', ac='#D7F07A',
  hand='what does it do in the body?', h1b='one nutrient at a time.', first='The science of nutrition',
  ranks=['Label Reader', 'Nutrient Sorter', 'Digestion Tracer', 'Vitamin Finder', 'Claim Checker', 'Life Stage Planner', 'Nutrition Legend'],
  lede='A full college nutrition course, each topic taught from scratch before it is used: what every nutrient does, how the body handles it, and how to judge a nutrition claim.',
  covers='nutrition research, dietary standards, digestion, carbohydrates, lipids, protein, metabolism, energy balance, water and electrolytes, every vitamin and mineral, physical activity, the life cycle, food safety and food systems.',
  drill='Drill a chapter, a topic or a skill, with labels, calculations and studies. 15 a day are free.',
  ask=['What is the difference between LDL and HDL?', 'What makes a protein complete?', 'What does % Daily Value mean?', 'Why are some vitamins toxic in excess?'],
  greet='explain a nutrient or read a label step by step',
  rules=['Teach general science only. Never give the student a personal calorie target, diet, weight goal, fasting plan or supplement dose, and never comment on their body; suggest a doctor or registered dietitian.',
         'Give intake values as the published reference values for a group, with the source and date, not as advice.',
         'Never call a food good or bad. Say how strong the evidence behind a claim is and who was studied.',
         'If a student describes restricting, bingeing, purging or fear of eating, stop giving any numbers, respond with care, and suggest talking to a doctor or a person they trust.']),
}
key = sys.argv[1]; c = COURSES[key]; N, px, G = c['name'], c['px'], c['G']
edits = collections.OrderedDict()
def load(p):
    if p not in edits: edits[p] = open(p, encoding='utf8').read()
    return edits[p]
def sub(p, old, new, count=1):
    s = load(p)
    if old not in s: sys.exit(f'{p}: anchor not found: {old[:90]!r}')
    edits[p] = s.replace(old, new, count)
def swap(s):
    s = re.sub(r'\bGen(?=[A-Z])', G, s.replace('Genetics', N).replace('genetics', key))
    return re.sub(r"(?<![A-Za-z])gen(?=[-'.])", px, s)
def line_after(p, pattern, make=swap):
    """Copies the line that matches, changed, under itself."""
    s = load(p); m = re.search(pattern, s, re.M)
    if not m: sys.exit(f'{p}: no line matches {pattern}')
    a = s.rfind('\n', 0, m.start()) + 1; b = s.index('\n', m.end()) + 1
    edits[p] = s[:b] + make(s[a:b]) + s[b:]
def block_after(p, start, end, make):
    s = load(p); a = s.index(start); b = s.index(end, a) + len(end)
    edits[p] = s[:b] + make(s[a:b]) + s[b:]
def obj_entry(p, entry, new):   # "genetics: 'x'" inside a one line object
    sub(p, entry, entry + ', ' + new)

# --- the registry
s = load('assets/courses.js')
sub('assets/courses.js', "\n  ];\n\n  var list = LIST", f"""
    {{
      // A college course on the Genetics engine (docs/{key}-spec.md). Hidden, and unpaid until its launch.
      key: '{key}', short: '{c['short']}', name: '{N}', productName: '{N}',
      path: '/{key}/', dir: '{key}', storagePrefix: '{key}_', rankLabel: '{N} rank',
      searchLabel: '{N}', aliases: {json.dumps(c['aliases']).replace('"', "'")}, paid: false, status: 'hidden', order: {c['order']},
    }},
  ];

  var list = LIST""")

# --- browser scripts
q = lambda v: "'" + v.replace("'", "\\'") + "'"
steps = [1, 3, 6, 10, 15, 20, 30]
sub('assets/hub-progress.js', "title: 'Genetics Legend' },\n    ],\n", "title: 'Genetics Legend' },\n    ],\n    // Provisional (docs/" + key + "-spec.md).\n    " + key + ": [\n" + ''.join(f"      {{ min: {m}, title: {q(t)} }},\n" for m, t in zip(steps, c['ranks'])) + "    ],\n")
T = 'assets/tutor.js'
line_after(T, r"if\(k === 'genetics'\) return coursePages")
line_after(T, r"if\(k === 'genetics'\) return '<a")
sub(T, "      'How do I read a chi-square result against the critical value?'\n    ]", "      'How do I read a chi-square result against the critical value?'\n    ],\n    " + key + ": [\n" + ',\n'.join('      ' + q(a) for a in c['ask']) + "\n    ]")
line_after(T, r"^    genetics: 'Ask me anything", lambda l: swap(l).replace('work a cross or a probability step by step', c['greet']))
block_after('assets/site-search-all.js', "    // Genetics: the same", "      }],\n    ],\n", swap)
block_after('sw.js', "COURSE_URLS['genetics'] = [", "];\n", swap)
sub('assets/milestones.js', "  var PATHS = {};", f"  COURSES.{key} = {{ name: '{N}', home: '/{key}/', dash: '/{key}/dashboard.html', path: '/assets/path/{key}.json',\n    blurb: {q(c['lede'])} }};\n  var PATHS = {{}};")
obj_entry('assets/account-page.js', "genetics: '/genetics/'", f"{key}: '/{key}/'")
obj_entry('assets/profile-badges.js', 'genetics: false', f'{key}: false')
obj_entry('assets/profile-badges.js', "genetics: ['#463A52', '#FFD0A1']", f"{key}: ['{c['bg']}', '{c['ac']}']")
obj_entry('assets/class/class-run.js', "genetics: 'gen'", f"{key}: '{px}'")
s = load('assets/course/study.js'); m = re.search(r"genetics: 'genetics'", s)
if m: obj_entry('assets/course/study.js', m.group(0), f"{key}: '{key}'")
sub('assets/site-chrome.js', '|human-geography|genetics|', f'|human-geography|genetics|{key}|')

# --- colors and covers
hexes = [('#574A5E', c['ink']), ('#F0EBF2', c['tint']), ('#DDCFE4', c['dink']), ('rgba(190,160,210,0.12)', c['dtint']), ('#463A52', c['bg']), ('#FFD0A1', c['ac'])]
def paint(s):
    s = swap(s)
    for a, b in hexes: s = s.replace(a, b)
    return s
for p in ['assets/theme.css', 'assets/home.css', 'assets/class/teach.css', 'assets/class/class.css', 'assets/course/r3-reading.css', 'assets/course/r3.css', 'assets/course/book.css', 'assets/course/reading.css', 'assets/course/hub.css', 'assets/course/path.css', 'assets/course/glossary.css']:
    out = []
    for l in load(p).splitlines(True):
        l2 = re.sub(r'\[data-course="genetics"\](?=[,)][^{]*\{|,\.)', lambda m: m.group(0) + f',[data-course="{key}"]', l) if ':is(' in l else l
        out.append(l2)
        if ':is(' in l or 'genetics' not in l or l.lstrip().startswith('/*'): continue
        rules = re.findall(r'(?:^|(?<=\}))[^{}]*genetics[^{}]*\{[^{}]*\}', l)
        out += [paint(r).strip('\n') + '\n' for r in rules]
    edits[p] = ''.join(out)

# shared styles that name each course's classes
s = load('assets/course/study.css'); edits['assets/course/study.css'] = s.replace(':not(.gen-mark)', f':not(.gen-mark):not(.{px}-mark)').replace(',.gen-mark', f',.gen-mark,.{px}-mark')
sub('assets/course/tool-studio.css', 'body.ls-on .gen-crumb,', f'body.ls-on .gen-crumb, body.ls-on .{px}-crumb,')

# --- generators
s = load('worker/src/index.js'); i = s.index('  genetics: ['); j = s.index("  ].join('\\n'),\n", i) + len("  ].join('\\n'),\n")
rules = ["", f"This student is taking a college {N.lower()} course. Additional guidance:"] + ['- ' + r for r in c['rules']] + ['- Do not state a value that is not in the passages; say it is not in their material instead.', '- For a graded problem set, coach the reasoning rather than writing a finished answer to hand in.']
edits['worker/src/index.js'] = s[:j] + f"  {key}: [\n" + ''.join('    ' + q(r) + ',\n' for r in rules) + "  ].join('\\n'),\n" + s[j:]
line_after('scripts/lib/covers.mjs', r"^  genetics: \{", lambda l: f"  {key}: {{ t1: 'College', t2: '{N}', hand: {q(c['hand'])} }},\n")
line_after('scripts/lib/r3-inner.mjs', r"^  genetics: \{")
line_after('scripts/build-from-video.mjs', r"^  genetics: 'Genetics'")
for f in ['dashboard', 'review', 'search', 'path']: line_after('scripts/lib/app-pages.mjs', rf"^  'genetics/{f}\.html'")
for p in ['scripts/lib/r3-home.mjs', 'scripts/lib/r3-tools.mjs', 'scripts/lib/videos.mjs']: obj_entry(p, "genetics: 'genetics'", f"{key}: '{key}'")
obj_entry('scripts/lib/r3-tools.mjs', "genetics: 'Genetics'", f"{key}: '{N}'")
for p in ['scripts/lib/r3-reading.mjs', 'scripts/lib/videos.mjs']:
    m = re.search(r"genetics: 'gen(-nav-ref)?'", load(p)); obj_entry(p, m.group(0), f"{key}: '{px}{m.group(1) or ''}'")
line_after('scripts/vault/rules.mjs', r"^  genetics: 'genetics'")
s = load('scripts/lib/practice-panel.mjs')
block_after('scripts/lib/practice-panel.mjs', "  if (key === 'genetics') return {", "  };\n", lambda t: swap(t).replace("glob: 'Gen'", f"glob: '{G}'"))
sub('scripts/build-paths.mjs', "c.key === 'genetics' ? buildGenetics(c)", f"c.key === 'genetics' || c.key === '{key}' ? buildCollege(c)") if 'buildGenetics' in load('scripts/build-paths.mjs') else sub('scripts/build-paths.mjs', " ? buildCollege(c)", f" || c.key === '{key}' ? buildCollege(c)")
s = load('scripts/build-paths.mjs')
if 'function buildGenetics' in s:
    a = s.index('function buildGenetics(c) {'); b = s.index('\n}\n', a)
    f = s[a:b].replace('buildGenetics', 'buildCollege').replace("runBrowser('genetics/assets/gen-curriculum.js').GenCurriculum", "runBrowser(`${c.dir}/assets/${COLLEGE[c.key][0]}-curriculum.js`)[`${COLLEGE[c.key][1]}Curriculum`]")
    f = f.replace("freeChapters('genetics')", "c.paid ? freeChapters(c.key) : COLLEGE[c.key][2]").replace("'docs/genetics-dependency-map.json'", "`docs/${c.key}-dependency-map.json`").replace("'genetics/assets/frq/index.json'", "`${c.dir}/assets/frq/index.json`").replace("'genetics_progress_v1'", "`${c.storagePrefix}progress_v1`")
    edits['scripts/build-paths.mjs'] = s[:a] + "// File prefix, browser global, free chapters while the course is unpaid (then premium.js says).\nconst COLLEGE = {\n  genetics: ['gen', 'Gen'],\n};\n" + f + s[b:]
free = re.search(r"FREE_CHAPTERS = (\[.*?\]);", open(f'scripts/lib/{key}-build.mjs').read()).group(1)
sub('scripts/build-paths.mjs', "  genetics: ['gen', 'Gen'],\n", f"  genetics: ['gen', 'Gen'],\n  {key}: ['{px}', '{G}', {free}],\n")
sub('scripts/build-og-images.mjs', "\n];\n// ONLY=", f"\n  {{\n    out: '{key}/assets/og-image.png',\n    badge: 'Free notes',\n    brand: 'LevlPrep',\n    title: {q('College ' + N.lower() + ', ' + c['h1b'].rstrip('.'))},\n    sub: {q(c['lede'])},\n  }},\n];\n// ONLY=")
line_after('scripts/build-og-tags.mjs', r"if \(file\.startsWith\('genetics/'\)\)")
for p in ['scripts/build-og-tags.mjs', 'scripts/build-sitemap.mjs', 'scripts/check-console.mjs']:
    sub(p, "!full.endsWith(join('genetics', 'data'))", f"!full.endsWith(join('genetics', 'data')) && !full.endsWith(join('{key}', 'data'))")
s = load('scripts/check-site.mjs'); edits['scripts/check-site.mjs'] = s.replace("'genetics/data'", f"'genetics/data', '{key}/data'").replace("'human-geography', 'genetics'", f"'human-geography', 'genetics', '{key}'").replace("rel.startsWith('genetics/')", f"rel.startsWith('genetics/') || rel.startsWith('{key}/')")
s = load('scripts/build-sitemap.mjs'); edits['scripts/build-sitemap.mjs'] = re.sub(r'\|genetics(?=[\\)|])', f'|genetics|{key}', s)
sub('scripts/check-overlap.mjs', "'genetics'", f"'genetics', '{key}'")
line_after('scripts/check-weight.mjs', r"^  \['genetics', GEN_SHELL\]")
for f in ['index', 'practice', 'exams', 'frq', 'glossary', 'tools']: line_after('scripts/check-weight.mjs', rf"^  \['genetics/{f}\.html'")
hold = json.load(open('scripts/sitemap-hold.json'))
homes = json.loads(load('scripts/lib/course-homes.json'), object_pairs_hook=collections.OrderedDict)
m = json.load(open(f'docs/{key}-dependency-map.json')); n = len(m['chapters'])
h = json.loads(json.dumps(homes['genetics']), object_pairs_hook=collections.OrderedDict)
h.update(name=N, short=c['short'], tabname=c['short'], pill=f'{N} · free to start', h1a=f'{N},', h1b=c['h1b'], hand=c['hand'], lede=c['lede'], btn3='', ink=c['ink'], tint=c['tint'], bbg=c['bg'], bac=c['ac'], t2=N, coverhand=c['hand'], tools=[], tools_lede='', hidden=True)
h['strip'][0] = ['Chapters', str(n), 'in teaching order']; h['start'][1] = c['first']; h['level'][0] = c['ranks'][0]
h['steps'][1][1] = c['drill']; h['map_h'][0] = f'{n} chapters,'
h['covers'] = [f'{n} chapters in an order where nothing is used before it is taught: {c["covers"]}', 'Each topic has an interactive lesson, a free notes page and practice problems where every option explains why.']
if 'units' in h:
    row = h['units'][0]; h['units'] = []
    for ch in m['chapters']:
        k = sum(t['chapter'] == ch['id'] for t in m['topics']); r = list(row); r[0] = f"{ch['n']:02d}" if str(row[0]).startswith('0') else row[0]; r[1] = ch['title']; r[2] = f'{k} topics'; h['units'].append(r)
homes[key] = h
raw = load('scripts/lib/course-homes.json')
new = json.dumps(homes, ensure_ascii=False, indent=1) + ('\n' if raw.endswith('\n') else '')
edits['scripts/lib/course-homes.json'] = new
for p, s in edits.items(): open(p, 'w', encoding='utf8').write(s)
print(f'{N}: {len(edits)} files edited.', 'left over from Genetics in the home copy:', re.findall(r'[^"]*(?:cross|pedigree|enetic|Mendel)[^"]*', json.dumps(h, ensure_ascii=False))[:12])
