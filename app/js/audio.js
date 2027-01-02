/* Fretta · audio.js: o som do app (portfólio, etapa 3, passo 3).
   Contexto de áudio (`AC.c`, em nucleo.js, e `ctxOk`), barramento `Au`, guitarra (amps e reverb), synth, efeitos (delay,
   chorus…), samples, metrônomo e a bateria sintetizada (`auDrums`, `drNoise`, `drTone`, `DRUM`). Traz junto o catálogo de
   instrumentos (`CH_INSTS`, `BS_INSTS`…), `OPENM2`, `DRVERB` e `rvBuf`, que o som usa.
   Não importa quem toca (Bateria, Cadências, Ritmo, Estudo): o app.js se liga por `Fora` e por `aoParar`.
   `auKill` corta só o som; para parar tudo, `pararTudo()` (paradas.js). */
import { $, S, AC } from 'fretta/nucleo';
import { aoParar, pararTudo } from 'fretta/paradas';
import { criarRelogio } from 'fretta/relogio';
import { MIDI, midiNote, midiPanic, midiEnsure, cadMidiOn, cadSiteOn } from 'fretta/midi';

/* ganchos que o app.js preenche: ocupado() = algo está tocando (não mexer no som agora); drOn() = a Bateria está tocando;
   novoCtx(c) e ctxPronto() = o que o app faz ao criar o contexto (reforço de grave, placa de som) */
var Fora = { ocupado: function () { return false; }, drOn: function () { return false; }, novoCtx: null, ctxPronto: null };

/* ---------- catálogo de instrumentos ---------- */
var CH_INSTS = [
  { id: 'guitar', text: 'Guitarra', sus: false },
  { id: 'piano', text: 'Piano', sus: false },
  { id: 'organ', text: 'Órgão', sus: true },
  { id: 'pad', text: 'Cordas', sus: true },
  { id: 'flute', text: 'Flauta', sus: true },
  { id: 'rhodes', text: 'Piano elétrico', sus: false },
  { id: 'nylon', text: 'Violão de nylon', sus: false },
  { id: 'synth', text: 'Synth suave', sus: true },
  { id: 'choir', text: 'Coral', sus: true },
  { id: 'bell', text: 'Sino', sus: true }
];
/* timbres do baixo (Bateria e Cadências), todos gravados */
var BS_INSTS = [
  { id: 'bass', text: 'Elétrico redondo, grave e macio', short: 'Redondo', d: 'Grave e macio', f: 'redondo-1' },
  { id: 'bassp', text: 'Elétrico firme, com mais corpo', short: 'Firme', d: 'Mais corpo', f: 'firme-1' },
  { id: 'bassl', text: 'Elétrico rasgado, brilhante', short: 'Rasgado', d: 'Brilhante, com ataque', f: 'rasgado-1' },
  { id: 'bassu', text: 'Contrabaixo acústico', short: 'Acústico', d: 'Para bossa e jazz', f: 'acustico-1' },
  { id: 'synb', text: 'Synth, você monta o som', short: 'Synth', d: 'Você monta o som' }
], BS_BY = {}, /* nomes de versões anteriores */ BS_OLD = { bassf: 'bass', bassv: 'bassu' }, BS_AKA = { eletrico: 'bass', dedos: 'bass', fretless: 'bass', palheta: 'bassp', slap: 'bassl', contrabaixo: 'bassu', pizzicato: 'bassu' };
BS_INSTS.forEach(function (I) { BS_BY[I.id] = I; });
function bsInst(id) { return BS_BY[id] || BS_INSTS[0]; }
/* o Synth gera o som na hora e só existe na Bateria, onde há a janela de ajuste */
var CH_DR = CH_INSTS.concat([{ id: 'syn', text: 'Synth', sus: true }]);
function chInst(id) { return CH_DR.filter(function (I) { return I.id === id; })[0] || CH_INSTS[0]; }
var OPENM2 = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 };

function ctxOk() {
  if (!AC.c) { AC.c = new (window.AudioContext || window.webkitAudioContext)(); if (Fora.novoCtx) Fora.novoCtx(AC.c); }
  if (AC.c.state === 'suspended') AC.c.resume();
  if (!AC.c.__aoDone) { AC.c.__aoDone = true; if (Fora.ctxPronto) Fora.ctxPronto(); }
  return AC.c;
}

/* =====================================================================
   SOM COMPARTILHADO (modos, metrônomo, ritmos e intervalos)
   Tudo passa por um único ganho de saída: dá para calar na hora.
   ===================================================================== */
var Au = { out: null, ctx: null };
function auOut() {
  ctxOk();
  if (!Au.out || Au.ctx !== AC.c) { Au.out = AC.c.createGain(); Au.out.connect(AC.c.destination); Au.ctx = AC.c; }
  return Au.out;
}
/* barramento dos instrumentos: som direto + sala curta (reverb) e, na guitarra, a caixa de ressonância */
function auMus() {
  var out = auOut();
  if (Au.mus && Au.musOut === out) return Au.mus;
  var m = AC.c.createGain(); m.connect(out);
  try {
    if (!Au.ir || Au.irRate !== AC.c.sampleRate) {
      var sr = AC.c.sampleRate, len = Math.floor(sr * 1.25), ir = AC.c.createBuffer(2, len, sr);
      for (var ch = 0; ch < 2; ch++) {
        var d = ir.getChannelData(ch), prev = 0;
        for (var n = 0; n < len; n++) { var x = Math.random() * 2 - 1; prev = prev * 0.55 + x * 0.45; d[n] = prev * Math.pow(1 - n / len, 3.2) * Math.min(1, n / (sr * 0.004)); }
      }
      Au.ir = ir; Au.irRate = sr;
    }
    var cv = AC.c.createConvolver(); cv.buffer = Au.ir;
    var wl = AC.c.createBiquadFilter(); wl.type = 'lowpass'; wl.frequency.value = 5200;
    var wg = AC.c.createGain(); wg.gain.value = 1; cv.connect(wl); wl.connect(wg); wg.connect(out);
    var wc = AC.c.createGain(); wc.gain.value = drMusWet(S.dr.rc); m.connect(wc); wc.connect(cv); Au.cv = cv; Au.wc = wc;
  } catch (e) { /* sem reverb */ }
  Au.mus = m; Au.musOut = out; Au.gb = null; Au.mb = null;
  return m;
}
/* reverb dos instrumentos: acordes (piano, guitarra, pad...) e baixo têm nível próprio, de 0 a 100 */
function drMusWet(v) { return (typeof v === 'number' ? v : 0.4) * 0.5; }
function auMusBs() {
  var m = auMus();
  if (Au.mb && Au.mbM === m) return Au.mb;
  var b = AC.c.createGain(); b.connect(auOut());
  try { var wb = AC.c.createGain(); wb.gain.value = drMusWet(S.dr.rb); b.connect(wb); wb.connect(Au.cv); Au.wb = wb; } catch (e) { /* sem reverb */ }
  Au.mb = b; Au.mbM = m; return b;
}
function drMusRv() { try { if (Au.wc) Au.wc.gain.value = drMusWet(S.dr.rc); if (Au.wb) Au.wb.gain.value = drMusWet(S.dr.rb); } catch (e) { /* ok */ } }
/* saída da guitarra: som direto mais o reverb escolhido, depois do amplificador */
function gRvIn() {
  if (Au.gri && Au.griO === auOut()) return Au.gri;
  var i = AC.c.createGain(); i.connect(auOut()); Au.gri = i; Au.griO = auOut(); Au.grw = null; gRvSet(); return i;
}
function gRvSet() {
  var R = Au.grv, P = DRVERB[R.t], w = Au.grw; if (!Au.gri) return;
  var nv = P ? Math.pow(R.v, 1.3) * P.g * 2.2 : 0;
  if (w && w.t === R.t) { w.g.gain.setTargetAtTime(nv, AC.c.currentTime, 0.02); return; }
  if (w) { try { Au.gri.disconnect(w.g); } catch (e) { /* ok */ } Au.grw = null; }
  if (!P) return;
  try {
    var g = AC.c.createGain(), cv = AC.c.createConvolver(), lp = AC.c.createBiquadFilter(), hp = AC.c.createBiquadFilter();
    g.gain.value = nv; cv.buffer = rvBuf(R.t); lp.type = 'lowpass'; lp.frequency.value = P.lp; hp.type = 'highpass'; hp.frequency.value = 180;
    Au.gri.connect(g); g.connect(hp); hp.connect(cv); cv.connect(lp); lp.connect(Au.griO); Au.grw = { t: R.t, g: g };
  } catch (e) { /* sem reverb */ }
}
function auGuitarBus() {
  var mus = auMus(), am = gAmp(), key = Au.gtr + am + (Au.inst === 'nylon' ? 'n' : Au.clean ? 't' : ''), sai;
  Au.gbs = Au.gbs && Au.gbMus === mus ? Au.gbs : {}; Au.gbMus = mus;
  if (Au.gbs[key]) return Au.gbs[key];
  sai = Au.inst === 'nylon' ? mus : Au.clean ? auOut() : gRvIn();
  /* violão: só a caixa de ressonância */
  if (Au.inst === 'nylon') {
    var b = AC.c.createGain(), a = AC.c.createBiquadFilter(), c = AC.c.createBiquadFilter(), d = AC.c.createBiquadFilter();
    a.type = 'peaking'; a.frequency.value = 105; a.Q.value = 2.2; a.gain.value = 4.5;
    c.type = 'peaking'; c.frequency.value = 215; c.Q.value = 2.6; c.gain.value = 2.5;
    d.type = 'peaking'; d.frequency.value = 2400; d.Q.value = 0.9; d.gain.value = 1.5;
    b.connect(a); a.connect(c); c.connect(d); d.connect(sai); return (Au.gbs[key] = b);
  }
  return (Au.gbs[key] = gAmpNode(AC.c, am, Au.gtr, sai).a);
}
/* corda dedilhada (Karplus-Strong com filtro de perda, afinação fracionária e posição da palheta) */
function ksBuf(m, soft) {
  Au.ks = Au.ks || {};
  var sr = AC.c.sampleRate, key = m + '@' + sr + (soft ? 's' : ''); if (Au.ks[key]) return Au.ks[key];
  var hz = mhz(m), period = sr / hz, N = Math.max(2, Math.floor(period - 1)), d = period - 0.5 - N, C = (1 - d) / (1 + d);
  var len = Math.floor(sr * 2.7), ring = new Float32Array(N), i, prev = 0;
  for (i = 0; i < N; i++) { var x = Math.random() * 2 - 1; prev = soft ? prev * 0.8 + x * 0.2 : prev * 0.42 + x * 0.58; ring[i] = prev; }
  var pp = Math.max(1, Math.round(N * (soft ? 0.2 : 0.14))), cp = new Float32Array(ring);
  for (i = 0; i < N; i++) ring[i] = cp[i] - cp[(i - pp + N) % N];
  var mean = 0; for (i = 0; i < N; i++) mean += ring[i]; mean /= N; for (i = 0; i < N; i++) ring[i] -= mean;
  var t60 = (soft ? 3.4 : 4.4) * Math.pow(hz / 110, -0.25), g = Math.pow(0.001, 1 / (hz * t60));
  var out = new Float32Array(len), idx = 0, ax = 0, ay = 0, peak = 0;
  for (var n = 0; n < len; n++) {
    var a = ring[idx], b = ring[(idx + 1) % N], avg = 0.5 * (a + b) * g, y = C * avg + ax - C * ay;
    ax = avg; ay = y; ring[idx] = y; out[n] = a; idx = (idx + 1) % N;
    var aa = a < 0 ? -a : a; if (aa > peak) peak = aa;
  }
  var k = peak > 0 ? 1 / peak : 1, fade = Math.floor(sr * 0.2);
  for (n = 0; n < len; n++) { out[n] *= k * (n > len - fade ? (len - n) / fade : 1); }
  var buf = AC.c.createBuffer(1, len, sr); buf.getChannelData(0).set(out);
  Au.ks[key] = buf; return buf;
}
function auKill() {
  if (typeof midiPanic === 'function') midiPanic();
  if (typeof sampStop === 'function') sampStop();
  Au.gst = gNewSt();
  var o = Au.out; if (!o) return; Au.out = null;
  try { o.gain.cancelScheduledValues(AC.c.currentTime); o.gain.setTargetAtTime(0, AC.c.currentTime, 0.015); } catch (e) { /* ok */ }
  setTimeout(function () { try { o.disconnect(); } catch (e) { /* ok */ } }, 400);
}
aoParar(auKill); /* só o som; quem toca (seqPara, estudo, ipPlay) se registra no app.js. Para parar tudo: pararTudo() */
function mhz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
/* instrumento do som: guitarra (corda), piano ou órgão */
var INSTS = [{ id: 'guitar', text: 'Guitarra' }, { id: 'piano', text: 'Piano' }, { id: 'organ', text: 'Órgão' }];
var INST_ICON = {
  guitar: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10.2 5.8l3.3-3.3M12 2l2 2"/><path d="M8.4 5.6c-1.1-.9-2.3-.3-2.9.7-.4.7-1.2.9-1.9 1.2-1.8.8-2.1 3.2-.8 4.5 1.3 1.3 3.700.9 4.500-.9.300-.7.500-1.500 1.200-1.900 1-.6 1.600-1.800.7-2.900z"/><circle class="f" cx="6.900" cy="9.100" r=".9"/></svg>',
  piano: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="3.500" width="12" height="9" rx="1.600"/><path d="M5.300 12.500v-3M8 12.500v-3M10.700 12.500v-3"/><path class="f" d="M4.600 3.500h1.400v5H4.600zM7.300 3.500h1.400v5H7.300zM10 3.500h1.400v5H10z"/></svg>',
  organ: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13V6.500M5.800 13V4M8.600 13V3M11.400 13V4M14 13V6.500" transform="translate(-.5 0)"/><path d="M2 13.500h12"/></svg>'
};
Au.inst = 'guitar';
try { var si = localStorage.getItem('caged.inst'); if (CH_INSTS.some(function (I) { return I.id === si; })) Au.inst = si; } catch (e) { /* ok */ }
document.getElementById('c-instv').textContent = chInst(Au.inst).text;
/* todo som de nota passa por aqui: vai para o site, para o aparelho MIDI (FM-1) ou para os dois, conforme a engrenagem */
function sendMidi(m, t, vel, dur) {
  if (MIDI.out !== 'site' && !MIDI.dev && !MIDI.acc && !MIDI.pend && !MIDI.asked) { MIDI.asked = true; midiEnsure(); }
  if (cadMidiOn()) midiNote(m, t, vel, Math.min(dur, 3));
}
function pluck(m, t, vel, dur, str) {
  if (cadSiteOn()) pluckSite(m, t, vel, dur, str);
  sendMidi(m, t, vel, dur);
}
/* ---------- guitarras gravadas (CC0), amplificador e cordas ----------
   Um arquivo por guitarra: 4 bytes com o tamanho do índice, índice JSON [nota, toque, desvio em cents, bytes] e os MP3 em sequência. */
var GTR = {
  epi: { t: 'Encorpada', f: 'epiphone-1', mb: '1,6 MB' },
  gre: { t: 'Cristalina', f: 'gretsch-1', mb: '1,5 MB' }
}, GAMP = {
  l: { t: 'Limpo', k: 1.6, b: 0, hp: 75, mid: -2, pr: 3, lp: 5600 },
  c: { t: 'Crunch', k: 4, b: 0.12, hp: 85, mid: 0, pr: 3.5, lp: 5000 },
  d: { t: 'Drive', k: 14, b: 0.1, hp: 105, mid: 2, pr: 3, lp: 4400 }
}, /* volume que iguala todas as combinações */ GVOL = { epi: { l: 0.394, c: 0.146, d: 0.056 }, gre: { l: 0.279, c: 0.107, d: 0.045 } };
Au.gtr = 'epi'; Au.amps = { epi: 'c', gre: 'l' }; Au.grv = { t: 'plate', v: 0.3 };
var GRV = { n: 'Seco', room: 'Room', plate: 'Plate', hall: 'Hall', spring: 'Spring' };
try {
  var gsv = JSON.parse(localStorage.getItem('fretta.gtr') || 'null');
  if (gsv) { if (GTR[gsv.g]) Au.gtr = gsv.g; Object.keys(Au.amps).forEach(function (k) { if (gsv.a && GAMP[gsv.a[k]]) Au.amps[k] = gsv.a[k]; }); if (gsv.r && GRV[gsv.r.t] && gsv.r.v >= 0 && gsv.r.v <= 1) Au.grv = { t: gsv.r.t, v: +gsv.r.v }; }
} catch (e) { /* ok */ }
function gAmp() { return Au.clean ? 'l' : Au.amps[Au.gtr]; }
/* amplificador e caixa: corte de graves, saturação e curva de falante */
function gAmpNode(c, id, gt, out) {
  var A = GAMP[id], n = 2048, cu = new Float32Array(n + 1), i, z = Math.tanh(A.b), top = Math.tanh(A.k + A.b) - z, ws = c.createWaveShaper(), g = c.createGain(), p = c.createGain(), list;
  for (i = 0; i <= n; i++) cu[i] = (Math.tanh(A.k * (i * 2 / n - 1) + A.b) - z) / top;
  function q(type, f, Q, db) { var x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = Q; if (db !== undefined) x.gain.value = db; return x; }
  ws.curve = cu; ws.oversample = '2x'; g.gain.value = 0.8 * GVOL[gt][id];
  list = [p, q('highpass', A.hp, 0.7), ws, q('highpass', 45, 0.7), q('peaking', 120, 1, 2), q('peaking', 450, 0.9, A.mid), q('peaking', 2600, 0.8, A.pr), q('lowpass', A.lp, 0.7), q('lowpass', A.lp + 900, 0.6), g];
  for (i = 1; i < list.length; i++) list[i - 1].connect(list[i]);
  g.connect(out); return { a: p, z: g };
}
/* corda de cada nota: a informada por quem toca ou a mais perto da mão que esteja livre */
var GOPEN = [64, 59, 55, 50, 45, 40];
function gStr(st, m, t, s) {
  if (s >= 1 && s <= 6) { st.hand = st.hand * 0.6 + Math.max(0, m - GOPEN[s - 1]) * 0.4; return s; }
  var best = 0, bc = 90, bf = 0;
  for (var i = 1; i <= 6; i++) {
    var f = m - GOPEN[i - 1], L = st[i]; if (f > 19 || f < 0 && i !== 6) continue;
    var same = L && L.m === m, busy = L && Math.abs(L.t - t) < 0.16 && !same, co = Math.abs(f - st.hand) + (f <= 0 && st.hand > 4 ? 3 : 0) + (busy ? 100 : 0) - (same ? 50 : 0);
    if (co < bc) { bc = co; best = i; bf = Math.max(0, f); }
  }
  if (best) st.hand = st.hand * 0.6 + bf * 0.4;
  return best;
}
/* a mesma corda não soa duas vezes: a nota nova apaga a anterior */
function gCut(st, s, m, t, g, src) {
  var L = s && st[s];
  if (L && L.t < t - 0.004) { try { L.g.gain.cancelScheduledValues(t - 0.003); L.g.gain.setValueAtTime(L.v, t - 0.003); L.g.gain.linearRampToValueAtTime(0, t + 0.012); L.src.stop(t + 0.03); } catch (e) { /* já parou */ } }
  if (s) st[s] = { m: m, t: t, g: g, src: src, v: 1 };
}
function gNewSt() { return { hand: 3 }; }
Au.gst = gNewSt();
function gSampler(c, d, file, P) {
  var by = [{}, {}], rr = {}, live = [], mono = [], roots = [[], []];
  function dec(ab) { return new Promise(function (ok, no) { var p = c.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); }); }
  /* o MP3 ganha um silêncio no começo em alguns navegadores: acha o ataque para não atrasar */
  function onset(b) { if (P.sus) return 0; var x = b.getChannelData(0), n = Math.min(x.length, b.sampleRate * 0.25), pk = 0, i; for (i = 0; i < n; i++) if (Math.abs(x[i]) > pk) pk = Math.abs(x[i]); for (i = 0; i < n; i++) if (Math.abs(x[i]) > pk * 0.05) break; return Math.max(0, i / b.sampleRate - 0.002); }
  /* tempo que a gravação leva para encher (nível de 70% do miolo); na melodia e em notas curtas ela começa dali, senão a nota acaba antes de aparecer */
  function cheio(b, fim) {
    var x = b.getChannelData(0), w = Math.round(b.sampleRate * 0.02), lv = [], i, j, s, md; for (i = 0; i + w < x.length && i < b.sampleRate * (fim || 1.5); i += w) { s = 0; for (j = i; j < i + w; j += 4) s += x[j] * x[j]; lv.push(Math.sqrt(s)); }
    md = lv.slice(lv.length >> 1).sort(function (a, c) { return a - c; }); md = md[md.length >> 1]; for (i = 0; i < lv.length; i++) if (lv[i] > md * 0.7) break; return i * 0.02;
  }
  var ready = !/^https?:$/.test(location.protocol) ? Promise.reject(new Error('x')) : fetch('sounds/' + file + '.bin').then(function (r) { if (!r.ok) throw new Error('x'); return r.arrayBuffer(); }).then(function (ab) {
    var hl = new DataView(ab).getUint32(0, true), idx = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, hl))), at = 4 + hl;
    return Promise.all(idx.map(function (x) {
      var part = ab.slice(at, at + x[3]); at += x[3];
      return dec(part).then(function (b) { (by[x[1]][x[0]] = by[x[1]][x[0]] || []).push({ b: b, c: x[2], o: onset(b), a: x[4], z: x[5], p: P.at ? cheio(b, x[4]) : 0 }); });
    }));
  }).then(function () { roots = by.map(function (o) { return Object.keys(o).map(Number); }); });
  return {
    ready: ready,
    start: function (o) {
      var m = o.note, t = Math.max(c.currentTime, o.time || 0), v = (o.vel === undefined ? o.velocity / 112 : o.vel) * (P.at && Au.vivo ? 1.5 : 1), ly = v > 0.5 && roots[1].length ? 1 : 0, r = roots[ly].reduce(function (a, x) { return Math.abs(x - m) < Math.abs(a - m) ? x : a; }), l = by[ly][r];
      /* técnicas do baixo: ligado e slide mudam a altura da nota que já soa, sem novo ataque */
      var art = P.mono ? Au.art || '' : '', semAtaque = 0;
      if (art === 'h' || art === 'p' || art === 's') {
        var pv = mono.filter(function (e) { return e.t < t - 0.02 && e.end + 0.05 >= t && e.z; }).pop();
        /* quanto da gravação a nota já gastou: com pouco sobrando, toca de novo sem o ataque */
        var nr0 = pv && Math.pow(2, (m - pv.r - pv.z.c / 100) / 12), e20 = t + Math.max(0.15, Math.min(o.duration, 2.4));
        if (pv && (pv.z.b.duration - (pv.pos + (t - pv.lt) * pv.rate)) / nr0 < e20 - t + 0.1) pv = null;
        if (pv) {
          var nr = nr0, e2 = e20, r2 = Au.dry ? 0.035 : pv.rl; pv.pos += (t - pv.lt) * pv.rate; pv.lt = t;
          pv.src.playbackRate.cancelScheduledValues(t); pv.src.playbackRate.setValueAtTime(pv.rate, t);
          pv.src.playbackRate.linearRampToValueAtTime(nr, t + (art === 's' ? Math.min(0.11, Math.max(0.04, o.duration * 0.45)) : 0.006)); pv.rate = nr;
          pv.g.gain.cancelScheduledValues(t); pv.g.gain.setValueAtTime(pv.lv * (art === 's' ? 0.95 : 0.85), t); pv.g.gain.setValueAtTime(pv.lv * 0.8, e2); pv.g.gain.linearRampToValueAtTime(0.0001, e2 + r2);
          try { pv.src.stop(e2 + r2 + 0.05); } catch (x) { /* ok */ } pv.t = t; pv.end = e2; return;
        }
        v *= art === 's' ? 0.85 : 0.7; semAtaque = 0.045;
      }
      if (P.gt && Au.lig) { v *= 0.85; semAtaque = 0.045; }
      rr[m] = (rr[m] || 0) + 1; var z = l[rr[m] % l.length], src = c.createBufferSource(), lp = c.createBiquadFilter(), g = c.createGain(), k = c.createGain(), dry = !!Au.dry, A, end = t + Math.max(dry ? 0.04 : 0.2, P.sus ? o.duration : Math.min(o.duration, P.mono ? 2.8 : 3.2));
      src.buffer = z.b; src.playbackRate.value = Math.pow(2, (m - r - z.c / 100) / 12); A = syDe(P.id); lp.type = 'lowpass'; lp.frequency.value = Math.min(c.sampleRate * 0.45, (2200 + v * 7000) * (A ? Math.pow(2, (A.c - 50) / 14) : 1));
      var pula = z.p &&  (Au.vivo || o.duration < z.p * 3) ? z.p : 0; if (semAtaque) pula = Math.max(pula, semAtaque);
      if (art === 'm') { end = t + 0.06; dry = true; lp.frequency.value = 650; v *= 0.8; }
      if (art === 'v') { var vo = c.createOscillator(), vg = c.createGain(); vo.frequency.value = 5.2; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(0, t + 0.12); vg.gain.linearRampToValueAtTime(26, t + 0.4); vo.connect(vg); vg.connect(src.detune); vo.start(t); vo.stop(end + 0.5); }
      var at = A && A.a > 1 ? Math.min(A.a / 1000, (end - t) * 0.9) : pula ? 0.025 : 0, rl = A ? A.r / 1000 : P.rel;
      if (at) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(P.lv * v, t + at); } else g.gain.setValueAtTime(P.lv * v, t); g.gain.setValueAtTime(P.lv * v, end); g.gain.linearRampToValueAtTime(0.0001, end + (dry ? 0.035 : rl));
      if (z.z) { src.loop = true; src.loopStart = z.o + z.a; src.loopEnd = z.o + z.z; }
      src.connect(lp); lp.connect(g); g.connect(k); var fxt = Au.trk || (P.mono ? 'bs' : ''), fxe = fxt && A ? fxNo(c, d, fxt, A, t, end) : null; k.connect(fxe || d); if (!fxe && A && A.dl) k.connect(dlBus(Au.trk || 'bs', A));
      if (P.gt) gCut(Au.gst, gStr(Au.gst, m, t, o.str), m, t, k, src);
      /* baixo: a frase nova apaga a nota anterior; notas dadas juntas soam juntas */
      if (P.mono) { mono = mono.filter(function (e) { if (e.t >= t - 0.02) return true; try { e.k.gain.setValueAtTime(1, t - 0.002); e.k.gain.linearRampToValueAtTime(0, t + 0.02); e.src.stop(t + 0.04); } catch (x) { /* já parou */ } return false; }); mono.push({ t: t, k: k, src: src, g: g, lv: P.lv * v, r: r, z: z, rate: src.playbackRate.value, end: end, rl: rl, pos: z.o + pula, lt: t }); }
      src.start(t, z.o + pula); try { src.stop(end + Math.max(rl, 0.04) + 0.05); } catch (e) { /* ok */ }
      live.push(src); src.onended = function () { live = live.filter(function (x) { return x !== src; }); try { k.disconnect(); } catch (e) { /* ok */ } };
    },
    stop: function () { live.forEach(function (x) { try { x.stop(); } catch (e) { /* ok */ } }); live = []; mono = []; if (P.gt) Au.gst = gNewSt(); }
  };
}
/* controle de guitarra e amplificador: um só, repetido onde se escolhe o instrumento */
var GHOST = [];
function gStat() {
  var G = GTR[Au.gtr], X = SAMP['g_' + Au.gtr];
  return X.ok ? '' : X.fail ? 'Não foi possível baixar a guitarra. Confira a internet: por enquanto toca um som de reserva.' : X.ld ? 'Baixando a guitarra…' : 'Baixa uma vez (' + G.mb + ') e fica guardada no aparelho.';
}
/* espera a gravação baixar antes de tocar uma amostra; depois de 5 s, toca o que houver */
function sampThen(id, fn) {
  var k = id === 'guitar' ? 'g_' + Au.gtr : id, X = SAMP[k], tk = (Au.then = (Au.then || 0) + 1), feito = false;
  function vai() { if (feito) return; feito = true; if (Au.then === tk) fn(); }
  try { ctxOk(); sampGet(k); } catch (e) { /* ok */ }
  if (!X || X.ok || X.fail || !X.inst) { vai(); return; }
  X.inst.ready.then(function () { setTimeout(vai, 0); }, vai); setTimeout(vai, 5000);
}
function gSync() { GHOST = GHOST.filter(function (h) { if (h.el.isConnected) h.on = true; return !h.keep || !h.on || h.el.isConnected; }); GHOST.forEach(function (h) { h.sync(); }); }
function gSet(fn) {
  fn(); Au.gb = null; try { localStorage.setItem('fretta.gtr', JSON.stringify({ g: Au.gtr, a: Au.amps, r: Au.grv })); } catch (e) { /* ok */ }
  sampWarm('guitar'); gSync();
  /* amostra curta, só quando nada está tocando */
  if (Fora.ocupado()) return;
  var X = SAMP['g_' + Au.gtr], tocar = function () { var keep = Au.inst; pararTudo(); ctxOk(); Au.inst = 'guitar'; try { [[5, 3], [4, 2], [3, 0], [2, 1], [1, 0]].forEach(function (n, i) { pluck(OPENM2[n[0]] + n[1], AC.c.currentTime + 0.04 + i * 0.02, 0.8, 1.6, n[0]); }); } catch (e) { /* ok */ } finally { Au.inst = keep; } };
  if (GTR[Au.gtr].f && X.inst && !X.ok) { var g0 = Au.gtr; X.inst.ready.then(function () { if (Au.gtr === g0) tocar(); }, tocar); } else tocar();
}
function gtrUI(host, show, keep, junto) {
  var el = document.createElement('div'), alvo = el, mais = null, bt = null, rs = null; el.className = 'gtx';
  function linha(nome, itens, cur, pick) {
    var r = document.createElement('div'), l = document.createElement('span'), s = document.createElement('div'); r.className = 'gtx-r'; l.className = 'gtx-l'; l.textContent = nome; s.className = 'gtx-s'; s.setAttribute('role', 'group'); s.setAttribute('aria-label', nome);
    itens.forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.textContent = x[1]; b.dataset.v = x[0]; b.addEventListener('mousedown', function (e) { e.stopPropagation(); }); b.addEventListener('click', function (e) { e.stopPropagation(); gSet(function () { pick(x[0]); }); }); s.appendChild(b); });
    s.style.setProperty('--c', itens.length); r.appendChild(l); r.appendChild(s); alvo.appendChild(r);
    return function () { [].forEach.call(s.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === cur())); }); };
  }
  var a = linha('Timbre', Object.keys(GTR).map(function (k) { return [k, GTR[k].t]; }), function () { return Au.gtr; }, function (v) { Au.gtr = v; });
  if (junto) {
    bt = document.createElement('button'); bt.type = 'button'; bt.className = 'gtx-b'; bt.setAttribute('aria-expanded', 'false');
    bt.innerHTML = '<span>Amplificador e reverb</span><i></i><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5"/></svg>'; rs = bt.children[1];
    mais = document.createElement('div'); mais.className = 'gtx-m'; mais.hidden = true; el.appendChild(bt); el.appendChild(mais); alvo = mais;
    bt.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    bt.addEventListener('click', function (e) { e.stopPropagation(); mais.hidden = !mais.hidden; bt.setAttribute('aria-expanded', String(!mais.hidden)); });
  }
  var b = linha('Amplificador', Object.keys(GAMP).map(function (k) { return [k, GAMP[k].t]; }), function () { return Au.amps[Au.gtr]; }, function (v) { Au.amps[Au.gtr] = v; });
  var c = linha('Reverb', Object.keys(GRV).map(function (k) { return [k, GRV[k]]; }), function () { return Au.grv.t; }, function (v) { Au.grv.t = v; if (v !== 'n' && !Au.grv.v) Au.grv.v = 0.3; gRvSet(); });
  var lv = document.createElement('div'), ln = document.createElement('span'), rg = document.createElement('input'), ou = document.createElement('output');
  lv.className = 'gtx-v'; ln.className = 'gtx-l'; ln.textContent = 'Nível do reverb'; rg.type = 'range'; rg.className = 'rng'; rg.min = 0; rg.max = 100; rg.step = 1; rg.setAttribute('aria-label', 'Nível do reverb da guitarra');
  rg.addEventListener('mousedown', function (e) { e.stopPropagation(); }); rg.addEventListener('click', function (e) { e.stopPropagation(); });
  rg.addEventListener('input', function () { Au.grv.v = rg.value / 100; ou.textContent = rg.value + '%'; gRvSet(); }); rg.addEventListener('change', function () { gSet(function () {}); });
  lv.appendChild(ln); lv.appendChild(rg); lv.appendChild(ou); alvo.appendChild(lv);
  var p = document.createElement('p'); p.className = 'gtx-p'; p.setAttribute('aria-live', 'polite'); el.appendChild(p); host.appendChild(el);
  var h = { el: el, keep: !!keep, sync: function () { el.hidden = !!show && !show(); a(); b(); c(); lv.hidden = Au.grv.t === 'n'; rg.value = Math.round(Au.grv.v * 100); ou.textContent = rg.value + '%'; p.textContent = gStat(); p.hidden = !p.textContent; if (rs) rs.textContent = GAMP[Au.amps[Au.gtr]].t + ', ' + (Au.grv.t === 'n' ? 'seco' : GRV[Au.grv.t]); } };
  GHOST.push(h); h.sync(); return el;
}
/* instrumentos com samples reais (smplr): carregam da rede; enquanto não carregam, vale o som sintetizado */
var BVOL = { bass: 0.49, bassp: 0.49, bassl: 0.42, bassu: 0.49, organ: 0.3, pad: 0.31, flute: 0.33, synth: 0.228, choir: 0.212, bell: 0.303 }; /* volume que iguala os timbres */
/* segunda volta do nivelamento: piano, guitarra e Synth soavam bem acima dos outros */
var TMB = { flute: 1.6, organ: 1.68, synth: 1.78, choir: 2, bell: 1.33, pad: 1.55, rhodes: 1.33, nylon: 2.66 };
Object.keys(TMB).forEach(function (k) { if (BVOL[k]) BVOL[k] = +(BVOL[k] * TMB[k]).toFixed(3); });
function tmbG(c, d, id) { var g = c.createGain(); g.gain.value = TMB[id]; g.connect(d); return g; }
var SAMP = {
  piano: { mk: function (c, d) { return SMPLR.SplendidGrandPiano(c, { destination: d, volume: 105 }); } },
  nylon: { mk: function (c, d) { return SMPLR.Soundfont(c, { instrument: 'acoustic_guitar_nylon', soundfont: 'MusyngKite', destination: tmbG(c, d, 'nylon'), volume: 100 }); } },
  rhodes: { mk: function (c, d) { return SMPLR.Soundfont(c, { instrument: 'electric_piano_1', soundfont: 'MusyngKite', destination: tmbG(c, d, 'rhodes'), volume: 100 }); } }
};
['epi', 'gre'].forEach(function (k) { SAMP['g_' + k] = { own: 1, gt: 1, mk: function (c, d) { return gSampler(c, d, 'guitar/' + GTR[k].f, { gt: 1, lv: 0.9, rel: 0.16 }); } }; });
BS_INSTS.forEach(function (I) { SAMP[I.id] = { own: 1, mk: function (c, d) { return gSampler(c, d, 'bass/' + I.f, { id: I.id, mono: 1, lv: BVOL[I.id], rel: 0.09 }); } }; });
/* sustentados: a gravação repete o miolo enquanto a nota durar */
[['organ', 'orgao-1', 0.14], ['pad', 'cordas-1', 0.4], ['flute', 'flauta-1', 0.18], ['synth', 'sintetizador-1', 0.5], ['choir', 'coral-1', 0.5], ['bell', 'sino-1', 0.9]].forEach(function (x) { SAMP[x[0]] = { own: 1, mk: function (c, d) { return gSampler(c, d, 'keys/' + x[1], { id: x[0], sus: 1, lv: BVOL[x[0]], rel: x[2], at: /^(synth|choir)$/.test(x[0]) }); } }; });
/* ---------- Synth: gerado na hora ----------
   w onda, c brilho, q ressonância (0 a 100), a ataque, r soltura e d queda (ms), s sustentação, e quanto o filtro abre no ataque, u largura.
   Os ajustes ficam em S.dr.sy['faixa:timbre']; nas gravações só valem c, a e r */
var SY_W = { sine: 'Senoidal', triangle: 'Triangular', sawtooth: 'Serra', square: 'Quadrada' }, SY_EXT = { piano: 300, rhodes: 300, nylon: 300 };
var SY_P = {
  /* g: família na janela (solo, baixo, teclas, pads); b: nome curto no botão */
  lead: { n: 'Lead', g: 'solo', b: 'Lead', w: 'sawtooth', c: 62, q: 20, a: 6, r: 180, u: 30, d: 380, s: 72, e: 16 },
  quadrado: { n: 'Lead quadrado', g: 'solo', b: 'Quadrado', w: 'square', c: 58, q: 14, a: 4, r: 160, u: 10, d: 400, s: 80, e: 10, w2: 'sawtooth', m2: 45, t2: 12, gl: 60 },
  vibrato: { n: 'Lead com vibrato', g: 'solo', b: 'Vibrato', w: 'sawtooth', c: 55, q: 18, a: 30, r: 320, u: 18, d: 600, s: 85, e: 8, lt: 'p', lw: 'sine', lr: 62, ld: 14, dl: 22, db: 4, df: 30 },
  chip: { n: 'Chiptune', g: 'solo', b: 'Chiptune', w: 'square', c: 100, q: 0, a: 2, r: 60, u: 0, d: 160, s: 60, e: 0, oc: 1 },
  baixo: { n: 'Baixo gordo', g: 'baixo', b: 'Gordo', w: 'sawtooth', c: 36, q: 24, a: 3, r: 90, u: 12, d: 300, s: 68, e: 26 },
  sub: { n: 'Sub grave', g: 'baixo', b: 'Sub', w: 'sine', c: 30, q: 0, a: 4, r: 110, u: 0, d: 400, s: 90, e: 0, w2: 'triangle', m2: 30, t2: 12 },
  acido: { n: 'Baixo ácido', g: 'baixo', b: 'Ácido', w: 'sawtooth', c: 24, q: 82, a: 2, r: 80, u: 0, d: 200, s: 12, e: 70, gl: 80, dr: 30 },
  reese: { n: 'Reese', g: 'baixo', b: 'Reese', w: 'sawtooth', c: 40, q: 10, a: 6, r: 140, u: 88, d: 500, s: 85, e: 6, dr: 22, lt: 'f', lw: 'sine', lr: 22, ld: 22 },
  pluck: { n: 'Pluck', g: 'teclas', b: 'Pluck', w: 'sawtooth', c: 42, q: 28, a: 2, r: 260, u: 26, d: 260, s: 4, e: 38 },
  orgao: { n: 'Órgão', g: 'teclas', b: 'Órgão', w: 'square', c: 50, q: 4, a: 8, r: 90, u: 24, d: 200, s: 100, e: 0 },
  eletrico: { n: 'Piano elétrico', g: 'teclas', b: 'Elétrico', w: 'triangle', c: 56, q: 8, a: 3, r: 520, u: 14, d: 1100, s: 28, e: 18, ch: 40, tr: 18, tf: 3 },
  sino: { n: 'Sino de vidro', g: 'teclas', b: 'Sino', w: 'sine', c: 80, q: 0, a: 2, r: 1400, u: 8, d: 1300, s: 0, e: 0, w2: 'sine', m2: 35, t2: 12, dl: 30, db: 3, df: 35, dp: 1 },
  pad: { n: 'Pad quente', g: 'pads', b: 'Quente', w: 'sawtooth', c: 46, q: 6, a: 380, r: 900, u: 72, d: 900, s: 90, e: 0 },
  nuvem: { n: 'Nuvem', g: 'pads', b: 'Nuvem', w: 'sawtooth', c: 40, q: 6, a: 900, r: 2200, u: 90, d: 1500, s: 95, e: 0, ch: 60, ph: 30, dl: 28, db: 2, df: 45, dp: 1 },
  pulsante: { n: 'Pad pulsante', g: 'pads', b: 'Pulsante', w: 'sawtooth', c: 50, q: 12, a: 120, r: 600, u: 60, d: 900, s: 92, e: 0, sl: 85, sf: 6, ch: 30 },
  cordas: { n: 'Cordas', g: 'pads', b: 'Cordas', w: 'sawtooth', c: 52, q: 4, a: 260, r: 800, u: 62, d: 1000, s: 92, e: 0, ch: 50, lt: 'p', lw: 'sine', lr: 58, ld: 6 }
}, SY_D = { ml: 'lead', bs: 'baixo', pd: 'pad', ch: 'pluck' };
/* Avançado e LFO. Tudo neutro por padrão, então som salvo antes não muda.
   oc oitava, w2/m2/t2 segunda onda (forma, volume, semitons), gl glide (ms), dr drive,
   lt o que o LFO mexe ('' nada, p altura, f brilho, v volume), lw forma, lr velocidade, ld quantidade, lb figura (0 = livre) */
var SY_X = { oc: 0, w2: 'square', m2: 0, t2: -12, gl: 0, dr: 0, lt: '', lw: 'sine', lr: 82, ld: 0, lb: 0 };
var SY_FIG = [null, ['1/1', 4], ['1/2', 2], ['1/4', 1], ['1/8', 0.5], ['1/8 T', 1 / 3], ['1/16', 0.25]], SY_RMS = { sine: 0.71, triangle: 0.58, sawtooth: 0.58, square: 1 }, SY_CV = {};
/* Delay por faixa: dl volume, df repetições, db figura (0 = livre), dt tempo livre, dp alterna os lados. Vale para o Synth, para as gravações e para as peças da bateria */
var SY_DL = { dl: 0, df: 38, db: 4, dt: 60, dp: 0, ch: 0, ph: 0, tr: 0, tf: 4, sl: 0, sf: 6, sp: '' }, DL_FIG = [null, ['1/2', 2], ['1/4 pont.', 1.5], ['1/4', 1], ['1/8 pont.', 0.75], ['1/8', 0.5], ['1/8 T', 1 / 3], ['1/16', 0.25]], DLB = {};
/* peças da bateria: neutro e limites. Fica aqui em cima porque a leitura do que foi salvo já usa */
var PX0 = { af: 0, du: 100, br: 100, la: 0, dl: 0 }, PXL = { af: [-12, 12], du: [0, 100], br: [0, 100], la: [-100, 100], dl: [0, 100] };
function syBpm() { return S.tab === 'cad' ? S.cad.bpm : S.m.bpm; }
function dlMs(x) { return 40 * Math.pow(30, x / 100); }
function dlSeg(P) { return Math.min(4, P.db ? DL_FIG[P.db][1] * 60 / syBpm() : dlMs(P.dt) / 1000); }
/* monta o circuito: cada volta perde grave e agudo, para não embolar com o som direto */
function dlMk(c, out, P) {
  var e = c.createGain(), a = c.createDelay(4.1), b = P.dp ? c.createDelay(4.1) : null, hp = c.createBiquadFilter(), lp = c.createBiquadFilter(), f1 = c.createGain(), f2 = b ? c.createGain() : null, w = c.createGain(), pa, pb;
  hp.type = 'highpass'; hp.frequency.value = 170; hp.Q.value = -3; lp.type = 'lowpass'; lp.frequency.value = 3800; lp.Q.value = -3; /* sem pico: a volta nunca passa do que entrou */ e.connect(hp); hp.connect(lp); lp.connect(a); w.connect(out);
  if (b) { pa = c.createStereoPanner(); pb = c.createStereoPanner(); pa.pan.value = -0.85; pb.pan.value = 0.85; a.connect(pa); pa.connect(w); a.connect(f1); f1.connect(b); b.connect(pb); pb.connect(w); b.connect(f2); f2.connect(hp); } else { a.connect(w); a.connect(f1); f1.connect(hp); }
  return { e: e, a: a, b: b, f1: f1, f2: f2, w: w, dp: P.dp, out: out, k: '' };
}
function dlPoe(B, P, t, ja) {
  var sg = dlSeg(P), k = [sg, P.df, P.dl].join(); if (B.k === k) return; B.k = k;
  [[B.a.delayTime, sg], [B.b && B.b.delayTime, sg], [B.f1.gain, P.df / 100 * 0.92], [B.f2 && B.f2.gain, P.df / 100 * 0.92], [B.w.gain, P.dl / 100 * 0.95]].forEach(function (x) { if (!x[0]) return; if (ja) x[0].value = x[1]; else x[0].setTargetAtTime(x[1], t, 0.03); });
}
function dlFim(k) { var B = DLB[k]; if (!B) return; delete DLB[k]; try { B.f1.gain.value = 0; if (B.f2) B.f2.gain.value = 0; B.w.gain.setTargetAtTime(0, AC.c.currentTime, 0.03); setTimeout(function () { try { B.w.disconnect(); B.e.disconnect(); } catch (e) { /* ok */ } }, 300); } catch (e) { /* ok */ } }
function dlBus(k, P) {
  var m = auMus(), B = DLB[k], novo = false; if (B && (B.out !== m || B.dp !== P.dp)) { dlFim(k); B = null; }
  if (!B) { B = DLB[k] = dlMk(AC.c, m, P); novo = true; } dlPoe(B, P, AC.c.currentTime, novo); return B.e;
}
/* ---------- Efeitos por faixa: phaser, chorus, tremolo e slice. Ficam entre a nota e a saída, e o eco sai depois deles.
   Tremolo e slice seguem o andamento: tocando, o ciclo recomeça a cada compasso; parado, na primeira nota ---------- */
var FXB = [], FXT0 = 0;
function fxTem(P) { return !!(P && (P.ch || P.ph || P.tr || P.sl)); }
function fxHz(i) { return syBpm() / 60 / SY_FIG[i || 4][1]; }
function fxMk(c, d, tk) {
  function g(v) { var n = c.createGain(); if (v !== undefined) n.gain.value = v; return n; }
  function lfo(hz, prof, alvo) { var o = c.createOscillator(), k = g(prof); o.frequency.value = hz; o.connect(k); k.connect(alvo); o.start(); return o; }
  var B = { c: c, d: d, tk: tk, e: g(), k: '', fim: 0 }, n1 = g(), n2 = g(), i, ap, x;
  /* phaser: quatro passa-tudo varrendo juntos, somados ao som direto */
  var ps = g(1), pw = g(0), po = c.createOscillator(), pk = g(1500); po.frequency.value = 0.4; po.connect(pk); po.start(); B.e.connect(ps); ps.connect(n1); x = B.e;
  for (i = 0; i < 4; i++) { ap = c.createBiquadFilter(); ap.type = 'allpass'; ap.Q.value = 0.6; ap.frequency.value = [320, 640, 1280, 2560][i]; pk.connect(ap.detune); x.connect(ap); x = ap; }
  x.connect(pw); pw.connect(n1);
  /* chorus: duas cópias com atraso que ondula, uma para cada lado */
  var cd = g(1), cw = g(0); n1.connect(cd); cd.connect(n2); cw.connect(n2);
  [[0.015, 0.8, 0.0035, -0.8], [0.022, 1.15, -0.004, 0.8]].forEach(function (v) { var a = c.createDelay(0.05), pn = c.createStereoPanner(); a.delayTime.value = v[0]; pn.pan.value = v[3]; lfo(v[1], v[2], a.delayTime); n1.connect(a); a.connect(pn); pn.connect(cw); });
  /* tremolo (onda suave) e slice (liga e desliga) */
  var am = g(1), sm = g(1), pg = g(1), pd = g(0), pat = '', pb = null, ps0 = null, pt0 = 0, tl = g(0), sc = g(0), sh = c.createWaveShaper(), cv = new Float32Array(1025);
  for (i = 0; i < 1025; i++) cv[i] = Math.tanh(12 * (i / 512 - 1 + 0.15));
  sh.curve = cv; tl.connect(am.gain); sh.connect(sc); sc.connect(sm.gain);
  var cos = c.createPeriodicWave(new Float32Array([0, 1]), new Float32Array([0, 0])), o1 = null, o2 = null, h1 = 4, h2 = 8;
  var dg = g(0); n2.connect(am); am.connect(sm); sm.connect(pg); pg.connect(d); pg.connect(dg); pd.connect(pg.gain);
  /* slice desenhado: um ciclo de 16 semicolcheias num laço que comanda o volume */
  function pdur() { return 240 / syBpm(); }
  function ptoca(t, off) {
    if (ps0) { try { ps0.stop(t); } catch (e) { /* ok */ } ps0 = null; }
    if (!pb) return;
    ps0 = c.createBufferSource(); ps0.buffer = pb; ps0.loop = true; ps0.playbackRate.value = pb.duration / pdur(); ps0.connect(pd); ps0.start(t, off / pdur() * pb.duration);
  }
  B.lfo = function (t, tp) {
    var a = tp === undefined ? t : tp, roda = c === AC.c && Fora.drOn() && FXT0;
    pt0 = roda ? FXT0 : a; ptoca(a, roda ? ((a - FXT0) % pdur() + pdur()) % pdur() : 0);
    if (o1) try { o1.stop(t); o2.stop(t); } catch (e) { /* ok */ }
    o1 = c.createOscillator(); o1.setPeriodicWave(cos); o1.frequency.value = h1; o1.connect(tl); o1.start(t);
    o2 = c.createOscillator(); o2.frequency.value = h2; o2.connect(sh); o2.start(t);
  };
  B.poe = function (P, t, ja) {
    var m = (P.ph || 0) / 100, ch = (P.ch || 0) / 100, tr = (P.tr || 0) / 100, sl = (P.sl || 0) / 100, k;
    h1 = fxHz(P.tf); h2 = fxHz(P.sf); var sp = sl && P.sp ? P.sp : ''; k = [m, ch, tr, sl, h1, h2, sp, syBpm()].join(); if (B.k === k) return; B.k = k;
    if (sp !== pat) {
      pat = sp; pb = null;
      if (sp) { pb = c.createBuffer(1, 4096, c.sampleRate); var pc = pb.getChannelData(0), q; for (q = 0; q < 4096; q++) pc[q] = +sp[q >> 8] / 8; }
      if (!ja) { var du = pdur(); ptoca(t, pb ? ((t - pt0) % du + du) % du : 0); }
    } else if (ps0) ps0.playbackRate.setValueAtTime(pb.duration / pdur(), t);
    var dp = sp ? sl : 0; if (sp) sl = 0;
    if (ja) { pg.gain.value = 1 - dp; pd.gain.value = dp; } else { pg.gain.setTargetAtTime(1 - dp, t, 0.02); pd.gain.setTargetAtTime(dp, t, 0.02); }
    [[ps.gain, 1 - 0.4 * m], [pw.gain, 0.6 * m], [cd.gain, 1 - 0.3 * ch], [cw.gain, 0.75 * ch], [am.gain, 1 - tr / 2], [tl.gain, tr / 2], [sm.gain, 1 - sl / 2], [sc.gain, sl / 2]].forEach(function (v) { if (ja) v[0].value = v[1]; else v[0].setTargetAtTime(v[1], t, 0.03); });
    if (o1) { o1.frequency.setTargetAtTime(h1, t, 0.02); o2.frequency.setTargetAtTime(h2, t, 0.02); }
  };
  B.dg = dg; return B;
}
/* o eco da faixa sai depois dos efeitos */
function fxDl(B, P) {
  if (B.c !== AC.c) return;
  if (P.dl) { var e = dlBus(B.tk, P); if (B.dle !== e) { if (B.dle) try { B.dg.disconnect(B.dle); } catch (x) { /* ok */ } B.dg.connect(e); B.dle = e; } }
  B.dg.gain.value = P.dl ? 1 : 0;
}
/* entrada dos efeitos da faixa para uma nota de t até fim; nulo quando a faixa nunca usou efeito */
function fxNo(c, d, tk, P, t, fim) {
  var M = d._fx || (d._fx = {}), B = M[tk], tocando = c === AC.c && Fora.drOn();
  if (!B) {
    if (!fxTem(P)) return null;
    B = M[tk] = fxMk(c, d, tk); B.poe(P, t, true); if (c === AC.c) { FXB = FXB.filter(function (x) { return x.c === AC.c; }); FXB.push(B); }
    var hz = fxHz(P.sl ? P.sf : P.tf); B.lfo(tocando && FXT0 ? FXT0 + Math.ceil((t - FXT0) * hz - 0.01) / hz : t, t);
  } else { B.poe(P, t); if (!tocando && t > B.fim + 0.08) B.lfo(t); }
  B.fim = Math.max(B.fim, fim); fxDl(B, P); return B.e;
}
function fxSync(t) { FXT0 = t; FXB.forEach(function (B) { if (B.c === AC.c) B.lfo(t); }); }
/* piano, violão e piano elétrico saem juntos: portas levam o som para os efeitos da faixa da nota e calam o direto */
function fxPorta(X, tk, P, t, fim) {
  var G = X.fx || (X.fx = {}), on = !!(tk && fxTem(P)), k, e;
  if (!X.g || !X.seco) return false;
  if (on) { e = fxNo(AC.c, X.to, tk, P, t, fim); if (!G[tk] || G[tk].e !== e) { G[tk] = { n: AC.c.createGain(), e: e }; G[tk].n.gain.value = 0; X.g.connect(G[tk].n); G[tk].n.connect(e); } }
  for (k in G) G[k].n.gain.setValueAtTime(on && k === tk ? 1 : 0, Math.max(AC.c.currentTime, t - 0.002));
  X.seco.gain.setValueAtTime(on ? 0 : 1, Math.max(AC.c.currentTime, t - 0.002));
  return on;
}
/* piano, violão e piano elétrico saem juntos por um ganho só: a porta abre para a faixa que tem delay e fecha nas outras */
function dlPorta(X, tk, P, t) {
  var G = X.dl || (X.dl = {}), k, e; if (!X.g) return;
  if (P && P.dl) { e = dlBus(tk, P); if (!G[tk] || G[tk].e !== e || G[tk].de !== X.g) { if (G[tk]) try { X.g.disconnect(G[tk].n); G[tk].n.disconnect(); } catch (x) { /* ok */ } G[tk] = { n: AC.c.createGain(), e: e, de: X.g }; G[tk].n.gain.value = 0; X.g.connect(G[tk].n); G[tk].n.connect(e); } }
  for (k in G) G[k].n.gain.setValueAtTime(k === tk && P && P.dl ? 1 : 0, Math.max(AC.c.currentTime, t - 0.002));
}
function syPre(k) { var o = Object.assign({ p: k }, SY_X, SY_DL, SY_P[k]); delete o.n; delete o.g; delete o.b; return o; }
function syLr(x) { return 0.1 * Math.pow(120, x / 100); }
function syLhz(P) { return P.lb ? syBpm() / 60 / SY_FIG[P.lb][1] : syLr(P.lr); }
/* quanto o LFO mexe: cents na altura e no filtro, metade do ganho no volume */
function syLd(P) { var d = P.ld / 100; return P.lt === 'p' ? d * d * 700 : P.lt === 'f' ? d * 2600 : d * 0.48; }
/* curva do drive; o ganho de volta iguala o volume com e sem drive */
function syCv(dr) {
  if (SY_CV[dr]) return SY_CV[dr]; var k = 1 + Math.pow(dr / 100, 1.6) * 24, a = new Float32Array(1025), i, x, e = 0, o = 0;
  for (i = 0; i < 1025; i++) a[i] = Math.tanh(k * (i / 512 - 1) * 2);
  for (i = 0; i < 64; i++) { x = 0.42 * Math.sin(i / 32 * Math.PI); e += x * x; o += Math.pow(Math.tanh(k * x), 2); }
  return SY_CV[dr] = { c: a, g: Math.sqrt(e / o) };
}
function syHz(c) { return 80 * Math.pow(2, c / 100 * 7.6); }
function syKey(id) { return (Au.trk || (BS_BY[id] ? 'bs' : 'ch')) + ':' + id; }
/* ajuste feito numa gravação, ou nada */
function syDe(id) { var y = S.dr && S.dr.sy; return id && y && Au.trk + (BS_BY[id] && !Au.trk ? 'bs' : '') ? y[syKey(id)] || null : null; }
function syIni(tk, id) {
  if (id === 'syn' || id === 'synb') return syPre(SY_D[tk] || 'pluck');
  var R = { organ: 140, pad: 400, flute: 180, synth: 500, choir: 500, bell: 900 }; return Object.assign(SY_EXT[id] ? { c: 100, a: 0, r: SY_EXT[id] } : { c: 50, a: 0, r: R[id] || 90 }, SY_DL);
}
function syGet(tk, id) { return (S.dr.sy && S.dr.sy[tk + ':' + id]) || syIni(tk, id); }
/* volume que iguala os sons: soma as parciais que o filtro deixa passar, com peso menor para o subgrave */
function syLv(P, hz) {
  var fc = syHz(P.c), Q = Math.pow(10, syQ(P) / 20), s = 0, h, a, f, x, H, w; if (P.lv && P.lk === P.w + P.c + '/' + P.q + '/' + hz) return P.lv;
  for (h = 1; h < 40; h++) {
    a = P.w === 'sine' ? (h === 1 ? 1 : 0) : P.w === 'sawtooth' ? 0.637 / h : h % 2 ? (P.w === 'square' ? 1.273 / h : 0.81 / h / h) : 0; if (!a) continue;
    f = hz * h; x = f / fc; H = 1 / Math.sqrt((1 - x * x) * (1 - x * x) + x * x / Q / Q); w = f * f / (f * f + 8100) * (f > 1500 ? 1.4 : 1); s += Math.pow(a * H * w, 2);
  }
  Object.defineProperty(P, 'lk', { value: P.w + P.c + '/' + P.q + '/' + hz, writable: true, configurable: true }); Object.defineProperty(P, 'lv', { value: Math.max(0.15, Math.min(1.6, 0.3 / Math.sqrt(s / 2 + 1e-6))), writable: true, configurable: true }); return P.lv;
}
function syQ(P) { return P.q / 100 * 22 - 3; }
function syLeve() { return window.matchMedia('(max-width: 720px), (pointer: coarse)').matches; }
var SY_ON = [], SY_LV = { ml: 0.28, bs: 0.14, pd: 0.19, ch: 0.22 }; /* medidos contra flauta, baixo gravado e cordas */
function synMk(c, d) {
  var live = [], mono = [], ult = {};
  return {
    ready: Promise.resolve(),
    start: function (o) {
      var tk = Au.trk || (o.bs ? 'bs' : 'ch'), P = syGet(tk, tk === 'bs' ? 'synb' : 'syn'), m = o.note + 12 * (P.oc | 0), hz = mhz(m), t = Math.max(c.currentTime, o.time || 0), v = o.velocity / 112, dry = !!Au.dry;
      var lv = syLeve(), n = P.u < 3 ? 1 : lv || tk === 'ch' ? 3 : 5, rl = Math.max(0.02, dry ? Math.min(0.04, P.r / 1000) : P.r / 1000), at = Math.max(0.002, P.a / 1000), tau = Math.max(0.02, P.d / 3000), su = P.s / 100;
      var bt = tk === 'bs' ? Au.art || '' : ''; if (bt === 'm') { o = Object.assign({}, o, { duration: 0.05 }); dry = true; rl = 0.03; } if (bt === 'h' || bt === 'p') v *= 0.75;
      var end = t + Math.max(dry ? 0.04 : 0.06, o.duration), fim = end + rl * 1.6, f = c.createBiquadFilter(), g = c.createGain(), k = c.createGain(), pk = SY_LV[tk] * (1.6 - su * 0.6) * syLv(P, tk === 'bs' ? 65 : tk === 'ml' ? 440 : 262) * v / Math.sqrt((n + 1) / 2), i, me;
      var ky = Math.pow(hz / 262, 0.35), fc = Math.min(c.sampleRate * 0.45, Math.max(40, syHz(P.c) * ky)), os = [], mg = n > 1 ? c.createChannelMerger(2) : null;
      f.type = 'lowpass'; f.Q.value = syQ(P); f.frequency.setValueAtTime(fc, t);
      if (P.e) { f.frequency.setValueAtTime(Math.min(c.sampleRate * 0.45, fc * Math.pow(2, P.e / 25 * (0.5 + v / 2))), t); f.frequency.setTargetAtTime(fc, t + at, tau); }
      for (i = 0; i < n; i++) {
        var w = c.createOscillator(), x = n > 1 ? i / (n - 1) * 2 - 1 : 0; w.type = P.w; w.frequency.value = hz; w.detune.value = x * P.u * 0.2 + (i % 2 ? 1 : -1) * P.u * 0.015;
        if (!mg) w.connect(f); else { if (x <= 0) w.connect(mg, 0, 0); if (x >= 0) w.connect(mg, 0, 1); } w.start(t); w.stop(fim + 0.05); os.push(w);
      }
      /* segunda onda: entra no mesmo filtro, com o volume total mantido */
      var m2 = (P.m2 | 0) / 100, ent = f;
      if (m2) {
        var g1 = c.createGain(), g2 = c.createGain(), w2 = c.createOscillator(); g1.gain.value = 1 / Math.sqrt(1 + m2 * m2);
        g2.gain.value = m2 * g1.gain.value * Math.sqrt((n + 1) / 2) * SY_RMS[P.w] / SY_RMS[P.w2]; w2.type = P.w2; w2.frequency.value = hz * Math.pow(2, P.t2 / 12); w2.detune.value = 3;
        if (mg) mg.connect(g1); else { os[0].disconnect(); os[0].connect(g1); } g1.connect(f); w2.connect(g2); g2.connect(f); w2.start(t); w2.stop(fim + 0.05); os.push(w2); ent = null;
      }
      if (mg && ent) mg.connect(f);
      /* glide: só em linhas de uma nota (melodia e baixo), a partir da nota anterior se ela acabou há pouco */
      if (tk === 'ml' || tk === 'bs') {
        var ua = ult[tk];
        var gl = tk === 'bs' && Au.art === 's' ? 90 : tk === 'bs' && (Au.art === 'h' || Au.art === 'p') ? 8 : P.gl;
        if (gl && ua && ua.t < t - 0.02 && t - ua.f < 1.5 && ua.h !== hz) os.forEach(function (w, i) { var z = i === n ? Math.pow(2, P.t2 / 12) : 1; w.frequency.setValueAtTime(ua.h * z, t); w.frequency.exponentialRampToValueAtTime(hz * z, t + gl / 1000); });
        if (tk === 'bs' && Au.art === 'v') { var vl = c.createOscillator(), vk = c.createGain(); vl.frequency.value = 5.2; vk.gain.setValueAtTime(0, t + 0.12); vk.gain.linearRampToValueAtTime(26, t + 0.4); vl.connect(vk); os.forEach(function (w) { vk.connect(w.detune); }); vl.start(t); vl.stop(fim + 0.05); }
        ult[tk] = { t: t, f: end, h: hz };
      }
      /* o nível no fim da nota é calculado, para a soltura começar de onde o som está */
      var nv = end <= t + at ? (end - t) / at : su + (1 - su) * Math.exp(-(end - t - at) / tau);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(pk * Math.min(1, (end - t) / at), Math.min(end, t + at));
      if (end > t + at) { g.gain.setTargetAtTime(pk * su, t + at, tau); g.gain.setValueAtTime(pk * nv, end); } g.gain.setTargetAtTime(0, end, rl / 4);
      var sai = f, dv, ws, dp, tr = null, lf = null, lg = null;
      if (P.dr) { dv = syCv(P.dr); ws = c.createWaveShaper(); dp = c.createGain(); i = syLv(P, tk === 'bs' ? 65 : tk === 'ml' ? 440 : 262) / Math.sqrt((n + 1) / 2) / 2; dp.gain.value = i; ws.curve = dv.c; if (!lv) ws.oversample = '2x'; f.connect(dp); dp.connect(ws); sai = c.createGain(); sai.gain.value = dv.g / i / 2 * (tk === 'bs' ? 1.7 : 1); ws.connect(sai); }
      sai.connect(g);
      if (P.lt && P.ld) {
        lf = c.createOscillator(); lg = c.createGain(); lf.type = P.lw; lf.frequency.value = syLhz(P); lg.gain.value = syLd(P); lf.connect(lg);
        if (P.lt === 'v') { tr = c.createGain(); tr.gain.value = 1 - lg.gain.value; lg.connect(tr.gain); g.connect(tr); } else if (P.lt === 'f') lg.connect(f.detune); else os.forEach(function (w) { lg.connect(w.detune); });
        lf.start(t); lf.stop(fim + 0.05);
      }
      (tr || g).connect(k); var fxe = fxNo(c, d, tk, P, t, fim); k.connect(fxe || d); if (!fxe && P.dl && c === AC.c) k.connect(dlBus(tk, P)); if (lf) os.push(lf); me = { t: t, k: k, os: os, f: f, tk: tk, ky: ky, lf: lf, lg: lg, tr: tr, lt: P.lt };
      me.cala = function (q) { try { k.gain.setValueAtTime(1, q); k.gain.linearRampToValueAtTime(0, q + 0.02); os.forEach(function (w) { w.stop(q + 0.04); }); } catch (e) { /* já parou */ } };
      if (tk === 'bs') { mono = mono.filter(function (e) { if (e.t >= t - 0.02) return true; e.cala(t - 0.002); return false; }); mono.push(me); }
      live.push(me); SY_ON.push(me); while (live.length > (lv ? 10 : 24)) live.shift().cala(t);
      os[0].onended = function () { live = live.filter(function (x) { return x !== me; }); SY_ON = SY_ON.filter(function (x) { return x !== me; }); try { k.disconnect(); } catch (e) { /* ok */ } };
    },
    stop: function () { live.forEach(function (x) { x.os.forEach(function (w) { try { w.stop(); } catch (e) { /* ok */ } }); }); live = []; mono = []; ult = {}; }
  };
}
/* mexer no brilho com a nota soando muda a nota */
function syVivo(tk, P) { var n = AC.c && AC.c.currentTime; if (DLB[tk] && DLB[tk].dp === P.dp) dlPoe(DLB[tk], P, n); FXB.forEach(function (B) { if (B.tk !== tk || B.c !== AC.c) return; B.poe(P, n); fxDl(B, P); }); SY_ON.forEach(function (x) { if (x.tk !== tk) return; x.f.frequency.cancelScheduledValues(n); x.f.frequency.setTargetAtTime(Math.min(AC.c.sampleRate * 0.45, Math.max(40, syHz(P.c) * x.ky)), n, 0.03); x.f.Q.setTargetAtTime(syQ(P), n, 0.03); if (x.lf && x.lt === P.lt) { var dp = syLd(P); x.lf.frequency.setTargetAtTime(syLhz(P), n, 0.02); x.lg.gain.setTargetAtTime(dp, n, 0.03); if (x.tr) x.tr.gain.setTargetAtTime(1 - dp, n, 0.03); } }); }
SAMP.syn = { own: 1, mk: synMk }; SAMP.synb = { own: 1, mk: function (c, d) { var y = synMk(c, d), s = y.start; y.start = function (o) { o.bs = 1; s(o); }; return y; } };
function syEnt(a, b) { return function (v) { return typeof v === 'number' && v >= a && v <= b && Math.round(v) === v; }; }
var SY_LIM = { oc: syEnt(-2, 2), w2: function (v) { return !!SY_W[v]; }, m2: syEnt(0, 100), t2: function (v) { return v === -12 || v === 0 || v === 12; }, gl: syEnt(0, 1000), dr: syEnt(0, 100), lt: function (v) { return v === '' || v === 'p' || v === 'f' || v === 'v'; }, lw: function (v) { return !!SY_W[v]; }, lr: syEnt(0, 100), ld: syEnt(0, 100), lb: syEnt(0, 6), dl: syEnt(0, 100), df: syEnt(0, 100), db: syEnt(0, 7), dt: syEnt(0, 100), dp: syEnt(0, 1), ch: syEnt(0, 100), ph: syEnt(0, 100), tr: syEnt(0, 100), tf: syEnt(1, 6), sl: syEnt(0, 100), sf: syEnt(1, 6), sp: function (v) { return typeof v === 'string' && /^([0-8]{16})?$/.test(v); } };
/* confere um ajuste guardado ou vindo de fora */
function syOk(id, o) {
  var B = syIni('', id), r = {}, L = { c: 100, q: 100, a: 2000, r: 4000, u: 100, d: 4000, s: 100, e: 100 }; if (!o || typeof o !== 'object') return null;
  Object.keys(B).forEach(function (k) { r[k] = k === 'w' ? (SY_W[o.w] ? o.w : B.w) : k === 'p' ? (SY_P[o.p] ? o.p : '') : k === 'n' ? undefined : SY_LIM[k] ? (SY_LIM[k](o[k]) ? o[k] : B[k]) : typeof o[k] === 'number' && o[k] >= 0 && o[k] <= L[k] ? o[k] : B[k]; }); delete r.n; return r;
}
/* a internet voltou: tenta de novo o que falhou */
window.addEventListener('online', function () { for (var k in SAMP) SAMP[k].fail = 0; });
function sampGet(id) {
  var S = SAMP[id]; if (!S || (!S.own && typeof SMPLR === 'undefined')) return null;
  if (S.ctx !== AC.c) { if (S.inst) { try { S.inst.stop(); } catch (e) { /* ok */ } } S.ctx = AC.c; S.inst = null; S.g = null; S.ok = false; S.fail = 0; S.to = null; }
  if (!S.inst && !S.fail) {
    try {
      S.g = AC.c.createGain(); S.inst = S.mk(AC.c, S.g); var me = S.inst; S.ld = 1; sampPaint();
      me.ready.then(function () { if (S.inst === me) { S.ok = true; S.ld = 0; sampPaint(); } }, function () { if (S.inst === me) { S.fail = 1; S.ld = 0; S.inst = null; sampPaint(); } });
    } catch (e) { S.fail = 1; S.ld = 0; S.inst = null; sampPaint(); }
  }
  if (!S.ok) return null;
  var mus = S.gt ? auGuitarBus() : BS_BY[id] ? auMusBs() : auMus(); if (S.to !== mus) { try { S.g.disconnect(); if (S.seco) S.seco.disconnect(); } catch (e) { /* ok */ } S.dl = S.fx = S.seco = null; if (S.own) S.g.connect(mus); else { S.seco = AC.c.createGain(); S.g.connect(S.seco); S.seco.connect(mus); } S.to = mus; }
  return S.inst;
}
function sampWarm(id) { try { id = typeof id === 'string' ? id : Au.inst; if (id === 'guitar') id = 'g_' + Au.gtr; if (SAMP[id]) { ctxOk(); sampGet(id); } } catch (e) { /* ok */ } }
function sampPaint() {
  if (typeof gSync === 'function') gSync();
  var el = document.getElementById('samp-st'); if (!el) return; var S = SAMP.piano, t, k;
  if (typeof SMPLR === 'undefined') { t = 'Piano com samples: a biblioteca não carregou. Por enquanto toca um som de reserva.'; k = 'bad'; }
  else if (S.ok) { t = 'Piano com samples reais: pronto.'; k = 'ok'; }
  else if (S.fail) { t = 'Piano com samples: não foi possível baixar (sem internet ou bloqueado nesta página). Por enquanto toca um som de reserva. Abra o arquivo no Chrome, fora do claude.ai.'; k = 'bad'; }
  else if (S.ld) { t = 'Piano com samples reais: carregando (cerca de 4 MB).'; k = 'wait'; }
  else { t = 'Piano com samples reais: começa a carregar quando você escolhe o piano ou toca um acorde de piano.'; k = ''; }
  el.textContent = t; el.className = 'ohint samp ' + k;
}
document.addEventListener('pointerdown', function () { if (SAMP[Au.inst] || (Au.inst === 'guitar' && !(navigator.connection && navigator.connection.saveData))) sampWarm(); }, true);
document.addEventListener('pointerover', function (e) { var n = e.target; if (n && n.closest && n.closest('#c-ipick, #c-ipop')) sampWarm('piano'); }, true);
function sampStop() { for (var k in SAMP) { var S = SAMP[k]; if (S.inst && S.ok) { try { S.inst.stop(); } catch (e) { /* ok */ } } } }
function pluckSite(m, t, vel, dur, str) {
  var out = Au.gate || auMus(), hz = mhz(m), o, o2, g, f, i, p, o3;
  if (Au.inst === 'guitar' && GTR[Au.gtr].f) {
    var gi = sampGet('g_' + Au.gtr);
    if (gi) { try { gi.start({ note: m, vel: vel, time: t, duration: dur, str: str }); return; } catch (e) { /* cai no som sintetizado */ } }
  }
  if (SAMP[Au.inst]) {
    var si = sampGet(Au.inst);
    if (si) { try { var sA = syDe(Au.inst), sX = sA && SY_EXT[Au.inst] ? { lpfCutoffHz: syHz(sA.c), ampRelease: Au.dry ? 0.04 : sA.r / 1000 } : null; si.start(Object.assign({ note: m, velocity: Math.max(1, Math.min(127, Math.round(vel * 112))), time: t, duration: Math.max(Au.dry ? 0.04 : 0.15, dur), ampRelease: Au.dry ? 0.04 : undefined }, sX || {})); if (SY_EXT[Au.inst]) { var sS = SAMP[Au.inst], com = (sS.fx || fxTem(sA)) && fxPorta(sS, Au.trk, sA, t, t + dur); if (sS.dl || (sA && sA.dl)) dlPorta(sS, Au.trk, com ? null : sA, t); } return; } catch (e) { /* cai no som sintetizado */ } }
  }
  if (BS_BY[Au.inst]) {
    /* baixo elétrico de reserva: triângulo + oitava suave, filtro que fecha */
    var lenB = Math.min(dur + 0.25, 2.5), pk = 0.34 * vel;
    g = AC.c.createGain(); f = AC.c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(Math.min(1800, hz * 9), t); f.frequency.exponentialRampToValueAtTime(Math.max(220, hz * 2.4), t + 0.25);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(pk, t + 0.01); g.gain.exponentialRampToValueAtTime(pk * 0.5, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + lenB);
    f.connect(g); g.connect(Au.gate || auMusBs());
    o = AC.c.createOscillator(); o2 = AC.c.createOscillator(); var og = AC.c.createGain();
    o.type = 'triangle'; o.frequency.value = hz; o2.type = 'sine'; o2.frequency.value = hz * 2; og.gain.value = 0.18;
    o.connect(f); o2.connect(og); og.connect(f); o.start(t); o2.start(t); o.stop(t + lenB + 0.05); o2.stop(t + lenB + 0.05);
    return;
  }
  if (Au.inst === 'piano') {
    /* martelo + cordas: parciais com queda rápida nos agudos e cauda longa nos graves */
    var len = Math.min(dur * 1.6 + 0.4, 4.2) * (hz < 250 ? 1.3 : hz > 700 ? 0.65 : 1);
    g = AC.c.createGain(); f = AC.c.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.setValueAtTime(Math.min(9000, hz * 9), t); f.frequency.exponentialRampToValueAtTime(Math.max(900, hz * 2.2), t + 0.35);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2 * vel, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.055 * vel, t + 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    f.connect(g); g.connect(out);
    [1, 2, 3, 4, 5, 6].forEach(function (k, idx) {
      var w = AC.c.createOscillator(), wg = AC.c.createGain();
      w.type = 'sine'; w.frequency.value = hz * k * (1 + 0.00012 * k * k); wg.gain.value = [1, .55, .3, .2, .1, .06][idx] / 1.7;
      w.connect(wg); wg.connect(f); w.start(t); w.stop(t + len + 0.05);
    });
    o3 = AC.c.createOscillator(); p = AC.c.createGain();
    o3.type = 'sine'; o3.frequency.value = hz * 1.003; p.gain.value = 0.35 / 1.7; o3.connect(p); p.connect(f); o3.start(t); o3.stop(t + len + 0.05);
    return;
  }
  if (Au.inst === 'rhodes') {
    /* piano elétrico: FM com índice que cai (ataque de martelo, corpo de sino) e cauda longa */
    var lenR = Math.min(dur * 1.5 + 1.2, 5.5), peakR = 0.2 * vel;
    g = AC.c.createGain(); f = AC.c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.min(7000, 1800 + hz * 5);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peakR, t + 0.005);
    g.gain.exponentialRampToValueAtTime(peakR * 0.42, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + lenR);
    f.connect(g); g.connect(out);
    o = AC.c.createOscillator(); o2 = AC.c.createOscillator(); var mg = AC.c.createGain(), bell = AC.c.createOscillator(), bg = AC.c.createGain();
    o.type = 'sine'; o.frequency.value = hz; o2.type = 'sine'; o2.frequency.value = hz;
    mg.gain.setValueAtTime(hz * (1.1 + 1.6 * vel), t); mg.gain.exponentialRampToValueAtTime(hz * 0.16, t + 0.9);
    o2.connect(mg); mg.connect(o.frequency);
    bell.type = 'sine'; bell.frequency.value = hz * 7; bg.gain.setValueAtTime(0.05 * vel, t); bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    bell.connect(bg); bg.connect(f); o.connect(f);
    [o, o2, bell].forEach(function (w) { w.start(t); w.stop(t + lenR + 0.05); });
    return;
  }
  if (/^(pad|flute|synth|choir|bell|syn)$/.test(Au.inst)) {
    /* sustentados: pad de cordas (dente de serra desafinado) ou flauta (senoide suave) */
    var endS = t + Math.max(dur, 0.5), relS = 0.4, lvl = (Au.inst !== 'flute' ? 0.07 : 0.09) * vel;
    g = AC.c.createGain(); f = AC.c.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = Au.inst !== 'flute' ? 1400 : 2600;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(lvl, t + (Au.inst !== 'flute' ? 0.35 : 0.12));
    g.gain.setValueAtTime(lvl, endS); g.gain.linearRampToValueAtTime(0.0001, endS + relS);
    f.connect(g); g.connect(out);
    var dets = Au.inst !== 'flute' ? [-7, 0, 7] : [0];
    dets.forEach(function (dc) {
      var w = AC.c.createOscillator(), wg = AC.c.createGain();
      w.type = Au.inst !== 'flute' ? 'sawtooth' : 'sine'; w.frequency.value = hz; w.detune.value = dc;
      wg.gain.value = 1 / dets.length; w.connect(wg); wg.connect(f);
      w.start(t); w.stop(endS + relS + 0.05);
    });
    return;
  }
  if (Au.inst === 'organ') {
    /* órgão: barras de registro (8', 4', 2 2/3', 2'), nota sustentada com ataque suave e vibrato leve */
    var end = t + Math.max(dur, 0.5), rel = 0.14;
    g = AC.c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.11 * vel, t + 0.025);
    g.gain.setValueAtTime(0.11 * vel, end); g.gain.linearRampToValueAtTime(0.0001, end + rel);
    g.connect(out);
    var lfo = AC.c.createOscillator(), lg = AC.c.createGain();
    lfo.frequency.value = 5.6; lg.gain.value = 3.5; lfo.connect(lg); lfo.start(t); lfo.stop(end + rel + 0.05);
    [[1, 1], [2, 0.7], [3, 0.35], [4, 0.45], [0.5, 0.5]].forEach(function (pr) {
      var w = AC.c.createOscillator(), wg = AC.c.createGain();
      w.type = 'sine'; w.frequency.value = hz * pr[0]; wg.gain.value = pr[1] / 3;
      lg.connect(w.detune); w.connect(wg); wg.connect(g); w.start(t); w.stop(end + rel + 0.05);
    });
    return;
  }
  try {
    var src = AC.c.createBufferSource(), lp = AC.c.createBiquadFilter(), eg = AC.c.createGain(), hold = Math.max(0.3, Math.min(dur, 2.6));
    src.buffer = ksBuf(m, Au.inst === 'nylon'); src.playbackRate.value = 1 + (Math.random() - 0.5) * 0.0016;
    lp.type = 'lowpass'; lp.frequency.value = Au.inst === 'nylon' ? Math.min(4200, 1300 + vel * 1500 + hz) : Math.min(9000, 1800 + vel * 3600 + hz * 2);
    var lvl = 0.22 * vel * (hz < 120 ? 1.15 : hz > 500 ? 0.85 : 1);
    eg.gain.setValueAtTime(lvl, t); eg.gain.setValueAtTime(lvl, t + hold); eg.gain.linearRampToValueAtTime(0.0001, t + hold + 0.16);
    src.connect(lp); lp.connect(eg); eg.connect(auGuitarBus());
    if (Au.inst === 'guitar') { var kg = AC.c.createGain(); eg.disconnect(); eg.connect(kg); kg.connect(auGuitarBus()); gCut(Au.gst, gStr(Au.gst, m, t, str), m, t, kg, src); }
    src.start(t); src.stop(t + hold + 0.2);
    return;
  } catch (e) { /* cai para o oscilador simples */ }
  o = AC.c.createOscillator(); o2 = AC.c.createOscillator(); g = AC.c.createGain();
  o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = hz; o2.frequency.value = hz * 2;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16 * vel, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); o2.connect(g); g.connect(out);
  o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
}
/* nota sustentada (base harmônica): ataque suave, fica de fundo */
function padNote(m, t, dur, vel, type) {
  if (cadMidiOn()) midiNote(m, t, Math.min(1, vel * 0.55), dur);
  if (!cadSiteOn()) return;
  var pd = sampGet('pad'); if (pd) { try { pd.start({ note: Math.max(36, m), vel: (type === 'sine' ? 0.34 : 0.3) * vel, time: t, duration: Math.max(0.3, dur - 0.4) }); return; } catch (e) { /* reserva */ } }
  var out = auMus(), hz = mhz(m), o = AC.c.createOscillator(), g = AC.c.createGain(), f = AC.c.createBiquadFilter(), peak = 0.045 * vel;
  o.type = type || 'sawtooth'; o.frequency.value = hz; if (type !== 'sine') o.detune.value = 4;
  f.type = 'lowpass'; f.frequency.value = type === 'sine' ? 900 : 1100;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + 0.2); g.gain.setValueAtTime(peak, t + Math.max(0.25, dur - 0.3)); g.gain.linearRampToValueAtTime(0.0001, t + dur);
  o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
}
var CLK = { click: { type: 'sine', f: [1300, 1900, 900], d: 0.05, k: 1 }, wood: { type: 'square', f: [1000, 1500, 760], d: 0.035, lp: 3200, k: 0.55 }, beep: { type: 'sine', f: [660, 880, 523], d: 0.09, k: 1 },
  /* tablatura: soa junto com a nota da guitarra, então é mais forte e mais áspero, para não sumir embaixo dela */
  tab: { type: 'square', f: [1300, 1900, 900], d: 0.045, lp: 4200, k: 1.6 } };
/* nível: 0 = subdivisão, 1 = tempo, 2 = acento */
function metClick(t, level, kind, vol) {
  var c = CLK[kind] || CLK.click, out = auOut(), o = AC.c.createOscillator(), g = AC.c.createGain();
  var peak = [0.08, 0.18, 0.3][level] * (vol || 1) * c.k;
  o.type = c.type; o.frequency.value = level === 2 ? c.f[1] : level === 1 ? c.f[0] : c.f[2];
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + c.d);
  var node = o;
  if (c.lp) { var lf = AC.c.createBiquadFilter(); lf.type = 'lowpass'; lf.frequency.value = c.lp; o.connect(lf); node = lf; }
  node.connect(g); g.connect(out); o.start(t); o.stop(t + c.d + 0.03);
}
function woodHit(t, vel) {
  var out = auOut(), o = AC.c.createOscillator(), g = AC.c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(950, t); o.frequency.exponentialRampToValueAtTime(520, t + 0.05);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.34 * vel, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.15);
}

/* ---------- BATERIA sintetizada: bumbo, caixa, aro, chimbal, tons e prato (sem amostras) ---------- */
function auDrums() {
  var m = auMus();
  if (Au.dr && Au.drM === m) return Au.dr;
  var g = AC.c.createGain();
  try { var cp = AC.c.createDynamicsCompressor(); cp.threshold.value = -16; cp.knee.value = 14; cp.ratio.value = 3.5; cp.attack.value = 0.004; cp.release.value = 0.14; g.connect(cp); cp.connect(m); } catch (e) { g.connect(m); }
  Au.dr = g; Au.drM = m; return g;
}
function auNoise() {
  if (Au.nz && Au.nzC === AC.c) return Au.nz;
  var sr = AC.c.sampleRate, b = AC.c.createBuffer(1, Math.floor(sr * 2), sr), d = b.getChannelData(0);
  for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  Au.nz = b; Au.nzC = AC.c; return b;
}
function drNoise(t, dur, vel, o) {
  var src = AC.c.createBufferSource(), g = AC.c.createGain(), node = src;
  src.buffer = auNoise();
  function f(type, hz, q) { var b = AC.c.createBiquadFilter(); b.type = type; b.frequency.value = hz; if (q) b.Q.value = q; node.connect(b); node = b; }
  if (o.hp) f('highpass', o.hp); if (o.bp) f('bandpass', o.bp, o.q || 1); if (o.lp) f('lowpass', o.lp);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.peak * vel), t + (o.att || 0.001)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  node.connect(g); g.connect(auDrums()); src.start(t, Math.random() * 1.5); src.stop(t + dur + 0.03);
}
function drTone(t, f0, f1, fd, dur, peak, vel, type) {
  var o = AC.c.createOscillator(), g = AC.c.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + fd);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * vel), t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(auDrums()); o.start(t); o.stop(t + dur + 0.03);
}
var DRUM = {
  k: function (t, v) { drTone(t, 150, 46, 0.09, 0.4, 0.95, v); drTone(t, 95, 52, 0.05, 0.14, 0.3, v, 'triangle'); drNoise(t, 0.014, v, { bp: 2800, q: 0.7, peak: 0.26 }); },
  s: function (t, v) { drTone(t, 220, 172, 0.06, 0.13, 0.42, v, 'triangle'); drNoise(t, 0.2, v, { hp: 1000, bp: 2600, q: 0.45, peak: 0.5 }); },
  r: function (t, v) { drTone(t, 1750, 1500, 0.012, 0.045, 0.28, v, 'triangle'); drTone(t, 480, 420, 0.012, 0.06, 0.3, v); drNoise(t, 0.03, v, { bp: 3300, q: 1.2, peak: 0.26 }); },
  h: function (t, v) { drNoise(t, 0.05, v, { hp: 7400, peak: 0.24 }); },
  a: function (t, v) { drNoise(t, 0.3, v, { hp: 6600, peak: 0.22, att: 0.003 }); },
  t1: function (t, v) { drTone(t, 240, 165, 0.11, 0.32, 0.75, v); drNoise(t, 0.02, v, { bp: 2200, q: 0.8, peak: 0.12 }); },
  t2: function (t, v) { drTone(t, 175, 118, 0.12, 0.36, 0.8, v); drNoise(t, 0.02, v, { bp: 2000, q: 0.8, peak: 0.12 }); },
  t3: function (t, v) { drTone(t, 128, 80, 0.13, 0.42, 0.85, v); drNoise(t, 0.02, v, { bp: 1800, q: 0.8, peak: 0.12 }); },
  c: function (t, v) { drNoise(t, 1.4, v, { hp: 4300, peak: 0.3, att: 0.004 }); drNoise(t, 0.6, v, { bp: 8200, q: 2, peak: 0.1, att: 0.004 }); }
};
/* relógio de precisão: agenda um pouco à frente no tempo do áudio e sincroniza o visual */
var mkClock = criarRelogio({ agora: function () { return AC.c.currentTime; }, ok: ctxOk });

/* ---------- reverb (bateria e guitarra) ---------- */
var DRVERB = {
  room: { s: 0.5, pre: 0.012, dec: 3.2, lp: 6500, g: 1 },
  hall: { s: 1.9, pre: 0.03, dec: 2.2, lp: 5000, g: 1.6 },
  plate: { s: 1.5, pre: 0, dec: 1.7, lp: 9000, g: 1.25 },
  spring: { s: 1.0, pre: 0, dec: 2.6, lp: 4200, g: 1.2 }
};
/* resposta de cada tipo de reverb, usada pela bateria e pela guitarra */
function rvBuf(kind) {
  var P = DRVERB[kind] || DRVERB.room, sr = AC.c.sampleRate, n = Math.floor(sr * P.s), pre = Math.floor(sr * P.pre), b = AC.c.createBuffer(2, n, sr), c, i, d, e, ii, j;
  for (c = 0; c < 2; c++) {
    d = b.getChannelData(c);
    for (i = pre; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - (i - pre) / (n - pre), P.dec);
    if (kind === 'spring') {
      /* ecos de mola: pulsos periódicos e curtos, que decaem */
      for (e = 0.022 + c * 0.003; e < P.s; e += 0.0215) {
        ii = Math.floor(e * sr);
        for (j = 0; j < 40 && ii + j < n; j++) d[ii + j] += (Math.random() * 2 - 1) * 0.5 * Math.pow(1 - e / P.s, 1.5) * Math.exp(-j / 6);
      }
    }
  }
  return b;
}

export { Fora, ctxOk, CH_INSTS, BS_INSTS, BS_BY, BS_OLD, BS_AKA, bsInst, CH_DR, chInst, OPENM2, Au, auMus, auMusBs, drMusRv, gRvSet, INST_ICON, pluck, GOPEN, sampThen, gSync, gtrUI, SAMP, SY_W, SY_EXT, SY_P, SY_D, SY_X, SY_FIG, SY_DL, DL_FIG, DLB, PX0, PXL, dlMs, dlPoe, dlBus, fxTem, fxSync, syPre, syLr, syHz, syIni, syGet, syQ, syVivo, SY_LIM, syOk, sampGet, sampWarm, sampPaint, sampStop, pluckSite, padNote, metClick, woodHit, auDrums, drNoise, drTone, DRUM, mkClock, DRVERB, rvBuf };
