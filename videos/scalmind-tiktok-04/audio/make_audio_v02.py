"""Bande son de la pub Noël SCALMIND CG v02 (30 s, 120 BPM).
Voix off ElevenLabs (Mbayo) découpée en segments et replacée sur le montage de v02.html,
musique synthétisée qui baisse sous la voix (ducking), un bruitage par événement visible.
Sortie : audio/mix_v02_pre.wav (niveau final réglé dans build_v02.sh)."""
import numpy as np, wave, os
SR = 44100; DUR = 30.0; N = int(SR * DUR)
rng = np.random.default_rng(11)
HERE = os.path.dirname(os.path.abspath(__file__))

def read_wav(path):
    w = wave.open(path); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768
    if w.getnchannels() == 2: x = x.reshape(-1, 2).mean(1)
    return x
def write(name, x):
    pk = np.abs(x).max()
    if pk > .99: x = x / pk * .99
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
def lp(x, cut):
    cut = np.broadcast_to(np.asarray(cut, float), x.shape[:1])
    a = np.exp(-2 * np.pi * cut / SR); y = np.zeros_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a[i]) * x[i] + a[i] * s; y[i] = s
    return y
def lpf(x, cut):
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

# ---------------- instruments (mêmes timbres que la v01)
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
    return x * np.minimum(1, t / .8) * np.minimum(1, (d - t) / .6)
def sub_hit(f0=70, f1=32, d=1.2):
    t = T(d); f = f1 + (f0 - f1) * np.exp(-t * 4); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.6)
def whoosh(d=.6, up=True):
    t = T(d); n = rng.standard_normal(len(t)); p = t / d
    cut = 300 + 5000 * (p if up else 1 - p) ** 2
    return lp(n, cut) * np.sin(np.pi * np.clip(p, 0, 1)) ** (1.5 if up else .8) * .9
def riser(d=1.15):
    t = T(d); p = t / d; n = lp(rng.standard_normal(len(t)), 400 + 9000 * p ** 2)
    return (n + np.sin(2 * np.pi * np.cumsum(200 + 900 * p ** 2) / SR) * .25) * p ** 2.2
def impact():
    t = T(2.2); return sub_hit(95, 28, 2.2) * 1.1 + lpf(rng.standard_normal(len(t)), 3500) * np.exp(-t * 9) * .7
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
# nouveaux timbres de Noël et de papier
def jingle(g=1.0):  # grelots
    t = T(.22); n = lpf(hpf(rng.standard_normal(len(t)), 5500), 12000) * np.exp(-t * 28) * .5
    tones = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t * (22 + k * 4)) for k, f in enumerate((5230, 6150, 7340, 8810))) * .12
    return (n + tones) * g
def paper():  # page arrachée
    t = T(.12); n = rng.standard_normal(len(t)); return lpf(hpf(n, 1200), 6000) * np.exp(-t * 35) * (1 - np.exp(-t * 400)) * .9
def scribble(d=.5):  # marqueur
    t = T(d); n = lpf(hpf(rng.standard_normal(len(t)), 2200), 7000)
    return n * (.55 + .45 * np.sin(2 * np.pi * 11 * t) ** 2) * np.sin(np.pi * t / d) ** .7 * .22
def marimba(m, d=.5):
    t = T(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30)) * np.exp(-t * 9) * env(len(t), .002, d)

# ---------------- voix off : segments [début source, fin source, décalage] (identiques à v02.html)
SEG = [[0, 2.67, .5], [2.67, 3.785, 1.0], [3.785, 5.638, 1.5], [5.638, 8.65, 1.9], [8.65, 9.822, 2.6], [9.822, 11.86, 2.9],
       [11.86, 13.6, 4.07], [13.6, 15.34, 5.58], [15.34, 17.126, 5.75], [17.126, 19.4, 5.95]]
src = read_wav(os.path.join(HERE, 'vo_raw.wav'))
src = hpf(src, 80)
vo = np.zeros(N)
for a, b, o in SEG:
    i0, i1 = int(a * SR), min(len(src), int(b * SR)); seg = src[i0:i1].copy()
    f = int(.008 * SR); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    j = int((a + o) * SR); vo[j:j + len(seg)] += seg[:N - j]
# niveau voix : RMS des passages parlés ≈ -17 dBFS
act = np.abs(vo) > 0
r = np.sqrt(np.mean(vo[np.convolve(act, np.ones(2205), 'same') > 0] ** 2)); vo *= 10 ** (-17 / 20) / r
# enveloppe de voix pour le ducking (attaque 40 ms, relâche 300 ms)
# présence de voix (RMS 50 ms > -42 dBFS), lissée : attaque 60 ms, relâche 380 ms
hop = int(.01 * SR); nb = N // hop
rms = np.array([np.sqrt(np.mean(vo[k * hop:(k + 1) * hop + 1100] ** 2)) for k in range(nb)])
gate_v = (20 * np.log10(rms + 1e-9) > -42).astype(float)
sm = np.zeros(nb); s = 0.0; aa, rr = np.exp(-1 / 6), np.exp(-1 / 38)
for k in range(nb): s = aa * s + (1 - aa) * gate_v[k] if gate_v[k] > s else rr * s + (1 - rr) * gate_v[k]; sm[k] = s
duck_amt = np.interp(np.arange(N), np.arange(nb) * hop, sm)
duck_music = 10 ** (-8.5 * duck_amt / 20)      # musique -8,5 dB sous la voix
duck_sfx = 10 ** (-3.5 * duck_amt / 20)        # bruitages -3,5 dB sous la voix

# ---------------- musique (120 BPM, un temps = 0,5 s)
mus = np.zeros((N, 2)); B = .5
CH = {'Am': [45, 57, 60, 64, 71], 'F': [41, 57, 60, 64, 67], 'C': [48, 55, 59, 64, 67], 'G': [43, 55, 59, 62, 69], 'Cmaj': [36, 55, 59, 64, 71, 74]}
prog = [(0, 2, 'Am'), (2, 4, 'F'), (4, 6, 'C'), (6, 8, 'G'), (8, 10, 'Am'), (10, 11.25, 'F'), (11.25, 12.66, 'C'), (12.66, 15, 'G'),
        (16, 17, 'Am'), (17, 18, 'F'), (18, 19, 'C'), (19, 21, 'G'), (21, 23, 'Am'), (23, 25.45, 'F'), (25.45, 30, 'Cmaj')]
def chord_at(t):
    for a, b, c in prog:
        if a <= t < b: return c
    return 'Am'
padbus = np.zeros((N, 2))
for a, b, c in prog:
    for k, m in enumerate(CH[c][1:]): place(padbus, pad_note(m, b - a + .7) * .09, a, pan=(-.35 + .7 * k / 4))
padbus = lpf(padbus, 2600)
gate = np.ones(N); i0, i1 = int(14.7 * SR), int(15.2 * SR); gate[i0:i1] = np.linspace(1, .15, i1 - i0); gate[i1:int(16 * SR)] = .15
mus += reverb(padbus, 2.4, .45) * gate[:, None]
def section(a, b, kick_g=1.0, clap_on=False, hats=True, bass=True, arp=False, half=False, bells=False):
    t = a
    while t < b - 1e-6:
        k = round((t - a) / B)
        if not half or k % 2 == 0: place(mus, kick(kick_g), t, .9)
        if clap_on and k % 2 == 1: place(mus, clap(), t, .55)
        if hats:
            place(mus, hat(), t + .25, .35, pan=.25)
            if k % 2 == 1: place(mus, hat(True), t + .25, .18, pan=-.2)
        if bells:
            for j in range(4): place(mus, jingle(.5 if j % 2 else .8), t + j * .125, .5, pan=(.3 if j % 2 else -.1))
        if bass:
            root = CH[chord_at(t)][0] + 12
            for s_ in (0, .25):
                tt = T(.22); b_ = (np.sin(2 * np.pi * hz(root) * tt) + .35 * np.sin(2 * np.pi * hz(root) * 2 * tt)) * env(len(tt), .004, .16) * np.minimum(1, tt / .03)
                place(mus, b_ * .55, t + s_)
        if arp:
            notes = CH[chord_at(t)][1:]
            for j in range(4): place(mus, pluck(notes[(k * 4 + j) % len(notes)] + 12, .3) * .16, t + j * .125, pan=(-.3 if j % 2 else .3))
        t += B
# intro : arpège seul, puis le groove s'installe sur « digitale »
for k in range(8):
    notes = CH['Am'][1:]; place(mus, pluck(notes[k % 4] + 12, .4) * .14, .25 * k + 0.0, pan=(-.3 if k % 2 else .3))
section(2.0, 3.5, .7, hats=False, bass=False, arp=True)
section(3.5, 7.5, .85, bass=True, arp=True)
section(7.5, 11.25, .9, clap_on=True, bass=True, arp=True)
section(11.25, 12.66, .75, hats=False, bass=True, half=True, bells=True)           # pause de Noël : grelots
section(12.66, 14.75, .95, clap_on=True, bass=True, arp=True)
for k in range(8): place(mus, clap(), 14.0 + k * .0625 * (1 + (k > 5)), .25 + .05 * k)  # roulement
section(16.0, 19.0, 1.15, clap_on=True, bass=True, arp=True, bells=True)           # le drop
section(19.0, 23.0, .85, bass=True, arp=False)
section(23.0, 25.45, .85, bass=True, arp=True, bells=True)
section(25.5, 28.5, .8, bass=True, arp=True, hats=True)
# respiration avant le prix : tic-tac de l'anneau
for k in range(4): place(mus, tick(2600 if k % 2 else 3200, .5) + tick(900, .15), 15.0 + .25 * k)
for k in range(4): place(mus, tick(2600 if k % 2 else 3200, .6) + tick(900, .18), 15.5 + .125 * k)
place(mus, riser(1.1), 14.9, .6)
place(mus, impact(), 16.0, 1.3)
place(mus, sub_hit(85, 30, 1.6), 16.55, .8)
for t in (2.0, 7.4, 11.25, 19.0, 23.0): place(mus, sub_hit(80, 34, 1.4), t, .6)
# mélodie de cloches sur « Noël »
for k, m in enumerate([88, 91, 95, 100]): place(mus, bell(m, 1.4) * .22, 11.86 + k * .09, pan=(-.3 + .2 * k))
# signature du logo
sig = np.zeros((N, 2))
for k, m in enumerate([76, 79, 83]):
    place(sig, bell(m, 1.8) * .35, 25.5 + .1 * k, pan=(-.3 + .3 * k)); place(sig, pluck(m, .6) * .3, 25.5 + .1 * k, pan=(-.3 + .3 * k))
place(sig, bell(88, 2.4) * .42, 25.87); place(sig, sub_hit(70, 30, 2.0), 25.5, .8)
mus += reverb(sig, 2.2, .5)
fade = np.ones(N); j = int(29.0 * SR); fade[j:] = np.linspace(1, 0, N - j) ** 1.6
fade[:int(.3 * SR)] = np.linspace(.3, 1, int(.3 * SR))
auto = np.interp(np.arange(N) / SR, [0, 1.9, 2.1, 15.9, 16.0, 19.0, 19.3, 25.4, 25.5, 30], [.85, .85, 1, 1, 1.25, 1.2, .95, .95, 1.15, 1.15])
mus *= (fade * auto)[:, None]
mus = mus / (np.sqrt(np.mean(mus ** 2)) + 1e-9) * 10 ** (-19.5 / 20)   # RMS musique ≈ -21 dBFS avant ducking
mus_free = mus.copy()
mus *= duck_music[:, None]

# ---------------- bruitages (temps = v02.html)
sfx = np.zeros((N, 2))
W = {'digitale': 2.42, 'site': 3.96, 'pro': 4.32, 'image': 5.58, 'marque': 5.9, 'plus': 6.34, 'forte': 6.58, 'IA1': 8.38, 'reponse': 9.74,
     'Noel': 11.88, 'plus2': 13.62, 'assistant': 14.02, '80': 16.0, '000': 16.55, 'francs': 16.71, 'ecris': 19.3, 'numero': 20.38,
     'developpeur': 21.43, 'jusquau': 23.83, '25': 24.19, 'decembre': 24.59}
CUTS_WIPE = [1.82, 3.638, 7.398, 8.76, 11.253, 12.66, 14.95, 18.98, 21.14, 22.896, 25.45]
for c in CUTS_WIPE: place(sfx, whoosh(.42, True), c - .3, .55, pan=rng.uniform(-.3, .3))
# plan 1 : carte photo, anneau, barre de recherche, frappe
place(sfx, whoosh(.5, False), 0.02, .45); place(sfx, pop(560), .6, .4)
for i in range(14): place(sfx, key(), .85 + i * (.6 / 14) + rng.uniform(-.006, .006), .45)
# plan 2 : cœur + logos
place(sfx, pop(420), 1.97, .6); place(sfx, sub_hit(90, 40, .6), 1.97, .3)
for k in range(6): place(sfx, pop(700 + 90 * k), 2.30 + .05 * k, .42, pan=(-.4 + .16 * k))
place(sfx, shimmer(1.2), 2.35, .7)
# plan 3 : ordinateur, puce, étiquette
place(sfx, whoosh(.45, False), 3.65, .5); place(sfx, tick(2400, .5), W['site']); place(sfx, pop(780), W['pro'], .5)
# plan 4 : vue éclatée, libellés, claquement sur « forte »
place(sfx, whoosh(.5, True), 5.2, .45)
for t in (5.53, 5.85, 6.29): place(sfx, pop(860), t, .4, pan=rng.uniform(-.3, .3))
place(sfx, sub_hit(110, 40, .5), W['forte'] - .02, .55); place(sfx, clap(), W['forte'] - .02, .35)
# plan 5 : orbe IA
place(sfx, sub_hit(70, 35, 1.0), 7.42, .45); place(sfx, shimmer(1.0), 7.45, .9)
for k in range(4): place(sfx, pop(900 + 80 * k), W['IA1'] - .1 + .06 * k, .38, pan=(-.3 + .2 * k))
# plan 6 : chat
place(sfx, whoosh(.45, False), 8.78, .45); place(sfx, pop(720), 9.03, .5)
for k in range(3): place(sfx, tick(1500, .12), 9.45 + .15 * k)
place(sfx, pop(560), W['reponse'] - .03, .55); place(sfx, pop(820), 10.15, .35); place(sfx, scribble(.5), 10.29, .8)
# plan 7 : Noël (boules qui tombent)
place(sfx, bell(96, .7) * .4, 11.55, pan=-.4); place(sfx, bell(100, .7) * .35, 11.65, pan=.4); place(sfx, shimmer(1.3), 11.3, .8)
# plan 8 : cadeau
place(sfx, whoosh(.45, False), 12.68, .5); place(sfx, sub_hit(80, 40, .4), 13.12, .3)
place(sfx, pop(300), W['plus2'] - .08, .75); place(sfx, whoosh(.5, True), W['plus2'] - .05, .45); place(sfx, shimmer(1.2), W['plus2'], .9)
place(sfx, pop(520), W['plus2'] + .05, .5); place(sfx, pop(880), W['plus2'] + .2, .45); place(sfx, pop(620), W['assistant'], .5)
for k, m in enumerate([84, 88, 91]): place(sfx, bell(m, .9) * .2, W['plus2'] + .05 + k * .06)
# plan 9 : prix
place(sfx, whoosh(.35, True), W['francs'] - .2, .4); place(sfx, pop(380), 17.38, .55); place(sfx, shimmer(1.2), 17.7, .6)
# plan 10 : message + numéro + envoi
place(sfx, whoosh(.5, False), 19.0, .45)
m1 = 'Bonjour ! Je veux mon site 🎄'
for i in range(len(m1)): place(sfx, key(), 19.35 + i * (.57 / len(m1)) + rng.uniform(-.005, .005), .42)
for i in range(17): place(sfx, key(), 20.28 + i * (.34 / 17), .42)
place(sfx, click(), 20.78, .85); place(sfx, bell(93, .8) * .32, 20.85)
# plan 11 : sonnerie
for k, (t0) in enumerate((21.2, 21.85)):
    for j, m in enumerate([88, 91, 95, 91]): place(sfx, marimba(m, .35) * .22, t0 + j * .11, pan=.25)
place(sfx, pop(640), 21.4, .5)
# plan 12 : calendrier
place(sfx, whoosh(.5, False), 22.9, .45)
for k in range(10): place(sfx, paper(), 23.216 + k * ((24.07 - 23.216) / 10) + .03, .55, pan=rng.uniform(-.4, .1))
place(sfx, sub_hit(100, 40, .5), W['25'], .5); place(sfx, bell(91, 1.0) * .3, W['decembre'])
place(sfx, scribble(.5), 24.64, .9)
# plan 13 : carte, CTA
place(sfx, pop(500), 26.45, .4); place(sfx, pop(700), 27.0, .45); place(sfx, shimmer(1.0), 27.05, .5)
sfx = reverb(sfx, .9, .18)
sfx = sfx / (np.abs(sfx).max() + 1e-9) * .35
sfx_free = sfx.copy()
sfx *= duck_sfx[:, None]

vo_st = np.stack([vo, vo], 1)
mix = mus + sfx + vo_st
write('vo_v02.wav', vo_st); write('music_v02.wav', mus); write('sfx_v02.wav', sfx)
write('mix_v02_pre.wav', mix)
write('mix_v02_novo_pre.wav', mus_free + sfx_free)   # version sans voix : pas de ducking
print('ok', 'peak', np.abs(mix).max())
