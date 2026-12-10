// TITAN Transitions Library : transitions nommées en français, adossées au
// filtre xfade de FFmpeg, avec un effet sonore conseillé.
import { capabilities } from '../../core/ffmpeg.js';

/** @type {Record<string, { label: string, xfade: string, duration: number, sfx?: string, moods: string[] }>} */
export const LIBRARY = {
  cut:            { label: 'Coupe franche', xfade: 'cut', duration: 0, moods: ['energique', 'minimal'] },
  fondu:          { label: 'Fondu enchaîné', xfade: 'fade', duration: 0.6, moods: ['doux', 'cinematique', 'luxe'] },
  'fondu-noir':   { label: 'Fondu au noir', xfade: 'fadeblack', duration: 0.8, moods: ['cinematique', 'luxe'] },
  'fondu-blanc':  { label: 'Fondu au blanc (flash)', xfade: 'fadewhite', duration: 0.4, sfx: 'impact', moods: ['energique'] },
  dissolution:   { label: 'Dissolution granuleuse', xfade: 'dissolve', duration: 0.7, moods: ['doux', 'retro'] },
  'glisse-gauche': { label: 'Glissé vers la gauche', xfade: 'slideleft', duration: 0.35, sfx: 'whoosh', moods: ['energique'] },
  'glisse-droite': { label: 'Glissé vers la droite', xfade: 'slideright', duration: 0.35, sfx: 'whoosh', moods: ['energique'] },
  'glisse-haut':  { label: 'Glissé vers le haut', xfade: 'slideup', duration: 0.35, sfx: 'whoosh', moods: ['energique'] },
  'whip-gauche':  { label: 'Whip pan doux (gauche)', xfade: 'smoothleft', duration: 0.3, sfx: 'whoosh', moods: ['energique', 'cinematique'] },
  'whip-droite':  { label: 'Whip pan doux (droite)', xfade: 'smoothright', duration: 0.3, sfx: 'whoosh', moods: ['energique', 'cinematique'] },
  'balayage':     { label: 'Balayage latéral', xfade: 'wipeleft', duration: 0.5, moods: ['minimal'] },
  'cercle':       { label: 'Ouverture en cercle', xfade: 'circleopen', duration: 0.6, moods: ['retro', 'doux'] },
  'iris':         { label: 'Fermeture iris', xfade: 'circleclose', duration: 0.6, moods: ['retro'] },
  'rideau':       { label: 'Rideau vertical', xfade: 'vertopen', duration: 0.5, moods: ['luxe'] },
  'pixel':        { label: 'Pixellisation', xfade: 'pixelize', duration: 0.5, sfx: 'glitch', moods: ['energique', 'retro'] },
  'radial':       { label: 'Balayage radial', xfade: 'radial', duration: 0.6, moods: ['energique'] },
  'zoom':         { label: 'Zoom avant', xfade: 'zoomin', duration: 0.5, sfx: 'whoosh', moods: ['energique', 'cinematique'] },
  'flou':         { label: 'Flou horizontal', xfade: 'hblur', duration: 0.5, moods: ['doux', 'cinematique'] },
  'gris':         { label: 'Passage en gris', xfade: 'fadegrays', duration: 0.8, moods: ['cinematique'] },
  'tranches':     { label: 'Tranches', xfade: 'hlslice', duration: 0.5, moods: ['energique'] },
  'vent':         { label: 'Coup de vent', xfade: 'hlwind', duration: 0.5, sfx: 'whoosh', moods: ['energique'] },
  'compression':  { label: 'Compression', xfade: 'squeezeh', duration: 0.4, moods: ['energique'] },
  'diagonale':    { label: 'Diagonale', xfade: 'diagtl', duration: 0.5, moods: ['minimal'] },
  'couverture':   { label: 'Recouvrement', xfade: 'coverleft', duration: 0.4, moods: ['minimal', 'energique'] },
  'revelation':   { label: 'Révélation', xfade: 'revealleft', duration: 0.4, moods: ['minimal', 'luxe'] },
};

export function list() {
  const supported = new Set(capabilities().xfade || []);
  return Object.entries(LIBRARY).map(([id, t]) => ({
    id, ...t, available: t.xfade === 'cut' || supported.has(t.xfade),
  }));
}

/**
 * Résout une transition (nom TITAN ou nom xfade brut).
 * Si la build FFmpeg ne la connaît pas, repli sur un fondu, signalé dans `fallbackFrom`.
 */
export function resolve(spec) {
  if (!spec) return { id: 'cut', xfade: 'cut', duration: 0 };
  const s = typeof spec === 'string' ? { type: spec } : spec;
  const supported = new Set(capabilities().xfade || []);
  const t = LIBRARY[s.type];
  let xfade = t ? t.xfade : s.type;
  let fallbackFrom;
  if (xfade !== 'cut' && !supported.has(xfade)) {
    fallbackFrom = xfade;
    xfade = 'fade';
  }
  const duration = xfade === 'cut' ? 0 : Number(s.duration ?? t?.duration ?? 0.5);
  const sfx = s.sfx === false ? undefined : (typeof s.sfx === 'string' ? s.sfx : (s.sfx === true || s.sfx === undefined ? t?.sfx : undefined));
  return { id: s.type, xfade, duration, sfx: s.sfx === undefined ? undefined : sfx, suggestedSfx: t?.sfx, fallbackFrom };
}
