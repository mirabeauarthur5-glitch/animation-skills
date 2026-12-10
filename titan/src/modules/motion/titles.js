// Générateur de titres animés TITAN (HyperFrames + GSAP), styles d'agence.
import fs from 'node:fs';
import path from 'node:path';
import { asset, ensureDir } from '../../core/paths.js';
import { findFont } from '../assets/library.js';
import { scaffold } from './hyperframes.js';

/** Styles : police, couleurs, et chorégraphie GSAP (chaîne de code exécutée dans la page). */
export const TITLE_STYLES = {
  cinematique: {
    adv: 0.42, maxTracking: 0.16,
    family: 'Bebas Neue', bg: '#07090c', fg: '#f4efe6', accent: '#c9a45c', size: 0.13, tracking: '0.08em',
    sub: 'Inter',
    anim: `tl.from(chars,{opacity:0,filter:'blur(14px)',y:40,duration:1.1,stagger:0.05,ease:'power3.out'},0.2)
      .fromTo('#title',{letterSpacing:'0.02em'},{letterSpacing:'0.16em',duration:D-0.4,ease:'none'},0)
      .from('#line',{scaleX:0,duration:0.9,ease:'expo.out'},0.9)
      .from('#sub',{opacity:0,y:20,duration:0.8,ease:'power2.out'},1.2)
      .to('#stage',{opacity:0,duration:0.5},D-0.5)`,
  },
  energique: {
    adv: 0.5, maxTracking: 0,
    family: 'Anton', bg: '#ff3b30', fg: '#fff', accent: '#111', size: 0.17, tracking: '0em', sub: 'Inter',
    anim: `tl.from(chars,{scale:3,opacity:0,rotation:()=>gsap.utils.random(-25,25),duration:0.45,stagger:0.04,ease:'back.out(2.2)'},0.1)
      .to('#stage',{x:'+=14',yoyo:true,repeat:5,duration:0.04,ease:'none'},0.5)
      .to('body',{backgroundColor:'#111',duration:0.01},1.2).to('#title',{color:'#ffe14d',duration:0.01},1.2)
      .from('#sub',{yPercent:120,opacity:0,duration:0.4,ease:'power4.out'},1.3)
      .to(chars,{yPercent:-120,opacity:0,stagger:0.02,duration:0.3,ease:'power2.in'},D-0.6)`,
  },
  luxe: {
    adv: 0.66, maxTracking: 0.18,
    family: 'Bodoni Moda', bg: '#0e0c0a', fg: '#e8d3a2', accent: '#e8d3a2', size: 0.1, tracking: '0.18em', sub: 'Cormorant Garamond',
    anim: `tl.from(chars,{opacity:0,y:18,duration:1.6,stagger:0.07,ease:'sine.out'},0.3)
      .from('#line',{scaleX:0,duration:1.6,ease:'power2.inOut'},0.6)
      .from('#sub',{opacity:0,letterSpacing:'0.6em',duration:1.6,ease:'power2.out'},1.1)
      .to('#stage',{opacity:0,duration:0.8},D-0.8)`,
  },
  doux: {
    adv: 0.48, maxTracking: 0,
    family: 'Instrument Serif', bg: '#f6efe3', fg: '#2f5d50', accent: '#c56a4a', size: 0.12, tracking: '0em', sub: 'DM Sans',
    anim: `tl.from(words,{opacity:0,filter:'blur(10px)',y:24,duration:1.2,stagger:0.18,ease:'power2.out'},0.2)
      .from('#sub',{opacity:0,duration:1},1.1)
      .to('#stage',{opacity:0,filter:'blur(8px)',duration:0.7},D-0.7)`,
  },
  minimal: {
    adv: 0.6, maxTracking: 0,
    family: 'Inter', bg: '#ffffff', fg: '#111111', accent: '#111111', size: 0.1, tracking: '-0.03em', sub: 'Inter',
    anim: `tl.from(chars,{yPercent:110,duration:0.8,stagger:0.025,ease:'expo.out'},0.2)
      .from('#line',{scaleX:0,transformOrigin:'left',duration:0.8,ease:'expo.out'},0.7)
      .from('#sub',{yPercent:100,opacity:0,duration:0.6,ease:'expo.out'},0.9)
      .to(chars,{yPercent:-110,duration:0.5,stagger:0.015,ease:'expo.in'},D-0.7)`,
  },
  retro: {
    adv: 0.95, maxTracking: 0.04,
    family: 'Monoton', bg: '#140a24', fg: '#ff7ab6', accent: '#62f2ff', size: 0.11, tracking: '0.04em', sub: 'Space Mono',
    anim: `tl.from(chars,{opacity:0,duration:0.05,stagger:{each:0.06,from:'random'},ease:'none'},0.2)
      .to('#title',{textShadow:'0 0 18px #ff7ab6, 0 0 42px #ff3d8b',duration:0.2,repeat:3,yoyo:true},0.9)
      .from('#sub',{opacity:0,duration:0.05,repeat:4,yoyo:true},1.4)
      .to('#stage',{opacity:0,duration:0.05,repeat:3,yoyo:true},D-0.4)`,
  },
  editorial: {
    adv: 0.6, maxTracking: 0,
    family: 'Fraunces', bg: '#1d1a16', fg: '#f6efe3', accent: '#c56a4a', size: 0.12, tracking: '-0.02em', sub: 'Inter Tight',
    anim: `tl.from(words,{yPercent:100,opacity:0,rotationX:-70,transformOrigin:'50% 100%',duration:1,stagger:0.12,ease:'power4.out'},0.2)
      .from('#line',{scaleX:0,duration:1,ease:'power3.inOut'},0.8)
      .from('#sub',{opacity:0,x:-30,duration:0.8,ease:'power3.out'},1)
      .to('#stage',{yPercent:-8,opacity:0,duration:0.7,ease:'power2.in'},D-0.7)`,
  },
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/**
 * Crée un projet HyperFrames contenant un titre animé.
 * @returns {string} dossier du projet
 */
export function titleProject(dir, { text, subtitle = '', style = 'cinematique', width = 1080, height = 1920, duration = 4, family, colors = {} }) {
  const st = TITLE_STYLES[style];
  if (!st) throw new Error(`Style de titre inconnu : ${style}. Choix : ${Object.keys(TITLE_STYLES).join(', ')}`);
  scaffold(dir, { width, height });
  const fontsDir = ensureDir(path.join(dir, 'fonts'));
  const libDir = ensureDir(path.join(dir, 'lib'));
  const gsapFile = asset('presets', 'lib', 'gsap', 'gsap.min.js');
  if (!fs.existsSync(gsapFile)) throw new Error('GSAP absent : lance « titan assets fetch motion ».');
  fs.copyFileSync(gsapFile, path.join(libDir, 'gsap.min.js'));
  const faces = [];
  for (const [role, fam] of [['titre', family || st.family], ['sous', st.sub]]) {
    const file = findFont(fam);
    if (!file) continue;
    // Nom sans crochets ni virgules (« Inter[opsz,wght].ttf ») : le compilateur HyperFrames
    // cherche le nom encodé tel quel et n'embarquerait pas la police.
    const safe = path.basename(file).replace(/[^\w.-]+/g, '-');
    fs.copyFileSync(file, path.join(fontsDir, safe));
    faces.push(`@font-face{font-family:'T-${role}';src:url('fonts/${safe}');font-weight:100 900;font-display:block}`);
  }
  const fg = colors.fg || st.fg; const bg = colors.bg || st.bg; const accent = colors.accent || st.accent;
  // Taille : la plus grande qui tient dans 84 % de la largeur (chasse moyenne de la police
  // + espacement maximal atteint pendant l'animation), plafonnée par la hauteur.
  const n = Math.max(1, [...text].length);
  const fit = (0.84 * width) / (n * (st.adv + st.maxTracking));
  const size = Math.round(Math.min(fit, height * 0.22, Math.min(width, height) * 0.3));
  const charSpans = [...text].map((c) => (c === ' ' ? '<span class="sp">&nbsp;</span>' : `<span class="ch">${esc(c)}</span>`)).join('');
  const words = text.split(/\s+/).map((w) => `<span class="w">${[...w].map((c) => `<span class="ch">${esc(c)}</span>`).join('')}</span>`).join('<span class="sp"> </span>');
  const usesWords = /\bwords\b/.test(st.anim);
  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=${width}, height=${height}">
<script src="lib/gsap.min.js"></script>
<style>
${faces.join('\n')}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${width}px;height:${height}px;overflow:hidden;background:${bg}}
#root{width:100%;height:100%;display:flex;align-items:center;justify-content:center;perspective:1200px}
#stage{display:flex;flex-direction:column;align-items:center;gap:${Math.round(size * 0.22)}px;text-align:center;padding:0 6%}
#title{font-family:'T-titre',sans-serif;font-size:${size}px;line-height:0.95;color:${fg};letter-spacing:${st.tracking};white-space:nowrap}
#title .ch,#title .w{display:inline-block;will-change:transform,opacity}
#title .sp{display:inline-block;width:0.28em}
#line{width:${Math.round(size * 2.2)}px;height:${Math.max(2, Math.round(size * 0.02))}px;background:${accent};transform-origin:center}
#sub{font-family:'T-sous',sans-serif;font-size:${Math.round(size * 0.18)}px;letter-spacing:0.32em;text-transform:uppercase;color:${fg};opacity:0.85}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${duration}" data-width="${width}" data-height="${height}">
  <div id="stage" class="clip" data-start="0" data-duration="${duration}" data-track-index="0">
    <h1 id="title">${usesWords ? words : charSpans}</h1>
    <div id="line"></div>
    <p id="sub">${esc(subtitle)}</p>
  </div>
</div>
<script>
const D=${duration};
const chars=gsap.utils.toArray('#title .ch');
const words=gsap.utils.toArray('#title .w');
const tl=gsap.timeline({paused:true});
${st.anim};
${subtitle ? '' : "gsap.set(['#sub'],{display:'none'});"}
window.__timelines["main"]=tl;
tl.seek(0);
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  return dir;
}
