// TITAN Asset Manager : inventaire, recherche de polices, import de ressources
// personnelles. Les fichiers de l'utilisateur ne sont JAMAIS modifiés ni déplacés :
// on les copie (ou on les référence en lecture seule avec --link).
import fs from 'node:fs';
import path from 'node:path';
import { ASSETS, ASSET_DIRS, asset, ensureDir } from '../../core/paths.js';
import { hashFile, loadJson, saveJson } from './fetch.js';

const TYPE_BY_EXT = {
  video: ['.mp4', '.mov', '.mkv', '.webm', '.m4v', '.3gp'],
  image: ['.jpg', '.jpeg', '.png', '.webp', '.heic', '.gif', '.bmp', '.tif', '.tiff', '.svg'],
  audio: ['.wav', '.mp3', '.m4a', '.aac', '.ogg', '.flac', '.opus'],
  font: ['.ttf', '.otf', '.woff', '.woff2'],
  lut: ['.cube', '.3dl'],
  lottie: ['.json', '.lottie'],
};
export function mediaType(file) {
  const ext = path.extname(file).toLowerCase();
  return Object.entries(TYPE_BY_EXT).find(([, exts]) => exts.includes(ext))?.[0] || 'autre';
}

export function inventory() {
  const out = {};
  for (const d of ASSET_DIRS) {
    const dir = asset(d);
    let files = 0; let bytes = 0;
    if (fs.existsSync(dir)) {
      for (const ent of fs.readdirSync(dir, { withFileTypes: true, recursive: true })) {
        if (!ent.isFile() || ent.name.startsWith('.titan')) continue;
        files++;
        bytes += fs.statSync(path.join(ent.parentPath ?? ent.path, ent.name)).size;
      }
    }
    out[d] = { files, bytes };
  }
  return out;
}

let fontCache;
/** Index famille → fichiers de police (téléchargées + personnelles). */
export function familyIndex() {
  if (fontCache) return fontCache;
  fontCache = new Map();
  for (const root of [asset('fonts'), asset('personal', 'font')]) {
    if (!fs.existsSync(root)) continue;
    for (const ent of fs.readdirSync(root, { withFileTypes: true, recursive: true })) {
      if (!ent.isFile() || !/\.(ttf|otf)$/i.test(ent.name)) continue;
      const file = path.join(ent.parentPath ?? ent.path, ent.name);
      const base = ent.name.replace(/\.(ttf|otf)$/i, '').replace(/\[.*\]/, '').replace(/-(Regular|Italic|Bold|Black|Medium|SemiBold|ExtraBold|Light)$/i, '');
      const key = base.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' ').toLowerCase().replace(/\s+/g, '');
      if (!fontCache.has(key)) fontCache.set(key, []);
      fontCache.get(key).push(file);
    }
  }
  return fontCache;
}

/** Trouve un fichier de police par nom de famille (« Bebas Neue ») ou chemin. Préfère Regular/variable non italique. */
export function findFont(familyOrFile, { bold = false } = {}) {
  if (!familyOrFile) return null;
  if (/\.(ttf|otf)$/i.test(familyOrFile)) {
    const p = familyOrFile.startsWith('asset:') ? asset(familyOrFile.slice(6)) : familyOrFile;
    return fs.existsSync(p) ? p : null;
  }
  const key = familyOrFile.toLowerCase().replace(/[\s_-]+/g, '');
  const files = familyIndex().get(key);
  if (!files?.length) return null;
  const score = (f) => {
    const n = path.basename(f);
    let s = 0;
    if (/italic/i.test(n)) s -= 10;
    if (bold && /(Bold|Black|ExtraBold)/.test(n)) s += 5;
    if (!bold && /Regular|\[/.test(n)) s += 3;
    return s;
  };
  return [...files].sort((a, b) => score(b) - score(a))[0];
}

/**
 * Importe des fichiers personnels dans assets/personal/<type>/.
 * Copie par défaut ; `link: true` référence l'original sans copie. Doublons détectés par SHA-256.
 */
export async function importPersonal(paths, { link = false, log = () => {} } = {}) {
  const indexFile = asset('personal', 'index.json');
  const index = loadJson(indexFile, {});
  const results = [];
  const files = [];
  for (const p of paths) {
    const abs = path.resolve(p);
    if (!fs.existsSync(abs)) { log(`✘ introuvable : ${p}`); continue; }
    if (fs.statSync(abs).isDirectory()) {
      for (const ent of fs.readdirSync(abs, { withFileTypes: true, recursive: true })) if (ent.isFile()) files.push(path.join(ent.parentPath ?? ent.path, ent.name));
    } else files.push(abs);
  }
  for (const src of files) {
    const before = fs.statSync(src);
    const sha = await hashFile(src);
    if (index[sha]) { log(`= déjà importé : ${path.basename(src)}`); results.push(index[sha]); continue; }
    const type = mediaType(src);
    const entry = { sha256: sha, type, original: src, name: path.basename(src), bytes: before.size, imported: new Date().toISOString(), license: 'personnel', mode: link ? 'lien' : 'copie' };
    if (!link) {
      const dir = ensureDir(asset('personal', type));
      let dest = path.join(dir, path.basename(src));
      if (fs.existsSync(dest)) dest = path.join(dir, `${sha.slice(0, 8)}-${path.basename(src)}`);
      fs.copyFileSync(src, dest, fs.constants.COPYFILE_EXCL);
      entry.path = path.relative(ASSETS, dest);
    } else entry.path = src;
    // Contrôle : l'original n'a pas bougé.
    const after = fs.statSync(src);
    if (after.size !== before.size || after.mtimeMs !== before.mtimeMs) throw new Error(`L'original a changé pendant l'import : ${src}`);
    index[sha] = entry;
    results.push(entry);
    log(`+ ${type.padEnd(6)} ${path.basename(src)} (${entry.mode})`);
  }
  saveJson(indexFile, index);
  fontCache = undefined;
  return results;
}

export function search(query, { type } = {}) {
  const q = query.toLowerCase();
  const out = [];
  for (const d of ASSET_DIRS) {
    const dir = asset(d);
    if (!fs.existsSync(dir)) continue;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true, recursive: true })) {
      if (!ent.isFile() || !ent.name.toLowerCase().includes(q)) continue;
      const f = path.join(ent.parentPath ?? ent.path, ent.name);
      if (type && mediaType(f) !== type) continue;
      out.push(path.relative(ASSETS, f));
      if (out.length >= 200) return out;
    }
  }
  return out;
}
