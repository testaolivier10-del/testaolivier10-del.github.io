"""python3 mix.py <gecko|frog>   needs <id>/out/voice.mp3 ; optional <id>/out/music.mp3 (music_v1, instrumental)
Voice leads and keeps its own timing. Music about 20 dB under with a 4 dB duck, ambience about 26 dB under,
3 to 5 real sounds about 10 dB under, no whooshes. Gain plus limiter to -14 LUFS, true peak under -1.5 dBTP.
Writes out/final.mp4 (music) and out/final_nomusic.mp4 from out/silent.mp4."""
import sys,subprocess,json,os,re
import numpy as np
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d
v=sys.argv[1]; O=f'/home/claude/w1228/{v}/out'; S='/tmp/m/sfx/'; SR=44100
VO=sys.argv[2] if len(sys.argv)>2 else O+'/voice.mp3'; TEST=len(sys.argv)>2
DUR={'gecko':43.95,'frog':47.5}[v]; N=int(DUR*SR)
def load(p):
    subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-ac','1','-ar',str(SR),'/tmp/_l.wav'],check=True); return wavfile.read('/tmp/_l.wav')[1].astype(np.float32)/32768
rms=lambda x:float(np.sqrt(np.mean(x**2))+1e-9)
def fit(x): y=np.zeros(N,np.float32); y[:min(N,len(x))]=x[:N]; return y
vo=fit(load(VO)); act=vo[np.abs(vo)>.01]; vr=rms(act)
env=np.sqrt(uniform_filter1d(vo**2,int(.25*SR))); talk=np.clip(env/(vr*.35),0,1); talk=uniform_filter1d(talk,int(.30*SR))
bed=np.zeros(N,np.float32)
def put(name,t,db=-10,a=0,d=None,f=.06):
    x=load(S+name); x=x[int(a*SR):]; x=x if d is None else x[:int(d*SR)]; k=min(len(x),int(f*SR)); x=x.copy(); x[-k:]*=np.linspace(1,0,k)
    loud=x[np.abs(x)>.02]; x*=vr*10**(db/20)/(rms(loud) if len(loud) else 1); i=int(t*SR); e=min(N,i+len(x)); bed[i:e]+=x[:e-i]
if v=='gecko':
    put('cloth_real.wav',4.45,-15,0,.8); put('rim_real.wav',39.47,-9,0,1.2); put('cloth_real.wav',41.85,-12,0,1.3)
else:
    for t in (8.75,9.5,10.45,11.75): put('heartbeat_real.wav',t,-11,0,.7)
    for t in (43.42,44.30): put('heartbeat_real.wav',t,-9,0,.7)
    b=load(S+'birds_real.wav'); b=np.tile(b,8)[:int((DUR-40.2)*SR)]; b=b*np.minimum(1,np.arange(len(b))/(1.5*SR))*vr*10**(-24/20)/rms(b); i=int(40.2*SR); bed[i:i+len(b)]+=b[:N-i]
mus=np.zeros(N,np.float32)
if os.path.exists(O+'/music.mp3'):
    m=fit(load(O+'/music.mp3')); m*=vr*10**(-18/20)/rms(m[np.abs(m)>.003]); m*=10**(-4*talk/20); 
    a,b,g={'gecko':(37.0,41.6,-7),'frog':(11.9,13.7,-12)}[v]; tt=np.arange(N)/SR; m*=10**(g*np.interp(tt,[a-.5,a,b,b+.5],[0,1,1,0])/20)
    k=int(1.2*SR); m[-k:]*=np.linspace(1,0,k); mus=m
for tag,x in (('final_nomusic',vo+bed),('final',vo+bed+mus)):
    if tag=='final' and not mus.any() and not TEST: print('NO MUSIC FILE: final.mp4 not written'); continue
    wavfile.write('/tmp/_x.wav',SR,(np.clip(x,-1,1)*32767).astype(np.int16))
    def lufs(af): 
        e=subprocess.run(['ffmpeg','-hide_banner','-i','/tmp/_x.wav','-af',af+'ebur128','-f','null','-'],capture_output=True,text=True).stderr; return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1])
    L={'gecko':0.70,'frog':0.78}[v]
    lim=lambda g:f'volume={g:.2f}dB,aresample=176400,alimiter=limit={L}:attack=3:release=60:level=false,aresample=44100'
    g=-14-lufs(''); 
    for _ in range(4): g+=(-14-lufs(lim(g)+','))
    AF=lim(g)
    out=f"{O}/{'TEST_' if TEST else ''}{tag}.mp4"
    subprocess.run(['ffmpeg','-v','error','-y','-i',O+'/silent.mp4','-i','/tmp/_x.wav','-af',AF,'-c:v','copy','-c:a','aac','-b:a','192k','-ar','44100','-movflags','+faststart',out],check=True); print('wrote',out)
