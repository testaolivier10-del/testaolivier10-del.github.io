import subprocess,sys,numpy as np,json
v=sys.argv[1]; T=json.load(open(f'/home/claude/lv_n{v}/out/timeline.json')); f=sys.argv[2]
W,H=320,180
p=subprocess.Popen(['ffmpeg','-v','error','-i',f,'-vf',f'scale={W}:{H}','-pix_fmt','gray','-f','rawvideo','-'],stdout=subprocess.PIPE)
prev=None;D=[]
while True:
    b=p.stdout.read(W*H)
    if len(b)<W*H: break
    a=np.frombuffer(b,np.uint8).astype(np.int16)
    D.append(0 if prev is None else float(np.abs(a-prev).mean())); prev=a
D=np.array(D); starts=sorted((s['t0'],s.get('key') or 'card') for s in T['segs'] if s['kind']!='pause')
def beat(t):
    k='?'
    for a,b in starts:
        if a<=t+.05:k=b
    return k
out=[]
for i in range(3,len(D)-3):
    nb=np.median(np.r_[D[i-3:i],D[i+1:i+4]])
    if D[i]>1.2 and D[i]>4*nb+.5: out.append((i/30,D[i],beat(i/30),min(abs(i/30-a) for a,_ in starts)<.12))
print(len(D)/30,'s; jumps:',len(out)); print('  '.join(f'{int(t//60)}:{t%60:05.2f} {d:.1f} {k}{"*" if c else ""}' for t,d,k,c in out))
