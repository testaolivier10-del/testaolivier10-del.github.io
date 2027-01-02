# plain, unbranded, recoloured cloth from the CC0 clothes textures
import numpy as np, os
from PIL import Image
W='/home/claude/work/mh/r_HumanGenWeb/data/proxies/clothes/'; O='/home/claude/work/people/texc/'; os.makedirs(O,exist_ok=True)
TOPS={'male_casualsuit02':lambda x,y:(y<245)|(x>467),'male_casualsuit04':lambda x,y:y<235,'male_casualsuit06':lambda x,y:y<256,'female_casualsuit01':lambda x,y:(y<256)|((x>432)&(y>343)),'female_casualsuit02':lambda x,y:(y<243)|((x>446)&(y>343)),'female_sportsuit01':lambda x,y:(y<256)|((x>432)&(y>343))}
def make(suit,top,bot=None):
    p=O+f"{suit}-{'%02x%02x%02x'%tuple(top)}{'-%02x%02x%02x'%tuple(bot) if bot else ''}.png"
    if os.path.exists(p): return p
    a=np.array(Image.open(W+suit+'.webp').convert('RGB')).astype(float); H=a.shape[0]; yy,xx=np.mgrid[0:H,0:H]*600/H
    lum=a@[.3,.59,.11]; out=a.copy()
    if suit in TOPS:
        m=TOPS[suit](xx,yy)
        if suit=='male_casualsuit06': r=np.clip(lum/207,.8,1.05); r[((xx>110)&(xx<180)&(yy>66)&(yy<104))|((xx>260)&(xx<375)&(yy>70)&(yy<125))|((xx>435)&(xx<452)&(yy>90)&(yy<108))]=1
        else:
            base=np.array([42,88,146.]); d=np.abs(a-base).sum(-1); r=np.clip(lum/81,.7,1.25); r=np.where((a[...,0]>110)|(d>150),1,r)
            bx=(298,374,62,140) if suit[0]=='m' else (425,522,90,190); r=np.where((xx>bx[0])&(xx<bx[1])&(yy>bx[2])&(yy<bx[3]),np.roll(r,-int(H*(82 if suit[0]=='m' else 0)/600),0) if suit[0]=='m' else np.roll(r,int(H*105/600),1),r)
            dark=(a[...,2]<150)&(lum<62)&(a[...,2]>90); r=np.where(dark,.8,r)
        out[m]=(np.array(top)*r[...,None])[m]
        if bot: k=~m; out[k]=(np.array(bot)*(np.clip(lum/118,.45,1.2) if sum(bot)<420 else 1+(np.clip(lum/118,.6,1.2)-1)*.4)[...,None])[k]
    elif suit=='male_casualsuit01':
        blue=(a[...,2]-a[...,0]>28); m=blue&((xx<215)|(xx>420)|(yy<20)); r=lum/70; out[m]=(np.array(top)*r[...,None])[m]
        if bot: k=~m&(yy>0)&(xx>215)&(xx<425); out[k]=(np.array(bot)*(lum/70)[...,None])[k]
    elif suit=='male_casualsuit05':
        gr=(yy>70)&(yy<330)&(np.abs(a[...,0]-a[...,2])<22)&(lum>30)|((xx>345)&(yy>330)&(lum>25)&(np.abs(a[...,0]-a[...,2])<22))|((yy>40)&(yy<330)&(np.abs(a[...,0]-a[...,2])<30)&(a[...,1]>a[...,0])&(lum>22)); r=lum/72; out[gr]=(np.array(top)*r[...,None])[gr]
    Image.fromarray(out.clip(0,255).astype('uint8')).save(p); return p

def lids(p,w):
    """evens the skin of the eyelids, so a shut eye is not a dark patch"""
    import cv2, human as h
    o=O+f'lids-{os.path.basename(p)[:-4]}-{w}.png'
    if os.path.exists(o): return o
    a=cv2.imread(p); H,W_=a.shape[:2]; m=np.zeros((H,W_),'uint8')
    V=h.BV; moved=set()
    for s in('left','right'):
        i,d=h.target(f'expression/units/caucasian/eye-{s}-closure'); moved|=set(i[np.linalg.norm(d,axis=1)>.03].tolist())
    for f,g in zip(h.BF,h.BG):
        if g=='body' and all(i in moved for i,_ in f): cv2.fillPoly(m,[np.array([[h.BT[t][0]*W_,(1-h.BT[t][1])*H] for _,t in f]).astype(int)],255)
    ring=cv2.dilate(m,np.ones((31,31)))&~cv2.dilate(m,np.ones((9,9))); c=np.median(a[ring>0],0); k=cv2.GaussianBlur(m,(9,9),0)[...,None]/255*w
    cv2.imwrite(o,(a*(1-k)+(c*.95)*k).astype('uint8')); return o
