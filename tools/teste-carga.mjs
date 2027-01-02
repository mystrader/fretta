/* Carga do app por módulos (portfólio, etapa 3, passo 1): abre sem erro, cada arquivo de código é pedido uma vez só,
   os window.* do contrato existem (o ponte.js avisa no console quando falta algum) e, depois da primeira visita,
   o app abre offline e sem erro (confere que o import map e o SHELL do sw.js estão iguais de verdade).
   FRETTA_APP=<pasta>/ testa outra cópia do app. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = process.env.FRETTA_APP ? pathToFileURL(process.env.FRETTA_APP) : new URL('../app/', import.meta.url);
const TIPOS = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };
const pedidos = [];
const daPagina = [];
const servidor = createServer(async (req, res) => {
  pedidos.push(req.url);
  const caminho = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
  try {
    const corpo = await readFile(new URL(caminho, RAIZ));
    res.writeHead(200, { 'content-type': TIPOS[caminho.split('.').pop()] || 'application/octet-stream' }); res.end(corpo);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${servidor.address().port}/`;

let falhas = 0;
const conferir = (nome, ok, detalhe = '') => { if (!ok) falhas++; console.log((ok ? 'ok       ' : 'REPROVOU ') + nome + (detalhe ? ' · ' + detalhe : '')); };

const navegador = await chromium.launch();
const contexto = await navegador.newContext({ viewport: { width: 1280, height: 900 } });
const pagina = await contexto.newPage();
let offline = false;
pagina.on('request', (r) => { if (!offline) daPagina.push(r.url()); });
const erros = [];
pagina.on('pageerror', (e) => erros.push((offline ? '[offline] ' : '') + e.stack.split('\n').slice(0, 3).join(' | ')));
pagina.on('console', (m) => { if (m.type() === 'error' && !/ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(m.text())) erros.push((offline ? '[offline] ' : '') + m.text()); });

const pronto = () => pagina.waitForFunction(() => window.FrettaAPI && window.Plan && window.Tun && window.Voz && window.FrettaAba, null, { timeout: 15000 });

/* 1. primeira visita (só o que a página pede; o service worker baixa o SHELL por conta própria) */
await pagina.goto(base); await pronto(); await pagina.waitForTimeout(1500);
const vez = {};
for (const u of daPagina.filter((u) => /\.js(\?|$)/.test(u))) vez[u] = (vez[u] || 0) + 1;
const repetidos = Object.entries(vez).filter(([, n]) => n > 1).map(([u]) => u);
conferir('cada .js é pedido uma vez só (nenhum módulo carregado em duplicidade)', !repetidos.length, repetidos.join(', '));
conferir('abre na aba Início e a API do Claude responde', (await pagina.evaluate(() => document.body.dataset.tab === 'home' && window.FrettaAPI.describe().length > 40)));
conferir('sem erro de página nem do console na primeira visita', !erros.length, erros.join(' // '));

/* 2. offline: o service worker guarda o SHELL, recarrega sem rede */
await pagina.evaluate(() => navigator.serviceWorker.ready.then(() => 0));
await pagina.reload(); await pronto();
const guardados = await pagina.evaluate(async () => (await Promise.all((await caches.keys()).filter((k) => k.startsWith('fretta-v')).map(async (k) => (await (await caches.open(k)).keys()).map((r) => r.url)))).flat());
conferir('service worker guardou app.js e ponte.js com o ?v= do import map', ['/js/app.js?v=', '/js/ponte.js?v='].every((p) => guardados.some((u) => u.includes(p))), guardados.filter((u) => /\/js\/(app|ponte)\.js/.test(u)).join(', '));
offline = true; await contexto.setOffline(true);
await pagina.reload({ waitUntil: 'domcontentloaded' }); await pronto().catch(() => {}); await pagina.waitForTimeout(1500);
const aberto = await pagina.evaluate(() => !!(window.FrettaAPI && window.Plan && document.body.dataset.tab));
conferir('abre offline depois da primeira visita', aberto);
conferir('sem erro offline', !erros.some((e) => e.startsWith('[offline]')), erros.filter((e) => e.startsWith('[offline]')).join(' // '));

await navegador.close(); servidor.close();
console.log(falhas ? `\n${falhas} falha(s).` : '\nTudo certo.');
process.exit(falhas ? 1 : 0);
