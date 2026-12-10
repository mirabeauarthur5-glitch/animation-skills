// Commandes TITAN (hors « assets », gérées dans cli.js).
import fs from 'node:fs';
import path from 'node:path';
import { CACHE, OUTPUT, ensureDir } from './core/paths.js';

const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

function progressBar(log) {
  let last = -1;
  return (r) => {
    const p = Math.floor(r * 20);
    if (p !== last) { last = p; process.stdout.write(`\r  [${'█'.repeat(p)}${'░'.repeat(20 - p)}] ${Math.round(r * 100)} %`); }
    if (r >= 1) process.stdout.write('\n');
    void log;
  };
}

export async function run(cmd, sub, rest, flags, log) {
  switch (cmd) {
    case 'doctor':
    case 'audit': {
      const td = await import('./agents/technical-director.js');
      const a = td.audit();
      if (flags.json) log(JSON.stringify(a, (k, v) => (v instanceof Set ? [...v] : v), 2)); else log(td.formatAudit(a));
      return a.issues.length ? 2 : 0;
    }

    case 'check': {
      const file = path.resolve(sub);
      const td = await import('./agents/technical-director.js');
      const r = await td.checkProject(readJson(file), { baseDir: path.dirname(file) });
      log(`Technical Director — ${r.ok ? '✔ projet valide' : '✘ projet à corriger'}`);
      for (const e of r.errors) log(`  ✘ ${e}`);
      for (const w of r.warnings) log(`  ! ${w}`);
      for (const a of r.advice) log(`  → ${a}`);
      log(`  Durée ${r.estimate.durationSeconds} s · rendu estimé ~${r.estimate.renderSeconds} s (aperçu ~${r.estimate.draftRenderSeconds} s) sur profil ${r.estimate.profile}`);
      return r.ok ? 0 : 2;
    }

    case 'render': {
      const file = path.resolve(sub);
      const project = readJson(file);
      const td = await import('./agents/technical-director.js');
      const chk = await td.checkProject(project, { baseDir: path.dirname(file) });
      if (!chk.ok) { for (const e of chk.errors) log(`✘ ${e}`); return 2; }
      for (const w of chk.warnings) log(`! ${w}`);
      log(`Rendu ${flags.draft ? 'aperçu' : 'final'} · ${chk.estimate.durationSeconds} s de film · estimation ~${flags.draft ? chk.estimate.draftRenderSeconds : chk.estimate.renderSeconds} s`);
      const { renderProject } = await import('./modules/export-engine/index.js');
      const r = await renderProject(project, { output: flags.output, baseDir: path.dirname(file), preset: flags.preset, draft: Boolean(flags.draft), useProxies: Boolean(flags.proxies), preferHardware: Boolean(flags.hw), onProgress: progressBar(log) });
      log(`✔ ${r.output}\n  ${r.width}×${r.height} · ${r.fps} i/s · ${r.duration.toFixed(2)} s · ${r.encoder} · ${(r.qc.info.bytes / 1048576).toFixed(1)} Mo · rendu en ${r.seconds.toFixed(1)} s`);
      for (const w of r.warnings) log(`  ! ${w}`);
      log(r.qc.ok ? '  Contrôle qualité : OK' : `  Contrôle qualité : ${r.qc.issues.join(' ; ')}`);
      return r.qc.ok ? 0 : 2;
    }

    case 'direct': {
      const cd = await import('./agents/creative-director.js');
      const media = String(flags.media || '').split(',').map((s) => s.trim()).filter(Boolean);
      const { project, rationale } = await cd.direct({ brief: flags.brief || sub || '', media, platform: flags.platform, title: flags.title, subtitle: flags.subtitle, music: flags.music, duration: flags.duration ? Number(flags.duration) : undefined });
      const out = path.resolve(flags.output || path.join(ensureDir(OUTPUT), `${project.name.replace(/[^\w-]+/g, '_')}.json`));
      fs.writeFileSync(out, JSON.stringify(project, null, 2));
      log('Creative Director :');
      for (const r of rationale) log(`  • ${r}`);
      log(`Projet écrit : ${out}\nSuite : titan check ${out} && titan render ${out} --draft`);
      return 0;
    }

    case 'motion': {
      const hf = await import('./modules/motion/hyperframes.js');
      if (sub === 'status') { log(JSON.stringify(hf.status(), null, 2)); return 0; }
      if (sub === 'list') {
        const items = hf.catalog({ query: rest[0], tag: flags.tag, type: flags.type });
        for (const i of items) log(`${i.kind === 'block' ? 'B' : i.kind === 'component' ? 'C' : 'E'} ${i.name.padEnd(34)} ${String(i.duration ?? '').padStart(5)} s ${i.width || ''}×${i.height || ''}${i.brandUi ? '  [maquette de marque]' : ''}  ${i.title || ''}`);
        log(`${items.length} élément(s).`);
        return 0;
      }
      if (sub === 'title') {
        const { titleProject } = await import('./modules/motion/titles.js');
        const [w, h] = (flags.size || '1080x1920').split('x').map(Number);
        const dir = path.join(CACHE, 'motion', `titre-${Date.now()}`);
        titleProject(dir, { text: rest.join(' ') || flags.text || 'TITAN', subtitle: flags.subtitle || '', style: flags.style || 'cinematique', width: w, height: h, duration: Number(flags.duration || 4) });
        const out = path.resolve(flags.output || path.join(ensureDir(OUTPUT), `titre-${flags.style || 'cinematique'}.mp4`));
        await hf.render(dir, { output: out, quality: flags.draft ? 'draft' : 'looks' });
        log(`✔ ${out}`);
        return 0;
      }
      if (sub === 'use' || sub === 'render') {
        const name = rest[0];
        const dir = sub === 'render' ? path.resolve(name) : path.join(CACHE, 'motion', `${name}-${Date.now()}`);
        if (sub === 'use') hf.installBlock(name, dir);
        const out = path.resolve(flags.output || path.join(ensureDir(OUTPUT), `${path.basename(name)}.mp4`));
        await hf.render(dir, { output: out, quality: flags.draft ? 'draft' : 'looks', variables: flags.variables ? JSON.parse(flags.variables) : undefined });
        log(`✔ ${out}${sub === 'use' ? `\n  Projet modifiable : ${dir}` : ''}`);
        return 0;
      }
      break;
    }

    case '3d': {
      const s3 = await import('./modules/3d/index.js');
      if (sub === 'list' || !sub) { for (const i of s3.list()) log(`${i.name.padEnd(34)} ${i.tags.slice(0, 5).join(', ')}`); return 0; }
      if (sub === 'hdri') { for (const h of s3.hdris()) log(`${h.name}  ${h.file}`); return 0; }
      if (sub === 'render') {
        const out = path.resolve(flags.output || path.join(ensureDir(OUTPUT), `${rest[0]}.mp4`));
        await s3.renderScene(rest[0], path.join(CACHE, 'motion', `${rest[0]}-${Date.now()}`), out, { quality: flags.draft ? 'draft' : 'looks' });
        log(`✔ ${out}`);
        return 0;
      }
      break;
    }

    case 'proxy': {
      const { makeProxy } = await import('./modules/export-engine/index.js');
      for (const f of [sub, ...rest].filter(Boolean)) log(`${f} → ${await makeProxy(path.resolve(f))}`);
      return 0;
    }

    case 'photo': {
      const { editPhoto } = await import('./modules/photo/index.js');
      const ops = flags.ops ? JSON.parse(flags.ops) : [];
      const r = await editPhoto(sub, ops, flags.output || sub.replace(/(\.\w+)$/, '-titan$1'));
      log(`✔ ${r.output} (${r.width}×${r.height})`);
      return 0;
    }

    case 'sfx': {
      const audio = await import('./modules/audio/index.js');
      if (!sub) { log(audio.SFX_TYPES.join(' ')); return 0; }
      log(`✔ ${await audio.sfx(sub, flags.output)}`);
      return 0;
    }

    case 'loudnorm': {
      const audio = await import('./modules/audio/index.js');
      log(`✔ ${await audio.loudnorm(sub, flags.output || sub.replace(/(\.\w+)$/, '-norm$1'), { target: Number(flags.target || -14) })}`);
      return 0;
    }

    case 'transitions': {
      const { list } = await import('./modules/transitions/index.js');
      for (const t of list()) log(`${t.available ? '✔' : '✘'} ${t.id.padEnd(16)} ${t.label.padEnd(28)} ${String(t.duration).padStart(4)} s  ${t.sfx ? `son: ${t.sfx}` : ''}`);
      return 0;
    }

    case 'looks': {
      const { LOOKS } = await import('./modules/color/index.js');
      for (const [id, l] of Object.entries(LOOKS)) log(`${id.padEnd(16)} ${l.label}`);
      return 0;
    }

    default:
      return undefined;
  }
  return 1;
}
