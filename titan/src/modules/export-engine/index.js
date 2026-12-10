// TITAN Export Engine : encodage adapté à l'appareil, progression, proxies, contrôle qualité.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { ffmpeg, probe, videoEncoder } from '../../core/ffmpeg.js';
import { detect } from '../../core/hardware.js';
import { CACHE, OUTPUT, ensureDir } from '../../core/paths.js';
import { compile } from '../video-editor/compile.js';
import { PRESETS } from './presets.js';

export function encodeArgs({ preset = {}, fps, draft, hw = detect(), preferHardware = false }) {
  const enc = videoEncoder({ preferHardware });
  const args = ['-r', String(fps)];
  if (enc === 'libx264') {
    args.push('-c:v', 'libx264', '-preset', draft ? 'ultrafast' : (preset.x264Preset || hw.profile.x264Preset), '-crf', String(draft ? 30 : (preset.crf ?? 20)), '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-threads', String(hw.profile.threads));
  } else if (enc === 'h264_mediacodec') {
    args.push('-c:v', 'h264_mediacodec', '-b:v', draft ? '3M' : '12M', '-pix_fmt', 'yuv420p');
  } else {
    args.push('-c:v', 'mpeg4', '-q:v', draft ? '8' : '3', '-pix_fmt', 'yuv420p');
  }
  args.push('-movflags', '+faststart');
  return { args, encoder: enc };
}

/**
 * Rend un projet TITAN.
 * @param {any} project
 * @param {{ output?: string, baseDir?: string, preset?: string, draft?: boolean, useProxies?: boolean, onProgress?: (r: number) => void, preferHardware?: boolean }} opts
 */
export async function renderProject(project, opts = {}) {
  const hw = detect();
  const presetName = opts.preset || project.preset || 'reel';
  const preset = PRESETS[presetName] || {};
  const workdir = path.join(CACHE, 'work', `${Date.now()}-${process.pid}`);
  let proxies;
  if (opts.useProxies) proxies = await proxiesFor(project, opts.baseDir);
  const c = await compile(project, { baseDir: opts.baseDir, workdir, draft: opts.draft, preset: presetName, proxies });
  const output = path.resolve(opts.output || path.join(ensureDir(OUTPUT), `${(project.name || 'titan').replace(/[^\w-]+/g, '_')}${opts.draft ? '-apercu' : ''}.mp4`));
  ensureDir(path.dirname(output));
  const buildArgs = (preferHardware) => {
    const { args: enc, encoder } = encodeArgs({ preset, fps: c.fps, draft: opts.draft, hw, preferHardware });
    const args = [];
    for (const i of c.inputs) args.push(...i);
    args.push('-filter_complex_threads', String(hw.profile.filterThreads), '-filter_complex', c.filter, '-map', `[${c.vOut}]`);
    if (c.aOut) args.push('-map', `[${c.aOut}]`, '-c:a', 'aac', '-b:a', opts.draft ? '96k' : (preset.audioBitrate || '192k'), '-ar', '48000');
    args.push(...enc, '-t', String(c.duration.toFixed(3)), output);
    return { args, encoder };
  };
  let { args, encoder } = buildArgs(opts.preferHardware);
  // Les fichiers liés (LUT, polices, textes) sont référencés par nom court : on lance dans le dossier de travail.
  const t0 = Date.now();
  try {
    await runIn(c.workdir, args, c.duration, opts.onProgress);
  } catch (err) {
    // L'encodeur matériel peut être compilé dans FFmpeg sans être utilisable sur l'appareil :
    // on refait le rendu en logiciel plutôt que d'échouer.
    if (encoder === 'libx264' || encoder === 'mpeg4') throw err;
    c.warnings.push(`Encodeur ${encoder} refusé par l'appareil : rendu refait en logiciel.`);
    ({ args, encoder } = buildArgs(false));
    await runIn(c.workdir, args, c.duration, opts.onProgress);
  }
  const seconds = (Date.now() - t0) / 1000;
  const qc = await qualityCheck(output, c);
  if (!process.env.TITAN_KEEP_WORK) fs.rmSync(c.workdir, { recursive: true, force: true });
  return { output, duration: c.duration, width: c.width, height: c.height, fps: c.fps, encoder, seconds, warnings: c.warnings, qc };
}

async function runIn(cwd, args, duration, onProgress) {
  const prev = process.cwd();
  process.chdir(cwd);
  try {
    await ffmpeg(args, { duration, onProgress });
  } finally {
    process.chdir(prev);
  }
}

/** Contrôle après rendu : durée, résolution, présence audio. */
export async function qualityCheck(file, expected) {
  const info = await probe(file);
  const issues = [];
  if (Math.abs(info.duration - expected.duration) > 0.15) issues.push(`durée ${info.duration.toFixed(2)} s au lieu de ${expected.duration.toFixed(2)} s`);
  if (info.width !== expected.width || info.height !== expected.height) issues.push(`résolution ${info.width}×${info.height} au lieu de ${expected.width}×${expected.height}`);
  if (expected.aOut && !info.hasAudio) issues.push('piste audio absente');
  return { ok: issues.length === 0, issues, info: { duration: info.duration, width: info.width, height: info.height, audio: info.hasAudio, bytes: fs.statSync(file).size } };
}

/** Proxy léger (540 px de haut, ultrafast) mis en cache selon chemin + taille + date. */
export async function makeProxy(file, { height } = {}) {
  const hw = detect();
  const h = height || hw.profile.proxyHeight;
  const st = fs.statSync(file);
  const key = crypto.createHash('sha1').update(`${file}|${st.size}|${st.mtimeMs}|${h}`).digest('hex').slice(0, 16);
  const out = path.join(ensureDir(path.join(CACHE, 'proxies')), `${key}.mp4`);
  if (fs.existsSync(out)) return out;
  const info = await probe(file);
  if (info.isImage) return file;
  const args = ['-i', file, '-vf', `scale=-2:${h}`, '-c:v', videoEncoder() === 'libx264' ? 'libx264' : 'mpeg4', '-preset', 'ultrafast', '-crf', '28', '-g', '15', '-c:a', 'aac', '-b:a', '96k', '-threads', String(hw.profile.threads), `${out}.part.mp4`];
  if (videoEncoder() !== 'libx264') args.splice(args.indexOf('-preset'), 4);
  await ffmpeg(args, { duration: info.duration });
  fs.renameSync(`${out}.part.mp4`, out);
  return out;
}

async function proxiesFor(project, baseDir = process.cwd()) {
  const { resolveMedia } = await import('../../core/paths.js');
  const map = new Map();
  for (const c of project.clips || []) {
    if (!c.src) continue;
    const f = resolveMedia(c.src, baseDir);
    if (fs.existsSync(f)) map.set(f, await makeProxy(f));
  }
  return map;
}
