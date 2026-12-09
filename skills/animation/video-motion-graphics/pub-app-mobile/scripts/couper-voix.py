#!/usr/bin/env python3
"""Coupe une prise de voix off en répliques, au milieu des vrais silences.

    python3 scripts/couper-voix.py <prise.mp3> <nb-repliques> <dossier-sortie> [--vers 2.3,5.4,7.8]

- Repère les silences avec ffmpeg (silencedetect), garde les nb-1 plus longs
  (ou, avec --vers, le silence le plus proche de chaque temps donné, par exemple
  les fins de phrases tirées des horodatages mot à mot, qui arrivent souvent ~0,1 s en retard).
- Coupe au MILIEU de chaque silence : on ne coupe jamais un mot.
- Écrit ligne-1.wav ... ligne-N.wav (48 kHz mono, petits fondus) et affiche leurs durées,
  pour caler window.AUDIO.voix dans la page.
"""
import re
import subprocess
import sys
from pathlib import Path


def silences(path, db=-35, dmin=0.15):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', f'silencedetect=noise={db}dB:d={dmin}', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]
    ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                               capture_output=True, text=True).stdout)
    return list(zip(starts, ends)), dur


def main():
    a = sys.argv[1:]
    if len(a) < 3:
        print(__doc__)
        sys.exit(1)
    src, n, out = a[0], int(a[1]), Path(a[2])
    vers = [float(x) for x in a[a.index('--vers') + 1].split(',')] if '--vers' in a else None
    out.mkdir(parents=True, exist_ok=True)
    sil, dur = silences(src)
    inner = [(s, e) for s, e in sil if s > 0.05 and e < dur - 0.05]   # pas le silence de tête ni de queue
    if vers:
        cuts = [min(inner, key=lambda se: abs((se[0] + se[1]) / 2 - v)) for v in vers]
    else:
        cuts = sorted(inner, key=lambda se: se[1] - se[0], reverse=True)[:n - 1]
    pts = [0.0] + sorted((s + e) / 2 for s, e in cuts) + [dur]
    if len(pts) - 1 != n:
        print(f'Attention : {len(pts) - 1} répliques trouvées au lieu de {n} (silences trop courts ? essayer --vers).')
    for i in range(len(pts) - 1):
        a0, b0 = pts[i], pts[i + 1]
        d = b0 - a0
        f = out / f'ligne-{i + 1}.wav'
        # -ss AVANT -i, puis asetpts : sinon les fondus utilisent les temps d'origine et la réplique sort muette.
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a0:.3f}', '-t', f'{d:.3f}', '-i', src,
                        '-af', f'asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={max(0, d - 0.06):.3f}:d=0.06',
                        '-ar', '48000', '-ac', '1', str(f)], check=True)
        print(f'{f.name}  {a0:6.2f} -> {b0:6.2f}  ({d:.2f} s)')
    print('Coupes :', ' '.join(f'{p:.3f}' for p in pts))


if __name__ == '__main__':
    main()
