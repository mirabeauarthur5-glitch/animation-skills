// Détection de l'appareil et profil de travail adapté (téléphone ou machine).
import os from 'node:os';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

export function isTermux() {
  return process.platform === 'android'
    || (process.env.PREFIX || '').includes('com.termux')
    || fs.existsSync('/data/data/com.termux/files/usr');
}

function readThermal() {
  // Souvent refusé par Android hors root : on le dit plutôt que d'inventer.
  const temps = [];
  try {
    for (const z of fs.readdirSync('/sys/class/thermal')) {
      if (!z.startsWith('thermal_zone')) continue;
      try {
        const v = Number(fs.readFileSync(`/sys/class/thermal/${z}/temp`, 'utf8'));
        if (Number.isFinite(v) && v > 0) temps.push(v > 1000 ? v / 1000 : v);
      } catch { /* zone illisible */ }
    }
  } catch { /* pas de /sys/class/thermal */ }
  return temps.length ? Math.max(...temps) : null;
}

function readBattery() {
  // Disponible seulement avec le paquet termux-api + l'app Termux:API.
  try {
    const r = spawnSync('termux-battery-status', [], { encoding: 'utf8', timeout: 4000 });
    if (r.status === 0) return JSON.parse(r.stdout);
  } catch { /* absent */ }
  return null;
}

/** Profil de travail : threads, qualité d'aperçu, simultanéité. */
export function detect({ probeSensors = false } = {}) {
  const totalGB = os.totalmem() / 1024 ** 3;
  const freeGB = os.freemem() / 1024 ** 3;
  const cpus = os.cpus().length || 1;
  const phone = isTermux();
  const info = {
    platform: process.platform,
    arch: process.arch,
    termux: phone,
    cpus,
    totalGB: Math.round(totalGB * 10) / 10,
    freeGB: Math.round(freeGB * 10) / 10,
    node: process.version,
    temperatureC: probeSensors ? readThermal() : undefined,
    battery: probeSensors ? readBattery() : undefined,
  };
  // Sur téléphone : moitié des cœurs au plus (big.LITTLE, chauffe), 1 rendu à la fois.
  const profile = phone || totalGB < 6
    ? { name: 'telephone', threads: Math.max(1, Math.min(4, Math.floor(cpus / 2))), x264Preset: 'veryfast', proxyHeight: 540, maxConcurrent: 1, filterThreads: 2 }
    : { name: 'station', threads: Math.max(2, cpus - 1), x264Preset: 'medium', proxyHeight: 720, maxConcurrent: 2, filterThreads: Math.max(2, Math.floor(cpus / 2)) };
  if (freeGB < 1.5) {
    profile.threads = Math.min(profile.threads, 2);
    profile.lowMemory = true;
  }
  return { ...info, profile };
}
