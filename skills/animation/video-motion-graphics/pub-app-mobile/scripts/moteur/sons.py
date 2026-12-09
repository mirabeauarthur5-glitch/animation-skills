#!/usr/bin/env python3
"""Sons de l'agence, entièrement synthétisés (aucun droit à payer).

python3 moteur/sons.py bibliotheque assets/sons            -> un .wav par effet + la boucle musicale
python3 moteur/sons.py mixage <cues.json> <sortie.wav>     -> musique 120 BPM + effets calés sur les cues de la vidéo
"""
import json
import math
import os
import sys
import wave

import numpy as np

SR = 44100
rng = np.random.default_rng(7)


# ---------- outils ----------
def t_axis(d):
    return np.arange(int(d * SR)) / SR


def env(d, a=0.005, dec=0.2, curve=4.0):
    t = t_axis(d)
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-curve * np.maximum(0, t - a) / max(dec, 1e-4))
    return e


def onepole_lp(x, cut):
    """Passe-bas à un pôle ; cut peut varier dans le temps (tableau)."""
    cut = np.broadcast_to(np.asarray(cut, dtype=float), x.shape)
    a = 1 - np.exp(-2 * math.pi * cut / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return y


def fft_filter(x, lo=None, hi=None):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.ones_like(f)
    if lo:
        g *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi:
        g *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * g, len(x))


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


def noise(d):
    return rng.standard_normal(int(d * SR))


# ---------- effets ----------
def fx_key():
    d = 0.05
    x = fft_filter(noise(d), lo=1800, hi=9000) * env(d, 0.001, 0.012, 3)
    x += 0.4 * np.sin(2 * math.pi * 2400 * t_axis(d)) * env(d, 0.001, 0.008, 3)
    return norm(x, 0.35)


def fx_tap():
    d = 0.12
    t = t_axis(d)
    x = np.sin(2 * math.pi * (700 + 500 * np.exp(-t * 60)) * t) * env(d, 0.001, 0.04, 3)
    x += 0.3 * fft_filter(noise(d), lo=2000) * env(d, 0.001, 0.01, 3)
    return norm(x, 0.6)


def fx_whoosh(d=0.6, up=True):
    t = t_axis(d)
    shape = np.sin(math.pi * np.minimum(1, t / d)) ** 2
    cut = 300 + 5000 * (t / d if up else 1 - t / d) ** 1.5
    x = onepole_lp(noise(d), cut) * shape
    return norm(fft_filter(x, lo=150, hi=4500), 0.6)


def fx_whoosh_court():
    return fx_whoosh(0.32)


def fx_swoosh():
    d = 0.45
    t = t_axis(d)
    shape = np.sin(math.pi * np.minimum(1, t / d)) ** 3
    x = onepole_lp(noise(d), 1200 + 7000 * (t / d) ** 2) * shape
    x += 0.15 * np.sin(2 * math.pi * (300 + 900 * t / d) * t) * shape
    return norm(fft_filter(x, lo=400, hi=7000), 0.5)


def fx_riser():
    d = 1.0
    t = t_axis(d)
    shape = (t / d) ** 2
    x = onepole_lp(noise(d), 200 + 9000 * (t / d) ** 3) * shape
    x += 0.35 * np.sin(2 * math.pi * (110 * 2 ** (3 * t / d)) * t) * shape
    return norm(x, 0.6)


def fx_impact():
    d = 1.4
    t = t_axis(d)
    boom = np.sin(2 * math.pi * (38 + 70 * np.exp(-t * 18)) * t) * env(d, 0.002, 0.5, 2.5)
    crack = fft_filter(noise(d), lo=800, hi=8000) * env(d, 0.001, 0.06, 3)
    return norm(boom + 0.35 * crack, 0.95)


def fx_pop():
    d = 0.18
    t = t_axis(d)
    x = np.sin(2 * math.pi * (420 + 900 * (1 - np.exp(-t * 40))) * t) * env(d, 0.001, 0.06, 3)
    return norm(x, 0.55)


def fx_notif():
    d = 0.9
    t = t_axis(d)
    a = np.sin(2 * math.pi * 1174.7 * t) * env(d, 0.002, 0.35, 3)
    b = np.zeros_like(t)
    k = int(0.11 * SR)
    b[k:] = (np.sin(2 * math.pi * 1568 * t[: len(t) - k]) * env(d, 0.002, 0.45, 3)[: len(t) - k])
    x = a + 0.8 * b + 0.15 * np.sin(2 * math.pi * 2349 * t) * env(d, 0.002, 0.2, 3)
    return norm(x, 0.45)


def fx_tick():
    d = 0.06
    x = fft_filter(noise(d), lo=3000) * env(d, 0.0005, 0.006, 3)
    x += 0.5 * np.sin(2 * math.pi * 1800 * t_axis(d)) * env(d, 0.0005, 0.01, 3)
    return norm(x, 0.4)


def fx_toggle():
    d = 0.2
    x = np.zeros(int(d * SR))
    c = fx_tap()[: int(0.06 * SR)]
    x[: len(c)] += c
    x[int(0.07 * SR): int(0.07 * SR) + len(c)] += 0.7 * c
    return norm(x, 0.55)


def fx_confetti():
    d = 1.6
    x = fx_impact()[: int(d * SR)] * 0.5
    x[: len(fx_pop())] += fx_pop()
    t = t_axis(d)
    for i in range(26):
        s = int(rng.uniform(0.02, 1.0) * SR)
        f = rng.uniform(2500, 6000)
        n = int(0.08 * SR)
        if s + n < len(x):
            x[s:s + n] += 0.12 * np.sin(2 * math.pi * f * t[:n]) * np.exp(-t[:n] * 60)
    return norm(x, 0.8)


def fx_send():
    d = 0.35
    t = t_axis(d)
    x = np.sin(2 * math.pi * (500 + 1300 * (t / d) ** 0.6) * t) * np.sin(math.pi * t / d) ** 2
    x += 0.4 * fx_swoosh()[: len(t)]
    return norm(x, 0.5)


FX = {
    'key': fx_key, 'tap': fx_tap, 'whoosh': fx_whoosh, 'whoosh-court': fx_whoosh_court, 'swoosh': fx_swoosh,
    'riser': fx_riser, 'impact': fx_impact, 'pop': fx_pop, 'notif': fx_notif, 'tick': fx_tick,
    'toggle': fx_toggle, 'confetti': fx_confetti, 'send': fx_send,
}


# ---------- musique 120 BPM ----------
def kick():
    d = 0.45
    t = t_axis(d)
    return np.sin(2 * math.pi * (48 + 110 * np.exp(-t * 32)) * t) * env(d, 0.001, 0.22, 3)


def clap():
    d = 0.3
    x = fft_filter(noise(d), lo=900, hi=7000)
    e = env(d, 0.001, 0.09, 3)
    for k in (0.012, 0.024):
        e = e + 0.6 * np.roll(env(d, 0.001, 0.01, 3), int(k * SR))
    return x * e * 0.5


def hat(open_=False):
    d = 0.25 if open_ else 0.06
    return fft_filter(noise(d), lo=7000) * env(d, 0.001, 0.12 if open_ else 0.02, 3) * 0.25


def note(freq, d, kind='pad'):
    t = t_axis(d)
    if kind == 'pad':
        x = sum(np.sin(2 * math.pi * freq * m * (1 + det) * t) / (m ** 1.6)
                for m in (1, 2, 3, 4) for det in (-0.004, 0.004))
        e = np.minimum(1, t / 0.35) * np.minimum(1, (d - t) / 0.4)
        return x * e * 0.08
    if kind == 'bass':
        x = np.sin(2 * math.pi * freq * t) + 0.3 * np.sin(2 * math.pi * 2 * freq * t)
        return x * env(d, 0.005, d * 0.8, 1.2) * 0.35
    x = np.sin(2 * math.pi * freq * t) + 0.25 * np.sin(2 * math.pi * 3 * freq * t)  # pluck
    return x * env(d, 0.002, 0.18, 3) * 0.12


def wood():
    """percussion boisée (type woodblock / conga courte)"""
    d = 0.12
    t = t_axis(d)
    x = np.sin(2 * math.pi * 820 * t) + 0.5 * np.sin(2 * math.pi * 1310 * t)
    return x * env(d, 0.001, 0.04, 3) * 0.35


def read_wav_mono(path):
    with wave.open(path, 'rb') as w:
        n, ch, sr = w.getnframes(), w.getnchannels(), w.getframerate()
        x = np.frombuffer(w.readframes(n), dtype='<i2').astype(float) / 32768
    x = x.reshape(-1, ch).mean(axis=1)
    if sr != SR:
        x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
    return x


def midi(n):
    return 440 * 2 ** ((n - 69) / 12)


CHORDS = [  # une mesure par accord (2 s à 120 BPM)
    ([53, 57, 60, 64], 41),  # Fa maj7
    ([57, 60, 64, 67], 45),  # La min7
    ([50, 53, 57, 60], 38),  # Ré min7
    ([48, 52, 55, 59], 36),  # Do maj7
]


def music(dur, drops, bpm=120, afro=False):
    """drops : moments où la batterie entre ou s'arrête [(début, fin)] avec batterie complète.
    afro : grosse caisse décalée (3-3-2), shaker en doubles croches et percussion boisée."""
    out = np.zeros(int((dur + 2) * SR))
    beat = 60.0 / bpm

    def add(sig, at, g=1.0):
        s = int(at * SR)
        e = min(len(out), s + len(sig))
        if s < len(out) and e > s:
            out[s:e] += sig[: e - s] * g

    full = lambda tt: any(a <= tt < b for a, b in drops)
    bar = 4 * beat
    nbar = int(dur / bar) + 1
    arp = [0, 2, 1, 3, 2, 1, 3, 2]
    if afro:
        for b in range(nbar):
            chord, root = CHORDS[b % 4]
            t0 = b * bar
            for n in chord:
                add(note(midi(n), bar * 1.05, 'pad'), t0, 0.8)
            for i, st in enumerate([0, 3, 6, 8, 10, 13]):  # mélodie pincée syncopée
                add(note(midi(chord[arp[i]] + 12), 0.3, 'pluck'), t0 + st * beat / 4)
            for st in range(16):
                tt = t0 + st * beat / 4
                add(hat(), tt, (0.55 if st % 2 else 0.3) * (1.0 if full(tt) else 0.5))  # shaker
                if not full(tt):
                    continue
                if st in (0, 6, 12):
                    add(kick(), tt, 0.85)
                if st in (4, 12):
                    add(clap(), tt, 0.55)
                if st in (3, 7, 10, 14):
                    add(wood(), tt, 0.5)
                if st in (0, 6, 10):
                    add(note(midi(root), beat * 0.9, 'bass'), tt, 1.1)
        return out
    for b in range(nbar):
        chord, root = CHORDS[b % 4]
        t0 = b * bar
        for n in chord:
            add(note(midi(n), bar * 1.05, 'pad'), t0)
        for i in range(8):
            tt = t0 + i * beat / 2
            add(note(midi(chord[arp[i]] + 12), 0.3, 'pluck'), tt)
        for i in range(4):
            tt = t0 + i * beat
            if full(tt):
                add(kick(), tt, 0.9)
                if i % 2 == 1:
                    add(clap(), tt, 0.8)
                add(note(midi(root), 0.45, 'bass'), tt + (beat / 2 if i % 2 else 0))
            add(hat(), tt + beat / 2, 1.0 if full(tt) else 0.5)
            if full(tt) and i == 3:
                add(hat(True), tt + beat / 2, 0.8)
    return out


def write_wav(path, x):
    x = np.clip(x, -1, 1)
    st = np.stack([x, x], axis=1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((st * 32767).astype('<i2').tobytes())


def main():
    mode = sys.argv[1]
    if mode == 'bibliotheque':
        d = sys.argv[2]
        os.makedirs(d, exist_ok=True)
        for name, f in FX.items():
            write_wav(os.path.join(d, f'{name}.wav'), f())
        write_wav(os.path.join(d, 'musique-120bpm-boucle-8s.wav'), norm(music(8, [(0, 8)])[: 8 * SR], 0.8))
        print('sons écrits dans', d)
        return
    cues = json.load(open(sys.argv[2]))
    dur = cues['duree']
    # batterie : entre au premier panoramique, coupe pendant la montée, revient sur l'impact
    # batterie : par défaut celle du reel 35 s ; une page peut donner ses propres moments (AUDIO.batterie) et son tempo
    drops = cues.get('batterie') or [(4.5, 8.2), (9.15, 29.6), (29.9, dur - 1.0)]
    m = music(dur, [tuple(d) for d in drops], bpm=cues.get('bpm', 120), afro=cues.get('afro', False))
    m = fft_filter(m, hi=9000) * cues.get('volume_musique', 0.32)
    mix = m[: int(dur * SR)].copy()
    voix = np.zeros_like(mix)
    for at, f in cues.get('voix', []):
        v = read_wav_mono(f)
        a = int(at * SR); e = min(len(voix), a + len(v))
        if e > a:
            voix[a:e] += v[: e - a]
    if cues.get('voix'):
        # la musique s'efface sous la voix (attaque 80 ms, relâche 400 ms)
        lvl = (np.abs(voix) > 0.01).astype(float)
        k = int(0.4 * SR); lvl = np.convolve(lvl, np.ones(k) / k, mode='same') > 0.02
        g = 1 - cues.get('ducking', 0.55) * onepole_lp(lvl.astype(float), 3.0)
        mix *= g
    cache = {k: f() for k, f in FX.items()}
    gains = {'key': 0.55, 'tick': 0.6, 'tap': 0.8, 'pop': 0.8, 'notif': 0.7, 'whoosh': 0.75, 'whoosh-court': 0.7,
             'swoosh': 0.7, 'riser': 0.7, 'impact': 0.9, 'toggle': 0.8, 'confetti': 0.8, 'send': 0.75}
    for at, kind in cues['cues']:
        s = cache.get(kind)
        if s is None:
            continue
        a = int(at * SR)
        e = min(len(mix), a + len(s))
        if e > a:
            mix[a:e] += s[: e - a] * gains.get(kind, 0.7)
    mix += voix * cues.get('volume_voix', 1.0)
    t = t_axis(dur)
    mix *= np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / cues.get('fondu_fin', 1.2))
    mix = np.tanh(mix * 1.4) / np.tanh(1.4)
    write_wav(sys.argv[3], norm(mix, 0.89))
    print('mixage écrit :', sys.argv[3])


if __name__ == '__main__':
    main()
