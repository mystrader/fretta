/* MCP remoto do Fretta.
   Cliente MCP --HTTP /mcp--> Worker --> Durable Object "Ponte" <--WebSocket /ponte-- página do Fretta.
   Cada pessoa logada tem a própria Ponte. O código de pareamento segue só para uso no Mac, numa Ponte à parte ('dono'); publicado, ele não vale. */
import { insufficientScope } from '@cloudflare/workers-oauth-provider';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { INSTRUCOES, criarFerramentas } from '../../mcp/ferramentas.mjs';
import catalogo from '../../mcp/tools.json';
import { codigoOk, dentroDoLimite, noMac, origemOk } from './acesso.mjs';
import { liberado } from './google.mjs';
import { entrar, ponteDe, quemE, separar, terminarLogin, voltaDaPagina } from './login.mjs';
import { passagem } from './tela.mjs';
import { ESCOPO, authorize, provedor, voltaDoOAuth } from './oauth.mjs';

export { Ponte } from './ponte.mjs';

const doDono = (env) => env.PONTE.getByName('dono');
const bearer = (req) => /^Bearer (.+)$/i.exec(req.headers.get('Authorization') || '')?.[1];
const erro = (status, msg, headers) => Response.json({ error: msg }, { status, headers });
/* só no remoto: o servidor local tem uma página só */
const DE_APARELHO = [
  { name: 'aparelhos', description: 'Lista os aparelhos com o Fretta aberto e conectado, e em qual deles os pedidos tocam.', inputSchema: { type: 'object', properties: {} } },
  { name: 'usarAparelho', description: 'Escolhe em qual aparelho o Fretta toca (Mac, iPhone...). "automático" volta ao último que conectou.', inputSchema: { type: 'object', properties: { nome: { type: 'string', description: 'nome como aparece em aparelhos, ou "automático"' } }, required: ['nome'] } }
];
const texto = (r) => ({ isError: r.ok === false, content: [{ type: 'text', text: r.ok === false ? r.error : JSON.stringify(r) }] });
const demais = () => erro(429, 'chamadas demais; espere um minuto', { 'Retry-After': '60' });

async function mcp(req, ponte) {
  if (req.method !== 'POST') return erro(405, 'use POST', { Allow: 'POST' });   /* sem sessão: não há fluxo SSE para abrir nem encerrar */
  const { tools, run } = criarFerramentas(catalogo, async (nome, args) => {
    const r = await ponte.chamar(nome, args);
    if (!r.ok) throw new Error(r.error);
    return r.result;
  });
  const server = new Server({ name: 'fretta', version: '0.7.0' }, { capabilities: { tools: {} }, instructions: INSTRUCOES + '\n- Vários aparelhos com o Fretta aberto: aparelhos lista, usarAparelho escolhe onde o som sai.' });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: [...tools, ...DE_APARELHO] }));
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    if (params.name === 'aparelhos') return texto({ aparelhos: await ponte.listarAparelhos() });
    if (params.name === 'usarAparelho') return texto(await ponte.usarAparelho(String(params.arguments?.nome ?? '')));
    return run(params.name, params.arguments);
  });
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
  async fetch(req, env, ctx) {
    if (!ctx.auth.scope.includes(ESCOPO)) return insufficientScope(ctx.auth, [ESCOPO]);
    if (!liberado(ctx.props.email, env)) return erro(403, 'conta sem acesso');
    if (!await dentroDoLimite(env.POR_USUARIO, ctx.props.sub)) return demais();
    return mcp(req, ponteDe(env, ctx.props.sub));
  }
};

const resto = {
  async fetch(req, env) {
    const { pathname, searchParams } = new URL(req.url), get = req.method === 'GET';
    if (pathname === '/authorize') return authorize(req, env);
    if (pathname === '/callback' && get) return passagem(['state', 'code', 'error'].filter(k => searchParams.has(k)).map(k => [k, searchParams.get(k)]));
    if (pathname === '/callback' && req.method === 'POST') {
      if (req.headers.get('Origin') !== new URL(req.url).origin) return erro(403, 'origem não permitida');
      const volta = new Request(new URL('/callback?' + new URLSearchParams(await req.formData()), req.url), { headers: { Cookie: req.headers.get('Cookie') || '' } });
      return voltaDaPagina(volta) ? terminarLogin(volta, env) : voltaDoOAuth(volta, env);
    }
    if (pathname === '/entrar' && get) return entrar(req, env);
    if (pathname === '/bilhete' || pathname === '/sair') return daPagina(req, env, pathname === '/sair');
    if (pathname === '/ponte') {
      if (req.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return erro(426, 'use WebSocket');
      if (!searchParams.has('b') && noMac(req.url)) return doDono(env).fetch(req);
      const b = separar(searchParams.get('b'));
      return b ? ponteDe(env, b.sub).fetch(req) : erro(401, 'bilhete inválido ou vencido');
    }
    return erro(404, 'não encontrado');
  }
};

export default {
  async fetch(req, env, ctx) {
    const { origin, pathname } = new URL(req.url);
    if (!origemOk(req, env)) return erro(403, 'origem não permitida');
    if (pathname === '/mcp' && codigoOk(bearer(req), req, env)) return mcp(req, doDono(env));
    /* /mcp fica fora do limite por IP: os clientes do Claude chegam todos dos mesmos endereços */
    if (pathname !== '/mcp' && !await dentroDoLimite(env.POR_IP, `${req.headers.get('CF-Connecting-IP')} ${req.method} ${pathname}`)) return demais();
    return provedor(origin, mcpDaPessoa, resto).fetch(req, env, ctx);
  }
};
