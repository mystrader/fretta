#!/usr/bin/env node
/* Servidor MCP do Fretta.
   Claude/Inspector <--stdio--> este processo <--WebSocket (127.0.0.1)--> página do Fretta aberta (?mcp).
   Tudo que vai para stdout é protocolo MCP: logs só em stderr. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { WebSocketServer, WebSocket } from 'ws';

const PORT = Number(process.env.FRETTA_PORT || 8787);
const TIMEOUT = 8000;
const OK_ORIGINS = [/^https:\/\/mystrader\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/, /^null$/];
const log = (...a) => console.error('[fretta-mcp]', ...a);

/* ---- código de pareamento ----
   A origem não basta: programas locais não mandam origem e um iframe isolado manda "null".
   Página e relés só são aceitos com o código, guardado só para o seu usuário. FRETTA_CODE substitui o arquivo. */
function loadCode() {
  if (process.env.FRETTA_CODE) return process.env.FRETTA_CODE;
  const dir = join(homedir(), '.fretta-mcp'), file = join(dir, 'codigo');
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  try { writeFileSync(file, randomBytes(12).toString('hex') + '\n', { flag: 'wx', mode: 0o600 }); }
  catch (e) { if (e.code !== 'EEXIST') throw e; }
  const c = readFileSync(file, 'utf8').trim();
  if (!c) throw new Error(`código vazio; apague ${file} e reinicie`);
  return c;
}
const CODE = loadCode();
if (process.argv.includes('--codigo')) {
  console.log(`Código de pareamento: ${CODE}\nAbra uma vez: https://mystrader.github.io/fretta/app/?mcp&codigo=${CODE}`);
  process.exit(0);
}
const codeOk = (c) => typeof c === 'string' && Buffer.byteLength(c) === Buffer.byteLength(CODE) && timingSafeEqual(Buffer.from(c), Buffer.from(CODE));

/* ---- ponte com a página ----
   A primeira cópia do servidor abre a porta e vira o "hub" (fala com a página).
   As outras cópias (o Claude Desktop sobe uma por conversa/Cowork/Code) se conectam ao hub como "relé"
   e repassam as chamadas por ele; se o hub cair, um relé assume a porta. */
let page = null, seq = 0, hubRelay = null, role = 'iniciando';
const pending = new Map();
const settle = (m) => { const p = m && pending.get(m.id); if (!p) return; pending.delete(m.id); clearTimeout(p.t); m.ok ? p.res(m.result) : p.rej(new Error(m.error || 'erro na página')); };
const failAll = (msg) => { for (const [id, p] of pending) { clearTimeout(p.t); p.rej(new Error(msg)); pending.delete(id); } };

function startHub() {
  const wss = new WebSocketServer({ host: '127.0.0.1', port: PORT, verifyClient: ({ origin }) => !origin || OK_ORIGINS.some(r => r.test(origin)) });
  wss.on('listening', () => { role = 'hub'; log(`hub: ponte em ws://127.0.0.1:${PORT}  (código para a página: node server.mjs --codigo)`); });
  wss.on('error', e => {
    if (e.code === 'EADDRINUSE') { try { wss.close(); } catch { } return startRelay(); }
    log('erro na ponte:', e.message); process.exit(1);
  });
  wss.on('connection', ws => {
    let kind = null;                                          /* 'fretta' ou 'relay', só depois do código */
    const late = setTimeout(() => { if (!kind) ws.close(4001, 'codigo'); }, 3000);
    ws.on('close', () => { clearTimeout(late); if (page === ws) { page = null; log('página desconectada'); failAll('a página desconectou'); } });
    ws.on('error', () => { });
    ws.on('message', raw => {
      let m; try { m = JSON.parse(raw); } catch { return; }
      if (!m) return;
      if (!kind) {
        if ((m.hello !== 'fretta' && m.hello !== 'relay') || !codeOk(m.code)) {
          log('conexão recusada: código de pareamento ausente ou errado (veja: node server.mjs --codigo)');
          return ws.close(4001, 'codigo');
        }
        kind = m.hello;
        if (kind === 'relay') return log('relé conectado');
        if (page && page !== ws && page.readyState === 1) page.close();
        page = ws; ws.send(JSON.stringify({ hello: 'ok' })); return log('página conectada');
      }
      if (kind === 'relay' && m.name) {                       /* chamada vinda de um relé */
        call(m.name, m.args).then(result => ws.send(JSON.stringify({ id: m.id, ok: true, result })), e => ws.send(JSON.stringify({ id: m.id, ok: false, error: e.message })));
      } else if (ws === page) settle(m);
    });
  });
}
function startRelay() {
  role = 'relé';
  const ws = new WebSocket(`ws://127.0.0.1:${PORT}`);
  ws.on('open', () => { hubRelay = ws; ws.send(JSON.stringify({ hello: 'relay', code: CODE })); log(`relé: usando o hub em ws://127.0.0.1:${PORT}`); });
  ws.on('message', raw => { let m; try { m = JSON.parse(raw); } catch { return; } settle(m); });
  ws.on('error', () => { });
  ws.on('close', () => { if (hubRelay === ws) hubRelay = null; failAll('o hub desconectou'); setTimeout(startHub, 300 + Math.random() * 700); });   /* tenta virar o hub */
}
function call(name, args = {}) {
  return new Promise((res, rej) => {
    const viaRelay = role === 'relé';
    const link = viaRelay ? hubRelay : page;
    if (!link || link.readyState !== 1) return rej(new Error('O Fretta não está conectado. Abra https://mystrader.github.io/fretta/app/?mcp no navegador (ou a versão local com ?mcp) e tente de novo.'));
    const id = ++seq, t = setTimeout(() => { pending.delete(id); rej(new Error('a página não respondeu a tempo')); }, TIMEOUT);
    pending.set(id, { res, rej, t });
    link.send(JSON.stringify({ id, name, args }));
  });
}
startHub();

/* ---- ferramentas: catálogo da FrettaAPI + dois atalhos ---- */
const catalog = JSON.parse(readFileSync(new URL('./tools.json', import.meta.url), 'utf8')).filter(t => t.name !== 'describe');
const num = (d, min, max) => ({ type: 'number', description: d, minimum: min, maximum: max });
const composite = [
  {
    name: 'tocar_ritmo',
    description: 'Escolhe um padrão de bateria, ajusta o andamento e toca. Atalho para setStyle + setBpm + play.',
    inputSchema: { type: 'object', properties: { style: { type: 'string', description: "id ou nome do padrão (veja 'styles'), ex.: 'bossa', 'rock', 'baião'" }, bpm: num('andamento', 30, 240) }, required: ['style'] },
    run: async ({ style, bpm }) => {
      const s = await call('setStyle', { style }); if (!s.ok) return s;
      if (bpm != null) await call('setBpm', { bpm });
      return call('play');
    }
  },
  {
    name: 'acompanhar',
    description: 'Monta uma progressão nas Cadências (com baixo e bateria) e toca. Atalho para setChords + playChords. Cifras separadas por espaço, ex.: "Am F C G7" ou "Dm7:2 G7:2 Cmaj7:4" (número = tempos).',
    inputSchema: {
      type: 'object',
      properties: {
        chords: { type: 'string', description: 'progressão, ex.: "Dm7 G7 Cmaj7"' },
        bpm: num('andamento', 40, 200),
        meter: { type: 'string', description: 'fórmula de compasso, ex.: "44", "34"' },
        style: { type: 'string', enum: ['hold', 'beat', 'arp'], description: 'como os acordes soam: sustentado, batida ou arpejo' },
        bass: { type: 'string', enum: ['off', 'root', 'rf'], description: 'baixo: desligado, fundamental, fundamental e quinta' },
        drums: { type: 'string', description: 'bateria de acompanhamento (veja chordDrums)' },
        loop: { type: 'boolean' }
      },
      required: ['chords']
    },
    run: async ({ chords, ...options }) => {
      const r = await call('setChords', { chords, options }); if (!r.ok) return r;
      const p = await call('playChords'); return { ...p, ...(r.aviso ? { aviso: r.aviso } : {}) };
    }
  }
];
const tools = [...composite, ...catalog.map(t => ({ name: t.name, description: `${t.description}${t.returns ? ' Retorna: ' + t.returns : ''}`, inputSchema: t.inputSchema }))];
const byName = new Map(tools.map(t => [t.name, t]));
const comp = new Map(composite.map(t => [t.name, t]));

const server = new Server({ name: 'fretta', version: '0.1.0' }, { capabilities: { tools: {} } });
server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: tools.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) }));
server.setRequestHandler(CallToolRequestSchema, async ({ params: { name, arguments: args } }) => {
  if (!byName.has(name)) return { isError: true, content: [{ type: 'text', text: `ferramenta desconhecida: ${name}` }] };
  try {
    const out = comp.has(name) ? await comp.get(name).run(args || {}) : await call(name, args || {});
    const bad = out && typeof out === 'object' && out.ok === false;
    return { isError: bad, content: [{ type: 'text', text: JSON.stringify(out, null, 2) }] };
  } catch (e) { return { isError: true, content: [{ type: 'text', text: e.message }] }; }
});
await server.connect(new StdioServerTransport());
log(`MCP pronto: ${tools.length} ferramentas`);
