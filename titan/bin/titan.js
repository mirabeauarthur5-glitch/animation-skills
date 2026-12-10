#!/usr/bin/env node
// TITAN — point d'entrée de la ligne de commande.
import { main } from '../src/cli.js';

main(process.argv.slice(2)).then((code) => {
  process.exitCode = code ?? 0;
}).catch((err) => {
  console.error(`\n✘ ${err.message}`);
  process.exitCode = 1;
});
