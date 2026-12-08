"""Re-voice the beats c4, c5, p3q of chapter calc as their own take (the long first take rushed them: 12 sentence pairs
with no real pause) and splice it between the kept parts of the joined take.  python3 voice_patch.py"""
import json, sys, subprocess, numpy as np, soundfile as sf
sys_mid = sys.argv[1].split(',')
sys.argv = ['voice_split.py', 'calc']
src = open('/home/claude/lv_c02/voice_split.py').read().split("\ni = [j for j")[0]
exec(src)
J = json.load(open(f'{OUT}/calc.json')); K = [b['key'] for b in J]
mid = sys_mid; i0, i1 = K.index(mid[0]), K.index(mid[-1])
M, dm = take([b for b in ch['beats'] if b['key'] in mid], 'tm')
def wav(p, o): subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', p, '-ac', '1', '-ar', '44100', o], check=True); return sf.read(o, dtype='float32')[0]
x = wav(f'{OUT}/calc.mp3', '/tmp/c02/calc_old.wav'); m = wav('/tmp/c02/tm.mp3', '/tmp/c02/tm.wav'); sr = 44100
a_end = (J[i0 - 1]['t1'] + J[i0]['t0']) / 2 if i0 else 0.0; b_start = (J[i1]['t1'] + J[i1 + 1]['t0']) / 2
def fade(y, n=441):
    y = y.copy(); r = np.linspace(0, 1, n, dtype='float32'); y[:n] *= r; y[-n:] *= r[::-1]; return y
A = fade(x[:int(a_end * sr)]) if i0 else np.zeros(0, dtype='float32'); B = fade(x[int(b_start * sr):]); sil = np.zeros(sr, dtype='float32')
out = np.concatenate([A, sil, m, sil, B]) if i0 else np.concatenate([m, sil, B]); sf.write('/tmp/c02/calc_new.wav', out, sr)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', '/tmp/c02/calc_new.wav', '-b:a', '128k', f'{OUT}/calc.mp3'], check=True)
offm = (len(A) / sr + 1.0) if i0 else 0.0; offb = offm + len(m) / sr + 1.0 - b_start
def sh(b, o):
    b['words'] = [(w, a + o, e + o) for w, a, e in b['words']]; b['cues'] = {k: v + o for k, v in b['cues'].items()}; b['t0'] += o; b['t1'] += o; return b
res = J[:i0] + [sh(b, offm) for b in M] + [sh(b, offb) for b in J[i1 + 1:]]
json.dump(res, open(f'{OUT}/calc.json', 'w'), indent=0); print('patched calc', [b['key'] for b in res])
