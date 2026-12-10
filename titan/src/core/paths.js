// Chemins de TITAN. Tout peut être déplacé par variables d'environnement
// (utile sous Termux pour mettre les gros fichiers sur ~/storage/shared).
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const ASSETS = path.resolve(process.env.TITAN_ASSETS || path.join(ROOT, 'assets'));
export const CACHE = path.resolve(process.env.TITAN_CACHE || path.join(ROOT, '.cache'));
export const OUTPUT = path.resolve(process.env.TITAN_OUTPUT || path.join(ROOT, 'output'));

export const ASSET_DIRS = [
  'fonts', 'icons', 'emojis', 'textures', 'overlays', 'transitions', 'sound-effects',
  'music', 'luts', 'presets', 'particles', 'templates', 'samples', 'backgrounds', 'personal',
];

export function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function asset(...parts) {
  return path.join(ASSETS, ...parts);
}

/** Résout un chemin de ressource : absolu, relatif au projet, ou « asset:fonts/x.ttf ». */
export function resolveMedia(src, baseDir = process.cwd()) {
  if (typeof src !== 'string' || !src) throw new Error('Chemin de média vide');
  if (src.startsWith('asset:')) return asset(src.slice(6));
  return path.isAbsolute(src) ? src : path.resolve(baseDir, src);
}
