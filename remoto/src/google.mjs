/* O Google só diz quem é a pessoa: nada do token dele é guardado. Usado pelo login da página e pelo OAuth do /mcp. */
import { igual, resumo } from './segredo.mjs';

const retorno = (req) => new URL('/callback', req.url).href;

export const enderecoGoogle = (req, env, { state, nonce, verificador }) => 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
  client_id: env.GOOGLE_CLIENT_ID, redirect_uri: retorno(req), response_type: 'code', scope: 'openid email',
  state, nonce, code_challenge: resumo(verificador), code_challenge_method: 'S256', prompt: 'select_account'
});

/* Devolve {sub, email}, com email null se não foi verificado. O id_token vem direto do Google por HTTPS, então a assinatura dispensa conferência; o conteúdo não. */
export async function pessoa(req, env, { nonce, verificador }) {
  const r = await fetch(env.GOOGLE_TOKEN_URL, {
    method: 'POST',
    body: new URLSearchParams({ code: new URL(req.url).searchParams.get('code'), code_verifier: verificador, client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: retorno(req), grant_type: 'authorization_code' })
  });
  if (!r.ok) throw new Error('o Google recusou a troca do código: ' + r.status);
  const c = JSON.parse(Buffer.from((await r.json()).id_token.split('.')[1], 'base64url').toString());
  if (!['https://accounts.google.com', 'accounts.google.com'].includes(c.iss) || c.aud !== env.GOOGLE_CLIENT_ID || !(c.exp > Date.now() / 1000) || !igual(c.nonce, nonce) || typeof c.sub !== 'string' || !c.sub)
    throw new Error('id_token inválido');
  return { sub: c.sub, email: String(c.email_verified) === 'true' ? c.email : null };
}

/* sem lista configurada, ninguém entra */
export const liberado = (email, env) => !!email && (env.EMAILS_LIBERADOS || '').toLowerCase().split(',').some(e => e.trim() === email.toLowerCase());
