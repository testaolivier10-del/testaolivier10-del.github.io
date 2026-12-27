import sys,os,json,cv2; from render import *; from render import _w as render_w; import tex
from scipy.interpolate import PchipInterpolator as Pc
from PIL import Image
OUT='/home/claude/work/people/out/'; os.makedirs(OUT,exist_ok=True)
S=float(os.environ.get('SC','1.7')); N=13380
CALM={'eyebrows-left-inner-up':.55,'eyebrows-right-inner-up':.55,'eyebrows-left-up':.25,'eyebrows-right-up':.25,'mouth-corner-puller':.18,'eye-left-opened-up':.12,'eye-right-opened-up':.12}
sk=lambda n:h.WEB+'skins/'+n+'.jpg'
KID=dict(lash=False,skin=tex.lids(sk('young_caucasian_male'),.8),brow='eyebrow010',browtint=('SCREEN',(.25,.18,.12),1))
WHO={
 'adult':dict(shape={'gender':'male','age':{'young':1},'muscle':{'average':.75,'max':.25},'weight':{'average':1},'prop':.6},skin=tex.lids(sk('young_caucasian_male'),.35),hair='short02',eye='brown',cloth=(.035,.10,.25)),
 'adultold':dict(shape={'gender':'male','age':{'young':.35,'old':.65},'weight':{'average':.75,'max':.25},'prop':.6},skin=sk('old_caucasian_male'),hair='short04',hairtint=('SCREEN',(.5,.5,.5),1),eye='blue',brow='eyebrow006',browtint=('SCREEN',(.45,.45,.45),1),cloth=(.12,.14,.18)),
 'female':dict(shape={'gender':'female','age':{'young':1},'race':{'caucasian':.5,'asian':.5},'weight':{'average':1},'prop':.6},skin=sk('young_asian_female'),hair='long01',eye='brown',brow='eyebrow010',cloth=(.10,.04,.2)),
 'femaleold':dict(shape={'gender':'female','age':{'young':.4,'old':.6},'weight':{'average':.8,'max':.2},'prop':.6},skin=sk('old_caucasian_female'),hair='ponytail01',hairtint=('SCREEN',(.42,.41,.40),1),eye='green',brow='eyebrow010',browtint=('SCREEN',(.4,.4,.4),1),cloth=(.10,.04,.2)),
 'adult2':dict(shape={'gender':'male','age':{'young':1},'race':{'african':1},'muscle':{'average':.7,'max':.3},'weight':{'average':1},'prop':.6},skin=sk('young_african_male'),hair='afro01',eye='brown',brow='eyebrow001',cloth=(.035,.10,.25)),
 'female2':dict(shape={'gender':'female','age':{'young':1},'race':{'african':1},'weight':{'average':1},'prop':.6},skin=sk('young_african_female'),hair='braid01',hairtint=('MULTIPLY',(.45,.36,.32),1),eye='brown',brow='eyebrow010',cloth=(.10,.04,.2)),
 'adult3':dict(shape={'gender':'male','age':{'young':1},'race':{'asian':1},'weight':{'average':1},'prop':.6},skin=sk('young_asian_male'),hair='short04',eye='brown',brow='eyebrow001',cloth=(.035,.10,.25)),
 'child':dict(shape={'gender':'male','age':{'child':.8,'baby':.2},'weight':{'average':1}},hair='short02',hairtint=('MULTIPLY',(1,.8,.6),1),eye='brown',cloth=(.05,.09,.2),**KID),
 'girl':dict(shape={'gender':'female','age':{'child':.8,'baby':.2},'weight':{'average':1}},hair='long01',hairtint=('SCREEN',(.16,.11,.06),1),eye='brown',cloth=(.05,.09,.2),**KID),
 'toddler':dict(shape={'gender':'female','age':{'child':.25,'baby':.75},'race':{'caucasian':.7,'african':.3},'weight':{'average':1}},hair='short02',hairtint=('MULTIPLY',(.8,.6,.45),1),eye='brown',cloth=(.06,.12,.24),**KID),
 'infant':dict(shape={'gender':'male','age':{'baby':1},'weight':{'average':1}},eye='blue',cloth=(.8,.8,.78),**KID),
}
def suit(n,top,bot=None,**k): return dict(name=n,tex=tex.make(n,top,bot),**k)
TOPONLY=lambda uv:uv[1]>1-250/600 or uv[0]>470/600
def sh(n): return dict(name=n)
FIT={
 'cA':dict(c=[suit('male_casualsuit01',(126,164,206),(66,74,92)),sh('shoes01')]), 'cB':dict(c=[suit('male_casualsuit04',(222,120,62)),sh('shoes05')]), 'cC':dict(c=[suit('male_casualsuit04',(70,128,110)),sh('shoes05')]),
 'cD':dict(c=[suit('male_casualsuit02',(120,96,160)),sh('shoes03')]), 'cE':dict(c=[suit('male_casualsuit01',(206,196,172),(66,74,92)),sh('shoes01')]), 'cJ':dict(c=[suit('male_casualsuit05',(48,54,66)),sh('shoes03')]),
 'cF':dict(c=[suit('female_casualsuit01',(196,104,130)),sh('shoes02')]), 'cG':dict(c=[suit('female_casualsuit01',(232,178,70)),sh('shoes02')]), 'cH':dict(c=[suit('male_casualsuit02',(80,150,150),(58,66,84)),sh('shoes03')]),
 'cK':dict(c=[suit('male_casualsuit04',(84,150,210)),sh('shoes05')]), 'cL':dict(c=[suit('male_casualsuit04',(214,92,110)),sh('shoes05')]), # an outfit: its clothes, whether the briefs show, and shoes
 'cW':dict(c=[suit('male_casualsuit04',(250,250,250)),sh('shoes05')]), 'cM':dict(c=[suit('male_casualsuit04',(0,255,0)),sh('shoes05')]), 'cX':dict(c=[suit('female_casualsuit01',(250,250,250)),sh('shoes02')]), 'cY':dict(c=[suit('female_casualsuit01',(0,255,0)),sh('shoes02')]), 'cP':dict(c=[dict(name='male_worksuit01'),sh('shoes03')]),
 'base':dict(c=[],briefs=1),
 'jacket':dict(c=[suit('male_casualsuit05',(48,54,66)),dict(name='shoes03')]),
 'olive':dict(c=[suit('male_casualsuit05',(84,98,66)),dict(name='shoes03')]),
 'tee':dict(c=[suit('male_casualsuit04',(70,128,110))]),
 'tee-red':dict(c=[suit('male_casualsuit04',(152,74,58))]),
 'tee-blue':dict(c=[suit('male_casualsuit04',(92,130,170))]),
 'tee-gold':dict(c=[suit('male_casualsuit04',(222,172,62))]),
 'hoodie':dict(c=[suit('male_casualsuit02',(98,106,118)),dict(name='shoes05')]),
 'pjs':dict(c=[suit('male_casualsuit02',(150,188,226),(120,150,190))]),
 'shirt':dict(c=[suit('male_casualsuit01',(126,164,206),(66,74,92))]),
 'shirt-tan':dict(c=[suit('male_casualsuit01',(206,196,172),(66,74,92))]),
 'flannel':dict(c=[dict(name='male_casualsuit03')]),
 'work':dict(c=[dict(name='male_worksuit01')]),
 'gym':dict(c=[suit('male_casualsuit04',(196,70,58),uv=lambda uv:uv[1]>1-245/600)],briefs=1),
 'jeans':dict(c=[suit('male_casualsuit04',(70,128,110),uv=lambda uv:uv[1]<=1-245/600)]),
 'run':dict(c=[suit('male_casualsuit04',(56,142,204),uv=lambda uv:uv[1]>1-245/600)],briefs=1),
 'fjeans':dict(c=[suit('female_casualsuit01',(86,134,186))]),
 'frose':dict(c=[suit('female_casualsuit01',(196,104,130))]),
 'fviolet':dict(c=[suit('female_casualsuit01',(134,108,186))]),
 'fshorts':dict(c=[suit('female_casualsuit02',(230,130,160))]),
 'fsport':dict(c=[suit('female_sportsuit01',(196,70,58))]),
 'fknit':dict(c=[suit('male_casualsuit02',(150,164,178),(58,66,84))]),
 'flilac':dict(c=[suit('male_casualsuit02',(176,140,200),(74,82,104))]),
 'fgown':dict(c=[suit('male_casualsuit02',(190,204,232),(176,190,222))]),
 'fteal':dict(c=[suit('male_casualsuit02',(70,146,142),(58,66,84))],preg=1),
 'ktee':dict(c=[suit('male_casualsuit04',(230,172,56))]),
 'kpjs':dict(c=[suit('male_casualsuit02',(236,176,196),(224,160,182))]),
 'kblue':dict(c=[suit('male_casualsuit02',(140,182,222),(120,160,204))]),
 'kgreen':dict(c=[suit('male_casualsuit02',(176,214,198),(168,206,190))]),
 'kswim':dict(c=[suit('male_casualsuit04',(226,92,116),uv=lambda uv:uv[1]>1-245/600)],briefs=1),
}
THIGH=set(np.where(h.BV[:,1]<-.95+.62*np.abs(h.BV[:,0]))[0])
def legs(kid): 
    Q={}
    for s,m in (('L',1),('R',-1)): Q[f'upperleg01.{s}']={'to':f'lowerleg01.{s}____head','dir':(m*(.0 if kid else -.02),-1,0)}; Q[f'foot.{s}']=[((1,0,0),30)]
    return Q
def hang(kid):
    Q=legs(kid)
    for s,m in (('L',1),('R',-1)):
        Q[f'upperarm01.{s}']={'to':f'lowerarm01.{s}____head','dir':(m*(.24 if kid else .2),-1,-.03)}; Q[f'lowerarm01.{s}']={'to':f'wrist.{s}____head','dir':(m*(.2 if kid else .15),-1,.14)}; Q[f'wrist.{s}']=[((0,1,0),m*-8)]; curl(Q,s,9)
    return Q
def curl(Q,s,a):
    for n in '2345':
        for j in '123': Q[f'finger{n}-{j}.{s}']=[((1,0,0),-a)]
def armsat(kid,r,l,V,ps_=''):
    """arms by the pictures' own elbow and wrist points (px of the 480 wide figure, r = the viewer's left)"""
    Q=hang(kid); J=h.joints(V); k=PXK
    for s,p in (('R',r),('L',l)):
        a=J[f'upperarm01.{s}____head']; A=np.array([240+a[0]*k,214.]); 
        for b,(q0,q1),t in ((f'upperarm01.{s}',(None,p[0]),f'lowerarm01.{s}____head'),(f'lowerarm01.{s}',(p[0],p[1]),f'wrist.{s}____head')):
            L=np.linalg.norm(J[t]-J[SK_[b]['head']])*k; o=A if q0 is None else np.array(q0,float); d=np.array(q1,float)-o; z=max(L*L-d@d,(.14*L)**2)**.5; Q[b]={'to':t,'dir':(d[0],-d[1],z)}
        Q[f'wrist.{s}']=[]
        if ps_ in('flex','ext'): curl(Q,s,38)
    return Q
SK_=h.SK['bones']; PXK=64
def side(V,r):
    """on the side (recovery), the profile turned to the viewer's right"""
    Q={}
    Q['spine03']=[((1,0,0),8)]; Q['neck01']=[((1,0,0),6)]
    Q['upperleg01.R']={'to':'lowerleg01.R____head','dir':(-.05,-.75,1)}; Q['lowerleg01.R']={'to':'foot.R____head','dir':(-.05,-1,-.75)}
    Q['upperleg01.L']={'to':'lowerleg01.L____head','dir':(.02,-1,.28)}; Q['lowerleg01.L']={'to':'foot.L____head','dir':(0,-1,-.12)}
    Q['upperarm01.L']={'to':'lowerarm01.L____head','dir':(-.02,-.9,.8)}; Q['lowerarm01.L']={'to':'wrist.L____head','dir':(-.05,-.05,1)}
    Q['upperarm01.R']={'to':'lowerarm01.R____head','dir':(-.05,-.9,.55)}; Q['lowerarm01.R']={'to':'wrist.R____head','dir':(.1,1,.55)}
    for s in 'LR': Q[f'foot.{s}']=[((1,0,0),25)]; curl(Q,s,12)
    return Q
def sit(V,trip=0):
    Q={}
    if trip: Q['spine04']=[((1,0,0),12)]; Q['spine02']=[((1,0,0),10)]; Q['neck01']=[((1,0,0),-12)]
    for s,m in (('L',1),('R',-1)):
        Q[f'upperleg01.{s}']={'to':f'lowerleg01.{s}____head','dir':(m*.18,-.06,1)}; Q[f'lowerleg01.{s}']={'to':f'foot.{s}____head','dir':(m*.02,-1,.05)}
        if trip: Q[f'upperarm01.{s}']={'to':f'lowerarm01.{s}____head','dir':(m*.34,-1,.42)}; Q[f'lowerarm01.{s}']={'to':f'wrist.{s}____head','dir':(m*-.25,-.62,.8)}
        else: Q[f'upperarm01.{s}']={'to':f'lowerarm01.{s}____head','dir':(m*.2,-1,.12)}; Q[f'lowerarm01.{s}']={'to':f'wrist.{s}____head','dir':(m*-.22,-.42,1)}
        curl(Q,s,14)
    return Q
def baby(V,t):
    """a newborn on a warmer: t 2 flexed (arms up by the face, legs drawn up), 1 some flexion, 0 limp"""
    Q={}; U={2:((.75,.0,.45),(-.12,1,.3),(1,.02,.75),(-.35,-.95,-.25)),1:((.8,-.55,.3),(.1,-.3,.9),(.75,-.65,.5),(-.12,-1,-.1)),0:((.85,-.75,-.1),(.6,-1,.05),(.42,-1,.05),(.22,-1,0))}[t]
    for s,m in (('L',1),('R',-1)):
        d=lambda v:(m*v[0],v[1],v[2])
        Q[f'upperarm01.{s}']={'to':f'lowerarm01.{s}____head','dir':d(U[0])}; Q[f'lowerarm01.{s}']={'to':f'wrist.{s}____head','dir':d(U[1])}
        Q[f'upperleg01.{s}']={'to':f'lowerleg01.{s}____head','dir':d(U[2])}; Q[f'lowerleg01.{s}']={'to':f'foot.{s}____head','dir':d(U[3])}; curl(Q,s,{2:34,1:20,0:8}[t])
        Q[f'foot.{s}']=[((1,0,0),20)]
    return Q
POSES={'obey':(([112,380],[150,250]),([368,380],[384,560])),'local':(([148,360],[236,262]),([368,380],[384,560])),'withd':(([112,380],[96,560]),([380,360],[322,452])),
 'flex':(([122,368],[196,290]),([358,368],[284,290])),'ext':(([128,380],[118,560]),([352,380],[362,560])),'held':(([128,300],[150,318]),([352,300],[330,318])),'drift':(([128,300],[150,318]),([366,366],[372,470]))}
EYES={'closed':{'eye-left-closure':1,'eye-right-closure':1},'half':{'eye-left-closure':.5,'eye-right-closure':.5}}
MOUTH={'talk':{'mouth-open':.4,'mouth-corner-puller':0},'smile':{'mouth-corner-puller':1.0,'mouth-part-later':.35},'droop':{'droop':1}}
FULL={'grim':{'eye-left-closure':.72,'eye-right-closure':.72,'eyebrows-left-down':.7,'eyebrows-right-down':.7,'eyebrows-left-inner-up':0,'eyebrows-right-inner-up':0,'mouth-retraction':.75,'mouth-part-later':.4,'nose-compression':.4}}
def express(V,ex):
    ex=dict(ex); dr=ex.pop('droop',0); V=h.express(V,ex)
    if dr:
        for rel,w,sd in (('mouth-corner-puller',.9,-1),('mouth-depression',.9,1),('mouth-depression-retraction',.5,1)):
            i,d=h.target('expression/units/caucasian/'+rel); g=np.clip(h.BV[i,0]*sd/.35+.35,0,1); V[i]+=d*(w*g)[:,None]
    return V
# front points of the trunk, read off the plain man once: name -> vertex
VA=h.shape(WHO['adult']['shape'])
def vid(x,y,front=1):
    b=VA[:N]; d=np.hypot(b[:,0]-x,b[:,1]-y); c=np.where(d<.16)[0]; return int(c[np.argmax(b[c,2]*front)]) if len(c) else int(np.argmin(d))
PT={'sternalNotch':vid(0,6.35),'sternalAngle':vid(0,5.85),'xiphoid':vid(0,4.1),'umbilicus':vid(0,2.42),'pubis':vid(0,.55),'midaxR':vid(-1.45,4.3,0),'midaxL':vid(1.45,4.3,0),'acromionR':vid(-1.95,6.35),'acromionL':vid(1.95,6.35),'clavicleMidR':vid(-.95,6.5),'clavicleMidL':vid(.95,6.5),'asisR':vid(-1.1,1.75),'asisL':vid(1.1,1.75),'heartApex':vid(.85,4.3)}
JAW=[i for i,w in h.WT['jaw'] if w>.5 and i<N]
def trace(mask,eps=.7,minA=60):
    m=(mask>0).astype('uint8')*255; m=cv2.GaussianBlur(m,(5,5),0)>127; cs,_=cv2.findContours(m.astype('uint8'),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); d=''
    for c in cs:
        if cv2.contourArea(c)<minA: continue
        a=cv2.approxPolyDP(c,eps,True)[:,0]; d+='M'+'L'.join(f'{x} {y}' for x,y in a)+'Z'
    return d
def raster(P,F,w,hh):
    m=np.zeros((hh,w),'uint8')
    for f in F: cv2.fillConvexPoly(m,cv2.convexHull(P[f].astype('float32')).astype(int),255)
    return m
def main(spec):
    """spec: who-outfit[-pose][-back]"""
    part=spec.split('.'); who,fit=part[0],part[1]; ps=part[2] if len(part)>2 else 'hang'; o=dict(WHO[who]); K=FIT[fit]; kid=who in('child','girl','toddler','infant')
    o['clothes']=K['c']; o['shape']=json.loads(json.dumps(o['shape']))
    if K.get('preg'): o['shape']['detail']={'stomach/stomach-pregnant-incr':1}
    back=ps=='back'; face=ps=='hang' and spec in('adult.base','adultold.base','female.base','femaleold.base','child.ktee','girl.ktee','toddler.ktee','infant.kgreen')
    V0=h.shape(o['shape']); J0=h.joints(V0)
    pose=hang(kid) if ps in('hang','back') else side(V0,1) if ps=='side' else sit(V0) if ps=='sit' else sit(V0,1) if ps=='trip' else baby(V0,int(ps[2])) if ps[:2]=='nb' else armsat(kid,*POSES[ps],V0,ps)
    turn=None
    if back: turn=h.rot((0,1,0),180)
    if ps=='side': turn=h.rot((0,1,0),82)
    if ps in('sit','trip'): turn=h.rot((1,0,0),9)@h.rot((0,1,0),36)
    o['turn']=turn
    PV,_=h.skin(V0,pose,J0); body0=PV[:N]
    if turn is not None: c=PV[:N].mean(0); PV=(PV-c)@turn.T+c
    b=PV[:N]; free=ps in('side','sit','trip')
    top=b[:,1].max(); bot=b[:,1].min(); head=26 if not free else 30
    # px per unit: feet at 1192, the skull's top a little under the frame's top (the hair stands over it)
    ty=20; k=(1192-ty)/(top-bot); y=lambda v:ty+(top-v)*k; J=h.joints(PV)
    if free:
        w=int((b[:,0].max()-b[:,0].min())*k+60); mid=(b[:,0].max()+b[:,0].min())/2; cx=w/2; G=lambda v:v
    else:
        mid=0; w=780 if ps[:2]=='nb' else {'child':530,'girl':530,'toddler':548,'infant':560}.get(who,480); cx=w/2
        VH=h.skin(V0,hang(kid),J0)[0] if ps!='hang' else PV; hJ=h.joints(VH); bt=VH[:N,1].max(); yy=lambda v:ty+(bt-v)*k
        if ps not in('hang','back'): k=(1192-ty)/(bt-VH[:N,1].min()); top=bt
        inner=VH[:N][(np.abs(VH[:N,0])<.02)&(VH[:N,1]<hJ['upperleg01.L____head'][1]+.3)]; cr=yy(inner[:,1].min()); kn=yy(hJ['lowerleg01.L____head'][1])-8
        if kid: G=lambda v:v
        else:
            src=[-60,ty,yy(VH[JAW,1].min()),yy(VH[PT['sternalNotch'],1]),yy(VH[PT['umbilicus'],1]),cr,kn,1192,1260]; dst=[-60,ty,154,206,450,cr*.5+714*.5,kn*.5+912*.5,1192,1260]; G=Pc(src,dst)
    X=lambda v:cx+(v-mid)*k
    def px(v): return np.stack([X(v[:,0]),G(y(v[:,1]))],1)
    def warp(v): return np.stack([(X(v[:,0])-cx)/50,(600-G(y(v[:,1])))/50,v[:,2]*k/50],1)
    HH=1200
    def scene(ex):
        sc=reset(); lights(); global _ex; import human
        o2=o; keepx=human.express; 
        render_express[0]=ex
        V,keep,out=person(o2,pose,ex,warp)
        if K.get('briefs'):
            hipy=np.mean([V[PT['asisL']][1],V[PT['asisR']][1]]); cry=(600-G(cr))/50; wa=hipy-.15 if not kid else hipy+(.9 if ps[:2]=='nb' else 0); hem=cry-(.9 if who.startswith('adult') else .35 if not kid else .5)
            garment(V,lambda q:wa+.7>q[1]>hem-1.2,o['cloth'],[((0,wa,0),(0,1,0)),((0,hem,0),(0,-1,0))] if ps[:2]!='nb' else [((0,wa,0),(0,1,0))],'shorts',skip=THIGH if ps[:2]=='nb' else ())
        if fit=='base' and who.startswith('female'):
            ch=V[8451][1]; garment(V,lambda q:ch-1.9<q[1]<ch+2,o['cloth'],[((0,ch-.85,0),(0,-1,0)),((0,ch+1.0,0),(0,1,0))],'bra')
        return sc,V,keep,out
    def cam(sc,p,x0,y0,ww,hh): shoot(sc,p,(x0+ww/2-cx)/50,(600-y0-hh/2)/50,hh/50,ww,hh,S)
    name=spec.replace('.','-').replace('-hang','')
    sc,V,keep,out=scene({**CALM,**(EYES['closed'] if ps=='side' or ps[:2]=='nb' else {})})
    if not os.environ.get('NOR'): cam(sc,OUT+name+'.png',0,0,w,HH)
    im=np.array(Image.open(OUT+name+'.png').resize((w,HH),Image.LANCZOS)); al=im[...,3]>110
    P2=np.stack([V[:,0]*50+cx,600-V[:,1]*50],1)
    skinm=raster(P2,[[i for i,_ in f] for f in keep],w,HH)
    cov=np.zeros_like(skinm)
    for nm,p,T,F,m in out:
        if nm in('eyebrows','eyelashes','eyes','teeth'): continue
        q=np.stack([p[:,0]*50+cx,600-p[:,1]*50],1); cov|=raster(q,[[i for i,_ in f] for f in F],w,HH)
    if K.get('briefs'):
        wa_=int(600-50*(np.mean([V[PT['asisL']][1],V[PT['asisR']][1]])-(.15 if not kid else 0))); r=slice(wa_,int(G(cr)+(45 if who.startswith('adult') else 18))); c0=int(cx); half=int(abs(P2[PT['asisL'],0]-P2[PT['asisR'],0])*.95); cov[r,c0-half:c0+half]=255
    if kid or fit!='base': pass
    skinm[cov>0]=0; skinm[~al]=0; skinm=cv2.morphologyEx(skinm,cv2.MORPH_OPEN,np.ones((3,3)))
    r1=lambda a:[round(float(z),1) for z in a]
    lm={n:r1(P2[i]) for n,i in PT.items()}; q=JAW; lm['chin']=r1(P2[q][np.argmax(P2[q][:,1])]) 
    if not free: lm['chin'][0]=cx
    JV=h.joints(V); j=lambda n:np.array([JV[n][0]*50+cx,600-JV[n][1]*50])
    eL,eR=j('eye.L____head'),j('eye.R____head'); mo=(j('oris05____tail')+j('oris01____tail'))/2 if 'oris05____tail' in JV else None
    lm['mouth']=r1(mo); lm['eye']=r1((eL+eR)/2); lm['eyeR']=r1(eR); lm['eyeL']=r1(eL)
    for s in 'RL': lm['hip'+s]=r1(j(f'upperleg01.{s}____head')); lm['knee'+s]=r1(j(f'lowerleg01.{s}____head')); lm['foot'+s]=r1(j(f'foot.{s}____head')); lm['toe'+s]=r1(j(f'toe1-2.{s}____tail')); lm['hand'+s]=r1(j(f'finger3-1.{s}____head')); lm['wrist'+s]=r1(j(f'wrist.{s}____head')); lm['elbow'+s]=r1(j(f'lowerarm01.{s}____head')); lm['shoulder'+s]=r1(j(f'upperarm01.{s}____head'))
    hd=[i for i,wt in h.WT['head'] if wt>.6 and i<N]; hx=P2[hd]; hw=(np.percentile(hx[:,0],97)-np.percentile(hx[:,0],3))/2*.94
    def anc(pt,rad): return r1([pt[0],pt[1],rad])
    hy=(lm['mouth'][1]-.64*lm['chin'][1])/.36; legr=(k/64)*(37 if not kid else 30)
    A={'head':anc([lm['eye'][0],hy],hw),'simHead':anc([lm['eye'][0],hy],hw),'simNeck':anc(j('neck02____head'),hw*.62),'upper':anc((np.array(lm['sternalNotch'])+lm['xiphoid'])/2,hw*2),'lower':anc((np.array(lm['xiphoid'])+lm['pubis'])/2,hw*2.1),'simAbdomen':anc(lm['umbilicus'],hw*2.1),'genitals':anc(lm['pubis'],12)}
    for side_,s in (('R','R'),('L','L')):
        kk=np.array(lm['knee'+s]); hh2=np.array(lm['hip'+s]); A['leg'+side_]=anc(hh2+(kk-hh2)*.82,legr); A['simLeg'+side_]=anc(kk,legr*.96); A['arm'+side_]=anc(lm['elbow'+s],legr*.76)
    # the old data names a side by the viewer's: armL is on the left of the picture
    if not free: A['armL'],A['armR']=A['armR'],A['armL']; A['legL'],A['legR']=A['legR'],A['legL']; A['simLegL'],A['simLegR']=A['simLegR'],A['simLegL']
    D={'src':f'people/{name}.webp','w':w,'h':HH,'outline':trace(al*255),'hitOutline':trace(cv2.dilate((al*255).astype('uint8'),np.ones((37,37))),2),'skinOutline':trace(skinm,.8,30),'landmarks':lm,'anchors':A,'lines':{'groinY':round(float(G(cr)),1) if not free else lm['pubis'][1]},'person':1}
    if free: D['pose']=ps
    if fit in('base','ktee') and ps in('hang','back'):
        aset=set(np.where(WARM>.5)[0]); allF=[f for f,g in zip(h.BF,h.BG) if g=='body']; R={}; full=al.astype('uint8')*255; Y,XX=np.mgrid[0:HH,0:w]
        arm={}
        for s,sg in (('armL',-1),('armR',1)):
            m=raster(P2,[[i for i,_ in f] for f in allF if all(i in aset for i,_ in f) and np.sign(V[f[0][0]][0])==sg],w,HH); arm[s]=cv2.dilate(m,np.ones((13,13)))&full
        # beside the arms the sleeve's outer edge belongs to the arm too
        ax=abs(lm['midaxL'][0]-cx)+4
        for s,sg in (('armL',-1),('armR',1)): out_=((XX-cx)*sg>ax)&(Y>lm['acromionL'][1])&(Y<lm['handL'][1]+90)&(full>0)&((XX-cx)*sg>ax+(Y-lm['acromionL'][1])*.02)&(Y<lm['pubis'][1]*1.2)&(arm[s]>0); arm[s]=np.where(out_|(arm[s]>0),255,0).astype('uint8')
        rest=full.copy(); rest[(arm['armL']>0)|(arm['armR']>0)]=0
        neck=lm['chin'][1]+(lm['sternalNotch'][1]-lm['chin'][1])*.45; zs=lm['xiphoid'][1]+(lm['umbilicus'][1]-lm['xiphoid'][1])*.35; gy=float(G(cr)); asy=lm['asisL'][1]+10; asx=abs(lm['asisL'][0]-cx)*1.25
        fold=gy-(gy-asy)*np.clip(np.abs(XX-cx)/asx,0,1); gen=(np.abs(XX-cx)<13)&(Y>gy-34)&(Y<gy+8)
        cut=lambda m:trace(np.where(m&(rest>0),255,0).astype('uint8'),1.2,200)
        R={'head':cut(Y<neck),'upper':cut((Y>=neck)&(Y<zs)),'lower':cut((Y>=zs)&(Y<fold)&~gen),'genitals':cut(gen),'legL':cut((Y>=fold)&(XX<cx)&~gen),'legR':cut((Y>=fold)&(XX>=cx)&~gen),'armL':trace(arm['armL'],1.2,200),'armR':trace(arm['armR'],1.2,200)}
        D['regions']=R
        A['head']=[cx,(ty+lm['chin'][1])/2,hw]; A['genitals']=[cx,gy-14,12]
        for q in ('L','R'): A['leg'+q][0]=float(lm['knee'+('R' if (q=='L')!=back else 'L')][0]); A['arm'+q]=anc(lm['elbow'+('R' if (q=='L')!=back else 'L')],30)
    if back or free and ps=='side': pass
    if face and not os.environ.get('NOR'):
        ew=eL[0]-eR[0]; mx=(eL[0]+eR[0])/2; ey=(eL[1]+eR[1])/2
        eb=[mx-ew*1.05,ey-ew*.62,ew*2.1,ew*1.02]; mb=[mx-ew*.95,ey+ew*.42,ew*1.9,lm['chin'][1]-ey-ew*.42+4]; fb=[mx-ew*1.05,ey-ew*.62,ew*2.1,lm['chin'][1]-ey+ew*.62+4]
        fc={}
        for grp,bx in ((EYES,eb),(MOUTH,mb),(FULL,fb)):
            bx=[int(round(z)) for z in bx]
            for n,e in grp.items():
                ex=dict(CALM); ex.update(e); sc,*_=scene(ex); f=OUT+f'{who}-face-{n}.png'; cam(sc,f,*bx); a=np.array(Image.open(f)).astype(float); H_,W_=a.shape[:2]; fe=8*S; gx=np.minimum(np.arange(W_),np.arange(W_)[::-1])/fe; gy=np.minimum(np.arange(H_),np.arange(H_)[::-1])/fe; a[...,3]*=np.clip(gx,0,1)[None]*np.clip(gy,0,1)[:,None]; Image.fromarray(a.astype('uint8')).save(f); fc[n]=bx
        D['face']=fc; 
    if os.environ.get('NOR'):
        o0=json.load(open(OUT+name+'.json')); D['face']=o0.get('face',{})
    json.dump(D,open(OUT+name+'.json','w'))
render_express=[None]
import render as _r
_r.h.express_orig=_r.h.express
if __name__=='__main__':
    o_=h.express
    def ex2(V,ex):
        h.express=o_
        try: return express(V,ex)
        finally: h.express=ex2
    h.express=ex2
    for s in sys.argv[1:]: main(s)
