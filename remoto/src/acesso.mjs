import { igual } from './segredo.mjs';

/* rodando nesta máquina (wrangler dev), e não publicado */
export const noMac = (url) => ['127.0.0.1', 'localhost', '[::1]'].includes(new URL(url).hostname);

/* Entram o app e o próprio Worker; localhost, só no Mac. Cliente MCP não manda origem: quem barra é o token. */
export function origemOk(req, env) {
  const o = req.headers.get('Origin');
  return !o || o === env.APP_ORIGEM || o === new URL(req.url).origin || (noMac(req.url) && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o));
}

/* código de pareamento: só no Mac, e sem código configurado ninguém entra */
export const codigoOk = (c, req, env) => noMac(req.url) && typeof c === 'string' && !!env.FRETTA_CODE && igual(c, env.FRETTA_CODE);

/* Limites aproximados, contados em cada ponto da Cloudflare: seguram abuso, não servem de cota exata. */
export const dentroDoLimite = async (limite, chave) => (await limite.limit({ key: chave })).success;
