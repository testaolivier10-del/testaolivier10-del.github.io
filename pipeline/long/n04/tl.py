"""Timeline and voice track for long videos, natural pacing (Olivier, 2026-12-22). Copy of
claude/levlprep-pipeline/long/tl_natural.py. The voice plays exactly as ElevenLabs timed it: no speed up, and no silence added
after sentences, commas or beats. Silence is added only for practice countdowns (0.7 s, countdown, 0.6 s) and hold=S beats.
Set LV_SCRIPT to the script module's name and LV_DIR to the build folder."""
import importlib, json, os, subprocess, sys
LV = os.environ.get('LV_DIR', os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, LV)
S = importlib.import_module(os.environ.get('LV_SCRIPT', [f[:-3] for f in os.listdir(LV) if f.endswith('_script.py')][0]))

CARD = 2.6
PRE_TIMER, POST_TIMER = 0.7, 0.6
OUT = f'{LV}/out'
VO = f'{OUT}/vo'
_ENV = {}
FR = 220 / 44100.0


def _env(ch):
    if ch not in _ENV:
        import numpy as np
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{VO}/{ch}.mp3', '-f', 'f32le', '-ac', '1', '-ar', '44100', '-'], capture_output=True, check=True)
        x = np.frombuffer(r.stdout, np.float32); n = 220; m = len(x) // n
        _ENV[ch] = 20 * np.log10(np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1)) + 1e-9)
    return _ENV[ch]


def _quiet(env, t0, t1, thr=-48.0, need=0.05):
    a, b = max(0, int(t0 / FR)), min(len(env), int(t1 / FR)); best = (0, 0); st = None
    for i in range(a, b + 1):
        q = i < b and env[i] < thr
        if q and st is None: st = i
        if not q and st is not None:
            if i - st > best[1] - best[0]: best = (st, i)
            st = None
    ln = (best[1] - best[0]) * FR
    return ((best[0] + best[1]) / 2 * FR, ln) if ln >= need else (None, 0.0)


def build():
    t = 0.0
    segs, beats, cuts, bases, skipped = [], {}, {}, {}, []
    for ci, ch in enumerate(S.CHAPTERS):
        d = {b['key']: b for b in json.load(open(f"{VO}/{ch['id']}.json"))}
        if ci > 0:
            segs.append(dict(kind='card', t0=t, t1=t + CARD, chapter=ch['id'], title=ch['title'], n=ci)); t += CARD
        bl = ch['beats']; cl = []; env = _env(ch['id'])
        for bi, b in enumerate(bl[:-1]):
            tgt = PRE_TIMER + b['pause'] + POST_TIMER if b.get('pause') else float(b.get('hold', 0.0))
            if not tgt: continue
            e = d[b['key']]['words'][-1][2]; a2 = d[bl[bi + 1]['key']]['words'][0][1]; gap = a2 - e
            if tgt - gap <= 0.02: continue
            cp, sil = _quiet(env, e - 0.02, a2 + 0.02, need=0.01)
            if cp is None and b.get('pause'): cp, sil = (e + a2) / 2, 0.0
            if cp is None:
                if b.get('pause'): raise SystemExit(f"{b['key']}: the voice ran the question into the answer; voice this chapter as two takes")
                skipped.append((ch['id'], b['key'])); continue
            cl.append((cp, max(0.0, tgt - gap)))
        base = t - d[bl[0]['key']]['words'][0][1]
        f = lambda x: base + x + sum(ex for (cp, ex) in cl if cp <= x)
        cuts[ch['id']] = cl; bases[ch['id']] = base
        for b in bl:
            v = d[b['key']]
            beat = dict(key=b['key'], chapter=ch['id'], t0=f(v['t0']), t1=f(v['t1']), story=b.get('story', False), pause=b.get('pause', 0),
                        words=[(w, f(a), f(e)) for w, a, e in v['words']], cues={int(k): f(x) for k, x in v['cues'].items()}, disp=b['disp'])
            beats[b['key']] = beat
            segs.append(dict(kind='beat', t0=beat['t0'], t1=beat['t1'], chapter=ch['id'], key=b['key']))
            t = beat['t1']
            if b.get('pause'):
                p0 = beat['t1'] + PRE_TIMER; p1 = p0 + b['pause']
                segs.append(dict(kind='pause', t0=p0, t1=p1, chapter=ch['id'], key=b['key']))
                t = p1 + POST_TIMER
        t += 1.2
    return dict(segs=segs, beats=beats, DUR=t + 1.5, cuts=cuts, base=bases, skipped=skipped)


def voice_track(T, out=None):
    import numpy as np, soundfile as sf
    out = out or f'{OUT}/voice.wav'
    SR = 44100; N = int((T['DUR'] + 1) * SR); track = np.zeros(N, np.float32)
    for ch, cl in T['cuts'].items():
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{VO}/{ch}.mp3', '-ac', '1', '-ar', str(SR), '/tmp/lv_ch.wav'], check=True)
        x, _ = sf.read('/tmp/lv_ch.wav', dtype='float32')
        pts = [0.0] + [c for c, _ in cl] + [len(x) / SR]; shift = 0.0
        for i in range(len(pts) - 1):
            a, b = int(pts[i] * SR), min(len(x), int(pts[i + 1] * SR)); seg = x[a:b].copy()
            n = min(441, len(seg) // 4)
            if n > 0:
                if i > 0: seg[:n] *= np.linspace(0, 1, n)
                if i < len(pts) - 2: seg[-n:] *= np.linspace(1, 0, n)
            at = int((T['base'][ch] + pts[i] + shift) * SR)
            if at < 0: seg = seg[-at:]; at = 0
            m = min(len(seg), N - at); track[at:at + m] += seg[:m]
            if i < len(cl): shift += cl[i][1]
    sf.write(out, track, SR)
    return out


def pause_report(T, wav=None):
    import numpy as np, soundfile as sf
    x, sr = sf.read(wav or f'{OUT}/voice.wav', dtype='float32'); n = 220; m = len(x) // n
    env = 20 * np.log10(np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1)) + 1e-9)
    ws = [w for s in T['segs'] if s['kind'] == 'beat' for w in T['beats'][s['key']]['words']]
    P = []
    for (w, a, e), (_, a2, _) in zip(ws, ws[1:]):
        if w.rstrip('"\')').endswith(('.', '?', '!')) and not w.endswith('...'):
            P.append((e, _quiet(env, e - 0.08, a2 + 0.08, need=0.0)[1] or 0.0))
    flags = []; i = 0
    while i + 8 <= len(P):
        g = [p for _, p in P[i:i + 8]]
        if max(g) - min(g) < 0.12: flags.append(f'same length pauses from {P[i][0]:.0f} s to {P[i + 7][0]:.0f} s'); i += 8
        else: i += 1
    last = ws[0][1] if ws else 0.0
    for t, p in P + [(ws[-1][2], 9.0)]:
        if p >= 0.9:
            if t - last > 45: flags.append(f'no real break from {last:.0f} s to {t:.0f} s')
            last = t + p
    v = sorted(p for _, p in P)
    return dict(n=len(v), shortest=v[0] if v else 0, median=v[len(v) // 2] if v else 0, longest=v[-1] if v else 0, flags=flags)


if __name__ == '__main__':
    T = build()
    print('DUR', round(T['DUR'], 1), 'silences added', sum(len(v) for v in T['cuts'].values()), 'holds not possible', T['skipped'])
    json.dump(T, open(f'{OUT}/timeline.json', 'w'), indent=0, default=str)
    voice_track(T); print('pauses', pause_report(T))
