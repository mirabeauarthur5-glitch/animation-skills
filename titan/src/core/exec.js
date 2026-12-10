// Lancement de processus avec priorité basse (préserve batterie et chaleur
// du téléphone) et suivi de la progression FFmpeg.
import { spawn, spawnSync } from 'node:child_process';

let niceAvailable;
function hasNice() {
  if (niceAvailable === undefined) {
    try {
      niceAvailable = spawnSync('nice', ['-n', '0', 'true']).status === 0;
    } catch {
      niceAvailable = false;
    }
  }
  return niceAvailable;
}

export function which(bin) {
  const r = spawnSync(process.platform === 'win32' ? 'where' : 'sh', process.platform === 'win32' ? [bin] : ['-c', `command -v ${bin}`], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim().split('\n')[0] : null;
}

/**
 * @param {string} bin
 * @param {string[]} args
 * @param {{ timeoutMs?: number, lowPriority?: boolean, onLine?: (line: string, stream: 'out'|'err') => void, cwd?: string, env?: NodeJS.ProcessEnv }} [opts]
 * @returns {Promise<{ code: number, stdout: string, stderr: string }>}
 */
export function run(bin, args, opts = {}) {
  const { timeoutMs = 0, lowPriority = true, onLine, cwd, env } = opts;
  let cmd = bin;
  let argv = args;
  if (lowPriority && hasNice()) {
    cmd = 'nice';
    argv = ['-n', '10', bin, ...args];
  }
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, argv, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    const feed = (stream) => {
      let buf = '';
      return (chunk) => {
        const s = chunk.toString();
        if (stream === 'out') stdout += s; else stderr += s;
        if (stderr.length > 2_000_000) stderr = stderr.slice(-1_000_000);
        if (!onLine) return;
        buf += s;
        const lines = buf.split(/\r\n|\r|\n/);
        buf = lines.pop();
        for (const l of lines) onLine(l, stream);
      };
    };
    child.stdout.on('data', feed('out'));
    child.stderr.on('data', feed('err'));
    let timer;
    if (timeoutMs > 0) {
      timer = setTimeout(() => {
        child.kill('SIGKILL');
        reject(new Error(`${bin} : délai dépassé (${Math.round(timeoutMs / 1000)} s)`));
      }, timeoutMs);
    }
    child.on('error', (e) => {
      clearTimeout(timer);
      reject(new Error(`${bin} introuvable ou impossible à lancer : ${e.message}`));
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) return resolve({ code, stdout, stderr });
      const tail = stderr.trim().split('\n').slice(-25).join('\n');
      const err = new Error(`${bin} a échoué (code ${code}).\n${tail}`);
      err.code = code;
      err.stderr = stderr;
      reject(err);
    });
  });
}
