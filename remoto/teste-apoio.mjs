/* Sobe um Worker local só para teste, com as variáveis dadas e sem tocar no estado do `npm run dev`. */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export async function subirWorker(porta, vars) {
  const estado = mkdtempSync(join(tmpdir(), 'fretta-'));
  const proc = spawn(process.execPath, [fileURLToPath(new URL('node_modules/wrangler/bin/wrangler.js', import.meta.url)), 'dev', '--port', String(porta), '--inspector-port', '0', '--persist-to', estado,
    ...Object.entries(vars).flatMap(([k, v]) => ['--var', `${k}:${v}`])],
    { cwd: fileURLToPath(new URL('.', import.meta.url)), stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' } });
  const parar = async () => { if (proc.exitCode === null) { proc.kill(); await once(proc, 'exit'); } rmSync(estado, { recursive: true, force: true }); };
  let log = ''; proc.stdout.on('data', d => log += d); proc.stderr.on('data', d => log += d);
  for (let i = 0; ; i++) {
    try { if ((await fetch(`http://127.0.0.1:${porta}`)).status === 404) return { parar }; } catch { }
    if (i > 120 || proc.exitCode !== null) { await parar(); throw new Error('o Worker não subiu:\n' + log); }
    await new Promise(r => setTimeout(r, 250));
  }
}
