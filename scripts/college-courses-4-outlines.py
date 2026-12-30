"""The topic lists of the third set of college courses (docs/college-courses-4.md). One line a topic: id | title.
Writes docs/<key>-dependency-map.json. It refuses to run over a map that already holds concepts."""
import json, os, re, sys

ROOT = sys.argv[1]
C = {}

C['collegecalculus'] = dict(name='Calculus', practices=['Explain a concept', 'Compute a limit, derivative or integral', 'Read and draw a graph', 'Set up a model', 'Justify with a theorem', 'Interpret a result with units'], text='''
@ part1 Part 1: limits, derivatives and the integral
# functions-review | Functions you need
function-basics | Functions, domain and range
function-families | Linear, polynomial, rational and power functions
transform-combine | Transforming and combining functions
trig-review | Trigonometric functions
inverse-functions | Inverse functions
exponentials-logs | Exponential and logarithmic functions
inverse-trig-functions | Inverse trigonometric functions
# limits | Limits
tangent-velocity-problems | The tangent and velocity problems
limit-idea | What a limit is
one-sided-limits | One-sided limits
limit-laws | Limit laws
algebraic-limits | Finding limits with algebra
squeeze-trig-limits | The squeeze theorem and trig limits
infinite-limits | Infinite limits and vertical asymptotes
limits-at-infinity | Limits at infinity and horizontal asymptotes
epsilon-delta | The precise definition of a limit
# continuity | Continuity
continuity-point | Continuity at a point
types-discontinuity | Types of discontinuity
intermediate-value-theorem | The intermediate value theorem
# derivative-idea | The derivative
derivative-at-point | The derivative at a point
derivative-function | The derivative as a function
differentiability | Where a derivative fails to exist
rates-of-change | Rates of change in science and economics
# derivative-rules | Derivative rules
power-sum-rules | Power, constant and sum rules
exponential-derivative | The derivative of e to the x
product-rule | The product rule
quotient-rule | The quotient rule
trig-derivatives | Derivatives of trig functions
chain-rule | The chain rule
higher-derivatives | Higher derivatives and motion
# more-derivatives | Implicit, inverse and logarithmic derivatives
implicit-differentiation | Implicit differentiation
log-derivatives | Derivatives of logarithms and other bases
logarithmic-differentiation | Logarithmic differentiation
inverse-function-derivatives | Derivatives of inverse functions
inverse-trig-derivatives | Derivatives of inverse trig functions
hyperbolic-functions | Hyperbolic functions
# derivative-applications | Rates and approximation
related-rates | Related rates
linear-approximation | Linear approximation
differentials-error | Differentials and error
growth-decay | Exponential growth and decay
# graph-behavior | What derivatives say about a graph
extreme-values | Extreme values and critical numbers
mean-value-theorem | Rolle's theorem and the mean value theorem
first-derivative-test | Increasing, decreasing and the first derivative test
concavity-second-test | Concavity and the second derivative test
curve-sketching | Curve sketching
lhospital-rule | L'Hôpital's rule
other-indeterminate-forms | Other indeterminate forms
# optimization-newton | Optimization and Newton's method
optimization-geometry | Optimization problems
optimization-business-science | Optimization in business and science
newtons-method | Newton's method
antiderivatives | Antiderivatives
initial-value-motion | Initial value problems and motion
# definite-integral | The definite integral
sigma-notation | Sigma notation
area-riemann-sums | Area and Riemann sums
definite-integral-definition | The definite integral
integral-properties | Properties of the integral
ftc-part-one | The fundamental theorem, part 1
ftc-part-two | The fundamental theorem, part 2
net-change | Net change, displacement and distance
u-substitution | Substitution
substitution-definite | Substitution in definite integrals
average-value | The average value of a function
@ part2 Part 2: using the integral, series and curves
# area-volume | Area and volume
area-between-curves | Area between curves
volume-slicing | Volumes by slicing
disk-washer | Disks and washers
cylindrical-shells | Cylindrical shells
choosing-volume-method | Choosing a volume method
# physical-applications | Length, work and mass
arc-length | Arc length
surface-area-revolution | Surface area of revolution
work-springs-ropes | Work: springs and ropes
work-pumping | Work: pumping a liquid
hydrostatic-force | Hydrostatic force
center-of-mass | Moments and center of mass
probability-density | Probability density functions
# integration-techniques | Techniques of integration
integration-by-parts | Integration by parts
repeated-parts | Repeated parts and reduction formulas
trig-integrals | Trigonometric integrals
trig-substitution | Trigonometric substitution
partial-fractions-linear | Partial fractions with linear factors
partial-fractions-quadratic | Partial fractions with quadratic factors
integration-strategy | Choosing an integration method
tables-software | Integral tables and software
# numerical-improper | Numerical and improper integrals
trapezoid-midpoint | The midpoint and trapezoidal rules
simpsons-rule | Simpson's rule
integration-error | Error in numerical integration
improper-infinite-interval | Improper integrals on infinite intervals
improper-discontinuity | Improper integrals with discontinuities
improper-comparison | Comparing improper integrals
# differential-equations | First differential equations
differential-equation-solutions | What a differential equation is
slope-fields | Slope fields
eulers-method | Euler's method
separable-equations | Separable equations
mixing-cooling | Mixing and cooling problems
logistic-growth | Logistic growth
linear-first-order | Linear first-order equations
# sequences-series | Sequences and series
sequences | Sequences
monotone-bounded | Monotone and bounded sequences
series-partial-sums | Series and partial sums
geometric-series | Geometric series
telescoping-harmonic | Telescoping and harmonic series
divergence-test | The test for divergence
# convergence-tests | Convergence tests
integral-test-p-series | The integral test and p-series
comparison-tests | The comparison tests
alternating-series | Alternating series and their error
absolute-conditional | Absolute and conditional convergence
ratio-test | The ratio test
root-test | The root test
choosing-convergence-test | Choosing a convergence test
# power-taylor-series | Power and Taylor series
power-series | Power series
radius-interval | Radius and interval of convergence
functions-as-power-series | Writing functions as power series
differentiate-integrate-series | Differentiating and integrating series
taylor-polynomials | Taylor polynomials
taylor-remainder | The Taylor remainder
taylor-maclaurin-series | Taylor and Maclaurin series
binomial-series | The binomial series
using-taylor-series | Using Taylor series
# parametric-polar | Parametric and polar curves
parametric-curves | Parametric curves
parametric-calculus | Slopes and areas of parametric curves
parametric-length | Length and speed of parametric curves
polar-coordinates | Polar coordinates
polar-graphs | Graphing polar curves
polar-tangents | Tangents to polar curves
polar-area | Area in polar coordinates
polar-length | Length of polar curves
# conics-vectors | Conic sections and plane vectors
parabolas | Parabolas
ellipses-hyperbolas | Ellipses and hyperbolas
polar-conics | Conics in polar coordinates
plane-vectors | Vectors in the plane
vector-functions-plane | Vector functions and plane motion
''')

C['intropsychology'] = dict(name='Introductory Psychology', practices=['Explain a concept', 'Apply a concept to a situation', 'Evaluate a study', 'Interpret data', 'Compare theories', 'Tell a claim from the evidence'], text='''
# psychology-science | Psychology as a science
what-psychology-is | What psychology is
psychology-history | The history of psychology
modern-perspectives | Modern perspectives
psychology-fields | Fields and careers in psychology
thinking-critically | Thinking critically about claims
# research-methods | Research methods
scientific-method-psych | Theories, hypotheses and operational definitions
descriptive-research | Case studies, surveys and observation
sampling-people | Samples and populations
correlational-research | Correlation
experimental-design | Experiments
confounds-bias | Confounds, placebos and bias
describing-data-psych | Describing data
statistical-inference-psych | Significance and effect size
replication-open-science | Reliability, validity and replication
research-ethics | Research ethics
# brain-behavior | Brain and behavior
neurons-glia | Neurons and glia
neural-signals | How neurons signal
neurotransmitters-psych | Neurotransmitters
nervous-system-divisions | Divisions of the nervous system
endocrine-behavior | Hormones and behavior
brainstem-limbic | Brainstem and limbic system
cerebral-cortex | The cerebral cortex
split-brain | The two hemispheres
brain-plasticity | Brain plasticity
studying-brain | How the brain is studied
genes-behavior | Genes, environment and behavior
evolutionary-psychology | Evolution and behavior
# sensation-perception | Sensation and perception
sensing-thresholds | Thresholds and sensory adaptation
seeing-light | How the eye sees
color-form-vision | Color and form
hearing | Hearing
chemical-senses | Taste and smell
touch-pain-balance | Touch, pain and body position
attention-perception | Attention and perception
perceptual-organization | Gestalt principles
depth-motion-constancy | Depth, motion and constancy
perceptual-set-illusions | Expectations and illusions
# consciousness | Consciousness
awareness | Awareness and its levels
circadian-rhythms | Circadian rhythms
sleep-stages | Sleep stages
why-sleep | Why we sleep
sleep-disorders | Sleep disorders
dreams | Dreams
drugs-behavior | Psychoactive drugs
substance-use-disorder | Tolerance and substance use disorder
hypnosis-meditation | Hypnosis and meditation
# learning | Learning
classical-conditioning | Classical conditioning
classical-processes | Extinction, generalization and discrimination
operant-conditioning | Operant conditioning
reinforcement-punishment | Reinforcement and punishment
reinforcement-schedules | Schedules of reinforcement
biology-cognition-learning | Biology and cognition in learning
observational-learning | Observational learning
# memory | Memory
memory-models | Models of memory
encoding | Encoding
short-term-working | Short-term and working memory
long-term-memory | Types of long-term memory
retrieval | Retrieval
forgetting | Forgetting
memory-errors | False memories and eyewitnesses
memory-brain | Memory in the brain
study-strategies | Study strategies that work
# thinking-language | Thinking, language and intelligence
concepts-categories | Concepts and categories
problem-solving | Problem solving
judgment-heuristics | Heuristics and decisions
language-structure | The structure of language
language-learning | Learning language
language-thought | Language and thought
intelligence-theories | Theories of intelligence
intelligence-tests | Intelligence tests
intelligence-differences | Genes, environment and test scores
creativity | Creativity
# development | Development across life
developmental-questions | Studying development
prenatal-newborn | Prenatal development and the newborn
piaget-vygotsky | Piaget and Vygotsky
attachment-parenting | Attachment and parenting
moral-social-development | Moral and psychosocial development
adolescence-psych | Adolescence
adulthood-aging | Adulthood and aging
gender-development-psych | Gender and sexuality
# motivation-emotion | Motivation and emotion
motivation-theories | Theories of motivation
hunger-eating | Hunger and eating
sexual-motivation | Sexual motivation
belonging-achievement | Belonging and achievement
emotion-theories | Theories of emotion
emotion-expression | Expressing and reading emotion
emotion-regulation | Regulating emotion
# stress-health | Stress and health
stress-response | The stress response
stress-illness | Stress and illness
coping-support | Coping and social support
positive-psychology | Well-being
work-psychology | Psychology at work
# personality | Personality
psychodynamic-personality | Freud and psychodynamic theories
humanistic-personality | Humanistic theories
trait-theories | Trait theories and the Big Five
social-cognitive-personality | Social cognitive theories
personality-assessment | Measuring personality
culture-self | Culture and the self
# social-psychology | Social psychology
attribution | Explaining behavior
attitudes-dissonance | Attitudes and cognitive dissonance
persuasion | Persuasion
conformity | Conformity
obedience | Obedience
group-behavior | Behavior in groups
prejudice-discrimination | Prejudice and discrimination
aggression | Aggression
attraction-love | Attraction and close relationships
helping | Helping others
# psychological-disorders | Psychological disorders
defining-disorders | Defining and classifying disorders
causes-disorders | Causes of disorders
anxiety-disorders | Anxiety disorders
ocd-trauma-disorders | OCD and trauma-related disorders
depressive-bipolar | Depressive and bipolar disorders
schizophrenia | Schizophrenia
dissociative-somatic | Dissociative and somatic symptom disorders
personality-disorders | Personality disorders
neurodevelopmental-disorders | Neurodevelopmental disorders
eating-disorders | Eating disorders
suicide-prevention | Suicide risk and getting help
# treatment | Treatment
therapy-access | Getting treatment
insight-humanistic-therapy | Psychodynamic and humanistic therapy
behavior-therapy | Behavior therapy
cognitive-therapy | Cognitive and cognitive behavioral therapy
group-family-therapy | Group, couple and family therapy
drug-treatment | Medication
brain-stimulation | Brain stimulation treatments
therapy-effectiveness | Does therapy work?
''')

C['sociology'] = dict(name='Sociology', practices=['Explain a concept', 'Apply a sociological perspective', 'Evaluate a study', 'Interpret data', 'Compare theories', 'Connect a personal case to social structure'], text='''
# sociological-perspective | The sociological perspective
what-sociology-is | What sociology is
sociological-imagination | The sociological imagination
sociology-origins | The origins of sociology
american-sociology | Du Bois, Addams and early American sociology
sociology-social-sciences | Sociology and other social sciences
# theories | Sociological theories
levels-analysis | Macro, meso and micro levels
functionalism | Structural functionalism
conflict-theory | Conflict theory
symbolic-interactionism | Symbolic interactionism
feminist-theory | Feminist theory and intersectionality
more-theories | Rational choice, critical and postmodern theory
comparing-theories | Using several theories at once
# sociology-research | Sociological research
research-process-soc | The research process
variables-causation-soc | Variables, correlation and cause
surveys-sampling-soc | Surveys and sampling
interviews-fieldwork | Interviews and fieldwork
experiments-soc | Experiments
existing-data | Existing data and content analysis
reading-tables-soc | Reading tables and graphs
ethics-objectivity | Ethics and objectivity
# culture | Culture
culture-elements | Material and nonmaterial culture
values-norms | Values, norms and sanctions
symbols-language | Symbols and language
ethnocentrism-relativism | Ethnocentrism and cultural relativism
subcultures-countercultures | Subcultures and countercultures
high-popular-culture | High and popular culture
cultural-change | Cultural change and diffusion
theories-culture | Theories of culture
# society-structure | Society and social structure
types-societies | Types of societies
marx-durkheim-weber-society | Marx, Durkheim and Weber on society
status-role | Status and role
social-institutions | Social institutions
social-construction | The social construction of reality
dramaturgy | Dramaturgy and everyday interaction
# socialization | Socialization
nature-nurture-soc | Nature, nurture and isolation
theories-self | Cooley, Mead and the self
agents-family-school | Family and school
agents-peers-media | Peers, media and work
socialization-life-course | Socialization across life
resocialization | Resocialization and total institutions
# groups-organizations | Groups and organizations
primary-secondary-groups | Primary, secondary and reference groups
group-size-leadership | Group size and leadership
group-conformity-soc | Group conformity
social-networks | Social networks and social capital
bureaucracy | Bureaucracy
modern-organizations | Rationalization and modern organizations
# deviance-crime | Deviance, crime and social control
deviance-control | Deviance and social control
functionalist-deviance | Strain and functionalist theories
conflict-deviance | Conflict theories of deviance
interactionist-deviance | Learning and labeling theories
control-theory | Social control theory
crime-types | Types of crime
crime-statistics | Measuring crime
criminal-justice | Policing, courts and prisons
stigma | Stigma and medicalization
# social-class | Social class and stratification
stratification-systems | Systems of stratification
measuring-class | Measuring class
class-united-states | Class in the United States
income-wealth | Income and wealth inequality
poverty | Poverty
social-mobility | Social mobility
cultural-capital | Cultural and social capital
theories-stratification | Theories of stratification
# global-inequality | Global inequality
global-classifications | Classifying countries
global-poverty | Global poverty
modernization-dependency | Modernization and dependency theory
world-systems | World-systems theory
globalization | Globalization
global-migration | Migration
# race-ethnicity | Race and ethnicity
race-ethnicity-concepts | Race, ethnicity and minority groups
racial-formation | How race is socially constructed
prejudice-discrimination-soc | Prejudice and discrimination
institutional-racism | Institutional racism
theories-race | Theories of race and ethnicity
intergroup-relations | Patterns of intergroup relations
groups-united-states | Racial and ethnic groups in the United States
segregation | Residential segregation
# gender-sexuality | Gender and sexuality
sex-gender | Sex, gender and gender identity
gender-socialization | Gender socialization
gender-inequality | Gender inequality at work and home
gender-violence | Gender and violence
sexuality-society | Sexuality in society
theories-gender | Theories of gender
# aging-disability | Aging and disability
aging-population | An aging population
experience-aging | Ageism and the experience of aging
theories-aging | Theories of aging
disability-society | Disability and society
# family | Family
family-forms | Family forms across societies
marriage-partnership | Marriage and partnership
changing-families | How families are changing
divorce-remarriage | Divorce and remarriage
parenting-class | Parenting and class
family-problems | Violence and stress in families
theories-family | Theories of the family
# education | Education
education-functions | What schools do
education-inequality | Inequality in education
tracking-expectations | Tracking and teacher expectations
hidden-curriculum | The hidden curriculum
higher-education | Higher education and credentials
education-debates | Current debates in education
# religion | Religion
religion-sociology | Religion as a social institution
classical-religion | Durkheim, Marx and Weber on religion
religious-organizations | Types of religious organizations
world-religions-soc | World religions in society
secularization | Secularization and religious change
# economy-work | Economy and work
economic-systems | Economic systems
work-history | From farms to services
labor-market | The labor market and job quality
automation-gig | Automation, outsourcing and gig work
corporations | Corporations and economic power
# politics-power | Politics and power
power-authority | Power and authority
government-types | Types of government
voting-participation | Voting and political participation
who-rules | Pluralist and power elite models
war-terrorism | War, terrorism and the state
# health-medicine | Health and medicine
social-construction-health | The social construction of health
sick-role | The sick role and medicalization
social-epidemiology | Social epidemiology
health-disparities | Health disparities
health-care-systems | Health care systems
global-health-soc | Global health
mental-health-society | Mental health and society
# media-technology | Media and technology
technology-society | Technology and society
media-influence | How media shape what we see
digital-divide | The digital divide
social-media-soc | Social media, privacy and surveillance
theories-media | Theories of media
# population-environment | Population, cities and environment
demography | Births, deaths and migration
demographic-transition-soc | The demographic transition
population-theories | Theories of population growth
urbanization | Urbanization
urban-theories | Theories of city life
suburbs-gentrification | Suburbs and gentrification
environmental-sociology | Environmental sociology
environmental-justice | Environmental justice
# social-change | Collective behavior and social change
collective-behavior | Collective behavior
social-movements | Types and stages of social movements
movement-theories | Theories of social movements
causes-social-change | Causes of social change
modernity | Modernization and its critics
''')

C['developmentalpsychology'] = dict(name='Developmental Psychology', practices=['Explain a concept', 'Apply a theory to a case', 'Evaluate a study', 'Interpret data', 'Compare ages or stages', 'Tell typical variation from a warning sign'], text='''
# studying-development | Studying development
lifespan-perspective | The lifespan perspective
periods-domains | Periods and domains of development
development-issues | Nature, nurture, stages and stability
contexts-culture | Context, culture and cohort
development-designs | Cross-sectional, longitudinal and sequential designs
development-methods | Ways to gather data on development
development-ethics | Ethics of research with children
# development-theories | Theories of development
freud-erikson | Freud and Erikson
learning-theories-dev | Behaviorism and social learning
piaget-overview | Piaget's theory
vygotsky | Vygotsky's sociocultural theory
information-processing | Information processing
bronfenbrenner | Bronfenbrenner's ecological systems
ethology-evolution-dev | Ethology and evolution
# genes-environment | Genes and environment
genes-chromosomes-dev | Genes and chromosomes
inheritance-patterns-dev | Patterns of inheritance
genetic-chromosomal-conditions | Genetic and chromosomal conditions
genetic-counseling | Genetic counseling and prenatal testing
twin-adoption-studies | Twin and adoption studies
gene-environment-interplay | How genes and environments interact
epigenetics-dev | Epigenetics
# prenatal | Prenatal development
conception-infertility | Conception and infertility
germinal-embryonic | The germinal and embryonic periods
fetal-period | The fetal period
teratogens | Teratogens
maternal-factors | Maternal health, age and stress
prenatal-care | Prenatal care
# birth-newborn | Birth and the newborn
childbirth | Stages of childbirth
birth-approaches | Settings and approaches to birth
birth-complications | Preterm birth and complications
newborn-assessment | Assessing the newborn
newborn-reflexes | Reflexes and newborn states
newborn-senses | What newborns sense
postpartum | The postpartum period
# infancy-physical | Infancy: body and brain
infant-growth | Growth in infancy
infant-brain | The infant brain
infant-motor | Motor skills in infancy
infant-perception | Perception in infancy
infant-nutrition-dev | Feeding and nutrition in infancy
infant-sleep | Infant sleep and safe sleep
infant-health | Vaccines and infant health
# infancy-cognitive | Infancy: thinking and language
sensorimotor-stage | The sensorimotor stage
object-permanence | Object permanence and core knowledge
infant-learning-memory | Learning and memory in infancy
language-milestones | First sounds to first sentences
language-theories | Theories of language development
language-environment | Talking with infants
# infancy-social | Infancy: emotions and relationships
infant-emotions | Emotions in infancy
temperament | Temperament
attachment-theory | Attachment theory
attachment-patterns | Patterns of attachment
attachment-influences | Caregivers, child care and attachment
self-awareness | The beginning of the self
# early-childhood-physical | Early childhood: body and brain
preschool-growth | Growth and brain in early childhood
preschool-motor | Motor skills and drawing
preschool-health | Sleep, food and safety in early childhood
child-maltreatment | Child maltreatment and protection
# early-childhood-cognitive | Early childhood: thinking and language
preoperational-stage | The preoperational stage
theory-of-mind | Theory of mind
executive-function | Attention, memory and executive function
preschool-language | Language in early childhood
early-education | Preschool and early education
autism-spectrum | Autism spectrum disorder
# early-childhood-social | Early childhood: social life
initiative-self-concept | Initiative and self-concept
emotion-regulation-child | Regulating emotions
gender-development | Gender development
play | Play
parenting-styles | Parenting styles
discipline | Discipline
siblings-peers | Siblings and first friends
early-aggression-media | Aggression and media
# middle-childhood-physical-cognitive | Middle childhood: body and thinking
school-age-growth | Growth and health in middle childhood
concrete-operational | The concrete operational stage
school-age-memory | Memory and attention in middle childhood
intelligence-children | Intelligence and its measurement
reading-math | Reading, writing and math
bilingualism | Bilingualism
learning-differences | Learning disorders and ADHD
schools-achievement | Schools and achievement
# middle-childhood-social | Middle childhood: social life
industry-self-esteem | Industry and self-esteem
moral-development | Moral development
peer-status-friendship | Friendship and peer status
bullying | Bullying
family-structures | Families, divorce and stepfamilies
resilience | Stress and resilience
# adolescence-physical-cognitive | Adolescence: body and thinking
puberty | Puberty
puberty-timing | Timing of puberty
teen-brain | The adolescent brain
teen-health | Sleep, health and risk
teen-eating-disorders | Eating disorders in adolescence
teen-substance-use | Substance use
formal-operational | The formal operational stage
adolescent-egocentrism | Egocentrism and decisions
teen-school | School, work and motivation
# adolescence-social | Adolescence: identity and relationships
identity | Identity development
ethnic-gender-identity | Ethnic, gender and sexual identity
parent-teen | Parents and autonomy
teen-peers | Peers, cliques and crowds
teen-romance-sexuality | Romance and sexual health
teen-depression-suicide | Depression and suicide prevention
delinquency | Delinquency
# early-adulthood | Early adulthood
emerging-adulthood | Emerging adulthood
young-adult-health | Health and fitness in early adulthood
postformal-thought | Postformal thinking
college-work | College and career
intimacy-love | Intimacy and love
partnerships-marriage | Singlehood, cohabitation and marriage
becoming-parents | Becoming a parent
# middle-adulthood | Middle adulthood
midlife-body | Physical changes at midlife
menopause-midlife-sexuality | Menopause and midlife sexuality
midlife-health | Stress and chronic illness
midlife-intelligence | Fluid and crystallized intelligence
expertise-work | Expertise and work
generativity | Generativity and the midlife crisis idea
personality-stability | Personality change and stability
midlife-family | Launching children, divorce and caregiving
# late-adulthood-physical-cognitive | Late adulthood: body and thinking
life-expectancy | Life expectancy and aging populations
theories-biological-aging | Theories of biological aging
late-body-senses | Changes in body and senses
late-health | Health, falls and nutrition
late-memory | Memory and thinking in late adulthood
dementia | Dementia and Alzheimer's disease
wisdom | Wisdom and staying sharp
# late-adulthood-social | Late adulthood: social life
integrity-life-review | Integrity and life review
successful-aging | Theories of social aging
late-relationships | Marriage, widowhood and friends
grandparenting | Grandparents and adult children
retirement | Work and retirement
living-arrangements | Living arrangements and care
elder-abuse-ageism | Ageism and elder abuse
# death-dying | Death, dying and grief
defining-death | Defining death
death-understanding | Understanding death at each age
dying-process | Facing death
hospice-palliative | Palliative and hospice care
end-life-decisions | Advance directives and end-of-life decisions
grief-bereavement | Grief and bereavement
grief-culture | Mourning across cultures
''')

C['nutrition'] = dict(name='Nutrition', practices=['Explain a concept', 'Calculate', 'Read a label or a table', 'Evaluate a claim or a study', 'Predict the effect of a change', 'Apply the science to an invented case'], text='''
# nutrition-science | The science of nutrition
what-nutrition-is | What nutrition is
six-nutrients | The six classes of nutrients
calories-food | Calories and energy in food
why-we-eat | Why we choose the foods we do
nutrition-research | How nutrition is studied
evaluating-claims | Judging nutrition claims
nutrition-status | Assessing nutritional status
# diet-planning | Standards, guidelines and labels
dietary-reference-intakes | Dietary reference intakes
amdr | Acceptable macronutrient ranges
dietary-guidelines | Dietary guidelines
food-group-plans | Food groups and portions
nutrient-density | Nutrient and energy density
nutrition-facts-label | Reading a Nutrition Facts label
label-claims | Health and nutrient claims
world-eating-patterns | Eating patterns around the world
# digestion-absorption | Digestion and absorption
digestive-tract | The digestive tract
mechanical-chemical-digestion | Mechanical and chemical digestion
digestive-enzymes | Enzymes and accessory organs
absorption | Absorption in the small intestine
nutrient-transport | Transport in blood and lymph
digestive-control | Hormones and nerves of digestion
gut-microbiome | The gut microbiome
digestive-disorders | Common digestive disorders
# carbohydrates | Carbohydrates
sugars | Simple carbohydrates
starch-glycogen | Starch and glycogen
fiber | Fiber
carbohydrate-digestion | Digesting carbohydrates
lactose-intolerance | Lactose intolerance
blood-glucose | Regulating blood glucose
glycemic-response | Glycemic index and load
carbohydrate-functions | What carbohydrates do
carbohydrate-intake | Whole grains and added sugars
sweeteners | Sugar substitutes
diabetes-nutrition | Diabetes
# lipids | Lipids
fatty-acids | Fatty acids
triglycerides | Triglycerides
phospholipids-sterols | Phospholipids and sterols
essential-fatty-acids | Essential fatty acids
trans-fats | Hydrogenation and trans fats
lipid-digestion | Digesting and absorbing fat
lipoproteins | Lipoproteins
lipid-functions | What fats do
fat-intake | Fat in foods and recommendations
heart-disease-nutrition | Heart disease and diet
# protein | Protein
amino-acids-nutrition | Amino acids
protein-structure-nutrition | Protein structure and denaturing
protein-digestion | Digesting protein
protein-synthesis-turnover | Protein synthesis and turnover
protein-functions | What proteins do
nitrogen-balance | Nitrogen balance
protein-quality | Protein quality and complementary proteins
protein-needs | Protein recommendations
vegetarian-diets | Vegetarian and vegan patterns
protein-energy-malnutrition | Protein-energy malnutrition
food-allergies | Food allergies
# metabolism | Metabolism of nutrients
metabolism-overview | Anabolism, catabolism and ATP
glucose-metabolism | Getting energy from glucose
fat-metabolism | Getting energy from fat
protein-metabolism | Using amino acids for energy
fed-fasted | The fed and fasted states
alcohol-metabolism | Alcohol
alcohol-health | Alcohol and health
# energy-weight | Energy balance and body weight
energy-balance | Energy in and energy out
energy-expenditure | Components of energy expenditure
estimating-energy | Estimating energy needs
hunger-regulation | Hunger, satiety and hormones
body-composition | Body composition
bmi-measures | BMI, waist measures and their limits
weight-influences | Genes, environment and body weight
obesity-health | Obesity and health
weight-management | Evidence on weight management
underweight | Underweight and health
eating-disorders-nutrition | Eating disorders
# water-electrolytes | Water and electrolytes
water-body | Water in the body
fluid-balance | Fluid balance
dehydration-overhydration | Dehydration and overhydration
sodium-chloride | Sodium and chloride
potassium | Potassium
blood-pressure-diet | Blood pressure and diet
beverages | Beverages and caffeine
# vitamins-overview | Vitamins for energy and blood
vitamins-introduction | Water-soluble and fat-soluble vitamins
thiamin-riboflavin-niacin | Thiamin, riboflavin and niacin
b6-pantothenic-biotin | Vitamin B6, pantothenic acid and biotin
folate | Folate
vitamin-b12 | Vitamin B12
choline | Choline
vitamin-k | Vitamin K
# antioxidants-vision | Antioxidants and vitamin A
oxidation-antioxidants | Free radicals and antioxidants
vitamin-c | Vitamin C
vitamin-e | Vitamin E
selenium | Selenium
vitamin-a | Vitamin A
phytochemicals | Phytochemicals
cancer-diet | Cancer and diet
# bone-nutrients | Nutrients for bone
bone-remodeling | Bone and bone remodeling
calcium | Calcium
vitamin-d | Vitamin D
phosphorus | Phosphorus
magnesium | Magnesium
fluoride | Fluoride
osteoporosis | Osteoporosis
# trace-minerals | Trace minerals
mineral-bioavailability | Trace minerals and bioavailability
iron | Iron
iron-deficiency-overload | Iron deficiency and overload
zinc | Zinc
copper-manganese | Copper and manganese
iodine | Iodine
chromium-molybdenum | Chromium and molybdenum
supplements | Dietary supplements
# sports-nutrition | Nutrition and physical activity
fitness-benefits | Fitness and health
exercise-fuels | Fuel during exercise
carbohydrate-exercise | Carbohydrate and glycogen in exercise
protein-exercise | Protein and muscle
fluids-exercise | Fluids and electrolytes in exercise
low-energy-availability | Low energy availability
ergogenic-aids | Sports supplements
# pregnancy-infancy-nutrition | Pregnancy, breastfeeding and infancy
nutrition-before-pregnancy | Nutrition before pregnancy
pregnancy-needs | Nutrient needs in pregnancy
pregnancy-concerns | Nutrition concerns in pregnancy
lactation | Breastfeeding and human milk
infant-formula | Infant formula
infant-needs | Nutrient needs in infancy
complementary-foods | Starting solid foods
# childhood-aging-nutrition | Childhood to older age
toddler-nutrition | Toddlers and preschoolers
school-age-nutrition | School-age children
adolescent-nutrition | Adolescents
adult-nutrition | Adults
older-adult-nutrition | Older adults
food-drug-interactions | Food and drug interactions
# food-safety | Food safety and technology
foodborne-illness | Foodborne illness
food-handling | Handling food safely
food-preservation | Preservation and processing
food-additives | Food additives
pesticides-contaminants | Pesticides and contaminants
organic-foods | Organic foods
food-biotechnology | Genetically engineered foods
food-regulation | Who regulates food
# food-systems | Food security and food systems
food-insecurity | Food insecurity
global-malnutrition | Malnutrition around the world
micronutrient-deficiencies-world | Micronutrient deficiencies and fortification
food-assistance | Food programs
sustainable-food | Food production and the environment
food-waste | Food waste
''')

for key, c in C.items():
    parts, chapters, topics = [], [], []
    for line in filter(None, (l.strip() for l in c['text'].splitlines())):
        if line[0] == '@':
            pid, title = line[2:].split(' ', 1); parts.append(dict(id=pid, title=title)); continue
        if not parts: parts.append(dict(id='course', title='Chapters'))
        if line[0] == '#':
            cid, title = line[2:].split(' | ')
            chapters.append(dict(id=cid, n=len(chapters) + 1, part=parts[-1]['id'], title=title, tools=dict(simulators=[], frqThemes=[], stimulusThemes=[]))); k = 0; continue
        k += 1; tid, title = line.split(' | ')
        topics.append(dict(id=tid, ced=f"{chapters[-1]['n']}.{k}", title=title, chapter=chapters[-1]['id'], kind='concept', practices=[1, 2], searchPhrase=re.sub(r'[?,:]', '', title).lower() + ' explained'))
    ids = [t['id'] for t in topics]; dup = {i for i in ids if ids.count(i) > 1}
    assert not dup, (key, dup); assert all(re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', i) for i in ids + [x['id'] for x in chapters]), key
    clash = set(ids) & {x['id'] for x in chapters}
    path = f'{ROOT}/docs/{key}-dependency-map.json'
    if os.path.exists(path): assert not json.load(open(path))['concepts'], f'{path} has concepts'
    m = dict(about=f"{c['name']} concept dependency map (docs/college-courses-4.md): {len(chapters)} chapters, {len(topics)} topics in course order, and every concept with the topic that teaches it. `ced` is our own topic number. A chapter's author adds its concepts and sets each topic's practices.",
             version=1, practices=[dict(id=i + 1, name=n) for i, n in enumerate(c['practices'])], parts=parts, chapters=chapters, topics=topics, everydayWords={}, concepts=[], circularDependencies=[])
    json.dump(m, open(path, 'w'), ensure_ascii=False, indent=1); open(path, 'a').write('\n')
    print(key, len(chapters), 'chapters', len(topics), 'topics', 'same id as a chapter:', sorted(clash))
