#!/usr/bin/env python3
"""Sound for the episode: synthesized paper and type effects on the cues from `node render.js cues`, a dry pizzicato bed
that stops dead on every sarcastic line, the voiceover on top with the music ducked under it, normalised to -14 LUFS.

  node render.js cues EPISODE_DIR && python3 tools/audio.py EPISODE_DIR VOICEOVER.mp3   -> EPISODE_DIR/final_mix.wav
Cue kinds: tap click stamp whoosh rip rustle host_pop paper unroll slap scribble pop send bell bell_soft click_hard tap_glass choir msg
"""
import numpy as np, glob, subprocess, json, sys, os
from scipy.signal import lfilter
EP, VO = sys.argv[1], sys.argv[2]
CJ = json.load(open(os.path.join(EP, 'cues.json')))
SR = 48000; DUR = float(CJ['duration']); N = int(SR * DUR)
rng = np.random.default_rng(7)
def t_(d): return np.arange(int(SR * d)) / SR
def env(d, a=.003, r=None):
    t = t_(d); return np.minimum(1, t / a) * np.exp(-t / (r or d / 4)) * np.minimum(1, (d - t) / .01)
def noise(d): return rng.standard_normal(int(SR * d))
def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); return lfilter([1 - a], [1, -a], x)
def hp(x, fc): return x - lp(x, fc)
def sine(f, d): return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(f, t_(d).shape)) / SR)

def thud(): return (sine(np.linspace(150, 50, len(t_(.3))), .3) + .5 * lp(noise(.3), 900)) * env(.3, r=.06)
def tap(f=700): return (sine(f, .09) + .4 * sine(f * 2.7, .09)) * env(.09, r=.016)
def pop(f=420): return sine(np.linspace(f, f * 2.4, len(t_(.11))), .11) * env(.11, r=.035)
def ping(f=1175): return (sine(f, .5) + .4 * sine(f * 1.5, .5)) * env(.5, r=.11)
def whoosh(d=.3): return (lp(noise(d), 3500) - lp(noise(d), 300)) * np.sin(np.pi * t_(d) / d) ** 2
def rip(): d = .26; return hp(noise(d), 1500) * (rng.random(len(t_(d))) ** 4) * np.sin(np.pi * t_(d) / d)
def scratch(): d = .16; return lp(noise(d), 2500) * np.sin(2 * np.pi * np.cumsum(np.linspace(60, 14, len(t_(d)))) / SR) * env(d, r=.07)
def popper(): return hp(noise(.35), 900) * env(.35, a=.001, r=.05)
def click(): return hp(noise(.03), 1500) * env(.03, a=.0005, r=.006)
def clack(): return (hp(noise(.05), 2500) * .7 + sine(2100, .05)) * env(.05, a=.001, r=.01)
def bell():
    d = 1.1; x = sum(sine(f, d) * a for f, a in ((2093, 1), (2637, .6), (4186, .25))); return x * env(d, r=.28) * (1 + .7 * np.sin(2 * np.pi * 17 * t_(d)))
def choir():
    d = 1.1; t = t_(d); return sum(sine(f * (1 + .004 * np.sin(2 * np.pi * 5 * t + f)), d) for f in (523, 659, 784, 1046)) * np.sin(np.pi * t / d) ** 1.5
def creak(d=.7):
    t = t_(d); saw = (np.cumsum(70 + 25 * np.sin(2 * np.pi * 1.7 * t)) / SR) % 1 * 2 - 1
    return hp(lp(saw * np.abs(np.sin(2 * np.pi * 9 * t)) ** 3, 1400), 250) * np.sin(np.pi * t / d)

sfx = np.zeros((N, 2)); cues = []
def put(at, x, db=-12, pan=0.0, name=''):
    i = int(at * SR); x = (x / (np.abs(x).max() + 1e-9) * 10 ** (db / 20))[:N - i]
    sfx[i:i + len(x), 0] += x * min(1, 1 - pan); sfx[i:i + len(x), 1] += x * min(1, 1 + pan); cues.append((round(at, 3), name))


def rustle(d=.3): return hp(lp(noise(d), 4000), 700) * np.sin(np.pi * t_(d) / d) ** 3
def slide(d=.38): return (lp(noise(d), 1800) - lp(noise(d), 180)) * np.sin(np.pi * t_(d) / d) ** 2
def scrib(): d = .28; return hp(noise(d), 2500) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 14 * t_(d)))) * np.sin(np.pi * t_(d) / d)
C = CJ['cues']; k = 0
for c in C:
    at, kind = max(0, c[0]), c[1]
    if kind == 'tap': put(at, tap(330 + (k % 5) * 70), -26, (k % 3 - 1) * .2, kind); k += 1
    elif kind == 'click': put(at, click(), -25, 0, kind)
    elif kind == 'stamp': put(at, thud(), -14, 0, kind)
    elif kind == 'slide_out': put(at, slide(), -22, -.3, kind)
    elif kind == 'slide_in': put(at, slide(.42), -23, .3, kind)
    elif kind == 'rustle': put(at, rustle(.22), -28, 0, kind)
    elif kind == 'host_pop': put(at, pop(300), -19, 0, kind)
    elif kind in ('paper', 'unroll'): put(at, rustle(.5), -22, 0, kind)
    elif kind == 'slap': put(at, thud() * .6 + rustle(.3)[:len(thud())] * .4, -18, 0, kind)
    elif kind == 'scribble': put(at, scrib(), -25, 0, kind)
    elif kind == 'pop': put(at, pop(420), -21, 0, kind)
    elif kind == 'send': put(at, pop(700), -21, .2, kind)
    elif kind == 'bell_soft': put(at, bell(), -25, 0, kind)
    elif kind == 'bell': put(at, bell(), -16, 0, kind)
    elif kind == 'click_hard': put(at, click(), -15, 0, kind)
    elif kind == 'tap_glass': put(at, tap(1500), -17, 0, kind)
    elif kind == 'choir': put(at, choir(), -21, 0, kind)
    elif kind == 'whoosh': put(at, whoosh(.5), -21, 0, kind)
    elif kind == 'rip': put(at, rip(), -14, 0, kind); put(at + .05, whoosh(.45), -19, 0, kind)
    elif kind == 'msg': i = c[2]; put(at, ping(900 + (i * 137) % 700)[:int(SR * .1)], -29 + i * .08, ((i * 7) % 11 - 5) / 7, kind)

# music: dry pizzicato and woodblock. It stops dead on every sarcastic line.
mus = np.zeros(N)
def pluck(f, d=.45):
    L = int(SR / f); buf = rng.uniform(-1, 1, L); out = np.empty(int(SR * d))
    for i in range(len(out)):
        v = buf[i % L]; out[i] = v; buf[i % L] = .497 * (v + buf[(i + 1) % L])
    return lp(out, 2500) * np.minimum(1, (d - t_(d)) / .05)
cache = {}
def note(m):
    if m not in cache: cache[m] = pluck(440 * 2 ** ((m - 69) / 12))
    return cache[m]
beat = 60 / 116; block = (sine(880, .07) + .6 * sine(1430, .07)) * env(.07, a=.001, r=.012)
def add(at, x, g):
    i = int(at * SR)
    if i < N: mus[i:i + len(x[:N - i])] += x[:N - i] * g
chords = [[38, 62, 65, 69], [43, 62, 67, 70], [45, 61, 64, 69], [38, 62, 65, 69]]
for bar in range(int(DUR / (beat * 4)) + 1):
    c = chords[bar % 4]; t0 = bar * beat * 4
    add(t0, note(c[0]), .9); add(t0 + 2 * beat, note(c[0] + 7), .7)
    for k, step in enumerate([.5, 1.5, 2.5, 3, 3.5]): add(t0 + step * beat, note(c[1 + (k + bar) % 3]), .45)
    for step in (1, 3): add(t0 + step * beat, block, .24)
tm = np.arange(N) / SR; gate = np.clip(tm / .4, 0, 1)
for a_, z_ in CJ['sarc']:
    gate = np.minimum(gate, np.clip(np.maximum((a_ - tm) / .03, (tm - min(z_, DUR)) / .06), 0, 1))
mus *= gate

vo_path = VO
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', vo_path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
vo = np.zeros(N); v = np.frombuffer(raw, np.float32)[:N]; vo[:len(v)] = v
hop = 480; e = np.array([np.sqrt(np.mean(vo[i:i + hop] ** 2)) for i in range(0, N, hop)])
act = (e > .012).astype(float); sm = np.empty_like(act); z = 0
for i, a in enumerate(act): z += (a - z) * (.55 if a > z else .06); sm[i] = z
duck = 10 ** (-10 * np.repeat(sm, hop)[:N] / 20)
def rms_db(x, m): return 20 * np.log10(np.sqrt(np.mean(x[m] ** 2)) + 1e-12)
talk = np.repeat(act, hop)[:N] > 0; on = gate > .9
mus *= 10 ** ((rms_db(vo, talk) - 4 - rms_db(mus, on)) / 20)
music = mus * duck
mix = sfx * .8 + (vo + music)[:, None]
print('voice above music: %.1f dB' % (rms_db(vo, talk) - rms_db(music, talk & on)))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', os.path.join(EP, 'premix.wav')], input=np.asarray(mix, np.float32).tobytes(), check=True)
print(len(cues), 'sound cues')

subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(EP, 'premix.wav'), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), '-c:a', 'pcm_s24le', os.path.join(EP, 'final_mix.wav')], check=True)
print('wrote', os.path.join(EP, 'final_mix.wav'))
