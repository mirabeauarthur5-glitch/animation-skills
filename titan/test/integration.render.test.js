// Tests d'intégration : vrais rendus FFmpeg (et HyperFrames si Chrome est présent),
// vérifiés par ffprobe. Les médias de test sont générés à la volée.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ffmpeg, probe } from '../src/core/ffmpeg.js';
import { renderProject, makeProxy } from '../src/modules/export-engine/index.js';
import { editPhoto } from '../src/modules/photo/index.js';
import { importPersonal } from '../src/modules/assets/library.js';
import { hashFile } from '../src/modules/assets/fetch.js';
import { checkProject } from '../src/agents/technical-director.js';
import { direct } from '../src/agents/creative-director.js';
import { loudnorm } from '../src/modules/audio/index.js';
import { status as hfStatus, installBlock, render as hfRender } from '../src/modules/motion/hyperframes.js';
import { titleProject } from '../src/modules/motion/titles.js';
import { findFont } from '../src/modules/assets/library.js';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'titan-int-'));
const a = path.join(tmp, 'a.mp4'); const b = path.join(tmp, 'b.mp4'); const img = path.join(tmp, 'p.png');

test('préparation des médias de test', async () => {
  await ffmpeg(['-f', 'lavfi', '-i', 'testsrc2=s=640x360:r=30:d=3', '-f', 'lavfi', '-i', 'sine=f=440:d=3', '-shortest', '-c:v', 'libx264', '-preset', 'ultrafast', '-c:a', 'aac', a]);
  await ffmpeg(['-f', 'lavfi', '-i', 'mandelbrot=s=360x640:r=30,trim=duration=3', '-c:v', 'libx264', '-preset', 'ultrafast', b]);
  await ffmpeg(['-f', 'lavfi', '-i', 'gradients=s=800x600:d=1', '-frames:v', '1', img]);
  assert.ok(fs.existsSync(a) && fs.existsSync(b) && fs.existsSync(img));
});

const fontOk = Boolean(findFont('Inter'));

test('Video Editor + Export : transitions, effets, texte, audio, durée exacte', async () => {
  const project = {
    format: { width: 540, height: 960, fps: 30 },
    clips: [
      { src: a, in: 0.5, out: 2.5, fit: 'blur', effects: [{ type: 'lut', look: 'teal-orange' }, { type: 'grain', strength: 8 }] },
      { src: b, in: 0, out: 2, transition: { type: 'fondu', duration: 0.5 }, effects: [{ type: 'blur', kind: 'tiltShift' }] },
      { src: img, duration: 1.5, kenBurns: { from: 1, to: 1.1 }, transition: { type: 'whip-gauche', sfx: true } },
      { color: '#2f5d50', duration: 1, transition: 'cut' },
    ],
    effects: [{ type: 'vignette' }],
    texts: fontOk ? [{ text: 'Test 100% TITAN', start: 0.2, end: 2, family: 'Inter', size: 60 }] : [],
    master: { loudness: -16 },
  };
  const out = path.join(tmp, 'montage.mp4');
  const r = await renderProject(project, { output: out });
  // 2 + 2 - 0.5 + 1.5 - 0.3 + 1 = 5.7 s
  assert.ok(Math.abs(r.duration - 5.7) < 0.01, `durée calculée ${r.duration}`);
  assert.ok(r.qc.ok, r.qc.issues.join(';'));
  const info = await probe(out);
  assert.equal(info.width, 540);
  assert.equal(info.height, 960);
  assert.ok(info.hasAudio);
});

test('Export aperçu (--draft) : résolution réduite', async () => {
  const r = await renderProject({ format: { width: 1080, height: 1920, fps: 30 }, clips: [{ src: a, out: 1 }] }, { output: path.join(tmp, 'draft.mp4'), draft: true });
  assert.equal(r.height, 540);
  assert.ok(r.qc.ok);
});

test('Proxy : créé une fois puis réutilisé', async () => {
  const p1 = await makeProxy(a); const p2 = await makeProxy(a);
  assert.equal(p1, p2);
  assert.ok((await probe(p1)).height <= 720);
});

test('Photo Editor : recadrage 4:5, LUT, original intact', async () => {
  const before = await hashFile(img);
  const r = await editPhoto(img, [{ type: 'crop', ratio: '4:5' }, { type: 'lut', look: 'film-chaud' }, { type: 'vignette' }], path.join(tmp, 'p-out.jpg'));
  assert.equal(r.width, 480); assert.equal(r.height, 600);
  assert.equal(await hashFile(img), before);
  await assert.rejects(() => editPhoto(img, [], img), /jamais écrasé/);
});

test('Asset Manager : import par copie, original intact, doublon détecté', async () => {
  const before = await hashFile(img);
  const st = fs.statSync(img);
  const r1 = await importPersonal([img]);
  const r2 = await importPersonal([img]);
  assert.equal(r1[0].sha256, r2[0].sha256);
  assert.equal(await hashFile(img), before);
  assert.equal(fs.statSync(img).mtimeMs, st.mtimeMs);
  // Nettoyage : on retire la copie de test de la bibliothèque personnelle.
  const { asset } = await import('../src/core/paths.js');
  const idx = asset('personal', 'index.json');
  const index = JSON.parse(fs.readFileSync(idx, 'utf8'));
  fs.rmSync(asset(index[r1[0].sha256].path), { force: true });
  delete index[r1[0].sha256];
  fs.writeFileSync(idx, JSON.stringify(index, null, 2) + '\n');
});

test('Audio : loudnorm deux passes proche de la cible', async () => {
  const out = path.join(tmp, 'norm.wav');
  await loudnorm(a, out, { target: -16 });
  const { stderr } = await ffmpeg(['-i', out, '-af', 'ebur128', '-f', 'null', '-'], { loglevel: 'info' });
  const i = Number((stderr.match(/I:\s+(-?[\d.]+) LUFS/g) || []).pop().match(/-?[\d.]+/)[0]);
  assert.ok(Math.abs(i + 16) < 1.5, `loudness ${i}`);
});

test('Technical Director : erreurs détectées', async () => {
  const r = await checkProject({ clips: [{ src: '/nexiste/pas.mp4' }], texts: [{ text: 'x', family: 'PoliceInconnue' }] });
  assert.equal(r.ok, false);
  assert.equal(r.errors.length, 2);
});

test('Creative Director : projet valide pour le Technical Director', async () => {
  const { project, rationale } = await direct({ brief: 'Souvenir de mariage, titre « Nous deux »', media: [a, img, b] });
  assert.equal(project.look, 'doux');
  assert.equal(project.texts[0].text, 'Nous deux');
  assert.ok(rationale.length >= 5);
  const chk = await checkProject(project);
  assert.ok(chk.ok, chk.errors.join(';'));
});

const hf = hfStatus();
test('Motion (HyperFrames) : titre TITAN et bloc du registre rendus', { skip: !hf.ready || !hf.registry ? 'HyperFrames ou Chrome absent' : false, timeout: 300_000 }, async () => {
  const dir = titleProject(path.join(tmp, 'titre'), { text: 'TITAN', style: 'minimal', width: 540, height: 960, duration: 2 });
  const out = await hfRender(dir, { output: path.join(tmp, 'titre.mp4'), quality: 'draft' });
  const info = await probe(out);
  assert.equal(info.width, 540);
  assert.ok(Math.abs(info.duration - 2) < 0.1);
  const proj = path.join(tmp, 'bloc');
  installBlock('titlecard-calm', proj);
  const html = fs.readFileSync(path.join(proj, 'index.html'), 'utf8');
  assert.ok(!/cdn\.jsdelivr\.net\/npm\/gsap/.test(html), 'GSAP doit être local');
  const out2 = await hfRender(proj, { output: path.join(tmp, 'bloc.mp4'), quality: 'draft' });
  assert.ok((await probe(out2)).duration > 1);
});
