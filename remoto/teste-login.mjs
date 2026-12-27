/* Login: Google de mentira + Worker local. Confere quem entra e que cada pessoa só alcança a própria aba. */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import WebSocket from 'ws';
import { clienteMcp, navegador, subirGoogle, subirWorker, voltar } from './teste-apoio.mjs';

const PORTA = 8798, BASE = `http://127.0.0.1:${PORTA}`, APP = 'https://mystrader.github.io', CODIGO = 'codigo-de-teste';
const ANA = { sub: '111', email: 'ana@exemplo.com' }, BIA = { sub: '222', email: 'Bia@exemplo.com' };
let worker, google;

before(async () => {
  google = await subirGoogle(BASE);
  worker = await subirWorker(PORTA, { FRETTA_CODE: CODIGO, EMAILS_LIBERADOS: 'ana@exemplo.com, bia@exemplo.com', ...google.vars });
});
after(async () => { await worker?.parar(); google?.parar(); });

/* faz o papel do navegador; `muda` altera o que o Google devolve */
async function voltaDoGoogle(pessoa, { muda = {}, cookie, state } = {}) {
  const ida = await fetch(BASE + '/entrar', { redirect: 'manual' });
  assert.equal(ida.status, 302);
  const volta = google.aceita(ida.headers.get('Location'), pessoa, muda);
  if (state) volta.searchParams.set('state', state);
  const c = ida.headers.get('Set-Cookie');
  assert.match(c, /HttpOnly/); assert.match(c, /SameSite=Lax/);
  return voltar((u, op = {}) => fetch(u, { redirect: 'manual', ...op, headers: { ...op.headers, Cookie: cookie ?? c.split(';')[0] } }), volta);
}
async function entrar(pessoa) {
  const r = await voltaDoGoogle(pessoa), html = await r.text();
  assert.equal(r.status, 200, html);
  const m = /postMessage\((\{.*?\}), ("[^"]+")\)/.exec(html);
  assert.equal(JSON.parse(m[2]), APP);              /* o token só vai para a origem do app */
  return JSON.parse(m[1]).token;
}
const pedirBilhete = (token, origem = APP) => fetch(BASE + '/bilhete', { method: 'POST', headers: { Origin: origem, ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
const bilhete = async (token) => (await (await pedirBilhete(token)).json()).bilhete;
async function aba(b, nome) {
  const ws = new WebSocket(`ws://127.0.0.1:${PORTA}/ponte?b=${encodeURIComponent(b)}`, { origin: APP });
  const ok = new Promise((res, rej) => {
    ws.on('message', raw => { const m = JSON.parse(raw); if (m.hello === 'ok') return res(); ws.send(JSON.stringify({ id: m.id, ok: true, result: nome })); });
    ws.on('unexpected-response', (_, r) => rej(new Error('recusou ' + r.statusCode))); ws.on('error', rej); ws.on('close', c => rej(new Error('fechou ' + c)));
  });
  ws.on('open', () => ws.send(JSON.stringify({ hello: 'fretta' })));
  await ok; return ws;
}
async function chama(quem) {
  const c = await clienteMcp(BASE, google, quem);
  try { return (await c.callTool({ name: 'state', arguments: {} })).content[0].text; } finally { await c.close(); }
}
const fecha = async (ws) => { ws.close(); await once(ws, 'close'); await new Promise(r => setTimeout(r, 50)); };

test('dois usuários não alcançam a aba um do outro', async () => {
  const ana = await entrar(ANA), bia = await entrar(BIA);
  const a = await aba(await bilhete(ana), 'aba da Ana');
  assert.equal(await chama(ANA), '"aba da Ana"');
  assert.match(await chama(BIA), /não está conectado/);
  const b = await aba(await bilhete(bia), 'aba da Bia');
  assert.equal(await chama(ANA), '"aba da Ana"');
  assert.equal(await chama(BIA), '"aba da Bia"');
  await fecha(a);
  assert.match(await chama(ANA), /não está conectado/);
  await fecha(b);
});
test('trocar o usuário dentro do token ou do bilhete não funciona', async () => {
  const ana = await entrar(ANA), troca = (s) => s.replace(/^111\./, '222.');
  assert.notEqual(troca(ana), ana);
  assert.equal((await pedirBilhete(troca(ana))).status, 401);
  await assert.rejects(aba(troca(await bilhete(ana)), 'x'), /recusou 401/);
});
test('bilhete vale uma vez só, e o token não serve de bilhete nem o contrário', async () => {
  const ana = await entrar(ANA), b = await bilhete(ana), ws = await aba(b, 'a');
  await assert.rejects(aba(b, 'a'), /recusou 401/);
  await assert.rejects(aba(ana, 'a'), /recusou 401/);
  assert.equal((await pedirBilhete(await bilhete(ana))).status, 401);
  await fecha(ws);
});
test('bilhete exige login e origem conhecida, e responde ao preflight', async () => {
  assert.equal((await pedirBilhete()).status, 401);
  assert.equal((await pedirBilhete('nada')).status, 401);
  assert.equal((await pedirBilhete(CODIGO)).status, 401);
  assert.equal((await pedirBilhete(await entrar(ANA), 'https://exemplo.com')).status, 403);
  const p = await fetch(BASE + '/bilhete', { method: 'OPTIONS', headers: { Origin: APP, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'authorization' } });
  assert.equal(p.status, 204); assert.equal(p.headers.get('Access-Control-Allow-Origin'), APP); assert.match(p.headers.get('Access-Control-Allow-Headers'), /authorization/i);
  assert.equal((await pedirBilhete(await entrar(ANA))).headers.get('Access-Control-Allow-Origin'), APP);
});
test('a volta pode ser carregada duas vezes: só o envio final gasta o login', async () => {
  const abrir = navegador(), volta = google.aceita((await abrir(BASE + '/entrar')).headers.get('Location'), ANA), antes = google.trocas.length;
  await abrir(volta); await abrir(volta);
  assert.equal(google.trocas.length, antes);
  assert.equal((await voltar(abrir, volta)).status, 200);
  assert.equal((await voltar(abrir, volta)).status, 400);
});
test('dois logins abertos no mesmo navegador não se atrapalham', async () => {
  const abrir = navegador();
  const um = google.aceita((await abrir(BASE + '/entrar')).headers.get('Location'), ANA), dois = google.aceita((await abrir(BASE + '/entrar')).headers.get('Location'), ANA);
  assert.equal((await voltar(abrir, um)).status, 200);
  assert.equal((await voltar(abrir, dois)).status, 200);
});
test('envio da volta por outro site é recusado', async () => {
  const abrir = navegador(), volta = google.aceita((await abrir(BASE + '/entrar')).headers.get('Location'), ANA);
  for (const h of [{ Origin: APP }, {}]) assert.equal((await abrir(BASE + '/callback', { method: 'POST', headers: h, body: new URLSearchParams(volta.search) })).status, 403);
});
test('sair encerra a sessão, só a de quem saiu', async () => {
  const um = await entrar(ANA), outro = await entrar(ANA);
  const sair = (t) => fetch(BASE + '/sair', { method: 'POST', headers: { Origin: APP, Authorization: `Bearer ${t}` } });
  const r = await sair(um);
  assert.equal(r.status, 204); assert.equal(r.headers.get('Access-Control-Allow-Origin'), APP);
  assert.equal((await pedirBilhete(um)).status, 401);
  assert.equal((await pedirBilhete(outro)).status, 200);
  assert.equal((await sair('nada')).status, 204);
});
test('e-mail fora da lista ou não verificado não entra', async () => {
  for (const [p, muda] of [[{ sub: '333', email: 'eva@exemplo.com' }], [ANA, { email_verified: false }], [{ sub: '333' }]]) {
    const r = await voltaDoGoogle(p, { muda }), html = await r.text();
    assert.equal(r.status, 403); assert.doesNotMatch(html, /postMessage/);
  }
});
test('recusa resposta do Google que não é deste login', async () => {
  for (const muda of [{ aud: 'outro' }, { iss: 'https://mal.com' }, { exp: Date.now() / 1000 - 10 }, { nonce: 'x' }, { sub: undefined }])
    assert.equal((await voltaDoGoogle(ANA, { muda })).status, 502, JSON.stringify(muda));
});
test('state errado ou sem cookie para antes de falar com o Google', async () => {
  const antes = google.trocas.length;
  assert.equal((await voltaDoGoogle(ANA, { state: 'x' })).status, 400);
  assert.equal((await voltaDoGoogle(ANA, { cookie: 'a=b' })).status, 400);
  assert.equal(google.trocas.length, antes);
});
