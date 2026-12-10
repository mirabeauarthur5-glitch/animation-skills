// TITAN Blur Studio : chaque effet renvoie un fragment de filtergraph
// `(entrée, sortie, ctx) => string`, combinable avec les autres modules.
import { hasFilter } from '../../core/ffmpeg.js';

const s = (ctx, v) => Math.max(0.1, v * (ctx.scale || 1));

export const BLURS = {
  /** Flou gaussien. */
  gaussian: ({ sigma = 8 } = {}) => (i, o, ctx) => `[${i}]gblur=sigma=${s(ctx, sigma).toFixed(2)}[${o}]`,
  /** Flou boîte (rapide sur téléphone). */
  box: ({ radius = 6 } = {}) => (i, o, ctx) => `[${i}]boxblur=luma_radius=${Math.max(1, Math.round(s(ctx, radius)))}:luma_power=2[${o}]`,
  /** Flou directionnel (bougé, vitesse). */
  directional: ({ angle = 0, radius = 12 } = {}) => (i, o, ctx) => (hasFilter('dblur')
    ? `[${i}]dblur=angle=${angle}:radius=${s(ctx, radius).toFixed(1)}[${o}]`
    : `[${i}]gblur=sigma=${s(ctx, radius / 2).toFixed(2)}:sigmaV=0.1[${o}]`),
  /** Tilt-shift (effet maquette) : net au centre, flou en haut et en bas. */
  tiltShift: ({ center = 0.5, band = 0.15, softness = 0.2, sigma = 10 } = {}) => (i, o, ctx) => {
    const [a, b, bb] = [ctx.label(), ctx.label(), ctx.label()];
    const m = `clip((abs(Y/H-${center})-${band})/${softness},0,1)`;
    return `[${i}]split[${a}][${b}];[${b}]gblur=sigma=${s(ctx, sigma).toFixed(2)}[${bb}];[${a}][${bb}]blend=all_expr='A+(B-A)*${m}'[${o}]`;
  },
  /** Focus radial : net au centre, flou sur les bords. */
  radialFocus: ({ radius = 0.35, softness = 0.3, sigma = 10 } = {}) => (i, o, ctx) => {
    const [a, b, bb] = [ctx.label(), ctx.label(), ctx.label()];
    const m = `clip((hypot(X/W-0.5,Y/H-0.5)-${radius})/${softness},0,1)`;
    return `[${i}]split[${a}][${b}];[${b}]gblur=sigma=${s(ctx, sigma).toFixed(2)}[${bb}];[${a}][${bb}]blend=all_expr='A+(B-A)*${m}'[${o}]`;
  },
  /** Mosaïque / pixellisation (anonymisation simple). */
  pixelate: ({ block = 24 } = {}) => (i, o, ctx) => {
    const b = Math.max(2, Math.round(s(ctx, block)));
    return `[${i}]scale=iw/${b}:ih/${b}:flags=neighbor,scale=${ctx.W}:${ctx.H}:flags=neighbor[${o}]`;
  },
};

/** Remplissage flou : image entière au centre, fond = même image agrandie et floutée (format vertical). */
export function blurFill(i, o, ctx, { sigma = 30 } = {}) {
  const [a, b, bg, fg] = [ctx.label(), ctx.label(), ctx.label(), ctx.label()];
  return `[${i}]split[${a}][${b}];`
    + `[${a}]scale=${ctx.W}:${ctx.H}:force_original_aspect_ratio=increase,crop=${ctx.W}:${ctx.H},gblur=sigma=${s(ctx, sigma).toFixed(1)},eq=brightness=-0.06[${bg}];`
    + `[${b}]scale=${ctx.W}:${ctx.H}:force_original_aspect_ratio=decrease[${fg}];`
    + `[${bg}][${fg}]overlay=(W-w)/2:(H-h)/2[${o}]`;
}

export const list = () => Object.keys(BLURS).concat('blurFill (mode fit: "blur")');
