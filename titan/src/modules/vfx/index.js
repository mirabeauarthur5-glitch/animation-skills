// TITAN VFX Lab : grain, vignette, aberration chromatique, glow, letterbox,
// tremblement caméra, glitch, superposition de textures/light leaks en mode fusion.
const sc = (ctx, v) => v * (ctx.scale || 1);

export const VFX = {
  grain: ({ strength = 12 } = {}) => (i, o) => `[${i}]noise=alls=${Math.round(strength)}:allf=t+u[${o}]`,
  vignette: ({ angle = 0.6 } = {}) => (i, o) => `[${i}]vignette=angle=${angle}[${o}]`,
  chromatic: ({ shift = 4 } = {}) => (i, o, ctx) => {
    const p = Math.max(1, Math.round(sc(ctx, shift)));
    return `[${i}]rgbashift=rh=-${p}:bh=${p}[${o}]`;
  },
  glow: ({ strength = 0.35, sigma = 18 } = {}) => (i, o, ctx) => {
    const [a, b, g] = [ctx.label(), ctx.label(), ctx.label()];
    return `[${i}]split[${a}][${b}];[${b}]gblur=sigma=${sc(ctx, sigma).toFixed(1)}[${g}];[${a}][${g}]blend=all_mode=screen:all_opacity=${strength}[${o}]`;
  },
  letterbox: ({ ratio = 2.39 } = {}) => (i, o, ctx) => {
    // Bandes noires : seulement si l'image est plus « haute » que le ratio visé (paysage).
    if (ctx.H >= ctx.W || ctx.W / ctx.H >= ratio) return `[${i}]null[${o}]`;
    const h = Math.round(ctx.W / ratio);
    const bar = Math.max(0, Math.round((ctx.H - h) / 2));
    return `[${i}]drawbox=x=0:y=0:w=iw:h=${bar}:color=black:t=fill,drawbox=x=0:y=ih-${bar}:w=iw:h=${bar}:color=black:t=fill[${o}]`;
  },
  shake: ({ amount = 12, speed = 9 } = {}) => (i, o, ctx) => {
    const a = Math.max(2, Math.round(sc(ctx, amount)));
    return `[${i}]crop=iw-${2 * a}:ih-${2 * a}:x='${a}+${a}*sin(t*${speed})*cos(t*${speed * 0.73})':y='${a}+${a}*cos(t*${speed * 1.3})',scale=${ctx.W}:${ctx.H}[${o}]`;
  },
  glitch: ({ start = 0, duration = 0.3, shift = 18 } = {}) => (i, o, ctx) => {
    const p = Math.max(2, Math.round(sc(ctx, shift)));
    const en = `enable='between(t,${start},${start + duration})'`;
    return `[${i}]rgbashift=rh=${p}:gv=-${Math.round(p / 2)}:bh=-${p}:${en},noise=alls=40:allf=t:${en}[${o}]`;
  },
  sharpen: ({ amount = 0.8 } = {}) => (i, o) => `[${i}]unsharp=5:5:${amount}:5:5:0[${o}]`,
  flicker: ({ amount = 0.04 } = {}) => (i, o) => `[${i}]eq=brightness='${amount}*sin(t*37)*sin(t*11)':eval=frame[${o}]`,
  /**
   * Superposition d'une ressource (light leak, grain filmé, texture, particules) en mode fusion.
   * `src` est ajouté aux entrées par le compilateur ; ici on reçoit son label.
   */
  overlay: ({ mode = 'screen', opacity = 0.7 } = {}) => (i, o, ctx, extra) => {
    if (!extra?.inputLabel) throw new Error('overlay : ressource manquante');
    const [ov, base, mixed] = [ctx.label(), ctx.label(), ctx.label()];
    const dur = ctx.duration ? `,trim=duration=${ctx.duration.toFixed(3)}` : '';
    return `[${extra.inputLabel}]scale=${ctx.W}:${ctx.H}:force_original_aspect_ratio=increase,crop=${ctx.W}:${ctx.H},fps=${ctx.fps}${dur},setpts=PTS-STARTPTS,format=gbrp[${ov}];`
      + `[${i}]format=gbrp[${base}];[${base}][${ov}]blend=all_mode=${mode}:all_opacity=${opacity}:shortest=0:repeatlast=1,format=yuv420p[${mixed}];[${mixed}]null[${o}]`;
  },
};

export const list = () => Object.keys(VFX);
