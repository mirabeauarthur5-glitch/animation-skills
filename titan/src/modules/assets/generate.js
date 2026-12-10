// Ressources générées sur l'appareil par TITAN (domaine public, CC0) :
// LUTs, effets sonores, musique de démo, grain, light leaks, flares, particules,
// fonds, overlays, presets et médias d'exemple. Résolutions modestes : on les
// agrandit au rendu, ce qui ménage le téléphone.
import fs from 'node:fs';
import path from 'node:path';
import { ffmpeg, FFMPEG } from '../../core/ffmpeg.js';
import { run } from '../../core/exec.js';
import { lightLeak, bokeh, dust } from '../vfx/raster.js';
import { asset, ensureDir, ASSETS } from '../../core/paths.js';
import { generateLuts, LOOKS } from '../color/index.js';
import { LIBRARY as TRANSITIONS } from '../transitions/index.js';
import { loadJson, saveJson, writeRegistryMarkdown } from './fetch.js';

const SR = 48000;

/** Effets sonores : expressions aevalsrc (t en secondes, d = durée). */
export const SFX = {
  whoosh: { d: 0.9, expr: (d) => {
    const env = `pow(sin(PI*t/${d}),2)`;
    const n = '(random(0)*2-1)';
    return [`${n}*${env}*(1-0.6*t/${d})`, `${n}*${env}*(0.4+0.6*t/${d})`];
  }, post: 'highpass=f=250,lowpass=f=3500,aecho=0.6:0.3:40:0.25' },
  swoosh: { d: 0.45, expr: (d) => {
    const env = `pow(sin(PI*t/${d}),3)`;
    return [`(random(0)*2-1)*${env}`, `(random(1)*2-1)*${env}`];
  }, post: 'highpass=f=900,lowpass=f=7000' },
  impact: { d: 1.6, expr: () => {
    const body = 'sin(2*PI*55*t)*exp(-4*t)';
    const hit = '(random(0)*2-1)*exp(-40*t)';
    return [`0.9*${body}+0.5*${hit}`, `0.9*${body}+0.5*${hit}`];
  }, post: 'lowpass=f=6000,aecho=0.7:0.5:60|90:0.3|0.2' },
  boom: { d: 2.5, expr: () => {
    const f = '(70*exp(-1.5*t)+32)';
    return [`sin(2*PI*${f}*t)*exp(-1.8*t)`, `sin(2*PI*${f}*t)*exp(-1.8*t)`];
  }, post: 'lowpass=f=400' },
  riser: { d: 3, expr: (d) => {
    const ph = `2*PI*(200*t+(1800/(2*${d}))*t*t)`;
    const amp = `pow(t/${d},2)`;
    return [`${amp}*(0.6*sin(${ph})+0.35*(random(0)*2-1))`, `${amp}*(0.6*sin(${ph}*1.003)+0.35*(random(1)*2-1))`];
  }, post: 'highpass=f=120,aecho=0.6:0.4:80:0.3' },
  downlifter: { d: 2.5, expr: (d) => {
    const ph = `2*PI*(1600*t-(1500/(2*${d}))*t*t)`;
    const amp = `pow(1-t/${d},2)`;
    return [`${amp}*(0.6*sin(${ph})+0.3*(random(0)*2-1))`, `${amp}*(0.6*sin(${ph})+0.3*(random(1)*2-1))`];
  }, post: 'lowpass=f=5000' },
  click: { d: 0.06, expr: () => ['sin(2*PI*2200*t)*exp(-180*t)', 'sin(2*PI*2200*t)*exp(-180*t)'], post: 'anull' },
  pop: { d: 0.15, expr: () => {
    const ph = '2*PI*(650*t-1500*t*t)';
    return [`sin(${ph})*exp(-30*t)`, `sin(${ph})*exp(-30*t)`];
  }, post: 'anull' },
  glitch: { d: 0.6, expr: () => {
    const gate = 'gt(sin(2*PI*23*t)*sin(2*PI*7*t),0)';
    return [`${gate}*(0.5*(2*gt(sin(2*PI*180*t),0)-1)+0.4*(random(0)*2-1))`, `${gate}*(0.5*(2*gt(sin(2*PI*240*t),0)-1)+0.4*(random(1)*2-1))`];
  }, post: 'acrusher=bits=6:mode=log:aa=0.5,lowpass=f=8000' },
  shimmer: { d: 1.8, expr: (d) => {
    const env = `sin(PI*t/${d})`;
    return [`${env}*0.3*(sin(2*PI*1760*t)+sin(2*PI*2637*t)+sin(2*PI*3520*t))*(0.5+0.5*sin(2*PI*9*t))`,
      `${env}*0.3*(sin(2*PI*1764*t)+sin(2*PI*2640*t)+sin(2*PI*3527*t))*(0.5+0.5*sin(2*PI*11*t))`];
  }, post: 'aecho=0.8:0.6:120|240:0.35|0.2' },
};

async function makeSfx(name, file) {
  const s = SFX[name];
  const [l, r] = s.expr(s.d);
  const tmp = `${file}.brut.wav`;
  await ffmpeg(['-f', 'lavfi', '-i', `aevalsrc=exprs='${l}|${r}':s=${SR}:d=${s.d}`,
    '-af', `${s.post},afade=t=out:st=${Math.max(0, s.d - 0.05)}:d=0.05`, '-c:a', 'pcm_f32le', tmp]);
  await normalizePeak(tmp, file, -1);
  fs.rmSync(tmp, { force: true });
}

/** Normalisation de crête en deux passes (mesure, puis gain exact). */
export async function normalizePeak(input, output, targetDb = -1) {
  const { stderr } = await run(FFMPEG, ['-hide_banner', '-nostdin', '-i', input, '-af', 'volumedetect', '-f', 'null', '-']);
  const max = Number((stderr.match(/max_volume:\s*(-?[\d.]+) dB/) || [])[1]);
  const gain = Number.isFinite(max) ? targetDb - max : 0;
  await ffmpeg(['-i', input, '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.95:level=disabled`, '-c:a', 'pcm_s16le', output]);
  return gain;
}

const JOBS = {
  luts: async (log) => {
    const files = generateLuts(asset('luts'), 33);
    log(`  LUTs .cube 33³ : ${files.length}`);
    return { files: files.length, license: 'CC0-1.0', note: `Looks : ${Object.keys(LOOKS).join(', ')}` };
  },

  sfx: async (log) => {
    const dir = ensureDir(asset('sound-effects'));
    for (const name of Object.keys(SFX)) await makeSfx(name, path.join(dir, `${name}.wav`));
    // Ambiances (10 s) depuis les générateurs de bruit de FFmpeg.
    await ffmpeg(['-f', 'lavfi', '-i', `anoisesrc=color=brown:amplitude=0.25:d=10:r=${SR}`, '-af', 'lowpass=f=500,afade=t=in:d=1,afade=t=out:st=9:d=1,aformat=channel_layouts=stereo', '-c:a', 'pcm_s16le', path.join(dir, 'ambiance-piece.wav')]);
    await ffmpeg(['-f', 'lavfi', '-i', `anoisesrc=color=pink:amplitude=0.35:d=10:r=${SR}`, '-af', 'bandpass=f=600:width_type=o:w=2,tremolo=f=0.3:d=0.7,afade=t=in:d=1.5,afade=t=out:st=8.5:d=1.5,aformat=channel_layouts=stereo', '-c:a', 'pcm_s16le', path.join(dir, 'ambiance-vent.wav')]);
    log(`  Effets sonores : ${Object.keys(SFX).length} + 2 ambiances`);
    return { files: Object.keys(SFX).length + 2, license: 'CC0-1.0' };
  },

  music: async (log) => {
    // Nappe ambiante de démonstration : 4 accords (Am F C G), 4 s chacun.
    const chords = [[220, 261.63, 329.63], [174.61, 220, 261.63], [130.81, 196, 261.63], [196, 246.94, 293.66]];
    const parts = chords.map((c, i) => {
      const on = `between(t,${i * 4},${i * 4 + 4.6})`;
      const env = `min(1,(t-${i * 4})/0.8)*min(1,max(0,${i * 4 + 4.6}-t)/1.2)`;
      return `${on}*${env}*(${c.map((f) => `sin(2*PI*${f}*t)+0.5*sin(2*PI*${f * 2.003}*t)`).join('+')})`;
    });
    const expr = `0.07*(${parts.join('+')})`;
    const file = path.join(ensureDir(asset('music')), 'nappe-demo-16s.wav');
    await ffmpeg(['-f', 'lavfi', '-i', `aevalsrc=exprs='${expr}|${expr.replace(/\*t\)/g, '*t*1.002)')}':s=${SR}:d=16`,
      '-af', 'lowpass=f=3000,aecho=0.8:0.7:300|450:0.3|0.2,afade=t=out:st=14:d=2,alimiter=limit=0.8:level=disabled', '-c:a', 'pcm_s16le', file]);
    log('  Musique de démo : 1 nappe 16 s');
    return { files: 1, license: 'CC0-1.0' };
  },

  overlays: async (log) => {
    const dir = ensureDir(asset('overlays'));
    // Grain filmé (gris moyen + bruit) : à fusionner en « overlay » ou « softlight ».
    await ffmpeg(['-f', 'lavfi', '-i', 'color=c=0x808080:s=540x960:r=24:d=4', '-vf', 'noise=alls=60:allf=t,gblur=sigma=0.6,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', path.join(dir, 'grain-film-540x960.mp4')]);
    // Light leaks : nappes de lumière organiques (moteur raster TITAN), fusion « screen ».
    const leaks = [
      ['light-leak-ambre', 3, [[1, 0.55, 0.15], [1, 0.78, 0.35], [1, 0.45, 0.2]]],
      ['light-leak-rose', 8, [[1, 0.35, 0.45], [1, 0.62, 0.75], [0.9, 0.3, 0.6]]],
      ['light-leak-or', 21, [[1, 0.75, 0.2], [1, 0.92, 0.6], [1, 0.6, 0.15]]],
      ['light-leak-froid', 34, [[0.3, 0.6, 1], [0.6, 0.85, 1], [0.5, 0.4, 1]]],
    ];
    for (const [name, seed, palette] of leaks) await lightLeak(path.join(dir, `${name}.mp4`), { seed, palette });
    // Vignette et letterbox (PNG transparents).
    await ffmpeg(['-f', 'lavfi', '-i', 'color=c=black:s=1080x1920:d=1', '-vf', "format=rgba,geq=r=0:g=0:b=0:a='255*clip((hypot(X/W-0.5,Y/H-0.5)-0.32)/0.4,0,1)'", '-frames:v', '1', path.join(dir, 'vignette-1080x1920.png')]);
    await ffmpeg(['-f', 'lavfi', '-i', 'color=c=black@0:s=1920x1080:d=1', '-vf', 'format=rgba,drawbox=x=0:y=0:w=iw:h=138:color=black@1:t=fill,drawbox=x=0:y=ih-138:w=iw:h=138:color=black@1:t=fill', '-frames:v', '1', path.join(dir, 'letterbox-2.39-1920x1080.png')]);
    log('  Overlays : grain, 4 light leaks, vignette, letterbox');
    return { files: 7, license: 'CC0-1.0' };
  },

  particles: async (log) => {
    const dir = ensureDir(asset('particles'));
    // Poussière en suspension (boucle 4 s) — moteur raster TITAN.
    await dust(path.join(dir, 'poussiere-scintillante.mp4'));
    // Lens flare (PNG, fusion « screen »).
    await ffmpeg(['-f', 'lavfi', '-i', 'color=c=black:s=1024x1024:d=1', '-vf',
      "format=rgb24,geq=r='255*min(1,0.9*exp(-hypot(X-W/2,Y-H/2)/40)+0.25*exp(-abs(Y-H/2)/3)*exp(-abs(X-W/2)/420))':g='225*min(1,0.85*exp(-hypot(X-W/2,Y-H/2)/34)+0.2*exp(-abs(Y-H/2)/3)*exp(-abs(X-W/2)/380))':b='170*min(1,0.8*exp(-hypot(X-W/2,Y-H/2)/30)+0.3*exp(-abs(Y-H/2)/3)*exp(-abs(X-W/2)/300))'",
      '-frames:v', '1', path.join(dir, 'lens-flare-chaud.png')]);
    await bokeh(path.join(dir, 'bokeh-chaud.png'));
    await bokeh(path.join(dir, 'bokeh-froid.png'), { seed: 29, palette: [[0.4, 0.7, 1], [0.7, 0.9, 1], [0.6, 0.5, 1]] });
    log('  Particules : poussière, lens flare, 2 bokeh');
    return { files: 4, license: 'CC0-1.0' };
  },

  backgrounds: async (log) => {
    const dir = ensureDir(asset('backgrounds'));
    let gradients = [];
    try { gradients = JSON.parse(fs.readFileSync(asset('backgrounds/gradients/uigradients.json'), 'utf8')); } catch { /* pas encore téléchargé */ }
    const picks = gradients.slice(0, 12);
    const fallback = [{ name: 'Foret', colors: ['#0f2a22', '#2f5d50'] }, { name: 'Terracotta', colors: ['#c56a4a', '#f2c6a0'] }];
    let n = 0;
    for (const g of picks.length ? picks : fallback) {
      const cs = g.colors.slice(0, 4).map((c) => c.replace('#', '0x'));
      const opts = cs.map((c, i) => `c${i}=${c}`).join(':');
      const slugName = g.name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      await ffmpeg(['-f', 'lavfi', '-i', `gradients=s=1080x1920:d=1:${opts}:n=${cs.length}:type=linear:x0=0:y0=0:x1=1080:y1=1920`, '-frames:v', '1', path.join(dir, `degrade-${slugName}.png`)]);
      n++;
    }
    // Fond animé lent (boucle 6 s), utile derrière des titres.
    await ffmpeg(['-f', 'lavfi', '-i', 'gradients=s=540x960:r=24:d=6:c0=0x0f2a22:c1=0x2f5d50:c2=0xc56a4a:n=3:type=radial:speed=0.01', '-vf', 'format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', path.join(dir, 'fond-anime-foret.mp4')]);
    log(`  Fonds : ${n} dégradés PNG (uiGradients, MIT) + 1 fond animé`);
    return { files: n + 1, license: 'CC0-1.0 (rendus) / MIT (palettes uiGradients)' };
  },

  presets: async (log) => {
    const dir = ensureDir(asset('presets'));
    saveJson(path.join(dir, 'looks.json'), {
      cinematique: { lut: 'teal-orange', vfx: [{ type: 'grain', strength: 8 }, { type: 'vignette', angle: 0.5 }, { type: 'letterbox', ratio: 2.39 }] },
      energique: { lut: 'bleach-bypass', grade: { contrast: 1.1, saturation: 1.15 }, vfx: [{ type: 'chromatic', shift: 3 }] },
      doux: { lut: 'pastel-doux', vfx: [{ type: 'glow', strength: 0.25 }] },
      luxe: { lut: 'luxe-or', vfx: [{ type: 'grain', strength: 5 }, { type: 'vignette', angle: 0.45 }] },
      retro: { lut: 'vintage-delave', vfx: [{ type: 'grain', strength: 16 }, { type: 'flicker', amount: 0.03 }] },
      nuit: { lut: 'nuit-froide', vfx: [{ type: 'glow', strength: 0.3 }, { type: 'grain', strength: 6 }] },
      minimal: { grade: { contrast: 1.05 }, vfx: [] },
    });
    saveJson(path.join(dir, 'text-styles.json'), {
      cinematique: { family: 'Bebas Neue', size: 140, color: 'white', anim: 'fade', letterSpacing: 8, shadow: true },
      energique: { family: 'Anton', size: 150, color: '#FFE14D', anim: 'slide-up', stroke: { color: 'black', width: 6 } },
      doux: { family: 'Instrument Serif', size: 120, color: '#FFF6EC', anim: 'fade' },
      luxe: { family: 'Bodoni Moda', size: 110, color: '#E8D3A2', anim: 'fade', letterSpacing: 12 },
      retro: { family: 'Monoton', size: 100, color: '#FF7AB6', anim: 'slide-left' },
      minimal: { family: 'Inter', size: 90, color: 'white', anim: 'fade' },
      editorial: { family: 'Fraunces', size: 120, color: '#F6EFE3', anim: 'slide-up' },
      tech: { family: 'JetBrains Mono', size: 72, color: '#9CF6C4', anim: 'fade', box: { color: 'black', opacity: 0.5 } },
    });
    saveJson(path.join(dir, 'export-presets.json'), (await import('../export-engine/presets.js')).PRESETS);
    // Transitions : export de la bibliothèque dans le dossier dédié.
    saveJson(path.join(ensureDir(asset('transitions')), 'library.json'), TRANSITIONS);
    log('  Presets : looks, styles de texte, export, transitions');
    return { files: 4, license: 'CC0-1.0' };
  },

  samples: async (log) => {
    const dir = ensureDir(asset('samples'));
    const v = (name, src, d) => ffmpeg(['-f', 'lavfi', '-i', src, '-f', 'lavfi', '-i', `sine=frequency=${220 + name.length * 40}:sample_rate=${SR}:duration=${d}`,
      '-shortest', '-vf', 'format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '26', '-c:a', 'aac', '-b:a', '96k', path.join(dir, `${name}.mp4`)]);
    await v('clip-mire', 'testsrc2=s=1280x720:r=30:d=4', 4);
    await v('clip-fractale', 'mandelbrot=s=720x1280:r=30:end_scale=0.5,trim=duration=4', 4);
    await v('clip-degrade', 'gradients=s=1080x1920:r=30:d=4:speed=0.03:n=3', 4);
    await ffmpeg(['-f', 'lavfi', '-i', 'gradients=s=1600x1200:d=1:c0=0x2f5d50:c1=0xf2c6a0:c2=0xc56a4a:n=3:type=radial', '-vf', 'drawbox=x=500:y=350:w=600:h=500:color=white@0.35:t=fill', '-frames:v', '1', '-q:v', '3', path.join(dir, 'photo-demo.jpg')]);
    log('  Échantillons : 3 clips + 1 photo');
    return { files: 4, license: 'CC0-1.0' };
  },

  templates: async (log) => {
    const dir = ensureDir(asset('templates'));
    saveJson(path.join(dir, 'reel-3-plans.json'), {
      version: 1, name: 'Reel 3 plans', preset: 'reel', look: 'cinematique',
      clips: [
        { src: 'asset:samples/clip-mire.mp4', in: 0, out: 3, fit: 'blur' },
        { src: 'asset:samples/clip-fractale.mp4', in: 0, out: 3, transition: { type: 'whip-gauche', sfx: true } },
        { src: 'asset:samples/photo-demo.jpg', duration: 3, kenBurns: { from: 1, to: 1.12 }, transition: { type: 'fondu', sfx: false } },
      ],
      texts: [{ text: 'TITAN', start: 0.3, end: 2.7, style: 'cinematique', y: 0.45 }],
      audio: [{ src: 'asset:music/nappe-demo-16s.wav', volume: 0.6, fadeOut: 1.5, duck: true }],
      master: { loudness: -14 },
    });
    log('  Modèles : reel-3-plans.json');
    return { files: 1, license: 'CC0-1.0' };
  },
};

export async function generateAll({ log = () => {}, only = [] } = {}) {
  const registry = loadJson(path.join(ASSETS, 'REGISTRY.json'), {});
  const names = only.length ? only : Object.keys(JOBS);
  for (const name of names) {
    if (!JOBS[name]) throw new Error(`Génération inconnue : ${name}. Choix : ${Object.keys(JOBS).join(', ')}`);
    const t0 = Date.now();
    log(`→ ${name}`);
    const r = await JOBS[name](log);
    registry[`titan:${name}`] = { group: name, license: r.license, source: 'Généré par TITAN sur l\'appareil', author: 'TITAN', note: r.note, status: 'installe', files: r.files, verified: 'généré', date: new Date().toISOString().slice(0, 10) };
    log(`  (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    saveJson(path.join(ASSETS, 'REGISTRY.json'), registry);
  }
  writeRegistryMarkdown(registry);
}

export const GENERATORS = Object.keys(JOBS);
