"""The psychology cast (assets/course/people/cast-<who>.webp): one person, one row of poses, all to one scale, with where the
   hands, head, shoulders and hips are, so a scene can put a phone in a hand. python3 cast.py who... ; reads FIT and WHO of build.py"""
import sys,json,math,numpy as np
import build as B, human as h, acts as T
from acts import leg,arm,bend
from build import WHO,FIT,CALM,N,curl
from render import reset,lights,person,shoot
from PIL import Image
SMILE={**CALM,'mouth-corner-puller':.55}; NEUT={**CALM,'mouth-corner-puller':0}
WORRY={'eyebrows-left-inner-up':1,'eyebrows-right-inner-up':1,'mouth-depression':.7,'eye-left-opened-up':.25,'eye-right-opened-up':.25}
ANGRY={'eyebrows-left-down':1,'eyebrows-right-down':1,'mouth-compression':.6,'mouth-depression':.4}
CRY={'eyebrows-left-inner-up':1,'eyebrows-right-inner-up':1,'mouth-open':.75,'eye-left-closure':.6,'eye-right-closure':.6,'mouth-depression':.7}
SHOUT={'eyebrows-left-down':.7,'eyebrows-right-down':.7,'mouth-open':.7}
def st(k=False): return B.hang(k)
def hold(k=False): Q=st(k); arm(Q,'L',(.2,-1,.22),(-.12,-.05,1),30); arm(Q,'R',(.2,-1,.18),(.1,-.12,1),30); return Q
def reach(k=False): Q=st(k); bend(Q,8); arm(Q,'L',(.22,-.45,.9),(0,.1,1),4); arm(Q,'R',(.22,-.5,.85),(.1,.05,1),4); return Q
def phone(k=False): Q=st(k); arm(Q,'L',(.2,-1,.3),(-.35,.62,.75),44); Q['neck01']=[((1,0,0),20)]; return Q
def cross(k=False):
    Q=st(k); arm(Q,'L',(.3,-.95,.34),(-1,.16,.42),16); arm(Q,'R',(.3,-.95,.34),(-1,.02,.62),16); return Q
def cane(k=False): Q=st(k); bend(Q,16); arm(Q,'L',(.3,-.95,.3),(.16,-.55,.75),50); return Q
def freeze(k=False): Q=st(k); arm(Q,'L',(.6,-.85,.3),(.5,-.1,.9),0); arm(Q,'R',(.6,-.85,.3),(.5,-.1,.9),0); return Q
def write(k=False): Q=B.sit(None); bend(Q,16); arm(Q,'L',(.25,-.75,.75),(-.3,.0,1),30); arm(Q,'R',(.25,-.75,.75),(-.25,.0,1),12); return Q
def sit(k=False): return B.sit(None)
def book(k=False): Q=B.sit(None); arm(Q,'L',(.2,-1,.35),(-.25,.3,1),30); arm(Q,'R',(.2,-1,.35),(-.25,.3,1),30); Q['neck01']=[((1,0,0),16)]; return Q
def floor(k=False):
    Q={}; 
    for s,m in (('L',1),('R',-1)): Q[f'upperleg01.{s}']={'to':f'lowerleg01.{s}____head','dir':(m*.42,-.02,1)}; Q[f'lowerleg01.{s}']={'to':f'foot.{s}____head','dir':(m*.1,-.03,1)}; Q[f'foot.{s}']=[]; arm(Q,s,(.35,-.9,.4),(-.1,-.25,1),20)
    return Q
def up(k=False): Q=st(k); arm(Q,'L',(.35,.1,1),(-.05,.55,1),10); arm(Q,'R',(.35,.1,1),(-.05,.55,1),10); return Q
P={'stand':(st,22,SMILE),'stand-w':(st,22,WORRY),'hold':(hold,28,SMILE),'reach':(reach,52,SMILE),'point':(lambda k:T.point(),14,NEUT),'phone':(phone,26,NEUT),'cross':(cross,18,ANGRY),'cane':(cane,30,SMILE),
 'freeze':(freeze,12,WORRY),'write':(write,62,NEUT),'sit':(sit,52,NEUT),'sit-w':(sit,52,WORRY),'book':(book,50,SMILE),'away':(st,165,NEUT),'floor':(floor,42,SMILE),'up':(up,48,CRY),'shout':(st,14,SHOUT)}
AD='stand stand-w hold reach point phone cross freeze write sit sit-w away shout'.split()
CAST={'adult':(AD+['book'],'adult','cB2'),'adult2':(AD,'adult2','cC'),'adult3':(AD,'adult3','cE'),'female':(AD,'female','cF'),'female2':(AD,'female2','cG'),
 'adultold':('stand stand-w hold sit sit-w book cane point'.split(),'adultold','cA'),'child':('stand hold write phone sit reach'.split(),'child','cK'),'toddler':('stand hold up away freeze floor'.split(),'toddler','cK'),'infant':(['floor'],'infant','cK')}
FIT['cB2']=dict(c=[B.suit('male_casualsuit04',(58,120,190)),B.sh('shoes05')])
def main(n):
    ps,who,fit=CAST[n]; kid=who in('child','girl','toddler','infant'); o=dict(WHO[who]); o['clothes']=FIT[fit]['c'] if who!='infant' else FIT['kblue']['c']; o['shape']=json.loads(json.dumps(o['shape'])); V0=h.shape(o['shape']); J0=h.joints(V0)
    S=V0[:N,1].max()-V0[:N,1].min(); F=[]
    for p in ps:
        fn,y,ex=P[p]; Q=fn(kid); V,_=h.skin(V0,Q,J0); R=h.rot((0,1,0),y); J={k:v@R.T for k,v in h.joints(V).items()}; b=V[:N]@R.T; cx=(J['upperleg01.L____head'][0]+J['upperleg01.R____head'][0])/2; F.append((p,Q,R,ex,b,J,cx,b[:,1].min()))
    lo=min((f[4][:,0]-f[6]).min() for f in F)-.35; hi=max((f[4][:,0]-f[6]).max() for f in F)+.35; H=max(f[4][:,1].max()-f[7] for f in F)+.8; ph=330 if n!='infant' else 230; pw=round((hi-lo)/H*ph); I={}; ims=[]
    for i,(p,Q,R,ex,b,J,cx,m) in enumerate(F):
        w=lambda v:np.stack([(v@R.T)[:,0]-cx,(v@R.T)[:,1]-m,(v@R.T)[:,2]],1)
        reset_=reset(); lights(); B.render_express[0]=dict(ex); person(o,Q,dict(ex),w); f=f'out/acts/cast-{n}-{p}.png'; shoot(reset_,f,(lo+hi)/2,H/2-.12,H,pw,ph,1.5); ims.append(Image.open(f).convert('RGBA').resize((pw,ph),Image.LANCZOS))
        g=lambda k:[round((J[k][0]-cx)/S,3),round((J[k][1]-m)/S,3)]   # shares of the standing height, y up from the floor
        hd=[q for q,wt in h.WT['head'] if wt>.6 and q<N]; hb=b[hd]; I[p]=[i,g('finger3-1.L____head'),g('finger3-1.R____head'),[round(((hb[:,0].max()+hb[:,0].min())/2-cx)/S,3),round((hb[:,1].max()+hb[:,1].min())/2/S-m/S,3),round((hb[:,1].max()-hb[:,1].min())/2/S,3)],round((J['upperarm01.L____head'][1]-m)/S,3),round((J['upperleg01.L____head'][1]-m)/S,3)]
    X=Image.new('RGBA',(pw*len(ims),ph))
    for i,im in enumerate(ims): X.paste(im,(i*pw,0))
    X.save(f'/home/claude/testaolivier10-del.github.io/assets/course/people/cast-{n}.webp',quality=82,method=6); json.dump(dict(w=pw,h=ph,x=round(-lo/(hi-lo),4),s=round(H/S,4),H=round(H,2),p=I),open(f'out/acts/cast-{n}.json','w'),separators=(',',':')); print('OK',n,pw,ph)
if __name__=='__main__':
    for n in sys.argv[1:]: main(n)
