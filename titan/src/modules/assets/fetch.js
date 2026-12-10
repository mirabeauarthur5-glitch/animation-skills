// Téléchargement progressif et vérifié des ressources du manifeste.
// - curl (reprise -C -, 4 essais), une ressource lourde à la fois ;
// - SHA-256 figé dans assets/lock.json (MD5 de l'API Poly Haven vérifié aussi) ;
// - une ressource déjà présente et conforme n'est pas retéléchargée.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { run } from '../../core/exec.js';
import { ASSETS, CACHE, ensureDir } from '../../core/paths.js';
import { manifest } from './manifest.js';

const UA = 'TITAN-studio/0.1 (+asset-fetch)';
const LOCK = () => path.join(ASSETS, 'lock.json');
const REG_JSON = () => path.join(ASSETS, 'REGISTRY.json');

function loadJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}
const saveJson = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');

export function hashFile(file, algo = 'sha256') {
  return new Promise((resolve, reject) => {
    const h = crypto.createHash(algo);
    fs.createReadStream(file).on('error', reject).on('data', (d) => h.update(d)).on('end', () => resolve(h.digest('hex')));
  });
}

async function curl(url, out) {
  ensureDir(path.dirname(out));
  const tmp = `${out}.part`;
  await run('curl', ['-fsSL', '--retry', '4', '--retry-delay', '2', '--connect-timeout', '20', '-C', '-', '-A', UA, '-o', tmp, url], { lowPriority: false, timeoutMs: 15 * 60_000 })
    .catch(async (e) => {
      // Reprise impossible (fichier changé côté serveur) : on recommence proprement une fois.
      fs.rmSync(tmp, { force: true });
      await run('curl', ['-fsSL', '--retry', '4', '--retry-delay', '2', '-A', UA, '-o', tmp, url], { lowPriority: false, timeoutMs: 15 * 60_000 })
        .catch(() => { throw new Error(`Téléchargement impossible : ${url}\n${e.message.split('\n').slice(-3).join('\n')}`); });
    });
  fs.renameSync(tmp, out);
  return out;
}

async function curlJson(url) {
  const tmp = path.join(ensureDir(path.join(CACHE, 'downloads')), `api-${crypto.createHash('md5').update(url).digest('hex')}.json`);
  await curl(url, tmp);
  return JSON.parse(fs.readFileSync(tmp, 'utf8'));
}

/** Télécharge un fichier et le confronte au verrou (premier téléchargement : empreinte enregistrée). */
async function fetchLocked(url, dest, lockKey, lock, { md5 } = {}) {
  const known = lock[lockKey];
  if (fs.existsSync(dest) && known) {
    const st = fs.statSync(dest);
    if (st.size === known.bytes) return { status: 'deja-present', bytes: st.size };
  }
  await curl(url, dest);
  const sha = await hashFile(dest);
  const bytes = fs.statSync(dest).size;
  if (md5) {
    const m = await hashFile(dest, 'md5');
    if (m !== md5) { fs.rmSync(dest, { force: true }); throw new Error(`MD5 incorrect pour ${url}`); }
  }
  if (known && known.sha256 !== sha) {
    fs.rmSync(dest, { force: true });
    throw new Error(`Empreinte SHA-256 différente du verrou pour ${url} (attendu ${known.sha256.slice(0, 12)}…, reçu ${sha.slice(0, 12)}…). Fichier supprimé.`);
  }
  lock[lockKey] = { sha256: sha, bytes, url };
  return { status: known ? 'verifie' : 'verrouille', bytes };
}

const handlers = {
  async file(e, lock) {
    const r = await fetchLocked(e.url, path.join(ASSETS, e.dest), e.id, lock);
    return { ...r, files: 1 };
  },

  async 'npm-extract'(e, lock) {
    const dest = path.join(ASSETS, e.dest);
    const marker = path.join(dest, '.titan-extracted');
    const tgz = path.join(CACHE, 'downloads', path.basename(new URL(e.url).pathname));
    if (fs.existsSync(marker) && lock[e.id] && fs.readFileSync(marker, 'utf8').trim() === lock[e.id].sha256) {
      return { status: 'deja-present', files: countFiles(dest), bytes: dirSize(dest) };
    }
    const r = await fetchLocked(e.url, tgz, e.id, lock);
    ensureDir(dest);
    for (const pattern of e.include) {
      await run('tar', ['-xzf', tgz, '-C', dest, `--strip-components=${e.strip}`, '--wildcards', '--no-same-owner', pattern], { lowPriority: true })
        .catch((err) => { if (!/Not found in archive/.test(err.message)) throw err; });
    }
    // Les fichiers de licence du paquet sont toujours gardés, à la racine de la destination.
    await run('tar', ['-xzf', tgz, '-C', dest, '--strip-components=1', '--wildcards', '--no-same-owner', 'package/LICENSE*', 'package/LICENCE*'], { lowPriority: true }).catch(() => {});
    const n = countFiles(dest);
    if (n === 0) throw new Error(`Aucun fichier extrait de ${e.url} : motifs ${e.include.join(', ')}`);
    fs.writeFileSync(marker, lock[e.id].sha256 + '\n');
    fs.rmSync(tgz, { force: true }); // on garde l'espace disque du téléphone
    return { status: r.status, files: countFiles(dest), bytes: dirSize(dest) };
  },

  async 'git-sparse'(e) {
    const dest = path.join(ASSETS, e.dest);
    const marker = path.join(dest, '.titan-commit');
    if (fs.existsSync(marker) && fs.readFileSync(marker, 'utf8').trim() === e.commit) {
      return { status: 'deja-present', files: countFiles(dest), bytes: dirSize(dest) };
    }
    const work = path.join(CACHE, 'git', path.basename(e.dest));
    fs.rmSync(work, { recursive: true, force: true });
    ensureDir(work);
    const git = (...a) => run('git', ['-C', work, ...a], { lowPriority: false, timeoutMs: 30 * 60_000 });
    await git('init', '-q');
    await git('remote', 'add', 'origin', e.repo);
    await git('sparse-checkout', 'set', '--no-cone', `/${e.path}/`);
    await git('fetch', '-q', '--depth', '1', '--filter=blob:none', 'origin', e.commit);
    await git('checkout', '-q', 'FETCH_HEAD');
    const head = (await git('rev-parse', 'HEAD')).stdout.trim();
    if (head !== e.commit) throw new Error(`Commit inattendu ${head} (attendu ${e.commit})`);
    // Fusion dans la destination sans toucher aux fichiers ajoutés à côté (ex. LICENSE).
    ensureDir(dest);
    fs.cpSync(path.join(work, e.path), dest, { recursive: true });
    fs.rmSync(work, { recursive: true, force: true });
    fs.writeFileSync(marker, e.commit + '\n');
    return { status: 'verrouille (commit)', files: countFiles(dest), bytes: dirSize(dest) };
  },

  async polyhaven(e, lock) {
    const files = await curlJson(`https://api.polyhaven.com/files/${e.asset}`);
    let n = 0; let bytes = 0; const statuses = new Set();
    for (const map of e.maps) {
      const entry = files[map]?.[e.resolution]?.[e.format];
      if (!entry) continue;
      const dest = path.join(ASSETS, e.dest, path.basename(new URL(entry.url).pathname));
      const r = await fetchLocked(entry.url, dest, `${e.id}:${map}`, lock, { md5: entry.md5 });
      statuses.add(r.status); n++; bytes += r.bytes;
    }
    if (!n) throw new Error(`Poly Haven : aucune carte trouvée pour ${e.asset}`);
    return { status: [...statuses].join('+'), files: n, bytes };
  },

  async 'noto-animated'(e, lock, opts) {
    const api = await curlJson(e.api);
    const top = opts.all ? api.icons.length : e.top;
    const icons = [...api.icons].sort((a, b) => b.popularity - a.popularity).slice(0, top);
    const dest = path.join(ASSETS, e.dest);
    ensureDir(dest);
    let bytes = 0; const statuses = new Set();
    const queue = [...icons];
    const worker = async () => {
      while (queue.length) {
        const ic = queue.shift();
        const cp = ic.name.replace(/^emoji_u/, '');
        const r = await fetchLocked(`https://fonts.gstatic.com/s/e/notoemoji/latest/${cp}/lottie.json`, path.join(dest, `${cp}.json`), `${e.id}:${cp}`, lock);
        statuses.add(r.status); bytes += r.bytes;
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    saveJson(path.join(dest, 'index.json'), icons.map((i) => ({ codepoint: i.name.replace(/^emoji_u/, ''), tags: i.tags, categories: i.categories, file: `${i.name.replace(/^emoji_u/, '')}.json` })));
    return { status: [...statuses].join('+'), files: icons.length, bytes };
  },
};

function countFiles(dir) {
  let n = 0;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true, recursive: true })) if (ent.isFile() && !ent.name.startsWith('.titan')) n++;
  return n;
}
function dirSize(dir) {
  let s = 0;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (ent.isFile()) s += fs.statSync(path.join(ent.parentPath ?? ent.path, ent.name)).size;
  }
  return s;
}

/**
 * @param {{ groups?: string[], ids?: string[], all?: boolean, log?: (s: string) => void }} [opts]
 */
export async function fetchAssets(opts = {}) {
  const log = opts.log || (() => {});
  ensureDir(ASSETS);
  ensureDir(path.join(CACHE, 'downloads'));
  const lock = loadJson(LOCK(), {});
  const registry = loadJson(REG_JSON(), {});
  let entries = manifest();
  if (opts.groups?.length) entries = entries.filter((e) => opts.groups.includes(e.group));
  if (opts.ids?.length) entries = entries.filter((e) => opts.ids.some((id) => e.id.startsWith(id)));
  const results = [];
  for (const [i, e] of entries.entries()) {
    const t0 = Date.now();
    try {
      const r = await handlers[e.kind](e, lock, opts);
      results.push({ id: e.id, ok: true, ...r });
      const { kind, url, include, strip, maps, api, top, repo, path: p, ...meta } = e;
      registry[e.id] = { ...meta, source_url: url || repo || api || `https://polyhaven.com/a/${e.asset}`, status: 'installe', files: r.files, bytes: r.bytes, verified: r.status, date: new Date().toISOString().slice(0, 10) };
      log(`[${i + 1}/${entries.length}] ✔ ${e.id} — ${r.status}, ${r.files} fichier(s), ${(r.bytes / 1048576).toFixed(2)} Mo (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    } catch (err) {
      results.push({ id: e.id, ok: false, error: err.message });
      registry[e.id] = { ...(registry[e.id] || {}), group: e.group, license: e.license, status: 'echec', error: err.message.split('\n')[0], date: new Date().toISOString().slice(0, 10) };
      log(`[${i + 1}/${entries.length}] ✘ ${e.id} — ${err.message.split('\n')[0]}`);
    }
    // Sauvegarde à chaque étape : une coupure réseau ne fait rien perdre.
    saveJson(LOCK(), lock);
    saveJson(REG_JSON(), registry);
  }
  writeRegistryMarkdown(registry);
  return results;
}

export function writeRegistryMarkdown(registry = loadJson(REG_JSON(), {})) {
  const rows = Object.entries(registry).sort(([a], [b]) => a.localeCompare(b));
  const byLicense = {};
  for (const [, r] of rows) byLicense[r.license] = (byLicense[r.license] || 0) + 1;
  const lines = [
    '# Registre des ressources TITAN',
    '',
    'Généré par `titan assets fetch` / `titan assets generate`. Chaque ligne : source officielle, licence, version, empreinte (voir `lock.json`).',
    '',
    '## Licences présentes',
    '',
    ...Object.entries(byLicense).map(([l, n]) => `- **${l}** : ${n} ressource(s)`),
    '',
    '## Obligations',
    '',
    '- **OFL-1.1** (polices) : usage libre, y compris commercial ; ne pas vendre la police seule ; garder le fichier OFL.txt avec la police.',
    '- **CC-BY-4.0** (Twemoji, Noto Animated Emoji) : créditer l\'auteur dans la description ou le générique de la vidéo.',
    '- **CC0** (Poly Haven, ressources générées par TITAN) : aucune obligation.',
    '- **Apache-2.0 / MIT / ISC** (HyperFrames, icônes, three.js, lottie-web) : garder les mentions de licence si on redistribue le code.',
    '- **GSAP Standard License** : gratuit ; interdit seulement dans un outil concurrent de Webflow vendu à des tiers.',
    '- Les blocs HyperFrames qui imitent l\'interface d\'une marque (Apple, ChatGPT, Claude, Instagram, TikTok, YouTube…) servent de maquettes : ne pas s\'en servir pour se faire passer pour la marque.',
    '',
    '## Détail',
    '',
    '| Ressource | Groupe | Licence | Source | Version | Fichiers | Taille | État | Date |',
    '|---|---|---|---|---|---|---|---|---|',
    ...rows.map(([id, r]) => `| ${id} | ${r.group || ''} | ${r.license || ''} | ${r.source || ''} | ${r.version || ''} | ${r.files ?? ''} | ${r.bytes ? (r.bytes / 1048576).toFixed(2) + ' Mo' : ''} | ${r.status}${r.error ? ' : ' + r.error : ''} | ${r.date || ''} |`),
    '',
  ];
  fs.writeFileSync(path.join(ASSETS, 'REGISTRY.md'), lines.join('\n'));
}

export { loadJson, saveJson };
