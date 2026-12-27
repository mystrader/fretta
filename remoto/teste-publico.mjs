/* O que muda quando o Worker está publicado: só a origem do app entra, o código de pareamento não existe e há limite de chamadas. */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import { clienteMcp, subirGoogle, subirWorker } from './teste-apoio.mjs';

const PORTA = 8796, LOCAL = 8795, FORA = `http://127.0.0.1:${PORTA}`, BASE = `http://127.0.0.1:${LOCAL}`, APP = 'https://mystrader.github.io', CODIGO = 'codigo-de-teste';
const ANA = { sub: '111', email: 'ana@exemplo.com' }, BIA = { sub: '222', email: 'bia@exemplo.com' };
let publico, local, google;
before(async () => {
  google = await subirGoogle(BASE);
  const vars = { FRETTA_CODE: CODIGO, EMAILS_LIBERADOS: 'ana@exemplo.com,bia@exemplo.com', ...google.vars };
  publico = await subirWorker(PORTA, vars, ['--host', 'fretta-mcp.mystrader.workers.dev', '--upstream-protocol', 'https']);
  local = await subirWorker(LOCAL, vars);
});
after(async () => { await publico?.parar(); await local?.parar(); google?.parar(); });

const post = (rota, h = {}) => fetch(FORA + rota, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...h }, body: '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' });

test('publicado, o login volta para o endereço público e o cookie só anda por https', async () => {
  const r = await fetch(FORA + '/entrar', { redirect: 'manual' });
  assert.equal(new URL(r.headers.get('Location')).searchParams.get('redirect_uri'), 'https://fretta-mcp.mystrader.workers.dev/callback');
  assert.match(r.headers.get('Set-Cookie'), /; Secure/);
});
test('publicado, só a origem do app e a do próprio Worker entram', async () => {
  for (const o of ['null', 'http://localhost:8080', 'http://127.0.0.1:8788', 'https://exemplo.com', 'https://mystrader.github.io.mal.com', 'http://mystrader.github.io'])
    assert.equal((await post('/bilhete', { Origin: o })).status, 403, o);
  for (const o of [APP, 'https://fretta-mcp.mystrader.workers.dev']) assert.equal((await post('/bilhete', { Origin: o })).status, 401, o);
});
test('publicado, o código de pareamento não vale nem com FRETTA_CODE definido', async () => {
  assert.equal((await post('/mcp', { Authorization: `Bearer ${CODIGO}` })).status, 401);
  const ws = new WebSocket(`ws://127.0.0.1:${PORTA}/ponte`, { origin: APP });
  const status = await new Promise(res => { ws.on('unexpected-response', (_, r) => res(r.statusCode)); ws.on('open', () => res('abriu')); ws.on('error', () => { }); });
  ws.terminate();
  assert.equal(status, 401);
});
test('no Mac, a origem null continua fora e localhost entra', async () => {
  const st = (o) => fetch(BASE + '/bilhete', { method: 'POST', headers: { Origin: o } }).then(r => r.status);
  assert.equal(await st('null'), 403); assert.equal(await st('http://localhost:8080'), 401);
});
test('quem passa do limite em /mcp recebe 429, sem afetar outra pessoa', async () => {
  const a = await clienteMcp(BASE, google, ANA), b = await clienteMcp(BASE, google, BIA);
  const chama = (c) => fetch(BASE + '/mcp', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', Authorization: `Bearer ${c.tokensDeTeste.access_token}` }, body: '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' });
  const vistos = []; for (let i = 0; i < 130; i++) vistos.push((await chama(a)).status);
  assert.equal(vistos[0], 200); assert.ok(vistos.includes(429));
  assert.equal((await chama(b)).status, 200);
  await a.close(); await b.close();
});
test('rotas sem login têm limite por IP', async () => {
  const vistos = []; for (let i = 0; i < 40; i++) vistos.push((await fetch(FORA + '/entrar', { redirect: 'manual' })).status);
  assert.equal(vistos[0], 302); assert.equal(vistos.at(-1), 429);
});
