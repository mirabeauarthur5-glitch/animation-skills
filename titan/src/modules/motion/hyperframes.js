// TITAN Motion Design — moteur HyperFrames (HTML + GSAP rendu en vidéo par Chrome).
// Tout fonctionne depuis la copie locale du registre : pas de téléchargement à
// l'installation d'un bloc, GSAP et polices servis en local, télémétrie coupée.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { run, which } from '../../core/exec.js';
import { ROOT, asset, ensureDir } from '../../core/paths.js';
import { FFMPEG, FFPROBE } from '../../core/ffmpeg.js';
import { detect, isTermux } from '../../core/hardware.js';
import { findFont, familyIndex } from '../assets/library.js';

const REGISTRY = () => asset('templates', 'hyperframes');

export function hyperframesBin() {
  const local = path.join(ROOT, 'node_modules', 'hyperframes', 'bin', 'hyperframes.mjs');
  if (fs.existsSync(local)) return local;
  return which('hyperframes');
}

/**
 * Commande de lancement : le script .mjs est passé à Node lui-même, pour ne pas
 * dépendre du shebang « #!/usr/bin/env node » (chemin absent sous Termux sans termux-exec).
 */
function hyperframesCmd(bin, args) {
  return /\.m?js$/.test(bin) ? [process.execPath, [bin, ...args]] : [bin, args];
}

/** Chrome/Chromium utilisable : variable TITAN_CHROME, paquet Termux, Linux, puis Playwright. */
export function findChrome() {
  const env = process.env.TITAN_CHROME || process.env.HYPERFRAMES_BROWSER_PATH;
  if (env && fs.existsSync(env)) return env;
  for (const bin of ['chromium-browser', 'chromium', 'google-chrome', 'google-chrome-stable', 'chrome']) {
    const p = which(bin);
    if (p) return p;
  }
  const prefix = process.env.PREFIX || '/data/data/com.termux/files/usr';
  for (const p of [`${prefix}/bin/chromium-browser`, '/opt/pw-browsers/chromium']) if (fs.existsSync(p)) return p;
  try {
    const dir = '/opt/pw-browsers';
    for (const d of fs.readdirSync(dir)) {
      const p = path.join(dir, d, 'chrome-linux64', 'chrome');
      if (d.startsWith('chromium-') && fs.existsSync(p)) return p;
    }
  } catch { /* pas de Playwright */ }
  return null;
}

export function hyperframesEnv() {
  const env = {
    ...process.env,
    HYPERFRAMES_NO_TELEMETRY: '1',
    DO_NOT_TRACK: '1',
    HYPERFRAMES_SKIP_SKILLS: '1',
    HYPERFRAMES_NO_UPDATE_CHECK: '1',
  };
  const chrome = findChrome();
  if (chrome) env.HYPERFRAMES_BROWSER_PATH = chrome;
  const ff = which(FFMPEG); if (ff) env.HYPERFRAMES_FFMPEG_PATH = ff;
  const fp = which(FFPROBE); if (fp) env.HYPERFRAMES_FFPROBE_PATH = fp;
  if (androidSafe()) {
    // Sur un vrai téléphone Android, la capture « BeginFrame » et le GPU de Chromium
    // bloquent le rendu à 25 % : capture d'écran, rendu logiciel, mémoire réduite
    // (vérifié sur realme 11 5G : 60 images en 16 s). Une valeur déjà définie est gardée.
    env.PRODUCER_FORCE_SCREENSHOT ??= 'true';
    env.PRODUCER_DISABLE_GPU ??= 'true';
    env.PRODUCER_LOW_MEMORY_MODE ??= 'true';
  }
  return env;
}

/** Réglages prudents pour Chromium : sous Termux, ou forcés par TITAN_HF_SAFE=1. */
function androidSafe() {
  if (process.env.TITAN_HF_SAFE === '0') return false;
  return process.env.TITAN_HF_SAFE === '1' || isTermux();
}

export function status() {
  const bin = hyperframesBin();
  const chrome = findChrome();
  let version = null;
  if (bin) {
    const [cmd, cmdArgs] = hyperframesCmd(bin, ['--version']);
    const r = spawnSync(cmd, cmdArgs, { encoding: 'utf8', env: hyperframesEnv(), timeout: 30_000 });
    version = (r.stdout || '').trim().split('\n').pop() || null;
  }
  const nodeOk = Number(process.versions.node.split('.')[0]) > 22 || (process.versions.node.startsWith('22.') && Number(process.versions.node.split('.')[1]) >= 19);
  return { bin, version, chrome, nodeOk, registry: fs.existsSync(path.join(REGISTRY(), 'registry.json')), ready: Boolean(bin && chrome && nodeOk) };
}

/** Catalogue local : blocs et composants, avec licence et alerte « interface de marque ». */
const BRAND_UI = /(apple|ios\d*|macos|iphone|chatgpt|claude|instagram|tiktok|youtube|^yt-|x-follow|spotify|netflix|google|whatsapp|vpn-youtube|north-korea)/i;
export function catalog({ query, type, tag } = {}) {
  const items = [];
  for (const kind of ['blocks', 'components', 'examples']) {
    const dir = path.join(REGISTRY(), kind);
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir)) {
      const f = path.join(dir, name, 'registry-item.json');
      if (!fs.existsSync(f)) continue;
      const d = JSON.parse(fs.readFileSync(f, 'utf8'));
      items.push({
        name, kind: kind.slice(0, -1), title: d.title, description: d.description || '', tags: d.tags || [],
        width: d.dimensions?.width, height: d.dimensions?.height, duration: d.duration,
        license: d.license || 'Apache-2.0', brandUi: BRAND_UI.test(name), dir: path.join(dir, name), files: d.files || [],
      });
    }
  }
  const q = query?.toLowerCase();
  return items.filter((i) => (!type || i.kind === type)
    && (!tag || i.tags.includes(tag))
    && (!q || `${i.name} ${i.title} ${i.description} ${i.tags.join(' ')}`.toLowerCase().includes(q)));
}

function rel(fromFile, toFile) {
  return path.relative(path.dirname(fromFile), toFile).split(path.sep).join('/');
}

/** Rend un fichier HTML autonome : GSAP local, polices Google remplacées par nos fichiers. */
export function localizeHtml(htmlFile, projectDir) {
  let html = fs.readFileSync(htmlFile, 'utf8');
  const libDir = ensureDir(path.join(projectDir, 'lib', 'gsap'));
  const gsapSrc = asset('presets', 'lib', 'gsap');
  html = html.replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/gsap@[\d.]+\/dist\/([A-Za-z0-9]+\.min\.js)/g, (m, file) => {
    const src = path.join(gsapSrc, file);
    if (!fs.existsSync(src)) return m;
    fs.copyFileSync(src, path.join(libDir, file));
    return rel(htmlFile, path.join(libDir, file));
  });
  // Polices : @font-face locales pour les familles demandées à Google Fonts et présentes chez nous.
  const families = new Set();
  for (const m of html.matchAll(/fonts\.googleapis\.com\/css2\?([^"']+)/g)) {
    for (const f of m[1].matchAll(/family=([^:&]+)/g)) families.add(decodeURIComponent(f[1].replace(/\+/g, ' ')));
  }
  const faces = [];
  for (const fam of families) {
    const file = findFont(fam);
    if (!file) continue;
    const fontsDir = ensureDir(path.join(projectDir, 'fonts'));
    const dest = path.join(fontsDir, path.basename(file).replace(/[^\w.-]+/g, '-'));
    fs.copyFileSync(file, dest);
    faces.push(`@font-face{font-family:'${fam}';src:url('${rel(htmlFile, dest)}');font-weight:100 900;font-display:block}`);
  }
  if (faces.length) html = html.replace(/<head([^>]*)>/i, `<head$1>\n<style data-titan="polices-locales">${faces.join('')}</style>`);
  fs.writeFileSync(htmlFile, html);
  return { fonts: [...families], localFonts: faces.length };
}

/** Prépare un dossier de projet HyperFrames minimal. */
export function scaffold(projectDir, { width = 1080, height = 1920 } = {}) {
  ensureDir(projectDir);
  const hf = path.join(projectDir, 'hyperframes.json');
  if (!fs.existsSync(hf)) {
    fs.writeFileSync(hf, JSON.stringify({ paths: { blocks: 'compositions', components: 'compositions/components', assets: 'assets' }, media: { autoProxy: true } }, null, 2));
  }
  const meta = path.join(projectDir, 'meta.json');
  if (!fs.existsSync(meta)) fs.writeFileSync(meta, JSON.stringify({ name: path.basename(projectDir), width, height }, null, 2));
  return projectDir;
}

/** Installe un bloc/composant depuis le registre LOCAL (hors ligne). Renvoie le HTML principal. */
export function installBlock(name, projectDir) {
  const item = catalog().find((i) => i.name === name);
  if (!item) throw new Error(`Bloc introuvable dans le registre local : ${name} (titan motion list)`);
  scaffold(projectDir, { width: item.width, height: item.height });
  // Le bloc devient un projet autonome : son dossier copié à la racine (chemins relatifs
  // préservés), sa composition principale (ou sa démo) servant d'index.html.
  fs.cpSync(item.dir, projectDir, { recursive: true });
  const comp = item.files.find((f) => f.type === 'hyperframes:composition');
  const mainSrc = path.join(projectDir, comp ? comp.path : 'demo.html');
  if (!fs.existsSync(mainSrc)) throw new Error(`Le bloc ${name} n'a ni composition ni démo rendable`);
  const indexPath = path.join(projectDir, 'index.html');
  if (path.resolve(mainSrc) !== path.resolve(indexPath)) {
    // Renommage dans la copie du projet (le registre n'est pas touché) : deux racines
    // déclarant la même composition bloquent le rendu avec Chromium sous Termux.
    // Un fichier rangé dans un sous-dossier n'est pas une racine : on le copie seulement.
    if (path.dirname(path.resolve(mainSrc)) === path.resolve(projectDir)) fs.renameSync(mainSrc, indexPath);
    else fs.copyFileSync(mainSrc, indexPath);
  }
  for (const ent of fs.readdirSync(projectDir, { withFileTypes: true, recursive: true })) {
    if (ent.isFile() && ent.name.endsWith('.html')) localizeHtml(path.join(ent.parentPath ?? ent.path, ent.name), projectDir);
  }
  const main = 'index.html';
  return { item, main };
}

/**
 * Rend une composition HyperFrames en MP4.
 * @param {string} projectDir
 * @param {{ composition?: string, output: string, quality?: 'draft'|'looks'|'delivery', fps?: number, variables?: object, onLine?: (l: string) => void }} o
 */
export async function render(projectDir, o) {
  const st = status();
  if (!st.bin) throw new Error('HyperFrames n\'est pas installé (npm install dans le dossier titan).');
  if (!st.chrome) throw new Error('Aucun Chrome/Chromium trouvé. Termux : pkg install x11-repo && pkg install chromium ; ou TITAN_CHROME=/chemin/chrome.');
  const hw = detect();
  // Pas de --quiet : l'avancement sert à l'affichage et au journal (.cache/motion/dernier-rendu.log).
  const args = ['render', '-o', path.resolve(o.output), '-q', o.quality || 'looks', '-w', String(hw.profile.name === 'telephone' ? 1 : Math.min(2, hw.profile.threads))];
  if (androidSafe()) args.push('--no-browser-gpu');
  if (o.composition) args.push('-c', o.composition);
  if (o.fps) args.push('-f', String(o.fps));
  if (o.variables) args.push('--variables', JSON.stringify(o.variables));
  ensureDir(path.dirname(path.resolve(o.output)));
  const [cmd, cmdArgs] = hyperframesCmd(st.bin, args);
  const logFile = path.join(ensureDir(path.join(ROOT, '.cache', 'motion')), 'dernier-rendu.log');
  fs.writeFileSync(logFile, `# ${new Date().toISOString()}\n# ${projectDir}\n# ${cmd} ${cmdArgs.join(' ')}\n`);
  const onLine = (line, stream) => {
    const clean = line.replace(/\x1b\[[0-9;]*[A-Za-z]/g, '').trim();
    if (!clean) return;
    fs.appendFileSync(logFile, `${clean}\n`);
    const m = clean.match(/(\d{1,3})%\s+(.+)$/);
    if (m && o.onProgress) o.onProgress(Number(m[1]) / 100, m[2]);
    if (o.onLine) o.onLine(clean, stream);
  };
  // Délai maximal : sur téléphone, un rendu bloqué s'arrête au lieu de tourner des dizaines de minutes.
  const timeoutMs = o.timeoutMs ?? (hw.profile.name === 'telephone' ? 15 * 60_000 : 60 * 60_000);
  try {
    await run(cmd, cmdArgs, { cwd: projectDir, lowPriority: true, timeoutMs, onLine, env: hyperframesEnv() });
  } catch (err) {
    err.message += `\nJournal complet : ${logFile}`;
    throw err;
  }
  return path.resolve(o.output);
}

export { familyIndex };
