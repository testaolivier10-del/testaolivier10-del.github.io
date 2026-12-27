import sys; sys.path.insert(0,'scripts')
from college_author import *
import math
concepts('microbiology','generation-time',[('binary-fission','binary fission',[],[]),('exponential-growth','exponential growth',['exponentially'],['binary-fission']),('generation-time','generation time',['generation times','doubling time'],['binary-fission'])])
T=Topic('microbiology','mbi','microbial-growth','generation-time')
T.glossary(binary_fission='The way most bacteria reproduce: one cell copies its DNA, grows and splits into two.',exponential_growth='Growth in which the number multiplies by the same factor in each equal stretch of time, such as doubling every 20 minutes.',generation_time='The time it takes for a population of cells to double. It depends on the species and the conditions.')
T.one(1,'recall',1,'What is the generation time of a bacterial population?',2,[('The time a single cell lives before it dies','A cell that divides does not die. It becomes two cells.'),('The time until the food in the flask runs out','That depends on the flask, and it is usually many generations.'),('The time it takes for the number of cells to double','Right: in binary fission each cell becomes two, so one round of division doubles the number.'),('The time a cell waits before its first division in new broth','That is a waiting period before growth. It is not a doubling.')],'It is measured on a whole population while it grows steadily.')
T.set('Two flasks','Two species are grown in the same warm broth and counted while growing steadily.',['Time (min)','Species J (cells per mL)','Species K (cells per mL)'],[['0','2.0 × 10<sup>4</sup>','2.0 × 10<sup>4</sup>'],['60','1.6 × 10<sup>5</sup>','4.0 × 10<sup>4</sup>'],['120','1.28 × 10<sup>6</sup>','8.0 × 10<sup>4</sup>']],caption='Cell counts')
T.num(4,'apply',1,'How many generations did species J go through in the first 60 minutes?',R('generations',2e4,1.6e5),'The count rose 8 times, and $8 = 2^3$, so it doubled 3 times.',[(8,'That is how many times larger the population became. Ask how many doublings give 8.')],tol=0.05)
T.num(4,'apply',1,'What is the generation time of species J, in minutes?',R('generationTime',60,2e4,1.6e5),'Three doublings took 60 minutes: $\\frac{60}{3} = 20$ minutes.',[(R('div',60,8),'You divided by the fold increase. Divide by the number of doublings, 3.')],unit='min',askUnit=False,tol=0.3)
T.num(6,'apply',2,'If species K keeps growing at the same rate, how many cells per mL will there be at 300 minutes? You may type it as 6.4e5.',R('grow',2e4,300,60),'Species K doubles every 60 minutes, so 300 minutes is 5 doublings: $2.0 \\times 10^4 \\times 2^5 = 6.4 \\times 10^5$.',[(R('mul',2e4,10),'Five doublings multiply by 2 five times, which is 32. They do not multiply by 10.')],rel=0.02)
T.one(5,'analyze',2,'Both flasks started with the same number of cells. How does the ratio of J to K change with time?',1,[('It stays at 4 after the first hour','It is 4 at 60 minutes and 16 at 120 minutes.'),('It becomes 4 times larger each hour','Right: each hour J grows 8 times and K grows 2 times, so the ratio grows 8/2 = 4 times.'),('It becomes 2 times larger each hour','K doubles each hour. The ratio also depends on J, which grows 8 times.'),('It grows by adding 4 each hour','It goes 1, 4, 16. That is multiplying, not adding.')],'Small differences in generation time turn into huge differences in numbers.')
T.set('One species, several conditions','The same species is grown under different conditions. Each culture starts at 1.0 × 10<sup>5</sup> cells per mL and grows for 4 hours.',['Condition','Cells per mL after 4 hours'],[['Rich broth, 37 °C','4.1 × 10<sup>8</sup>'],['Rich broth, 25 °C','6.4 × 10<sup>6</sup>'],['Minimal broth, 37 °C','1.6 × 10<sup>6</sup>'],['Rich broth, 4 °C','1.0 × 10<sup>5</sup>']],caption='Growth in 4 hours')
T.num(4,'apply',2,'What is the generation time in minimal broth at 37 °C, in minutes?',R('generationTime',240,1e5,1.6e6),'The count rose 16 times, which is $2^4$, so there were 4 doublings in 240 minutes: 60 minutes each.',[(15,'You divided 240 by 16. Divide by the number of doublings, 4.'),(1,'That is in hours. The question asks for minutes.')],unit='min',askUnit=False,tol=1)
T.setup(4,'analyze',3,'Write the setup for the number of generations in rich broth at 37 °C. Then give the number.','log(4.1e8 / 1.0e5) / log(2)',R('generations',1e5,4.1e8),'$n = \\frac{\\log(4.1 \\times 10^8 / 1.0 \\times 10^5)}{\\log 2} = \\frac{3.61}{0.301} = 12$ generations.',[('log(4.1e8 / 1.0e5)','That is how many powers of ten. Divide by log 2 to count doublings.')],tol=0.1)
T.one(5,'apply',1,'What does the row for 4 °C show?',3,[('The cells in the flask were killed','The count did not fall. Dead cells would lower it.'),('The cells doubled once and then stopped','One doubling would give 2.0 × 10<sup>5</sup>.'),('The cells grew as fast as at 25 °C','At 25 °C the count rose 64 times.'),('The cells did not multiply in 4 hours','Right: the number is the same as at the start.')],'Cold slows this species so much that no growth shows in 4 hours. That is why a refrigerator helps, and also why it does not make food sterile.')
T.one(6,'analyze',2,'Which comparison shows the effect of temperature alone?',0,[('Rich broth at 37 °C with rich broth at 25 °C','Right: only the temperature differs.'),('Rich broth at 25 °C with minimal broth at 37 °C','Both the broth and the temperature differ.'),('Minimal broth at 37 °C with rich broth at 4 °C','Both the broth and the temperature differ.'),('Rich broth at 37 °C with minimal broth at 37 °C','Here the temperature is the same and the broth differs.')],'A fair comparison changes one thing.')
T.set('Chicken left on the counter','A cooked chicken salad holds 50 cells per gram of a common food bacterium. At room temperature on this day, the generation time is 30 minutes, and growth starts at once.',['Time out (hours)','Cells per gram'],[['0','50'],['1','200'],['2','800'],['5','?']],caption='Bacteria in the salad')
T.num(4,'apply',2,'How many cells per gram are there after 5 hours?',R('grow',50,300,30),'Five hours is 300 minutes, or 10 doublings: $50 \\times 2^{10} = 51{,}200$ cells per gram.',[(R('grow',50,300,60),'You used one doubling an hour. The generation time is 30 minutes, so there are two.')],rel=0.02)
T.num(4,'analyze',3,'After how many hours would there be 1.0 × 10<sup>6</sup> cells per gram?',R('mul',0.5,R('generations',50,1e6)),'$n = \\frac{\\log(10^6 / 50)}{\\log 2} = 14.3$ doublings. At half an hour each, that is 7.1 hours.',[(R('generations',50,1e6),'That is the number of doublings. Each takes half an hour.')],unit='h',askUnit=False,tol=0.1)
T.one(6,'analyze',2,'The salad goes into the refrigerator after 2 hours, and growth stops. What is true?',2,[('The count falls back to 50 cells per gram','Cold stops growth here. It does not remove the cells already there.'),('The salad is now free of bacteria','There are still about 800 cells per gram.'),('The count stays near 800 cells per gram','Right: chilling holds the number where it was.'),('The count keeps doubling twice an hour','That was the rate at room temperature.')],'Chilling early matters because it stops growth while the number is still small.')
T.alone()
T.fill(1,'apply',1,'A growing culture goes from 1,000 to 64,000 cells in 3 hours. Complete the statement.','The number rose ___ times, which is ___ doublings. The generation time is ___.',dict(a=('Fold',[('64',''),('63','That is the increase in thousands. Divide the end by the start.')]),b=('Doublings',[('6',''),('32','32 is half of 64. Count how many times you double 1 to reach 64.'),('64','That is the fold increase.')]),c=('Time',[('30 minutes',''),('3 minutes','180 minutes divided by 6 doublings is 30.')])),'The number rose 64 times, which is 6 doublings. The generation time is 30 minutes.','Fold first, then doublings, then time.')
T.one(1,'apply',2,'Why are bacterial counts usually plotted on a log scale?',1,[('A log scale makes the cells easier to count under a microscope','The plot comes after counting. It does not change how cells are counted.'),('Steady doubling becomes a straight line','Right: equal steps up the axis are equal multiplications, so a constant generation time gives a constant slope.'),('A log scale hides the cells that have died','It shows the same numbers, only spaced differently.'),('Bacteria divide more slowly on a log scale','The scale does not affect the cells.')],'On an ordinary scale the early hours look flat and the last hour looks like an explosion, although the rate never changed.')
T.many(1,'analyze',2,'A culture doubles steadily every 20 minutes. Which statements are right?',[1],[('It gains the same number of cells in each 20 minutes','Not right: it gains more each time, because there are more cells to divide.'),('Half of the final number appeared in the last 20 minutes','Right: the last doubling adds as many cells as were there before it.'),('It would reach the same number in half the time with twice the cells at the start','Not right: twice the cells at the start saves one doubling, 20 minutes.'),('It will keep doubling for as long as the flask is kept warm','Not right: food runs out and waste builds up, so growth slows.')],'Exponential growth multiplies. Each doubling adds as much as all the earlier ones together.')
T.one(5,'analyze',2,'Two students measure the same growing culture. One counts at 1 and 2 hours, the other at 1 and 3 hours. Both find a generation time of 40 minutes. What does this suggest?',0,[('Growth was steady from 1 to 3 hours','Right: the same rate over both stretches means that nothing had slowed the cells yet.'),('One of the two students made a mistake','Different time windows should agree while growth is steady.'),('The culture doubled just once in that time','At 40 minutes a doubling, two hours give 3 doublings.'),('The culture had run out of food by 2 hours','Then the second student would have found a longer time.')],'A generation time is worth trusting when different time windows give the same answer.')
T.num(4,'apply',2,'<i>Mycobacterium tuberculosis</i> grows slowly, with a generation time of about 20 hours. How many days does it take to go through 6 generations?',R('div',R('mul',20,6),24),'$20 \\times 6 = 120$ hours, and $\\frac{120}{24} = 5$ days. That is one reason why growing it in a lab takes weeks.',[(120,'That is in hours. Divide by 24.')],unit='days',askUnit=False,tol=0.05)
b=text(200,22,'One culture, drawn two ways',17,bold=True)+text(104,46,'Ordinary scale',14,bold=True)+text(304,46,'Log scale',14,bold=True)
for x0,lab in[(40,0),(240,1)]:
    X=lambda g:x0+g*14.5; b+=f'<rect x="{x0}" y="58" width="146" height="180" fill="#F7F5EF"/>'
    if lab: 
        for k in range(4): y=238-k*59.5; b+=f'<line x1="{x0}" x2="{x0+146}" y1="{y:.0f}" y2="{y:.0f}" stroke="#D5DAD7"/>'+text(x0-5,y+5,['1','10','100','1000'][k],12,'#4A5652','end')
    else:
        for k in range(3): y=238-k*86; b+=f'<line x1="{x0}" x2="{x0+146}" y1="{y:.0f}" y2="{y:.0f}" stroke="#D5DAD7"/>'+text(x0-5,y+5,['0','500','1000'][k],12,'#4A5652','end')
    P=[(X(g),238-(math.log10(2**g)*59.5 if lab else 2**g/500*86)) for g in range(11)]
    b+='<polyline fill="none" stroke="#2B6A2F" stroke-width="3" points="'+' '.join(f'{x:.1f},{y:.1f}' for x,y in P)+'"/>'+''.join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4" fill="#2B6A2F"/>' for x,y in P)
    b+=text(x0,256,'0',12,'#4A5652')+text(X(5),256,'5',12,'#4A5652')+text(X(10),256,'10',12,'#4A5652')+text(x0+73,274,'doublings',13,'#4A5652')
b+=text(104,298,'looks slow, then sudden',13,'#7A4A12')+text(304,298,'a straight line: steady rate',13,'#7A4A12')
T.svg('generation-time-two-scales','The same growth on an ordinary and a log scale','Two graphs of one culture that starts with 1 cell and doubles 10 times to 1024. On the ordinary scale the line looks flat for 6 doublings and then shoots up. On the log scale, marked 1, 10, 100 and 1000, the same points form a straight line.',b,400,312)
T.lesson('One cell that divides every 20 minutes could have more than 16 million descendants after 8 hours. Nothing speeds up along the way. Each cell just becomes two.',[('What does one cell become after dividing twice?',['4 cells','2 cells','3 cells'],'Two become four: each division doubles the number.','microbe-groups'),('Which number is 2 × 2 × 2 × 2 × 2?',['32','10','16'],'Five doublings multiply by 32.','microbe-groups')],('generation-time-two-scales','The same culture twice. Only the scale is different.'),[('A cell copies its DNA and splits in two','one round of binary fission doubles the number'),('Every new cell can divide as well','the population multiplies instead of adding'),('Doubling takes a fixed time in fixed conditions','that time is the generation time'),('Food runs out or conditions change','the generation time gets longer, and growth stops')],['After <i>n</i> doublings, <i>N</i> = <i>N</i><sub>0</sub> × 2<sup><i>n</i></sup>.','<i>n</i> = log(<i>N</i>/<i>N</i><sub>0</sub>) / log 2. If the fold is 2, 4, 8, 16, you can count doublings in your head.','Generation time = time / number of doublings.','Species and conditions both set it: temperature, food, oxygen and pH.'],'A culture that grows 8 times in an hour has a generation time of 60/8 = 7.5 minutes.','Growing 8 times is 3 doublings, so the generation time is 60/3 = 20 minutes.',[1,2,3,4,6,10,13,15],'Bacteria multiply by binary fission, so a growing population doubles again and again. Find the fold increase, turn it into doublings, and divide the time by the doublings to get the generation time. On a log scale steady growth is a straight line, and small differences in generation time become enormous differences in numbers.')
T.notes('''
<p>A single cell of a fast-growing bacterium can divide every 20 minutes. After 8 hours that is 24 doublings, enough for more than 16 million cells. The cells never sped up. Each one just became two, and so did the next ones.</p>

<h2>One becomes two</h2>
<p>Most bacteria reproduce by <b>binary fission</b>. A cell copies its DNA, grows, builds a wall across the middle and splits into two cells. Both can divide again. So the number goes 1, 2, 4, 8, 16. It multiplies by the same factor in each equal stretch of time, and that is <b>exponential growth</b>.</p>
<p>The time for one doubling is the <b>generation time</b>. It belongs to a species <i>in given conditions</i>. <i>Escherichia coli</i> can double in about 20 minutes in warm, rich broth and takes much longer in poor broth or in the gut. <i>Mycobacterium tuberculosis</i> needs roughly 15 to 20 hours even in good conditions.</p>

<h2>Three formulas, one idea</h2>
<p>Start with <i>N</i><sub>0</sub> cells and let them double <i>n</i> times:</p>
<p>$$N = N_0 \\times 2^n \\qquad n = \\frac{\\log(N / N_0)}{\\log 2} \\qquad g = \\frac{t}{n}$$</p>
<p>Here <i>t</i> is the time and <i>g</i> is the generation time. The middle formula only answers "how many times did it double?" If the fold increase is 2, 4, 8, 16 or 32, you can count that on your fingers.</p>
<div class="worked">
<p><b>Worked problem: from counts to generation time.</b> A culture grows from 3.0 × 10<sup>3</sup> to 9.6 × 10<sup>4</sup> cells per mL in 2.5 hours. What is the generation time?</p>
<p><b>1. Fold increase:</b> $\\frac{9.6 \\times 10^4}{3.0 \\times 10^3} = 32$.</p>
<p><b>2. Doublings:</b> 32 is 2<sup>5</sup>, so <i>n</i> = 5.</p>
<p><b>3. Divide the time:</b> 150 minutes / 5 = 30 minutes.</p>
<p><b>4. Check forward:</b> 3, 6, 12, 24, 48, 96 thousand. That is five steps. Good.</p>
</div>
<div class="worked">
<p><b>Worked problem: when the fold is not a neat number.</b> A culture grows from 500 to 90,000 cells per mL in 5 hours. What is the generation time?</p>
<p><b>1. Fold increase:</b> $\\frac{90000}{500} = 180$. That lies between 128 (7 doublings) and 256 (8 doublings).</p>
<p><b>2. Doublings:</b> $n = \\frac{\\log 180}{\\log 2} = \\frac{2.255}{0.301} = 7.5$.</p>
<p><b>3. Divide the time:</b> 300 minutes / 7.5 = 40 minutes.</p>
<p>Half a doubling is fine. The cells do not all divide at the same moment, so the population passes through every number in between.</p>
</div>

<h2>Why we use a log scale</h2>
<p>On an ordinary graph, steady growth looks as if nothing happens for hours and then everything happens at once. On a log scale each step up the axis is a multiplication, so steady doubling gives a straight line. A steeper line means a shorter generation time.</p>
<figure id="fig-scales" data-fig="generation-time-two-scales"><figcaption>Ten doublings from a single cell. The points are the same in both graphs.</figcaption></figure>
<p>Reading such a graph takes two steps. Pick two points on the straight part, and use their counts and times in the formulas above. If a second pair of points gives the same generation time, growth was steady over the whole stretch.</p>
<p>The straight part of the line is the only part you may use for a generation time. Early on, cells may still be getting used to new broth. Later, food runs low and waste builds up.</p>

<h2>What sets the generation time</h2>
<table class="compare">
<thead><tr><th>Condition</th><th>Effect</th></tr></thead>
<tbody>
<tr><th>Temperature</th><td>Each species has a best temperature. Below it growth slows, and above it growth soon stops.</td></tr>
<tr><th>Food</th><td>In rich broth cells take up ready-made parts. In minimal broth they must build them, which takes time.</td></tr>
<tr><th>Oxygen, pH and salt</th><td>Far from what a species prefers, it grows slowly or not at all.</td></tr>
</tbody>
</table>

<h2>Why it matters outside the lab</h2>
<ul>
<li><b>Food.</b> The cook's rule of chilling leftovers within 2 hours is about doublings. Each one avoided halves the final number. Chilling stops or slows growth. It does not remove the cells already there.</li>
<li><b>Patients.</b> A fast grower shows up in a lab culture overnight. A slow one can take weeks.</li>
</ul>

<h2>Slips to watch for</h2>
<ul>
<li><b>Dividing the time by the fold increase.</b> Divide by the number of doublings.</li>
<li><b>Mixing hours and minutes.</b> Pick one before you start.</li>
<li><b>Using counts from after growth has slowed.</b> The answer will be too long.</li>
<li><b>Carrying the line on forever.</b> No flask can feed exponential growth for long.</li>
</ul>
''')
T.save()
