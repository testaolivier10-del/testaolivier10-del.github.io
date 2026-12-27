# builds one posed person from the CC0 MakeHuman base mesh, targets, hair, clothes and skins, and renders it in Blender
import json, os, math, numpy as np
R='/home/claude/work/mh/'; MH=R+'makehuman/makehuman/data/'; WEB=R+'r_HumanGenWeb/data/'; SIM=R+'r_simgine/characters/visuals/make_human/items/'
def load_obj(p):
    v=[];vt=[];f=[];g='';G=[]
    for l in open(p):
        s=l.split()
        if not s: continue
        if s[0]=='v': v.append([float(x) for x in s[1:4]])
        elif s[0]=='vt': vt.append([float(x) for x in s[1:3]])
        elif s[0]=='g': g=s[1]
        elif s[0]=='f': f.append([tuple(int(i or 0)-1 for i in (t.split('/')+['0'])[:2]) for t in s[1:]]);G.append(g)
    return np.array(v),np.array(vt),f,G
BV,BT,BF,BG=load_obj(MH+'3dobjs/base.obj')
def target(rel):
    p=MH+'targets/'+rel+'.target'; idx=[];d=[]
    for l in open(p):
        if l[0]=='#' or not l.strip(): continue
        s=l.split(); idx.append(int(s[0])); d.append([float(x) for x in s[1:4]])
    return np.array(idx,int),np.array(d).reshape(-1,3)
def shape(o):
    V=BV.copy()
    def add(rel,w):
        if abs(w)<1e-4: return
        i,d=target(rel)
        if len(i): V[i]+=d*w
    g=o['gender']
    for age,wa in o['age'].items():
        for race,wr in o.get('race',{'caucasian':1}).items(): add(f'macrodetails/{race}-{g}-{age}',wa*wr)
        for m,wm in o.get('muscle',{'average':1}).items():
            for w,ww in o.get('weight',{'average':1}).items():
                add(f'macrodetails/universal-{g}-{age}-{m}muscle-{w}weight',wa*wm*ww)
                h=o.get('height',0)
                if h: add(f'macrodetails/height/{g}-{age}-{m}muscle-{w}weight-{"max" if h>0 else "min"}height',wa*wm*ww*abs(h))
                p=o.get('prop',0)
                if p and age!='baby': add(f'macrodetails/proportions/{g}-{age}-{m}muscle-{w}weight-{"ideal" if p>0 else "uncommon"}proportions',wa*wm*ww*abs(p))
    for rel,w in o.get('detail',{}).items(): add(rel,w)
    return V
def express(V,ex):
    V=V.copy()
    for rel,w in ex.items():
        i,d=target('expression/units/caucasian/'+rel); V[i]+=d*w
    return V
SK=json.load(open(MH+'rigs/default.mhskel')); WT=json.load(open(MH+'rigs/default_weights.mhw'))['weights']
def rot(axis,deg):
    a=np.array(axis,float);a/=np.linalg.norm(a);t=math.radians(deg);K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);return np.eye(3)+math.sin(t)*K+(1-math.cos(t))*K@K
def turn(a,b,d):
    u=(b-a)/np.linalg.norm(b-a);v=d/np.linalg.norm(d);c=np.cross(u,v);n=np.linalg.norm(c)
    return np.eye(3) if n<1e-6 else rot(c,math.degrees(math.atan2(n,u@v)))
def joints(V): return {k:V[ix].mean(0) for k,ix in SK['joints'].items()}
def skin(V,pose,J=None):
    """pose: {bone: [(axis, deg), ...]} in world axes about the bone's head; children follow"""
    J=J or joints(V); M={}
    def mat(b):
        if b in M: return M[b]
        bo=SK['bones'][b]; P=mat(bo['parent']) if bo['parent'] else np.eye(4)
        L=np.eye(4)
        if b in pose:
            q=pose[b]
            if isinstance(q,dict): Rm=turn(J[bo['head']],J[q['to']],np.linalg.inv(P[:3,:3])@np.array(q['dir'],float))
            else:
                Rm=np.eye(3)
                for ax,d in q: Rm=rot(ax,d)@Rm
            if isinstance(q,dict) and q.get('twist'): Rm=rot(np.linalg.inv(P[:3,:3])@np.array(q['dir'],float),q['twist'])@Rm
            h=J[bo['head']]; L[:3,:3]=Rm; L[:3,3]=h-Rm@h
        M[b]=P@L; return M[b]
    n=len(V);A=np.zeros((n,4,4));W=np.zeros(n)
    for b,ws in WT.items():
        m=mat(b)
        for i,w in ws: A[i]+=m*w; W[i]+=w
    ok=W>0; A[ok]/=W[ok,None,None]; A[~ok]=np.eye(4)
    H=np.c_[V,np.ones(n)]
    global LAST; LAST=A
    return np.einsum('nij,nj->ni',A,H)[:,:3], M
def proxy(folder,name,V):
    """a hair, clothes, eye or lash mesh, fitted to the body V"""
    d=folder; ob=None; refs=[];sc=[None]*3;mode=0;dele=set()
    fs=[x for x in os.listdir(d) if x.endswith('.mhclo')]; f=name+'.mhclo' if name+'.mhclo' in fs else fs[0]
    txt=open(d+'/'+f).read()
    if '\nverts' not in txt: mode=1
    for l in txt.splitlines():
        s=l.split()
        if not s or s[0][0]=='#': continue
        if s[0]=='obj_file': ob=s[1]
        elif s[0] in('x_scale','y_scale','z_scale'): sc['xyz'.index(s[0][0])]=(int(s[1]),int(s[2]),float(s[3]))
        elif s[0]=='verts': mode=1
        elif s[0]=='delete_verts': mode=2
        elif mode==1 and s[0].lstrip('-').isdigit():
            if len(s)==1: refs.append((int(s[0]),0,0,1,0,0,0,0,0))
            else: refs.append(tuple(int(x) for x in s[:3])+tuple(float(x) for x in s[3:9]))
        elif mode==2:
            k=0
            while k<len(s):
                if k+2<len(s) and s[k+1]=='-': dele.update(range(int(s[k]),int(s[k+2])+1)); k+=3
                else:
                    if s[k].isdigit(): dele.add(int(s[k]))
                    k+=1
    r=np.array(refs); S=np.array([abs(V[a][k]-V[b][k])/c if x else 1 for k,x in enumerate(sc) for a,b,c in [x or (0,0,1)]])
    ix=r[:,:3].astype(int); P=sum(V[ix[:,k]]*r[:,3+k:4+k] for k in range(3))+r[:,6:9]*S
    _,T,F,_=load_obj(d+'/'+ob)
    global REF; REF=(ix,np.clip(r[:,3:6],0,1))
    return P,T,F,dele
