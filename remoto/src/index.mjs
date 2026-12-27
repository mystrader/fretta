/* MCP remoto do Fretta.
   Cliente MCP --HTTP /mcp--> Worker --> Durable Object "Ponte" <--WebSocket /ponte-- página do Fretta.
   Por enquanto um dono só, com o mesmo código de pareamento do servidor local; o login troca isso por uma Ponte por usuário. */
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { criarFerramentas } from '../../mcp/ferramentas.mjs';
import catalogo from '../../mcp/tools.json';
import { codigoOk, origemOk } from './acesso.mjs';

export { Ponte } from './ponte.mjs';

const ponte = (env) => env.PONTE.getByName('dono');
const erro = (status, msg, headers) => Response.json({ error: msg }, { status, headers });

async function mcp(req, env) {
  const m = /^Bearer (.+)$/i.exec(req.headers.get('Authorization') || '');
  if (!m || !codigoOk(m[1], env.FRETTA_CODE)) return erro(401, 'código ausente ou errado', { 'WWW-Authenticate': 'Bearer' });
  if (req.method !== 'POST') return erro(405, 'use POST', { Allow: 'POST' });   /* sem sessão: não há fluxo SSE para abrir nem encerrar */
  const { tools, run } = criarFerramentas(catalogo, async (nome, args) => {
    const r = await ponte(env).chamar(nome, args);
    if (!r.ok) throw new Error(r.error);
    return r.result;
  });
  const server = new Server({ name: 'fretta', version: '0.1.0' }, { capabilities: { tools: {} } });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools }));
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => run(params.name, params.arguments));
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await server.connect(transport);
  return transport.handleRequest(req);
}

export default {
  async fetch(req, env) {
    const { pathname } = new URL(req.url);
    if (!origemOk(req.headers.get('Origin'))) return erro(403, 'origem não permitida');
    if (pathname === '/mcp') return mcp(req, env);
    if (pathname === '/ponte') {
      if (req.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return erro(426, 'use WebSocket');
      return ponte(env).fetch(req);
    }
    return erro(404, 'não encontrado');
  }
};
