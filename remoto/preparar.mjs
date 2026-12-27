/* Antes do `wrangler dev`: grava em .dev.vars (fora do git) o mesmo código de pareamento do servidor local. */
import { execFileSync } from 'node:child_process';
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const saida = execFileSync(process.execPath, [fileURLToPath(new URL('../mcp/server.mjs', import.meta.url)), '--codigo'], { encoding: 'utf8' });
const codigo = /pareamento: (\S+)/.exec(saida)[1];
const vars = new URL('.dev.vars', import.meta.url);
const outras = existsSync(vars) ? readFileSync(vars, 'utf8').split('\n').filter(l => l && !l.startsWith('FRETTA_CODE=')) : [];
writeFileSync(vars, [`FRETTA_CODE=${codigo}`, ...outras].join('\n') + '\n', { mode: 0o600 });   /* mantém GOOGLE_* e outras chaves */
chmodSync(vars, 0o600);
const mostrar = process.argv.includes('--mostrar');
const c = mostrar ? codigo : '<codigo>';
console.log(`Página: https://mystrader.github.io/fretta/app/?mcp=ws://127.0.0.1:8788/ponte&codigo=${c}
Claude Code: claude mcp add --transport http fretta-remoto http://127.0.0.1:8788/mcp --header "Authorization: Bearer ${c}"${mostrar ? '' : '\n(node preparar.mjs --mostrar traz os endereços já com o código)'}\n`);
