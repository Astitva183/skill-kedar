"""All sound effects, synthesised here, so there is nothing to license. Run: python audio/make_sfx.py"""
import numpy as np, soundfile as sf, pathlib
SR = 48000; out = pathlib.Path(__file__).parent.parent / "public" / "sfx"; out.mkdir(parents=True, exist_ok=True); R = np.random.default_rng(57)
def tt(d): return np.arange(int(d * SR)) / SR
def sweep(d, a, b, p=1.0): t = tt(d); return np.sin(2 * np.pi * np.cumsum(a + (b - a) * (t / d) ** p) / SR)
def noise(d, lo, hi):
    n = int(d * SR); s = np.fft.rfft(R.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); s *= np.exp(-((np.log2(np.maximum(f, 1)) - np.log2((lo * hi) ** .5)) / (np.log2(hi / lo) / 2)) ** 2); y = np.fft.irfft(s, n); return y / np.abs(y).max()
def moving(d, f0, f1, w=1.6, p=1.0): # noise whose centre slides from f0 to f1
    y = np.zeros(int(d * SR)); k = 9; t = tt(d) / d
    for i in range(k): c = i / (k - 1); f = f0 * (f1 / f0) ** c; y += noise(d, f / w, f * w) * np.maximum(0, 1 - np.abs(t ** p - c) * (k - 1))
    return y
def dec(d, k): return np.exp(-tt(d) * k)
def bell(d, a=.5, q=1.5): return np.sin(np.pi * np.clip(tt(d) / d, 0, 1) ** a) ** q
def ring(d, fs, k): return sum(np.sin(2 * np.pi * f * tt(d)) * dec(d, k * (1 + i * .5)) / (1 + i * .6) for i, f in enumerate(fs))
def late(y, at): return np.concatenate([np.zeros(int(at * SR)), y])
def put(n, *ys, wide=.25, pan=(0, 0)):
    L = max(map(len, ys)); y = np.zeros(L)
    for v in ys: y[:len(v)] += v
    m = int(.004 * SR); y[:m] *= np.linspace(0, 1, m); y[-4 * m:] *= np.linspace(1, 0, 4 * m)
    d = int(.011 * SR); side = np.concatenate([np.zeros(d), y[:-d]]) * wide; p = np.linspace(pan[0], pan[1], L); st = np.stack([(y + side) * (1 - np.maximum(0, p) * .7), (y - side) * (1 + np.minimum(0, p) * .7)], 1); sf.write(out / f"{n}.wav", st / np.abs(st).max() * .8, SR)
put("install", sweep(.35, 140, 48) * dec(.35, 11), ring(.5, [320, 543, 910, 1480], 15) * .7, noise(.08, 800, 5000) * dec(.08, 50) * .7)
put("splash", *[late(noise(.25, 1800 + 400 * i, 7000) * dec(.25, 16) * (1 - i * .12), i * .045) for i in range(6)], wide=.5)
put("cloth", moving(.55, 300, 1700) * bell(.55, .7) + noise(.55, 2000, 8000) * bell(.55, .6) * .25, pan=(-.4, .4))
put("clothoff", moving(.6, 2200, 350) * bell(.6, .45) * (1 + .5 * np.sin(2 * np.pi * 23 * tt(.6))), pan=(.3, -.3))
put("whoosh", moving(.75, 400, 2400) * np.sin(np.pi * tt(.75) / .75) ** 2.2, pan=(-.5, .5)); put("whooshlow", moving(.85, 180, 900) * np.sin(np.pi * tt(.85) / .85) ** 2, pan=(.5, -.5))
put("pop", sweep(.13, 320, 920) * dec(.13, 22)); put("boing", sweep(.5, 190, 130) * (1 + .6 * np.sin(2 * np.pi * 13 * tt(.5))) * dec(.5, 6))
put("chime", ring(.9, [1568, 2349], 6), late(ring(.8, [2093, 3136], 6), .09)); put("clunk", ring(.3, [310, 520, 870], 26), noise(.05, 800, 4000) * dec(.05, 80) * .6)
put("takeoff", moving(1.5, 120, 700, 2.4) * (tt(1.5) / 1.5) ** .8, sweep(1.5, 40, 75) * .5 * (tt(1.5) / 1.5), pan=(-.2, .6))
put("wind", noise(3.2, 350, 1500) * bell(3.2, .5, 1) * (.75 + .25 * np.sin(2 * np.pi * 1.1 * tt(3.2))), wide=.6)
put("spooldown", sweep(1.3, 900, 120, .6) * bell(1.3, .35) * .35, moving(1.3, 900, 160) * bell(1.3, .35) * .8); put("fall", sweep(1.05, 1250, 240, .9) * np.minimum(1, tt(1.05) * 8) * .5, moving(1.05, 300, 1600) * (tt(1.05) / 1.05) * .7)
put("rise", sweep(.8, 240, 640) * bell(.8) * .5, moving(.8, 300, 1300) * bell(.8)); put("shudder", noise(1.5, 90, 420) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 17 * tt(1.5)))) * bell(1.5, .7), ring(1.5, [87, 131], 2) * .3)
put("breakup", *[late(moving(.3, 1500 - i * 130, 420) * bell(.3, .5) * (1 - i * .09), i * .11) for i in range(8)], wide=.6); put("vortex", moving(1.5, 500, 1500) * (.55 + .45 * np.sin(2 * np.pi * np.cumsum(5 + 9 * tt(1.5)) / SR)) * bell(1.5, .6), sweep(1.5, 300, 620) * bell(1.5) * .15, wide=.6, pan=(-.5, .5))
put("puff", noise(.5, 250, 1600) * dec(.5, 8)); put("sputter", *[late(noise(.16, 120, 1100) * dec(.16, 20) * (1 - i * .09), x) for i, x in enumerate([0, .13, .31, .42, .66, .8, 1.06])], sweep(1.3, 95, 45) * dec(1.3, 2.5) * .6)
put("spray", noise(1.1, 3500, 11000) * bell(1.1, .5) , noise(1.1, 900, 2400) * bell(1.1) * .25); put("ignite", sweep(1.6, 95, 32) * dec(1.6, 2.6), moving(1.6, 1800, 180, 2.2) * dec(1.6, 2.4), noise(.06, 500, 6000) * dec(.06, 60) * .8)
L = 8.0; x = noise(L, 45, 260) * .9 + noise(L, 300, 1400) * .28; x *= .85 + .15 * np.interp(tt(L), np.arange(0, L + .1, .07), R.random(len(np.arange(0, L + .1, .07)))); f = int(.5 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); put("roar", x, wide=.5)
put("ratchet", *[late(noise(.03, 1500, 6000) * dec(.03, 130) + ring(.06, [900 + i * 60, 1700 + i * 90], 60)[:int(.06 * SR)][:int(.03 * SR)], .58 * (i / 14) ** .8) for i in range(15)])
put("wobble", sweep(1.9, 260, 290) * (.5 + .5 * np.sin(2 * np.pi * 1.15 * tt(1.9))) * bell(1.9, .6) * .5, noise(1.9, 500, 1400) * bell(1.9) * .18); put("topple", sweep(.9, 620, 150) * bell(.9, .5) * .6, moving(.9, 1300, 260) * bell(.9, .6)); put("flap", *[late(noise(.11, 250, 1700) * bell(.11, .6) * (1 if i % 2 else .7), i * .12) for i in range(16)], pan=(-.3, .3))
put("servo", np.tanh(2 * sweep(.34, 260, 520)) * bell(.34, .8) * .4, noise(.34, 1200, 3600) * bell(.34) * .3, late(ring(.2, [420, 760], 30), .3)); put("spin", sweep(1.5, 130, 560, 1.4) * (.6 + .4 * np.sin(2 * np.pi * np.cumsum(4 + 12 * (tt(1.5) / 1.5)) / SR)) * bell(1.5, .9) * .45, moving(1.5, 300, 1600) * bell(1.5, .9) * .7, wide=.6, pan=(-.6, .6))
put("rattle", *[late(ring(.08, [700 + (i * 173) % 500, 1500], 50) * .6 + noise(.08, 900, 3500) * dec(.08, 60) * .5, i * .075 + R.random() * .02) for i in range(20)]); put("data", *[late(np.sin(2 * np.pi * [1200, 1600, 1400, 2000, 1800, 2400][i % 6] * tt(.05)) * bell(.05), i * .085) for i in range(12)], wide=.4)
put("lock", *[late(np.sin(2 * np.pi * 1750 * tt(.06)) * bell(.06, .5), x) for x in [0, .3, .55, .75, .91, 1.03, 1.13, 1.22]], late(np.sin(2 * np.pi * 2100 * tt(.35)) * bell(.35, .4), 1.32)); put("flyby", moving(1.3, 1100, 200, 2.2, .8) * bell(1.3, .8, 1.2), sweep(1.3, 130, 42) * bell(1.3, .8) * .8, wide=.5, pan=(-.9, .9)); put("land", noise(.6, 200, 900) * dec(.6, 7) * .6, sweep(.3, 110, 60) * dec(.3, 12))
print(len(list(out.glob("*.wav"))), "effects")
