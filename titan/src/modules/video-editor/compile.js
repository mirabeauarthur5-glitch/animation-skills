// TITAN Video Editor : compile un projet JSON en une commande FFmpeg unique
// (un seul passage d'encodage = moins de chauffe et de batterie sur téléphone).
import fs from 'node:fs';
import path from 'node:path';
import { probe } from '../../core/ffmpeg.js';
import { resolveMedia, asset, ensureDir } from '../../core/paths.js';
import { resolve as resolveTransition } from '../transitions/index.js';
import { lutPath, gradeFilter } from '../color/index.js';
import { BLURS, blurFill } from '../blur/index.js';
import { VFX } from '../vfx/index.js';
import { drawText } from '../motion/text.js';
import { PRESETS } from '../export-engine/presets.js';

const even = (n) => Math.max(2, Math.round(n / 2) * 2);
const r3 = (n) => Number(n.toFixed(3));

function loadLooks() {
  try { return JSON.parse(fs.readFileSync(asset('presets', 'looks.json'), 'utf8')); } catch { return {}; }
}

/** Contexte de compilation : labels uniques, fichiers liés dans le dossier de travail (pas d'échappement de chemins). */
function makeCtx(workdir, W, H, fps, scale) {
  let n = 0; let files = 0;
  const linked = new Map();
  return {
    W, H, fps, scale, workdir,
    label: () => `l${n++}`,
    addFile(abs) {
      if (linked.has(abs)) return linked.get(abs);
      const name = `f${files++}${path.extname(abs).toLowerCase().replace(/[^.a-z0-9]/g, '')}`;
      fs.copyFileSync(abs, path.join(workdir, name));
      linked.set(abs, name);
      return name;
    },
    addText(text) {
      const name = `t${files++}.txt`;
      fs.writeFileSync(path.join(workdir, name), String(text));
      return name;
    },
  };
}

/** Effet d'un clip ou global → fragment de filtergraph. */
function effectFragment(fx, ctx, extraInputs) {
  const t = fx.type;
  if (t === 'lut') {
    const file = ctx.addFile(lutPath(fx.look || fx.file));
    return (i, o) => `[${i}]lut3d=file=${file}:interp=tetrahedral[${o}]`;
  }
  if (t === 'grade') { const g = gradeFilter(fx); return (i, o) => `[${i}]${g || 'null'}[${o}]`; }
  if (t === 'blur') {
    const kind = fx.kind || 'gaussian';
    if (!BLURS[kind]) throw new Error(`Flou inconnu : ${kind}`);
    const f = BLURS[kind](fx);
    return (i, o) => f(i, o, ctx);
  }
  if (VFX[t]) {
    const f = VFX[t](fx);
    if (t === 'overlay') {
      const idx = extraInputs.add(resolveMedia(fx.src), { loop: true });
      return (i, o) => f(i, o, ctx, { inputLabel: `${idx}:v` });
    }
    return (i, o) => f(i, o, ctx);
  }
  throw new Error(`Effet inconnu : ${t}`);
}

function chain(fragments, inLabel, ctx) {
  let cur = inLabel;
  const parts = [];
  for (const frag of fragments) {
    const out = ctx.label();
    parts.push(frag(cur, out));
    cur = out;
  }
  return { parts, out: cur };
}

/** Effets d'un look nommé (presets/looks.json). */
function lookEffects(name) {
  if (!name) return [];
  const look = loadLooks()[name];
  if (!look) throw new Error(`Look inconnu : ${name}`);
  const fx = [];
  if (look.lut) fx.push({ type: 'lut', look: look.lut });
  if (look.grade) fx.push({ type: 'grade', ...look.grade });
  for (const v of look.vfx || []) fx.push(v);
  return fx;
}

/**
 * @param {any} project
 * @param {{ baseDir?: string, workdir: string, draft?: boolean, preset?: string, proxies?: Map<string,string> }} opts
 */
export async function compile(project, opts) {
  const baseDir = opts.baseDir || process.cwd();
  const preset = PRESETS[opts.preset || project.preset || 'reel'] || {};
  let W = project.format?.width || preset.width || 1080;
  let H = project.format?.height || preset.height || 1920;
  const fps = project.format?.fps || preset.fps || 30;
  let scale = 1;
  const draftH = opts.draft ? 540 : preset.scaleHeight;
  if (draftH && H > draftH) { scale = draftH / H; W = even(W * scale); H = even(H * scale); }
  const workdir = ensureDir(opts.workdir);
  const ctx = makeCtx(workdir, W, H, fps, scale);

  const inputs = [];
  const extraInputs = {
    add(file, { loop = false } = {}) {
      const args = loop ? ['-stream_loop', '-1', '-i', file] : ['-i', file];
      inputs.push(args);
      return inputs.length - 1;
    },
  };
  const graph = [];
  const warnings = [];

  // 1) Clips : entrée, durée, mise au format, effets.
  if (!project.clips?.length) throw new Error('Le projet ne contient aucun clip');
  const clips = [];
  for (const [k, c] of project.clips.entries()) {
    let file = null; let info = null; let dur;
    const speed = Number(c.speed || 1);
    if (c.color) {
      dur = Number(c.duration || 3);
      inputs.push(['-f', 'lavfi', '-i', `color=c=${c.color}:s=${W}x${H}:r=${fps}:d=${dur}`]);
      info = { hasAudio: false, isImage: false };
    } else {
      file = resolveMedia(c.src, baseDir);
      if (!fs.existsSync(file)) throw new Error(`Clip ${k + 1} introuvable : ${c.src}`);
      if (opts.proxies?.has(file)) file = opts.proxies.get(file);
      info = await probe(file);
      if (info.isImage) {
        dur = Number(c.duration || 3);
        inputs.push(['-loop', '1', '-framerate', String(fps), '-t', String(dur), '-i', file]);
      } else {
        const inP = Number(c.in || 0);
        const outP = c.out !== undefined ? Number(c.out) : info.duration;
        if (outP <= inP) throw new Error(`Clip ${k + 1} : « out » doit être après « in »`);
        if (outP > info.duration + 0.05) warnings.push(`Clip ${k + 1} : out (${outP}s) dépasse la durée du média (${info.duration.toFixed(2)}s)`);
        inputs.push(['-ss', String(inP), '-t', String(Math.min(outP, info.duration) - inP), '-i', file]);
        dur = (Math.min(outP, info.duration) - inP) / speed;
      }
    }
    const idx = inputs.length - 1;
    const pre = [];
    pre.push((i, o) => `[${i}]setpts=${speed !== 1 ? `(PTS-STARTPTS)/${speed}` : 'PTS-STARTPTS'},fps=${fps},format=yuv420p[${o}]`);
    const fit = c.fit || project.fit || 'cover';
    if (fit === 'blur') pre.push((i, o) => blurFill(i, o, ctx));
    else if (fit === 'contain') pre.push((i, o) => `[${i}]scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=black[${o}]`);
    else pre.push((i, o) => `[${i}]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H}[${o}]`);
    if (c.kenBurns) {
      const { from = 1, to = 1.12 } = c.kenBurns;
      const frames = Math.max(1, Math.round(dur * fps));
      pre.push((i, o) => `[${i}]zoompan=z='${from}+(${to - from})*on/${frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${W}x${H}:fps=${fps}[${o}]`);
    }
    const fx = [...lookEffects(c.look), ...(c.effects || [])].map((e) => effectFragment(e, { ...ctx, duration: dur }, extraInputs));
    pre.push(...fx);
    pre.push((i, o) => `[${i}]setsar=1,format=yuv420p,settb=AVTB[${o}]`);
    const { parts, out } = chain(pre, `${idx}:v`, ctx);
    graph.push(...parts);
    clips.push({ k, idx, dur, out, hasAudio: Boolean(info?.hasAudio) && c.audio !== false, volume: c.volume ?? 1, speed, transition: k === 0 ? null : resolveTransition(c.transition) });
  }

  // 2) Assemblage : xfade ou concat, positions sur la timeline.
  let acc = clips[0].out; let total = clips[0].dur;
  clips[0].start = 0;
  const transitionMarks = [];
  for (const c of clips.slice(1)) {
    const t = c.transition;
    if (t.fallbackFrom) warnings.push(`Transition « ${t.fallbackFrom} » absente de cette version de FFmpeg : fondu utilisé`);
    let d = t.duration;
    const maxD = Math.min(total, c.dur) - 0.05;
    if (d > maxD) { warnings.push(`Transition vers le clip ${c.k + 1} raccourcie à ${maxD.toFixed(2)} s (clip trop court)`); d = Math.max(0, maxD); }
    const out = ctx.label();
    if (t.xfade === 'cut' || d <= 0) {
      graph.push(`[${acc}][${c.out}]concat=n=2:v=1:a=0[${out}]`);
      c.start = total; total += c.dur;
    } else {
      c.start = total - d;
      graph.push(`[${acc}][${c.out}]xfade=transition=${t.xfade}:duration=${r3(d)}:offset=${r3(c.start)}[${out}]`);
      total = c.start + c.dur;
      if (t.sfx) transitionMarks.push({ at: Math.max(0, c.start + d / 2 - 0.35), sfx: t.sfx });
    }
    c.td = d;
    acc = out;
  }

  // 3) Effets globaux, look global, textes, stickers.
  const globalFx = [...lookEffects(project.look), ...(project.effects || [])].map((e) => effectFragment(e, { ...ctx, duration: total }, extraInputs));
  for (const t of project.texts || []) globalFx.push(drawText(t, ctx));
  for (const s of project.stickers || []) {
    const idx = extraInputs.add(resolveMedia(s.src, baseDir), { loop: true });
    const w = even((s.width || 240) * scale);
    const start = s.start ?? 0; const end = s.end ?? total;
    const x = s.x !== undefined ? `W*${s.x}-w/2` : '(W-w)/2'; const y = s.y !== undefined ? `H*${s.y}-h/2` : '(H-h)/2';
    globalFx.push((i, o) => {
      const sl = ctx.label();
      return `[${idx}:v]scale=${w}:-1,format=rgba,fade=t=in:st=${start}:d=0.25:alpha=1,fade=t=out:st=${Math.max(start, end - 0.25)}:d=0.25:alpha=1[${sl}];[${i}][${sl}]overlay=x='${x}':y='${y}':enable='between(t,${start},${end})':shortest=0:eof_action=pass[${o}]`;
    });
  }
  globalFx.push((i, o) => `[${i}]trim=duration=${r3(total)},format=yuv420p[${o}]`);
  const v = chain(globalFx, acc, ctx);
  graph.push(...v.parts);
  const vOut = v.out;

  // 4) Audio : son des clips, musique (avec ducking), effets sonores.
  const audioLabels = [];
  const AF = 'aformat=sample_rates=48000:channel_layouts=stereo';
  const voice = [];
  for (const c of clips) {
    if (!c.hasAudio) continue;
    const l = ctx.label();
    const tempo = c.speed !== 1 ? `,atempo=${Math.min(2, Math.max(0.5, c.speed))}` : '';
    const fin = c.k > 0 && c.td > 0 ? `,afade=t=in:d=${r3(c.td)}` : '';
    const next = clips[c.k + 1];
    const fout = next?.td > 0 ? `,afade=t=out:st=${r3(Math.max(0, c.dur - next.td))}:d=${r3(next.td)}` : '';
    graph.push(`[${c.idx}:a]asetpts=PTS-STARTPTS${tempo},${AF},volume=${c.volume}${fin}${fout},adelay=${Math.round(c.start * 1000)}:all=1[${l}]`);
    voice.push(l);
  }
  let voiceMix = null;
  if (voice.length) {
    voiceMix = ctx.label();
    graph.push(`${voice.map((l) => `[${l}]`).join('')}amix=inputs=${voice.length}:normalize=0:dropout_transition=0[${voiceMix}]`);
  }
  let needsVoiceForDuck = (project.audio || []).some((a) => a.duck) && voiceMix;
  if (voiceMix) {
    if (needsVoiceForDuck) {
      const a = ctx.label(); const b = ctx.label();
      graph.push(`[${voiceMix}]asplit=2[${a}][${b}]`);
      audioLabels.push(a); voiceMix = b;
    } else audioLabels.push(voiceMix);
  }
  for (const a of project.audio || []) {
    const file = resolveMedia(a.src, baseDir);
    if (!fs.existsSync(file)) throw new Error(`Audio introuvable : ${a.src}`);
    const idx = extraInputs.add(file, { loop: a.loop !== false });
    const start = Number(a.start || 0);
    const len = Math.max(0.1, total - start);
    const l = ctx.label();
    const fi = a.fadeIn ? `,afade=t=in:d=${a.fadeIn}` : '';
    const fo = a.fadeOut ? `,afade=t=out:st=${r3(Math.max(0, len - a.fadeOut))}:d=${a.fadeOut}` : '';
    graph.push(`[${idx}:a]atrim=start=${Number(a.in || 0)}:duration=${r3(len)},asetpts=PTS-STARTPTS,${AF},volume=${a.volume ?? 1}${fi}${fo},adelay=${Math.round(start * 1000)}:all=1[${l}]`);
    if (a.duck && needsVoiceForDuck) {
      const d = ctx.label();
      graph.push(`[${l}][${voiceMix}]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=350[${d}]`);
      audioLabels.push(d);
      needsVoiceForDuck = false;
    } else audioLabels.push(l);
  }
  const sfxList = [...(project.sfx || []), ...transitionMarks];
  for (const s of sfxList) {
    const file = s.src ? resolveMedia(s.src, baseDir) : asset('sound-effects', `${s.sfx || s.type}.wav`);
    if (!fs.existsSync(file)) { warnings.push(`Effet sonore absent : ${path.basename(file)} (titan assets generate sfx)`); continue; }
    const idx = extraInputs.add(file);
    const l = ctx.label();
    graph.push(`[${idx}:a]${AF},volume=${s.volume ?? 0.8},adelay=${Math.round(Number(s.at) * 1000)}:all=1[${l}]`);
    audioLabels.push(l);
  }
  let aOut = null;
  if (audioLabels.length) {
    aOut = ctx.label();
    const loud = project.master?.loudness ?? preset.loudness;
    const norm = loud ? `,loudnorm=I=${loud}:TP=-1.5:LRA=11` : '';
    graph.push(`${audioLabels.map((l) => `[${l}]`).join('')}amix=inputs=${audioLabels.length}:normalize=0:dropout_transition=0,apad,atrim=duration=${r3(total)}${norm},alimiter=limit=0.95:level=disabled,${AF}[${aOut}]`);
  }

  const filter = graph.join(';\n');
  fs.writeFileSync(path.join(workdir, 'graph.txt'), filter + '\n');
  return { inputs, filter, vOut, aOut, duration: total, width: W, height: H, fps, warnings, scale, workdir, clips: clips.map((c) => ({ start: c.start, dur: c.dur })) };
}
