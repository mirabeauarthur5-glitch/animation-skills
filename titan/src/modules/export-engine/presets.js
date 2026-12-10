// Formats de sortie. `crf` plus bas = meilleure qualité, fichier plus lourd.
export const PRESETS = {
  reel:     { label: 'Reels / TikTok / Shorts (9:16)', width: 1080, height: 1920, fps: 30, crf: 20, audioBitrate: '192k', loudness: -14 },
  youtube:  { label: 'YouTube (16:9)', width: 1920, height: 1080, fps: 30, crf: 19, audioBitrate: '192k', loudness: -14 },
  carre:    { label: 'Carré Instagram (1:1)', width: 1080, height: 1080, fps: 30, crf: 20, audioBitrate: '192k', loudness: -14 },
  portrait: { label: 'Portrait Instagram (4:5)', width: 1080, height: 1350, fps: 30, crf: 20, audioBitrate: '192k', loudness: -14 },
  cinema:   { label: 'Cinéma 2.39 (1920×804)', width: 1920, height: 804, fps: 24, crf: 18, audioBitrate: '256k', loudness: -16 },
  master:   { label: 'Master haute qualité (taille du projet)', crf: 15, x264Preset: 'slow', audioBitrate: '320k' },
  apercu:   { label: 'Aperçu rapide (540 px, très léger)', scaleHeight: 540, crf: 30, x264Preset: 'ultrafast', audioBitrate: '96k' },
};

export function getPreset(name) {
  const p = PRESETS[name];
  if (!p) throw new Error(`Preset d'export inconnu : ${name}. Choix : ${Object.keys(PRESETS).join(', ')}`);
  return p;
}
