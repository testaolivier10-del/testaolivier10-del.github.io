"""Builds the printable AP Biology practice set 1 from the question bank. Run from the repo root:
  python3 scripts/print-sets/apbio-set-1.py set1.html
  google-chrome --headless --no-pdf-header-footer --print-to-pdf=bio/print/biology-practice-set-1.pdf set1.html"""
import json,random,sys
Q='bio/data/questions/'
S=[("Set 1. Adding acid to water and to a buffer","water-hydrogen-bonding",["12","13","14"],"Unit 1"),("Set 2. Single amino acid changes in an enzyme","proteins",["2","4","5"],"Unit 1"),("Set 3. Oxygen from hydrogen peroxide","enzyme-catalysis",["2","3","5"],"Unit 3"),("Set 4. Chloroplasts and a blue dye","photosynthesis",["6","7","8"],"Unit 3"),("Set 5. Finding the order of a pathway","signal-transduction-pathways",["6","7"],"Unit 4")]
A=[("proteins","15","Unit 1"),("cell-size","11","Unit 2"),("tonicity-osmoregulation","12","Unit 2"),("tonicity-osmoregulation","17","Unit 2"),("cellular-respiration","19","Unit 3"),("cell-cycle-regulation","15","Unit 4")]
def load(t): return json.load(open(Q+t+'.json'))
rnd=random.Random(7); keys=list('ABCD'*5); rnd.shuffle(keys); n=0; key=[]
def item(q,unit):
    global n; k=keys[n]; n+=1; o=q['options'][:]; c=o.pop(q['correct']); rnd.shuffle(o); o.insert('ABCD'.index(k),c); key.append((n,k,unit,q['why']['correct']))
    return f'<div class="q"><p class="s"><b>{n}.</b> {q["q"]}</p><ol type="A">'+''.join(f'<li>{x}</li>' for x in o)+'</ol></div>'
b=''
for title,t,ids,u in S:
    d=load(t); m={q['id'].split('-')[-1]:q for q in d['items']}; q0=m[ids[0]]; s=d['stimuli'][q0.get('stimulus') or q0.get('stim')]; tb=s['table']
    b+=f'<section><div class="stim"><h2>{title}</h2>{s["text"]}<table><caption>{tb["caption"]}</caption><tr>'+''.join(f'<th>{c}</th>' for c in tb['cols'])+'</tr>'+''.join('<tr>'+''.join(f'<td>{c}</td>' for c in r)+'</tr>' for r in tb['rows'])+'</table></div>'+''.join(item(m[i],u) for i in ids)+'</section>'
b+='<section><h2>Single questions</h2>'
for t,i,u in A:
    m={q['id'].split('-')[-1]:q for q in load(t)['items']}; b+=item(m[i],u)
b+='</section>'
grid=''.join(f'<span><b>{a}</b> {k}</span>' for a,k,_,_ in key)
why=''.join(f'<tr><td>{a}</td><td><b>{k}</b></td><td>{u[5:]}</td><td>{w}</td></tr>' for a,k,u,w in key)
doc=f'''<!doctype html><html lang="en"><meta charset="utf-8"><title>AP Biology Practice Set 1, Units 1 to 4</title><style>
@page{{size:Letter;margin:13mm 17mm 15mm;@bottom-left{{content:"AP® Biology practice set 1  |  levlprep.com";font:9pt Arial;color:#444}}@bottom-right{{content:"Page " counter(page);font:9pt Arial;color:#444}}}}
body{{font:11pt/1.3 Arial,Helvetica,sans-serif;color:#111;margin:0}}h1{{font-size:20pt;margin:0 0 4px}}h2{{font-size:13pt;margin:0 0 5px}}p{{margin:0 0 7px}}
.nm{{display:flex;gap:28px;margin:12px 0 12px}}.nm span{{border-bottom:1px solid #111;flex:1}}.nm span:first-child{{flex:2}}
section{{margin-top:13px}}.stim{{break-inside:avoid;border:1px solid #555;padding:10px 12px;margin-bottom:12px}}table{{border-collapse:collapse;width:100%;font-size:10pt}}tr{{break-inside:avoid}}caption{{font-weight:bold;text-align:left;margin:3px 0}}th,td{{border:1px solid #777;padding:3px 7px;text-align:left;vertical-align:top}}th{{background:#eee}}
.q{{break-inside:avoid;margin:0 0 9px}}.s{{margin-bottom:3px}}ol{{margin:0;padding-left:30px}}li{{margin:2px 0}}h2{{break-after:avoid}}
.key{{break-before:page}}.grid{{display:grid;grid-template-columns:repeat(10,1fr);gap:5px;margin:8px 0 14px}}.grid span{{border:1px solid #777;padding:3px 6px}}.key tr{{break-inside:avoid}}.note{{font-size:9.5pt;color:#333;margin-top:12px}}
</style><h1>AP® Biology Practice Set 1</h1><p>Units 1 to 4. 20 multiple choice questions, about 30 minutes. Choose the best answer.</p><div class="nm"><span>Name</span><span>Period</span><span>Date</span></div>{b}
<div class="key"><h1>Answer key</h1><p>For the teacher. Remove these pages before copying.</p><div class="grid">{grid}</div><table><tr><th>No.</th><th>Answer</th><th>Unit</th><th>Why</th></tr>{why}</table>
<p class="note">Free to print and copy for your own classes. These are original practice questions, not released exam questions. More free practice, with every answer choice explained: levlprep.com. Found a mistake? hello@levlprep.com</p><p class="note">AP® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, this material.</p></div></html>'''
open(sys.argv[1],'w').write(doc); print(n,[k for _,k,_,_ in key])
