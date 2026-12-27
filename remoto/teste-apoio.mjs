/* Apoio dos testes. Sobe um Worker local só para teste, com as variáveis dadas e sem tocar no estado do `npm run dev`. */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { UnauthorizedError } from '@modelcontextprotocol/sdk/client/auth.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

export async function subirWorker(porta, vars, extra = []) {
  const estado = mkdtempSync(join(tmpdir(), 'fretta-'));
  const proc = spawn(process.execPath, [fileURLToPath(new URL('node_modules/wrangler/bin/wrangler.js', import.meta.url)), 'dev', '--port', String(porta), '--inspector-port', '0', '--persist-to', estado, ...extra,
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

/* Google de mentira: `aceita` faz o papel da tela do Google e devolve o endereço de volta; o /token confere tudo que o de verdade confere. */
export async function subirGoogle(base) {
  const CLIENTE = 'cliente-teste', SEGREDO = 'segredo-teste', entregas = new Map(), trocas = [];
  const jwt = (c) => ['{}', JSON.stringify(c), 'x'].map(s => Buffer.from(s).toString('base64url')).join('.');
  const srv = createServer(async (req, res) => {
    let corpo = ''; for await (const p of req) corpo += p;
    const f = Object.fromEntries(new URLSearchParams(corpo)), e = entregas.get(f.code); trocas.push(f); entregas.delete(f.code);
    const ok = e && createHash('sha256').update(f.code_verifier || '').digest('base64url') === e.desafio
      && f.client_id === CLIENTE && f.client_secret === SEGREDO && f.redirect_uri === base + '/callback' && f.grant_type === 'authorization_code';
    res.writeHead(ok ? 200 : 400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(ok ? { id_token: jwt(e.claims) } : { error: 'invalid_grant' }));
  }).listen(0, '127.0.0.1');
  await once(srv, 'listening');
  return {
    trocas, parar: () => srv.close(),
    vars: { GOOGLE_CLIENT_ID: CLIENTE, GOOGLE_CLIENT_SECRET: SEGREDO, GOOGLE_TOKEN_URL: `http://127.0.0.1:${srv.address().port}/token` },
    aceita(endereco, pessoa, muda = {}) {
      const u = new URL(endereco), q = u.searchParams, code = randomUUID();
      assert.equal(u.origin + u.pathname, 'https://accounts.google.com/o/oauth2/v2/auth');
      assert.equal(q.get('scope'), 'openid email'); assert.equal(q.get('redirect_uri'), base + '/callback'); assert.equal(q.get('code_challenge_method'), 'S256');
      entregas.set(code, { desafio: q.get('code_challenge'), claims: { iss: 'https://accounts.google.com', aud: CLIENTE, exp: Date.now() / 1000 + 600, nonce: q.get('nonce'), email_verified: true, ...pessoa, ...muda } });
      return new URL(base + '/callback?' + new URLSearchParams({ code, state: q.get('state') }));
    }
  };
}

/* cada navegador de teste vem de um IP, para o limite por IP não parar a suíte */
let ips = 0;
export const outroIp = () => `10.0.${ips >> 8}.${ips++ & 255}`;

/* navegador mínimo: guarda cookies e não segue redirecionamento */
export function navegador() {
  const pote = new Map(), ip = outroIp();
  return async (url, op = {}) => {
    const r = await fetch(url, { redirect: 'manual', ...op, headers: { 'CF-Connecting-IP': ip, ...op.headers, Cookie: [...pote].map(c => c.join('=')).join('; ') } });
    for (const c of r.headers.getSetCookie()) { const [, k, v] = /^([^=]+)=([^;]*)/.exec(c); /max-age=0/i.test(c) ? pote.delete(k) : pote.set(k, v); }
    return r;
  };
}

/* a volta do Google: a página recebida reenvia tudo por POST, como o navegador faria */
export async function voltar(abrir, url) {
  const r = await abrir(url), html = await r.text();
  assert.equal(r.status, 200, html);
  const campos = [...html.matchAll(/name="(\w+)" value="([^"]*)"/g)].map(m => [m[1], m[2].replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n))]);
  return abrir(new URL('/callback', url), { method: 'POST', headers: { Origin: new URL(url).origin }, body: new URLSearchParams(campos) });
}

/* a pessoa na tela de consentimento; devolve a última resposta */
export async function consentir(base, google, endereco, pessoa, decisao = 'sim', abrir = navegador()) {
  const tela = await abrir(endereco), html = await tela.text();
  assert.equal(tela.status, 200, html);
  const handle = /name="handle" value="([^"]+)"/.exec(html)[1];
  const r = await abrir(base + '/authorize', { method: 'POST', headers: { Origin: base }, body: new URLSearchParams({ handle, decisao }) });
  if (decisao !== 'sim') return { html, r };
  assert.equal(r.status, 302, await r.clone().text());
  return { html, r: await voltar(abrir, google.aceita(r.headers.get('Location'), pessoa)) };
}

/* cliente MCP que descobre, se registra e autoriza sozinho, como o Inspector e o Claude */
export async function clienteMcp(base, google, pessoa) {
  let info, tokens, verif, endereco;
  const authProvider = {
    redirectUrl: 'http://localhost:6274/oauth/callback',
    clientMetadata: { client_name: 'Cliente <b>Teste</b>', redirect_uris: ['http://localhost:6274/oauth/callback'], grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], token_endpoint_auth_method: 'none' },
    clientInformation: () => info, saveClientInformation: (i) => { info = i; }, tokens: () => tokens, saveTokens: (t) => { tokens = t; },
    codeVerifier: () => verif, saveCodeVerifier: (v) => { verif = v; }, redirectToAuthorization: (u) => { endereco = u; }
  };
  const liga = () => new StreamableHTTPClientTransport(new URL(base + '/mcp'), { authProvider });
  const t = liga();
  await assert.rejects(new Client({ name: 'teste', version: '1' }).connect(t), UnauthorizedError);
  const { r } = await consentir(base, google, endereco, pessoa);
  assert.equal(r.status, 302, await r.clone().text());
  const volta = new URL(r.headers.get('Location'));
  assert.equal(volta.origin + volta.pathname, 'http://localhost:6274/oauth/callback');
  assert.equal(volta.searchParams.get('state'), endereco.searchParams.get('state'));
  await t.finishAuth(volta.searchParams.get('code'));
  const c = new Client({ name: 'teste', version: '1' });
  await c.connect(liga());
  c.tokensDeTeste = tokens;
  return c;
}
