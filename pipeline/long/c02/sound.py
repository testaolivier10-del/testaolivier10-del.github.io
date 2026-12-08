"""Sound for AP Chem 02 (no music in long videos): the voice leads; no ambience track (no lab room tone in the library);
two quiet real effects well under the voice, each tied to what is on screen: soft bubbling where the chain has just gone
into the water (the three result shots), a page turn where her notebook comes into shot. Then loudnorm, and the limiter
pass in finish.sh.  python3 sound.py"""
import json, subprocess, sys, math
import numpy as np, soundfile as sf
sys.path.insert(0, '/home/claude/lv_c02')
import tl

SR = 44100
OUT = '/home/claude/lv_c02/out'
T = tl.build()
DUR = T['DUR']
N = int((DUR + 1) * SR)
B = T['beats']


def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()


def db(x):
    return 20 * math.log10(max(1e-9, x))


def rms(x):
    return float(np.sqrt(np.mean(x ** 2) + 1e-12))


def place(track, x, t, gain=1.0, fade_in=0.0, fade_out=0.0, until=None):
    a = int(round(t * SR))
    if until is not None:
        x = x[:max(0, int((until - t) * SR))]
    x = x.copy()
    if fade_in > 0:
        n = min(len(x), int(fade_in * SR)); x[:n] *= np.linspace(0, 1, n)
    if fade_out > 0:
        n = min(len(x), int(fade_out * SR)); x[len(x) - n:] *= np.linspace(1, 0, n)
    if a < 0:
        x = x[-a:]; a = 0
    m = min(len(x), len(track) - a)
    if m > 0:
        track[a:a + m] += gain * x[:m]


def span(keys):
    bs = sorted(B.values(), key=lambda b: b['t0'])
    order = [b['key'] for b in bs]
    a = B[keys[0]]['t0']
    j = order.index(keys[-1])
    e = bs[j + 1]['t0'] if j + 1 < len(bs) else DUR
    return a, e


voice, _ = sf.read(f'{OUT}/voice.wav', dtype='float32')
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
frame = int(0.05 * SR)
act = np.repeat([float(np.abs(voice[i:i + frame]).max() > 0.02) for i in range(0, N, frame)], frame)[:N]
k = int(0.6 * SR); ker = np.hanning(k); ker /= ker.sum()
from scipy.signal import fftconvolve
act = fftconvolve(act, ker, 'same').astype(np.float32)
speech_rms = rms(voice[act > 0.5])

import base as BB
BB.Bt.update(B); BB.Bt['__DUR'] = DUR
from base import wt, cue, ww
from scipy.signal import butter, sosfilt
amb = np.zeros(N, np.float32)      # no ambience: a quiet store and an ambulance cabin need none
fx = np.zeros(N, np.float32)
peak = float(np.percentile(np.abs(voice[act > 0.5]), 99.5))
fxg = peak * 10 ** (-10 / 20)
def norm(x): return x / (np.abs(x).max() + 1e-9)
SFX = '/tmp/m/sfx'
bub = norm(load(f'{SFX}/bubbling_real.wav'))
page = norm(load(f'{SFX}/page_flip_real.wav'))
# bubbles: the first moments of the three shots where the chain lies freshly sunk (story_a.sunk_shot)
for t0_, dur in ((ww('hook', 'lowers') - 0.1, 1.6), (ww('s1', 'in', 0, after=B['s1']['cues'][3] if 3 in B['s1']['cues'] else B['s1']['cues']['3']) - 0.12, 1.6),
                 (ww('s3', 'with', 0, after=B['s3']['cues'][2] if 2 in B['s3']['cues'] else B['s3']['cues']['2']) - 0.35, 1.4)):
    place(fx, bub[:int(dur * SR)], t0_, fxg * 0.22, 0.15, 0.6)
# a page turn where the notebook comes into shot
def cue_(k, n):
    cs = B[k]['cues']; return cs[n] if n in cs else cs[str(n)]
for t0_ in (ww('s1', 'So', 0, after=cue_('s1', 4) + 1) - 0.1, ww('s2', 'The') - 0.12, ww('s2', 'Both') - 0.1, ww('s2', 'If') - 0.1, cue_('s3', 3) - 0.05):
    place(fx, page[:int(0.8 * SR)], t0_ - 0.05, fxg * 0.18, 0.02, 0.3)
mix = voice + amb + fx
sf.write(f'{OUT}/mix_raw.wav', mix, SR)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{OUT}/mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                   capture_output=True, text=True)
js = json.loads(r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:"
      f"measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{OUT}/mix_raw.wav', '-af', af, '-ar', str(SR), f'{OUT}/mix.wav'], check=True)
print('mix ok')
