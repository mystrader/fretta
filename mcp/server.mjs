#!/usr/bin/env node
/* Servidor MCP do Fretta.
   Claude/Inspector <--stdio--> este processo <--WebSocket (127.0.0.1)--> página do Fretta aberta (?mcp).
   Tudo que vai para stdout é protocolo MCP: logs só em stderr. */
import { readFileSync } from 'node:fs';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { WebSocketServer } from 'ws';

const PORT = Number(process.env.FRETTA_PORT || 8787);
const TIMEOUT = 8000;
const OK_ORIGINS = [/^https:\/\/mystrader\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/, /^null$/];
const log = (...a) => console.error('[fretta-mcp]', ...a);

/* ---- ponte com a página ---- */
let page = null, seq = 0;
const pending = new Map();
const wss = new WebSocketServer({ host: '127.0.0.1', port: PORT, verifyClient: ({ origin }) => !origin || OK_ORIGINS.some(r => r.test(origin)) });
wss.on('listening', () => log(`ponte em ws://127.0.0.1:${PORT}  (abra o Fretta com ?mcp)`));
wss.on('error', e => { log('erro na ponte:', e.message); if (e.code === 'EADDRINUSE') process.exit(1); });
wss.on('connection', ws => {
  if (page && page.readyState === 1) page.close();
  page = ws; log('página conectada');
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    const p = m && pending.get(m.id); if (!p) return;
    pending.delete(m.id); clearTimeout(p.t); m.ok ? p.res(m.result) : p.rej(new Error(m.error || 'erro na página'));
  });
  ws.on('close', () => { if (page === ws) { page = null; log('página desconectada'); } for (const [id, p] of pending) { clearTimeout(p.t); p.rej(new Error('a página desconectou')); pending.delete(id); } });
});
function call(name, args = {}) {
  return new Promise((res, rej) => {
    if (!page || page.readyState !== 1) return rej(new Error('O Fretta não está conectado. Abra https://mystrader.github.io/fretta/app/?mcp no navegador (ou a versão local com ?mcp) e tente de novo.'));
    const id = ++seq, t = setTimeout(() => { pending.delete(id); rej(new Error('a página não respondeu a tempo')); }, TIMEOUT);
    pending.set(id, { res, rej, t });
    page.send(JSON.stringify({ id, name, args }));
  });
}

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
