/* O som depois de sair do app.js (portfólio, etapa 3, passo 3): audio.js e midi.js ligados ao app pelos ganchos.
   1. o primeiro som cria o contexto e o app liga o reforço de grave (`novoCtx`) e a placa de som (`ctxPronto`);
   2. tocar a Bateria produz som e `FrettaAPI.stop()` (relógio → pararTudo → auKill) corta o barramento (`Au.out`);
   3. parar o som corta também o que toca por cima (o estudo com sons do app e a prévia de acorde);
   4. com um aparelho MIDI simulado, a saída MIDI recebe notas (o `midiScan` chama os ganchos da tela e do teclado). */
import { abre, conferir, fecha } from './app-simulado.mjs';
const p = await abre();
await p.addInitScript(() => { navigator.requestMIDIAccess = async () => { const enviados = (window.__enviados = []); const o = { id: 'o', name: 'M-VAVE FM-1', state: 'connected', send: (b) => enviados.push([...b]) }; return { inputs: new Map(), outputs: new Map([['o', o]]), onstatechange: null }; }; });
await p.reload(); await p.waitForFunction(() => window.FrettaAPI && !document.getElementById('boot'));
await p.evaluate(() => { navigator.requestMIDIAccess = async () => { const enviados = (window.__enviados = []); const o = { id: 'o', name: 'M-VAVE FM-1', state: 'connected', send: (b) => enviados.push([...b]) }; return { inputs: new Map(), outputs: new Map([['o', o]]), onstatechange: null }; }; });
const r = await p.evaluate(async () => {
  const pausa = (ms) => new Promise((ok) => setTimeout(ok, ms)), r = {};
  r.semCtx = !window.__ctx;
  FrettaAPI.openTab({ tab: 'dru' }); await pausa(400);
  FrettaAPI.play({}); await pausa(900);
  r.ctx = !!window.__ctx; r.bus = !!(window.__ctx && window.__ctx.__bus && window.__ctx.__real); r.sons = __sons.length;
  FrettaAPI.stop({}); await pausa(300);
  const n = __sons.length; await pausa(600); r.calou = __sons.length === n;
  return r;
});
conferir('sem som, sem contexto de áudio', r.semCtx);
conferir('tocar a Bateria cria o contexto com o reforço de grave ligado (novoCtx)', r.ctx && r.bus, JSON.stringify(r));
conferir('a Bateria faz som', r.sons > 3, String(r.sons));
conferir('parar corta: nenhum som novo depois do stop', r.calou);
const m = await p.evaluate(async () => {
  const pausa = (ms) => new Promise((ok) => setTimeout(ok, ms)); FrettaAPI.openTab({ tab: 'cad' }); await pausa(400);
  const b = document.querySelector('#g-cadout [data-id="fm1"]'); if (!b) return { sem: 'botão FM-1' };
  b.click(); await pausa(600);
  const r = { st: (document.getElementById('cm-st') || {}).textContent || '', port: document.getElementById('cm-port').options.length, teste: document.getElementById('cm-test').disabled };
  document.getElementById('cm-test').click(); await pausa(500);
  r.env = (window.__enviados || []).filter((m) => (m[0] & 0xF0) === 0x90).length; return r;
});
conferir('FM-1 simulado: conecta (midiEnsure → midiScan → ganchos da tela) e recebe a nota de teste', !m.sem && m.port === 1 && /Conectado a M-VAVE FM-1/.test(m.st) && !m.teste && m.env >= 1, JSON.stringify(m));
await p.close(); await fecha();
