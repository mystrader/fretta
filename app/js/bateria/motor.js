/* Fretta · bateria/motor.js: quem toca (portfólio, etapa 3, passo 4).
   O relógio `Dru` (o "tick" de cada passo), tocar uma peça, o baixo, os acordes e a melodia em volta, as notas do teclado e a gravação.
   Só importa de `bateria/dados` e do som. O que precisa desenhar (`drVis`, `drPage`, `drStSync`, `drHistUI`, `drSrc`) entra por `LIG`. */
import { DRVERB, Au, rvBuf, auDrums, pluckSite, GOPEN, auMusBs, auMus, ctxOk, drNoise, drTone, SY_DL, SY_LIM, PX0, dlBus, DRUM, mkClock, metClick, fxSync, sampWarm, sampStop } from 'fretta/audio';
import { dRp, DM, rpLo, rpHi, drFlOn, drSeq, drBsX, dMv, drArpHits, drBassPc, drComBaixo, drLowPc, drChordNotes, dEvDur, drArpOf, dVm, dBa, dBj, drChordAt, DV, drPartOf, drSeqBars, drBass3, drBass7, DBS, drSnap, drH, DRB, DRUL, DRQ, DRX, drPath, DRL, drRow, drFlUse, drKeys, dStp, DRMIDI, drKey, drVol, DRTRIM, DRRV, DROOM, drG0, recTick, recVzFim, DHUM, drSwOff, REC, dLv, drAudible, drEvs, drAt, padPula, padTick, recConta, dRoll, dPadBreak, dPadStart, dPdOn, dChordStart, dPadChord, dArpIx, dMl, dMlOn, drTot, mlLen, recVzUI, recFlush, recSolta, recCasa, recUI, LIG } from 'fretta/bateria/dados';
import { cadSiteOn, cadMidiOn, midiNote, MIDI, midiRaw } from 'fretta/midi';
import { AC, S, $ } from 'fretta/nucleo';

/* pratos que soam: curto corta cedo, normal é o natural, longo ganha cauda de sala */
var DRING = { c: 1, rd: 1, rb: 1, a: 1 }, DCY = {};
function auRoom(kind) {
  var P = DRVERB[kind] || DRVERB.room, key = 'rm' + kind;
  if (Au[key] && Au[key + 'C'] === AC.c) return Au[key];
  var cv = AC.c.createConvolver(), lp = AC.c.createBiquadFilter();
  cv.buffer = rvBuf(kind); lp.type = 'lowpass'; lp.frequency.value = P.lp;
  cv.connect(lp); lp.connect(auDrums()); Au[key] = cv; Au[key + 'C'] = AC.c; return cv;
}
function drRoomSend(g, amt) {
  var k = S.dr.room; if (!amt || !k || k === 'n') return;
  try { var w = AC.c.createGain(); w.gain.value = amt * ((DRVERB[k] || DRVERB.room).g) * 2 * S.dr.rv; g.connect(w); w.connect(auRoom(k)); } catch (e) { /* ok */ }
}
/* posição do toque: a música segue a ordem; mudou a ordem ou o trecho, a troca entra no próximo compasso */
var DQ = { km: {} };
function drStep(i) {
  var D = S.dr, R = dRp(), n = DM[D.m].n, j, sig, nx, f, x, lo, hi, k;
  DQ.wrap = false;
  /* loop no meio do compasso: anda casa a casa */
  if (R && R.on && (R.i || R.f)) {
    lo = rpLo(R); hi = rpHi(R); k = DQ.lk === undefined ? lo : DQ.lk + 1;
    if (DQ.lk === undefined || k < lo || k >= hi) {
      k = lo; DQ.wrap = true;
      if (DQ.par && R.up && S.m.bpm < R.mx) { if (!DQ.b0) DQ.b0 = S.m.bpm; LIG.setBpm(Math.min(R.mx, S.m.bpm + R.by)); }
    }
    if (k % n === 0 || DQ.wrap) { f = k % n === 0 && DQ.e && drFlOn(DQ.e.b, DQ.e.last); DQ.cr = !!(f && f.c); DQ.e = { b: Math.floor(k / n), o: -1, last: true }; }
    DQ.par = true; return DQ.lk = k;
  }
  /* o loop virou de compasso inteiro ou foi desligado tocando: segue da casa seguinte */
  if (DQ.par) {
    DQ.par = false; DQ.of = i - (DQ.lk + 1) % n; DQ.s = drSeq(true); DQ.p = -1; for (x = 0; x < DQ.s.length; x++) if (DQ.s[x].b === Math.floor(DQ.lk / n)) { DQ.p = x; break; }
    DQ.sig = JSON.stringify([D.bars, D.pt.map(function (p) { return p.b; }), D.od, R && R.on ? [R.a, R.b] : 0]);
  }
  j = (((i - (DQ.of || 0)) % n) + n) % n;
  if (j === 0) {
    sig = JSON.stringify([D.bars, D.pt.map(function (p) { return p.b; }), D.od, R && R.on ? [R.a, R.b] : 0]);
    f = DQ.e && drFlOn(DQ.e.b, DQ.e.last); DQ.cr = !!(f && f.c);
    if (!DQ.s || sig !== DQ.sig) {
      nx = DQ.s ? DQ.s[(DQ.p + 1) % DQ.s.length].b : DQ.st >= 0 ? DQ.st : -1; DQ.s = drSeq(true); DQ.sig = sig; DQ.p = 0;
      for (x = 0; nx >= 0 && x < DQ.s.length; x++) if (DQ.s[x].b === nx) { DQ.p = x; break; }
      DQ.wrap = true;
    } else if (++DQ.p >= DQ.s.length) {
      DQ.p = 0; DQ.wrap = true;
      if (R && R.on && R.up && S.m.bpm < R.mx) { if (!DQ.b0) DQ.b0 = S.m.bpm; LIG.setBpm(Math.min(R.mx, S.m.bpm + R.by)); }
    }
    DQ.e = DQ.s[DQ.p];
  }
  return DQ.lk = DQ.e.b * n + j;
}
var dCell = {}, dPrev = -1, dOpen = null, dTabs = null, dChord = {}, dBassEl = {};
DV.dCell = dCell; DV.dPrev = dPrev; DV.dOpen = dOpen; DV.dTabs = dTabs; DV.dChord = dChord; DV.dBassEl = dBassEl;
/* no baixo, uma nota só vira tônica, terça, quinta e oitava; duas ou mais, são elas que se alternam */
function drArpBass(k, v) { return drBassNotes(k, v.length > 1 || drBsX(v) ? v : 'R358'); }
function drArpChord(v, q, t, d, vel, ck, stp, off, cont) {
  var D = S.dr, old = Au.inst, g = vel * dMv('ch') * dMv('mx');
  [[D.ci, 1]].concat(D.c2 && D.c2 !== D.ci ? [[D.c2, 0.7]] : []).forEach(function (x, ii) {
    drArpHits(drVoiced(v, x[0], ck).map(function (n) { return n.m; }), q, d, stp, off, cont).forEach(function (h) {
      Au.inst = x[0]; Au.trk = 'ch';
      try { if (cadSiteOn()) pluckSite(h[0], t + h[1], g * x[1], h[2]); } catch (e) { /* ok */ } finally { Au.inst = old; Au.trk = ''; }
      if (!ii && cadMidiOn()) midiNote(h[0], t + h[1], g, h[2], MIDI.ch);
    });
  });
}
function drArpBs(k, v, q, t, d, vel, stp) { drArpHits(drArpBass(k, v), q, d, stp, 0, false).forEach(function (h) { drBassHit([h[0]], t + h[1], h[2], vel); }); }
/* toca o acorde com o instrumento escolhido para a linha de acordes */
/* montagem próxima: para cada acorde, a forma que menos move a mão a partir do anterior.
   guitarra e violão usam as digitações do app; os outros, inversões no centro do teclado com a tônica no grave */
var DVC = { js: '', g: {}, p: {} };
function drVoices() {
  var ch = S.dr.chords, js = JSON.stringify(ch); if (DVC.js === js) return DVC;
  var ks = Object.keys(ch).map(Number).sort(function (a, b) { return a - b; }), g = {}, p = {};
  function melhor(cands, fixo, passo, o) {
    /* caminho mais curto pela sequência inteira */
    var C = ks.map(function (k) { return cands(ch[k]); }), W = [], i, a, b, j;
    if (C.some(function (c) { return !c.length; })) return;
    for (i = 0; i < C.length; i++) W[i] = C[i].map(function (x) {
      if (!i) return { c: fixo(x), f: -1 };
      for (a = 0, b = null; a < C[i - 1].length; a++) { var c = W[i - 1][a].c + passo(C[i - 1][a], x); if (!b || c < b.c) b = { c: c, f: a }; }
      return { c: b.c + fixo(x), f: b.f };
    });
    if (!C.length) return;
    j = W[W.length - 1].reduce(function (m, x, n, l) { return x.c < l[m].c ? n : m; }, 0);
    for (i = C.length - 1; i >= 0; i--) { o[ks[i]] = C[i][j].n; j = W[i][j].f; }
  }
  melhor(function (v) {
    var q = v.split(':');
    var bx = drBassPc(v), low = bx === null ? 0 : 40 + (bx + 8) % 12;
    return instances(+q[0], q[1]).filter(function (x) { return x.notes.every(function (n) { return n.f >= 0; }); }).map(function (x) {
      var fr = x.notes.filter(function (n) { return n.f > 0; }), h = fr.length ? fr.reduce(function (s, n) { return s + n.f; }, 0) / fr.length : 1.5;
      return { h: h, x: (x.shape === 'E' || x.shape === 'A' || x.base === 0 ? 0 : 2.5) + (h > 9 ? h - 9 : 0), n: drComBaixo(x.notes.slice().sort(function (a, b) { return b.s - a.s; }).map(function (n) { return { m: GOPEN[n.s - 1] + n.f, s: n.s }; }), low) };
    });
  }, function (x) { return x.x + x.h * 0.1; }, function (a, b) { return Math.abs(a.h - b.h); }, g);
  melhor(function (v) {
    var q = v.split(':'), pc = +q[0], iv = QUALITY_BY_ID[q[1]].iv, up = iv.length > 4 ? iv.filter(function (x) { return x % 12; }) : iv, bp = drLowPc(v), base = 48 + bp - (bp > 6 ? 12 : 0), lo, out = [];
    var pcs = up.map(function (x) { return (pc + x) % 12; });
    for (lo = drBassPc(v) === null ? 53 : Math.max(53, base + 1); lo <= 69; lo++) {
      if (pcs.indexOf(lo % 12) < 0) continue;
      var n = pcs.map(function (x) { return lo + ((x - lo) % 12 + 12) % 12; }).sort(function (a, b) { return a - b; });
      out.push({ u: n, h: n.reduce(function (s, x) { return s + x; }, 0) / n.length, n: [base].concat(n).map(function (m) { return { m: m }; }) });
    }
    return out;
  }, function (x) { return Math.abs(x.h - 65) * 0.25; }, function (a, b) {
    function d(A, B) { return A.reduce(function (s, x) { return s + Math.min.apply(null, B.map(function (y) { return Math.abs(x - y); })); }, 0) / A.length; }
    return d(a.u, b.u) + d(b.u, a.u);
  }, p);
  return (DVC = { js: js, g: g, p: p });
}
/* notas do acorde da casa ck para um instrumento, do grave ao agudo */
function drVoiced(v, inst, ck) {
  var V = S.dr.vp === 'near' && ck !== undefined && S.dr.chords[ck] === v && drVoices(), o = V && (inst === 'guitar' || inst === 'nylon' ? V.g : V.p)[ck];
  return o || drChordNotes(v).map(function (m) { return { m: m }; });
}
function drChordPlay(v, t, dur, vel, ck, up) {
  vel = (vel || 0.55) * dMv('ch') * dMv('mx'); if (vel === 0) return;
  var old = Au.inst, ns, ins = [[S.dr.ci, 1]];
  if (S.dr.c2 && S.dr.c2 !== S.dr.ci) ins.push([S.dr.c2, 0.7]);
  ins.forEach(function (x) {
    var cd = x[0] === 'guitar' || x[0] === 'nylon', gap = cd ? 0.016 : 0.006, g = vel * x[1];
    ns = drVoiced(v, x[0], ck); if (cd && up) ns = ns.slice(-4).reverse();
    Au.inst = x[0]; Au.trk = 'ch';
    try { if (cadSiteOn()) ns.forEach(function (n, i) { pluckSite(n.m, t + i * gap, g, dur, n.s); }); } catch (e) { /* ok */ } finally { Au.inst = old; Au.trk = ''; }
  });
  if (cadMidiOn()) drVoiced(v, S.dr.ci, ck).forEach(function (n, i) { midiNote(n.m, t + i * (S.dr.ci === 'guitar' || S.dr.ci === 'nylon' ? 0.016 : 0.006), vel, Math.min(dur, 8), MIDI.ch); });
}
/* fim seco: abafa também a cauda dos sons gerados pelo app */
function drDry(on, t, dur, bass, fn) {
  if (!on) { fn(); return; }
  var g = null;
  try { g = AC.c.createGain(); g.gain.setValueAtTime(1, t); g.gain.setValueAtTime(1, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.04); g.connect(bass ? auMusBs() : auMus()); setTimeout(function () { try { g.disconnect(); } catch (e) { /* ok */ } }, (t - AC.c.currentTime + dur + 1) * 1000); } catch (e) { g = null; }
  Au.dry = true; Au.gate = g;
  try { fn(); } finally { Au.dry = false; Au.gate = null; }
}
function drEvPlay(w, e, t, step) {
  var d = dEvDur(e, step), D = S.dr;
  if (w === 'c') { d = Math.max(0.04, d); drDry(e.dry, t, d, false, function () { var q = drArpOf('c', e.ck), vv = 0.55 * (e.vm || 1) * dVm(D.cv[e.ck]); if (q) drArpChord(e.n, q, t, d, vv, e.ck, step, e.at - e.ck, !!(e.lv || e.f || e.cut)); else drChordPlay(e.n, t, d, vv, e.ck, e.up); }); }
  else { d = Math.max(0.04, Math.min(2.5, d)); drDry(e.dry, t, d, true, function () { var q = e.f || e.cut ? '' : drArpOf('b', e.k), vv = 0.8 * dVm(D.bv[e.k]); if (q) drArpBs(e.k, e.n, q, t, d, vv, step); else drBassTec(drBassNotes(e.k, e.n), t, d, vv, e.f ? '' : dBa()[e.k] || '', dBj()[e.k]); }); }
}
function drBassTec(ns, t, d, vv, art, j) {
  try {
    if ((art === 'h' || art === 'p') && j && ns.length) { var g = Math.max(0.06, Math.min(0.11, d * 0.35)); drBassHit([ns[0] + (art === 'h' ? -j : j)], t, g, vv); Au.art = art; drBassHit(ns, t + g, Math.max(0.05, d - g), vv); }
    else { Au.art = art; drBassHit(ns, t, d, vv); }
  } finally { Au.art = ''; }
}
/* próximo acorde diferente na ordem em que a música toca, até o começo do compasso seguinte.
   Tocando, segue o compasso que vem de fato (A repete antes de ir para B); parado ou ouvindo um trecho, vale a saída da parte. BSQ: posição usada ao exportar o .mid */
var BSQ = null;
DV.BSQ = BSQ;
function drBsNext(k) {
  var D = S.dr, n = DM[D.m].n, b = Math.floor(k / n), v = drChordAt(k), s, p = -1, i, j, kk, x;
  if (DV.BSQ) { s = DV.BSQ.s; p = DV.BSQ.p; }
  else if (Dru && Dru.isOn() && DQ.s && DQ.e && DQ.e.b === b && !(dRp() || {}).on) { s = DQ.s; p = DQ.p; }
  else {
    s = drSeq(false); for (i = s.length - 1; i >= 0 && p < 0; i--) if (s[i].b === b) p = i;
    if (p < 0) { var P = drPartOf(b); s = drSeqBars(P.a, P.z).map(function (q) { return { b: q }; }); p = b - P.a; }
  }
  /* até a virada do compasso: se o acorde não mudou, a chegada resolve na tônica dele mesmo */
  for (j = k % n + 1; j <= n; j++) {
    kk = j < n ? b * n + j : s[(p + 1) % s.length].b * n; if (j < n && D.chords[kk] === undefined) continue;
    x = drChordAt(kk); if (x !== v) return { v: x, d: j - k % n };
  }
  return { v: v, d: 0 };
}
function drBassNotes(k, v) {
  if (drBsX(v)) return [LIG.cadBassMidi({ pc: drLowPc(drBsNext(k).v) }) + (v === 'A' ? -1 : 1)];
  var at = drChordAt(k), q = at.split(':'), pc = +q[0], iv = QUALITY_BY_ID[q[1]].iv, r = LIG.cadBassMidi({ pc: pc }), low = LIG.cadBassMidi({ pc: drLowPc(at) }), out = [];
  var t3 = drBass3(iv), f5 = iv.indexOf(7) >= 0 ? 7 : (iv.indexOf(6) >= 0 ? 6 : (iv.indexOf(8) >= 0 ? 8 : 7)), s7 = drBass7(pc, q[1], iv);
  DBS.forEach(function (c) { if (v.indexOf(c) < 0) return; out.push(c === 'R' ? low : c === '3' ? r + t3 : c === '5' ? r + f5 : c === '7' ? r + s7 : low + 12); });
  return out;
}
function drBassHit(ns, t, dur, vel) {
  vel = vel * dMv('bs') * dMv('mx'); if (vel === 0) return;
  var old = Au.inst;
  try {
    if (cadSiteOn()) { Au.inst = S.dr.bi; ns.forEach(function (m, i) { pluckSite(m, t + i * 0.004, vel, dur); }); }
  } catch (e) { /* ok */ } finally { Au.inst = old; }
  if (cadMidiOn()) ns.forEach(function (m) { midiNote(m, t, vel, dur, MIDI.bch); });
}
function drSubPlay(L, p, t, span, gain) {
  for (var i = 0; i < p.length; i++) { var c = p.charAt(i); if (c !== '.') drHit(L, c, t + i * span / p.length, gain); }
}
function drHist() {
  var s = drSnap();
  if (drH.last !== null && s !== drH.last) { drH.u.push(drH.last); if (drH.u.length > 60) drH.u.shift(); drH.r = []; }
  drH.last = s; LIG.drHistUI();
}
function drSave() {
  var D = S.dr;
  if (drH.last !== null) drHist();
  try { localStorage.setItem('fretta_dru', JSON.stringify({ pre: D.pre, gtab: D.gtab, m: D.m, bars: D.bars, kit: D.kit, kv: 1, rc: D.rc, rb: D.rb, sw: D.sw, hum: D.hl > 0, hl: D.hl, ring: D.ring, bi: D.bi, room: D.room, rv: D.rv, click: D.click, cnt: D.cnt, all: D.all, rows: D.rows, vol: D.vol, mute: D.mute, chords: D.chords, bass: D.bass, sub: D.sub, cv: D.cv, bv: D.bv, cx: D.cx, bx: D.bx, lv: D.lv, pt: D.pt, od: D.od, fl: D.fl, gr: D.gr, hs: D.hs, hmy: D.hmy, vp: D.vp, ci: D.ci, c2: D.c2, pd: D.pd, pi: D.pi, pm: D.pm, pq: D.pq, pc: D.pc, ar: D.ar, ab: D.ab, ba: D.ba, bj: D.bj, adv: D.adv, mo: D.mo, mi: D.mi, ml: D.ml, tk: D.tk, sy: D.sy, vis: D.vis, px: D.px, dd: D.dd })); } catch (e) { /* ok */ }
}
/* peça com variações: sorteia entre as já carregadas, sem repetir a última, e baixa as que faltam */
function drVar(L) {
  L.vr.forEach(drFetch);
  var ok = L.vr.filter(function (k) { return DRB[k]; }), ot = ok.filter(function (k) { return k !== DRUL[L.id]; }), ls = ot.length ? ot : ok.length ? ok : L.vr;
  return (DRUL[L.id] = ls[Math.floor(Math.random() * ls.length)]);
}
function drFetch(key) {
  if (DRB[key] || DRQ[key] || DRX[key]) return;
  if (!/^https?:$/.test(location.protocol)) { DRX[key] = 1; LIG.drSrc(); return; }
  DRQ[key] = 1;
  try { ctxOk(); } catch (e) { DRQ[key] = 0; return; }
  fetch(drPath(key)).then(function (r) { if (!r.ok) throw new Error('x'); return r.arrayBuffer(); })
    .then(function (ab) { return new Promise(function (ok, no) { var p = AC.c.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); }); })
    .then(function (buf) { DRB[key] = buf; DRQ[key] = 0; LIG.drSrc(); })
    .catch(function () { DRQ[key] = 0; DRX[key] = 1; LIG.drSrc(); });
}
function drWarm(all) {
  DRL.forEach(function (L) {
    if (L.fx || (!all && !/[xXo]/.test(drRow(L.id)) && !drFlUse(L.id) && !(L.id === 'c' && Object.keys(S.dr.fl).length))) return;
    drKeys(L).forEach(function (k) { drFetch(k); });
  });
}
var DSYN = {
  rd: function (t, v) { drNoise(t, 0.7, v, { hp: 5200, peak: 0.16, att: 0.002 }); drNoise(t, 0.3, v, { bp: 7800, q: 2, peak: 0.08, att: 0.002 }); },
  cl: function (t, v) { [0, 0.011, 0.022].forEach(function (d) { drNoise(t + d, 0.018, v, { bp: 1500, q: 1.2, peak: 0.3, att: 0.001 }); }); drNoise(t + 0.03, 0.14, v, { bp: 1300, q: 1, peak: 0.28, att: 0.001 }); },
  p: function (t, v) { drTone(t, 160, 70, 0.05, 0.12, 0.35, v); drNoise(t, 0.03, v, { hp: 6000, peak: 0.1 }); }
};
function drChoke(t) {
  if (!DV.dOpen) return;
  try { DV.dOpen.g.gain.setTargetAtTime(0, t, 0.015); DV.dOpen.src.stop(t + 0.12); } catch (e) { /* ok */ }
  DV.dOpen = null;
}
/* cauda de sala para o prato longo */
function auCymVerb() {
  if (Au.cv && Au.cvC === AC.c) return Au.cv;
  var sr = AC.c.sampleRate, n = Math.floor(sr * 2.8), b = AC.c.createBuffer(2, n, sr), c, i, d;
  for (c = 0; c < 2; c++) { d = b.getChannelData(c); for (i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); }
  var cv = AC.c.createConvolver(), hp = AC.c.createBiquadFilter(); cv.buffer = b; hp.type = 'highpass'; hp.frequency.value = 900;
  cv.connect(hp); hp.connect(auDrums()); Au.cv = cv; Au.cvC = AC.c; return cv;
}
/* quanto o prato soa: s = corta cedo, n = natural (o ataque anterior some ao tocar de novo), l = natural com cauda */
function drRing(id, src, g, g0, t, mode) {
  var P = DCY[id];
  if (mode === 'n' && P && P.t < t && (id === 'c' || id === 'a')) { try { P.g.gain.setTargetAtTime(0, t, 0.18); } catch (e) { /* ok */ } }
  if (mode === 's') {
    var cut = id === 'a' ? 0.16 : id === 'rd' ? 0.3 : 0.4;
    try { g.gain.setValueAtTime(g0, t); g.gain.setTargetAtTime(0, t + cut, id === 'a' ? 0.05 : 0.09); src.stop(t + cut + 0.7); } catch (e) { /* ok */ }
  } else if (mode === 'l') {
    try { var w = AC.c.createGain(); w.gain.value = 0.45; g.connect(w); w.connect(auCymVerb()); } catch (e) { /* ok */ }
  }
  DCY[id] = { g: g, src: src, t: t };
}
/* mão no prato: corta tudo o que soa (forte = seco, fantasma = abafo suave) */
function drChokeAll(t, ch) {
  var tau = ch === 'X' ? 0.02 : ch === 'o' ? 0.14 : 0.05;
  Object.keys(DCY).forEach(function (id) {
    var P = DCY[id]; if (!P || P.t >= t - 0.0005) return;
    try { P.g.gain.setTargetAtTime(0, t, tau); P.src.stop(t + tau * 7 + 0.05); } catch (e) { /* ok */ }
  });
  if (DV.dOpen) drChoke(t);
}
function drHit(L, ch, t, gain) {
  gain = (gain === undefined ? 1 : gain) * dMv('mx') * dMv('dm');
  if (L.id === 'ab') { if (cadSiteOn()) drChokeAll(t, ch); return; }
  if (gain === 0) return; /* volume em zero: não toca nem manda MIDI */
  if (L.id === 'fl') { drPlay(L, 'o', Math.max(AC.c.currentTime, t - 0.034), gain * 0.9); drPlay(L, ch, t, gain); return; }
  if (L.id === 'ru') {
    var sd = dStp(), n = Math.max(3, Math.round(sd / 0.042)), i, f, a, cx;
    for (i = 0; i < n; i++) {
      f = i / Math.max(1, n - 1); a = (ch === 'X' ? 0.3 + 0.7 * f : ch === 'o' ? 0.32 : 0.6) * (0.92 + Math.random() * 0.16);
      cx = a < 0.45 ? 'o' : 'x';
      drPlay(L, cx, t + i * sd / n, gain * (cx === 'o' ? a / 0.42 : a / 0.74));
    }
    return;
  }
  drPlay(L, ch, t, gain);
}
function ddOk(o) { var x = Object.assign({}, SY_DL, { dl: 100, db: 4, df: 35 }); if (o && typeof o === 'object') ['df', 'db', 'dt', 'dp'].forEach(function (k) { if (SY_LIM[k](o[k])) x[k] = o[k]; }); return x; }
function pxGet(id) { return (S.dr.px && S.dr.px[id]) || PX0; }
/* põe os ajustes entre a gravação e o volume; devolve a saída da peça */
function pxLiga(X, src, g, t) {
  var a = src, f, e, p, n, h; if (X.af) src.playbackRate.value *= Math.pow(2, X.af / 12);
  if (X.br < 100) { f = AC.c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0; f.frequency.value = 220 * Math.pow(2, X.br / 100 * 6.4); a.connect(f); a = f; }
  if (X.du < 100) { h = 0.012 + Math.pow(X.du / 100, 2) * 0.9; e = AC.c.createGain(); e.gain.setValueAtTime(1, t); e.gain.setTargetAtTime(0, t + h, 0.008 + h * 0.35); a.connect(e); a = e; }
  a.connect(g); p = g; if (X.la) { p = AC.c.createStereoPanner(); p.pan.value = X.la / 100; g.connect(p); }
  if (X.dl) { n = AC.c.createGain(); n.gain.value = X.dl / 100 * 0.9; p.connect(n); n.connect(dlBus('dr', S.dr.dd || (S.dr.dd = ddOk()))); }
  return p;
}
function drPlay(L, ch, t, gain) {
  if (cadMidiOn()) {
    var mn = MIDI.map[DRMIDI[L.id]], mv = ch === 'X' ? 1 : ch === 'x' ? 0.74 : ch === 'o' ? 0.42 : 0.95;
    if (mn >= 0 && mn < 128) { midiRaw(t, [0x90 | MIDI.dch, mn, Math.max(1, Math.min(127, Math.round(mv * (gain === undefined ? 1 : gain) * 118)))]); midiRaw(t + 0.1, [0x80 | MIDI.dch, mn, 0]); }
  }
  if (!cadSiteOn()) return;
  var soft = ch === 'o', key = L.vr ? drVar(L) : drKey(L, soft), buf = DRB[key], vol = drVol(L.id), v = ch === 'X' ? 1 : ch === 'x' ? 0.74 : 0.95;
  if (gain === undefined) gain = 1;
  if (L.id === 'h' || L.id === 'hm' || L.id === 'p') drChoke(t);
  if (buf && L.ad) t = Math.max(AC.c.currentTime, t - L.ad);
  if (buf) {
    var src = AC.c.createBufferSource(), g = AC.c.createGain();
    var g0 = v * DRTRIM[L.id] * vol * gain * 1.2;
    if ((key.charAt(0) === '@' || L.vr) && soft) g0 *= 0.45;
    src.buffer = buf; g.gain.value = g0;
    if (!DRING[L.id] && S.dr.hl) src.playbackRate.value = 1 + (Math.random() - 0.5) * 2 * DRRV[S.dr.hl | 0];
    pxLiga(pxGet(L.id), src, g, t).connect(auDrums()); drRoomSend(g, DROOM[L.id]); src.start(t);
    if (DRING[L.id]) drRing(L.id, src, g, g0, t, S.dr.ring);
    if (L.id === 'hm') { try { g.gain.setValueAtTime(g0, t); g.gain.setTargetAtTime(0, t + 0.1, 0.045); src.stop(t + 0.5); } catch (e) { /* ok */ } }
    if (L.id === 'a' || L.id === 'hm') DV.dOpen = { g: g, src: src };
  } else {
    drFetch(key);
    var sv = (soft ? 0.42 : ch === 'x' ? 0.72 : 1) * vol * gain, f = DSYN[L.syn] || DRUM[L.syn];
    if (f) f(t, sv);
  }
} /* ponto de partida do desfazer */
var Dru = mkClock({
  dur: dStp,
  tick: function (i, t) {
    if (i === 0) { DQ = { km: {}, st: S.dr.page || 0 }; S.dr.p0 = DQ.st; }
    if (i < (S.dr.pre_n || 0)) { var cm = DM[S.dr.m]; if (i % cm.sp === 0) metClick(t, i === 0 ? 2 : drG0(i) ? 1 : 0, S.m.snd, 0.9); recTick(-1, t); return; }
    var i0 = i;
    i -= S.dr.pre_n || 0;
    if (recVzFim(i, t)) return;
    var D = S.dr, M = DM[D.m], k = drStep(i), kb = k % M.n, beat = dStp() * M.sp, sh = 0, fl = drFlOn(DQ.e.b, DQ.e.last), cr = DQ.cr, RR = dRp(), lim = RR && RR.on ? rpHi(RR) : 1e9, HL = DHUM[D.hl | 0] || null, hj = HL ? Math.random() * HL.t * 0.5 : 0;
    DQ.km[i0] = { k: k, o: DQ.e.o };
    sh = drSwOff(kb) * beat;
    if ((D.click || REC.on || REC.vz) && kb % M.sp === 0) metClick(t, kb === 0 ? 2 : drG0(kb) ? 1 : 0, S.m.snd, 0.55);
    if (REC.vz && !REC.vz.fone) { recTick(k, t + sh); return; } /* sem fone, a banda vazaria no microfone */
    drPadTick(k, t, beat / M.sp, lim, sh);
    if (!REC.vz) mlTick(k, t + sh, beat / M.sp, lim);
    [['c', 'ch', D.chords], ['b', 'bs', D.bass]].forEach(function (w) {
      if ((w[2][k] === undefined && !(w[0] === 'c' && dLv()) && !((lim < 1e9 || DQ.st > 0) && DQ.wrap)) || !drAudible(w[1])) return;
      var stp = beat / M.sp;
      drEvs(w[0]).forEach(function (e) {
        if (e.r) return;
        /* o trecho começou no meio de um acorde: ele entra segurado */
        if ((lim < 1e9 || DQ.st > 0) && DQ.wrap && e.k < k && !e.cut && e.at + e.len > k + 0.01) { drEvPlay(w[0], Object.assign({}, e, { at: k, len: Math.min(e.at + e.len, lim) - k }), t, stp); return; }
        if (e.k === k) drEvPlay(w[0], e.at + e.len > lim ? Object.assign({}, e, { len: lim - e.at }) : e, Math.max(AC.c.currentTime, t + (e.at - k) * stp + hj), stp);
      });
    });
    DRL.forEach(function (L) {
      var a = drAt(L.id, k, fl, cr), ch = a.ch; if (ch === '.' || !drAudible(L.id) || padPula(L.id, k, t)) return;
      var j = HL ? (Math.random() - 0.5) * HL.t : 0, gv = HL ? 1.03 - Math.random() * HL.v : 1;
      if (HL && D.hl > 1 && kb % 2 === 1 && (L.id === 'h' || L.id === 'rd')) gv *= 0.88;
      var sbp = a.sb;
      if (sbp) { drSubPlay(L, sbp, Math.max(AC.c.currentTime, t + sh + j), beat, gv); return; }
      drHit(L, ch, Math.max(AC.c.currentTime, t + sh + j), gv);
    });
    if (k === 0) fxSync(t);
    padTick(k, t, t + sh);
    recTick(k, t + sh);
  },
  vis: function (i) {
    var n = S.dr.pre_n || 0, c = $('d-cnt-t'); if (REC.on || REC.vz) recConta(i < n ? Math.floor(i / DM[S.dr.m].sp) + 1 : 0);
    if (c) c.textContent = i < n ? String(Math.floor(i / DM[S.dr.m].sp) + 1) : '1234';
    var q = DQ.km[i]; delete DQ.km[i]; DQ.vo = q ? q.o : -1; LIG.drVis(q ? q.k : -1);
  },
  begin: function () { var b = $('d-play'); b.setAttribute('aria-label', 'Parar'); b.title = 'Parar'; b.classList.add('on'); sampWarm(S.dr.ci); if (S.dr.c2) sampWarm(S.dr.c2); if (Object.keys(S.dr.bass || {}).length) sampWarm(S.dr.bi); try { auDrums().gain.value = 0.9; } catch (e) { /* ok */ } drWarm(false); },
  end: function () { recEnd(); if (REC.vz && REC.vz.toca) recVzPara(); if (dRoll && dRoll.end) dRoll.end(); if (S.dr.p0 != null && S.dr.bars > 1 && S.dr.p0 < S.dr.bars) { S.dr.page = S.dr.p0; setTimeout(LIG.drPage, 0); } S.dr.pre_n = 0; var ct = $('d-cnt-t'); if (ct) ct.textContent = '1234'; var b = $('d-play'); b.setAttribute('aria-label', 'Tocar'); b.title = 'Tocar'; b.classList.remove('on'); LIG.drVis(-1); DV.dOpen = null; DCY = {}; sampStop(); drPadStop(); if (DQ.b0) { LIG.setBpm(DQ.b0); DQ.b0 = 0; } LIG.drStSync(); }
});
var dPad = {}, dPadG = [];
DV.dPad = dPad;
/* passos até a próxima troca, seguindo a ordem da música quando ela está tocando */
function dPadLen(k, lim) {
  var D = S.dr, n = DM[D.m].n, seq = DQ && DQ.s && DQ.e ? DQ.s : null, p = seq ? DQ.p : 0, b = Math.floor(k / n), j = k % n, c = 0;
  while (c < n * 4) {
    j++; c++;
    if (j >= n) { j = 0; if (seq) { p = (p + 1) % seq.length; b = seq[p].b; } else b = (b + 1) % D.bars; }
    var kk = b * n + j;
    if (lim < 1e9 && kk >= lim) return c;
    if (dPadBreak(kk) || dPadStart(kk)) return c;
  }
  return c;
}
function drPadNotes(ms, t, dur, gap) { drPadPlay(null, t, dur, undefined, false, ms.map(function (m) { return { m: m }; }), gap); }
function drPadPlay(v, t, dur, ck, prev, ns0, gap0) {
  var D = S.dr, vel = 0.42 * dMv('pd') * dMv('mx'), ns = ns0 || drVoiced(v, D.pi, ck), old = Au.inst, gp = gap0 === undefined ? 0.012 : gap0;
  if (vel === 0) return;
  if (cadSiteOn()) {
    var g = null;
    try { g = AC.c.createGain(); g.gain.value = 1; g.connect(auMus()); dPadG.push(g); if (dPadG.length > 24) dPadG.shift(); } catch (e) { g = null; }
    Au.inst = D.pi; Au.trk = 'pd'; Au.gate = g;
    try { ns.forEach(function (n, i) { pluckSite(n.m, t + i * gp, D.pi === 'syn' ? vel : vel * 0.8, dur); }); } catch (e) { /* ok */ } finally { Au.inst = old; Au.trk = ''; Au.gate = null; }
  }
  if (cadMidiOn() && !prev) ns.forEach(function (n) { midiNote(n.m, t, vel, Math.min(dur, 16), MIDI.pch); });
}
function drPadStop() {
  var now = AC.c ? AC.c.currentTime : 0;
  dPadG.forEach(function (g) { try { g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(g.gain.value, now); g.gain.linearRampToValueAtTime(0, now + 0.12); } catch (e) { /* ok */ } });
  dPadG = [];
}
function drPadTick(k, t, stp, lim, sh) {
  var D = S.dr, st = -1, first = !DQ.pg, i;
  DQ.pg = 1;
  if (!dPdOn() || !drAudible('pd')) return;
  if (D.pq !== 'h') {
    var M = DM[D.m], iv = M.sp >= 4 ? 2 : 1, cs = dChordStart(k);
    if (cs < 0 || D.pm[cs] || (k % M.n) % iv) return;
    var v = dPadChord(cs), tt = t + (sh || 0);
    if (D.pq === 'p') { drPadPlay(v, tt, iv * stp * 0.85, cs); return; }
    var ns = drVoiced(v, D.pi, cs).map(function (n) { return n.m; }).sort(function (a, b) { return a - b; }), ix = dArpIx(Math.floor((k - cs) / iv), ns.length, D.pq);
    drPadNotes([ns[ix]], tt, iv * stp * 1.8, 0); return;
  }
  if (dPadStart(k)) st = k;
  else if (first) { for (i = k - 1; i >= 0; i--) { if (dPadBreak(i)) break; if (dPadStart(i)) { st = i; break; } } }
  if (st < 0 || D.pm[st]) return;
  var len = dPadLen(k, lim);
  drPadPlay(dPadChord(st), t, Math.max(0.2, Math.min(16, len * stp)), st);
}
function mlPlay(m, t, dur, noMidi, v) {
  var vel = 0.62 * dVm(v) * dMv('ml') * dMv('mx'), old = Au.inst;
  if (vel === 0) return;
  if (cadSiteOn()) { Au.inst = S.dr.mi; Au.trk = 'ml'; Au.vivo = true; try { pluckSite(m, t, vel, dur); } catch (e) { /* ok */ } finally { Au.inst = old; Au.trk = ''; Au.vivo = false; } }
  if (cadMidiOn() && !noMidi) midiNote(m, t, vel, dur, MIDI.mch);
}
function mlTick(k, t, stp, lim) {
  var ml = REC.pv ? REC.pv.ml : dMl(); /* com uma prévia aberta, é ela que toca */
  if (!(dMlOn() || REC.pv) || !drAudible('ml')) return;
  var e = ml[k]; if (!e || k >= drTot()) return;
  var l = mlLen(k, ml); if (lim < 1e9) l = Math.min(l, lim - k);
  mlPlay(e.m, Math.max(AC.c.currentTime, t), Math.max(0.08, l * stp * 0.96), false, e.v);
}
/* hora da tecla no relógio do áudio, pelo que está saindo do alto-falante */
function recAt(ts) {
  var o = AC.c.getOutputTimestamp ? AC.c.getOutputTimestamp() : null; ts = ts || performance.now();
  if (o && o.contextTime > 0 && o.performanceTime > 0) return o.contextTime + (ts - o.performanceTime) / 1000;
  return AC.c.currentTime + (ts - performance.now()) / 1000;
}
/* desiste da passada: solta o microfone, para o relógio e responde null */
function recVzPara() {
  if (REC.med) { REC.med = null; Voz.fecha(); if (REC.ed) REC.ed.refaz(); }
  var V = REC.vz; if (!V) return; REC.vz = null; REC.map = []; Voz.fecha();
  if (V.toca && Dru.isOn()) Dru.stop();
  recVzUI(); V.ok(null);
}
function recEnd() {
  if (!REC.on) return; REC.on = false; REC.ct = 0; recFlush(true);
  if (REC.ed && REC.seg) recSolta(recCasa(recAt(0))); REC.fila = []; REC.map = []; REC.seg = null;
  if (REC.mudou) drSave(); if (REC.ed) REC.ed.refaz(); recUI();
}
export { DQ, Dru, dPadG, ddOk, drArpBass, drArpBs, drArpChord, drBassHit, drBassNotes, drBassTec, drBsNext, drChoke, drChordPlay, drDry, drFetch, drHit, drPadPlay, drPadStop, drRoomSend, drSave, drSubPlay, drVoiced, drWarm, mlPlay, pxGet, recAt, recVzPara };
