/* Login: Google de mentira + Worker local. Confere quem entra e que cada pessoa só alcança a própria aba. */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import WebSocket from 'ws';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { subirWorker } from './teste-apoio.mjs';

const PORTA = 8798, BASE = `http://127.0.0.1:${PORTA}`, APP = 'https://mystrader.github.io', CODIGO = 'codigo-de-teste';
const CLIENTE = 'cliente-teste', SEGREDO = 'segredo-teste';
const ANA = { sub: '111', email: 'ana@exemplo.com' }, BIA = { sub: '222', email: 'Bia@exemplo.com' };
let worker, google, entregas = new Map(), trocas = [];
const jwt = (c) => ['{}', JSON.stringify(c), 'x'].map(s => Buffer.from(s).toString('base64url')).join('.');

before(async () => {
  google = createServer(async (req, res) => {
    let corpo = ''; for await (const p of req) corpo += p;
    const f = Object.fromEntries(new URLSearchParams(corpo)); trocas.push(f);
    const e = entregas.get(f.code);
    const pkce = e && createHash('sha256').update(f.code_verifier || '').digest('base64url') === e.desafio;
    const ok = pkce && f.client_id === CLIENTE && f.client_secret === SEGREDO && f.redirect_uri === BASE + '/callback' && f.grant_type === 'authorization_code';
    entregas.delete(f.code);
    res.writeHead(ok ? 200 : 400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(ok ? { id_token: jwt(e.claims) } : { error: 'invalid_grant' }));
  }).listen(0, '127.0.0.1');
  await once(google, 'listening');
  worker = await subirWorker(PORTA, {
    FRETTA_CODE: CODIGO, GOOGLE_CLIENT_ID: CLIENTE, GOOGLE_CLIENT_SECRET: SEGREDO, EMAILS_LIBERADOS: 'ana@exemplo.com, bia@exemplo.com',
    GOOGLE_TOKEN_URL: `http://127.0.0.1:${google.address().port}/token`
  });
});
after(async () => { await worker?.parar(); google?.close(); });

/* faz o papel do navegador; `muda` altera o que o Google devolve */
async function voltaDoGoogle(pessoa, { muda = {}, cookie, state } = {}) {
  const ida = await fetch(BASE + '/entrar', { redirect: 'manual' });
  assert.equal(ida.status, 302);
  const u = new URL(ida.headers.get('Location')), q = u.searchParams, code = crypto.randomUUID();
  assert.equal(u.origin + u.pathname, 'https://accounts.google.com/o/oauth2/v2/auth');
  assert.equal(q.get('scope'), 'openid email'); assert.equal(q.get('redirect_uri'), BASE + '/callback'); assert.equal(q.get('code_challenge_method'), 'S256');
  entregas.set(code, { desafio: q.get('code_challenge'), claims: { iss: 'https://accounts.google.com', aud: CLIENTE, exp: Date.now() / 1000 + 600, nonce: q.get('nonce'), email_verified: true, ...pessoa, ...muda } });
  const c = ida.headers.get('Set-Cookie');
  assert.match(c, /HttpOnly/); assert.match(c, /SameSite=Lax/);
  return fetch(`${BASE}/callback?${new URLSearchParams({ code, state: state ?? q.get('state') })}`, { headers: { Cookie: cookie ?? c.split(';')[0] } });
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
async function chama(token) {
  const c = new Client({ name: 'teste', version: '1' });
  await c.connect(new StreamableHTTPClientTransport(new URL(BASE + '/mcp'), { requestInit: { headers: { Authorization: `Bearer ${token}` } } }));
  try { return (await c.callTool({ name: 'state', arguments: {} })).content[0].text; } finally { await c.close(); }
}
const fecha = async (ws) => { ws.close(); await once(ws, 'close'); await new Promise(r => setTimeout(r, 50)); };

test('dois usuários não alcançam a aba um do outro', async () => {
  const ana = await entrar(ANA), bia = await entrar(BIA);
  const a = await aba(await bilhete(ana), 'aba da Ana');
  assert.equal(await chama(ana), '"aba da Ana"');
  assert.match(await chama(bia), /não está conectado/);
  assert.match(await chama(CODIGO), /não está conectado/);
  const b = await aba(await bilhete(bia), 'aba da Bia');
  assert.equal(await chama(ana), '"aba da Ana"');
  assert.equal(await chama(bia), '"aba da Bia"');
  await fecha(a);
  assert.match(await chama(ana), /não está conectado/);
  await fecha(b);
});
test('trocar o usuário dentro do token ou do bilhete não funciona', async () => {
  const ana = await entrar(ANA), troca = (s) => s.replace(/^111\./, '222.');
  assert.notEqual(troca(ana), ana);
  assert.equal((await pedirBilhete(troca(ana))).status, 401);
  await assert.rejects(chama(troca(ana)));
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
  const antes = trocas.length;
  assert.equal((await voltaDoGoogle(ANA, { state: 'x' })).status, 400);
  assert.equal((await voltaDoGoogle(ANA, { cookie: 'a=b' })).status, 400);
  assert.equal(trocas.length, antes);
});
