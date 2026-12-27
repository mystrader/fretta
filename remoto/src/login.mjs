/* Login com o Google (fluxo do servidor, com state, nonce e PKCE). O Google só diz quem é a pessoa: nada do token dele é guardado.
   /entrar manda ao Google; /callback confere a volta, abre a sessão na Ponte da pessoa e entrega o token do Fretta à página. */
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

const COOKIE = 'fretta_login', DEZ_MIN = 600;
export const aleatorio = () => randomBytes(32).toString('base64url');
export const resumo = (s) => createHash('sha256').update(s).digest('base64url');
const igual = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };

/* a Ponte é escolhida pelo `sub`, nunca pelo e-mail, que pode mudar de dono */
export const ponteDe = (env, sub) => env.PONTE.getByName('google:' + sub);

/* token e bilhete têm a forma <sub>.<segredo>: o sub acha a Ponte, e só ela sabe se o segredo vale */
export function separar(t) {
  const m = /^([\x21-\x7e]{1,255})\.([\w-]{43})$/.exec(t || '');
  return m && { sub: m[1], segredo: m[2] };
}

/* sem lista configurada, ninguém entra */
export const liberado = (email, env) => !!email && (env.EMAILS_LIBERADOS || '').toLowerCase().split(',').some(e => e.trim() === email.toLowerCase());

/* devolve o sub se o token vale; tirar o e-mail da lista derruba também quem já tinha entrado */
export async function quemE(token, env) {
  const t = separar(token); if (!t) return null;
  const email = await ponteDe(env, t.sub).sessao(t.segredo);
  return liberado(email, env) ? t.sub : null;
}

const cookie = (req, valor, idade) => `${COOKIE}=${valor}; Path=/callback; Max-Age=${idade}; HttpOnly; SameSite=Lax${new URL(req.url).protocol === 'https:' ? '; Secure' : ''}`;
const retorno = (req) => new URL('/callback', req.url).href;

export function entrar(req, env) {
  const state = aleatorio(), nonce = aleatorio(), verificador = aleatorio();
  const q = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID, redirect_uri: retorno(req), response_type: 'code', scope: 'openid email',
    state, nonce, code_challenge: resumo(verificador), code_challenge_method: 'S256', prompt: 'select_account'
  });
  return new Response(null, { status: 302, headers: { Location: 'https://accounts.google.com/o/oauth2/v2/auth?' + q, 'Set-Cookie': cookie(req, [state, nonce, verificador].join('.'), DEZ_MIN), 'Cache-Control': 'no-store' } });
}

function tela(req, status, texto, script = '') {
  const n = aleatorio();
  return new Response(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Fretta</title>
<style nonce="${n}">body{font:300 18px/1.5 system-ui,sans-serif;color:#1f3a68;display:grid;place-items:center;min-height:90vh;margin:0;padding:24px;text-align:center}</style>
<p>${texto}</p>${script && `<script nonce="${n}">${script}</script>`}</html>`, {
    status, headers: {
      'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'Set-Cookie': cookie(req, '', 0),
      'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${n}'; style-src 'nonce-${n}'; frame-ancestors 'none'; base-uri 'none'`
    }
  });
}

/* O id_token vem direto do Google por HTTPS, então a assinatura dispensa conferência; o conteúdo não. */
async function pessoa(req, env, code, nonce, code_verifier) {
  const r = await fetch(env.GOOGLE_TOKEN_URL, {
    method: 'POST',
    body: new URLSearchParams({ code, code_verifier, client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: retorno(req), grant_type: 'authorization_code' })
  });
  if (!r.ok) throw new Error('o Google recusou a troca do código: ' + r.status);
  const c = JSON.parse(Buffer.from((await r.json()).id_token.split('.')[1], 'base64url').toString());
  if (!['https://accounts.google.com', 'accounts.google.com'].includes(c.iss) || c.aud !== env.GOOGLE_CLIENT_ID || !(c.exp > Date.now() / 1000) || !igual(c.nonce, nonce) || typeof c.sub !== 'string' || !c.sub)
    throw new Error('id_token inválido');
  return c;
}

export async function callback(req, env) {
  const q = new URL(req.url).searchParams;
  const [state, nonce, verificador] = (new RegExp(`(?:^|; )${COOKIE}=([^;]+)`).exec(req.headers.get('Cookie') || '')?.[1] || '').split('.');
  if (!verificador || !igual(q.get('state'), state)) return tela(req, 400, 'Este login expirou. Feche a janela e tente de novo.');
  if (!q.get('code')) return tela(req, 400, 'Login cancelado. Pode fechar esta janela.');
  let c;
  try { c = await pessoa(req, env, q.get('code'), nonce, verificador); }
  catch (e) { console.error('login:', e.message); return tela(req, 502, 'O Google não confirmou o login. Feche a janela e tente de novo.'); }
  if (String(c.email_verified) !== 'true' || !liberado(c.email, env)) return tela(req, 403, 'Esta conta ainda não tem acesso ao Fretta com o Claude.');
  const token = `${c.sub}.${await ponteDe(env, c.sub).abrirSessao(c.email)}`;
  const js = (v) => JSON.stringify(v).replace(/</g, '\\u003c');
  return tela(req, 200, 'Login feito. Pode fechar esta janela.', `if(window.opener){window.opener.postMessage(${js({ fretta: 'login', token })}, ${js(env.APP_ORIGEM)});window.close()}`);
}
