/* Roda todos os testes, um por vez (juntos, alguns medem a tela no meio de uma transição e reprovam à toa).
   npm test                  tudo: tools/teste-*.mjs e os testes do remoto/
   npm test -- abas escalas  só os que têm esses trechos no nome */
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));
const LIMITE = 10 * 60_000;
const filtros = process.argv.slice(2);
const testes = [
  ...readdirSync(RAIZ + 'tools').filter((a) => /^teste-.*\.mjs$/.test(a)).sort().map((a) => ({ nome: 'tools/' + a, args: ['tools/' + a], cwd: RAIZ })),
  { nome: 'remoto', args: ['--test', 'teste.mjs', 'teste-login.mjs', 'teste-oauth.mjs', 'teste-publico.mjs', 'teste-acesso.mjs'], cwd: RAIZ + 'remoto' },
].filter((t) => !filtros.length || filtros.some((f) => t.nome.includes(f)));

if (!testes.length) { console.error('Nenhum teste com: ' + filtros.join(', ')); process.exit(1); }

/* o código de saída não basta: a regra do projeto é que REPROVOU ou FALHOU na saída também é falha */
const roda = ({ args, cwd }) => new Promise((fim) => {
  const p = spawn(process.execPath, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'], timeout: LIMITE, killSignal: 'SIGKILL' });
  let saida = '';
  p.stdout.on('data', (d) => (saida += d));
  p.stderr.on('data', (d) => (saida += d));
  p.on('close', (codigo, sinal) => {
    const linhas = saida.split('\n').filter((l) => /REPROVOU|FALHOU/.test(l) && !/^ok\s/.test(l));
    const motivo = sinal ? `interrompido (${sinal}), limite de ${LIMITE / 60_000} min` : codigo ? `saiu com código ${codigo}` : linhas.length ? 'REPROVOU/FALHOU na saída' : '';
    fim({ saida, linhas, motivo });
  });
});

const ruins = [], inicio = Date.now();
for (const [i, t] of testes.entries()) {
  const antes = Date.now();
  const r = await roda(t);
  console.log(`${r.motivo ? 'FALHA' : 'ok   '}  ${String(i + 1).padStart(2)}/${testes.length}  ${t.nome}  (${Math.round((Date.now() - antes) / 1000)} s)`);
  if (r.motivo) ruins.push({ nome: t.nome, ...r });
}

for (const r of ruins) {
  console.log(`\n===== ${r.nome}: ${r.motivo} =====`);
  console.log((r.linhas.length ? r.linhas : r.saida.trimEnd().split('\n').slice(-30)).join('\n'));
}
console.log(`\n${testes.length - ruins.length} de ${testes.length} passaram em ${Math.round((Date.now() - inicio) / 60_000)} min`);
process.exit(ruins.length ? 1 : 0);
