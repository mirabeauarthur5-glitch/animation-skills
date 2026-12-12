"""Musique + bruitages synthétisés (100 % originaux, libres de droits) pour la vidéo SCALMIND CG 01.
Sortie : music.wav et sfx.wav (44,1 kHz, stéréo, 30 s)."""
import numpy as np, wave, os

import sys
V2 = "--v2" in sys.argv
SR = 44100; DUR = 30.0; N = int(SR * DUR)
rng = np.random.default_rng(7)
HERE = os.path.dirname(os.path.abspath(__file__))

def write(name, x):
    x = np.clip(x, -1, 1)
    if x.ndim == 1: x = np.stack([x, x], 1)
    with wave.open(os.path.join(HERE, name), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())

def place(buf, sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i >= N or j <= i: return
    s = sig[:j - i] * gain
    buf[i:j, 0] += s * (1 - max(0, pan)); buf[i:j, 1] += s * (1 + min(0, pan))

def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)

def lowpass(x, cut):
    # passe-bas 1 pôle simple
    a = np.exp(-2 * np.pi * cut / SR); y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x): acc = (1 - a) * v + a * acc; y[i] = acc
    return y

def noise(n): return rng.uniform(-1, 1, n)

# ---------------- instruments ----------------
def kick():
    n = int(.35 * SR); t = np.arange(n) / SR
    f = 45 + 110 * np.exp(-t * 28); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 9) * 0.95 + noise(n) * np.exp(-t * 300) * 0.15

def clap():
    n = int(.25 * SR); t = np.arange(n) / SR
    x = noise(n); x = x - lowpass(x, 900)
    e = np.exp(-t * 22) + 0.6 * np.exp(-((t - .012) * 300) ** 2) + 0.5 * np.exp(-((t - .024) * 300) ** 2)
    return x * e * 0.5

def hat(open_=False):
    n = int((.18 if open_ else .05) * SR); t = np.arange(n) / SR
    x = noise(n); x = x - lowpass(x, 6000)
    return x * np.exp(-t * (18 if open_ else 90)) * 0.35

def note(freq, dur, kind='bass'):
    n = int(dur * SR); t = np.arange(n) / SR
    if kind == 'bass':
        x = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * 2 * freq * t) + .12 * np.sign(np.sin(2*np.pi*freq*t))
        return x * env(n, .004, dur * .9) * 0.55
    if kind == 'pad':
        x = sum(np.sin(2 * np.pi * freq * (1 + dt) * t + p) for dt, p in [(-.004, 0), (0, 1), (.005, 2)]) / 3
        att = np.minimum(1, t / .25); rel = np.minimum(1, (dur - t) / .3)
        return x * att * np.clip(rel, 0, 1) * 0.22
    if kind == 'pluck':
        x = np.sign(np.sin(2 * np.pi * freq * t)) * 0.5 + np.sin(2 * np.pi * freq * t)
        x = lowpass(x, 2500)
        return x * env(n, .002, .12) * 0.22

def hz(m): return 440 * 2 ** ((m - 69) / 12)

# ---------------- musique (120 BPM, la mineur) ----------------
BPM = 120; B = 60 / BPM; START = 0.0 if V2 else 0.78   # la musique démarre sur l'impact du logo
music = np.zeros((N, 2))
chords = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [48, 52, 55]), (55, [55, 59, 62])]  # Am F C G
bar = 4 * B
nbars = int((DUR - START) / bar) + 1
arp = [0, 1, 2, 1, 2, 1, 0, 2]
for b in range(nbars):
    t0 = START + b * bar
    root, ch = chords[b % 4]
    full = b >= 1  # 1re mesure plus légère
    for k in range(4):
        tb = t0 + k * B
        place(music, kick(), tb, .9 if full or k == 0 else .5)
        if k in (1, 3) and full: place(music, clap(), tb, .55)
        place(music, hat(), tb + B / 2, .7, pan=.3)
        if full: place(music, hat(), tb + B / 4 * 3, .35, pan=-.3)
        # basse en croches syncopées
        for off in (0, .75 * B):
            place(music, note(hz(root - 24), B * .45, 'bass'), tb + off, .8)
    place(music, note(hz(ch[0]), bar, 'pad'), t0, 1, pan=-.2)
    place(music, note(hz(ch[1]), bar, 'pad'), t0, 1, pan=.2)
    place(music, note(hz(ch[2]), bar, 'pad'), t0, 1)
    if b >= 2:
        for k in range(8):
            place(music, note(hz(ch[arp[k]] + 12), B / 2, 'pluck'), t0 + k * B / 2, .8, pan=(-.4 if k % 2 else .4))
# montée avant l'impact
n = int(.78 * SR); t = np.arange(n) / SR
riser = noise(n); riser = riser - lowpass(riser, 1500)
if not V2: place(music, riser * (t / .78) ** 2 * .25, 0)
# fin : arrêt net sur le dernier temps puis queue de pad
end_fade = np.ones(N); i0 = int(28.6 * SR); end_fade[i0:] = np.linspace(1, 0, N - i0) ** 2
music *= end_fade[:, None]

# ---------------- bruitages ----------------
sfx = np.zeros((N, 2))
def impact():
    n = int(1.2 * SR); t = np.arange(n) / SR
    f = 30 + 90 * np.exp(-t * 10)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
    crack = noise(n) * np.exp(-t * 40); crack = lowpass(crack, 3000)
    return body * 1.0 + crack * .5
def whoosh(d=.35, up=True):
    n = int(d * SR); t = np.arange(n) / SR
    x = noise(n)
    lo = lowpass(x, 800); hi = x - lowpass(x, 3000)
    mix = (t / d) if up else (1 - t / d)
    y = lo * (1 - mix) + hi * mix * .7
    e = np.sin(np.pi * t / d) ** 2
    return y * e * .55
def tick(f=1800):
    n = int(.08 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 60) * .35
def pop(f=600):
    n = int(.15 * SR); t = np.arange(n) / SR
    ff = f * (1 + 1.5 * np.exp(-t * 40))
    return np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t * 25) * .4
def ding():
    n = int(.9 * SR); t = np.arange(n) / SR
    return (np.sin(2*np.pi*1318.5*t) + .6*np.sin(2*np.pi*1975.5*t)) * np.exp(-t*5) * .22
def key():
    n = int(.05 * SR); t = np.arange(n) / SR
    x = noise(n) - lowpass(noise(n), 2000)
    return x * np.exp(-t * 120) * .3

if not V2:
    VO = 1.8
    W = lambda s: s + VO
    place(sfx, impact(), .78, 1.0)
    for i, tb in enumerate((.10, .28, .46)): place(sfx, tick(1000 + 300 * i), tb, .8)
    cuts = [1.8, 5.54, 10.68, 12.77, 14.17, 16.32, 21.28, 23.88]
    for i, c in enumerate(cuts): place(sfx, whoosh(.32, up=i % 2 == 0), c - .16, .9, pan=(.25 if i % 2 else -.25))
    place(sfx, whoosh(.25), W(2.0) - .1, .5)        # bascule vers le statut
    place(sfx, pop(420), W(2.64), .9)                # "0 vue"
    place(sfx, pop(700), W(7.2), .8, pan=.3)         # Brazzaville
    place(sfx, pop(560), W(7.92), .8, pan=-.3)       # Pointe-Noire
    place(sfx, tick(2400), W(17.067), .6)            # caisse
    place(sfx, tick(2000), W(17.6), .6)              # stock
    place(sfx, tick(1500), W(18.28) + .1, .6)        # tap bouton
    place(sfx, ding(), W(18.64) - .1, 1.0)           # notification commande
    span = (23.88 - 21.28 - .5) / 4
    for i in range(4): place(sfx, pop(500 + 120 * i), 21.28 + .35 + i * span, .8)
    place(sfx, whoosh(.3), 25.47, .6)                # carte CTA
    for k in range(4): place(sfx, key(), W(24.32) - .05 + k * .125, 1.0)
    place(sfx, ding(), W(24.32) + .45, .7)

else:
    VO = 0.4
    W = lambda s: s + VO
    cuts = [1.84, 4.14, 5.34, 7.12, 9.2, 11.28, 12.72, 14.86, 17.347, 19.8, 22.4, 24.24, 26.67]
    for i, c in enumerate(cuts): place(sfx, whoosh(.3, up=i % 2 == 0), c - .15, .85, pan=(.25 if i % 2 else -.25))
    # coups sourds sur les mots forts
    for k in [0.84, 2.64, 6.16, 9.4, 10.2, 11.12, 11.76, 12.68, 13.76, 15.76, 20.64, 23.44]:
        place(sfx, impact()[:int(.5 * SR)] * np.linspace(1, 0, int(.5 * SR)), W(k) - .02, .45)
    for tb in (4.16, 4.26, 4.36): place(sfx, tick(1200), tb, .6)
    place(sfx, impact(), 4.5, .9)                     # point du logo
    place(sfx, pop(420), W(2.64) + .1, .7)            # 0 vue
    place(sfx, pop(700), W(7.2), .8, pan=.3); place(sfx, pop(560), W(7.92), .8, pan=-.3)
    for k in (17.067, 17.6, 18.28): place(sfx, tick(2000), W(k), .7)
    place(sfx, ding(), W(18.64), 1.0)
    for k in (19.76, 20.64, 21.04, 21.44): place(sfx, pop(520), W(k), .5)
    for k in range(4): place(sfx, key(), W(24.32) - .02 + k * .1, 1.0)
    place(sfx, pop(800), W(25.52) + .65, .6)          # envoi
    for tb in (26.72, 26.82, 26.92): place(sfx, tick(1300), tb, .6)
    place(sfx, impact(), 27.1, 1.0)                   # logo final
suf = '_v2' if V2 else ''
write('music' + suf + '.wav', music / max(1e-9, np.abs(music).max()) * .9)
write('sfx' + suf + '.wav', sfx / max(1e-9, np.abs(sfx).max()) * .9)
print('ok')
