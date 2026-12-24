import json,csv,datetime as D,re
P=json.load(open('pins.json'))
from collections import defaultdict
g=defaultdict(list)
for p in P: g['econ' if 'econ' in p['d'] else p['d']].append(p)
order=[]
for k,(c,l) in enumerate(g.items()):
    for i,p in enumerate(l): order.append(((i+.5)/len(l)+k*1e-3,p))
order=[p for _,p in sorted(order,key=lambda t:t[0])]
CN={'anatomy and physiology':'Anatomy and Physiology','organic chemistry':'Organic Chemistry'}
T=[14,17,20,23,25,27]; start=D.datetime(2026,12,25)
rows=[]
for n,p in enumerate(order):
    t=start+D.timedelta(days=n//6,hours=T[n%6],minutes=(n*7)%25)
    kind='EMT mnemonics, flashcards and practice questions' if p['d']=='nremt' else f"{p['cn']} notes and practice questions"
    d=f"{p['line']} Save this for your next study session, then open LevlPrep for free {kind}, no account needed."
    if p['credit']: d+=' '+p['credit']+'.'
    title=p['title']+(' | NREMT and EMT' if p['d']=='nremt' else f" | {CN.get(p['cn'],p['cn'])} Notes") 
    base=p['title'].lower().replace('(','').replace(')','').replace(',','')
    kw=[base,p['cn'].lower(),p['cn'].lower()+' study guide',p['cn'].lower()+' notes','study notes','exam review'] if p['d']!='nremt' else [base,'nremt','emt','emt student','emt mnemonics','nremt study guide','ems']
    assert len(title)<=100 and len(d)<=500 and '—' not in d+title and '–' not in d+title,(title,len(d))
    rows.append([title,f"https://raw.githubusercontent.com/testaolivier10-del/testaolivier10-del.github.io/pins/2026-12/{p['id']}.png",p['board'],'',d,p['url'],t.strftime('%Y-%m-%dT%H:%M:%S'),', '.join(dict.fromkeys(kw))])
H=['Title','Media URL','Pinterest board','Thumbnail','Description','Link','Publish date','Keywords']
def w(f,r):
    with open(f,'w',newline='') as h: c=csv.writer(h); c.writerow(H); c.writerows(r)
w('levlprep-pins-test.csv',rows[:3]); w('levlprep-pins-rest.csv',rows[3:])
print(len(rows),rows[-1][6]); [print(r[0],'|',r[2],'|',r[6],'|',r[4][:400]) for r in rows[:8]]
