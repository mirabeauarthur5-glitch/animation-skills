// Tests unitaires rapides (aucun rendu vidéo).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { writeCube, readCube, LOOKS } from '../src/modules/color/index.js';
import { resolve as resolveTransition, list as listTransitions } from '../src/modules/transitions/index.js';
import { detectMood } from '../src/agents/creative-director.js';
import { manifest } from '../src/modules/assets/manifest.js';
import { parseArgs } from '../src/cli.js';
import { detect } from '../src/core/hardware.js';
import { rng } from '../src/modules/vfx/raster.js';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'titan-unit-'));

test('LUT .cube : taille, ordre, identité exacte', () => {
  const f = writeCube(path.join(tmp, 'id.cube'), (r, g, b) => [r, g, b], { size: 5 });
  const { size, data } = readCube(f);
  assert.equal(size, 5);
  assert.equal(data.length, 125);
  assert.deepEqual(data[1], [0.25, 0, 0]); // le rouge varie en premier
  assert.deepEqual(data[124], [1, 1, 1]);
});

test('LUT des looks : valeurs dans [0,1]', () => {
  for (const [id, look] of Object.entries(LOOKS)) {
    const { data } = readCube(writeCube(path.join(tmp, `${id}.cube`), look.fn, { size: 9 }));
    for (const px of data) for (const v of px) assert.ok(v >= 0 && v <= 1, `${id} hors bornes`);
  }
});

test('Transitions : nom TITAN, repli et coupe', () => {
  assert.equal(resolveTransition('fondu').xfade, 'fade');
  assert.equal(resolveTransition(undefined).xfade, 'cut');
  assert.equal(resolveTransition({ type: 'cut' }).duration, 0);
  const t = resolveTransition({ type: 'transition-inexistante' });
  assert.equal(t.xfade, 'fade');
  assert.equal(t.fallbackFrom, 'transition-inexistante');
  assert.ok(listTransitions().filter((x) => x.available).length >= 20);
});

test('Creative Director : détection d\'ambiance', () => {
  assert.equal(detectMood('Une vidéo de mariage romantique').mood, 'doux');
  assert.equal(detectMood('promo énergique pour TikTok').mood, 'energique');
  assert.equal(detectMood('parfum de luxe').mood, 'luxe');
  assert.equal(detectMood('bla').confident, false);
});

test('Manifeste : licences et sources officielles uniquement', () => {
  const allowed = /^(OFL-1\.1|Apache-2\.0|MIT|ISC|CC0-1\.0|CC-BY-4\.0|GSAP Standard No-Charge License)/;
  const hosts = new Set();
  for (const e of manifest()) {
    assert.match(e.license, allowed, `${e.id} : licence ${e.license}`);
    const u = e.url || e.repo || e.api;
    if (u) hosts.add(new URL(u).host);
  }
  for (const h of hosts) assert.ok(['raw.githubusercontent.com', 'registry.npmjs.org', 'github.com', 'googlefonts.github.io'].includes(h), `hôte inattendu ${h}`);
});

test('CLI : analyse des arguments', () => {
  const { pos, flags } = parseArgs(['render', 'p.json', '--draft', '-o', 'x.mp4', '--preset=youtube']);
  assert.deepEqual(pos, ['render', 'p.json']);
  assert.equal(flags.draft, true);
  assert.equal(flags.output, 'x.mp4');
  assert.equal(flags.preset, 'youtube');
});

test('Profil matériel cohérent', () => {
  const h = detect();
  assert.ok(h.profile.threads >= 1);
  assert.ok(['telephone', 'station'].includes(h.profile.name));
});

test('Générateur pseudo-aléatoire reproductible', () => {
  const a = rng(42); const b = rng(42);
  for (let i = 0; i < 5; i++) assert.equal(a(), b());
});
