import sys,glob,os
from PIL import Image,ImageDraw
d=sys.argv[1]; order=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2]!='-' else None
fs=sorted(glob.glob(d+'/*.jpg'),key=os.path.getmtime)
if order: fs=[f for f in fs if os.path.basename(f).rsplit('_',1)[0] in order]
W,H=640,360; C=3; R=4
for p in range(0,len(fs),C*R):
    s=Image.new('RGB',(C*W,R*(H+0)))
    for i,f in enumerate(fs[p:p+C*R]):
        s.paste(Image.open(f).resize((W,H)),((i%C)*W,(i//C)*H)); ImageDraw.Draw(s).text(((i%C)*W+6,(i//C)*H+4),os.path.basename(f)[:-4],fill=(255,255,0))
    s.save(f'{d}/sheet_{p//(C*R)}.png')
print(len(fs))
