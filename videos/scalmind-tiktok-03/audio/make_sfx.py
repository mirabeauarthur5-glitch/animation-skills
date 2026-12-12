"""Bruitages de la vidéo avant/après danse (réutilise les sons synthétisés de la vidéo 01)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, '../../scalmind-tiktok-01/audio/make_audio.py')).read()
src = src[:src.index('# ---------------- musique')]          # instruments seulement
src = src.replace('SR = 44100; DUR = 30.0', 'SR = 44100; DUR = 28.5')
exec(src)
src2 = open(os.path.join(HERE, '../../scalmind-tiktok-01/audio/make_audio.py')).read()
i0 = src2.index('def impact'); exec(src2[i0:src2.index('if not V2:\n', i0)])   # impact, whoosh, tick, pop, ding, key
sfx = np.zeros((N, 2))
CLIP = 22.27; o0 = CLIP + .35; L0 = o0 + 2.8
place(sfx, whoosh(.4), 0.0, .7)
place(sfx, whoosh(.45, up=False), CLIP - .1, 1.0)
for k, ts in enumerate([o0, o0 + .45, o0 + 1.1]): place(sfx, tick(1400 + 200 * k), ts, .7)
place(sfx, impact()[:int(.6 * SR)], o0 + 1.55, .7)
for i in range(3): place(sfx, tick(1000 + 300 * i), L0 + i * .08, .6)
place(sfx, impact(), L0 + .3, 1.0)
place(sfx, pop(700), L0 + .8, .7)
HERE_OUT = os.path.join(HERE, 'sfx.wav')
x = sfx / max(1e-9, np.abs(sfx).max()) * .9
import wave
with wave.open(HERE_OUT, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
print('ok')
