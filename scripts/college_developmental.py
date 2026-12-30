"""Authoring helper for Developmental Psychology, on top of scripts/college_author.py. Run from the repo root:
    import sys; sys.path.insert(0,'scripts'); from college_developmental import *
T(C,'dvp',chapter,topic) is Topic plus passage(title, html) for a text set. person(x, base, height, color, skin, hr) draws a
standing figure (hr, the head's share of the height: .085 adult, .095 teenager, .115 at 9, .13 at 5, .15 at 2), baby(...) a crawling
one, axes(...) returns (svg, X, Y) for a plot computed from data. done(t) saves, sets the topic's practices in the map, runs the checks
and prints every computed key beside its explanation. Then: python3 scripts/college_developmental.py <topic> [more paths] commits it."""
import sys, math, subprocess, json, fcntl, os
sys.path.insert(0,'scripts')
from college_author import *
C='developmentalpsychology'
INK,MUT,BLUE,GRN,ORG,PUR,RED='#1F2A28','#4A5652','#2F6690','#2B6A2F','#B4561A','#6A4C93','#A83232'
SK=['#C98F68','#8A5A3C','#E3B48F','#6B4430','#D6A077']
def L(x1,y1,x2,y2,c=INK,w=2,dash=None,extra=''): return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{c}" stroke-width="{w}" stroke-linecap="round"'+(f' stroke-dasharray="{dash}"' if dash else '')+f' {extra}/>'
def rect(x,y,w,h,f='#F7F5EF',s='none',r=6,sw=1.5): return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{r}" fill="{f}" stroke="{s}" stroke-width="{sw}"/>'
def circ(x,y,r,f=INK,s='none',sw=1.5): return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{f}" stroke="{s}" stroke-width="{sw}"/>'
def path(d,f='none',s=INK,w=2,extra=''): return f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'
def poly(P,c=BLUE,w=3,dash=None): return '<polyline fill="none" stroke="%s" stroke-width="%s" stroke-linejoin="round" stroke-linecap="round"%s points="%s"/>'%(c,w,f' stroke-dasharray="{dash}"' if dash else '',' '.join(f'{x:.1f},{y:.1f}' for x,y in P))
def arrow(x1,y1,x2,y2,c=INK,w=2.5,h=8,dash=None):
    a=math.atan2(y2-y1,x2-x1); bx,by=x2-h*math.cos(a),y2-h*math.sin(a); p=h*.55
    return L(x1,y1,bx,by,c,w,dash)+f'<polygon fill="{c}" points="{x2:.1f},{y2:.1f} {bx-p*math.sin(a):.1f},{by+p*math.cos(a):.1f} {bx+p*math.sin(a):.1f},{by-p*math.cos(a):.1f}"/>'
def person(x,base,h,col=BLUE,skin=SK[0],hr=None,hair='#3A2A20',arm=0,cane=False):
    """standing figure; hr = head radius as a share of height (adult .085, child up to .15); arm 1 = right arm raised, 2 = pointing right, -2 pointing left"""
    hr=hr or .085; r=h*hr; hy=base-h+r; sh=hy+r*1.25; hip=base-h*.44; w=h*.12; o=''
    lw=h*.085
    for s in(-1,1): o+=L(x+s*w*.5,hip,x+s*w*.62,base-lw*.4,'#3D4A57',lw)
    aw=h*.06
    def A(s,m):
        ex,ey={0:(x+s*w*1.55,hip+h*.02),1:(x+s*w*2,sh-h*.14),2:(x+s*w*2.9,sh+h*.07)}[m]
        return L(x+s*w*.8,sh+h*.05,ex,ey,col,aw)+circ(ex,ey,aw*.55,skin)
    o+=A(-1,2 if arm==-2 else 0)+A(1,arm if arm in(1,2) else 0)
    o+=f'<path d="M{x-w:.1f} {sh+h*.05:.1f} Q{x-w:.1f} {sh:.1f} {x:.1f} {sh:.1f} Q{x+w:.1f} {sh:.1f} {x+w:.1f} {sh+h*.05:.1f} L{x+w*.85:.1f} {hip+h*.03:.1f} L{x-w*.85:.1f} {hip+h*.03:.1f} Z" fill="{col}"/>'
    o+=L(x,hy+r*.6,x,sh+1,skin,r*.7)+circ(x,hy,r,skin)+f'<path d="M{x-r:.1f} {hy:.1f} A{r:.1f} {r:.1f} 0 0 1 {x+r:.1f} {hy:.1f} Q{x:.1f} {hy-r*.55:.1f} {x-r:.1f} {hy:.1f}Z" fill="{hair}"/>'
    if cane: o+=L(x+w*1.6,hip+h*.02,x+w*1.9,base,'#7A5A3A',h*.03)
    return o
def baby(x,base,s,col=ORG,skin=SK[0],hair='#3A2A20'):
    """crawling baby facing right, s = height"""
    r=s*.3; o=L(x-s*.45,base-s*.35,x-s*.5,base-s*.08,col,s*.2)+L(x-s*.5,base-s*.08,x-s*.75,base-s*.08,col,s*.15)+L(x+s*.2,base-s*.4,x+s*.25,base-s*.07,skin,s*.14)
    o+=f'<ellipse cx="{x-s*.12:.1f}" cy="{base-s*.45:.1f}" rx="{s*.45:.1f}" ry="{s*.24:.1f}" fill="{col}"/>'+circ(x+s*.45,base-s*.7,r,skin)
    hx,hy=x+s*.45,base-s*.7
    return o+f'<path transform="rotate(-25 {hx:.1f} {hy:.1f})" d="M{hx-r:.1f} {hy:.1f} A{r:.1f} {r:.1f} 0 0 1 {hx+r:.1f} {hy:.1f} Q{hx:.1f} {hy-r*.8:.1f} {hx-r:.1f} {hy:.1f}Z" fill="{hair}"/>'+circ(hx+r*.45,hy+r*.05,r*.13,INK)
def axes(x0,y0,w,h,xr,yr,xt,yt,xl='',yl='',size=12.5,bg='#F7F5EF'):
    """plot box with top left x0,y0; returns svg, X, Y"""
    X=lambda v:x0+(v-xr[0])/(xr[1]-xr[0])*w; Y=lambda v:y0+h-(v-yr[0])/(yr[1]-yr[0])*h
    o=rect(x0,y0,w,h,bg,r=0)
    for t in yt:
        v,l=t if isinstance(t,tuple) else (t,str(t)); o+=L(x0,Y(v),x0+w,Y(v),'#D5DAD7',1)+text(x0-6,Y(v)+4.5,l,size,MUT,'end')
    for t in xt:
        v,l=t if isinstance(t,tuple) else (t,str(t)); o+=L(X(v),y0+h,X(v),y0+h+4,MUT,1)+text(X(v),y0+h+18,l,size,MUT)
    if xl: o+=text(x0+w/2,y0+h+36,xl,13,INK)
    if yl: o+=text(x0-30,y0-9,yl,13,INK,'start')
    return o,X,Y
class T(Topic):
    def passage(s,title,html,source='Invented case for practice'):
        k=f'{s.t}-s{len(s.stims)+1}'; s.stims[k]=dict(kind='text',title=title,source=source,passage=html); s.cur=k
def practices(topic,p):
    f=f'docs/{C}-dependency-map.json'
    with open(f'/tmp/{C}-map.lock','w') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX); m=json.load(open(f))
        for t in m['topics']:
            if t['id']==topic: t['practices']=sorted(p)
        open(f+'.tmp','w').write(json.dumps(m,ensure_ascii=False,indent=1)+'\n'); os.replace(f+'.tmp',f)
def done(t):
    t.save(); practices(t.t,{int(i['practice']) for i in t.items})
    print(subprocess.run(['node',f'scripts/check-{C}-content.mjs','--topic',t.t],capture_output=True,text=True).stdout)
    print(subprocess.run(['node',f'scripts/check-{C}-map.mjs'],capture_output=True,text=True).stdout[-700:])
    ml=[i for i in t.items if i['type']=='multi']; s=[i for i in t.items if i['type']=='single']
    print('sets',sum('stimulus' in i for i in t.items),'/',len(t.items),'higher',sum(i['level']!='recall' for i in t.items),'multi keys',[len(i['correct']) for i in ml],'single keys',[i['correct'] for i in s])
    written(C,t.t)
    for i in t.items:   # every computed key, to compare with the arithmetic in the explanation
        r=i.get('numeric',{}).get('from') or (i.get('setup',{}).get('then') or {}).get('from')
        if r:
            v=subprocess.run(['node','-e',f"require('./{C}/assets/dvp-calc.js');console.log(DvpCalc.evaluate({json.dumps(r)}))"],capture_output=True,text=True); print(i['id'].split('-')[-1],v.stdout.strip() or v.stderr[-200:],'|',i['why']['correct'][:130])
def commit(topic,extra=()):
    ps=[p for p in [f'{C}/data/{d}/{topic}.{"html" if d=="notes" else "json"}' for d in('lessons','notes','questions','glossary','figures')]]
    ps+=[f'{C}/figures/{k}.svg' for k in json.load(open(f'{C}/data/figures/{topic}.json'))]+list(extra)+[f'docs/{C}-dependency-map.json']
    for n in range(8):
        a=subprocess.run(['git','add',*ps],capture_output=True,text=True)
        b=subprocess.run(['git','commit','-qm',f'Developmental Psychology: {topic}\n\nCo-Authored-By: Claude <noreply@anthropic.com>','--',*ps],capture_output=True,text=True)
        if b.returncode==0: print('committed',topic); return
        import time; time.sleep(4)
    print('NOT committed',a.stderr,b.stderr,b.stdout)
if __name__=='__main__': commit(sys.argv[1],sys.argv[2:])
