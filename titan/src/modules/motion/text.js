// Textes animés en FFmpeg (drawtext) : repli léger quand HyperFrames/Chrome
// n'est pas disponible, et incrustations rapides dans le montage.
import fs from 'node:fs';
import path from 'node:path';
import { asset } from '../../core/paths.js';
import { findFont } from '../assets/library.js';

let styles;
function textStyles() {
  if (!styles) {
    try { styles = JSON.parse(fs.readFileSync(asset('presets', 'text-styles.json'), 'utf8')); } catch { styles = {}; }
  }
  return styles;
}

const posExpr = (v, axis) => {
  if (v === undefined || v === 'center') return axis === 'x' ? '(w-text_w)/2' : '(h-text_h)/2';
  if (typeof v === 'number') return axis === 'x' ? `w*${v}-text_w/2` : `h*${v}-text_h/2`;
  return String(v);
};

/**
 * @param {{ text: string, start: number, end: number, style?: string, family?: string, size?: number, color?: string, x?: any, y?: any, anim?: string, box?: {color:string,opacity:number}, stroke?: {color:string,width:number}, shadow?: boolean }} t
 * @param {{ label: () => string, addText: (s: string) => string, addFile: (p: string) => string, scale: number, W: number, H: number }} ctx
 * @returns {(i: string, o: string) => string}
 */
export function drawText(t, ctx) {
  const st = { ...(textStyles()[t.style] || {}), ...t };
  const fontFile = findFont(st.font || st.family || 'Inter');
  if (!fontFile) throw new Error(`Police introuvable pour « ${st.family || st.font} » (titan assets fetch fonts)`);
  const size = Math.round((st.size || 96) * ctx.scale);
  const start = Number(st.start ?? 0); const end = Number(st.end ?? start + 3);
  const fadeD = Math.min(0.4, (end - start) / 3);
  const textfile = ctx.addText(st.text);
  const font = ctx.addFile(fontFile);
  const x = posExpr(st.x, 'x');
  let y = posExpr(st.y ?? 0.5, 'y');
  // Opacité : apparition/disparition douces.
  let alpha = `if(lt(t,${start}),0,if(lt(t,${start + fadeD}),(t-${start})/${fadeD},if(lt(t,${end - fadeD}),1,if(lt(t,${end}),(${end}-t)/${fadeD},0))))`;
  let xExpr = x;
  const p = `min(1,max(0,(t-${start})/0.5))`;
  const ease = `(1-pow(1-${p},3))`;
  if (st.anim === 'slide-up') y = `${y}+${Math.round(80 * ctx.scale)}*(1-${ease})`;
  if (st.anim === 'slide-left') xExpr = `${x}+${Math.round(160 * ctx.scale)}*(1-${ease})`;
  if (st.anim === 'blink') alpha = `${alpha}*gt(sin(t*20),-0.2)`;
  const opts = [
    `fontfile=${font}`, `textfile=${textfile}`, 'expansion=none', `fontsize=${size}`, `fontcolor=${st.color || 'white'}`,
    `x='${xExpr}'`, `y='${y}'`, `alpha='${alpha}'`, `enable='between(t,${start},${end})'`,
  ];
  if (st.letterSpacing && /^\d/.test(String(st.letterSpacing))) { /* drawtext n'a pas d'interlettrage : ignoré */ }
  if (st.box) opts.push('box=1', `boxcolor=${st.box.color || 'black'}@${st.box.opacity ?? 0.5}`, `boxborderw=${Math.round(24 * ctx.scale)}`);
  if (st.stroke) opts.push(`borderw=${Math.max(1, Math.round((st.stroke.width || 4) * ctx.scale))}`, `bordercolor=${st.stroke.color || 'black'}`);
  if (st.shadow) opts.push(`shadowx=${Math.round(3 * ctx.scale)}`, `shadowy=${Math.round(3 * ctx.scale)}`, 'shadowcolor=black@0.55');
  return (i, o) => `[${i}]drawtext=${opts.join(':')}[${o}]`;
}

export const fontFor = (family) => findFont(family);
export const basename = (p) => path.basename(p);
