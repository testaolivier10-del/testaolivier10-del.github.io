import sys
from PIL import Image
v=sys.argv[1]; N=['a','b','c']; ims=[Image.open(f'th/n{v}{x}.png').convert('RGB').resize((1280,720),Image.LANCZOS) for x in N]
for x,im in zip(N,ims): im.save(f'th/out_n{v}{x}.png',optimize=True)
ref=Image.open('/tmp/m/thumbs/ref/all.png').convert('RGB'); ref=ref.resize((int(ref.width*1080/ref.height),1080))
sh=Image.new('RGB',(1000+ref.width,1080),(15,15,15))
for i,im in enumerate(ims): sh.paste(im.resize((640,360)),(0,i*360)); sh.paste(im.resize((336,189),Image.LANCZOS),(652,i*360+80))
sh.paste(ref,(1000,0)); sh.save(f'th/check_n{v}.png')
