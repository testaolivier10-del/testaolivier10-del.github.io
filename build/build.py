import json,re,html,os
R='/home/claude/testaolivier10-del.github.io/'
C=json.load(open('cand.json'))
CO={'anatomy-physiology':('Anatomy & Physiology','#4A1A1F','#FF8A6B','Anatomy and Physiology Study Guides','anatomy and physiology'),
'ochem':('Organic Chemistry','#241A63','#A18FFF','Organic Chemistry Study Guides','organic chemistry'),
'bio':('AP® Biology','#16332E','#7CCB6B','AP Biology Study Guides','AP Biology'),
'chem':('AP® Chemistry','#1A2C78','#FFD23F','AP Chemistry Study Guides','AP Chemistry'),
'physics':('AP® Physics 1','#2A1D06','#FFB21E','AP Physics 1 Study Guides','AP Physics 1'),
'calculus':('AP® Calculus','#4A1230','#FF5C9A','AP Calculus Study Guides','AP Calculus'),
'statistics':('AP® Statistics','#0E3A52','#5CC8F0','AP Statistics Study Guides','AP Statistics'),
'environmental-science':('AP® Environmental Science','#22400F','#A6DB5C','AP Environmental Science Study Guides','AP Environmental Science'),
'psychology':('AP® Psychology','#07608A','#FFD23F','AP Psychology Study Guides','AP Psychology'),
'macroeconomics':('AP® Macroeconomics','#2E4D0C','#C8F07A','AP Economics Study Guides','AP Macroeconomics'),
'microeconomics':('AP® Microeconomics','#4A1140','#FFB27A','AP Economics Study Guides','AP Microeconomics'),
'human-geography':('AP® Human Geography','#0E4F5A','#FFB27A','AP Human Geography Study Guides','AP Human Geography'),
'precalculus':('AP® Precalculus','#0B4A33','#8AF0C0','AP Precalculus Study Guides','AP Precalculus'),
'nremt':('NREMT / EMT','#0B1A33','#2EE6D6','NREMT and EMT Study Guides','NREMT')}
CREDIT='Art: Betts et al., Anatomy and Physiology 2e, OpenStax, © Rice University, CC BY 4.0. Free at openstax.org'
OS={2,6,9,14,17,18,22,29,32,40,42,55,71,75,78,81,82}
for i in range(len(C)):
    pass
E1=html.escape
def page(pid,co,title,body,line,credit):
    n,dk,ac=co[:3]; fs=84 if len(title)<=22 else 74 if len(title)<=30 else 64
    return f'''<section id="{pid}" style="--dk:{dk};--ac:{ac}"><header><span class="pill">{E1(n)}</span><h1 style="font-size:{fs}px">{E1(title)}</h1></header><div class="card">{body}</div><p class="line">{E1(line)}</p>{f'<p class="cr">{E1(credit)}</p>' if credit else ''}<footer><img src="/assets/icon-192.png"><b>levlprep.com</b><span>Free notes and practice questions</span></footer></section>'''
P=[];H=[]
for l in open('pins.txt'):
    i,t,k=l.rstrip('\n').split('|'); i=int(i); x=C[i]; co=CO[x['d']]; cr=CREDIT if i in OS else ''
    pid=x['id'].replace('__','-')
    H.append(page(pid,co,t,f'<img class="fig" src="/__pins/fig/{x["id"]}.png">',k,cr))
    P.append(dict(id=pid,d=x['d'],title=t,line=k,url=f"https://levlprep.com/{x['d']}/notes/{x['t']}.html?ref=pin",board=co[3],cn=co[4],credit=cr))
# NREMT mnemonics, from the site page's own text
s=open(R+'nremt/mnemonics.html').read()
N=[('sample','SAMPLE History','The questions to ask every medical patient.'),('opqrst','OPQRST for Pain','How to get the full story on one symptom.'),('avpu','AVPU Scale','A quick check of how responsive your patient is.'),('dcap-btls','DCAP BTLS','What to look and feel for in a trauma exam.'),('be-fast','BE FAST for Stroke','The extra B and E catch strokes that FAST can miss.'),('aeiou-tips','AEIOU TIPS','Causes to think through when a patient has altered mental status.'),('apgar','APGAR Score','Score the newborn at 1 and 5 minutes, 0 to 2 for each letter.'),('glasgow-coma-scale','Glasgow Coma Scale','Add the three scores. The total runs from 3 to 15.'),('rule-of-nines-adult','Rule of Nines (Adult)','Estimate how much of the body surface is burned.'),('pediatric-assessment-triangle','Pediatric Assessment Triangle','What to notice from the doorway, before you touch the child.'),('rpm','START Triage: RPM','Check all three in about 30 seconds per patient.'),('perrl','PERRL','How to document a normal pupil exam.')]
tidy=lambda h: re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>','',h))).strip()
for a,t,k in N:
    b=re.search(r'id="m-'+a+r'".*?(?=<div class="card" id=|<footer|\Z)',s,re.S).group(0)
    rows=re.findall(r'<div class="row">(.*?)</div>',b,re.S); assert rows,a
    li=[]
    for r in rows:
        m=re.search(r'class="letter">(.*?)</span>(.*)',r,re.S)
        L=tidy(m.group(1)) if m else ''; T=tidy(m.group(2) if m else r)
        p=re.split(r'\s+—\s+',T,maxsplit=1)
        if p[0].count('(')>p[0].count(')'): p=[T.replace(' — ',': ')]
        if a.startswith('rule') and len(p)>1: L,p=p[1],[p[0]]
        if not L and len(p)==1: li.append(f'<li class="note"><div>{E1(p[0])}</div></li>'); continue
        li.append(f'<li>{f"<i>{E1(L)}</i>" if L else ""}<div><b>{E1(p[0])}</b>{f"<span>{E1(p[1])}</span>" if len(p)>1 else ""}</div></li>')
    co=CO['nremt']; pid='nremt-'+a
    H.append(page(pid,co,t,f'<ul class="n{len(li)}">{"".join(li)}</ul>',k,''))
    P.append(dict(id=pid,d='nremt',title=t,line=k,url='https://levlprep.com/nremt/mnemonics.html?ref=pin#m-'+a,board=co[3],cn='NREMT and EMT class',credit=''))
css='''@import url(/__pins/fonts.css);*{box-sizing:border-box;margin:0}body{background:#888;font-family:"Nunito","Nunito Variable",sans-serif}
section{width:1000px;min-height:1260px;max-height:1500px;background:var(--dk);display:flex;flex-direction:column;padding:56px 44px 0;margin-bottom:20px;overflow:hidden}
header{text-align:center;color:#fff}.pill{display:inline-block;background:var(--ac);color:#0B1A33;font-weight:900;font-size:30px;padding:8px 28px;border-radius:99px}
h1{font-family:'Inter Display',Nunito;font-weight:800;line-height:1.06;margin:24px 0 34px;letter-spacing:-.02em;text-wrap:balance}
.card{background:#fff;border-radius:28px;padding:26px;flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center}
.fig{width:100%;max-height:905px;object-fit:contain;display:block}
.line{color:#fff;font-weight:800;font-size:37px;line-height:1.28;text-align:center;padding:30px 16px 0;text-wrap:balance}
.cr{color:#ffffffb0;font-size:17px;text-align:center;padding-top:14px}
footer{margin:28px -44px 0;background:#fff;color:#0B1A33;height:104px;display:flex;align-items:center;justify-content:center;gap:18px;font-size:31px}footer img{width:58px;border-radius:14px}footer b{font-weight:900;font-size:38px}footer span{font-weight:700;color:#44546d}
ul{list-style:none;padding:0;width:100%;height:100%;display:flex;flex-direction:column;justify-content:space-evenly;gap:26px}.card:has(ul){min-height:900px}li.note{font-size:31px;font-weight:800;color:#0B1A33;background:#eef3fb;border-radius:18px;padding:18px 22px;line-height:1.25}li{display:flex;gap:26px;align-items:center}
li i{font-style:normal;flex:none;min-width:86px;padding:0 14px;height:86px;border-radius:22px;background:var(--dk);color:var(--ac);font-weight:900;font-size:54px;display:grid;place-items:center}
li b{font-weight:900;font-size:44px;color:#0B1A33;line-height:1.15;display:block}li span{font-size:34px;font-weight:700;color:#3b4a63;line-height:1.25;display:block;margin-top:4px}
.n8,.n9{gap:14px}.n8 b,.n9 b{font-size:38px}.n8 i,.n9 i{min-width:76px;height:76px;font-size:46px}.n8 span,.n9 span{font-size:29px}.n3 b{font-size:54px}.n3 span{font-size:42px}'''
open('pins.html','w').write(f'<!doctype html><meta charset=utf-8><style>{css}</style>'+''.join(H))
json.dump(P,open('pins.json','w'),indent=1,ensure_ascii=False); print(len(P), len({p['id'] for p in P}))
