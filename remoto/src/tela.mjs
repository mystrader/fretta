/* Telas do Worker: login da página e consentimento. Nada vem de fora do arquivo, e a CSP só aceita o que tem o nonce. */
import { aleatorio } from './segredo.mjs';

export const escapa = (v) => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

const ESTILO = `:root{color-scheme:light dark;--bg:#e6e7e9;--surf:#fff;--ink:#15171b;--muted:#5d626b;--pri:#1f3a68;--onpri:#fff;--soft:#f1f3f7}
@media(prefers-color-scheme:dark){:root{--bg:#121316;--surf:#1c1e23;--ink:#e9ebee;--muted:#a3abb6;--pri:#a9c1ec;--onpri:#101a2e;--soft:#262930}}
*{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:20px;background:var(--bg);color:var(--ink);font:300 16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
main{width:min(420px,100%);padding:28px;border-radius:24px;background:var(--surf)}h1{margin:0 0 8px;font-size:24px;font-weight:300;line-height:1.25;letter-spacing:-.02em;overflow-wrap:anywhere}
p{margin:0 0 14px;color:var(--muted)}b{font-weight:500;color:var(--ink);overflow-wrap:anywhere}.cx{padding:14px 16px;border-radius:16px;background:var(--soft)}.cx p:last-child{margin:0}
form{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}button{flex:1 1 140px;min-height:46px;display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:14px;border:1.5px solid var(--pri);background:transparent;color:var(--pri);font:400 16px system-ui,-apple-system,"Segoe UI",sans-serif;cursor:pointer}
button[value=sim]{background:var(--pri);color:var(--onpri)}button:focus-visible{outline:2px solid var(--ink);outline-offset:3px}svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}`;

export function tela(status, corpo, { script = '', headers = new Headers() } = {}) {
  const n = aleatorio();
  headers.set('Content-Type', 'text/html; charset=utf-8');
  headers.set('Cache-Control', 'no-store');
  headers.set('Referrer-Policy', 'same-origin');   /* com no-referrer o formulário mandaria Origin: null */
  /* sem form-action: ele também barraria o redirecionamento ao Google depois do formulário */
  headers.set('Content-Security-Policy', `default-src 'none'; script-src 'nonce-${n}'; style-src 'nonce-${n}'; base-uri 'none'; frame-ancestors 'none'`);
  return new Response(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fretta</title><style nonce="${n}">${ESTILO}</style><main>${corpo}</main>${script && `<script nonce="${n}">${script}</script>`}</html>`, { status, headers });
}
/* A volta do Google só mostra esta página, que reenvia os dados por POST. Assim o navegador pode carregar o endereço
   mais de uma vez (pré-carregar, recarregar) sem gastar o login, que só vale uma. */
export const passagem = (campos) => tela(200, `<h1>Concluindo o login</h1><form method="post" action="/callback">${campos.map(([k, v]) => `<input type="hidden" name="${k}" value="${escapa(v)}">`).join('')}<noscript><button value="sim">Continuar</button></noscript></form>`,
  { script: "const vai=()=>document.forms[0].submit();document.prerendering?document.addEventListener('prerenderingchange',vai,{once:true}):vai()" });

export const aviso = (status, titulo, texto, op) => tela(status, `<h1>${escapa(titulo)}</h1><p>${escapa(texto)}</p>`, op);
