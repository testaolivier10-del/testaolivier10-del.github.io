"""People doing things, for the tools' scenes: strips of frames, one row a figure (assets/course/people/act-*.webp).
   python3 acts.py name... ; each act: who, outfit, frames of (pose, yaw), and the size of a frame in the picture."""
import sys,os,json,math,numpy as np
import build as B, human as h
from build import WHO,FIT,CALM,N,curl
from render import reset,lights,person,shoot
from PIL import Image
OUT='out/acts/'; os.makedirs(OUT,exist_ok=True)
S_,C_=lambda a:math.sin(math.radians(a)),lambda a:math.cos(math.radians(a))
def leg(Q,s,thigh,flex,out=2,foot=0):
    m=1 if s=='L' else -1; Q[f'upperleg01.{s}']={'to':f'lowerleg01.{s}____head','dir':(m*S_(out),-C_(thigh),S_(thigh))}; b=thigh-flex
    Q[f'lowerleg01.{s}']={'to':f'foot.{s}____head','dir':(m*S_(out)*.5,-C_(b),S_(b))}; Q[f'foot.{s}']=[((1,0,0),foot)]
def arm(Q,s,up,fo,c=12):
    m=1 if s=='L' else -1; Q[f'upperarm01.{s}']={'to':f'lowerarm01.{s}____head','dir':(m*up[0],up[1],up[2])}; Q[f'lowerarm01.{s}']={'to':f'wrist.{s}____head','dir':(m*fo[0],fo[1],fo[2])}; curl(Q,s,c)
def bend(Q,a): 
    for n,f in (('spine05',.4),('spine04',.3),('spine03',.3)): Q[n]=[((1,0,0),a*f)]
    Q['neck01']=[((1,0,0),-a*.45)]
def walk(p,stride=24,lean=4,arms=1):
    Q={}; bend(Q,lean)
    for s,o in (('L',0),('R',.5)):
        q=(p+o)%1; t=stride*math.cos(2*math.pi*q); f=10+52*max(0,math.sin(2*math.pi*(q-.5)-.5)); leg(Q,s,t+4,f,2,0)
        a=-t*.9; 
        if arms: arm(Q,s,(.14,-C_(a),S_(a)),(.06,-C_(a+26),S_(a+26)),16)
    return Q
def push(p):
    Q=walk(p,26,60,0)
    for s in 'LR': arm(Q,s,(.06,-1.1,.42),(-.02,-.78,1),4); Q[f'wrist.{s}']=[((1,0,0),-104)]
    return Q
def pull(p):
    Q=walk((1-p)%1,18,-26,0)
    for s,d in (('L',0),('R',.05)): arm(Q,s,(.1,-1.05+d,.8),(-.12,-.06,1),40)
    return Q
def spin(r):
    """hands r (0 in on the chest, 1 straight out), one leg tucked beside the other"""
    Q={}; leg(Q,'L',2,4,1); leg(Q,'R',10,34,-1,20)
    for s in 'LR':
        if r>.5: k=(r-.5)*2; arm(Q,s,(.75+.25*k,-.55+.5*k,.5*(1-k)),(.75+.25*k,.0+.0*k,.65*(1-k)),6)
        else: k=r*2; arm(Q,s,(.42+.33*k,-.9+.35*k,.42+.08*k),(-.62+1.37*k,.42*(1-k),.7-.05*k),14)
    return Q
def board():
    Q={}; bend(Q,16); leg(Q,'L',34,52,16,6); leg(Q,'R',34,52,16,6)
    arm(Q,'L',(1,-.25,.1),(1,.12,.25),10); arm(Q,'R',(1,-.3,.1),(1,.05,.3),10); Q['neck01']=[((0,1,0),50)]
    return Q
def stand(): Q=B.hang(False); return Q
def cheer():
    Q={}; leg(Q,'L',0,2); leg(Q,'R',0,2)
    for s in 'LR': arm(Q,s,(.55,.85,.1),(.2,1,.15),24)
    return Q
def point(): 
    Q=B.hang(False); arm(Q,'L',(1,.02,.3),(1,.12,.3),0)
    for n in '345':
        for j in '123': Q[f'finger{n}-{j}.L']=[((1,0,0),-60)]
    return Q
def think():
    Q=B.hang(False); arm(Q,'R',(.3,-.9,.45),(-.42,1,.55),30); arm(Q,'L',(.22,-1,.3),(-1,.12,.55),20); return Q
def talk(k):
    Q=B.hang(False); arm(Q,'L',(.36,-1,.25),(.35,.25+.25*k,1),14); arm(Q,'R',(.36,-1,.2),(.2,-.1+.3*k,1),14); return Q
def sitw(k=0):
    Q=B.sit(None); 
    if k: arm(Q,'R',(.2,-.8,.6),(-.1,.15,1),18)
    return Q
def raised():
    Q=B.hang(False); arm(Q,'R',(.75,.35,.25),(.12,1,.1),6); return Q
ACT={
 'hear':dict(who='adult',fit='cB2',f=[(B.hang(False),0),(raised(),0)],h=760),
 'bmi':dict(who='adult',fit='cB',f=[(B.hang(False),0)]*5,wt=[{'min':1},{'min':.45,'average':.55},{'average':1},{'average':.45,'max':.55},{'max':1}],h=420),
 'push':dict(who='adult',fit='cP',f=[(push(i/8),90) for i in range(8)],h=230), 'pull':dict(who='adult',fit='cP',f=[(pull(i/8),-90) for i in range(8)],h=230),
 'spin':dict(who='skater',fit='cT',f=[(spin(r/4),y) for r in range(5) for y in range(0,360,45)],h=190,cols=8), 'board':dict(who='adult2',fit='cC',f=[(board(),18)],h=300),
 'walk-a':dict(who='female2',fit='cG',f=[(walk(i/10),90) for i in range(10)],h=190), 'walk-b':dict(who='adult3',fit='cE',f=[(walk(i/10),90) for i in range(10)],h=190), 'walk-c':dict(who='adultold',fit='cE',f=[(walk(i/10,16,10),90) for i in range(10)],h=190),
 'point':dict(who='female2',fit='cG',f=[(point(),12)],h=300), 'think':dict(who='adult3',fit='cE',f=[(think(),8)],h=300), 'cheer':dict(who='female',fit='cF',f=[(cheer(),0)],h=300),
 'talk':dict(who='adult2',fit='cC',f=[(talk(0),20),(talk(1),20)],h=300), 'sit-a':dict(who='female',fit='cF',f=[(sitw(),40)],h=260), 'sit-b':dict(who='adult3',fit='cE',f=[(sitw(1),-40)],h=260), 'sit-c':dict(who='child',fit='cK',f=[(sitw(),30)],h=220),
}
FIT['cB2']=dict(c=[B.suit('male_casualsuit04',(58,120,190)),B.sh('shoes05')])
FIT['cS']=dict(c=[B.suit('female_sportsuit01',(150,54,120)),B.sh('shoes02')])
WHO['skater']={**WHO['female'],'hair':'ponytail01'}
FIT['cT']=dict(c=[B.suit('male_casualsuit02',(150,54,120),(40,44,58)),B.sh('shoes03')])
def main(n):
    A=ACT[n]; o=dict(WHO[A['who']]); o['clothes']=FIT[A['fit']]['c']; o['shape']=json.loads(json.dumps(o['shape'])); V0=h.shape(o['shape']); J0=h.joints(V0); P=[]
    for fi,(Q,y) in enumerate(A['f']):
        if 'wt' in A: o['shape']['weight']=A['wt'][fi]; V0=h.shape(o['shape']); J0=h.joints(V0)
        V,_=h.skin(V0,Q,J0); T=h.rot((0,1,0),y); b=V[:N]@T.T; P.append((Q,T,V,b,b[:,1].min()))
    ax=0. if n=='spin' else None
    c=[0 if ax is not None else (b[:,0].max()+b[:,0].min())/2 if n[:4]!='push' and n!='pull' else b[:,0].max() for _,_,_,b,_ in P]
    if n=='push': L=lambda i:c[i]; x1=max(0,.0); W_=max(c[i]-P[i][3][:,0].min() for i in range(len(P))); lo,hi=-W_-.4,.35
    elif n=='pull': c=[b[:,0].min() for *_,b,_ in P]; W_=max(P[i][3][:,0].max()-c[i] for i in range(len(P))); lo,hi=-.35,W_+.4
    else: r=max(max(abs(P[i][3][:,0]-c[i])) for i in range(len(P)))+.35; lo,hi=-r,r
    H=max(b[:,1].max()-m for *_,b,m in P)+.75; H=round(H,3); ph=A['h']; pw=round((hi-lo)/H*ph); ims=[]
    for i,(Q,T,V,b,m) in enumerate(P):
        w=lambda v:np.stack([(v@T.T)[:,0]-c[i],(v@T.T)[:,1]-m,(v@T.T)[:,2]],1)
        sc=reset(); lights(); B.render_express[0]=dict(CALM); o['shape'].update({'weight':A['wt'][i]} if 'wt' in A else {}); person(o,Q,dict(CALM),w); f=OUT+f'{n}-{i}.png'; shoot(sc,f,(lo+hi)/2,H/2-.12,H,pw,ph,1.5); ims.append(Image.open(f).convert('RGBA').resize((pw,ph),Image.LANCZOS))
    cols=A.get('cols',len(ims)); R=Image.new('RGBA',(pw*cols,ph*math.ceil(len(ims)/cols)))
    for i,im in enumerate(ims): R.paste(im,((i%cols)*pw,(i//cols)*ph))
    D='/home/claude/testaolivier10-del.github.io/assets/course/people/'; R.save(D+f'act-{n}.webp',quality=82,method=6)
    # model units are decimetres-ish: height of the person / H gives the scale; ax: where the anchor (axis or hands) sits
    J=[h.joints(V) for _,_,V,_,_ in P]; info=dict(w=pw,h=ph,n=len(ims),cols=cols,x=round(-lo/(hi-lo),4),base=round(1-(.12-0+0)/H*1,4),body=round((V0[:N,1].max()-V0[:N,1].min())/H,4))
    hands=[]
    for i,(Q,T,V,b,m) in enumerate(P):
        k=J[i]['finger3-1.L____head']@T.T; hands.append([round((k[0]-c[i]-lo)/(hi-lo),3),round(1-((k[1]-m)+.12)/H,3)])
    info['hand']=hands if len(hands)<=10 else [hands[q*8] for q in range(5)]; json.dump(info,open(OUT+n+'.json','w')); print(n,json.dumps(info))
if __name__=='__main__':
    for n in sys.argv[1:]: main(n)
