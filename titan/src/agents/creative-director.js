// AGENT 2/2 — TITAN Creative Director.
// Transforme un brief en français + des médias en projet de montage complet :
// ambiance, rythme, transitions, look couleur, typographie, musique, sons.
// Règles déterministes et explicables (chaque choix est justifié dans `rationale`).
import fs from 'node:fs';
import path from 'node:path';
import { probe } from '../core/ffmpeg.js';
import { asset } from '../core/paths.js';
import { LIBRARY as TRANSITIONS } from '../modules/transitions/index.js';
import { PRESETS } from '../modules/export-engine/presets.js';

export const ROLE = 'Creative Director';

const MOODS = {
  energique: { words: ['énergique', 'energique', 'dynamique', 'sport', 'hype', 'rapide', 'punchy', 'fête', 'fete', 'promo', 'soldes', 'concert', 'danse', 'tiktok'], shot: 1.3, music: 'nappe-demo-16s.wav', sfx: true, text: 'energique', fit: 'cover', kenBurns: 1.08 },
  cinematique: { words: ['cinéma', 'cinema', 'cinématique', 'cinematique', 'film', 'épique', 'epique', 'dramatique', 'trailer', 'bande-annonce', 'voyage', 'aventure'], shot: 2.8, music: 'nappe-demo-16s.wav', sfx: true, text: 'cinematique', fit: 'blur', kenBurns: 1.1 },
  luxe: { words: ['luxe', 'élégant', 'elegant', 'premium', 'mode', 'parfum', 'bijou', 'immobilier', 'haut de gamme', 'chic'], shot: 3.2, music: 'nappe-demo-16s.wav', sfx: false, text: 'luxe', fit: 'blur', kenBurns: 1.06 },
  doux: { words: ['doux', 'romantique', 'amour', 'mariage', 'calme', 'tendre', 'souvenir', 'famille', 'bébé', 'bebe', 'anniversaire', 'nature'], shot: 3, music: 'nappe-demo-16s.wav', sfx: false, text: 'doux', fit: 'blur', kenBurns: 1.08 },
  retro: { words: ['rétro', 'retro', 'vintage', 'années 80', 'annees 80', '90', 'vhs', 'nostalgie', 'film argentique'], shot: 2, music: 'nappe-demo-16s.wav', sfx: true, text: 'retro', fit: 'cover', kenBurns: 1.05 },
  nuit: { words: ['nuit', 'néon', 'neon', 'ville', 'urbain', 'club', 'soirée', 'soiree'], shot: 1.8, music: 'nappe-demo-16s.wav', sfx: true, text: 'tech', fit: 'cover', kenBurns: 1.06 },
  minimal: { words: ['minimal', 'simple', 'épuré', 'epure', 'corporate', 'entreprise', 'produit', 'tutoriel', 'présentation', 'presentation'], shot: 2.4, music: 'nappe-demo-16s.wav', sfx: false, text: 'minimal', fit: 'contain', kenBurns: 1.04 },
};

const PLATFORM_WORDS = { reel: ['reel', 'tiktok', 'short', 'story', 'vertical'], youtube: ['youtube', 'paysage', '16:9', 'horizontal'], carre: ['carré', 'carre', 'square'], portrait: ['4:5', 'feed'] };

export function detectMood(brief = '') {
  const b = brief.toLowerCase();
  let best = 'cinematique'; let score = 0;
  for (const [m, def] of Object.entries(MOODS)) {
    const s = def.words.filter((w) => b.includes(w)).length;
    if (s > score) { best = m; score = s; }
  }
  return { mood: best, confident: score > 0 };
}

function detectPlatform(brief = '') {
  const b = brief.toLowerCase();
  for (const [p, words] of Object.entries(PLATFORM_WORDS)) if (words.some((w) => b.includes(w))) return p;
  return null;
}

function extractTitle(brief = '') {
  const m = brief.match(/[«"“]\s*([^»"”]+?)\s*[»"”]/);
  return m ? m[1] : null;
}

/** Transitions de l'ambiance, en rotation pour varier sans se répéter. */
function transitionsFor(mood) {
  return Object.entries(TRANSITIONS).filter(([id, t]) => id !== 'cut' && t.moods.includes(mood)).map(([id]) => id);
}

/**
 * @param {{ brief: string, media: string[], platform?: string, title?: string, subtitle?: string, music?: string, duration?: number }} input
 */
export async function direct(input) {
  const rationale = [];
  const { mood, confident } = detectMood(input.brief);
  const def = MOODS[mood];
  rationale.push(confident ? `Ambiance « ${mood} » déduite du brief.` : 'Aucun mot-clé d\'ambiance reconnu : ambiance « cinématique » par défaut.');
  const platform = input.platform || detectPlatform(input.brief) || 'reel';
  const preset = PRESETS[platform] ? platform : 'reel';
  rationale.push(`Format ${PRESETS[preset].label}.`);
  if (!input.media?.length) throw new Error('Le Creative Director a besoin d\'au moins un média.');

  // Rythme : durée de plan selon l'ambiance, ajustée si une durée totale est demandée.
  let shot = def.shot;
  if (input.duration) shot = Math.max(0.8, Math.min(6, input.duration / input.media.length));
  rationale.push(`Plans de ${shot.toFixed(1)} s (${mood === 'energique' ? 'montage nerveux' : mood === 'luxe' ? 'plans longs, respiration' : 'rythme posé'}).`);

  const trans = transitionsFor(mood);
  const clips = [];
  for (const [k, m] of input.media.entries()) {
    const file = path.resolve(m);
    const info = await probe(file);
    const clip = { src: file, fit: def.fit };
    if (info.isImage) {
      clip.duration = shot;
      clip.kenBurns = { from: 1, to: def.kenBurns };
    } else {
      const usable = info.duration;
      const len = Math.min(shot, usable);
      // On prend le cœur du plan (les débuts et fins de prise sont souvent faibles).
      const start = Math.max(0, (usable - len) / 2);
      clip.in = Number(start.toFixed(2)); clip.out = Number((start + len).toFixed(2));
      clip.audio = false;
    }
    if (k > 0) {
      const id = trans[(k - 1) % trans.length] || 'fondu';
      clip.transition = { type: id, sfx: def.sfx ? undefined : false };
      if (def.sfx && TRANSITIONS[id].sfx) clip.transition.sfx = true;
    }
    clips.push(clip);
  }
  rationale.push(`Transitions : ${[...new Set(clips.slice(1).map((c) => c.transition.type))].join(', ') || 'aucune (un seul plan)'}${def.sfx ? ', avec sons synchronisés' : ''}.`);

  const title = input.title || extractTitle(input.brief);
  const texts = [];
  if (title) {
    texts.push({ text: title, start: 0.3, end: Math.min(clips.length * shot, 3.2), style: def.text, y: 0.45 });
    rationale.push(`Titre « ${title} » en style ${def.text}.`);
  }
  if (input.subtitle) texts.push({ text: input.subtitle, start: 0.9, end: Math.min(clips.length * shot, 3.2), style: 'minimal', size: 48, y: 0.56 });

  const music = input.music ? path.resolve(input.music) : asset('music', def.music);
  const audio = fs.existsSync(music) ? [{ src: music, volume: 0.7, fadeIn: 0.3, fadeOut: 1.2, duck: true }] : [];
  rationale.push(input.music ? 'Musique fournie, avec fondus.' : (audio.length ? 'Musique de démo TITAN (à remplacer par la tienne).' : 'Pas de musique disponible.'));
  rationale.push(`Look couleur « ${mood} » (LUT + effets, presets/looks.json).`);

  return {
    project: {
      version: 1,
      name: title || `titan-${mood}`,
      preset,
      look: mood,
      clips,
      texts,
      audio,
      master: { loudness: PRESETS[preset].loudness || -14 },
      meta: { director: ROLE, brief: input.brief, mood },
    },
    rationale,
  };
}
