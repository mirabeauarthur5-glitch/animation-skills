// AGENT 1/2 — TITAN Technical Director.
// Garant technique : audit de l'appareil, validation des projets, estimation du
// coût de rendu, choix brouillon/proxies, contrôle qualité. Règles déterministes,
// aucune donnée envoyée à l'extérieur.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { which } from '../core/exec.js';
import { capabilities, probe } from '../core/ffmpeg.js';
import { detect } from '../core/hardware.js';
import { ASSETS, resolveMedia, asset } from '../core/paths.js';
import { inventory, findFont } from '../modules/assets/library.js';
import { status as hfStatus } from '../modules/motion/hyperframes.js';
import { LOOKS } from '../modules/color/index.js';
import { resolve as resolveTransition } from '../modules/transitions/index.js';

export const ROLE = 'Technical Director';

function version(bin, args = ['--version']) {
  const p = which(bin);
  if (!p) return null;
  const r = spawnSync(bin, args, { encoding: 'utf8', timeout: 20_000 });
  return ((r.stdout || r.stderr || '').trim().split('\n')[0] || 'présent').slice(0, 80);
}

function diskFreeGB(dir) {
  try { const s = fs.statfsSync(dir); return Math.round((s.bavail * s.bsize) / 1024 ** 3 * 10) / 10; } catch { return null; }
}

/** Audit complet (Phase A). */
export function audit() {
  const hw = detect({ probeSensors: true });
  const ff = capabilities();
  const tools = {
    node: process.version,
    npm: version('npm'),
    git: version('git'),
    python: version('python3') || version('python'),
    ffmpeg: ff.available ? ff.version : null,
    ffprobe: ff.ffprobe ? 'présent' : null,
    curl: version('curl'),
    tar: version('tar'),
    nice: which('nice') ? 'présent' : null,
    'termux-api': which('termux-battery-status') ? 'présent' : null,
  };
  const needFilters = ['drawtext', 'xfade', 'lut3d', 'gblur', 'boxblur', 'zoompan', 'vignette', 'noise', 'rgbashift', 'blend', 'loudnorm', 'sidechaincompress', 'gradients', 'aevalsrc', 'colortemperature', 'dblur'];
  const filters = Object.fromEntries(needFilters.map((f) => [f, Boolean(ff.filters?.has(f))]));
  const encoders = ['libx264', 'h264_mediacodec', 'aac', 'libvpx-vp9', 'prores_ks'].reduce((o, e) => ({ ...o, [e]: Boolean(ff.encoders?.has(e)) }), {});
  const hf = hfStatus();
  const issues = [];
  const advice = [];
  if (!ff.available) issues.push('FFmpeg absent : moteur vidéo inutilisable (Termux : pkg install ffmpeg).');
  for (const [f, ok] of Object.entries(filters)) if (!ok && ff.available) issues.push(`Filtre FFmpeg manquant : ${f}`);
  if (ff.available && !encoders.libx264) issues.push('libx264 absent : repli sur mpeg4 (qualité moindre).');
  if (!hf.bin) issues.push('HyperFrames non installé (npm install dans titan/).');
  if (!hf.nodeOk) issues.push(`HyperFrames demande Node ≥ 22.19 (actuel ${process.version}). Termux : pkg install nodejs.`);
  if (!hf.chrome) issues.push('Chromium absent : TITAN Motion (HyperFrames) indisponible, repli drawtext. Termux : pkg install x11-repo && pkg install chromium.');
  const free = diskFreeGB(ASSETS);
  if (free !== null && free < 3) advice.push(`Espace disque faible (${free} Go) : mettre TITAN_CACHE sur le stockage partagé.`);
  if (hw.profile.name === 'telephone') {
    advice.push('Profil téléphone : rendus un par un, aperçus en 540 px (--draft), proxies pour les vidéos 4K.');
    advice.push('Garder le téléphone branché et hors de la poche pendant un rendu long ; « termux-wake-lock » évite la mise en veille.');
  }
  if (hw.temperatureC && hw.temperatureC > 42) advice.push(`Température élevée (${hw.temperatureC} °C) : attendre avant un rendu final.`);
  return { hardware: hw, tools, filters, encoders, xfadeTransitions: ff.xfade?.length || 0, hyperframes: hf, assets: inventory(), diskFreeGB: free, issues, advice };
}

/** Validation d'un projet et estimation (avant rendu). */
export async function checkProject(project, { baseDir = process.cwd(), preset } = {}) {
  const errors = []; const warnings = []; const advice = [];
  const hw = detect();
  if (!Array.isArray(project.clips) || !project.clips.length) errors.push('Aucun clip.');
  let total = 0; let maxPixels = 0; let heavyFx = 0;
  for (const [k, c] of (project.clips || []).entries()) {
    const label = `Clip ${k + 1}`;
    let d = Number(c.duration || 3);
    if (c.src) {
      const f = resolveMedia(c.src, baseDir);
      if (!fs.existsSync(f)) { errors.push(`${label} : fichier introuvable (${c.src})`); continue; }
      try {
        const info = await probe(f);
        if (!info.isImage) d = ((c.out ?? info.duration) - (c.in || 0)) / (c.speed || 1);
        maxPixels = Math.max(maxPixels, (info.width || 0) * (info.height || 0));
        if ((info.width || 0) * (info.height || 0) > 3840 * 2000) advice.push(`${label} : média 4K → utiliser --proxies pour l'aperçu.`);
        if (c.out !== undefined && c.out > info.duration + 0.05) warnings.push(`${label} : out (${c.out}s) > durée (${info.duration.toFixed(2)}s).`);
      } catch (e) { errors.push(`${label} : média illisible (${e.message.split('\n')[0]})`); continue; }
    }
    if (d <= 0) errors.push(`${label} : durée nulle ou négative.`);
    if (k > 0) {
      const t = resolveTransition(c.transition);
      if (t.fallbackFrom) warnings.push(`${label} : transition ${t.fallbackFrom} non disponible ici, fondu utilisé.`);
      if (t.duration >= Math.min(d, total)) warnings.push(`${label} : transition (${t.duration}s) plus longue que le clip, elle sera raccourcie.`);
      total += d - t.duration;
    } else total += d;
    for (const fx of c.effects || []) {
      if (['glow', 'blur', 'overlay'].includes(fx.type) || fx.kind === 'tiltShift' || fx.kind === 'radialFocus') heavyFx++;
      if (fx.type === 'lut' && fx.look && !LOOKS[fx.look]) errors.push(`${label} : look inconnu « ${fx.look} ».`);
    }
    if (c.kenBurns) heavyFx++;
  }
  for (const t of project.texts || []) {
    let fam = t.family || t.font;
    if (!fam && t.style) { try { fam = JSON.parse(fs.readFileSync(asset('presets', 'text-styles.json'), 'utf8'))[t.style]?.family; } catch { /* */ } }
    if (fam && !findFont(fam)) errors.push(`Texte « ${String(t.text).slice(0, 20)} » : police « ${fam} » absente (titan assets fetch fonts).`);
  }
  for (const a of project.audio || []) if (a.src && !fs.existsSync(resolveMedia(a.src, baseDir))) errors.push(`Audio introuvable : ${a.src}`);
  // Estimation : mégapixels traités × images × poids des effets, calibrée grossièrement
  // (≈ 25 Mpx/s pour un téléphone milieu de gamme en x264 veryfast, ≈ 90 sur un PC 4 cœurs).
  const W = project.format?.width || 1080; const H = project.format?.height || 1920; const fps = project.format?.fps || 30;
  const work = (W * H / 1e6) * fps * total * (1 + 0.35 * heavyFx + 0.2 * (project.texts?.length || 0));
  const speed = hw.profile.name === 'telephone' ? 25 : 90;
  const estimate = { durationSeconds: Math.round(total * 100) / 100, renderSeconds: Math.round(work / speed), draftRenderSeconds: Math.round(work / speed / 5), profile: hw.profile.name };
  if (estimate.renderSeconds > 300) advice.push('Rendu long prévu : faire d\'abord un aperçu (--draft), rendu final branché sur secteur.');
  if (maxPixels > W * H * 2) advice.push('Sources bien plus grandes que la sortie : les proxies accélèrent l\'aperçu.');
  return { ok: errors.length === 0, errors, warnings, advice, estimate, preset: preset || project.preset || 'reel' };
}

export function formatAudit(a) {
  const yes = (v) => (v ? '✔' : '✘');
  const lines = [
    '== TITAN · Technical Director : audit ==',
    `Appareil : ${a.hardware.platform}/${a.hardware.arch}${a.hardware.termux ? ' (Termux)' : ''}, ${a.hardware.cpus} cœurs, ${a.hardware.totalGB} Go RAM (${a.hardware.freeGB} libres), profil « ${a.hardware.profile.name} » (${a.hardware.profile.threads} threads)`,
    `Température : ${a.hardware.temperatureC ?? 'non lisible'}${a.hardware.temperatureC ? ' °C' : ''} · Batterie : ${a.hardware.battery ? `${a.hardware.battery.percentage} % ${a.hardware.battery.status}` : 'non lisible (paquet termux-api)'}`,
    `Disque libre : ${a.diskFreeGB ?? '?'} Go`,
    '', 'Outils :', ...Object.entries(a.tools).map(([k, v]) => `  ${yes(v)} ${k.padEnd(11)} ${v || 'absent'}`),
    '', `FFmpeg : ${Object.entries(a.filters).filter(([, v]) => v).length}/${Object.keys(a.filters).length} filtres clés, ${a.xfadeTransitions} transitions xfade`,
    `  encodeurs : ${Object.entries(a.encoders).map(([k, v]) => `${yes(v)} ${k}`).join('  ')}`,
    `HyperFrames : ${a.hyperframes.version || 'absent'} · Chrome : ${a.hyperframes.chrome || 'absent'} · prêt : ${yes(a.hyperframes.ready)}`,
    '', 'Bibliothèque :', ...Object.entries(a.assets).map(([k, v]) => `  ${k.padEnd(14)} ${String(v.files).padStart(6)} fichiers ${(v.bytes / 1048576).toFixed(1).padStart(7)} Mo`),
  ];
  if (a.issues.length) lines.push('', 'Problèmes :', ...a.issues.map((s) => `  ✘ ${s}`));
  if (a.advice.length) lines.push('', 'Conseils :', ...a.advice.map((s) => `  → ${s}`));
  return lines.join('\n');
}

export { path };
