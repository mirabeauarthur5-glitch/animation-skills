/* Kit d'interface animé : outils de timing et composants.
   Tout est piloté par le temps t (en secondes) : render(t) doit donner la même image pour le même t. */
(function () {
  const K = {};
  K.W = 1080; K.H = 1920;

  /* ---------- courbes ---------- */
  K.clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  K.lerp = (a, b, p) => a + (b - a) * p;
  K.seg = (t, a, b) => K.clamp((t - a) / (b - a));
  K.eOut = p => 1 - Math.pow(1 - p, 3);
  K.eIn = p => p * p * p;
  K.eInOut = p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  K.eOutExpo = p => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p));
  K.eInExpo = p => (p <= 0 ? 0 : Math.pow(2, 10 * p - 10));
  /* ressort amorti : 0 → 1 avec dépassement (w = raideur, z = amortissement) */
  K.spring = (t, w = 15, z = 0.55) => {
    if (t <= 0) return 0;
    const wd = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
  };
  /* flou de vitesse : f(t) = position ; renvoie un flou en px proportionnel à la vitesse */
  K.speedBlur = (f, t, k = 0.0035, max = 34) => Math.min(max, Math.abs(f(t + 0.004) - f(t - 0.004)) / 0.008 * k);
  K.addBlur = (e, px) => { if (px < 0.3) return; const cur = e.style.filter && e.style.filter !== 'none' ? e.style.filter : ''; e.style.filter = `${cur} blur(${px.toFixed(1)}px)`.trim(); };
  /* bruit pseudo-aléatoire stable */
  K.rand = seed => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

  /* ---------- éléments ---------- */
  K.ASSETS = '../../assets';
  K.logo = name => `${K.ASSETS}/logos/couleur/${name}.svg`;
  K.el = (html, parent) => {
    const d = document.createElement('div');
    d.innerHTML = html.trim();
    const e = d.firstChild;
    e.classList.add('k');
    (parent || document.getElementById('stage')).appendChild(e);
    return e;
  };
  /* place un élément par son centre : x, y, échelle, rotations (deg), opacité, flou (px), profondeur z */
  K.place = (e, o) => {
    const cs = e.offsetWidth === undefined ? getComputedStyle(e) : null;
    const w = cs ? parseFloat(cs.width) : e.offsetWidth, h = cs ? parseFloat(cs.height) : e.offsetHeight;
    const { x = 540, y = 960, z = 0, s = 1, sx = 1, sy = 1, r = 0, rx = 0, ry = 0, o: op = 1, blur = 0 } = o;
    e.style.transform = `translate3d(${x - w / 2}px,${y - h / 2}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${r}deg) scale(${s * sx},${s * sy})`;
    e.style.opacity = K.clamp(op);
    e.style.filter = blur > 0.25 ? `blur(${blur}px)` : 'none';
    e.style.visibility = op <= 0.001 ? 'hidden' : 'visible';
  };
  K.show = (e, on) => { e.style.display = on ? '' : 'none'; return on; };

  /* ---------- titres mot par mot (*mot* = accent serif bleu) ---------- */
  K.kinetic = (text, size) => {
    let acc = false;
    const html = text.split(' ').map(w => {
      if (w === '|') return '<br>';
      if (w.startsWith('*')) acc = true;
      const a = acc;
      if (w.endsWith('*')) acc = false;
      return `<span class="w${a ? ' acc' : ''}">${w.replace(/\*/g, '')}</span>`;
    }).join('');
    const e = K.el(`<div class="kin">${html}</div>`);
    if (size) e.style.fontSize = size + 'px';
    e._words = [...e.querySelectorAll('.w')];
    return e;
  };
  /* entrée (ressort + flou + bascule 3D), puis sortie vers le haut */
  /* réduit la taille d'un titre trop large pour l'écran */
  K.fitAll = (max = 980) => document.querySelectorAll('.kin').forEach(e => {
    let fs = parseFloat(getComputedStyle(e).fontSize);
    const lines = [...e.querySelectorAll('.w')];
    const wide = () => { const r = lines.map(w => w.getBoundingClientRect()); const L = Math.min(...r.map(x => x.left)), R = Math.max(...r.map(x => x.right)); return R - L; };
    while (wide() > max && fs > 40) { fs -= 2; e.style.fontSize = fs + 'px'; }
  });
  K.kineticAt = (e, t, tIn, tOut = 1e9, y = 960, stagger = 0.075) => {
    K.place(e, { y, o: 1 });
    e._words.forEach((w, i) => {
      const p = K.spring(t - tIn - i * stagger, 13, 0.7);
      const q = K.eIn(K.seg(t, tOut + i * 0.04, tOut + 0.3 + i * 0.04));
      w.style.transform = `translateY(${(1 - p) * 90 - q * 70}px) rotateX(${(1 - K.clamp(p)) * 70}deg)`;
      w.style.opacity = K.clamp(p * 1.6) * (1 - q);
      const b = (1 - K.clamp(p)) * 20 + q * 16;
      w.style.filter = b > 0.3 ? `blur(${b}px)` : 'none';
    });
  };

  /* ---------- texte tapé au clavier ---------- */
  K.typed = (full, t, t0, cps = 16) => full.slice(0, Math.max(0, Math.floor((t - t0) * cps)));
  K.typeTimes = (full, t0, cps = 16) => [...full].map((c, i) => t0 + (i + 1) / cps - 0.001);
  K.caretOn = (t, typingUntil) => t < typingUntil || Math.floor(t * 2.2) % 2 === 0;

  /* ---------- émojis animés (Lottie) ---------- */
  K.lottie = (name, size, parent) => {
    const e = K.el(`<div style="width:${size}px;height:${size}px"></div>`, parent);
    const data = window.LOTTIES && window.LOTTIES[name];
    if (!data) { console.log('émoji manquant : ' + name); return e; }
    e._anim = lottie.loadAnimation({ container: e, renderer: 'svg', loop: false, autoplay: false, animationData: JSON.parse(JSON.stringify(data)) });
    e._len = data.op - data.ip; e._fr = data.fr;
    return e;
  };
  K.lottieAt = (e, t, t0, loop = true) => {
    if (!e._anim) return;
    let f = Math.max(0, (t - t0) * e._fr);
    f = loop ? f % e._len : Math.min(f, e._len - 1);
    e._anim.goToAndStop(f, true);
  };

  /* ---------- composants ---------- */
  const GLASS = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>';
  K.search = (w, logo) => {
    const e = K.el(`<div class="search" style="width:${w}px">${logo ? `<img class="logo" src="${K.logo(logo)}">` : ''}<div class="txt"></div><div class="go">${GLASS}</div></div>`);
    e._txt = e.querySelector('.txt');
    return e;
  };
  K.searchText = (e, text, placeholder, caret) => {
    e._txt.innerHTML = text ? `${text}${caret ? '<span class="caret"></span>' : ''}` : `${caret ? '<span class="caret"></span>' : ''}<span class="ph">${placeholder}</span>`;
  };
  K.app = (logo, bg, full) => K.el(`<div class="app${full ? ' full' : ''}" style="${bg ? 'background:' + bg : ''}"><img src="${logo}"></div>`);
  K.notif = (logo, app, body, when = 'maintenant') =>
    K.el(`<div class="notif"><div class="ni"><img src="${K.logo(logo)}"></div><div class="nb"><b>${app}<i>${when}</i></b><p>${body}</p></div></div>`);
  K.phone = (w, h, screenHtml) => {
    const e = K.el(`<div class="phone" style="width:${w}px;height:${h}px"><div class="scr">${screenHtml || ''}<div class="island"></div></div></div>`);
    e._scr = e.querySelector('.scr');
    return e;
  };
  K.browser = (w, h, url) => {
    const e = K.el(`<div class="browser" style="width:${w}px;height:${h}px"><div class="bar"><span class="dot" style="background:#FF5F57"></span><span class="dot" style="background:#FEBC2E"></span><span class="dot" style="background:#28C840"></span><div class="url"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#8A8A92" stroke-width="2.4" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span class="u"></span></div></div><div class="page" style="position:relative;height:${h - 112}px"></div></div>`);
    e._url = e.querySelector('.u'); e._page = e.querySelector('.page');
    return e;
  };
  K.toggle = () => { const e = K.el('<div class="toggle"><div class="knob"></div></div>'); e._knob = e.querySelector('.knob'); return e; };
  K.toggleAt = (e, p) => {
    e._knob.style.transform = `translateX(${p * 68}px) scaleX(${1 + Math.sin(Math.PI * K.clamp(p)) * 0.18})`;
    const c = (a, b) => Math.round(K.lerp(a, b, K.clamp(p)));
    e.style.background = `rgb(${c(227, 48)},${c(227, 192)},${c(234, 79)})`;
  };
  K.cursor = () => K.el('<svg class="cursor" viewBox="0 0 24 24"><path d="M5 3l14 8-6.2 1.6L10 19z" fill="#111114" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>');
  K.ripple = () => K.el('<div class="ripple"></div>');
  K.rippleAt = (e, t, t0, x, y) => {
    const p = K.seg(t, t0, t0 + 0.55);
    K.place(e, { x, y, s: K.lerp(0.2, 1.6, K.eOut(p)), o: p > 0 && p < 1 ? 1 - p : 0 });
  };
  K.bubble = (text, me) => K.el(`<div class="bubble ${me ? 'me' : 'them'}">${text}</div>`);
  K.typing = () => { const e = K.el('<div class="typing"><i></i><i></i><i></i></div>'); e._dots = [...e.querySelectorAll('i')]; return e; };
  K.typingAt = (e, t) => e._dots.forEach((d, i) => {
    const p = (Math.sin((t * 7) - i * 0.9) + 1) / 2;
    d.style.transform = `translateY(${-p * 10}px)`; d.style.opacity = 0.45 + p * 0.55;
  });

  /* ---------- confettis ---------- */
  K.confetti = (n, seed, colors) => {
    const R = K.rand(seed), parts = [];
    for (let i = 0; i < n; i++) {
      const w = 14 + R() * 18, round = R() < 0.3;
      const e = K.el(`<div style="width:${w}px;height:${round ? w : w * 0.45}px;border-radius:${round ? '50%' : '3px'};background:${colors[i % colors.length]}"></div>`);
      const a = -Math.PI / 2 + (R() - 0.5) * 1.5, v = 1500 + R() * 1500;
      parts.push({ e, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r0: R() * 360, vr: (R() - 0.5) * 900, flip: 4 + R() * 8, ph: R() * 6 });
    }
    return parts;
  };
  K.confettiAt = (parts, t, t0, x0, y0) => parts.forEach(p => {
    const d = t - t0;
    if (d < 0 || d > 3.2) { p.e.style.visibility = 'hidden'; return; }
    const drag = (1 - Math.exp(-2.2 * d)) / 2.2;
    const x = x0 + p.vx * drag + Math.sin(d * 3 + p.ph) * 30;
    const y = y0 + p.vy * drag + 900 * d * d * 0.5;
    K.place(p.e, { x, y, r: p.r0 + p.vr * d, sy: Math.cos(d * p.flip + p.ph), o: 1 - K.seg(d, 2.4, 3.2) });
  });

  window.K = K;
})();
