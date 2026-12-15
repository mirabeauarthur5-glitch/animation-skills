// Rendu image par image : node render.js [--stills t1,t2,...] [--fps 60] [--from i --to j]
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
  const fps = process.argv.includes('--fps') ? Number(process.argv[process.argv.indexOf('--fps') + 1]) : 30;
  const from = process.argv.includes('--from') ? Number(process.argv[process.argv.indexOf('--from') + 1]) : 0;
  const to = process.argv.includes('--to') ? Number(process.argv[process.argv.indexOf('--to') + 1]) : Math.round(30 * fps);
  await page.evaluate(() => { window.renderFrame(5); window.renderFrame(17); });
  await page.waitForTimeout(800);
  const stage = await page.$('#stage');
  const idx = stills ? stills.map((_, i) => i) : Array.from({ length: to - from }, (_, i) => from + i);
  const times = stills || idx.map(i => i / fps);
  for (let i = 0; i < times.length; i++) {
    await page.evaluate(t => window.renderFrame(t), times[i]);
    const name = stills ? `t${times[i].toFixed(2)}.jpg` : `f${String(idx[i]).padStart(4, '0')}.jpg`;
    await stage.screenshot({ path: path.join(outDir, name), type: 'jpeg', quality: 94 });
    if (!stills && i % 100 === 0) console.log('frame', i);
  }

  await browser.close();
})();
