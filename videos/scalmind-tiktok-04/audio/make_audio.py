"""Bande son de la pub Noël SCALMIND CG (30 s, 120 BPM) : musique + bruitages synthétisés.
Chaque bruitage est calé sur un événement de index.html (temps en secondes)."""
import numpy as np, wave, os
SR = 44100; DUR = 30.0; N = int(SR * DUR)
rng = np.random.default_rng(7)
HERE = os.path.dirname(os.path.abspath(__file__))

def write(name, x):
    x = x / max(1e-9, np.abs(x).max()) * .89
    with wave.open(os.path.join(HERE, name), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())

def place(buf, sig, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= len(buf): return
    if sig.ndim == 1: sig = np.stack([sig * (1 - max(0, pan)), sig * (1 + min(0, pan))], 1)
    n = min(len(sig), len(buf) - i); buf[i:i + n] += sig[:n] * g

def T(d): return np.arange(int(d * SR)) / SR
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, cut):  # passe-bas un pôle (cut peut varier)
    cut = np.broadcast_to(np.asarray(cut, float), x.shape[:1])
    a = np.exp(-2 * np.pi * cut / SR); y = np.zeros_like(x); s = 0.0 if x.ndim == 1 else np.zeros(x.shape[1])
    for i in range(len(x)): s = (1 - a[i]) * x[i] + a[i] * s; y[i] = s
    return y
def lpf(x, cut):  # passe-bas FFT (rapide, fixe)
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR)
    h = 1 / np.sqrt(1 + (f / cut) ** 4); return np.fft.irfft(X * (h if x.ndim == 1 else h[:, None]), len(x), axis=0)
def hpf(x, cut):
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR)
    h = 1 - 1 / np.sqrt(1 + (f / cut) ** 4); return np.fft.irfft(X * (h if x.ndim == 1 else h[:, None]), len(x), axis=0)
def reverb(x, dur=1.6, mix=.3):
    n = int(dur * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 5 / dur)[:, None]
    ir = lpf(ir, 6000); L = len(x) + n
    y = np.stack([np.fft.irfft(np.fft.rfft(x[:, c], L) * np.fft.rfft(ir[:, c], L), L)[:len(x)] for c in range(2)], 1)
    y = y / (np.abs(y).max() + 1e-9) * np.abs(x).max()
    return x * (1 - mix) + y * mix
def env(n, a=.005, d=.3):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)

# ---------------- instruments
def kick(g=1.0):
    t = T(.5); f = 48 + 110 * np.exp(-t * 28); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t * 6.5) + .25 * np.tanh(4 * np.sin(ph)) * np.exp(-t * 30)) * g
def clap():
    t = T(.35); n = hpf(rng.standard_normal(len(t)), 900)
    e = sum(np.exp(-np.maximum(0, t - k * .011) * 60) * (t >= k * .011) for k in range(3)) * .5 + np.exp(-t * 14) * .6
    return lpf(n * e, 7000) * .6
def hat(o=False):
    t = T(.25 if o else .06); n = hpf(rng.standard_normal(len(t)), 7000)
    return n * np.exp(-t * (14 if o else 70)) * .35
def pluck(m, d=.35, bright=4000):
    t = T(d); f = hz(m)
    x = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.4 for k in range(1, 7)) * np.exp(-t * 9)
    return lpf(x, bright) * env(len(t), .002, d)
def bell(m, d=1.4):
    t = T(d); f = hz(m)
    x = np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + .3 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12)
    return x * env(len(t), .002, d / 3)
def pad_note(m, d):
    t = T(d); f = hz(m); x = np.zeros(len(t))
    for det in (-.12, 0, .11):
        ff = f * 2 ** (det / 12); x += sum(np.sin(2 * np.pi * ff * k * t + rng.uniform(0, 6)) / k ** 1.6 for k in range(1, 6))
    a = np.minimum(1, t / .8) * np.minimum(1, (d - t) / .6)
    return x * a
def sub_hit(f0=70, f1=32, d=1.2):
    t = T(d); f = f1 + (f0 - f1) * np.exp(-t * 4); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.6)
def whoosh(d=.6, up=True):
    t = T(d); n = rng.standard_normal(len(t)); p = t / d
    cut = 300 + 5000 * (p if up else 1 - p) ** 2
    e = np.sin(np.pi * np.clip(p, 0, 1)) ** (1.5 if up else .8)
    return lp(n, cut) * e * .9
def riser(d=1.15):
    t = T(d); p = t / d; n = lp(rng.standard_normal(len(t)), 400 + 9000 * p ** 2)
    tone = np.sin(2 * np.pi * np.cumsum(200 + 900 * p ** 2) / SR) * .25
    return (n + tone) * p ** 2.2
def impact():
    t = T(2.2); boom = sub_hit(95, 28, 2.2) * 1.1
    crack = lpf(rng.standard_normal(len(t)), 3500) * np.exp(-t * 9) * .7
    return boom + crack
def tick(f=2200, g=.5):
    t = T(.04); return np.sin(2 * np.pi * f * t) * np.exp(-t * 160) * g
def key():
    t = T(.035); return hpf(rng.standard_normal(len(t)), 2500) * np.exp(-t * 180) * .35 + np.sin(2 * np.pi * 1400 * t) * np.exp(-t * 220) * .12
def pop(f=650):
    t = T(.18); ff = f * (1 + 1.2 * np.exp(-t * 40)); return np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t * 22) * .8
def click():
    t = T(.05); return np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 120) * .7 + hpf(rng.standard_normal(len(t)), 3000) * np.exp(-t * 200) * .3
def shimmer(d=1.2):
    t = T(d); n = lpf(hpf(rng.standard_normal(len(t)), 5000), 11000); return n * np.sin(np.pi * t / d) ** 2 * .07

# ---------------- musique
mus = np.zeros((N, 2))
B = .5  # un temps à 120 BPM
CH = {'Am': [45, 57, 60, 64, 71], 'F': [41, 57, 60, 64, 67], 'C': [48, 55, 59, 64, 67], 'G': [43, 55, 59, 62, 69], 'Cmaj': [36, 55, 59, 64, 71, 74]}
prog = [(0, 4, 'Am'), (4, 8, 'F'), (8, 12, 'C'), (12, 16, 'G'), (16, 19.5, 'F'), (19.5, 23, 'G'), (23, 25.5, 'Am'), (25.5, 27.6, 'F'), (27.6, 30, 'Cmaj')]
def chord_at(t):
    for a, b, c in prog:
        if a <= t < b: return c
    return 'Cmaj'
padbus = np.zeros((N, 2))
for a, b, c in prog:
    if 15.85 <= a < 16: continue
    d = b - a + .7
    for k, m in enumerate(CH[c][1:]):
        place(padbus, pad_note(m, d) * .09, a, pan=(-.35 + .7 * k / 4))
padbus = lpf(padbus, 2600)
# respiration avant le prix : la nappe s'éteint de 15.6 à 16.0
gate = np.ones(N); i0, i1 = int(15.55 * SR), int(16.0 * SR); gate[i0:i1] = np.linspace(1, 0, i1 - i0) ** 2
mus += reverb(padbus, 2.4, .45) * gate[:, None] * 1.1
# drone grave d'ouverture
t0 = T(4.6); drone = (np.sin(2 * np.pi * hz(33) * t0) + .4 * np.sin(2 * np.pi * hz(45) * t0)) * np.minimum(1, t0 / 1.5) * np.minimum(1, (4.6 - t0) / .8) * .35
place(mus, drone, 0)
# texture mécanique : tic-tac d'horloge (ouverture)
for k in range(8):
    place(mus, tick(3200 if k % 2 else 2600, .22) + tick(800, .1), .5 * k + .02, pan=(-.4 if k % 2 else .4))
# batterie et basse
def section(a, b, kick_g=1.0, clap_on=False, hats=True, bass=True, arp=False, half=False):
    t = a
    while t < b - 1e-6:
        k = round((t - a) / B)
        if not half or k % 2 == 0: place(mus, kick(kick_g), t, .9)
        if clap_on and k % 2 == 1: place(mus, clap(), t, .55)
        if hats:
            place(mus, hat(), t + .25, .35, pan=.25)
            if k % 2 == 1: place(mus, hat(True), t + .25, .18, pan=-.2)
        if bass:
            root = CH[chord_at(t)][0] + 12
            for s in (0, .25):
                tt = T(.22); b_ = (np.sin(2 * np.pi * hz(root) * tt) + .35 * np.sin(2 * np.pi * hz(root) * 2 * tt)) * env(len(tt), .004, .16) * np.minimum(1, (tt / .03))
                place(mus, b_ * .55, t + s)
        if arp:
            notes = CH[chord_at(t)][1:]
            for j in range(4):
                place(mus, pluck(notes[(k * 4 + j) % len(notes)] + 12, .3) * .16, t + j * .125, pan=(-.3 if j % 2 else .3))
        t += B
section(4.0, 8.0, .75, hats=False, bass=False)
section(8.0, 10.0, .85, bass=True, hats=True)
section(10.0, 15.0, .9, bass=True, hats=True, arp=True)
section(16.0, 22.5, 1.1, clap_on=True, bass=True, arp=True)
section(23.0, 27.2, .8, bass=True, hats=True, half=True)
# montée + impact
place(mus, riser(1.15), 14.8, .55)
place(mus, impact(), 16.0, 1.2)
for t in (4.0, 10.0, 23.0): place(mus, sub_hit(80, 34, 1.4), t, .7)
# signature sonore du logo : trois notes montantes + cloche sur le point
sig = np.zeros((N, 2))
for k, m in enumerate([76, 79, 83]): (place(sig, bell(m, 1.8) * .35, 27.7 + .12 * k, pan=(-.3 + .3 * k)), place(sig, pluck(m, .6) * .3, 27.7 + .12 * k, pan=(-.3 + .3 * k)))
place(sig, bell(88, 2.2) * .4, 28.05)
place(sig, sub_hit(70, 30, 2.0), 27.7, .8)
mus += reverb(sig, 2.2, .5)
fade = np.ones(N); j = int(29.3 * SR); fade[j:] = np.linspace(1, 0, N - j) ** 1.5
fade[:int(.5 * SR)] = np.linspace(0, 1, int(.5 * SR))
# automation : ouverture feutrée, montée progressive, pic au prix
auto = np.interp(np.arange(N) / SR, [0, 3.6, 4.2, 9.8, 10.2, 15.5, 16.0, 22.5, 23.0, 27.4, 27.7, 30], [.9, .9, .8, .8, .85, .85, 1.15, 1.1, .8, .8, .9, .9])
mus *= (fade * auto)[:, None]

# ---------------- bruitages
sfx = np.zeros((N, 2))
place(sfx, shimmer(1.9), .35, .5)                                     # balayage lumineux (révèle l'interface)
for t in (1.0, 1.5, 2.0, 5.0, 6.5, 7.0, 10.5, 11.0, 11.5, 23.2, 23.5, 23.8): place(sfx, tick(2400, .35), t)  # titres
for t, d, up in ((3.5, .7, True), (9.55, .65, True), (15.55, .45, True), (22.5, .6, False), (27.2, .55, False)):
    place(sfx, whoosh(d, up), t, .75)
place(sfx, pop(720), 5.3, .5)                                          # bulle « Une question ? »
place(sfx, whoosh(.5), 6.1, .5, pan=.4)                                # entrée du téléphone
place(sfx, click(), 9.38, .8)                                          # appui sur l'assistant
place(sfx, pop(600), 10.45, .55)                                       # message d'accueil
for i in range(38): place(sfx, key(), 10.8 + i * (1.2 / 38) + rng.uniform(-.01, .01), .4, pan=rng.uniform(-.2, .2))
place(sfx, click(), 12.05, .7); place(sfx, whoosh(.25), 12.1, .45)      # envoi
place(sfx, pop(520), 13.0, .6)                                         # réponse IA
for i, t in enumerate((14.5, 14.62)): place(sfx, pop(800 + 150 * i), t, .45)
place(sfx, pop(300), 17.5, .7); place(sfx, pop(380), 18.0, .7)         # pastilles de l'offre
for k, m in enumerate([84, 88, 91, 96]): place(sfx, bell(m, 1.0) * .25, 19.0 + k * .06)  # « Offre spéciale Noël »
place(sfx, shimmer(1.1), 16.45, .6); place(sfx, shimmer(1.0), 20.6, .5)
n1 = len('Bonjour ! Je veux mon site One Page + assistant IA.')
for i in range(n1): place(sfx, key(), 23.9 + i * (1.1 / n1) + rng.uniform(-.008, .008), .38)
for i in range(16): place(sfx, key(), 25.15 + i * (.6 / 16), .38)
place(sfx, pop(700), 25.0, .45)                                        # badge date limite
place(sfx, click(), 25.97, .9); place(sfx, bell(93, .8) * .3, 26.02)   # envoi du formulaire
place(sfx, shimmer(.9), 27.95, .5)
sfx = reverb(sfx, .9, .18)

write('music.wav', mus)
write('sfx.wav', sfx)
print('ok')
