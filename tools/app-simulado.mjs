/* O app no Chromium com microfone e teclado MIDI simulados, para os testes de gravação. FRETTA_APP=<pasta>/ testa outra cópia do app. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { SR } from './voz-sintetica.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = process.env.FRETTA_APP ? pathToFileURL(process.env.FRETTA_APP) : new URL('../app/', import.meta.url);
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
export const conferir = (nome, ok, detalhe = '') => { if (!ok) falhas++; console.log((ok ? 'ok       ' : 'REPROVOU ') + nome + (detalhe ? ' · ' + detalhe : '')); };

const navegador = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const errosDaPagina = [];
/** Abre o app numa página nova. o = opções do contexto do Playwright; semMidi = navegador sem Web MIDI (iPhone, iPad). */
export async function abre({ semMidi = false, ...o } = {}) {
  const contexto = await navegador.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block', ...o });
  const pagina = await contexto.newPage();
  pagina.on('pageerror', (e) => errosDaPagina.push(e.message));

  /* o AudioContext do app ganha uma volta: o que sai dele chega ao microfone com atraso (__volta) e volume (__vol) escolhidos.
     __sons guarda cada som que o app agenda. clique = frequência do metrônomo: 1900 no tempo 1, 1300 nos outros */
  await pagina.addInitScript(({ sr, semMidi }) => {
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
    if (semMidi) delete Navigator.prototype.requestMIDIAccess; else navigator.requestMIDIAccess = async () => ({ inputs: new Map([['t', __tecla]]), outputs: new Map() });
  }, { sr: SR, semMidi });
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
  await pagina.waitForFunction(() => !document.getElementById('boot'), null, { timeout: 15000 }).catch(() => {}); /* a abertura cobre a tela nas fotos */
  return pagina;
}
/** Última linha de todo teste: confere os erros de script, fecha e sai. */
export async function fecha() {
  conferir('Sem erro de script na página', !errosDaPagina.length, errosDaPagina.join(' | '));
  await navegador.close(); servidor.close();
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo');
  process.exit(falhas ? 1 : 0);
}
/** Põe __canta(voz) na página: espera o primeiro clique e canta a partir do compasso seguinte à contagem (4/4 a 80). */
export const prepara = (pagina, inicio) => pagina.evaluate((inicio) => {
  window.__canta = async (voz) => {
    const um = await __clique1(), b = __ctx.createBuffer(1, voz.length, __ctx.sampleRate); b.getChannelData(0).set(voz);
    const f = __ctx.createBufferSource(); f.__teste = true; f.buffer = b; f.connect(__dest); f.start(um + 3 - inicio);
  };
}, inicio);
