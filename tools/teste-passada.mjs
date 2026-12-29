/* Confere a passada única da voz (GravaVoz, no app.js) com um microfone simulado, e se gravar por MIDI continua igual.
   Uso: NODE_PATH=$(npm root -g) node tools/teste-passada.mjs [midi]   (precisa do Playwright com o Chromium)
   midi = só a parte do MIDI. FRETTA_APP=<pasta>/ testa outra cópia do app, para comparar com uma versão anterior. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { SR, INICIO, canta } from './voz-sintetica.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = process.env.FRETTA_APP ? pathToFileURL(process.env.FRETTA_APP) : new URL('../app/', import.meta.url);
const SO_MIDI = process.argv[2] === 'midi';
const TIPOS = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png', jpg: 'image/jpeg' };
const servidor = createServer(async (req, res) => {
  const caminho = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
  try {
    const corpo = await readFile(new URL(caminho, RAIZ));
    res.writeHead(200, { 'content-type': TIPOS[caminho.split('.').pop()] || 'application/octet-stream' }); res.end(corpo);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));

let falhas = 0;
const conferir = (nome, ok, detalhe = '') => { if (!ok) falhas++; console.log((ok ? 'ok       ' : 'REPROVOU ') + nome + (detalhe ? ' · ' + detalhe : '')); };

const navegador = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const contexto = await navegador.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
const pagina = await contexto.newPage();
const errosDaPagina = [];
pagina.on('pageerror', (e) => errosDaPagina.push(e.message));

/* o AudioContext do app ganha uma volta: o que sai dele chega ao microfone com atraso (__volta) e volume (__vol) escolhidos.
   __sons guarda cada som que o app agenda. clique = frequência do metrônomo: 1900 no tempo 1, 1300 nos outros */
await pagina.addInitScript((sr) => {
  const Nativo = window.AudioContext;
  window.__sons = []; window.__faixas = [];
  window.AudioContext = class extends Nativo {
    constructor(o) {
      super({ ...o, sampleRate: sr });
      if (window.__ctx) return;
      window.__ctx = this;
      const real = super.destination, saida = this.createGain();
      window.__dest = this.createMediaStreamDestination(); window.__volta = this.createDelay(2); window.__vol = this.createGain(); __vol.gain.value = 0;
      Object.defineProperty(this, 'destination', { configurable: true, get: () => saida });
      saida.connect(real); saida.connect(__volta); __volta.connect(__vol); __vol.connect(__dest);
    }
  };
  for (const C of [OscillatorNode, AudioBufferSourceNode]) {
    const start = C.prototype.start;
    C.prototype.start = function (t, ...r) {
      if (!this.__teste && this.context === window.__ctx) __sons.push({ t: t || 0, clique: C === OscillatorNode && [1300, 1900].includes(Math.round(this.frequency.value)) ? Math.round(this.frequency.value) : 0 });
      return start.call(this, t, ...r);
    };
  }
  window.__getUserMedia = async () => { const s = __dest.stream.clone(); __faixas.push(...s.getTracks()); return s; };
  navigator.mediaDevices.getUserMedia = __getUserMedia;
  window.__tecla = { name: 'Teclado de teste', state: 'connected' };
  navigator.requestMIDIAccess = async () => ({ inputs: new Map([['t', __tecla]]), outputs: new Map() });
}, SR);
await pagina.goto(`http://127.0.0.1:${servidor.address().port}/`);
await pagina.waitForFunction(() => window.Voz && window.Tun && window.FrettaAPI);

/* 4/4 a 80, dois compassos na tela, com acordes, baixo e uma melodia antiga */
await pagina.evaluate(() => {
  FrettaAPI.setBpm(80);
  FrettaAPI.setBatChord({ bar: 1, step: 1, chord: 'Am' }); FrettaAPI.setBatChord({ bar: 2, step: 1, chord: 'F' });
  FrettaAPI.setMelody({ notes: [{ bar: 1, step: 1, note: 72, length: 4 }, { bar: 1, step: 9, note: 76, length: 2 }, { bar: 2, step: 5, note: 79, length: 3 }] });
  window.__guardado = () => JSON.parse(localStorage.getItem('fretta_dru'));
  window.__espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
  window.__clique1 = async () => { while (!__sons.some((s) => s.clique === 1900)) await __espera(5); return __sons.find((s) => s.clique === 1900).t; };
  window.__play = () => document.querySelector('.dr-box .rl-b.play');
  window.__solta = () => !!__faixas.length && __faixas.every((f) => f.readyState === 'ended');
  window.__toca = () => document.getElementById('d-play').getAttribute('aria-label') === 'Parar';
});
const base = await pagina.evaluate(() => { const g = __guardado(); return { bars: g.bars, m: g.m, ml: g.ml, bpm: document.getElementById('m-bpm').textContent }; });
console.log('Ponto de partida: ' + JSON.stringify(base));

if (!SO_MIDI) {
  /* acerta o atraso como a pessoa faria (7.4) e depois canta junto com o clique que ouve */
  const passada = (o) => pagina.evaluate(async ({ voz, inicio, atraso, fone, solo, vaza }) => {
    FrettaAPI.openPanel({ panel: 'melodia', bar: 1 });
    const so = document.querySelector('.rl-so'); if ((so.getAttribute('aria-pressed') === 'true') !== !!solo) so.click();
    const ctx = window.__ctx || (FrettaAPI.play(), FrettaAPI.stop(), __ctx);
    __volta.delayTime.value = atraso; __vol.gain.value = 0.05; await __espera(700);
    const medido = await Voz.mede(ctx);
    __vol.gain.value = vaza;
    const antes = JSON.stringify(__guardado()), tela = JSON.stringify(FrettaAPI.gridState());
    __sons.length = 0;
    const p = GravaVoz.passada({ fone }), um = await __clique1();
    const buf = ctx.createBuffer(1, voz.length, ctx.sampleRate); buf.getChannelData(0).set(voz);
    const f = ctx.createBufferSource(); f.__teste = true; f.buffer = buf; f.connect(__dest);
    const casa0 = um + 4 * 0.75; f.start(casa0 - inicio + atraso);
    let soltou = 0, parou = 0; const olho = setInterval(() => { if (!parou && !__toca()) parou = ctx.currentTime; if (!soltou && __solta()) soltou = ctx.currentTime; }, 10);
    const r = await p; clearInterval(olho);
    const fim = casa0 + 8 * 0.75, dentro = __sons.filter((s) => s.t >= um - 0.001);
    return {
      casas: r && r.casas, notas: r && r.notas.length, s: medido.s, usado: r && r.atraso, igual: antes === JSON.stringify(__guardado()) && tela === JSON.stringify(FrettaAPI.gridState()),
      tom: __sons.filter((s) => s.t < um - 0.3).length, cliques: dentro.filter((s) => s.clique).length, outros: dentro.filter((s) => !s.clique).length, depois: dentro.filter((s) => s.t >= fim - 0.001).length,
      parou: parou - fim, soltou: soltou - fim - medido.s, aberto: !__solta()
    };
  }, { inicio: INICIO, fone: false, solo: false, vaza: 0, ...o, voz: Array.from(o.voz) });

  const NOTAS = [57, 59, 60, 62, 64, 62, 60, 57], seminimas = canta(NOTAS, 0.75);
  const esperado = NOTAS.map((m, i) => `${i * 4}:${m}`).join(' ');
  for (const [nome, o] of [
    ['Atraso 0', { atraso: 0 }], ['Atraso 150 ms', { atraso: 0.15 }], ['Atraso 300 ms', { atraso: 0.3 }],
    ['Sem fone, clique vazando', { atraso: 0.15, vaza: 0.1 }], ['Com fone', { atraso: 0.15, fone: true }], ['Com fone, só a melodia', { atraso: 0.15, fone: true, solo: true }]
  ]) {
    const r = await passada({ voz: seminimas, ...o });
    const veio = (r.casas || []).map((c) => `${c.k}:${c.m}`).join(' ');
    conferir(`${nome}: 8 notas na altura e na casa`, veio === esperado, veio + ` · tamanhos ${(r.casas || []).map((c) => c.l).join()}`);
    conferir(`${nome}: melodia igual à de antes`, r.igual);
    conferir(`${nome}: usa o atraso medido`, !!r.usado && r.usado.medido && r.usado.s === r.s);
    conferir(`${nome}: uma passada só, com tom antes e contagem`, r.cliques === 12 && r.depois === 0 && r.tom > 0, `${r.cliques} cliques, ${r.depois} sons depois do fim, ${r.tom} sons do tom`);
    conferir(`${nome}: ${o.fone && !o.solo ? 'a banda toca' : 'só o clique'}`, o.fone && !o.solo ? r.outros > 0 : r.outros === 0, `${r.outros} outros sons`);
    conferir(`${nome}: para no fim e fecha o microfone em atraso + 300 ms`, r.parou >= -0.01 && r.parou < 0.15 && r.soltou >= 0.28 && r.soltou < 0.5 && !r.aberto, `parou +${(r.parou * 1000).toFixed(0)}, soltou +${(r.soltou * 1000).toFixed(0)} ms`);
  }
  const mudo = await passada({ voz: new Float32Array(4800), atraso: 0 });
  conferir('Ninguém cantou: lista vazia, sem erro', !!mudo.casas && mudo.casas.length === 0 && mudo.igual);

  /* só o trecho em loop: o compasso 2 */
  const trecho = await pagina.evaluate(async ({ voz, inicio }) => {
    const lp = document.querySelector('.dr-box .lpb'); FrettaAPI.setLoop({ from: 2, to: 2, on: true }); FrettaAPI.openPanel({ panel: 'melodia', bar: 1 });
    __volta.delayTime.value = 0; __sons.length = 0;
    const p = GravaVoz.passada({}), um = await __clique1(), buf = __ctx.createBuffer(1, voz.length, __ctx.sampleRate); buf.getChannelData(0).set(voz);
    const f = __ctx.createBufferSource(); f.__teste = true; f.buffer = buf; f.connect(__dest); f.start(um + 3 - inicio);
    const r = await p; FrettaAPI.setLoop({ on: false });
    return { casas: r.casas, cliques: __sons.filter((s) => s.clique).length, tem: !!lp };
  }, { voz: Array.from(canta([57, 60, 64, 62], 0.75)), inicio: INICIO });
  conferir('Trecho em loop: grava só ele', trecho.casas.map((c) => `${c.k}:${c.m}`).join(' ') === '16:57 20:60 24:64 28:62' && trecho.cliques === 8, `${trecho.casas.map((c) => `${c.k}:${c.m}`).join(' ')} · ${trecho.cliques} cliques`);

  /* a conta das casas: mapa a 0,2 s por casa, contagem = -1, casa 2 com suingue, e o fim */
  const conta = await pagina.evaluate(() => {
    const q = [{ t: 0.6, k: -1 }, { t: 0.8, k: -1 }, { t: 1, k: 0 }, { t: 1.2, k: 1 }, { t: 1.46, k: 2 }, { t: 1.6, k: 3 }, { t: 1.8, k: -1, fim: true }];
    const c = (ns, s) => GravaVoz.casas(ns.map(([t, d, m]) => ({ t, d, m })), q, s || 0).map((x) => `${x.k}+${x.l}:${x.m}`).join(' ');
    return {
      atraso: c([[1.3, 0.2, 60]], 0.3), suingue: c([[1.44, 0.15, 60]]), curta: c([[1.2, 0.05, 60]]), mesma: c([[1.15, 0.05, 60], [1.22, 0.3, 62]]), mesma2: c([[1.12, 0.09, 60], [1.21, 0.05, 62]]),
      adiantada: c([[0.95, 0.25, 60]]), contagem: c([[0.6, 0.15, 60]]), ultima: c([[1.6, 0.9, 60]]), depois: c([[1.79, 0.4, 60]])
    };
  });
  const certo = { atraso: '0+1:60', suingue: '2+1:60', curta: '1+1:60', mesma: '1+1:62', mesma2: '1+1:60', adiantada: '0+1:60', contagem: '', ultima: '3+1:60', depois: '' };
  for (const k of Object.keys(certo)) conferir(`Conta das casas: ${k}`, conta[k] === certo[k], conta[k] || 'nenhuma');

  /* parar no meio: fecha o microfone, resolve com null e não muda nada */
  const cancela = (fase, como) => pagina.evaluate(async ([fase, como]) => {
    FrettaAPI.openPanel({ panel: 'melodia', bar: 1 });
    __sons.length = 0; __faixas.length = 0; const antes = JSON.stringify(__guardado());
    const p = GravaVoz.passada({}).then((r) => r, (e) => 'erro: ' + e.message);
    if (fase === 'tom') await __espera(400);
    if (fase === 'meio') { await __clique1(); await __espera(4500); }
    if (fase === 'cauda') { const um = await __clique1(); while (__ctx.currentTime < um + 9.1) await __espera(10); }
    if (como === 'parar') __play().click();
    if (como === 'fechar') document.querySelector('.dr-box .dx-x').click();
    if (como === 'aba do app') document.getElementById('tab-chords').click();
    if (como === 'aba do navegador') { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; }
    const r = await Promise.race([p, __espera(1500).then(() => 'não respondeu')]);
    await __espera(1700); /* nada pode recomeçar depois */
    const tocando = __toca(); if (tocando) __play().click();
    return { r, livre: __faixas.every((f) => f.readyState === 'ended'), tocando, igual: antes === JSON.stringify(__guardado()) };
  }, [fase, como]);
  for (const [fase, como] of [['meio', 'parar'], ['meio', 'fechar'], ['meio', 'aba do app'], ['meio', 'aba do navegador'], ['abrindo', 'fechar'], ['tom', 'fechar'], ['tom', 'aba do navegador'], ['cauda', 'fechar']]) {
    const r = await cancela(fase, como);
    conferir(`Cancelar (${fase}, ${como})`, r.r === null && r.livre && !r.tocando && r.igual, JSON.stringify(r));
  }
  const ouvir = await pagina.evaluate(async () => {
    FrettaAPI.openPanel({ panel: 'melodia', bar: 1 });
    const p = GravaVoz.passada({}); await __espera(400); __play().click(); const r = await p; await __espera(1700);
    const toca = __toca(); if (toca) __play().click(); return { r, toca, livre: __solta() };
  });
  conferir('Ouvir durante o tom: cancela a gravação e toca', ouvir.r === null && ouvir.toca && ouvir.livre, JSON.stringify(ouvir));

  const outros = await pagina.evaluate(async () => {
    const n = __faixas.length; FrettaAPI.openPanel({ panel: 'baixo', bar: 1 }); const baixo = await GravaVoz.passada({});
    FrettaAPI.openPanel({ panel: 'fechar' }); const fechado = await GravaVoz.passada({}); const abriu = __faixas.length > n;
    FrettaAPI.openPanel({ panel: 'melodia', bar: 1 });
    navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('x', 'NotAllowedError'); };
    const erro = await GravaVoz.passada({}).then(() => '', (e) => e.message);
    navigator.mediaDevices.getUserMedia = __getUserMedia;
    return { baixo, fechado, abriu, erro, tocando: __toca() };
  });
  conferir('Só na melodia: no baixo e sem editor não abre o microfone', outros.baixo === null && outros.fechado === null && !outros.abriu);
  conferir('Microfone bloqueado: devolve o texto e não toca', /bloqueado/.test(outros.erro) && !outros.tocando, outros.erro);
}

/* gravar por MIDI: 4 teclas, uma por tempo, com meio tempo de duração; a volta seguinte é parada no botão */
const midi = (painel) => pagina.evaluate(async (painel) => {
  FrettaAPI.openPanel({ panel: painel, bar: 1 });
  __sons.length = 0;
  document.querySelector('.dr-box .rl-b.rec').click();
  const um = await __clique1(), ms = painel === 'baixo' ? [45, 52, 48, 45] : [69, 71, 72, 76];
  const manda = (t, d) => new Promise((ok) => setTimeout(() => { const o = __ctx.getOutputTimestamp(); __tecla.onmidimessage({ data: d, timeStamp: o.performanceTime + (t - o.contextTime) * 1000, target: __tecla }); ok(); }, Math.max(0, (t - __ctx.currentTime) * 1000)));
  const c0 = um + 3; await Promise.all(ms.flatMap((m, i) => [manda(c0 + i * 0.75 + 0.02, [0x90, m, 96]), manda(c0 + i * 0.75 + 0.375, [0x80, m, 0])]));
  const outros = __sons.filter((s) => !s.clique).length; /* a banda toca junto */
  document.querySelector('.dr-box .rl-b.rec').click(); await __espera(300);
  const g = __guardado(); return { ml: g.ml, bass: g.bass, bx: g.bx, banda: outros > 0, tocando: __toca() };
}, painel);
const mel = await midi('melodia'), bai = await midi('baixo');
conferir('MIDI na melodia', JSON.stringify([0, 4, 8, 12].map((k) => mel.ml[k])) === JSON.stringify([69, 71, 72, 76].map((m) => ({ m, l: 2 }))) && mel.ml[20].m === 79 && mel.banda && !mel.tocando, JSON.stringify(mel.ml));
conferir('MIDI no baixo', [0, 4, 8, 12].map((k) => bai.bass[k]).join() === 'R,5,3,R' && bai.banda && !bai.tocando && JSON.stringify(bai.ml) === JSON.stringify(mel.ml), JSON.stringify([bai.bass, bai.bx]));
conferir('Sem erro de script na página', !errosDaPagina.length, errosDaPagina.join(' | '));

await navegador.close(); servidor.close();
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo');
process.exit(falhas ? 1 : 0);
