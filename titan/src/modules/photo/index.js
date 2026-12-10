// TITAN Photo Editor : retouche non destructive (l'original n'est jamais réécrit).
import fs from 'node:fs';
import path from 'node:path';
import { ffmpeg, probe } from '../../core/ffmpeg.js';
import { CACHE, ensureDir } from '../../core/paths.js';
import { lutPath, gradeFilter } from '../color/index.js';
import { BLURS } from '../blur/index.js';
import { VFX } from '../vfx/index.js';

/**
 * Opérations : resize {width,height}, crop {width,height,x,y} ou {ratio:"4:5"}, rotate {deg}, flip {axis},
 * grade {...}, lut {look}, blur {kind,...}, sharpen, grain, vignette, chromatic, glow.
 */
export async function editPhoto(input, ops, output, { quality = 90 } = {}) {
  const src = path.resolve(input);
  const out = path.resolve(output);
  if (src === out) throw new Error('La sortie doit être un autre fichier : l\'original n\'est jamais écrasé.');
  const info = await probe(src);
  let W = info.width; let H = info.height;
  const work = ensureDir(path.join(CACHE, 'work', `photo-${Date.now()}`));
  let n = 0; let files = 0;
  const ctx = {
    get W() { return W; }, get H() { return H; }, fps: 1, scale: Math.max(W, H) / 1920,
    label: () => `p${n++}`,
    addFile: (abs) => { const name = `f${files++}${path.extname(abs)}`; fs.copyFileSync(abs, path.join(work, name)); return name; },
  };
  const parts = []; let cur = '0:v';
  const push = (frag) => { const o = ctx.label(); parts.push(frag(cur, o)); cur = o; };
  for (const op of ops) {
    switch (op.type) {
      case 'resize': {
        const w = op.width || -2; const h = op.height || -2;
        push((i, o) => `[${i}]scale=${w}:${h}:flags=lanczos[${o}]`);
        if (op.width && op.height) { W = op.width; H = op.height; } else if (op.width) { H = Math.round(H * op.width / W); W = op.width; } else if (op.height) { W = Math.round(W * op.height / H); H = op.height; }
        break;
      }
      case 'crop': {
        let cw = op.width; let ch = op.height;
        if (op.ratio) { const [a, b] = op.ratio.split(':').map(Number); if (W / H > a / b) { ch = H; cw = Math.round(H * a / b); } else { cw = W; ch = Math.round(W * b / a); } }
        const x = op.x ?? Math.round((W - cw) / 2); const y = op.y ?? Math.round((H - ch) / 2);
        push((i, o) => `[${i}]crop=${cw}:${ch}:${x}:${y}[${o}]`);
        W = cw; H = ch; break;
      }
      case 'rotate': {
        const d = ((op.deg % 360) + 360) % 360;
        const f = { 90: 'transpose=1', 180: 'transpose=1,transpose=1', 270: 'transpose=2' }[d];
        if (f) { push((i, o) => `[${i}]${f}[${o}]`); if (d !== 180) [W, H] = [H, W]; } else push((i, o) => `[${i}]rotate=${d}*PI/180:fillcolor=black[${o}]`);
        break;
      }
      case 'flip': push((i, o) => `[${i}]${op.axis === 'v' ? 'vflip' : 'hflip'}[${o}]`); break;
      case 'grade': push((i, o) => `[${i}]${gradeFilter(op) || 'null'}[${o}]`); break;
      case 'lut': { const f = ctx.addFile(lutPath(op.look || op.file)); push((i, o) => `[${i}]format=rgb24,lut3d=file=${f}:interp=tetrahedral[${o}]`); break; }
      case 'blur': { const f = BLURS[op.kind || 'gaussian'](op); push((i, o) => f(i, o, ctx)); break; }
      default: {
        if (!VFX[op.type]) throw new Error(`Opération photo inconnue : ${op.type}`);
        const f = VFX[op.type](op); push((i, o) => f(i, o, ctx));
      }
    }
  }
  ensureDir(path.dirname(out));
  const ext = path.extname(out).toLowerCase();
  const q = ext === '.jpg' || ext === '.jpeg' ? ['-q:v', String(Math.round(2 + (100 - quality) / 10))] : ext === '.webp' ? ['-quality', String(quality)] : [];
  const graph = parts.length ? parts.join(';') : '[0:v]null[p0]';
  const last = parts.length ? cur : 'p0';
  const prev = process.cwd();
  process.chdir(work);
  try {
    await ffmpeg(['-i', src, '-filter_complex', graph, '-map', `[${last}]`, '-frames:v', '1', ...q, out]);
  } finally { process.chdir(prev); fs.rmSync(work, { recursive: true, force: true }); }
  return { output: out, width: W, height: H };
}
