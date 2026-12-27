/* OAuth do /mcp: o Worker é o servidor de autorização para o cliente (Claude, Inspector) e usa o Google só para saber quem é a pessoa.
   /authorize pede consentimento → Google → /callback emite o código para o cliente. */
import { AuthorizationError, CimdFetchError, OAuthProvider, authorizationErrorRedirect } from '@cloudflare/workers-oauth-provider';
import { enderecoGoogle, liberado, pessoa } from './google.mjs';
import { aleatorio } from './segredo.mjs';
import { aviso, escapa, tela } from './tela.mjs';

export const ESCOPO = 'fretta';
const vai = (headers, destino) => { headers.set('Location', destino); return new Response(null, { status: 302, headers }); };

/* O endereço público entra na configuração, e só se sabe qual é na chamada. Um provedor por origem, reaproveitado. */
const provedores = new Map();
export function provedor(origem, apiHandler, defaultHandler) {
  if (!provedores.has(origem)) provedores.set(origem, new OAuthProvider({
    apiRoute: '/mcp', apiHandler, defaultHandler,
    authorizeEndpoint: '/authorize', tokenEndpoint: '/oauth/token',
    clientRegistrationEndpoint: '/oauth/register', clientIdMetadataDocumentEnabled: true,
    scopesSupported: [ESCOPO, 'offline_access'], requiredScopes: [ESCOPO],
    resourceMetadata: { resource: origem + '/mcp', authorization_servers: [origem], resource_name: 'Fretta' }
  }));
  return provedores.get(origem);
}

const consentimento = (d, handle) => `<h1>${escapa(d.clientName)} quer usar o seu Fretta</h1>
<p>Ele vai poder tocar, parar e mudar acordes, escalas e bateria no Fretta aberto no seu navegador.</p>
<div class="cx"><p>${d.clientDomain ? `Publicado por <b>${escapa(d.clientDomain)}</b>.` : 'O nome foi informado pelo próprio aplicativo e não foi verificado.'}</p>
<p>O acesso vai para <b>${escapa(d.redirectHost)}</b>${d.redirectIsLoopback ? ', um programa neste computador. Continue só se foi você que começou agora.' : '.'}</p></div>
<form method="post" action="/authorize"><input type="hidden" name="handle" value="${escapa(handle)}">
<button name="decisao" value="nao"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>Negar</button>
<button name="decisao" value="sim"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.500l3.500 3.500L13 4.500"/></svg>Permitir</button></form>`;

async function autorizar(req, env) {
  const oauth = env.OAUTH_PROVIDER;
  if (req.method === 'GET') {
    const pedido = await oauth.parseAuthRequest(req), d = await oauth.describeConsent(pedido), c = await oauth.beginConsent(pedido);
    return tela(200, consentimento(d, c.handle), { headers: c.headers });
  }
  if (req.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'GET, POST' } });
  const f = await req.formData(), handle = String(f.get('handle'));
  if (f.get('decisao') !== 'sim') { const n = await oauth.denyConsent(req, handle); return new Response(null, { status: 302, headers: n.headers }); }
  const ok = await oauth.approveConsent(req, handle, { scope: [ESCOPO] });
  const nonce = aleatorio(), verificador = aleatorio();
  const { state, headers } = await oauth.beginUpstream(ok.request, { data: { nonce, verificador }, headers: ok.headers });
  return vai(headers, enderecoGoogle(req, env, { state, nonce, verificador }));
}

async function voltar(req, env) {
  const oauth = env.OAUTH_PROVIDER, { request, data, headers } = await oauth.finishUpstream(req);
  if (!new URL(req.url).searchParams.get('code')) return vai(headers, authorizationErrorRedirect(request, 'access_denied'));
  let p;
  try { p = await pessoa(req, env, data); }
  catch (e) { console.error('oauth:', e.message); return aviso(502, 'O Google não confirmou o login', 'Volte ao aplicativo e tente de novo.', { headers }); }
  if (!liberado(p.email, env)) return aviso(403, 'Conta sem acesso', 'Esta conta ainda não pode usar o Fretta com o Claude.', { headers });
  const { redirectTo } = await oauth.completeAuthorization({ request, userId: p.sub, metadata: {}, scope: request.scope, props: p });
  return vai(headers, redirectTo);
}

/* só volta ao cliente quando a biblioteca já conferiu o endereço dele; senão o erro fica na tela */
const comErros = (f) => async (req, env) => {
  try { return await f(req, env); }
  catch (e) {
    if (e instanceof AuthorizationError && e.redirectTo) return Response.redirect(e.redirectTo, 302);
    if (e instanceof AuthorizationError || e instanceof CimdFetchError) return aviso(400, 'Pedido inválido ou vencido', 'Volte ao aplicativo e comece de novo.');
    throw e;
  }
};
export const authorize = comErros(autorizar), voltaDoOAuth = comErros(voltar);
