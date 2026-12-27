/* MCP remoto do Fretta.
   Cliente MCP --HTTP /mcp--> Worker --> Durable Object "Ponte" <--WebSocket /ponte-- página do Fretta.
   Cada pessoa logada tem a própria Ponte. O código de pareamento segue só para uso no Mac, numa Ponte à parte ('dono'); sem FRETTA_CODE ele não existe. */
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { criarFerramentas } from '../../mcp/ferramentas.mjs';
import catalogo from '../../mcp/tools.json';
import { codigoOk, origemOk } from './acesso.mjs';
import { callback, entrar, ponteDe, quemE, separar } from './login.mjs';

export { Ponte } from './ponte.mjs';

const doDono = (env) => env.PONTE.getByName('dono');
const bearer = (req) => /^Bearer (.+)$/i.exec(req.headers.get('Authorization') || '')?.[1];
const erro = (status, msg, headers) => Response.json({ error: msg }, { status, headers });

async function mcp(req, env) {
  const token = bearer(req), dono = codigoOk(token, env.FRETTA_CODE), sub = dono ? null : await quemE(token, env);
  if (!dono && !sub) return erro(401, 'acesso ausente ou inválido', { 'WWW-Authenticate': 'Bearer' });
  const ponte = dono ? doDono(env) : ponteDe(env, sub);
  if (req.method !== 'POST') return erro(405, 'use POST', { Allow: 'POST' });   /* sem sessão: não há fluxo SSE para abrir nem encerrar */
  const { tools, run } = criarFerramentas(catalogo, async (nome, args) => {
    const r = await ponte.chamar(nome, args);
    if (!r.ok) throw new Error(r.error);
    return r.result;
  });
  const server = new Server({ name: 'fretta', version: '0.2.0' }, { capabilities: { tools: {} } });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools }));
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => run(params.name, params.arguments));
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await server.connect(transport);
  return transport.handleRequest(req);
}

/* a página troca o token por um bilhete a cada conexão, para o token não aparecer no endereço do WebSocket */
async function bilhete(req, env) {
  const cors = { 'Access-Control-Allow-Origin': req.headers.get('Origin') || env.APP_ORIGEM, Vary: 'Origin', 'Cache-Control': 'no-store' };
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Authorization' } });
  if (req.method !== 'POST') return erro(405, 'use POST', { ...cors, Allow: 'POST' });
  const sub = await quemE(bearer(req), env);
  if (!sub) return erro(401, 'faça login de novo', cors);
  return Response.json({ bilhete: `${sub}.${await ponteDe(env, sub).criarBilhete()}` }, { headers: cors });
}

export default {
  async fetch(req, env) {
    const { pathname, searchParams } = new URL(req.url);
    if (!origemOk(req.headers.get('Origin'))) return erro(403, 'origem não permitida');
    if (pathname === '/mcp') return mcp(req, env);
    if (pathname === '/entrar' && req.method === 'GET') return entrar(req, env);
    if (pathname === '/callback' && req.method === 'GET') return callback(req, env);
    if (pathname === '/bilhete') return bilhete(req, env);
    if (pathname === '/ponte') {
      if (req.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return erro(426, 'use WebSocket');
      if (!searchParams.has('b')) return doDono(env).fetch(req);
      const b = separar(searchParams.get('b'));
      return b ? ponteDe(env, b.sub).fetch(req) : erro(401, 'bilhete inválido ou vencido');
    }
    return erro(404, 'não encontrado');
  }
};
