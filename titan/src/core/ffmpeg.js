// Accès à FFmpeg / FFprobe : capacités réelles de la build, sondage des médias,
// rendu avec progression.
import { spawnSync } from 'node:child_process';
import { run, which } from './exec.js';

export const FFMPEG = process.env.TITAN_FFMPEG || 'ffmpeg';
export const FFPROBE = process.env.TITAN_FFPROBE || 'ffprobe';

let caps;

/** Liste ce que la build FFmpeg installée sait faire (diffère entre Ubuntu et Termux). */
export function capabilities() {
  if (caps) return caps;
  const path = which(FFMPEG);
  if (!path) {
    caps = { available: false };
    return caps;
  }
  const q = (args) => spawnSync(FFMPEG, ['-hide_banner', ...args], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }).stdout || '';
  const version = (q(['-version']).match(/ffmpeg version (\S+)/) || [])[1] || 'inconnue';
  const filters = new Set();
  for (const line of q(['-filters']).split('\n')) {
    const m = line.match(/^\s*[TSC.]{2,3}\s+(\S+)\s+\S+->\S+/);
    if (m) filters.add(m[1]);
  }
  const parseCodecs = (txt) => {
    const set = new Set();
    for (const line of txt.split('\n')) {
      const m = line.match(/^\s*[VAS][A-Z.]{5}\s+(\S+)/);
      if (m) set.add(m[1]);
    }
    return set;
  };
  const encoders = parseCodecs(q(['-encoders']));
  const decoders = parseCodecs(q(['-decoders']));
  // Transitions xfade réellement compilées dans cette version.
  const xfadeHelp = q(['-h', 'filter=xfade']);
  const xfade = [];
  const block = xfadeHelp.split(/\n\s*transition\s/)[1] || '';
  for (const line of block.split('\n').slice(1)) {
    const m = line.match(/^\s{5,}(\w+)\s+-?\d+\s/);
    if (m) xfade.push(m[1]);
    else if (/^\s{2}\w/.test(line)) break;
  }
  caps = { available: true, path, version, filters, encoders, decoders, xfade, ffprobe: which(FFPROBE) };
  return caps;
}

export function hasFilter(name) {
  const c = capabilities();
  return Boolean(c.available && c.filters.has(name));
}

/** Choix de l'encodeur vidéo : libx264 si possible, sinon accélération matérielle Android, sinon mpeg4. */
export function videoEncoder({ preferHardware = false } = {}) {
  const c = capabilities();
  if (preferHardware && c.encoders?.has('h264_mediacodec')) return 'h264_mediacodec';
  if (c.encoders?.has('libx264')) return 'libx264';
  if (c.encoders?.has('h264_mediacodec')) return 'h264_mediacodec';
  return 'mpeg4';
}

/** @returns {Promise<{ duration: number, width?: number, height?: number, fps?: number, hasVideo: boolean, hasAudio: boolean, isImage: boolean, codec?: string, raw: any }>} */
export async function probe(file) {
  const { stdout } = await run(FFPROBE, ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', file], { lowPriority: false, timeoutMs: 60_000 });
  const raw = JSON.parse(stdout);
  const v = raw.streams.find((s) => s.codec_type === 'video');
  const a = raw.streams.find((s) => s.codec_type === 'audio');
  const fmt = raw.format?.format_name || '';
  const isImage = Boolean(v) && (/image2|png_pipe|jpeg_pipe|webp_pipe|bmp_pipe|tiff_pipe|gif/.test(fmt) && !(Number(raw.format?.duration) > 0.2 && fmt === 'gif'));
  let fps;
  if (v?.avg_frame_rate && v.avg_frame_rate !== '0/0') {
    const [n, d] = v.avg_frame_rate.split('/').map(Number);
    if (d) fps = n / d;
  }
  return {
    duration: Number(raw.format?.duration) || Number(v?.duration) || 0,
    width: v?.width,
    height: v?.height,
    fps,
    hasVideo: Boolean(v),
    hasAudio: Boolean(a),
    isImage,
    codec: v?.codec_name,
    raw,
  };
}

/**
 * Lance FFmpeg avec suivi de progression.
 * @param {string[]} args arguments (sans -progress)
 * @param {{ duration?: number, onProgress?: (ratio: number) => void, timeoutMs?: number, loglevel?: string }} [opts]
 */
export async function ffmpeg(args, opts = {}) {
  const { duration = 0, onProgress, timeoutMs = 0, loglevel = 'error' } = opts;
  const full = ['-hide_banner', '-nostdin', '-y', '-loglevel', loglevel, '-progress', 'pipe:1', '-nostats', ...args];
  return run(FFMPEG, full, {
    timeoutMs,
    onLine: (line, stream) => {
      if (stream !== 'out' || !onProgress || !duration) return;
      const m = line.match(/^out_time_us=(\d+)/);
      if (m) onProgress(Math.min(1, Number(m[1]) / 1e6 / duration));
    },
  });
}
