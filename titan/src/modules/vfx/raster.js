// Petit moteur raster pour les ressources organiques (light leaks, bokeh,
// poussière) : images RGB calculées en JS et envoyées en flux à FFmpeg.
// Graine fixe = résultat reproductible d'un appareil à l'autre.
import { spawn } from 'node:child_process';
import { FFMPEG } from '../../core/ffmpeg.js';

export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ajoute un disque doux (gaussien) en mode additif dans un tampon flottant RGB. */
export function softDot(buf, W, H, cx, cy, r, color, intensity = 1, hardness = 0) {
  const x0 = Math.max(0, Math.floor(cx - r * 2)), x1 = Math.min(W - 1, Math.ceil(cx + r * 2));
  const y0 = Math.max(0, Math.floor(cy - r * 2)), y1 = Math.min(H - 1, Math.ceil(cy + r * 2));
  const inv = 1 / (r * r);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const d2 = ((x - cx) ** 2 + (y - cy) ** 2) * inv;
      // hardness > 0 : disque à bord net (bokeh), sinon gaussienne (glow).
      const a = hardness > 0 ? intensity * Math.min(1, Math.max(0, (1 - Math.sqrt(d2)) * hardness)) * (0.75 + 0.25 * Math.sqrt(Math.min(1, d2))) : intensity * Math.exp(-d2 * 2.2);
      if (a <= 0.002) continue;
      const i = (y * W + x) * 3;
      buf[i] += color[0] * a; buf[i + 1] += color[1] * a; buf[i + 2] += color[2] * a;
    }
  }
}

export function toBytes(buf) {
  const out = Buffer.allocUnsafe(buf.length);
  for (let i = 0; i < buf.length; i++) {
    // Courbe douce pour éviter l'écrêtage brutal des zones claires.
    const v = buf[i];
    out[i] = Math.round(255 * (1 - Math.exp(-v * 1.4)));
  }
  return out;
}

/**
 * Rend une séquence d'images et l'encode.
 * @param {{ W: number, H: number, fps: number, frames: number, draw: (buf: Float32Array, f: number) => void, out: string, vf?: string, still?: boolean }} o
 */
export function renderSequence(o) {
  const args = ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${o.W}x${o.H}`, '-r', String(o.fps), '-i', 'pipe:0'];
  if (o.vf) args.push('-vf', o.vf);
  if (o.still) args.push('-frames:v', '1', o.out);
  else args.push('-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', o.out);
  return new Promise((resolve, reject) => {
    const ff = spawn(FFMPEG, args, { stdio: ['pipe', 'ignore', 'pipe'] });
    let err = '';
    ff.stderr.on('data', (d) => { err += d; });
    ff.on('error', reject);
    ff.on('close', (code) => (code === 0 ? resolve(o.out) : reject(new Error(`ffmpeg (raster) code ${code}: ${err.slice(-500)}`))));
    const buf = new Float32Array(o.W * o.H * 3);
    let f = 0;
    const pump = () => {
      while (f < o.frames) {
        buf.fill(0);
        o.draw(buf, f);
        f++;
        if (!ff.stdin.write(toBytes(buf))) { ff.stdin.once('drain', pump); return; }
      }
      ff.stdin.end();
    };
    pump();
  });
}

const WARM = [[1, 0.55, 0.15], [1, 0.78, 0.35], [1, 0.35, 0.3], [1, 0.9, 0.7]];

/** Light leak : 3 nappes de lumière chaude qui entrent par un bord et traversent l'image. */
export function lightLeak(out, { seed = 3, W = 540, H = 960, fps = 24, seconds = 5, palette = WARM } = {}) {
  const r = rng(seed);
  const blobs = Array.from({ length: 4 }, (_, k) => ({
    side: r() < 0.5 ? -0.25 : 1.25,
    y: 0.1 + r() * 0.8,
    rad: (0.35 + r() * 0.4) * W,
    speed: (0.15 + r() * 0.2) * (r() < 0.5 ? 1 : -1),
    color: palette[k % palette.length],
    phase: r() * Math.PI * 2,
  }));
  const frames = Math.round(fps * seconds);
  return renderSequence({
    W, H, fps, frames, out, vf: 'gblur=sigma=6,eq=saturation=1.2',
    draw: (buf, f) => {
      const t = f / frames;
      const env = Math.sin(Math.PI * t) ** 1.5;
      for (const b of blobs) {
        const cx = (b.side + b.speed * t * (b.side < 0 ? 1 : -1) * 2.2) * W;
        const cy = (b.y + 0.05 * Math.sin(t * 6 + b.phase)) * H;
        softDot(buf, W, H, cx, cy, b.rad, b.color, 1.1 * env * (0.7 + 0.3 * Math.sin(t * 9 + b.phase)));
      }
    },
  });
}

/** Bokeh : disques à bord net, tailles et luminosités variées. */
export function bokeh(out, { seed = 11, W = 1080, H = 1920, count = 70, palette = WARM } = {}) {
  const r = rng(seed);
  const dots = Array.from({ length: count }, () => ({ x: r() * W, y: r() * H, rad: 12 + r() ** 2 * 70, c: palette[Math.floor(r() * palette.length)], a: 0.25 + r() * 0.5 }));
  return renderSequence({
    W, H, fps: 1, frames: 1, out, still: true, vf: 'gblur=sigma=2.5',
    draw: (buf) => { for (const d of dots) softDot(buf, W, H, d.x, d.y, d.rad, d.c, d.a, 6); },
  });
}

/** Poussière en suspension : points qui montent lentement et scintillent (boucle). */
export function dust(out, { seed = 5, W = 540, H = 960, fps = 24, seconds = 4, count = 140 } = {}) {
  const r = rng(seed);
  const ps = Array.from({ length: count }, () => ({ x: r() * W, y: r() * H, rad: 0.8 + r() ** 3 * 4.5, vy: 8 + r() * 30, vx: (r() - 0.5) * 10, tw: 1 + r() * 4, ph: r() * 6.28, a: 0.4 + r() * 0.8 }));
  const frames = Math.round(fps * seconds);
  return renderSequence({
    W, H, fps, frames, out,
    draw: (buf, f) => {
      const t = f / fps;
      for (const p of ps) {
        const y = ((p.y - p.vy * t) % H + H) % H;
        const x = ((p.x + p.vx * t + 6 * Math.sin(t + p.ph)) % W + W) % W;
        softDot(buf, W, H, x, y, p.rad, [1, 0.93, 0.8], p.a * (0.55 + 0.45 * Math.sin(t * p.tw + p.ph)));
      }
    },
  });
}
