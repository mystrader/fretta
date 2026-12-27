/* Login da página (janela aberta pelo app). /entrar manda ao Google; a volta abre a sessão na Ponte da pessoa e entrega o token ao app. */
import { enderecoGoogle, liberado, pessoa } from './google.mjs';
import { aleatorio, igual } from './segredo.mjs';
import { aviso } from './tela.mjs';

const COOKIE = 'fretta_login', DEZ_MIN = 600, MARCA = 'app-';   /* a marca no state separa este login do OAuth do /mcp, que usa o mesmo /callback */

/* a Ponte é escolhida pelo `sub`, nunca pelo e-mail, que pode mudar de dono */
export const ponteDe = (env, sub) => env.PONTE.getByName('google:' + sub);

/* token e bilhete têm a forma <sub>.<segredo>: o sub acha a Ponte, e só ela sabe se o segredo vale */
export function separar(t) {
  const m = /^([\x21-\x7e]{1,255})\.([\w-]{43})$/.exec(t || '');
  return m && { sub: m[1], segredo: m[2] };
}

/* devolve o sub se o token vale; tirar o e-mail da lista derruba também quem já tinha entrado */
export async function quemE(token, env) {
  const t = separar(token); if (!t) return null;
  const email = await ponteDe(env, t.sub).sessao(t.segredo);
  return liberado(email, env) ? t.sub : null;
}

/* um cookie por tentativa, para dois logins abertos não se atrapalharem */
const nome = (state) => COOKIE + '_' + (state || '').replace(/[^\w-]/g, '').slice(MARCA.length, MARCA.length + 16);
const cookie = (req, state, valor, idade) => `${nome(state)}=${valor}; Path=/callback; Max-Age=${idade}; HttpOnly; SameSite=Lax${new URL(req.url).protocol === 'https:' ? '; Secure' : ''}`;

export function entrar(req, env) {
  const state = MARCA + aleatorio(), nonce = aleatorio(), verificador = aleatorio();
  return new Response(null, { status: 302, headers: { Location: enderecoGoogle(req, env, { state, nonce, verificador }), 'Set-Cookie': cookie(req, state, [state, nonce, verificador].join('.'), DEZ_MIN), 'Cache-Control': 'no-store' } });
}

export const voltaDaPagina = (req) => (new URL(req.url).searchParams.get('state') || '').startsWith(MARCA);

export async function terminarLogin(req, env) {
  const q = new URL(req.url).searchParams, op = () => ({ headers: new Headers({ 'Set-Cookie': cookie(req, q.get('state'), '', 0) }) });
  const [state, nonce, verificador] = (new RegExp(`(?:^|; )${nome(q.get('state'))}=([^;]+)`).exec(req.headers.get('Cookie') || '')?.[1] || '').split('.');
  if (!verificador || !igual(q.get('state'), state)) console.warn('login: sem cookie desta tentativa');
  if (!verificador || !igual(q.get('state'), state)) return aviso(400, 'Este login expirou', 'Feche a janela e tente de novo.', op());
  if (!q.get('code')) return aviso(400, 'Login cancelado', 'Pode fechar esta janela.', op());
  let p;
  try { p = await pessoa(req, env, { nonce, verificador }); }
  catch (e) { console.error('login:', e.message); return aviso(502, 'O Google não confirmou o login', 'Feche a janela e tente de novo.', op()); }
  if (!liberado(p.email, env)) return aviso(403, 'Conta sem acesso', 'Esta conta ainda não pode usar o Fretta com o Claude.', op());
  const token = `${p.sub}.${await ponteDe(env, p.sub).abrirSessao(p.email)}`;
  const js = (v) => JSON.stringify(v).replace(/</g, '\\u003c');
  return aviso(200, 'Login feito', 'Pode fechar esta janela.', { ...op(), script: `if(window.opener){window.opener.postMessage(${js({ fretta: 'login', token })}, ${js(env.APP_ORIGEM)});window.close()}else document.querySelector('p').textContent='Se o Fretta não conectou, abra o login pelo botão do app, no navegador.'` });
}
