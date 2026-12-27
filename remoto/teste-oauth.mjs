/* OAuth do /mcp: descoberta, registro, consentimento, Google e token, de ponta a ponta. */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { clienteMcp, consentir, navegador, subirGoogle, subirWorker, voltar } from './teste-apoio.mjs';

const PORTA = 8797, BASE = `http://127.0.0.1:${PORTA}`, VOLTA = 'http://localhost:6274/oauth/callback';
const ANA = { sub: '111', email: 'ana@exemplo.com' }, EVA = { sub: '333', email: 'eva@exemplo.com' };
let worker, google;
before(async () => { google = await subirGoogle(BASE); worker = await subirWorker(PORTA, { EMAILS_LIBERADOS: 'ana@exemplo.com', ...google.vars }); });
after(async () => { await worker?.parar(); google?.parar(); });

const post = (h = {}) => fetch(BASE + '/mcp', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...h }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }) });
async function pedido(extra = {}) {
  const c = await (await fetch(BASE + '/oauth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ client_name: '<img src=x onerror=alert(1)>', redirect_uris: [VOLTA], token_endpoint_auth_method: 'none' }) })).json();
  return `${BASE}/authorize?${new URLSearchParams({ client_id: c.client_id, redirect_uri: VOLTA, response_type: 'code', scope: 'fretta', state: 'st', code_challenge: createHash('sha256').update('v'.repeat(43)).digest('base64url'), code_challenge_method: 'S256', resource: BASE + '/mcp', ...extra })}`;
}

test('sem token dá 401 e aponta onde autorizar', async () => {
  for (const h of [{}, { Authorization: 'Bearer nada' }, { Authorization: 'Bearer undefined' }]) assert.equal((await post(h)).status, 401);
  const m = /resource_metadata="([^"]+)"/.exec((await post()).headers.get('WWW-Authenticate'))[1];
  assert.deepEqual((await (await fetch(m)).json()).authorization_servers, [BASE]);
  const as = await (await fetch(BASE + '/.well-known/oauth-authorization-server')).json();
  assert.deepEqual(as.code_challenge_methods_supported, ['S256']);
  assert.equal(as.client_id_metadata_document_supported, true);
});
test('cliente MCP se registra, autoriza e lista as ferramentas', async () => {
  const c = await clienteMcp(BASE, google, ANA);
  assert.ok((await c.listTools()).tools.some(t => t.name === 'tocar_ritmo'));
  assert.ok(c.tokensDeTeste.refresh_token);
  await c.close();
});
test('o token do login da página não vale em /mcp', async () => {
  const abrir = navegador(), ida = await abrir(BASE + '/entrar');
  const html = await (await voltar(abrir, google.aceita(ida.headers.get('Location'), ANA))).text();
  const { token } = JSON.parse(/postMessage\((\{.*?\}),/.exec(html)[1]);
  assert.equal((await post({ Authorization: `Bearer ${token}` })).status, 401);
});
test('o consentimento mostra cliente e destino, sem executar o que vem do cliente', async () => {
  const r = await fetch(await pedido()), html = await r.text();
  assert.equal(r.status, 200);
  assert.ok(!html.includes('<img')); assert.match(html, /&#60;img src=x/);
  assert.match(html, /localhost/); assert.match(html, /neste computador/);
  assert.match(r.headers.get('Content-Security-Policy'), /default-src 'none'.*frame-ancestors 'none'/);
});
test('negar volta ao cliente com access_denied, sem passar pelo Google', async () => {
  const antes = google.trocas.length, { r } = await consentir(BASE, google, await pedido(), ANA, 'nao');
  const u = new URL(r.headers.get('Location'));
  assert.equal(u.searchParams.get('error'), 'access_denied'); assert.equal(u.searchParams.get('state'), 'st');
  assert.equal(google.trocas.length, antes);
});
test('cancelar no Google volta ao cliente com access_denied', async () => {
  const abrir = navegador(), html = await (await abrir(await pedido())).text();
  const r = await abrir(BASE + '/authorize', { method: 'POST', headers: { Origin: BASE }, body: new URLSearchParams({ handle: /name="handle" value="([^"]+)"/.exec(html)[1], decisao: 'sim' }) });
  const state = new URL(r.headers.get('Location')).searchParams.get('state');
  const v = await voltar(abrir, `${BASE}/callback?${new URLSearchParams({ error: 'access_denied', state })}`);
  assert.equal(new URL(v.headers.get('Location')).searchParams.get('error'), 'access_denied');
});
test('e-mail fora da lista não recebe código', async () => {
  const { r } = await consentir(BASE, google, await pedido(), EVA);
  assert.equal(r.status, 403); assert.equal(r.headers.get('Location'), null);
});
test('aprovação de outro navegador ou de outro site é recusada', async () => {
  const html = await (await fetch(await pedido())).text(), handle = /name="handle" value="([^"]+)"/.exec(html)[1];
  const manda = (Origin) => fetch(BASE + '/authorize', { method: 'POST', redirect: 'manual', headers: { Origin }, body: new URLSearchParams({ handle, decisao: 'sim' }) }).then(r => r.status);
  assert.equal(await manda(BASE), 400);
  assert.equal(await manda('https://exemplo.com'), 403);
});
test('pedido com retorno não registrado para na tela, sem redirecionar', async () => {
  const r = await fetch(await pedido({ redirect_uri: 'https://mal.com/cb' }), { redirect: 'manual' });
  assert.equal(r.status, 400); assert.equal(r.headers.get('Location'), null);
});
