import sys; sys.path.insert(0,'/tmp/m/pipeline/thumbpro')
import thumbpro as T
from PIL import Image,ImageEnhance
LIL=(156,143,224); GRN=(140,200,110)
def base(bg,col,b):
    c=T.background(bg,focus=(.5,.5),zoom=1.05,blur=14,dark=.62,tint=col,tint_amt=.62,burst=b,burst_col=tuple(int(x*.9) for x in col)); T.top_shade(c,820,170); return c
def geck(v):
    c=base('g_bgG.png',LIL,(540,1130))
    if v=='a':
        s,p=T.subject('g_hA.png',1330,glow=LIL,glow_r=44); T.paste(c,s,540-s.width/2,470-p+30)
        T.text_line(c,'GECKO VS',540,170,215); T.text_line(c,'TEFLON',540,400,215,box=T.YELLOW)
        T.arrow(c,(945,1190),(935,1560),bend=-.22,w=30)
    else:
        s,p=T.subject('g_hB.png',1090,glow=LIL,glow_r=44); T.paste(c,s,560-s.width/2,640-p)
        T.text_line(c,'HANGING BY',540,170,200); T.text_line(c,'ONE TOE?',540,390,200,box=T.YELLOW)
        T.arrow(c,(250,1560),(330,1330),bend=.2,w=28)
    T.pill(c,'ORGO',LIL,y=70); T.mark(c); T.save(c,f'gecko_{v}.png')
def fro(v):
    c=base('f_bgF.png',GRN,(540,1150))
    s,p=T.subject('f_hA.png' if v=='a' else 'f_hB.png',735,glow=GRN,glow_r=46); 
    k=1060/(s.width-2*p); s,p=T.subject('f_hA.png' if v=='a' else 'f_hB.png',int(735*min(1.42,k)),glow=GRN,glow_r=46)
    T.paste(c,s,540-s.width/2,790-p)
    if v=='a':
        T.text_line(c,'FROZEN SOLID',540,170,200); T.text_line(c,'IS IT DEAD?',540,400,200,box=T.YELLOW)
        T.arrow(c,(300,720),(330,860),bend=-.25,w=28)
    else:
        T.text_line(c,'ITS HEART',540,170,215); T.text_line(c,'IS STOPPING',540,400,200,box=T.RED,box_txt=T.WHITE)
        T.arrow(c,(880,1600),(730,1400),bend=.25,w=28)
    T.pill(c,'AP BIO',GRN,y=70); T.mark(c); T.save(c,f'frog_{v}.png')
for v in 'ab': geck(v); fro(v)
