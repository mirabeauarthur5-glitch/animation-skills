// TITAN Audio Studio : effets sonores, normalisation de loudness, mixage, nettoyage.
import fs from 'node:fs';
import path from 'node:path';
import { ffmpeg, probe } from '../../core/ffmpeg.js';
import { asset } from '../../core/paths.js';
import { SFX } from '../assets/generate.js';

export const SFX_TYPES = Object.keys(SFX);

/** Copie un effet sonore de la bibliothèque (ou le régénère s'il manque). */
export async function sfx(type, output) {
  const lib = asset('sound-effects', `${type}.wav`);
  if (!fs.existsSync(lib)) {
    if (!SFX[type]) throw new Error(`Effet inconnu : ${type}. Choix : ${SFX_TYPES.join(', ')}`);
    const { generateAll } = await import('../assets/generate.js');
    await generateAll({ only: ['sfx'] });
  }
  if (output) { fs.copyFileSync(lib, output); return output; }
  return lib;
}

/** Normalisation de loudness EBU R128 en deux passes (mesure puis correction linéaire). */
export async function loudnorm(input, output, { target = -14, truePeak = -1.5 } = {}) {
  const { stderr } = await ffmpeg(['-i', input, '-af', `loudnorm=I=${target}:TP=${truePeak}:LRA=11:print_format=json`, '-f', 'null', '-'], { loglevel: 'info' })
    .catch((e) => ({ stderr: e.stderr || '' }));
  const m = stderr.match(/\{[\s\S]*?"input_i"[\s\S]*?\}/);
  let af = `loudnorm=I=${target}:TP=${truePeak}:LRA=11`;
  if (m) {
    const j = JSON.parse(m[0]);
    af = `loudnorm=I=${target}:TP=${truePeak}:LRA=11:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`;
  }
  const info = await probe(input);
  const vcopy = info.hasVideo && !info.isImage ? ['-c:v', 'copy'] : [];
  await ffmpeg(['-i', input, '-af', `${af},aformat=sample_rates=48000`, ...vcopy, ...(path.extname(output) === '.wav' ? [] : ['-c:a', 'aac', '-b:a', '192k']), output]);
  return output;
}

/** Nettoyage voix : coupe-bas, réduction de bruit FFT, compression douce. */
export async function cleanVoice(input, output) {
  await ffmpeg(['-i', input, '-af', 'highpass=f=80,afftdn=nf=-25,acompressor=threshold=0.1:ratio=3:attack=10:release=200,alimiter=limit=0.95:level=disabled', output]);
  return output;
}
