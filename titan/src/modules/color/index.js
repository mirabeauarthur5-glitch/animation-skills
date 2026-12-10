// TITAN Color Studio : LUT 3D générées mathématiquement (format .cube, libres),
// étalonnage primaire et application via lut3d.
import fs from 'node:fs';
import path from 'node:path';
import { asset } from '../../core/paths.js';

const clamp = (v) => Math.min(1, Math.max(0, v));
const luma = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const mix = (a, b, t) => a + (b - a) * t;
const sCurve = (v, k) => clamp(0.5 + (v - 0.5) * k - (k - 1) * 0.5 * (v - 0.5) * Math.abs(v - 0.5) * 2 * 0);
const contrast = (v, k) => clamp((v - 0.5) * k + 0.5);
const smooth = (v) => v * v * (3 - 2 * v);

/** Looks : fonction (r,g,b) ∈ [0,1] → [r,g,b]. Créations TITAN, domaine public (CC0). */
export const LOOKS = {
  'teal-orange': {
    label: 'Teal & orange (blockbuster)',
    fn: (r, g, b) => {
      const l = luma(r, g, b);
      const t = smooth(l);
      // ombres vers le bleu-vert, hautes lumières vers l'orange
      const sh = [-0.06, 0.02, 0.08], hi = [0.08, 0.02, -0.08];
      return [r, g, b].map((c, i) => contrast(c + mix(sh[i], hi[i], t), 1.08));
    },
  },
  'film-chaud': {
    label: 'Film chaud',
    fn: (r, g, b) => {
      const lift = 0.04;
      return [clamp(r * 1.05 + lift), clamp(g * 1.0 + lift * 0.8), clamp(b * 0.88 + lift * 0.6)].map((c) => contrast(c, 1.05));
    },
  },
  'nuit-froide': {
    label: 'Nuit froide',
    fn: (r, g, b) => {
      const l = luma(r, g, b);
      return [clamp(mix(r, l, 0.3) * 0.9), clamp(mix(g, l, 0.3) * 0.98), clamp(mix(b, l, 0.3) * 1.12 + 0.03)].map((c) => contrast(c, 1.1));
    },
  },
  'bleach-bypass': {
    label: 'Bleach bypass',
    fn: (r, g, b) => {
      const l = luma(r, g, b);
      return [r, g, b].map((c) => contrast(mix(c, l, 0.55), 1.3));
    },
  },
  'vintage-delave': {
    label: 'Vintage délavé',
    fn: (r, g, b) => {
      const fade = (c) => 0.08 + c * 0.84;
      return [clamp(fade(r) * 1.04), clamp(fade(g) * 1.0), clamp(fade(b) * 0.9 + 0.03)];
    },
  },
  'nb-contraste': {
    label: 'Noir & blanc contrasté',
    fn: (r, g, b) => {
      const l = contrast(luma(r, g, b), 1.35);
      return [l, l, l];
    },
  },
  'pastel-doux': {
    label: 'Pastel doux',
    fn: (r, g, b) => {
      const l = luma(r, g, b);
      return [r, g, b].map((c) => clamp(mix(c, l, 0.25) * 0.9 + 0.1));
    },
  },
  'luxe-or': {
    label: 'Luxe doré',
    fn: (r, g, b) => {
      const l = luma(r, g, b);
      const t = smooth(l);
      return [clamp(r + 0.06 * t), clamp(g + 0.03 * t), clamp(b - 0.05 * t)].map((c) => contrast(c, 1.12));
    },
  },
};

/** Écrit une LUT 3D .cube (taille 17 ou 33). */
export function writeCube(file, fn, { size = 17, title = path.basename(file, '.cube') } = {}) {
  const lines = [`TITLE "${title}"`, '# Genere par TITAN Color Studio - domaine public (CC0)', `LUT_3D_SIZE ${size}`, 'DOMAIN_MIN 0.0 0.0 0.0', 'DOMAIN_MAX 1.0 1.0 1.0'];
  const n = size - 1;
  // Ordre .cube : rouge varie le plus vite.
  for (let bi = 0; bi < size; bi++) {
    for (let gi = 0; gi < size; gi++) {
      for (let ri = 0; ri < size; ri++) {
        const out = fn(ri / n, gi / n, bi / n);
        lines.push(out.map((v) => clamp(v).toFixed(6)).join(' '));
      }
    }
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, lines.join('\n') + '\n');
  return file;
}

/** Lit une .cube et vérifie sa cohérence (utilisé par les tests et le Technical Director). */
export function readCube(file) {
  const txt = fs.readFileSync(file, 'utf8');
  const size = Number((txt.match(/LUT_3D_SIZE\s+(\d+)/) || [])[1]);
  const data = txt.split('\n').filter((l) => /^[\d.\-]+\s+[\d.\-]+\s+[\d.\-]+\s*$/.test(l)).map((l) => l.trim().split(/\s+/).map(Number));
  if (!size || data.length !== size ** 3) throw new Error(`LUT invalide : ${file}`);
  return { size, data };
}

export function generateLuts(dir = asset('luts'), size = 33) {
  const written = [];
  for (const [id, look] of Object.entries(LOOKS)) {
    written.push(writeCube(path.join(dir, `${id}.cube`), look.fn, { size, title: look.label }));
  }
  written.push(writeCube(path.join(dir, 'identite.cube'), (r, g, b) => [r, g, b], { size, title: 'Identite' }));
  return written;
}

/** Chemin de la LUT d'un look, ou d'un fichier .cube personnel. */
export function lutPath(lookOrFile) {
  if (/\.cube$/i.test(lookOrFile)) return lookOrFile;
  if (!LOOKS[lookOrFile] && lookOrFile !== 'identite') throw new Error(`Look inconnu : ${lookOrFile}. Disponibles : ${Object.keys(LOOKS).join(', ')}`);
  const p = asset('luts', `${lookOrFile}.cube`);
  if (!fs.existsSync(p)) generateLuts();
  return p;
}

/** Étalonnage primaire → chaîne de filtres FFmpeg. */
export function gradeFilter({ exposure = 0, contrast: c = 1, saturation = 1, gamma = 1, temperature } = {}) {
  const parts = [];
  if (exposure || c !== 1 || saturation !== 1 || gamma !== 1) {
    parts.push(`eq=brightness=${(exposure * 0.25).toFixed(3)}:contrast=${c}:saturation=${saturation}:gamma=${gamma}`);
  }
  if (temperature) parts.push(`colortemperature=temperature=${Math.round(temperature)}`);
  return parts.join(',');
}

export { sCurve };
