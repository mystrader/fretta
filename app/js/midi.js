/* Fretta · midi.js: saída MIDI (Web MIDI) do app, para um sintetizador externo como o M-VAVE FM-1 (portfólio, etapa 3, passo 3).
   Só o motor: o estado `MIDI`, a fila com carimbo de tempo, `midiNote`, `midiPanic`, o escaneamento de portas e
   `cadSiteOn`/`cadMidiOn` (se o som sai pelo site, pelo aparelho, ou pelos dois). Usa o relógio do áudio só por `AC.c`
   (nucleo.js). As telas (`midiUI`, `outUI`, `latUI`), o teclado MIDI de entrada (`midiIn`, `knUI`) ficam no app.js e se
   ligam por `MIDIG`, para este módulo não importar quem está acima dele. */
import { $, AC } from 'fretta/nucleo';

/* ganchos que o app.js preenche: entrada = quem recebe as mensagens dos teclados; teclado = repinta o teclado MIDI; tela = repinta a janela MIDI */
var MIDIG = { entrada: null, teclado: null, tela: null };

/* ---------- saída MIDI (Web MIDI): manda acordes e bateria para um sintetizador externo, como o M-VAVE FM-1 ---------- */
var MIDI_GM = { k: 36, s: 38, r: 37, h: 42, a: 46, t1: 50, t2: 47, t3: 43, c: 49, rd: 51, p: 44, cl: 39 };
var MIDI_WK = { k: 36, s: 38, h: 40, a: 41, r: 43, t1: 45, t2: 47, t3: 48, c: 50, rd: 52, p: 53, cl: 55 };
var MIDI_NAMES = [['k', 'Bumbo'], ['s', 'Caixa'], ['r', 'Aro'], ['h', 'Chimbal'], ['a', 'Chimbal aberto'], ['t1', 'Tom agudo'], ['t2', 'Tom médio'], ['t3', 'Tom grave'], ['c', 'Prato de ataque'], ['rd', 'Condução'], ['p', 'Pedal do chimbal'], ['cl', 'Palma']];
var MIDI = { out: 'site', acc: null, dev: null, port: '', ch: 0, dch: 9, bch: 1, pch: 2, mch: 0, lat: 0, q: [], on: {}, rec: {}, pend: false, mapSet: false, map: JSON.parse(JSON.stringify(MIDI_GM)) };
try {
  var mv = JSON.parse(localStorage.getItem('fretta_midi') || 'null');
  if (mv) {
    if (['site', 'fm1', 'both'].indexOf(mv.out) >= 0) MIDI.out = mv.out;
    if (typeof mv.port === 'string') MIDI.port = mv.port;
    if (mv.ch >= 0 && mv.ch < 16) MIDI.ch = mv.ch | 0;
    if (mv.dch >= 0 && mv.dch < 16) MIDI.dch = mv.dch | 0;
    if (mv.bch >= 0 && mv.bch < 16) MIDI.bch = mv.bch | 0;
    if (mv.pch >= 0 && mv.pch < 16) MIDI.pch = mv.pch | 0;
    if (mv.mch >= 0 && mv.mch < 16) MIDI.mch = mv.mch | 0;
    if (mv.lat >= -150 && mv.lat <= 120) MIDI.lat = Math.round(mv.lat / 5) * 5;
    if (mv.map && mv.mapSet) MIDI.mapSet = true;
    if (mv.map && mv.mapSet) for (var mk in MIDI.map) if (mv.map[mk] >= 0 && mv.map[mk] < 128) MIDI.map[mk] = mv.map[mk] | 0;
  }
} catch (e) { /* ok */ }
function midiSave() { try { localStorage.setItem('fretta_midi', JSON.stringify({ out: MIDI.out, port: MIDI.port, ch: MIDI.ch, dch: MIDI.dch, bch: MIDI.bch, pch: MIDI.pch, mch: MIDI.mch, lat: MIDI.lat, mapSet: MIDI.mapSet, map: MIDI.map })); } catch (e) { /* ok */ } }
function midiSt(msg, err) { var el = $('cm-st'); if (!el) return; el.textContent = msg; el.classList.toggle('err', !!err); }
function midiStatus() {
  if (MIDI.out === 'site') { midiSt(''); return; }
  if (MIDI.dev) midiSt('Conectado a ' + (MIDI.dev.name || 'aparelho MIDI') + '. O som sai do aparelho' + (MIDI.out === 'both' ? ' e também do site.' : '.'));
  else if (MIDI.acc) midiSt('Nenhum aparelho MIDI encontrado. Ligue o FM-1 por USB-C e ligue-o: a lista atualiza sozinha. Enquanto isso o som sai pelo site.', true);
  else midiSt('Toque em Conectar para o navegador pedir acesso ao MIDI.');
}
function midiScan() {
  var sel = $('cm-port'), outs = [], pick = null;
  if (MIDI.acc) MIDI.acc.outputs.forEach(function (o) { outs.push(o); });
  sel.textContent = '';
  outs.forEach(function (o) { var op = document.createElement('option'); op.value = o.id; op.textContent = o.name || o.id; sel.appendChild(op); });
  outs.forEach(function (o) { if (!pick && MIDI.port && o.name === MIDI.port && o.state !== 'disconnected') pick = o; });
  outs.forEach(function (o) { if (!pick && /fm-?1|m-?vave|sloop|felucca/i.test(o.name || '') && o.state !== 'disconnected') pick = o; });
  outs.forEach(function (o) { if (!pick && o.state !== 'disconnected') pick = o; });
  /* só guarda como preferido o FM-1 ou o que já era: um teclado ligado para gravar não toma o lugar dele */
  if (pick) { sel.value = pick.id; if (/fm-?1|m-?vave|sloop|felucca/i.test(pick.name || '')) { MIDI.port = pick.name; midiSave(); } }
  MIDI.dev = pick;
  if (MIDI.acc) MIDI.acc.inputs.forEach(function (x) { x.onmidimessage = MIDIG.entrada; });
  if (MIDIG.teclado) MIDIG.teclado();
  midiStatus(); if (MIDIG.tela) MIDIG.tela();
}
function midiEnsure(cb) {
  if (MIDI.acc) { if (cb) cb(true); return; }
  if (!navigator.requestMIDIAccess) { midiSt('Este navegador não tem Web MIDI. Use o Chrome ou o Edge no computador (ou no Android).', true); if (cb) cb(false); return; }
  if (MIDI.pend) return;
  MIDI.pend = true; midiSt('Conectando…');
  navigator.requestMIDIAccess({ sysex: false }).then(function (a) {
    MIDI.pend = false; MIDI.acc = a; a.onstatechange = midiScan; midiScan(); if (cb) cb(true);
  }, function () {
    MIDI.pend = false;
    midiSt('O navegador bloqueou o acesso ao MIDI. Libere nas permissões do site (cadeado na barra de endereço). Se esta página estiver dentro do claude.ai, abra-a em uma aba própria.', true);
    if (MIDIG.tela) MIDIG.tela(); if (cb) cb(false);
  });
}
function midiPerf(t) {
  var ts = AC.c.getOutputTimestamp ? AC.c.getOutputTimestamp() : null;
  if (ts && ts.contextTime > 0 && ts.performanceTime > 0) return ts.performanceTime + (t - ts.contextTime) * 1000 - MIDI.lat;
  return performance.now() + (t - AC.c.currentTime) * 1000 - MIDI.lat;
}
function midiRaw(t, b) { MIDI.q.push({ at: midiPerf(t), b: b }); }
function midiNote(m, t, vel, len, chn) {
  if (m < 0 || m > 127) return; var ch = chn === undefined ? MIDI.ch : chn;
  var v = Math.max(1, Math.min(127, Math.round(vel * 112)));
  midiRaw(t, [0x90 | ch, m, v]); midiRaw(t + Math.max(0.05, len), [0x80 | ch, m, 0]);
}
function midiPump() {
  if (!MIDI.q.length) return;
  var d = MIDI.dev, lim = performance.now() + 45, keep = [];
  MIDI.q.forEach(function (e) {
    if (e.at > lim) { keep.push(e); return; }
    if (!d) return;
    try { d.send(e.b, Math.max(e.at, 0)); } catch (x) { /* porta fechada */ }
    var st = e.b[0] & 0xF0, key = (e.b[0] & 15) * 128 + e.b[1];
    if (st === 0x90 && e.b[2] > 0) { MIDI.on[key] = 1; MIDI.rec[key] = performance.now(); } else if (st === 0x80 || st === 0x90) delete MIDI.on[key];
  });
  MIDI.q = keep;
}
setInterval(midiPump, 15);
/* silencia tudo o que foi enviado e descarta o que ainda estava na fila */
function midiPanic() {
  MIDI.q = []; var d = MIDI.dev, now = performance.now();
  if (d) {
    /* notas enviadas com carimbo de tempo no futuro ainda podem chegar ao aparelho depois do note-off imediato:
       por isso o silêncio é repetido logo depois, para todas as notas enviadas nos últimos segundos */
    var keys = {}; Object.keys(MIDI.on).forEach(function (k) { keys[k] = 1; });
    Object.keys(MIDI.rec).forEach(function (k) { if (now - MIDI.rec[k] < 4000) keys[k] = 1; });
    [0, 60, 200].forEach(function (dl) {
      try {
        var ts = dl ? now + dl : undefined;
        Object.keys(keys).forEach(function (k) { var m = [0x80 | ((k / 128) | 0), k % 128, 0]; if (ts) d.send(m, ts); else d.send(m); });
        [MIDI.ch, MIDI.dch, MIDI.bch].forEach(function (c) { [123, 120].forEach(function (cc) { var m = [0xB0 | c, cc, 0]; if (ts) d.send(m, ts); else d.send(m); }); });
      } catch (e) { /* ok */ }
    });
  }
  MIDI.on = {}; MIDI.rec = {};
}
function cadSiteOn() { return MIDI.out !== 'fm1' || !MIDI.dev; }
function cadMidiOn() { return MIDI.out !== 'site' && !!MIDI.dev; }

export { MIDIG, MIDI_GM, MIDI_WK, MIDI_NAMES, MIDI, midiSave, midiStatus, midiEnsure, midiRaw, midiNote, midiPanic, cadSiteOn, cadMidiOn };
