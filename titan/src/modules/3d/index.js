// TITAN 3D Studio (étape 1) : scènes 3D WebGL/three.js du registre HyperFrames,
// rendues en vidéo ; three.js et HDRI Poly Haven disponibles en local.
// Pas encore d'éditeur de scène maison : voir docs/RAPPORT.md (« reste à faire »).
import fs from 'node:fs';
import { asset } from '../../core/paths.js';
import { catalog, installBlock, render } from '../motion/hyperframes.js';

export function list() {
  return catalog().filter((i) => i.tags.some((t) => ['3d', 'webgl', 'webgpu', 'shader', 'webgpu-shader', 'camera'].includes(t)));
}

export function hdris() {
  const dir = asset('textures', 'hdri');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).map((d) => ({ name: d, file: fs.readdirSync(`${dir}/${d}`).find((f) => f.endsWith('.hdr')) }));
}

export async function renderScene(name, projectDir, output, opts = {}) {
  installBlock(name, projectDir);
  return render(projectDir, { output, quality: opts.quality || 'looks' });
}
