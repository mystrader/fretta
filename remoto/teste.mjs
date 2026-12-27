/* Sobe o Worker local e testa a ponte de ponta a ponta com uma página de mentira. */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import WebSocket from 'ws';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const PORTA = 8799, BASE = `http://127.0.0.1:${PORTA}`, CODIGO = 'codigo-de-teste';
const espera = (ms) => new Promise(r => setTimeout(r, ms));
let proc, cliente;

before(async () => {
  proc = spawn(process.execPath, [fileURLToPath(new URL('node_modules/wrangler/bin/wrangler.js', import.meta.url)), 'dev', '--port', String(PORTA), '--var', `FRETTA_CODE:${CODIGO}`],
    { cwd: fileURLToPath(new URL('.', import.meta.url)), stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' } });
  let log = ''; proc.stdout.on('data', d => log += d); proc.stderr.on('data', d => log += d);
  for (let i = 0; ; i++) {
    try { if ((await fetch(BASE)).status === 404) break; } catch { }
    if (i > 120 || proc.exitCode !== null) throw new Error('o Worker não subiu:\n' + log);
    await espera(250);
  }
  cliente = new Client({ name: 'teste', version: '1' });
  await cliente.connect(new StreamableHTTPClientTransport(new URL(BASE + '/mcp'), { requestInit: { headers: { Authorization: `Bearer ${CODIGO}` } } }));
});
after(async () => { await cliente?.close(); if (proc && proc.exitCode === null) { proc.kill(); await once(proc, 'exit'); } });

async function pagina(responde, codigo = CODIGO) {
  const ws = new WebSocket(`ws://127.0.0.1:${PORTA}/ponte`, { origin: 'https://mystrader.github.io' });
  const ok = new Promise((res, rej) => {
    ws.on('message', raw => {
      const m = JSON.parse(raw);
      if (m.hello === 'ok') return res();
      const r = responde(m); if (r) ws.send(JSON.stringify({ id: m.id, ...r }));
    });
    ws.on('close', c => rej(new Error('fechou ' + c)));
  });
  ws.on('open', () => ws.send(JSON.stringify({ hello: 'fretta', code: codigo })));
  await ok; return ws;
}
const fecha = async (ws) => { ws.close(); await once(ws, 'close'); await espera(50); };
const chama = (name, args = {}) => cliente.callTool({ name, arguments: args });

test('recusa sem código, com código errado e de origem estranha', async () => {
  const post = (h) => fetch(BASE + '/mcp', { method: 'POST', headers: h, body: '{}' }).then(r => r.status);
  assert.equal(await post({}), 401);
  assert.equal(await post({ Authorization: 'Bearer errado' }), 401);
  assert.equal(await post({ Authorization: `Bearer ${CODIGO}`, Origin: 'https://exemplo.com' }), 403);
  await assert.rejects(pagina(() => null, 'errado'), /4001/);
});
test('lista as ferramentas e avisa quando não há página', async () => {
  const { tools } = await cliente.listTools();
  assert.ok(tools.some(t => t.name === 'tocar_ritmo') && tools.some(t => t.name === 'setBpm') && !tools.some(t => t.name === 'describe'));
  const r = await chama('state');
  assert.ok(r.isError); assert.match(r.content[0].text, /não está conectado/);
});
test('atalho passa pela página na ordem certa', async () => {
  const vistos = [], ws = await pagina(m => { vistos.push([m.name, m.args]); return { ok: true, result: { ok: true } }; });
  const r = await chama('tocar_ritmo', { style: 'bossa', bpm: 120 });
  assert.ok(!r.isError);
  assert.deepEqual(vistos, [['setStyle', { style: 'bossa' }], ['setBpm', { bpm: 120 }], ['play', {}]]);
  await fecha(ws);
});
test('erro da página chega ao cliente', async () => {
  const ws = await pagina(() => ({ ok: false, error: 'bpm inválido' }));
  const r = await chama('setBpm', { bpm: 1 });
  assert.ok(r.isError); assert.equal(r.content[0].text, 'bpm inválido');
  await fecha(ws);
});
test('com duas abas vale a última, e a primeira volta quando ela fecha', async () => {
  const a = await pagina(() => ({ ok: true, result: 'a' })); await espera(20);
  const b = await pagina(() => ({ ok: true, result: 'b' }));
  assert.equal((await chama('state')).content[0].text, '"b"');
  assert.equal(a.readyState, WebSocket.OPEN);
  await fecha(b);
  assert.equal((await chama('state')).content[0].text, '"a"');
  await fecha(a);
});
test('página que cai no meio da chamada responde na hora', async () => {
  const ws = await pagina(() => { ws.close(); return null; });
  const r = await chama('state');
  assert.ok(r.isError); assert.match(r.content[0].text, /desconectou/);
});
