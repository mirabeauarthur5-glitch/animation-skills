// Rendu image par image : node render.js [--stills t1,t2,...]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const pageName = process.argv.includes('--page') ? process.argv[process.argv.indexOf('--page') + 1] : 'index.html';
  const tag = pageName.replace('.html','');
  const stills = process.argv.includes('--stills') ? process.argv[process.argv.indexOf('--stills') + 1].split(',').map(Number) : null;
  const outDir = path.join(__dirname, stills ? 'out/stills-' + tag : 'out/frames-' + tag);
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, pageName) + '?render');
  await page.evaluate(() => document.fonts.ready);
  const stage = await page.$('#stage');
  const times = stills || Array.from({ length: 30 * 30 }, (_, i) => i / 30);
  for (let i = 0; i < times.length; i++) {
    await page.evaluate(t => window.renderFrame(t), times[i]);
    const name = stills ? `t${times[i].toFixed(2)}.jpg` : `f${String(i).padStart(4, '0')}.jpg`;
    await stage.screenshot({ path: path.join(outDir, name), type: 'jpeg', quality: 94 });
    if (!stills && i % 100 === 0) console.log('frame', i);
  }
  if (!stills) fs.writeFileSync(path.join(__dirname, 'out/cuts-' + tag + '.json'), JSON.stringify(await page.evaluate(() => window.CUTS)));
  await browser.close();
})();
