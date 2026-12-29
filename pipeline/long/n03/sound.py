"""Sound for NREMT 03: quiet room tone under the story scenes, a few real effects 17 dB or more under the voice, no music. python3 sound.py"""
import json, subprocess, sys, math
import numpy as np, soundfile as sf
sys.path.insert(0, '/home/claude/lv_n03')
import tl

SR = 44100
OUT = '/home/claude/lv_n03/out'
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
amb = np.zeros(N, np.float32); fx = np.zeros(N, np.float32)
peak = float(np.percentile(np.abs(voice[act > 0.5]), 99.5)); fxg = peak * 10 ** (-10 / 20)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def cue_(k, n):
    cs = B[k]['cues']; return cs[n] if n in cs else cs[str(n)]
SFX = '/tmp/m/sfx'
rs = np.random.default_rng(5)
def bed(keys, fc, under):
    """a soft wind: noise rolled off above fc, slowly swelling, `under` dB below the voice"""
    a, e = span(list(keys)) if isinstance(keys[0], str) else keys
    n = int((e - a) * SR); x = rs.standard_normal(n).astype(np.float32); x = sosfilt(butter(2, [70, fc], 'band', fs=SR, output='sos'), x); x = sosfilt(butter(1, fc, 'low', fs=SR, output='sos'), x)
    tt = np.arange(n) / SR; x = x * (1 + .30 * np.sin(2 * np.pi * .11 * tt + 1) + .18 * np.sin(2 * np.pi * .27 * tt)); x = (x / rms(x) * speech_rms * 10 ** (-under / 20)).astype(np.float32)
    place(amb, x, a, 1.0, .8, .8)
def roomtone(keys, under, birds=False):
    """Ruth's living room: a soft low room tone, `under` dB below the voice; far birds outside the window in the morning"""
    a, e = span(list(keys)) if isinstance(keys[0], str) else keys
    n = int((e - a) * SR); x = rs.standard_normal(n).astype(np.float32); x = sosfilt(butter(2, [50, 260], 'band', fs=SR, output='sos'), x)
    x = (x / rms(x) * speech_rms * 10 ** (-under / 20)).astype(np.float32)
    if birds:
        bd = norm(load(f'{SFX}/birds_real.wav')); bd = np.tile(bd, int(n / len(bd)) + 1)[:n]; bd = sosfilt(butter(2, 3500, 'low', fs=SR, output='sos'), bd)
        x += (bd / rms(bd) * speech_rms * 10 ** (-(under + 6) / 20)).astype(np.float32)
    place(amb, x, a, 1.0, .8, .8)
def sfx(name, t, under):
    x = norm(load(f'{SFX}/{name}')); place(fx, x * peak * 10 ** (-under / 20), t, 1.0, .02, .2)
for k_ in ('hook', 's4', 'g4'): roomtone((k_,), 29)
def fire(k_, under):
    a, e = span([k_]); n = int((e - a) * SR); x = norm(load(f'{SFX}/fire_real.wav')); x = np.tile(x, int(n / len(x)) + 1)[:n]
    place(amb, x / rms(x) * speech_rms * 10 ** (-under / 20), a, 1.0, .8, .8)
fire('hook', 31); fire('s4', 31); fire('g4', 32)
roomtone(('x5',), 30); roomtone(('end',), 30, True)
sfx('cough_real.wav', ww('g4', 'hard') + .35, 14)
mix = voice + amb + fx
sf.write(f'{OUT}/mix_raw.wav', mix, SR)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{OUT}/mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                   capture_output=True, text=True)
js = json.loads(r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:"
      f"measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{OUT}/mix_raw.wav', '-af', af, '-ar', str(SR), f'{OUT}/mix.wav'], check=True)
print('mix ok')
