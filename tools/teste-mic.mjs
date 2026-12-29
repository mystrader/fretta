/* Confere a captura do microfone (Voz.abre, grava, fecha, analisa) no app, com um microfone simulado.
   Uso: NODE_PATH=$(npm root -g) node tools/teste-mic.mjs   (precisa do Playwright com o Chromium) */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { SR, INICIO, canta } from './voz-sintetica.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = new URL('../app/', import.meta.url);
const TIPOS = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png', jpg: 'image/jpeg' };
const servidor = createServer(async (req, res) => {
  const caminho = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
  try {
    const corpo = await readFile(new URL(caminho, RAIZ));
    res.writeHead(200, { 'content-type': TIPOS[caminho.split('.').pop()] || 'application/octet-stream' }); res.end(corpo);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${servidor.address().port}/`;

let falhas = 0;
const conferir = (nome, ok, detalhe = '') => { if (!ok) falhas++; console.log((ok ? 'ok       ' : 'REPROVOU ') + nome + (detalhe ? ' · ' + detalhe : '')); };

const navegador = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const pagina = await navegador.newPage();
const errosDaPagina = [];
pagina.on('pageerror', (e) => errosDaPagina.push(e.message));
await pagina.goto(url);
await pagina.waitForFunction(() => window.Voz && window.Tun);

/* o microfone vira um nó de áudio: o que tocar nele é o que o app "ouve" */
await pagina.evaluate((sr) => {
  window.__ctx = new AudioContext({ sampleRate: sr });
  window.__dest = __ctx.createMediaStreamDestination();
  window.__faixas = [];
  window.__getUserMedia = async () => { const s = __dest.stream.clone(); __faixas.push(...s.getTracks()); return s; };
  navigator.mediaDevices.getUserMedia = __getUserMedia;
}, SR);

/* atraso do próprio microfone simulado, medido com um pulso. É o papel do atraso de entrada, que o app desconta à parte */
const caminho = await pagina.evaluate(async () => {
  const buf = __ctx.createBuffer(1, 4800, __ctx.sampleRate); buf.getChannelData(0).fill(0.5);
  await Voz.abre(__ctx); Voz.grava();
  const f = __ctx.createBufferSource(); f.buffer = buf; f.connect(__dest);
  const quando = __ctx.currentTime + 0.3; f.start(quando);
  await new Promise((ok) => setTimeout(ok, 800));
  const g = Voz.fecha(), i = g.amostras.findIndex((v) => Math.abs(v) > 0.05);
  return g.t0 + i / g.sr - quando;
});
console.log(`Atraso do microfone simulado: ${(caminho * 1000).toFixed(1)} ms\n`);

/* 1) hora da primeira nota */
const voz = Array.from(canta([57, 59, 61, 62], 0.75));
for (let volta = 1; volta <= 3; volta++) {
  const r = await pagina.evaluate(async ({ voz, inicio }) => {
    const buf = __ctx.createBuffer(1, voz.length, __ctx.sampleRate); buf.getChannelData(0).set(voz);
    await Voz.abre(__ctx); Voz.grava();
    const fonte = __ctx.createBufferSource(); fonte.buffer = buf; fonte.connect(__dest);
    const quando = __ctx.currentTime + 0.3;
    fonte.start(quando);
    await new Promise((ok) => { fonte.onended = () => setTimeout(ok, 200); });
    const g = Voz.fecha();
    let voltas = 0; const marca = setInterval(() => voltas++, 0);
    const antes = performance.now(), notas = await Voz.analisa(g, Tun.yin);
    clearInterval(marca);
    return { notas, esperado: quando + inicio, voltas, ms: Math.round(performance.now() - antes), seg: g.amostras.length / g.sr };
  }, { voz, inicio: INICIO });
  const bruto = r.notas.length ? (r.notas[0].t - r.esperado) * 1000 : NaN, erro = bruto - caminho * 1000;
  conferir(`Volta ${volta}: hora da primeira nota (até 20 ms)`, Math.abs(erro) <= 20, `erro ${erro.toFixed(1)} ms (bruto ${bruto.toFixed(1)})`);
  conferir(`Volta ${volta}: alturas`, r.notas.map((n) => n.m).join() === '57,59,61,62', r.notas.map((n) => n.m).join());
  if (volta === 1) conferir('Análise em pedaços deixa a tela respirar', r.voltas > 3, `${r.seg.toFixed(1)} s analisados em ${r.ms} ms, ${r.voltas} pausas`);
}

/* 2) fechar solta o microfone */
conferir('Faixas do microfone paradas depois de fechar', await pagina.evaluate(() => __faixas.length > 0 && __faixas.every((f) => f.readyState === 'ended')));
conferir('fecha() sem nada aberto devolve null', await pagina.evaluate(() => Voz.fecha() === null));
conferir('Fechar antes de o microfone abrir solta as faixas', await pagina.evaluate(async () => {
  const p = Voz.abre(__ctx); Voz.fecha();
  return (await p) === null && __faixas.every((f) => f.readyState === 'ended');
}));

/* 3) erros em texto simples */
const erros = await pagina.evaluate(async () => {
  const tenta = async (gum, ctx) => { navigator.mediaDevices.getUserMedia = gum; try { await Voz.abre(ctx); return 'sem erro'; } catch (e) { return e.message; } };
  const lanca = (nome) => async () => { throw new DOMException('x', nome); };
  const r = [await tenta(lanca('NotAllowedError'), __ctx), await tenta(lanca('NotReadableError'), __ctx), await tenta(__getUserMedia, {})];
  navigator.mediaDevices.getUserMedia = __getUserMedia;
  return r;
});
conferir('Microfone bloqueado', /bloqueado/.test(erros[0]), erros[0]);
conferir('Aparelho não abriu', /abrir o microfone/.test(erros[1]), erros[1]);
conferir('Sem suporte', /não permite/.test(erros[2]), erros[2]);

/* 4) o afinador desliga ao abrir a voz e funciona depois */
await pagina.evaluate(() => {
  const o = __ctx.createOscillator(); o.frequency.value = 110; o.type = 'sawtooth';
  const g = __ctx.createGain(); g.gain.value = 0.2; o.connect(g).connect(__dest); o.start(); window.__o = o;
  document.getElementById('tab-tun').click(); document.getElementById('tn-go').click();
});
const afinando = () => pagina.waitForFunction(() => document.getElementById('tn-n').textContent !== '–', null, { timeout: 5000 })
  .then(() => pagina.evaluate(() => document.getElementById('tn-hz').textContent), () => null);
conferir('Afinador antes da voz', !!(await afinando()));
await pagina.evaluate(() => Voz.abre(__ctx));
conferir('Abrir a voz desliga o afinador', await pagina.evaluate(() => document.getElementById('tn-go').textContent === 'Ligar microfone'));
await pagina.evaluate(() => { Voz.fecha(); document.getElementById('tn-go').click(); });
const hz = await afinando();
conferir('Afinador depois da voz', /^1(09|10)\./.test(hz || ''), hz || 'sem leitura');

/* 5) offline: os dois arquivos entram no cache do service worker */
const guardados = await pagina.evaluate(async () => {
  await navigator.serviceWorker.ready;
  for (let i = 0; i < 50; i++) {
    const c = await caches.match('js/voz.js?v=' + document.querySelector('script[src^="js/voz.js"]').src.split('?v=')[1]);
    if (c) break; await new Promise((ok) => setTimeout(ok, 100));
  }
  const nomes = (await caches.keys()).find((k) => k.startsWith('fretta-v'));
  return (await (await caches.open(nomes)).keys()).map((r) => r.url).filter((u) => /voz/.test(u));
});
conferir('voz.js e voz-worklet.js no cache offline', guardados.length === 2, guardados.map((u) => u.split('/').pop()).join(', '));
conferir('Sem erro de script na página', !errosDaPagina.length, errosDaPagina.join(' | '));

await navegador.close(); servidor.close();
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo');
process.exit(falhas ? 1 : 0);
