// Commandes TITAN. Chaque commande est chargée à la demande (démarrage rapide sur téléphone).
function parseArgs(argv) {
  const pos = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=');
      if (v !== undefined) flags[k] = v;
      else if (argv[i + 1] && !argv[i + 1].startsWith('-')) flags[k] = argv[++i];
      else flags[k] = true;
    } else if (a === '-o') flags.output = argv[++i];
    else pos.push(a);
  }
  return { pos, flags };
}

const HELP = `TITAN — studio créatif (FFmpeg + HyperFrames)

  titan doctor                       Audit de l'appareil et des outils
  titan diagnostic                   Mesure rendus FFmpeg + HyperFrames, rapport ~/titan-diagnostic.txt
  titan assets fetch [groupe…]       Télécharge les ressources (fonts icons emojis textures hdri motion design)
  titan assets generate              Génère LUTs, sons, grain, light leaks, fonds… (CC0)
  titan assets list [type]           Inventaire de la bibliothèque
  titan assets import <fichiers…>    Importe tes ressources (copie, originaux intacts)
  titan assets registry              Régénère le registre des licences
  titan render <projet.json> [-o out.mp4] [--preset reel] [--draft]
  titan check <projet.json>          Technical Director : validation + estimation
  titan direct --brief "…" --media a.mp4,b.jpg [--platform reel] [-o projet.json]
  titan motion list [mot]            Blocs HyperFrames installés
  titan motion title "Texte" [--style cinematique] [-o titre.mp4]
  titan motion render <dossier>      Rend une composition HyperFrames
  titan proxy <fichiers…>            Crée des proxies légers
  titan photo <image> --ops '[…]' -o sortie.jpg
  titan sfx <type> -o son.wav        whoosh impact riser downlifter boom click pop glitch swoosh
  titan transitions | titan looks
`;

export async function main(argv) {
  const { pos, flags } = parseArgs(argv);
  const [cmd, sub, ...rest] = pos;
  const log = (s) => console.log(s);
  switch (cmd) {
    case undefined:
    case 'help':
    case '--help':
      log(HELP);
      return 0;
    case 'assets': {
      if (sub === 'fetch') {
        const { fetchAssets } = await import('./modules/assets/fetch.js');
        const res = await fetchAssets({ groups: rest, all: Boolean(flags.all), log });
        const ko = res.filter((r) => !r.ok);
        log(`\n${res.length - ko.length}/${res.length} ressources prêtes. Registre : assets/REGISTRY.md`);
        return ko.length ? 2 : 0;
      }
      if (sub === 'generate') {
        const { generateAll } = await import('./modules/assets/generate.js');
        await generateAll({ log, only: rest });
        return 0;
      }
      if (sub === 'registry') {
        const { writeRegistryMarkdown } = await import('./modules/assets/fetch.js');
        writeRegistryMarkdown();
        log('Registre régénéré : assets/REGISTRY.md');
        return 0;
      }
      if (sub === 'list') {
        const { inventory } = await import('./modules/assets/library.js');
        const inv = inventory();
        for (const [type, info] of Object.entries(inv)) if (!rest[0] || rest[0] === type) log(`${type.padEnd(14)} ${String(info.files).padStart(6)} fichiers  ${(info.bytes / 1048576).toFixed(1).padStart(7)} Mo`);
        return 0;
      }
      if (sub === 'import') {
        const { importPersonal } = await import('./modules/assets/library.js');
        const res = await importPersonal(rest, { link: Boolean(flags.link), log });
        log(`${res.length} ressource(s) importée(s).`);
        return 0;
      }
      break;
    }
    default:
      break;
  }
  const handler = await import('./commands.js').catch(() => null);
  if (handler?.run) return handler.run(cmd, sub, rest, flags, log);
  log(HELP);
  return 1;
}

export { parseArgs };
