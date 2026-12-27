/* MCP remoto do Fretta.
   Cliente MCP --HTTP /mcp--> Worker --> Durable Object "Ponte" <--WebSocket /ponte-- página do Fretta.
   Cada pessoa logada tem a própria Ponte. O código de pareamento segue só para uso no Mac, numa Ponte à parte ('dono'); sem FRETTA_CODE ele não existe. */
import { insufficientScope } from '@cloudflare/workers-oauth-provider';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { criarFerramentas } from '../../mcp/ferramentas.mjs';
import catalogo from '../../mcp/tools.json';
import { codigoOk, origemOk } from './acesso.mjs';
import { liberado } from './google.mjs';
import { entrar, ponteDe, quemE, separar, terminarLogin, voltaDaPagina } from './login.mjs';
import { ESCOPO, authorize, provedor, voltaDoOAuth } from './oauth.mjs';

export { Ponte } from './ponte.mjs';

const doDono = (env) => env.PONTE.getByName('dono');
const bearer = (req) => /^Bearer (.+)$/i.exec(req.headers.get('Authorization') || '')?.[1];
const erro = (status, msg, headers) => Response.json({ error: msg }, { status, headers });

async function mcp(req, ponte) {
  if (req.method !== 'POST') return erro(405, 'use POST', { Allow: 'POST' });   /* sem sessão: não há fluxo SSE para abrir nem encerrar */
  const { tools, run } = criarFerramentas(catalogo, async (nome, args) => {
    const r = await ponte.chamar(nome, args);
    if (!r.ok) throw new Error(r.error);
    return r.result;
  });
  const server = new Server({ name: 'fretta', version: '0.4.0' }, { capabilities: { tools: {} } });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools }));
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => run(params.name, params.arguments));
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await server.connect(transport);
  return transport.handleRequest(req);
}

/* /bilhete e /sair, chamados pelo app: a página troca o token por um bilhete a cada conexão, para o token não aparecer no endereço do WebSocket */
async function daPagina(req, env, sair) {
  const cors = { 'Access-Control-Allow-Origin': req.headers.get('Origin') || env.APP_ORIGEM, Vary: 'Origin', 'Cache-Control': 'no-store' };
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Authorization' } });
  if (req.method !== 'POST') return erro(405, 'use POST', { ...cors, Allow: 'POST' });
  if (sair) {
    const t = separar(bearer(req));
    if (t) await ponteDe(env, t.sub).fecharSessao(t.segredo);
    return new Response(null, { status: 204, headers: cors });
  }
  const sub = await quemE(bearer(req), env);
  if (!sub) return erro(401, 'faça login de novo', cors);
  return Response.json({ bilhete: `${sub}.${await ponteDe(env, sub).criarBilhete()}` }, { headers: cors });
}

/* /mcp com o token do OAuth já conferido. A lista é relida a cada chamada: tirar o e-mail corta o acesso na hora. */
const mcpDaPessoa = {
  fetch(req, env, ctx) {
    if (!ctx.auth.scope.includes(ESCOPO)) return insufficientScope(ctx.auth, [ESCOPO]);
    if (!liberado(ctx.props.email, env)) return erro(403, 'conta sem acesso');
    return mcp(req, ponteDe(env, ctx.props.sub));
  }
};

const resto = {
  async fetch(req, env) {
    const { pathname, searchParams } = new URL(req.url), get = req.method === 'GET';
    if (pathname === '/authorize') return authorize(req, env);
    if (pathname === '/callback' && get) return voltaDaPagina(req) ? terminarLogin(req, env) : voltaDoOAuth(req, env);
    if (pathname === '/entrar' && get) return entrar(req, env);
    if (pathname === '/bilhete' || pathname === '/sair') return daPagina(req, env, pathname === '/sair');
    if (pathname === '/ponte') {
      if (req.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return erro(426, 'use WebSocket');
      if (!searchParams.has('b')) return doDono(env).fetch(req);
      const b = separar(searchParams.get('b'));
      return b ? ponteDe(env, b.sub).fetch(req) : erro(401, 'bilhete inválido ou vencido');
    }
    return erro(404, 'não encontrado');
  }
};

export default {
  fetch(req, env, ctx) {
    const { origin, pathname } = new URL(req.url), quem = req.headers.get('Origin');
    if (quem !== origin && !origemOk(quem)) return erro(403, 'origem não permitida');
    if (pathname === '/mcp' && codigoOk(bearer(req), env.FRETTA_CODE)) return mcp(req, doDono(env));
    return provedor(origin, mcpDaPessoa, resto).fetch(req, env, ctx);
  }
};
