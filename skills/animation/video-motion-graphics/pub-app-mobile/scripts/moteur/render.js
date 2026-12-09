#!/usr/bin/env node
/* Rendu d'une vidéo du kit.
   node moteur/render.js videos/<nom>/index.html <dossier-images> [--apercu 0.5,3,10] [--fps 30] [--echantillons 4] [--obturateur 0.6]
   - charge la page, y injecte les émojis Lottie listés dans <meta name="lotties">,
   - appelle render(t) pour chaque sous-image (flou de mouvement : sous-images moyennées ensuite par ffmpeg),
   - écrit cues.json (moments des effets sonores) à côté des images. */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const page = path.resolve(args[0]);
const out = path.resolve(args[1]);
const FPS = +opt('fps', 30), SAMPLES = +opt('echantillons', 4), SHUTTER = +opt('obturateur', 0.6);
const apercu = opt('apercu', null);
const ROOT = path.resolve(__dirname, '..');

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const html = fs.readFileSync(page, 'utf8');
  const m = html.match(/<meta name="lotties" content="([^"]*)"/);
  const lotties = {};
  for (const n of (m ? m[1].split(',') : []).map(s => s.trim()).filter(Boolean)) {
    lotties[n] = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/emoji-animes/lottie', n + '.json'), 'utf8'));
  }
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.log('ERREUR page :', e.message));
  pg.on('console', msg => console.log('page :', msg.text()));
  await pg.addInitScript(data => { window.LOTTIES = data; }, lotties);
  await pg.goto('file://' + page);
  await pg.waitForFunction(() => window.READY, null, { timeout: 60000 });
  const dur = await pg.evaluate(() => window.DUR);
  const audio = await pg.evaluate(() => window.AUDIO || {});
  if (audio.voix) audio.voix = audio.voix.map(([t, f]) => [t, path.resolve(path.dirname(page), f)]);
  fs.writeFileSync(path.join(out, 'cues.json'), JSON.stringify({ duree: dur, cues: await pg.evaluate(() => window.CUES || []), ...audio }));

  if (apercu) {
    for (const t of apercu.split(',').map(Number)) {
      await pg.evaluate(t => window.render(t), t);
      await pg.screenshot({ path: path.join(out, `apercu_${t.toFixed(2).padStart(6, '0')}.jpg`), type: 'jpeg', quality: 80 });
    }
  } else {
    const frames = Math.round(dur * FPS);
    let n = 0;
    for (let f = 0; f < frames; f++) {
      for (let s = 0; s < SAMPLES; s++) {
        const t = Math.max(0, (f + (SAMPLES > 1 ? (s / (SAMPLES - 1) - 0.5) * SHUTTER : 0)) / FPS);
        await pg.evaluate(t => window.render(t), t);
        await pg.screenshot({ path: path.join(out, String(n++).padStart(6, '0') + '.jpg'), type: 'jpeg', quality: 93 });
      }
      if (f % 90 === 0) console.log(`image ${f} / ${frames}`);
    }
    console.log('fini :', n, 'sous-images');
  }
  await b.close();
})();
