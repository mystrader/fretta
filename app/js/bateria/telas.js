/* Fretta · bateria/telas.js: as telas da Bateria (portfólio, etapa 3, passo 4).
   Grade de passos, estrutura, gerar batida, baixo, rolo, gravar, acordes, ajustar som, pinos, janelas (`drBox`) e os ajustes.
   Importa de `bateria/dados` e `bateria/motor`; o que vem do app.js (Met, Rit, setBpm, setTab…) entra por `LIG`. */
import { sampWarm, ctxOk, auDrums, Au, PX0, PXL, chInst, sampThen, DLB, dlPoe, SY_DL, SY_X, syGet, syVivo, sampStop, bsInst, BS_INSTS, syOk, syHz, syQ, DL_FIG, dlMs, SY_FIG, syLr, SY_W, fxTem, SY_P, syPre, SY_EXT, pluckSite, syIni, gSync, CH_DR, gtrUI } from 'fretta/audio';
import { DM, drTot, drMulti, drBarHas, drBarL, drBarNo, drGs, ICO_DUP, ICO_DEL, DR_MAXB, drPartOf, drGi, DRL, drRow, DV, drPartNow, DR_COMPACT, ICO_PL, ICO_MN, lpMk, drLpGet, drLpSet, drLpNome, drCompose, drSeqBars, drParts, stIc, DPT_N, drHarm, DHG, drCurPre, ICO_OU, DPRE_BY, DPRE, dMgCap, dMgPos, DMG_OR, DMG_IC, drPtDrop, drSame, dPh, drPartHoverHide, drHarmFree, drPreRows, drHarmReps, drBlank, drSubSet, DHM, dLv, DLVS, dOrdDrag, DPT_REP, DPT_ORD, dStp, drAt, drFlHalf, drKey, DFL_T, drFlFig, drFlLen, DG, dGen, dgBars, DG_AJ, dgGera, rlIc, rpLo, rpHi, DST, DGR78, drKeyNow, drPvOff, dIco, dVc, dSnd, dFig, drBass3L, DREST, drArpOf, dBa, DBT, dVm, dLig, dFigNs, drFigL, DARP, DARP_S, dBj, drEvs, drBsX, DBS, drCount, dIcoPut, drSubGet, DVAL, DNEXT, drLbName, drQ8, drApplyRaw, drHarmMove, swN, drStruct, drSubRep, drH, DR_HK, DR_ISPC, drKeys, DRX, DRB, dRoll, dPdOn, dPadBreak, dPadStart, dPadChord, drAudible, PAD_INSTS, PAD_TXT, PQ_OPTS, PQ_TXT, dPadVars, dMlOn, dMl, mlLen, mlName, ML_INSTS, dChordAt, mlTones, ML_JEITO, mlStrong, mlBarGet, rlAcento, mlNear, dChordStart, dArpIx, BS_JEITO, rlVbs, rlSave, bsRitmo, bsAcaso, bsKeys, rpObj, VZ_TOM, REC, VZ_DICA, recUI, recVzUI, VZ_CAUDA, recCasas, recPref, TV, recCasa, rlAcende, tvPinta, tvLn, tvSave, tvCel, TV_K, KN, MM, knPos, PD, MM_OK, mmVal, SN, mmCC, padL, padNota, mmKey, mmNome, padDe, DRMIDI, recV, recEntrada, REC_IC, recGuarda, rlVista, bsGet, bsSet, BS_ROWS, recTxt, rlTtl, drChordAt, drG0, dVp, RL_PLAY, rlTeclas, rlSoam, mqTab, mlBarSet, ehTab, pvConta, pvPode, PV_AJ, PV_MAX, pvNova, HC, dHc, hcTom, hcCasas, hcGera, hcPoe, hcQ, drVal, hcSave, hcFn, hcRom, HC_CAD, hcTroca, drShow, drAllIds, NICO, sndTxt, SY_IC, DBI, drBoxDrag, drSwOff, DLV, drLvBake, drSuggest, dSg, DQ_MAIN, drVol, drIc, PIN_IC, pinPos, pinName, drScaleInfo, dscName, DSELS, drMini, drStore, drSeq, dEvDur, drArpHits, drFlOn, DGM, DGM_INV, LIG, ligar } from 'fretta/bateria/dados';
import { Dru, DQ, drSave, drSubPlay, drHit, drFetch, drDry, drBassHit, drBassNotes, drBassTec, drArpBs, drWarm, drPadPlay, mlPlay, drBsNext, drChordPlay, recVzPara, recAt, pxGet, ddOk, drArpChord, drVoiced, drArpBass } from 'fretta/bateria/motor';
import { MIDI, midiEnsure } from 'fretta/midi';
import { S, $, hx, AC, degRoot, chRoot, scRoot, mark } from 'fretta/nucleo';
import { pararTudo } from 'fretta/paradas';

var dCols = [], dHead = [];
var dPgLast = -1;
function drPage() {
  var D = S.dr, n = DM[D.m].n, p = Math.min(Math.max(0, D.page || 0), D.bars - 1), k, tot = drTot();
  if (dPgLast >= 0 && p !== dPgLast && !Dru.isOn()) moPulse($('d-grid'), 'mo-pg');
  dPgLast = p;
  D.page = p;
  for (k = 0; k < tot; k++) { var on = Math.floor(k / n) === p; (dCols[k] || []).forEach(function (e) { e.classList.toggle('off', !on); }); }
  $('d-grid').style.setProperty('--n', n);
  drPager(); if (drMulti()) { LIG.drStSync(); drNameSync(); }
}
function drGoto(p) { S.dr.page = Math.max(0, Math.min(S.dr.bars - 1, p)); LIG.drPage(); }
function drAskLine(nome, txt, sim, volta) {
  drBoxClose();
  drBox('Tirar a linha ' + nome + '?', txt, function () {}, function (row) {
    var c = hx('button', 'b', 'Cancelar'), ok = hx('button', 'b dr-danger', 'Tirar a linha'); c.type = ok.type = 'button';
    c.addEventListener('click', function () { drBoxClose(); volta(); });
    ok.addEventListener('click', function () { drBoxClose(); sim(); });
    row.appendChild(c); row.appendChild(ok);
  });
}
function drAskRemove(b) {
  if (!drBarHas(b)) return drRemoveAt(b);
  drBox('Excluir o compasso ' + drBarL(b) + '?', 'As batidas, os acordes e o baixo deste compasso serão apagados.', function () {}, function (row) {
    var c = hx('button', 'b', 'Cancelar'), ok = hx('button', 'b dr-danger', 'Excluir'); c.type = ok.type = 'button';
    c.addEventListener('click', drBoxClose);
    ok.addEventListener('click', function () { drBoxClose(); drRemoveAt(b); });
    row.appendChild(c); row.appendChild(ok);
  });
}
function drBlock(b) {
  var D = S.dr, M = DM[D.m], R = D.rp, bt = hx('button', 'dr-bk' + (D.fl[b] ? ' vf' : '') + (R && R.on && b >= R.a && b <= R.b ? ' rg' : ''), ''), dots = hx('span', 'dots'), nm = hx('span', 'n', String(drBarNo(b))), j, g = drGs().length;
  bt.type = 'button'; bt.dataset.b = b; bt.dataset.st = 'idle';
  bt.setAttribute('aria-label', 'Compasso ' + drBarL(b) + (D.fl[b] ? ', com virada' : '') + (D.bars > 1 ? '. Toque de novo para mover, duplicar ou excluir. Alt e setas movem' : '. Botão direito para duplicar')); bt.setAttribute('aria-pressed', String(b === (D.page || 0)));
  if (D.fl[b]) nm.appendChild(hx('span', 'vt', 'Virada')); bt.appendChild(nm);
  for (j = 0; j < g; j++) dots.appendChild(hx('i', ''));
  bt.appendChild(dots);
  bt.addEventListener('click', function () { if (b === (S.dr.page || 0) && S.dr.bars > 1) drBarBox(b); else drGoto(b); });
  bt.addEventListener('contextmenu', function (e) { e.preventDefault(); if (!lpArr) drBarBox(b); }); bt.dataset.noswipe = '';
  var w = hx('div', 'dr-bkw'), act = hx('div', 'dr-bka'), dp = hx('button', '', ''), del = hx('button', 'x', '');
  dp.type = del.type = 'button'; dp.innerHTML = ICO_DUP; del.innerHTML = ICO_DEL;
  dp.dataset.tip = D.bars >= DR_MAXB ? 'Limite de ' + DR_MAXB : 'Duplicar'; dp.setAttribute('aria-label', 'Duplicar compasso ' + drBarL(b)); dp.disabled = D.bars >= DR_MAXB;
  del.dataset.tip = 'Excluir'; del.setAttribute('aria-label', 'Excluir compasso ' + drBarL(b)); del.disabled = drPartOf(b).z - drPartOf(b).a <= 1;
  dp.addEventListener('click', function () { drDupAt(b); });
  del.addEventListener('click', function () { drAskRemove(b); });
  act.appendChild(dp); act.appendChild(del); w.appendChild(lpEl()); w.appendChild(bt); w.appendChild(act);
  return w;
}
function drPagerState(k) {
  var D = S.dr, M = DM[D.m], bar = k >= 0 ? Math.floor(k / M.n) : -1, beat = k >= 0 ? drGi(k % M.n) : -1, gs = drGs(), g0 = gs.map(function (x, i) { return gs.slice(0, i).reduce(function (a, c) { return a + c; }, 0); });
  var box = $('d-pager'), bl = box ? box.querySelectorAll('.dr-bk') : [];
  for (var i = 0; i < bl.length; i++) {
    var el = bl[i], b = +el.dataset.b, dots = el.querySelectorAll('.dots i'), j;
    el.dataset.st = k < 0 ? 'idle' : b < bar ? 'done' : b === bar ? 'cur' : 'next';
    for (j = 0; j < dots.length; j++) {
      var cls = '';
      if (k < 0) { var hit = false, q; for (q = g0[j]; q < g0[j] + gs[j]; q++) if (DRL.some(function (L) { return /[xXo]/.test(drRow(L.id).charAt(b * M.n + q)); })) hit = true; cls = hit ? 'on' : ''; }
      else if (b < bar) cls = 'on';
      else if (b === bar && j <= beat) cls = 'hot';
      dots[j].className = cls;
    }
  }
  var mp = box && box.querySelector('.dr-map'), tg = box && (k >= 0 ? box.querySelector('.dr-bk[data-st="cur"]') : box.querySelector('.dr-bk[aria-pressed="true"]'));
  if (mp && tg && !lpArr && mp.scrollWidth > mp.clientWidth + 1) mp.scrollLeft += tg.getBoundingClientRect().left - mp.getBoundingClientRect().left - (mp.clientWidth - tg.offsetWidth) / 2;
}
function drPager() {
  var box = $('d-pager'); if (!box) return;
  if (lpArr) { drPagerState(Dru.isOn() ? DV.dPrev : -1); return; } /* no meio do arrasto a faixa não pode ser refeita */
  var D = S.dr, nb = D.bars, P = drPartNow(), b;
  box.textContent = ''; box.classList.toggle('cp', P.z - P.a > DR_COMPACT);
  var map = hx('div', 'dr-map'), pm = hx('div', 'dr-pm'), add = hx('button', 'pl', ''), rem = hx('button', 'mn', '');
  add.type = rem.type = 'button'; add.innerHTML = ICO_PL; rem.innerHTML = ICO_MN;
  add.setAttribute('aria-label', 'Adicionar compasso'); rem.setAttribute('aria-label', 'Remover o último compasso');
  add.title = nb >= DR_MAXB ? 'Limite de ' + DR_MAXB + ' compassos' : 'Adicionar compasso'; rem.title = 'Remover o último compasso';
  add.disabled = nb >= DR_MAXB; rem.disabled = P.z - P.a <= 1;
  add.addEventListener('click', function () { drInsAt(P.z, [-1], P.i); });
  rem.addEventListener('click', function () { drAskRemove(P.z - 1); });
  map.setAttribute('role', 'group'); map.setAttribute('aria-label', 'Compassos do padrão');
  for (b = P.a; b < P.z; b++) map.appendChild(drBlock(b));
  if (P.z - P.a > 1) drMvLiga(map, box, P);
  pm.appendChild(rem); pm.appendChild(add);
  box.appendChild(map); box.appendChild(pm);
  /* nas bolinhas (celular e padrão longo) o encaixe é por compasso; nos blocos, por tempo */
  var cp = P.z - P.a > DR_COMPACT || window.matchMedia('(max-width: 720px)').matches, bn = DM[D.m].n;
  lpFaixa([].map.call(map.querySelectorAll('.lpf'), function (el, i) { return { el: el, k: (P.a + i) * bn, n: bn, mk: cp ? [0, bn] : lpMk() }; }), { raiz: '#d-pager', get: drLpGet, set: drLpSet, nome: drLpNome, fim: function () { drStUI(); drPager(); } });
  drPagerState(Dru.isOn() ? DV.dPrev : -1);
}
function drRemoveAt(b) {
  var P = drPartOf(b); if (P.z - P.a <= 1) return;
  drEdit(function (D) { if (D.pt.length > 1) D.pt[P.i].b--; drCompose(drSeqBars(0, b).concat(drSeqBars(b + 1, D.bars))); D.pre = ''; D.page = Math.min(b, P.z - 2); });
}
/* mover: o compasso b passa a ocupar a posição para, com tudo o que tem nele. O loop marcado fica onde está */
function drMove(b, para) {
  var P = drPartOf(b); if (para === b || para < P.a || para >= P.z) return;
  drEdit(function (D) { var ls = drSeqBars(0, D.bars); ls.splice(para, 0, ls.splice(b, 1)[0]); drCompose(ls); D.pre = ''; D.page = para; });
  var n = document.querySelector('#d-pager .dr-bk[data-b="' + para + '"]'); if (n) { n.classList.add('land'); n.focus({ preventScroll: true }); }
}
/* arrastar o compasso: o mouse arrasta direto; no toque, segura um instante (antes disso o dedo rola a faixa).
   A marcação de loop não entra aqui: ela tem faixa própria, acima do bloco */
function drMvLiga(map, box, P) {
  var g = null, just = false, bks = map.querySelectorAll('.dr-bk');
  function limpa() {
    if (!g) return; var d = g; g = null; clearTimeout(d.tm); clearInterval(d.rl);
    ['pointermove', 'pointerup', 'pointercancel'].forEach(function (ev) { document.removeEventListener(ev, ev === 'pointermove' ? anda : solta); });
    document.removeEventListener('keydown', esc, true);
    if (d.on) { lpArr = false; d.gh.remove(); d.ln.remove(); d.el.classList.remove('mv'); document.body.classList.remove('dr-mvb'); }
  }
  function comeca() {
    var q = g.el.getBoundingClientRect(), c = g.el.cloneNode(true);
    g.on = true; lpArr = true; g.dx = g.x0 - q.left; g.dy = g.y0 - q.top; g.para = g.b;
    g.gh = hx('div', box.className + ' dr-mvg', ''); c.tabIndex = -1; g.gh.appendChild(c); g.gh.setAttribute('aria-hidden', 'true'); document.body.appendChild(g.gh);
    g.ln = hx('div', 'dr-mvl', ''); g.ln.hidden = true; document.body.appendChild(g.ln);
    g.el.classList.add('mv'); document.body.classList.add('dr-mvb');
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (x) { /* ok */ }
    /* perto da borda, a faixa rola sozinha */
    g.rl = setInterval(function () {
      var m = map.getBoundingClientRect(), v = g.x < m.left + 30 ? -8 : g.x > m.right - 30 ? 8 : 0;
      if (v && map.scrollWidth > map.clientWidth + 1) { map.scrollLeft += v; mira(); }
    }, 30);
    mira();
  }
  function mira() {
    var m = map.getBoundingClientRect(), md = 1e9, alvo = null, i, q, d, dep, k;
    g.gh.style.transform = 'translate(' + (g.x - g.dx) + 'px,' + (g.y - g.dy) + 'px) scale(1.06)';
    for (i = 0; i < bks.length; i++) {
      q = bks[i].getBoundingClientRect(); d = Math.max(q.left - g.x, 0, g.x - q.right) + 4 * Math.max(q.top - g.y, 0, g.y - q.bottom);
      if (d < md) { md = d; alvo = q; k = P.a + i; }
    }
    /* longe da faixa = desistiu */
    if (g.y < m.top - 90 || g.y > m.bottom + 90) { g.para = g.b; g.ln.hidden = true; return; }
    dep = g.x > alvo.left + alvo.width / 2; k += dep ? 1 : 0; g.para = k > g.b ? k - 1 : k;
    g.ln.hidden = g.para === g.b; if (g.ln.hidden) return;
    g.ln.style.left = Math.max(m.left, Math.min(m.right, dep ? alvo.right + 4 : alvo.left - 4)) + 'px'; g.ln.style.top = alvo.top + 'px'; g.ln.style.height = alvo.height + 'px';
  }
  function anda(e) {
    if (!g || e.pointerId !== g.id) return; g.x = e.clientX; g.y = e.clientY;
    if (!g.on) {
      if (Math.hypot(g.x - g.x0, g.y - g.y0) < 6) return;
      if (g.tp !== 'mouse') { limpa(); return; }
      comeca();
    }
    e.preventDefault(); mira();
  }
  function solta(e) {
    if (!g || e.pointerId !== g.id) return;
    var d = g, parado = Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 10; limpa(); if (!d.on) return;
    just = true; setTimeout(function () { just = false; }, 60);
    if (e.type === 'pointerup' && d.para !== d.b) { drMove(d.b, d.para); return; }
    drPager(); if (e.type === 'pointerup' && d.tp !== 'mouse' && parado) setTimeout(function () { drBarBox(d.b); }, 90);
  }
  function esc(e) { if (e.key === 'Escape' && g && g.on) { e.preventDefault(); e.stopPropagation(); limpa(); drPager(); } }
  map.addEventListener('pointerdown', function (e) {
    var el = e.target.closest('.dr-bk'); if (!el || g || e.button) return;
    g = { el: el, b: +el.dataset.b, id: e.pointerId, tp: e.pointerType || 'mouse', x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, on: false };
    if (g.tp !== 'mouse') g.tm = setTimeout(comeca, 380);
    document.addEventListener('pointermove', anda, { passive: false }); document.addEventListener('pointerup', solta); document.addEventListener('pointercancel', solta); document.addEventListener('keydown', esc, true);
  });
  map.addEventListener('touchmove', function (e) { if (g && g.on) e.preventDefault(); }, { passive: false });
  map.addEventListener('click', function (e) { if (just) { e.preventDefault(); e.stopPropagation(); } }, true);
  map.addEventListener('keydown', function (e) {
    var el = e.target.closest('.dr-bk'), v = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!el || !v || !e.altKey) return;
    e.preventDefault(); e.stopPropagation(); drMove(+el.dataset.b, +el.dataset.b + v);
  });
}
function drDupAt(b) { if (S.dr.bars < DR_MAXB) drInsAt(b + 1, [b], drPartOf(b).i); }
function drBarBox(b) {
  var D = S.dr;
  drBox('Compasso ' + drBarL(b), D.bars >= DR_MAXB ? 'Limite de ' + DR_MAXB + ' compassos: para duplicar, exclua outro antes.' : 'Duplicar cria uma cópia logo depois, com batidas, acordes e baixo.', function (bx) {
    var P = drPartOf(b), l = hx('div', 'dr-mvr'); if (P.z - P.a < 2) return;
    [[-1, 'Mover antes', 'M15 10H5M9 5.500L4.500 10 9 14.500'], [1, 'Mover depois', 'M5 10h10M11 5.500l4.500 4.500-4.500 4.500']].forEach(function (x) {
      var m = stBtn('b', '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="' + x[2] + '"/></svg>', x[1], function () { drBoxClose(); drMove(b, b + x[0]); });
      m.disabled = b + x[0] < P.a || b + x[0] >= P.z; l.appendChild(m);
    });
    bx.appendChild(l);
  }, function (row) {
    var c = hx('button', 'b', 'Cancelar'), dp = hx('button', 'b prim', 'Duplicar'), ok = hx('button', 'b dr-danger', 'Excluir');
    c.type = dp.type = ok.type = 'button'; dp.disabled = D.bars >= DR_MAXB; ok.hidden = drPartOf(b).z - drPartOf(b).a <= 1;
    c.addEventListener('click', drBoxClose);
    dp.addEventListener('click', function () { drBoxClose(); drDupAt(b); });
    ok.addEventListener('click', function () { drBoxClose(); drRemoveAt(b); });
    row.appendChild(ok); row.appendChild(dp);
  });
}
function drResize(nb) {
  var old = S.dr.bars;
  if (nb === old || nb < 1 || nb > DR_MAXB) return;
  drEdit(function (D) { var ls = drSeqBars(0, Math.min(nb, old)); while (ls.length < nb) ls.push(-1); drCompose(ls); D.pre = ''; });
}
function stBtn(cls, ic, txt, fn) { var b = hx('button', cls, ''); b.type = 'button'; if (ic) b.innerHTML = ic; if (txt) b.appendChild(hx('span', '', txt)); b.addEventListener('click', fn); return b; }
function drEdit(fn) { var was = Dru.isOn(); if (was) Dru.stop(); fn(S.dr); drFull(); if (was) Dru.start(); }
function drInsAt(at, bars, part) {
  drEdit(function (D) {
    if (D.pt.length > 1) D.pt[part].b += bars.length;
    drCompose(drSeqBars(0, at).concat(bars, drSeqBars(at, D.bars))); D.pre = ''; D.page = at;
  });
}
/* ---------- telas ---------- */
function stSw(txt, on, fn) {
  var l = hx('div', 'st-sw'), b = hx('button', 'swi', ''); b.type = 'button'; b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(on)); b.setAttribute('aria-label', txt); b.appendChild(hx('i', ''));
  b.addEventListener('click', function () { var v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(v)); fn(v); });
  l.appendChild(hx('span', '', txt)); l.appendChild(b); return l;
}
function stStep(id, lab, val, dec, inc) {
  var w = hx('div', 'st-st'), a = stBtn('', ICO_MN, '', dec || function () {}), b = stBtn('', ICO_PL, '', inc || function () {});
  a.disabled = !dec; b.disabled = !inc; a.dataset.f = id + '-'; b.dataset.f = id + '+'; a.setAttribute('aria-label', lab + ': menos'); b.setAttribute('aria-label', lab + ': mais');
  w.appendChild(hx('span', 'l', lab)); var g = hx('span', 'g', ''); g.appendChild(a); g.appendChild(hx('b', '', val)); g.appendChild(b); w.appendChild(g); return w;
}
function stSeg(lab, its, cur, fn) {
  var w = hx('div', 'st-sg'), g = hx('div', 'g'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', lab);
  its.forEach(function (x) { var b = stBtn('st-o', '', x[1], function () { [].forEach.call(g.children, function (o) { o.setAttribute('aria-pressed', String(o === b)); }); fn(x[0]); }); b.setAttribute('aria-pressed', String(x[0] === cur)); g.appendChild(b); });
  w.appendChild(hx('span', 'l', lab)); w.appendChild(g); return w;
}
/* faixa de cima da grade: ordem, partes e ferramentas */
function drStUI() {
  var D = S.dr, od = $('d-ord'), pt = $('d-pts'), tl = $('d-tls'), mu = drMulti(), R = D.rp || {};
  if (!od) return;
  od.textContent = pt.textContent = tl.textContent = ''; od.hidden = pt.hidden = !mu;
  if (mu) {
    var ch = hx('div', 'st-ch'), use = {};
    D.od.forEach(function (x, i) {
      use[x[0]] = 1;
      var c = stBtn('st-c', '', '', function () { drGoto(drParts()[x[0]].a); }); c.dataset.p = x[0]; c.dataset.o = i; c.style.flexGrow = x[1];
      c.appendChild(hx('b', '', D.pt[x[0]].n)); if (x[1] > 1) c.appendChild(hx('span', '', x[1] + ' vezes'));
      c.setAttribute('aria-label', 'Parte ' + D.pt[x[0]].n + ', ' + (x[1] > 1 ? x[1] + ' vezes' : '1 vez')); ch.appendChild(c);
    });
    od.appendChild(hx('span', 'st-l', 'Ordem')); od.appendChild(ch);
    var ed = stBtn('st-t', stIc('edt'), 'Editar', drOrdBox); ed.setAttribute('aria-label', 'Editar a ordem'); od.appendChild(ed);
    drParts().forEach(function (p) {
      var b = stBtn('st-p', '', p.n, function () { if (drPartNow().i === p.i) drPartBox(p.i); else drGoto(p.a); });
      b.dataset.p = p.i; b.classList.toggle('no', !use[p.i]); b.title = use[p.i] ? 'Parte ' + p.n + '. Clique de novo para duplicar ou excluir' : 'Parte ' + p.n + ': fora da ordem, não toca';
      b.setAttribute('aria-label', b.title); pt.appendChild(b); drPartHover(b, p.i);
    });
    var nv = stBtn('st-p add', ICO_PL, '', drPartNew); nv.setAttribute('aria-label', 'Nova parte'); nv.title = 'Nova parte'; nv.disabled = D.pt.length >= DPT_N.length || D.bars >= DR_MAXB; pt.appendChild(nv);
  }
  var tv = stBtn('st-t', stIc('vir'), 'Virada', function () { drFlBox(S.dr.page || 0); }), tr = stBtn('st-t', stIc('rep'), 'Loop', drRpTgl), tm = stBtn('st-t', stIc('met'), DM[D.m].name.replace(' ternário', ''), drMetBox), tp;
  tv.title = 'Virada no compasso aberto'; tr.title = 'Loop: repetir só o trecho marcado na faixa acima dos compassos'; tr.setAttribute('aria-pressed', String(!!R.on)); tm.title = 'Compasso'; tm.setAttribute('aria-label', 'Compasso ' + DM[D.m].name + '. Trocar');
  tl.appendChild(tv); tl.appendChild(tr); tl.appendChild(tm);
  if (!mu) { tp = stBtn('st-t', stIc('par'), 'Nova parte', drPartNew); tp.title = 'Criar a parte B, como um refrão'; tp.disabled = D.bars >= DR_MAXB; tl.appendChild(tp); }
  var tf = stBtn('st-t', stIc('fx'), 'Faixas', drTrkBox); tf.title = 'Ligar pad e melodia'; tl.appendChild(tf);
  drRpUI(); LIG.drStSync();
}
/* no celular a grade fica presa na tela, então ordem, ferramentas e trecho vão para um bloco próprio, acima dela */
function drStPlace() {
  var card = document.querySelector('#panel-dru .dr-card'), row = card.querySelector('.dr-stl'), top = $('d-top'), m = window.matchMedia('(max-width: 720px)');
  function go() {
    if (m.matches) { top.appendChild($('d-pbtn')); top.appendChild($('d-gen')); top.appendChild($('d-ord')); top.appendChild($('d-tls')); top.appendChild($('d-rp')); }
    else { $('d-bar').insertBefore($('d-pbtn'), $('d-psel')); $('d-bar').insertBefore($('d-gen'), $('d-psel')); card.insertBefore($('d-ord'), row); row.appendChild($('d-tls')); card.insertBefore($('d-rp'), row.nextSibling); }
    top.hidden = !m.matches;
  }
  go(); if (m.addEventListener) m.addEventListener('change', go); else m.addListener(go);
}
function drHarmPut(id, a, nb, z, livre) {
  var D = S.dr, n = DM[D.m].n, h = drHarm(S.dr.hmy ? id : '', D.m, nb);
  (livre.c ? DHG.c : []).concat(livre.b ? DHG.b : []).forEach(function (k) {
    Object.keys(D[k]).forEach(function (x) { if (+x >= a * n && +x < z * n) delete D[k][x]; });
    Object.keys(h[k] || {}).forEach(function (x) { D[k][+x + a * n] = h[k][x]; });
  });
  if (Dru && Dru.isOn() && D.hmy) try { sampWarm(D.bi); sampWarm(D.ci); } catch (e) { /* ok */ }
}
function drMenu() {
  var bar = $('d-bar'), cel = window.matchMedia('(max-width: 720px)').matches, q = null, ls, tabs, ind, box, ids = [], atual = '', trava = 0, calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nrm = function (t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
  function ouvir(id) {
    var eu = Dru.isOn() && drCurPre() === id; if (Dru.isOn()) Dru.stop();
    if (!eu) { drPick(id); if (dBx && dBx.bx === box) { druToggle(); } }
    sync();
  }
  function sync() {
    var c = drCurPre();
    box.querySelectorAll('.mg-i').forEach(function (r) {
      var on = r.dataset.id === c, toca = on && Dru.isOn(), o = r.querySelector('.ou'); r.classList.toggle('on', on); r.classList.toggle('tc', toca); r.firstChild.setAttribute('aria-pressed', String(on));
      o.innerHTML = toca ? '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="2" width="8" height="8" rx="1.500"/></svg>' : ICO_OU; o.setAttribute('aria-label', (toca ? 'Parar ' : 'Ouvir ') + DPRE_BY[r.dataset.id].n);
    });
  }
  function familias() {
    var gs = LIG.groupBy(DPRE, dMgCap), fv = DPRE.filter(function (p) { return LIG.DFAV.indexOf(p.id) >= 0; });
    if (fv.length) gs.unshift({ cap: 'Favoritos', items: fv });
    var rg = ['Rio', 'Nordeste', 'Bahia', 'MS', 'Sul'];
    gs.forEach(function (g) { if (g.cap === 'Brasil') g.items = g.items.slice().sort(function (a, b) { return rg.indexOf(a.rg) - rg.indexOf(b.rg); }); });
    return gs.sort(function (a, b) { return dMgPos(a.cap) - dMgPos(b.cap); });
  }
  /* o índice acompanha a rolagem: o marcador desliza até a família que está no topo */
  function marca(c, seco) {
    if (!c) { ind.style.opacity = 0; atual = ''; tabs.querySelectorAll('button').forEach(function (b) { b.removeAttribute('aria-current'); }); return; }
    if (c === atual && !seco) return; atual = c;
    tabs.querySelectorAll('button').forEach(function (b) {
      var eu = b.dataset.g === c; if (!eu) { b.removeAttribute('aria-current'); return; } b.setAttribute('aria-current', 'true');
      ind.style.transition = seco || ind.style.opacity === '0' ? 'none' : ''; ind.style.opacity = 1; ind.style.width = b.offsetWidth + 'px'; ind.style.height = b.offsetHeight + 'px'; ind.style.transform = 'translate(' + b.offsetLeft + 'px,' + b.offsetTop + 'px)';
      var o = cel ? { left: b.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2 } : { top: b.offsetTop - (tabs.clientHeight - b.offsetHeight) / 2 }; o.behavior = seco || calmo ? 'auto' : 'smooth'; tabs.scrollTo(o);
    });
  }
  function secao(c) { return [].filter.call(ls.children, function (s) { return s.dataset.g === c; })[0]; }
  function espia() {
    if (Date.now() < trava) return; var c = '', y = ls.scrollTop + 40;
    [].forEach.call(ls.children, function (s) { if (s.dataset.g && (!c || s.offsetTop <= y)) c = s.dataset.g; }); marca(c);
  }
  function vaiPara(c) { var s = secao(c); if (!s) return; trava = Date.now() + 700; marca(c); ls.scrollTo({ top: Math.max(0, s.offsetTop - 4), behavior: calmo ? 'auto' : 'smooth' }); }
  function paint() {
    var t = nrm(q.value.trim()), n = {}; ls.textContent = ''; ids = [];
    familias().forEach(function (g) {
      var its = g.items.filter(function (p) { return !t || nrm(p.n + ' ' + p.g + ' ' + g.cap + ' ' + (p.rg ? p.rg + (p.rg === 'MS' ? ' Mato Grosso do Sul' : '') + ' ' : '') + DM[p.m].name + ' ' + p.bpm).indexOf(t) >= 0; }); n[g.cap] = its.length; if (!its.length) return;
      var s = hx('section', 'mg-g'), h = hx('h4', '', ''), gr = hx('div', 'mg-gr'); s.dataset.g = g.cap; s.dataset.f = (DMG_OR[dMgPos(g.cap)] || [0, 'out'])[1];
      h.appendChild(drIcn24(DMG_IC[g.cap] || 'dc')); h.appendChild(hx('span', '', g.cap)); h.appendChild(hx('small', '', String(its.length))); s.appendChild(h); s.appendChild(gr);
      its.forEach(function (p) {
        var r = hx('div', 'mg-i'), b = hx('button', 'pk', ''), o = hx('button', 'ou', ''); b.type = o.type = 'button'; r.dataset.id = p.id; ids.push(p.id);
        b.appendChild(hx('span', '', p.n)); b.appendChild(hx('small', '', (p.rg ? p.rg + ' · ' : '') + (p.m === '44' ? '' : DM[p.m].name.replace('4/4 ', '') + ' · ') + p.bpm + ' BPM')); b.title = p.tip || p.n;
        b.addEventListener('click', function () { drBoxClose(); drPick(p.id); }); o.title = 'Ouvir sem fechar'; o.addEventListener('click', function () { ouvir(p.id); });
        r.appendChild(b); r.appendChild(o); gr.appendChild(r);
      });
      ls.appendChild(s);
    });
    if (!ls.firstChild) ls.appendChild(hx('p', 'sub', 'Nenhum estilo com esse nome. Tente parte do nome, a família ou o compasso.'));
    tabs.querySelectorAll('button').forEach(function (b) { b.disabled = !n[b.dataset.g]; b.lastChild.textContent = n[b.dataset.g] || 0; });
    ls.scrollTop = 0; trava = 0; atual = ''; espia(); if (!ids.length) marca(''); sync();
  }
  $('d-pbtn').setAttribute('aria-expanded', 'true');
  drBox('Estilos', '', function (bx) {
    box = bx; bx.classList.add('mega', 'deck');
    q = hx('input', 'mg-q', ''); q.type = 'search'; q.placeholder = 'Buscar estilo'; q.setAttribute('aria-label', 'Buscar estilo'); q.addEventListener('input', paint);
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter' && ids.length) { e.preventDefault(); drBoxClose(); drPick(ids[0]); } }); bx.appendChild(q);
    tabs = hx('nav', 'mg-t'); tabs.setAttribute('aria-label', 'Famílias de estilos'); ind = hx('i', 'mg-ind', ''); ind.style.opacity = 0; tabs.appendChild(ind);
    familias().forEach(function (g) {
      var b = hx('button', '', ''); b.type = 'button'; b.dataset.g = g.cap; b.dataset.f = (DMG_OR[dMgPos(g.cap)] || [0, 'out'])[1];
      b.appendChild(drIcn24(DMG_IC[g.cap] || 'dc')); b.appendChild(hx('span', '', g.cap)); b.appendChild(hx('small', '', '')); b.addEventListener('click', function () { vaiPara(g.cap); }); tabs.appendChild(b);
    });
    bx.appendChild(tabs);
    ls = hx('div', 'mg-l'); ls.addEventListener('scroll', espia, { passive: true }); ['wheel', 'touchstart', 'pointerdown'].forEach(function (e) { ls.addEventListener(e, function () { trava = 0; }, { passive: true }); }); bx.appendChild(ls);
    if (!cel) { if (bar.getBoundingClientRect().bottom > window.innerHeight * 0.24) window.scrollBy({ top: bar.getBoundingClientRect().top - 12, behavior: 'instant' }); var r = bar.getBoundingClientRect(), top = Math.max(12, Math.min(r.bottom + 8, window.innerHeight * 0.3)); bx.style.left = r.left + 'px'; bx.style.width = r.width + 'px'; bx.style.top = top + 'px'; bx.style.height = bx.style.maxHeight = window.innerHeight - top - 16 + 'px'; }
  }, function (row) { row.remove(); });
  paint();
  /* abre já na família do estilo em uso */
  (function () { var c = ls.querySelector('.mg-i.on'), s = c && c.closest('.mg-g'); if (s) { var y = c.getBoundingClientRect().top - ls.getBoundingClientRect().top + ls.scrollTop; ls.scrollTop = y + c.offsetHeight + 50 > s.offsetTop + ls.clientHeight ? y - ls.clientHeight / 2 : s.offsetTop > 60 ? s.offsetTop - 4 : 0; } atual = ''; espia(); marca(atual, true); })(); setTimeout(function () { if (cel) { var c = box.querySelector('.dx-x'); if (document.activeElement === q) q.blur(); if (c && c.offsetParent) c.focus(); } else q.focus(); }, 10);
}
function drStSync() {
  var p = drPartNow().i, o = Dru.isOn() && DQ.vo !== undefined ? DQ.vo : -1;
  document.querySelectorAll('#d-pts .st-p[data-p]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.p === p)); });
  document.querySelectorAll('#d-ord .st-c').forEach(function (c) { c.classList.toggle('now', +c.dataset.o === o); });
}
function drPartNew() {
  var D = S.dr, P = drPartNow(), len = P.z - P.a, cabe = D.bars + len <= DR_MAXB, nome = drMulti() ? P.n : 'A';
  function go(copia) {
    drBoxClose();
    drEdit(function (D) {
      if (D.pt.length < 2) { D.pt = [{ n: 'A', b: D.bars, s: D.pre, hs: D.hs }]; D.od = [[0, 1]]; }
      var n = DPT_N.filter(function (x) { return !D.pt.some(function (p) { return p.n === x; }); })[0], ls = copia ? drSeqBars(P.a, P.z) : [-1];
      D.pt.push({ n: n, b: ls.length, s: copia ? D.pt[P.i].s || '' : '', hs: copia ? D.pt[P.i].hs || '' : '' }); D.od.push([D.pt.length - 1, 1]);
      D.page = D.bars; drCompose(drSeqBars(0, D.bars).concat(ls)); D.pre = '';
    });
  }
  drBox('Nova parte', 'Para o refrão, a ponte ou um solo. Depois, toque num estilo para trocar só a batida dela.', function (bx) {
    bx.classList.add('deck'); var g = hx('div', 'st-2');
    var a = stBtn('st-o big', ICO_DUP, 'Copiar a parte ' + nome, function () { go(true); }), b = stBtn('st-o big', stIc('par'), 'Começar vazia', function () { go(false); });
    a.disabled = !cabe; if (!cabe) a.title = 'Passaria do limite de ' + DR_MAXB + ' compassos'; g.appendChild(a); g.appendChild(b); bx.appendChild(g);
  }, function (row) { var c = hx('button', 'b', 'Cancelar'); c.type = 'button'; c.addEventListener('click', drBoxClose); row.appendChild(c); });
}
function drPartDup(i) { var p = drParts()[i]; drBoxClose(); drGoto(p.a); drPartNew(); }
function drPartDel(i) {
  var p = drParts()[i]; drBoxClose();
  drEdit(function (D) { drPtDrop(i); drCompose(drSeqBars(0, p.a).concat(drSeqBars(p.z, D.bars))); D.page = 0; if (D.pt.length === 1) D.hs = D.pt[0].hs || ''; if (D.pt.length === 1) D.pre = DPRE_BY[D.pt[0].s] && !DPRE_BY[D.pt[0].s].raw && drSame(DPRE_BY[D.pt[0].s]) ? D.pt[0].s : ''; });
}
function drPartHover(tab, i) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  tab.addEventListener('mouseenter', function () {
    clearTimeout(dPh.tm);
    dPh.tm = setTimeout(function () {
      if (!tab.isConnected) return;
      var el = dPh.el;
      if (!el) {
        el = dPh.el = hx('div', 'st-hv'); el.setAttribute('role', 'menu'); document.body.appendChild(el);
        el.addEventListener('mouseenter', function () { clearTimeout(dPh.tm); });
        el.addEventListener('mouseleave', function () { drPartHoverHide(); });
      }
      var D = S.dr, p = drParts()[i]; if (!p) return;
      el.textContent = ''; dPh.i = i; dPh.tab = tab;
      var t = hx('span', 'hv-t', 'Parte ' + p.n); el.appendChild(t);
      var du = hx('button', 'b hv-b', ''); du.type = 'button'; du.setAttribute('role', 'menuitem'); du.innerHTML = ICO_DUP + '<span>Duplicar</span>';
      du.disabled = D.pt.length >= DPT_N.length || D.bars >= DR_MAXB; du.addEventListener('click', function () { drPartHoverHide(true); drPartDup(i); });
      var dl = hx('button', 'b hv-b del', ''); dl.type = 'button'; dl.setAttribute('role', 'menuitem'); dl.innerHTML = ICO_DEL + '<span>Excluir</span>';
      dl.disabled = D.pt.length < 2;
      dl.addEventListener('click', function () {
        if (!dl.classList.contains('ok')) { dl.classList.add('ok'); dl.querySelector('span').textContent = 'Excluir a parte ' + p.n + '?'; return; }
        drPartHoverHide(true); drPartDel(i);
      });
      el.appendChild(du); el.appendChild(dl); el.hidden = false;
      var r = tab.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
      el.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
      el.style.top = (r.top - h - 8 < 8 ? r.bottom + 8 : r.top - h - 8) + 'px';
    }, 260);
  });
  tab.addEventListener('mouseleave', function () { drPartHoverHide(); });
  tab.addEventListener('click', function () { drPartHoverHide(true); });
}
addEventListener('scroll', function () { if (dPh.el && !dPh.el.hidden) drPartHoverHide(true); }, true);
function drPartBox(i) {
  var D = S.dr, p = drParts()[i], len = p.z - p.a;
  drBox('Parte ' + p.n, len + (len > 1 ? ' compassos' : ' compasso'), function (bx) {
    bx.classList.add('deck'); var g = hx('div', 'st-2');
    var a = stBtn('st-o big', ICO_DUP, 'Duplicar', function () { drBoxClose(); drGoto(p.a); drPartNew(); }), b = stBtn('st-o big del', ICO_DEL, 'Excluir', function () {
      drBoxClose();
      drEdit(function (D) { drPtDrop(i); drCompose(drSeqBars(0, p.a).concat(drSeqBars(p.z, D.bars))); D.page = 0; if (D.pt.length === 1) D.hs = D.pt[0].hs || ''; if (D.pt.length === 1) D.pre = DPRE_BY[D.pt[0].s] && !DPRE_BY[D.pt[0].s].raw && drSame(DPRE_BY[D.pt[0].s]) ? D.pt[0].s : ''; });
    });
    a.disabled = D.pt.length >= DPT_N.length || D.bars >= DR_MAXB; g.appendChild(a); g.appendChild(b); bx.appendChild(g);
  }, function (row) { var c = hx('button', 'b', 'Cancelar'); c.type = 'button'; c.addEventListener('click', drBoxClose); row.appendChild(c); });
}
/* com partes, escolher um estilo troca só a batida da parte aberta; acordes e baixo ficam */
function drApplyPart(p) {
  var D = S.dr, n = DM[D.m].n, P = drPartNow(), livre = drHarmFree(P.a, P.z, D.pt[P.i].hs), q = drPreRows(p, livre.c && !p.raw ? drHarmReps(p) : 1), old = P.z - P.a, nb = Math.min(q.bars, DR_MAXB - D.bars + old), ls = drSeqBars(0, P.a), i, tot;
  for (i = 0; i < nb; i++) ls.push(i < old ? P.a + i : -1);
  D.pt[P.i].b = nb; D.pt[P.i].s = p.id; drCompose(ls.concat(drSeqBars(P.z, D.bars))); tot = n * D.bars;
  DRL.forEach(function (L) {
    var r = D.rows[L.id] || drBlank(tot); r = r.substr(0, P.a * n) + ((q.rows[L.id] || '') + drBlank(nb * n)).substr(0, nb * n) + r.substr((P.a + nb) * n);
    if (/[xXo]/.test(r)) D.rows[L.id] = r; else delete D.rows[L.id];
    Object.keys(D.sub[L.id] || {}).forEach(function (k) { if (+k >= P.a * n && +k < (P.a + nb) * n) drSubSet(L.id, k, null); });
    Object.keys(q.sub[L.id] || {}).forEach(function (k) { if (+k < nb * n) drSubSet(L.id, P.a * n + +k, q.sub[L.id][k]); });
  });
  for (i = P.a; i < P.a + nb; i++) delete D.fl[i];
  D.pt[P.i].hs = D.hmy && DHM[p.id] ? p.id : ''; drHarmPut(p.id, P.a, nb, P.a + nb, livre); if (livre.c) { if (!dLv() && D.pt[P.i].hs) { D.lv = DLVS[p.id] || ''; if (!dLv()) D.lv = ''; } }
  D.pre = ''; D.gtab = p.g; D.page = P.a; if (D.rp) D.rp.on = false;
}
function drOrdBox() {
  var ls;
  function paint(foco) {
    var D = S.dr; ls.textContent = '';
    D.od.forEach(function (x, i) {
      var r = hx('div', 'st-r'), nm = D.pt[x[0]].n, set = function (f, k) { return function () { f(); drStUI(); drSave(); paint(k); }; };
      r.dataset.i = i;
      var gp = hx('button', 'st-gp', ''); gp.type = 'button'; gp.title = 'Arraste para mudar a ordem'; gp.setAttribute('aria-label', 'Mover a parte ' + nm + ', posição ' + (i + 1) + '. Use as setas para cima e para baixo.');
      gp.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="5.5" cy="4" r="1.3"/><circle cx="10.5" cy="4" r="1.3"/><circle cx="5.5" cy="8" r="1.3"/><circle cx="10.5" cy="8" r="1.3"/><circle cx="5.5" cy="12" r="1.3"/><circle cx="10.5" cy="12" r="1.3"/></svg>';
      gp.dataset.f = i + 'g'; r.appendChild(gp); dOrdDrag(gp, r, function (to) { if (to === i) return; D.od.splice(to, 0, D.od.splice(i, 1)[0]); drStUI(); drSave(); paint(to + 'g'); });
      var tag = hx('span', 'st-c', ''); tag.dataset.p = x[0]; tag.appendChild(hx('b', '', nm)); r.appendChild(tag);
      [['-', ICO_MN, 'Menos uma vez', x[1] < 2, function () { x[1]--; }], null, ['+', ICO_PL, 'Mais uma vez', x[1] >= DPT_REP, function () { x[1]++; }],
        ['x', ICO_DEL, 'Tirar da ordem', D.od.length < 2, function () { D.od.splice(i, 1); }]].forEach(function (a) {
        if (!a) { r.appendChild(hx('b', 'v', x[1] + (x[1] > 1 ? ' vezes' : ' vez'))); return; }
        var b = stBtn('st-i' + (a[0] === 'x' ? ' del' : ''), a[1], '', set(a[4], (a[0] === 'u' ? i - 1 : i) + a[0])); b.disabled = a[3]; b.title = a[2]; b.setAttribute('aria-label', a[2] + ': parte ' + nm + ', posição ' + (i + 1)); b.dataset.f = i + a[0]; r.appendChild(b);
      });
      ls.appendChild(r);
    });
    var ad = hx('div', 'st-ad');
    D.pt.forEach(function (p, i) { var b = stBtn('st-c', ICO_PL, '', function () { S.dr.od.push([i, 1]); drStUI(); drSave(); paint(); }); b.dataset.p = i; b.appendChild(hx('b', '', p.n)); b.disabled = D.od.length >= DPT_ORD; b.setAttribute('aria-label', 'Pôr a parte ' + p.n + ' no fim'); ad.appendChild(b); });
    ls.appendChild(ad);
    var f = foco && ls.querySelector('[data-f="' + foco + '"]:not(:disabled)'); if (f) f.focus();
  }
  drBox('Ordem da música', 'A música toca de cima para baixo e volta ao começo.', function (bx) { bx.classList.add('wide', 'deck'); ls = hx('div', 'st-ls'); bx.appendChild(ls); paint(); },
    function (row) { var d = drOkBtn(); d.addEventListener('click', drBoxClose); row.appendChild(d); });
}
function drFlTry(b, f) {
  if (Dru.isOn()) Dru.stop();
  try {
    ctxOk(); auDrums().gain.value = 0.9; var n = DM[S.dr.m].n, st = dStp(), t0 = AC.c.currentTime + 0.06, j;
    for (j = 0; j <= n; j++) DRL.forEach(function (L) { if (j === n && !f.c) return; var a = drAt(L.id, j === n ? 0 : b * n + j, j === n ? null : f, j === n); if (j === n && L.id !== 'c' && L.id !== 'k') return; if (a.sb) drSubPlay(L, a.sb, t0 + j * st, st * DM[S.dr.m].sp, 1); else if (a.ch !== '.') drHit(L, a.ch, t0 + j * st, 1); });
  } catch (e) { /* sem áudio */ }
}
function drFlBox(b) {
  var D = S.dr, old = D.fl[b], hf = drFlHalf(), P = drPartOf(b), f = old ? JSON.parse(JSON.stringify(old)) : { t: 'ct', z: hf, q: '', c: true }, g;
  var rep = drMulti() && D.od.some(function (x) { return x[0] === P.i && x[1] > 1; });
  DRL.forEach(function (L) { if (['c', 's', 't', 'u', 'k'].indexOf(L.id) >= 0) drFetch(drKey(L, false)); });
  function put() { D.fl[b] = f; D.pre = ''; D.page = b; drFull(); }
  function minis() {
    var pos = g.scrollLeft, pg = null;
    g.textContent = '';
    DFL_T.forEach(function (T, x) {
      if (x % 4 === 0) { pg = hx('div', 'st-2 st-pg'); g.appendChild(pg); }
      var fig = drFlFig(T.id, f.z), n = drFlLen(f.z), m = hx('span', 'mi'), j, c = stBtn('st-o fig', '', T.n, function () { f.t = T.id; minis(); drFlTry(b, f); });
      for (j = 0; j < n; j++) ['s', 't', 'u', 'k'].forEach(function (id, y) { var ch = (fig[id] || '').charAt(j); if (/[xXo]/.test(ch)) { var d = hx('i', ch === 'X' ? 'a' : ''); d.style.left = (j + 0.5) / n * 100 + '%'; d.style.top = [12, 38, 62, 88][y] + '%'; m.appendChild(d); } });
      c.appendChild(m); c.setAttribute('aria-pressed', String(f.t === T.id)); pg.appendChild(c);
    });
    g.scrollLeft = pos;
  }
  drBox('Virada no compasso ' + drBarL(b), 'Entra por cima da grade, sem apagar a batida. Toque numa para ouvir.', function (bx) {
    bx.classList.add('wide', 'deck'); g = hx('div', 'st-sl'); g.dataset.noswipe = ''; g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Tipo de virada'); bx.appendChild(g); minis();
    /* quatro viradas por página: desliza no toque, ou usa as setas e os pontos */
    var np = Math.ceil(DFL_T.length / 4), nav = hx('div', 'st-nav'), pts = hx('div', 'st-pts2'), at = 0, ant, prox;
    function vai(i) { g.scrollTo({ left: Math.max(0, Math.min(np - 1, i)) * (g.clientWidth + 12), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    function marca() { at = Math.round(g.scrollLeft / (g.clientWidth + 12)); ant.disabled = at <= 0; prox.disabled = at >= np - 1; [].forEach.call(pts.children, function (d, i) { d.setAttribute('aria-current', String(i === at)); }); }
    ant = stBtn('st-seta', '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 5l-5 5 5 5"/></svg>', '', function () { vai(at - 1); }); ant.setAttribute('aria-label', 'Viradas anteriores');
    prox = stBtn('st-seta', '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 5l5 5-5 5"/></svg>', '', function () { vai(at + 1); }); prox.setAttribute('aria-label', 'Mais viradas');
    for (var i = 0; i < np; i++) (function (i) { var d = stBtn('st-pt', '', '', function () { vai(i); }); d.setAttribute('aria-label', 'Página ' + (i + 1) + ' de ' + np); pts.appendChild(d); })(i);
    nav.appendChild(ant); nav.appendChild(pts); nav.appendChild(prox); bx.appendChild(nav);
    g.addEventListener('scroll', marca, { passive: true });
    requestAnimationFrame(function () { var x = DFL_T.map(function (T) { return T.id; }).indexOf(f.t); g.scrollLeft = Math.floor(x / 4) * (g.clientWidth + 12); marca(); });
    var gr = D.m === '78', zs = [[1, gr ? 'Um grupo' : 'Um tempo']]; if (hf > 1) zs.push([hf, gr ? 'Dois grupos' : 'Meio compasso']); else if (gr) zs.push([2, 'Dois grupos']); zs.push([0, 'Compasso']);
    bx.appendChild(stSeg('Tamanho', zs, f.z, function (v) { f.z = v; minis(); }));
    if (rep) bx.appendChild(stSeg('Quando', [['', 'Toda vez'], ['u', 'Só na última']], f.q, function (v) { f.q = v; })); else f.q = '';
    bx.appendChild(stSw('Terminar com prato', f.c, function (v) { f.c = v; }));
    if (old) {
      var r = hx('div', 'st-2 lk');
      r.appendChild(stBtn('st-o', stIc('edt'), 'Editar na grade', function () { drBoxClose(); drFlBake(b); }));
      r.appendChild(stBtn('st-o del', ICO_DEL, 'Tirar virada', function () { drBoxClose(); delete D.fl[b]; D.pre = ''; drFull(); })); bx.appendChild(r);
    }
  }, function (row) {
    row.classList.add('full');
    var o = stBtn('b st-play', ICO_OU, 'Ouvir', function () { drFlTry(b, f); }), a = hx('button', 'b prim', 'Aplicar'); a.type = 'button';
    a.addEventListener('click', function () { drBoxClose(); put(); }); row.appendChild(o); row.appendChild(a);
  });
}
/* passa a virada para a grade, casa por casa, para editar à mão */
function drFlBake(b) {
  var D = S.dr, f = D.fl[b], n = DM[D.m].n, j0, j; if (!f) return; j0 = n - drFlLen(f.z);
  DRL.forEach(function (L) {
    var r = drRow(L.id).split(''), mudou = false;
    for (j = j0; j < n; j++) { var a = drAt(L.id, b * n + j, f, false); if (a.ch !== r[b * n + j]) { r[b * n + j] = a.ch; mudou = true; } if (!a.sb) drSubSet(L.id, b * n + j, null); }
    if (mudou) D.rows[L.id] = r.join('');
  });
  delete D.fl[b]; D.pre = ''; drFull();
}
try { var dgv = localStorage.getItem('fretta_dgen'); if (DG[dgv]) dGen.st = dgv; } catch (e) { /* ok */ }
function dgFaz(st, so, aj) {
  var bs = dgBars(); if (aj) bs.forEach(DG_AJ[aj]); else dgGera(st, so || '', bs);
  S.dr.pre = ''; drFull();
}
function dgBtn() {
  var g = hx('div', 'rl-gen', ''), m; g.id = 'd-gen';
  g.appendChild(rlBtn('go', rlIc('gen'), 'Gerar', 'Gerar uma batida nova. Com o loop ligado, só nele', function () { dgFaz(dGen.st); }));
  function marca() { m.querySelectorAll('button[data-dg]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.dg === dGen.st)); }); }
  m = rlMenu('Escolher o jeito da batida', '', 'm0', ['Jeito da batida'].concat(Object.keys(DG).map(function (k) { return [k, DG[k].n, DG[k].ic, DG[k].d]; }), ['Gerar só', ['.k', 'Bumbo', 'bmb'], ['.s', 'Caixa', 'root'], ['.h', 'Pratos', 'agitada'], 'Mexer na batida atual', ['+variar', 'Variar', 'vary'], ['+fantasma', 'Fantasmas', 'acento'], ['+simples', 'Simplificar', 'calma']]), function (id) {
    if (DG[id]) { dGen.st = id; try { localStorage.setItem('fretta_dgen', id); } catch (e) { /* ok */ } marca(); dgFaz(id); } else if (id.charAt(0) === '.') dgFaz(dGen.st, id.charAt(1)); else dgFaz('', '', id.substr(1));
  });
  [].slice.call(m.querySelectorAll('.rl-mp button'), 0, Object.keys(DG).length).forEach(function (b, i) { b.dataset.dg = Object.keys(DG)[i]; });
  g.appendChild(m); marca(); $('d-pbtn').insertAdjacentElement('afterend', g);
  m.addEventListener('toggle', function () { if (m.open) m.lastChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  document.addEventListener('pointerdown', function (e) { if (m.open && !m.contains(e.target)) m.open = false; }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.open) { m.open = false; m.firstChild.focus(); } });
}
function drRpTgl() { var P = drPartNow(), n = DM[S.dr.m].n, p = S.dr.page || 0; drLpTgl(P.a * n, P.z * n, p * n, (p + 1) * n); }
function drRpUI(foco) {
  var box = $('d-rp'), D = S.dr, R = D.rp; if (!box) return;
  box.textContent = ''; box.hidden = !(R && R.on); if (box.hidden) return;
  var set = function (id, ok, f) { return ok ? function () { f(); drRpUI(id); } : null; };
  box.appendChild(hx('span', 'lp-n', 'Loop ' + drLpNome(rpLo(R), rpHi(R))));
  box.appendChild(stSw('Subir o andamento', !!R.up, function (v) { R.up = v; if (R.mx <= S.m.bpm) R.mx = Math.min(240, S.m.bpm + 20); drRpUI(); }));
  if (R.up) {
    box.appendChild(stStep('y', 'Por volta', '+' + R.by + ' BPM', set('y-', R.by > 1, function () { R.by--; }), set('y+', R.by < 10, function () { R.by++; })));
    box.appendChild(stStep('m', 'Até', R.mx + ' BPM', set('m-', R.mx > S.m.bpm + 5, function () { R.mx -= 5; }), set('m+', R.mx < 240, function () { R.mx = Math.min(240, R.mx + 5); })));
  }
  var f = foco && box.querySelector('[data-f="' + foco + '"]:not(:disabled)'); if (f) f.focus();
}
function drMeterSet(id, gr, pronto) {
  var D = S.dr;
  if (id === D.m) { if (id === '78' && gr !== D.gr) drEdit(function () { D.gr = gr; }); return; }
  drEdit(function () {
    D.m = id; D.gr = gr || '223'; D.rows = {}; D.sub = {}; D.pre = ''; D.lv = ''; D.hs = ''; D.pt = []; D.od = []; D.fl = {}; if (D.rp) D.rp.on = false;
    ['chords', 'bass', 'cv', 'bv', 'cx', 'bx', 'ar', 'ab', 'ba', 'bj'].forEach(function (k) { D[k] = {}; });
    var p = pronto && DPRE_BY[id === '78' ? 'sete' + D.gr : DST[id]]; if (p) { drApply(p); LIG.setBpm(p.bpm); }
  });
}
function drMetBox() {
  var D = S.dr, m = D.m, gr = D.gr, pronto = true, g, dv, av, ok;
  function sync() {
    [].forEach.call(g.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.id === m)); });
    dv.hidden = m !== '78'; av.hidden = m === D.m; ok.textContent = 'Usar ' + DM[m].name;
  }
  drBox('Compasso', 'Vale para a música toda.', function (bx) {
    bx.classList.add('wide', 'deck'); g = hx('div', 'st-3'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Compasso');
    ['24', '34', '44', '54', '68', '78', '98', '128', '44t'].forEach(function (id) { var b = stBtn('st-o met', '', DM[id].name.split(' ')[0], function () { m = id; sync(); }); b.dataset.id = id; if (id === '44t') b.appendChild(hx('small', '', 'ternário')); b.setAttribute('aria-label', DM[id].name); g.appendChild(b); });
    dv = stSeg('Divisão do 7/8', DGR78.map(function (x) { return [x, x.split('').join(' + ')]; }), gr, function (v) { gr = v; });
    av = hx('div', ''); av.appendChild(stSw('Começar com uma batida pronta', true, function (v) { pronto = v; })); av.appendChild(hx('p', 'sub', 'A grade atual dá lugar à nova. Desfazer traz de volta.'));
    bx.appendChild(g); bx.appendChild(dv); bx.appendChild(av);
  }, function (row) {
    row.classList.add('full'); var c = hx('button', 'b', 'Cancelar'); ok = hx('button', 'b prim', ''); c.type = ok.type = 'button'; c.addEventListener('click', drBoxClose); ok.addEventListener('click', function () { drBoxClose(); drMeterSet(m, gr, pronto); });
    row.appendChild(c); row.appendChild(ok);
  });
  sync();
}
function drBassName(v) {
  var q = v.split(':'), pc = +q[0], Q = QUALITY_BY_ID[q[1]], b = +q[2], d = (b - pc + 12) % 12, x = Q.iv.filter(function (i) { return i % 12 === d; })[0], K = drKeyNow();
  return x !== undefined ? spell(drRt(pc, q[1]), x, labelOf(Q, x)) : K ? degRoot(LIG.cadKeySym(K.T, K.mode === 'maj' ? 'maj' : 'min'), b, 'maj').sym : chRoot(b, 'maj').sym;
}
function drRt(pc, qid) { var K = drKeyNow(); return K ? degRoot(LIG.cadKeySym(K.T, K.mode === 'maj' ? 'maj' : 'min'), pc, qid).sym : chRoot(pc, qid).sym; }
function drKeyNm(k) { return LIG.cadKeySym(k.T, k.mode === 'maj' ? 'maj' : 'min'); }
function drChordSym(v) { var q = v.split(':'); return { r: drRt(+q[0], q[1]), s: QUALITY_BY_ID[q[1]].sfx + (q.length > 2 ? '/' + drBassName(v) : '') }; }
function drPvMudo() { return !!dBx && drPvOff(); }
function drPvBtn(bx) {
  var b = hx('button', 'dx-pv', ''); b.type = 'button';
  function v() { var on = !drPvOff(); b.innerHTML = dIco(on ? 'som' : 'mudo') + '<span>Prévia</span>'; b.setAttribute('aria-pressed', String(on)); b.title = on ? 'Tocando a cada mudança. Clique para silenciar.' : 'Silenciada. Clique para ouvir a cada mudança.'; }
  b.addEventListener('click', function () { try { localStorage.setItem('fretta_prev', drPvOff() ? '1' : '0'); } catch (e) { /* ok */ } v(); });
  v(); bx.appendChild(b); bx.classList.add('pvb');
}
/* força de acordes e baixo: l = leve, f = forte, vazio = normal */
function drVelRow(cur, set) {
  var g = hx('div', 'dr-pick dr-vel'), lab = hx('span', 'vl', 'Força');
  g.appendChild(lab);
  [['l', 'Leve'], ['', 'Normal'], ['f', 'Forte']].forEach(function (x) {
    var b = hx('button', 'b', x[1]); b.type = 'button'; b.dataset.v = x[0];
    b.addEventListener('click', function () { set(x[0]); g.querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-pressed', String(o.dataset.v === x[0])); }); });
    b.setAttribute('aria-pressed', String(x[0] === dVc(cur))); g.appendChild(b);
  });
  return g;
}
/* figura: a casa que abre o tempo ocupa o tempo inteiro e mostra cada parte */
function dXPaint(els, k, fig, lab) {
  var sp = DM[S.dr.m].sp, el = els[k], i;
  if (k % sp === 0) for (i = 1; i < sp; i++) if (els[k + i]) els[k + i].classList.toggle('cov', !!fig);
  el.classList.toggle('fig', !!fig); el.style.gridColumn = fig ? 'span ' + sp : ''; if (!fig) return;
  var s = hx('span', 'fs');
  fig.forEach(function (c) { var j = hx('i', c === '.' ? 'p' : c === 'l' ? 'l' : c.slice(-1) === 'c' ? 'c' : '', lab && dSnd(c) ? lab(c.charAt(0)) : ''); s.appendChild(j); });
  el.appendChild(s);
}
function drBassPaint() {
  var tot = drTot(), k, el, v, x, D = S.dr;
  for (k = 0; k < tot; k++) {
    el = DV.dBassEl[k]; if (!el) continue;
    v = D.bass[k]; x = D.bx[k]; var fig = v && dFig(x), nm = function (c) { return c === '3' ? drBass3L(k) : c === 'A' ? '\u2197' : c === 'V' ? '\u2198' : c; };
    el.textContent = v && !fig ? v.split('').map(nm).join(' ') : '';
    if (x === '-') el.innerHTML = DREST;
    el.dataset.s = x === '-' ? 'rest' : v ? 'on' : 'off'; el.dataset.x = v && x === 'c' ? 'c' : '';
    el.dataset.v = v && D.bv[k] ? dVc(D.bv[k]) : '';
    var bt = v && !fig && !drArpOf('b', k) && dBa()[k]; el.dataset.t = bt || ''; if (bt) el.appendChild(hx('small', 'bt', DBT[bt][1])); if (bt) el.setAttribute('aria-label', el.textContent + ', ' + DBT[bt][0]); else el.removeAttribute('aria-label');
    el.title = 'Clique: tônica. Botão direito ou segurar: notas, técnica (hammer-on, pull-off, slide), corte, pausa e figuras.'; dXPaint(DV.dBassEl, k, fig, nm); if (v && !x) drAxPut(el, drArpOf('b', k));
  }
}
function drBassAudition(k, v, vl, cut) { if (drPvMudo()) return; try { ctxOk(); sampWarm(S.dr.bi); var t = AC.c.currentTime + 0.02, d = cut ? 0.09 : 0.9; drDry(cut, t, d, true, function () { drBassHit(drBassNotes(k, v), t, d, 0.8 * dVm(vl)); }); } catch (e) { /* ok */ } }
/* linhas Toque e Tempo, iguais nas janelas de acorde e de baixo.
   o: k, w ('c' ou 'b'), x (toque atual), vl(), def (parte padrão), ch(x) quando muda, pv() para ouvir */
function dTouch(o) {
  var D = S.dr, M = DM[D.m], sp = M.sp, k = o.k, on = k % sp === 0, fig = dFig(o.x), one = fig ? '' : o.x || '', sel = 0, back = {}, maps = o.w === 'c' ? ['chords', 'cv', 'cx'] : ['bass', 'bv', 'bx'];
  for (var i = 1; i < sp; i++) maps.forEach(function (m) { if (on && D[m][k + i] !== undefined) back[m + ':' + (k + i)] = D[m][k + i]; });
  var host = hx('div', 'tq'), rT = hx('div', 'tq-r'), rF = hx('div', 'tq-r'), sl = hx('div', 'tq-s'), note = hx('p', 'sub');
  sl.setAttribute('role', 'group'); sl.setAttribute('aria-label', 'Partes da figura');
  function row(r, name, list, cur, pick) {
    r.textContent = ''; r.appendChild(hx('span', 'vl', name)); r.setAttribute('role', 'group'); r.setAttribute('aria-label', name); r.style.setProperty('--c', list.length);
    list.forEach(function (x) { var b = hx('button', 'b', x[1]); b.type = 'button'; b.disabled = !!x[2]; b.setAttribute('aria-pressed', String(cur === x[0])); b.addEventListener('click', function () { pick(x[0]); }); r.appendChild(b); });
  }
  function code(c) { return c === '.' || c === 'l' ? c : c.slice(-1) === 'c' ? 'c' : 'x'; }
  function val() { return fig ? fig.join(o.w === 'c' ? '' : ',') : one; }
  function clean() {
    /* a figura ocupa o tempo: o que estava nas casas de dentro sai, e volta se a figura for desfeita aqui */
    if (!on) return;
    for (var i = 1; i < sp; i++) maps.forEach(function (m) { var b = back[m + ':' + (k + i)]; if (fig || b === undefined) { if (fig) delete D[m][k + i]; } else D[m][k + i] = b; });
  }
  function put(quiet) { clean(); draw(); o.ch(val()); if (!quiet) o.pv(); }
  function touch(v) {
    if (!fig) { one = v === 'x' ? '' : v === '.' ? '-' : v; put(v === '.' || v === 'g'); return; }
    var a = fig.slice(), base = dSnd(a[sel]) ? a[sel].charAt(0) : o.def; if (o.w === 'c') base = 'x';
    a[sel] = v === 'x' ? base : v === 'c' ? (o.w === 'c' ? 'c' : base + 'c') : v;
    if (!a.some(dSnd)) return; /* toda em pausa: use Tempo normal com Pausa */
    fig = dLig(a); put();
  }
  function figure(n) {
    if (n === 1) fig = null; else { one = ''; fig = []; for (var i = 0; i < n; i++) fig.push(o.w === 'c' ? 'x' : o.def); sel = 0; }
    put();
  }
  function draw() {
    var cur = fig ? code(fig[sel]) : one === '' ? 'x' : one === '-' ? '.' : one, only = fig && fig.filter(dSnd).length === 1 && dSnd(fig[sel]);
    row(rT, 'Toque', [['x', 'Toca'], ['c', 'Corte'], ['.', 'Pausa', only]].concat(fig ? [['l', 'Liga', sel === 0 || only || fig[sel - 1] === '.']] : o.w === 'c' ? [['g', 'Só guia']] : []), cur, touch);
    row(rF, 'Tempo', [[1, 'Normal']].concat(dFigNs(sp).map(function (n) { return [n, drFigL(DFIG[n - 1])]; })), fig ? fig.length : 1, figure);
    rF.hidden = !on; sl.hidden = !fig; sl.textContent = ''; host.dataset.p = !fig && one === '-' ? 'p' : !fig && one === 'g' ? 'g' : '';
    (fig || []).forEach(function (c, i) {
      var b = hx('button', 'tq-n'), nm = { x: 'Toca', c: 'Corte', '.': 'Pausa', l: 'Liga' }[code(c)]; b.type = 'button'; b.dataset.c = code(c); b.setAttribute('aria-pressed', String(i === sel)); b.setAttribute('aria-label', 'Parte ' + (i + 1) + ': ' + nm);
      b.appendChild(hx('b', '', o.w === 'b' && dSnd(c) ? (c.charAt(0) === '3' ? drBass3L(k) : c.charAt(0)) : o.w === 'b' ? '–' : String(i + 1))); b.appendChild(hx('i', ''));
      b.addEventListener('click', function () { sel = i; draw(); if (o.sl) o.sl(); }); sl.appendChild(b);
    });
    note.textContent = fig ? 'Escolha uma parte e mude o toque' + (o.w === 'b' ? ' ou a nota.' : '.') + (cur === 'l' ? ' Liga: a nota anterior continua soando.' : '') : one === 'g' ? 'Só guia: o baixo segue o acorde, mas ele não toca.' : one === 'c' ? 'Corte: toca bem curto e abafa.' : one === '-' ? 'Pausa: silêncio até a próxima nota.' + (o.w === 'c' ? ' O baixo continua no último acorde.' : '') : '';
    note.hidden = !note.textContent;
  }
  [rF, sl, rT, note].forEach(function (e) { host.appendChild(e); });
  draw();
  return { el: host, val: val, fig: function () { return fig; }, sel: function () { return sel; },
    note: function (c) { if (!fig) return; fig[sel] = c + (code(fig[sel]) === 'c' ? 'c' : ''); o.def = c; put(true); },
    play: function () { if (one === '-') { one = ''; draw(); } } };
}
function drArpRow(cur, set) {
  var r = hx('div', 'tq-r arp'); r.setAttribute('role', 'group'); r.setAttribute('aria-label', 'Arpejo'); r.appendChild(hx('span', 'vl', 'Arpejo'));
  DARP.forEach(function (x) {
    var b = hx('button', 'b', x[1]); b.type = 'button'; b.setAttribute('aria-pressed', String(cur === x[0]));
    b.addEventListener('click', function () { r.querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); }); set(x[0]); });
    r.appendChild(b);
  });
  return r;
}
function drAxPut(el, q) { if (!q) return; el.appendChild(hx('em', 'dr-ax', DARP_S[q])); el.title += ' \u00b7 arpejo ' + { a: 'subindo', d: 'descendo', u: 'sobe e desce' }[q]; }
/* ouvir a casa que está sendo editada: a figura inteira ou só o toque */
function dTouchPv(w, x, one, vl) {
  var a = dFig(x), step = dStp(), t0, i, j;
  if (Dru.isOn() || drPvMudo()) return;
  try {
    ctxOk(); sampWarm(w === 'c' ? S.dr.ci : S.dr.bi); t0 = AC.c.currentTime + 0.03;
    if (!a) { if (x !== '-' && x !== 'g') one(t0, x === 'c' ? 0.09 : w === 'c' ? 1.2 : 0.9, x === 'c', null); return; }
    for (i = 0; i < a.length; i++) {
      if (!dSnd(a[i])) continue; for (j = i + 1; j < a.length && a[j] === 'l'; j++);
      var u = DM[S.dr.m].sp * step / a.length, c = a[i].slice(-1) === 'c'; one(t0 + i * u, c ? Math.min(0.09, u * 0.7) : (j - i) * u * 0.96, c || a[j] === '.', a[i].charAt(0));
    }
  } catch (e) { /* sem áudio */ }
}
function drBassToggle(k) {
  var D = S.dr;
  if (D.bx[k] === '-' || dFig(D.bx[k])) { drBassBox(k); return; }
  delete D.bx[k];
  if (D.bass[k]) { delete D.bass[k]; delete D.bv[k]; delete D.ab[k]; delete dBa()[k]; delete dBj()[k]; } else { D.bass[k] = 'R'; drBassAudition(k, 'R'); }
  drBassPaint(); drSave();
}
function drBassBox(k) {
  var D = S.dr, M = DM[D.m], j = k % M.n, cur = D.bass[k] || 'R', gb = null, bvl = D.bv[k] || '', tq = null, arp = drArpOf('b', k), aR = null, x0 = D.bx[k] || '', tec = dBa()[k] || '', iv = dBj()[k] || 0;
  /* ouvir a técnica: a nota anterior da linha e esta, ligadas */
  function ouveTec() {
    if (drPvMudo()) return;
    try {
      ctxOk(); sampWarm(S.dr.bi); var st = Math.max(0.16, Math.min(0.3, 2 * dStp())), t = AC.c.currentTime + 0.03, ev = drEvs('b').filter(function (e) { return !e.r && !e.f && e.k < k; }), an = ev.length ? ev[ev.length - 1] : null, nAnt = an ? drBassNotes(an.k, an.n) : null, nEsta = drBassNotes(k, cur || 'R');
      if (!nAnt || nAnt[0] === nEsta[0]) nAnt = [nEsta[0] + (tec === 'p' ? 2 : -2)];
      if ((tec === 'h' || tec === 'p') && iv) { drBassTec(nEsta.slice(0, 1), t, 0.7, 0.8 * dVm(bvl), tec, iv); return; }
      if (tec && tec !== 'v' && tec !== 'm') drBassHit(nAnt.slice(0, 1), t, st, 0.8);
      Au.art = tec; try { drBassHit(nEsta.slice(0, 1), tec && tec !== 'v' && tec !== 'm' ? t + st : t, tec === 'v' ? 1.4 : 0.6, 0.8 * dVm(bvl)); } finally { Au.art = ''; }
    } catch (e) { Au.art = ''; }
  }
  if (dFig(x0)) cur = cur.charAt(0);
  function norm() { return drBsX(cur) ? cur : DBS.filter(function (c) { return cur.indexOf(c) >= 0; }).join(''); }
  function mark() { var f = tq && tq.fig(), s = f ? (dSnd(f[tq.sel()]) ? f[tq.sel()].charAt(0) : '') : tq && tq.val() === '-' ? '' : cur; gb.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(s.indexOf(b.dataset.v) >= 0)); if (drBsX(b.dataset.v)) b.disabled = !!f; }); }
  function one(t, d, dry, c) { drDry(dry, t, d, true, function () { if (arp && !tq.fig() && !dry) drArpBs(k, cur || 'R', arp, t, 4 * dStp(), 0.8 * dVm(bvl), dStp()); else drBassHit(drBassNotes(k, c || cur || 'R'), t, d, 0.8 * dVm(bvl)); }); }
  function pv() { dTouchPv('b', tq.val(), one); }
  function applyB() {
    var x = tq.val(), f = tq.fig(); cur = norm();
    delete D.bass[k]; delete D.bv[k]; delete D.bx[k]; delete D.ab[k]; delete dBa()[k]; delete dBj()[k];
    if (x === '-') D.bx[k] = '-';
    else if (f || cur) { D.bass[k] = f ? f.filter(dSnd)[0].charAt(0) : cur; if (bvl) D.bv[k] = bvl; if (x) D.bx[k] = x; else if (arp) D.ab[k] = arp; if (tec && !f && !arp) { dBa()[k] = tec; if (iv && (tec === 'h' || tec === 'p')) dBj()[k] = iv; } }
    drBassPaint(); drSave();
  }
  var NM = ['Dó', 'Dó#', 'Ré', 'Mib', 'Mi', 'Fá', 'Fá#', 'Sol', 'Láb', 'Lá', 'Sib', 'Si'];
  drBox('Baixo', 'Tempo ' + drCount(j, M) + (D.bars > 1 ? ' · compasso ' + drBarL(Math.floor(k / M.n)) : '') + ' · notas do acorde vigente', function (bx) {
    bx.classList.add('wide', 'crd', 'bsb'); drPvBtn(bx);
    function sec(t, ic, c) { var h = hx('h4', 'bs-h ' + c, t); dIcoPut(h, ic); return h; }
    gb = hx('div', 'dr-pick pr nt');
    [['R', 'Tônica'], ['3', drBass3L(k) + 'ª'], ['5', '5ª'], ['7', '7ª'], ['8', 'Oitava'], ['A', 'Meio tom abaixo do próximo'], ['V', 'Meio tom acima do próximo']].forEach(function (x) {
      var b = hx('button', 'b', x[1]); b.type = 'button'; b.dataset.v = x[0];
      var nn = NM[((drBassNotes(k, x[0])[0] % 12) + 12) % 12];
      if (drBsX(x[0])) { dIcoPut(b, x[0] === 'A' ? 'abaixo' : 'acima'); b.title = 'Nota de aproximação: ' + nn; b.classList.add('ap'); } else b.appendChild(hx('small', '', nn));
      b.addEventListener('click', function () {
        if (tq.fig()) { tq.note(x[0]); mark(); drBassAudition(k, x[0], bvl, tq.fig()[tq.sel()].slice(-1) === 'c'); return; }
        if (tq.val() === '-') { tq.play(); cur = x[0]; } else if (drBsX(x[0]) || drBsX(cur)) cur = cur === x[0] ? '' : x[0]; else cur = cur.indexOf(x[0]) >= 0 ? cur.replace(x[0], '') : cur + x[0];
        cur = norm(); aSync(); mark(); applyB(); if (cur) drBassAudition(k, cur, bvl, tq.val() === 'c');
      });
      gb.appendChild(b);
    });
    var rit = document.createElement('details'), rs = document.createElement('summary'), rv = hx('span', 'rv', '');
    rit.className = 'bs-rit'; rs.appendChild(sec('Ritmo', 'ritmo', 'c-r')); rs.appendChild(rv); rit.appendChild(rs);
    function resumo() {
      var f = tq.fig(), x = tq.val(), sp = M.sp;
      rv.textContent = [f ? drFigL(DFIG[f.length - 1]) : 'Normal', f ? 'por parte' : x === 'c' ? 'corte' : x === '-' ? 'pausa' : 'toca', arp ? 'arpejo ' + { a: 'sobe', d: 'desce', u: 'sobe e desce' }[arp] : 'sem arpejo'].join(', ');
    }
    tq = dTouch({ k: k, w: 'b', x: x0, def: drBsX(cur) ? 'R' : cur.charAt(0) || 'R', ch: function () { if (!cur) cur = 'R'; aSync(); applyB(); mark(); resumo(); }, pv: pv, sl: function () { mark(); } });
    function aSync() { if (aR) aR.hidden = !!tq.val() || drBsX(cur); }
    aR = drArpRow(arp, function (q) { arp = q; if (!cur) cur = 'R'; applyB(); mark(); resumo(); pv(); }); aSync();
    /* técnica: vale para notas inteiras, sem figura nem arpejo */
    var tg = hx('div', 'dr-pick dr-tec'); tg.setAttribute('role', 'group'); tg.setAttribute('aria-label', 'Técnica');
    [['', 'Normal']].concat(Object.keys(DBT).map(function (c) { return [c, DBT[c][0]]; })).forEach(function (x) {
      var b = hx('button', 'b', x[1]); b.type = 'button'; b.dataset.v = x[0]; dIcoPut(b, x[0] ? 't' + x[0] : 'tn');
      if (x[0] === 's') b.title = 'Sai da nota anterior sem tocar de novo a corda';
      b.addEventListener('click', function () { tec = x[0]; if (!cur) cur = 'R'; applyB(); tsync(); ouveTec(); });
      tg.appendChild(b);
    });
    var ivR = hx('div', 'dr-pick bs-iv'), ivL = hx('span', 'vl', ''); ivR.setAttribute('role', 'group'); ivR.appendChild(ivL);
    [[0, 'Anterior'], [1, '1 casa'], [2, '2 casas'], [3, '3 casas']].forEach(function (x) {
      var b = hx('button', 'b', x[1]); b.type = 'button'; b.dataset.v = x[0];
      b.addEventListener('click', function () { iv = x[0]; if (!cur) cur = 'R'; applyB(); tsync(); ouveTec(); });
      ivR.appendChild(b);
    });
    function tsync() {
      var bloq = !!tq.fig() || !!arp || tq.val() === '-'; tg.classList.toggle('offx', bloq); tg.inert = bloq; tg.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === tec)); });
      ivR.hidden = bloq || (tec !== 'h' && tec !== 'p'); ivL.textContent = tec === 'p' ? 'Vem de' : 'Sai de'; ivR.setAttribute('aria-label', ivL.textContent);
      ivR.title = tec === 'p' ? 'De quantas casas acima a nota cai' : 'De quantas casas abaixo o martelo parte'; ivR.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.v === iv)); });
    }
    var vr = drVelRow(bvl, function (v) { bvl = v; applyB(); pv(); }); vr.querySelectorAll('button').forEach(function (b) { dIcoPut(b, b.dataset.v === 'l' ? 'fl' : b.dataset.v === 'f' ? 'ff' : 'fn'); });
    bx.appendChild(sec('Nota', 'nota', 'c-n')); bx.appendChild(gb);
    bx.appendChild(sec('Como soa', 'onda', 'c-s')); bx.appendChild(tg); bx.appendChild(ivR); bx.appendChild(vr);
    rit.appendChild(tq.el); rit.appendChild(aR); bx.appendChild(rit); mark(); tsync(); resumo();
    try { rit.open = localStorage.getItem('fretta_brit') === '1' || !!x0 || !!arp; } catch (e) { rit.open = !!x0 || !!arp; }
    rs.addEventListener('click', function () { try { localStorage.setItem('fretta_brit', rit.open ? '0' : '1'); } catch (e) { /* ok */ } });
    bx.addEventListener('click', function () { setTimeout(function () { tsync(); resumo(); }, 0); });
  }, function (row) {
    var clr = hx('button', 'b bs-clr', 'Limpar'), ok = hx('button', 'b prim ok', 'Aplicar'), gd = hx('button', 'b sec-out', 'Baixo guiado');
    dIcoPut(clr, 'lixo'); dIcoPut(gd, 'guia'); dIcoPut(ok, 'check');
    clr.type = 'button'; ok.type = 'button'; gd.type = 'button'; gd.title = 'Gerar e editar a linha deste compasso'; gd.addEventListener('click', function () { applyB(); drBsBox(Math.floor(k / M.n)); });
    clr.addEventListener('click', function () { delete D.bass[k]; delete D.bv[k]; delete D.bx[k]; delete D.ab[k]; delete dBa()[k]; delete dBj()[k]; drBassPaint(); drSave(); drBoxClose(); });
    ok.addEventListener('click', function () { applyB(); drBoxClose(); });
    row.appendChild(clr); row.appendChild(gd); row.appendChild(ok);
  }, applyB);
}
function drChordPaint() {
  var D = S.dr, tot = drTot(), k, ev = drEvs('c'), i = 0, ult = ev[ev.length - 1], son = !!ult && ult.r !== 1 && !ult.cut;
  var hit = {}, L = dLv(); if (L) ev.forEach(function (e) { if (e.lv) hit[e.k] = e.lv; });
  for (k = 0; k < tot; k++) {
    /* a linha entre as casas mostra até onde o acorde soa */
    if (drMulti() && k % DM[D.m].n === 0 && drPartOf(k / DM[D.m].n).a === k / DM[D.m].n) son = false;
    while (i < ev.length && ev[i].k <= k) { son = ev[i].r !== 1 && !ev[i].cut; i++; }
    var el = DV.dChord[k]; if (!el) continue;
    var v = D.chords[k], x = D.cx[k], fig = v && dFig(x);
    el.textContent = '';
    if (v) { var y = drChordSym(v); el.appendChild(hx('b', '', y.r + (fig ? y.s : ''))); if (y.s && !fig) el.appendChild(hx('i', '', y.s)); el.title = y.r + y.s; }
    else { el.title = x === '-' ? 'Pausa' : ''; if (x === '-') el.innerHTML = DREST; }
    el.dataset.s = x === '-' ? 'rest' : v ? 'on' : (son ? 'hold' : 'off');
    el.dataset.v = v && D.cv[k] ? D.cv[k] : ''; el.dataset.x = v && x === 'c' ? 'c' : ''; el.dataset.l = hit[k] || (L && v && !x && D.cv[k] !== 'g' ? 'n' : '');
    dXPaint(DV.dChord, k, fig, null); if (v && D.cv[k] !== 'g') drAxPut(el, drArpOf('c', k));
  }
  if (DV.dBassEl[0]) drBassPaint();
}
/* subdivisões: um tempo inteiro vira uma figura (tercina, sextina...) guardada na casa que abre o tempo */
var DFIG = [{ n: 1, l: 'Semínima' }, { n: 2, l: 'Colcheias' }, { n: 3, l: 'Tercina' }, { n: 4, l: 'Semicolcheias' }, { n: 5, l: 'Quintina' }, { n: 6, l: 'Sextina' }], dSubOn = [];
function dSubNow(k) {
  dSubOn.forEach(function (e) { e.classList.remove('now'); }); dSubOn = [];
  if (k < 0) return;
  var sp = DM[S.dr.m].sp, k0 = k - k % sp;
  if (k0 === k) return;
  Object.keys(S.dr.sub).forEach(function (id) { if (S.dr.sub[id][k0] && DV.dCell[id] && DV.dCell[id][k0]) { DV.dCell[id][k0].classList.add('now'); dSubOn.push(DV.dCell[id][k0]); } });
  [[S.dr.cx, DV.dChord], [S.dr.bx, DV.dBassEl]].forEach(function (w) { var e = w[1][k0]; if (e && dFig(w[0][k0])) { e.classList.add('now'); dSubOn.push(e); } });
}
function drSubPaint(id, k0) {
  var D = S.dr, sp = DM[D.m].sp, c = DV.dCell[id] && DV.dCell[id][k0], p = drSubGet(id, k0), i;
  if (!c) return;
  var old = c.querySelector('.sb'); if (old) old.remove();
  for (i = 1; i < sp; i++) { var cv = DV.dCell[id][k0 + i]; if (cv) cv.classList.toggle('cov', !!p); }
  c.classList.toggle('sub', !!p); c.style.gridColumn = p ? 'span ' + sp : '';
  if (!p) { delete c.dataset.sub; return; }
  c.dataset.sub = p.length;
  var sb = hx('span', 'sb');
  for (i = 0; i < p.length; i++) { var ch = p.charAt(i), sl = hx('i', ch === '.' ? '' : ch === 'X' ? 'on ac' : ch === 'o' ? 'on gh' : 'on'); sl.dataset.q = i; sb.appendChild(sl); }
  c.appendChild(sb);
}
function drSubRefresh(id, k0) {
  var D = S.dr, sp = DM[D.m].sp, r = drRow(id), i;
  for (i = 0; i < sp; i++) if (DV.dCell[id] && DV.dCell[id][k0 + i]) DV.dCell[id][k0 + i].dataset.v = DVAL[r.charAt(k0 + i)] || '0';
  drSubPaint(id, k0); D.pre = ''; drSync(); drSave(); LIG.drSrc();
}
function drSubFig(id, k0, n, quiet) {
  var D = S.dr, sp = DM[D.m].sp, r = drRow(id).split(''), prev = r[k0] !== '.' ? r[k0] : 'x', i;
  for (i = 0; i < sp; i++) r[k0 + i] = '.';
  drSubSet(id, k0, null);
  if (sp % n === 0) { var st = sp / n; for (i = 0; i < n; i++) r[k0 + i * st] = i === 0 ? prev : 'x'; }
  else { r[k0] = prev; drSubSet(id, k0, prev + new Array(n).join('x')); }
  D.rows[id] = r.join(''); drSubRefresh(id, k0);
  if (!quiet && !Dru.isOn()) {
    var L = DRL.filter(function (x) { return x.id === id; })[0]; if (!L) return;
    try { ctxOk(); auDrums().gain.value = 0.9; var t0 = AC.c.currentTime + 0.02, span = dStp() * sp, p = drSubGet(id, k0);
      if (p) drSubPlay(L, p, t0, span, 0.9); else for (i = 0; i < sp; i++) { var ch = D.rows[id].charAt(k0 + i); if (ch !== '.') drHit(L, ch, t0 + i * span / sp, 0.9); } } catch (e) { /* sem áudio */ }
  }
}
function drSubClear(id, k0) {
  var D = S.dr, sp = DM[D.m].sp, r = drRow(id).split(''), i;
  for (i = 0; i < sp; i++) r[k0 + i] = '.';
  drSubSet(id, k0, null); D.rows[id] = r.join(''); drSubRefresh(id, k0);
}
function drSubToggle(c, q) {
  var id = c.dataset.l, k0 = +c.dataset.k, p = (drSubGet(id, k0) || '').split('');
  if (!p.length || q >= p.length) return;
  p[q] = DNEXT[p[q]] || 'x'; /* . → normal → forte → fantasma → vazio */
  if (!/[xXo]/.test(p.join(''))) { drSubClear(id, k0); return; }
  var r = drRow(id).split(''); r[k0] = /[xXo]/.test(p[0]) ? p[0] : 'x'; S.dr.rows[id] = r.join('');
  drSubSet(id, k0, p.join('')); drSubRefresh(id, k0);
  if (p[q] !== '.' && !Dru.isOn()) { var L = DRL.filter(function (x) { return x.id === id; })[0]; try { ctxOk(); auDrums().gain.value = 0.9; drHit(L, p[q], AC.c.currentTime + 0.01, 0.9); } catch (e) { /* sem áudio */ } }
}
function drFigNow(id, k0) {
  var D = S.dr, sp = DM[D.m].sp, p = drSubGet(id, k0), seg = drRow(id).substr(k0, sp).replace(/[Xo]/g, 'x');
  return DFIG.map(function (f) {
    if (p) return !(sp % f.n === 0) && p.length === f.n && /^x+$/.test(p.replace(/[Xo]/g, 'x'));
    if (sp % f.n !== 0) return false;
    var want = '', st = sp / f.n, i; for (i = 0; i < sp; i++) want += i % st === 0 ? 'x' : '.';
    return seg === want;
  });
}
var dKHold = false, dKTm = null;
function drSubMenu(c, x, y) {
  drQmClose(); if (c.classList.contains('fl')) { drFlBox(Math.floor(+c.dataset.k / DM[S.dr.m].n)); return; }
  var id = c.dataset.l, k = +c.dataset.k, sp = DM[S.dr.m].sp, k0 = k - k % sp, pop = hx('div', 'dr-qm dr-sm'), now = drFigNow(id, k0);
  pop.setAttribute('role', 'menu'); pop.setAttribute('aria-label', 'Figura deste tempo: ' + drLbName(id));
  pop.appendChild(hx('span', 't', drQ8(S.dr.m) ? 'Neste pulso' : 'Neste tempo'));
  var list = hx('div', 'dr-sml');
  DFIG.forEach(function (f, i) {
    var b = hx('button', 'b', ''), g = hx('span', 'g', ''), q;
    b.type = 'button'; b.setAttribute('role', 'menuitemradio'); b.setAttribute('aria-checked', String(!!now[i])); b.setAttribute('aria-pressed', String(!!now[i]));
    for (q = 0; q < f.n; q++) g.appendChild(hx('i', '', ''));
    g.style.setProperty('--gn', f.n);
    b.appendChild(g); b.appendChild(hx('span', 'l', drFigL(f)));
    b.addEventListener('click', function () { drQmClose(); drSubFig(id, k0, f.n); });
    list.appendChild(b);
  });
  var cl = hx('button', 'b dr-sm-x', drQ8(S.dr.m) ? 'Limpar o pulso' : 'Limpar o tempo'); cl.type = 'button';
  cl.addEventListener('click', function () { drQmClose(); drSubClear(id, k0); });
  pop.appendChild(list); pop.appendChild(cl);
  document.body.appendChild(pop);
  var w = pop.offsetWidth, h = pop.offsetHeight;
  pop.style.left = Math.max(8, Math.min(x, window.innerWidth - w - 8)) + 'px';
  pop.style.top = Math.max(8, Math.min(y, window.innerHeight - h - 8)) + 'px';
  dQm = pop;
  document.addEventListener('pointerdown', drQmOut, true); document.addEventListener('keydown', drQmKey, true);
  var f1 = pop.querySelector('button'); if (f1) f1.focus({ preventScroll: true });
}
function drApply(p) {
  S.dr.pm = {}; S.dr.pc = {};
  if (p.raw) { drApplyRaw(p); return; }
  var D = S.dr, n = DM[p.m].n, livre = drMulti() ? { c: true, b: true } : drHarmFree(0, D.bars, D.hs), m0 = D.m, base = p.bars || 1, reps = drHarmReps(p), fim = 0;
  if (!livre.c || !livre.b) { drHarmMove(m0, p.m); (livre.c ? [] : DHG.c).concat(livre.b ? [] : DHG.b).forEach(function (k) { Object.keys(D[k]).forEach(function (x) { fim = Math.max(fim, Math.floor(+x / n) + 1); }); }); reps = Math.max(livre.c ? reps : 1, Math.min(Math.floor(DR_MAXB / base), Math.ceil(fim / base))); }
  D.m = p.m; D.bars = base * reps; D.kit = p.kit || 'es'; D.sw = swN(p.sw); D.pre = p.id; D.gtab = p.g; D.rows = {}; D.sub = {}; D.pt = []; D.od = []; D.fl = {}; D.gr = p.gr || D.gr || '223'; if (D.rp) D.rp.on = false; drStruct(); if (!dLv()) D.lv = '';
  DRL.forEach(function (L) {
    var v = p.r[L.id]; if (!v) return;
    var s = Array.isArray(v) ? v.join('') : new Array(base + 1).join(v);
    if (s.length === n * base) D.rows[L.id] = new Array(reps + 1).join(s);
  });
  D.sub = drSubRep(p.sub, n * base, reps);
  D.hs = D.hmy && DHM[p.id] ? p.id : ''; drHarmPut(p.id, 0, D.bars, 1e6, livre); if (livre.c) { D.lv = D.hs ? DLVS[p.id] || '' : D.lv; if (!dLv()) D.lv = ''; }
}
function drHistUI() { var u = $('d-undo'), r = $('d-redo'); if (u) u.disabled = !drH.u.length; if (r) r.disabled = !drH.r.length; }
function drHistGo(from, to) {
  if (!from.length) return;
  var was = Dru.isOn(); if (was) Dru.stop();
  to.push(drH.last); drH.last = from.pop();
  var o = JSON.parse(drH.last); DR_HK.forEach(function (k) { S.dr[k] = o[k]; });
  drFull(); drSave(); LIG.drHistUI(); if (was) Dru.start();
}
/* dá peso às peças citadas numa dica (só a primeira vez de cada uma) */
window.frettaKw = function (el, s) {
  var re = /(pedal do chimbal|chimbal (?:meio )?aberto|chimbal|bumbo duplo|bumbo|prato de (?:ataque|condução)|pratos?|sino|caixa|aro|tom (?:agudo|grave)|tons|notas? fantasmas?|vassourinhas?|clave|viradas?)(?![a-zà-ú])/gi, i = 0, m, seen = {};
  el.textContent = '';
  while ((m = re.exec(s))) {
    if (m.index && /[a-zà-ú]/i.test(s.charAt(m.index - 1))) continue; var k = m[0].toLowerCase(); if (seen[k]) continue; seen[k] = 1;
    el.appendChild(document.createTextNode(s.slice(i, m.index))); var b = document.createElement('b'); b.className = 'kw'; b.textContent = m[0]; el.appendChild(b); i = m.index + m[0].length;
  }
  el.appendChild(document.createTextNode(s.slice(i)));
}; DRL.forEach(function (L) { DR_ISPC[L.id] = 1; });
function drSrc() {
  var el = $('d-src'); if (!el) return;
  var need = [], bad = 0, ok = 0;
  DRL.forEach(function (L) { if (!L.fx && /[xXo]/.test(drRow(L.id))) drKeys(L).forEach(function (k) { need.push(k); }); });
  need.forEach(function (k) { if (DRX[k]) bad++; else if (DRB[k]) ok++; });
  el.textContent = bad ? 'Os sons gravados não carregaram. Por enquanto tocam sons de reserva.' : ok < need.length ? 'Carregando os sons…' : 'Bateria acústica gravada (CC0): Karoryfer Samples e Versilian Studios.';
}
/* som de cada peça: af afinação (semitons), du duração, br brilho, la lado (-100 a 100), dl delay. O tempo do delay (S.dr.dd) é um só para a bateria */
function pxOk(o) { var x = {}, k, tem = false; if (!o || typeof o !== 'object') return null; for (k in PX0) { x[k] = typeof o[k] === 'number' && o[k] >= PXL[k][0] && o[k] <= PXL[k][1] ? Math.round(o[k]) : PX0[k]; if (x[k] !== PX0[k]) tem = true; } return tem ? x : null; }
function drAudition(L) {
  if (L.fx) return;
  try { ctxOk(); auDrums().gain.value = 0.9; drWarm(false); drFetch(drKey(L, false)); drHit(L, 'X', AC.c.currentTime + 0.02, 1); } catch (e) { /* sem áudio */ }
}
function druToggle() { if (Dru.isOn()) Dru.stop(); else { LIG.hearStop(); if (LIG.Met.isOn()) LIG.Met.stop(); if (LIG.Rit.isOn()) LIG.Rit.stop(); S.dr.pre_n = S.dr.cnt ? DM[S.dr.m].n : 0; Dru.start(); } }
function drVis(k) {
  if (k >= 0 && S.dr.bars > 1 && Math.floor(k / DM[S.dr.m].n) !== (S.dr.page || 0)) { S.dr.page = Math.floor(k / DM[S.dr.m].n); LIG.drPage(); }
  if (DV.dPrev >= 0 && dCols[DV.dPrev]) dCols[DV.dPrev].forEach(function (e) { e.classList.remove('now'); });
  dSubNow(-1);
  DV.dPrev = k; drPagerState(k); if (dRoll && dRoll.vis) dRoll.vis(k);
  if (k < 0 || !dCols[k]) return;
  dCols[k].forEach(function (e) { e.classList.add('now'); });
  dSubNow(k);
  if (k % DM[S.dr.m].sp === 0) {
    var sc = $('d-scroll'), el = dHead[k], lw = 96;
    if (sc && el && (el.offsetLeft < sc.scrollLeft + lw || el.offsetLeft + el.offsetWidth > sc.scrollLeft + sc.clientWidth)) sc.scrollLeft = Math.max(0, el.offsetLeft - lw - 4);
  }
}
function drPadPaint() {
  var D = S.dr, tot = drTot(), k, cur = -1;
  if (!dPdOn()) return;
  for (k = 0; k < tot; k++) {
    if (dPadBreak(k)) cur = -1; else if (dPadStart(k)) cur = k;
    var el = DV.dPad[k]; if (!el) continue;
    var nx = k + 1 >= tot || dPadBreak(k + 1) || dPadStart(k + 1);
    el.className = 'dr-pd' + (el.classList.contains('off') ? ' off' : '') + (el.classList.contains('now') ? ' now' : '') + (D.bars > 1 && k % DM[D.m].n === 0 && k > 0 ? ' bar0' : '');
    el.textContent = ''; el.dataset.s = String(cur);
    if (cur < 0) { el.classList.add('vz'); el.textContent = '+'; el.title = 'Pôr um acorde aqui: o pad segue os acordes'; el.setAttribute('aria-label', 'Pad sem acorde. Pôr um acorde aqui'); continue; }
    var y = drChordSym(dPadChord(cur)), mt = !!D.pm[cur];
    el.classList.add('on'); if (k === cur) el.classList.add('s'); if (nx) el.classList.add('e'); if (mt) el.classList.add('mt');
    if (k === cur) el.appendChild(hx('b', '', y.r + y.s));
    el.title = mt ? 'Pad silenciado neste acorde. Toque para religar.' : 'Toque para silenciar o pad neste acorde.';
    el.setAttribute('aria-label', 'Pad em ' + y.r + y.s + (mt ? ', silenciado' : ', ligado'));
  }
}
function drPadLbl() { var b = $('d-pdi'); if (!b) return; b.textContent = ''; b.appendChild(hx('span', 'n', 'Pad')); b.appendChild(hx('span', 'v', chInst(S.dr.pi).text)); }
function drPadRow(host, tot, M) {
  var D = S.dr, k, pl = hx('button', 'dr-lw dr-pl' + (drAudible('pd') ? '' : ' mute'), '');
  pl.type = 'button'; pl.id = 'd-pdi'; pl.dataset.l = 'pd'; pl.title = 'Clique: timbre do pad.'; pl.setAttribute('aria-label', 'Pad: ajustes');
  pl.addEventListener('click', drPadBox);
  host.appendChild(drLwWrap(pl, 'pd', 'Pad')); drPadLbl();
  DV.dPad = {};
  for (k = 0; k < tot; k++) {
    var c = document.createElement('button'); c.type = 'button'; c.className = 'dr-pd'; c.dataset.k = k;
    c.addEventListener('click', function () {
      var s0 = +this.dataset.s; if (!(s0 >= 0)) { drChordBox(+this.dataset.k); return; }
      if (S.dr.pm[s0]) delete S.dr.pm[s0]; else S.dr.pm[s0] = 1;
      drSave(); drPadPaint();
      if (!S.dr.pm[s0] && !Dru.isOn()) drPadHear(dPadChord(s0), s0);
    });
    c.addEventListener('contextmenu', function (e) { var s0 = +this.dataset.s; e.preventDefault(); e.stopPropagation(); if (s0 >= 0) drPadMenu(s0, e.clientX, e.clientY); });
    host.appendChild(c); DV.dPad[k] = c; dCols[k].push(c);
  }
  drPadPaint();
}
function drPadHear(v, ck) { try { ctxOk(); sampWarm(S.dr.pi); var t = AC.c.currentTime + 0.03; drPadPlay(v || '0:maj7', t, 1.6, ck, false); } catch (e) { /* ok */ } }
function drPadSet(on) { S.dr.pd = !!on; drSave(); if (on) sampWarm(S.dr.pi); drBuild(); moLane('pd'); drMixBuild(); drAdvPaint(); }
function drPadBox() {
  drBox('Pad', 'Notas longas que seguem os acordes. Toque num trecho da linha para silenciar ou religar.', function (bx) {
    bx.classList.add('deck', 'wide', 'pdb'); drPvBtn(bx);
    var ht = hx('h4', 'dr-sub bs-h c-s', 'Timbre'); dIcoPut(ht, 'onda'); bx.appendChild(ht);
    var g = hx('div', 'dr-pick three');
    PAD_INSTS.forEach(function (id) {
      var b = hx('button', 'b', chInst(id).text); b.type = 'button'; b.setAttribute('aria-pressed', String(S.dr.pi === id)); dIcoPut(b, id);
      b.addEventListener('click', function () { S.dr.pi = id; drSave(); drPadLbl(); g.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); nt.textContent = PAD_TXT[id]; sampThen(id, function () { if (!drPvMudo()) drPadHear(); }); });
      g.appendChild(b);
    });
    var nt = hx('p', 'dr-sub-n', PAD_TXT[S.dr.pi]); nt.style.marginTop = '8px'; bx.appendChild(g); bx.appendChild(nt); bx.appendChild(sndBtn('pd', bx, drPadBox));
    var gq = hx('div', 'dr-pick three'), hq = hx('h4', 'dr-sub bs-h c-r', 'Toque'); dIcoPut(hq, 'ritmo');
    PQ_OPTS.forEach(function (x) {
      var b = hx('button', 'b', x[0] === 'h' || x[0] === 'p' ? x[1] : x[1].replace(/ [\u2191\u2193]+$/, ' ' + { a: 'sobe', d: 'desce', u: 'vai e volta' }[x[0]])); b.type = 'button'; b.setAttribute('aria-pressed', String(S.dr.pq === x[0])); dIcoPut(b, x[0] + '_');
      b.addEventListener('click', function () { S.dr.pq = x[0]; drSave(); gq.querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); }); nq.textContent = PQ_TXT[x[0]]; });
      gq.appendChild(b);
    });
    var nq = hx('p', 'dr-sub-n', PQ_TXT[S.dr.pq]);
    bx.appendChild(hq); bx.appendChild(gq); bx.appendChild(nq);
    var n = hx('p', 'dr-sub-n', 'No FM-1, o pad sai no canal ' + (MIDI.pch + 1) + '. Dá para trocar em Saída do som.'); bx.appendChild(n);
  }, function (row) {
    var rm = hx('button', 'b dr-danger', 'Tirar a linha'); rm.type = 'button'; rm.addEventListener('click', function () { drAskLine('do pad', 'O pad sai da grade e para de tocar. Os acordes ficam, e os trechos silenciados voltam se você puser a linha de novo.', function () { drPadSet(false); }, drPadBox); }); row.appendChild(rm);
    var d = drOkBtn(); d.addEventListener('click', drBoxClose); row.appendChild(d);
  });
}
(function () { var f = drChordPaint; drChordPaint = function () { var r = f.apply(this, arguments); drPadPaint(); return r; }; })();
var dPmEl = null;
function drPadMenuClose() { if (dPmEl) { dPmEl.remove(); dPmEl = null; document.removeEventListener('pointerdown', drPadMenuOut, true); document.removeEventListener('keydown', drPadMenuKey, true); } }
function drPadMenuOut(e) { if (dPmEl && !dPmEl.contains(e.target)) drPadMenuClose(); }
function drPadMenuKey(e) { if (e.key === 'Escape') { e.stopPropagation(); drPadMenuClose(); } }
/* botão direito num trecho do pad: as mesmas opções da janela, mais a troca do acorde daquele trecho */
function drPadMenu(st, x, y) {
  drPadMenuClose();
  var D = S.dr, v = D.chords[st]; if (!v) return;
  var q0 = v.split(':')[1], cur = (D.pc && D.pc[st]) || '', m = hx('div', 'st-hv pd-cx'); m.setAttribute('role', 'menu');
  function sec(t) { m.appendChild(hx('span', 'cx-h', t)); }
  function item(label, on, fn, cls) { var b = hx('button', 'b hv-b' + (cls ? ' ' + cls : ''), label); b.type = 'button'; b.setAttribute('role', 'menuitemradio'); b.setAttribute('aria-checked', String(!!on)); b.addEventListener('click', fn); m.appendChild(b); return b; }
  var mt = !!D.pm[st];
  item(mt ? 'Religar o pad neste acorde' : 'Silenciar o pad neste acorde', false, function () { if (D.pm[st]) delete D.pm[st]; else D.pm[st] = 1; drSave(); drPadPaint(); drPadMenuClose(); });
  sec('Acorde do pad');
  var row = hx('div', 'cx-g'); m.appendChild(row);
  function chip(q, label) {
    var b = hx('button', 'b cx-c', label); b.type = 'button'; b.setAttribute('aria-pressed', String((cur || q0) === q && (q !== q0 || !cur)));
    b.addEventListener('click', function () { D.pc = D.pc || {}; if (q === q0) delete D.pc[st]; else D.pc[st] = q; drSave(); drPadPaint(); drPadHear(dPadChord(st), st); row.querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); }); });
    row.appendChild(b);
  }
  var y0 = drChordSym(v); chip(q0, 'Igual: ' + y0.r + y0.s);
  dPadVars(q0).forEach(function (q) { if (q !== q0) chip(q, y0.r + QUALITY_BY_ID[q].sfx); });
  sec('Toque (todo o pad)');
  var rq = hx('div', 'cx-g'); m.appendChild(rq);
  PQ_OPTS.forEach(function (o) { var b = hx('button', 'b cx-c', o[1]); b.type = 'button'; b.setAttribute('aria-pressed', String(D.pq === o[0])); b.addEventListener('click', function () { D.pq = o[0]; drSave(); rq.querySelectorAll('button').forEach(function (z) { z.setAttribute('aria-pressed', String(z === b)); }); }); rq.appendChild(b); });
  document.body.appendChild(m); dPmEl = m;
  var w = m.offsetWidth, h = m.offsetHeight;
  m.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, x)) + 'px';
  m.style.top = Math.max(8, Math.min(window.innerHeight - h - 8, y)) + 'px';
  setTimeout(function () { document.addEventListener('pointerdown', drPadMenuOut, true); document.addEventListener('keydown', drPadMenuKey, true); var f = m.querySelector('button'); if (f) f.focus(); }, 0);
}
function mlHear() { try { ctxOk(); sampWarm(S.dr.mi); var t = AC.c.currentTime + 0.03, ms = [72, 76, 79, 84]; ms.forEach(function (m, i) { mlPlay(m, t + i * 0.16, 0.3, true); }); } catch (e) { /* ok */ } }
var dMlEl = {};
function mlPaint() {
  if (!dMlOn()) return;
  var D = S.dr, tot = drTot(), ml = dMl(), k, s0 = -1, end = -1, soa = [];
  for (k = 0; k < tot; k++) {
    if (ml[k]) soa.push([k, k + mlLen(k)]);
    soa = soa.filter(function (x) { return x[1] > k; }); if (soa.length) { s0 = soa[soa.length - 1][0]; end = soa[soa.length - 1][1]; }
    var el = dMlEl[k]; if (!el) continue;
    el.className = 'dr-pd dr-ml' + (el.classList.contains('off') ? ' off' : '') + (el.classList.contains('now') ? ' now' : '') + (D.bars > 1 && k % DM[D.m].n === 0 && k > 0 ? ' bar0' : '');
    el.textContent = '';
    if (s0 >= 0 && k < end) {
      el.classList.add('on'); if (k === s0) { el.classList.add('s'); el.appendChild(hx('b', '', mlName(ml[s0].m))); } if (k === end - 1 || ml[k + 1]) el.classList.add('e');
      el.setAttribute('aria-label', 'Melodia: ' + mlName(ml[s0].m) + '. Abrir o editor de notas');
    } else el.setAttribute('aria-label', 'Melodia: vazio. Abrir o editor de notas');
  }
}
function drMlLbl() { var b = $('d-mli'); if (!b) return; b.textContent = ''; b.appendChild(hx('span', 'n', 'Melodia')); b.appendChild(hx('span', 'v', chInst(S.dr.mi).text)); }
function drMlRow(host, tot, M) {
  var k, lb = hx('button', 'dr-lw dr-pl ml' + (drAudible('ml') ? '' : ' mute'), '');
  lb.type = 'button'; lb.id = 'd-mli'; lb.dataset.l = 'ml'; lb.title = 'Clique: timbre da melodia.'; lb.setAttribute('aria-label', 'Melodia: timbre');
  lb.addEventListener('click', drMlInstBox);
  host.appendChild(drLwWrap(lb, 'ml', 'Melodia')); drMlLbl();
  dMlEl = {};
  for (k = 0; k < tot; k++) {
    var c = document.createElement('button'); c.type = 'button'; c.className = 'dr-pd dr-ml'; c.dataset.k = k; c.title = 'Abrir o editor de notas deste compasso';
    c.addEventListener('click', function () { drRollBox(Math.floor(+this.dataset.k / DM[S.dr.m].n)); });
    host.appendChild(c); dMlEl[k] = c; dCols[k].push(c);
  }
  mlPaint();
}
function drMlSet(on) { S.dr.mo = !!on; drSave(); if (on) sampWarm(S.dr.mi); drBuild(); moLane('ml'); drMixBuild(); drAdvPaint(); }
function drMlInstBox() {
  drBox('Melodia', 'Timbre da linha de melodia. Toque nas casas da linha para escrever as notas.', function (bx) {
    bx.classList.add('deck', 'wide', 'pdb');
    var g = hx('div', 'dr-pick three');
    ML_INSTS.forEach(function (id) {
      var b = hx('button', 'b', chInst(id).text); b.type = 'button'; b.setAttribute('aria-pressed', String(S.dr.mi === id));
      b.addEventListener('click', function () { S.dr.mi = id; drSave(); drMlLbl(); g.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); sampThen(id, function () { mlHear(); }); });
      g.appendChild(b);
    });
    bx.appendChild(g); bx.appendChild(sndBtn('ml', bx, drMlInstBox));
    bx.appendChild(hx('p', 'dr-sub-n', 'No FM-1, a melodia sai no canal ' + (MIDI.mch + 1) + '. Dá para trocar em Saída do som.'));
  }, function (row) {
    var rm = hx('button', 'b dr-danger', 'Tirar a linha'); rm.type = 'button'; rm.addEventListener('click', function () { drAskLine('da melodia', 'A melodia sai da grade e para de tocar. As notas ficam guardadas e voltam se você puser a linha de novo.', function () { drMlSet(false); }, drMlInstBox); }); row.appendChild(rm);
    var d = drOkBtn(); d.addEventListener('click', drBoxClose); row.appendChild(d);
  });
}
/* escala da música: o tom provável dos acordes da grade; sem acordes, Dó maior */
function mlScale() {
  var D = S.dr, ks = Object.keys(D.chords || {}).map(Number).sort(function (a, b) { return a - b; }), chs = [];
  ks.forEach(function (x) { var a = D.chords[x].split(':'); if (QUALITY_BY_ID[a[1]]) chs.push({ pc: +a[0], q: a[1] }); });
  var key = (chs.length && drKeyNow()) || { T: 0, mode: 'maj' }, mj = key.mode === 'maj';
  return { t: key.T, pcs: (mj ? [0, 2, 4, 5, 7, 9, 11] : [0, 2, 3, 5, 7, 8, 10]).map(function (x) { return (x + key.T) % 12; }), nm: ptName(drKeyNm(key)) + (mj ? ' maior' : ' menor') };
}
/* notas que servem num passo: as do acorde e as da escala, menos a que o acorde altera (Lá com sétima em Dó maior troca o Dó pelo Dó sustenido) */
function mlFit(k) {
  var sc = mlScale(), v = dChordAt(k), ct = mlTones(k), no = {};
  if (!ct) return { ch: [sc.t, sc.pcs[2], sc.pcs[4]], all: sc.pcs };
  var r = +v.split(':')[0];
  ct.forEach(function (p) { if (sc.pcs.indexOf(p) >= 0) return; var iv = (p - r + 12) % 12; if (iv === 4 || iv === 8 || iv === 11) no[(p + 11) % 12] = 1; if (iv === 1 || iv === 3 || iv === 6 || iv === 10) no[(p + 1) % 12] = 1; });
  return { ch: ct, all: sc.pcs.filter(function (p) { return !no[p] || ct.indexOf(p) >= 0; }).concat(ct.filter(function (p) { return sc.pcs.indexOf(p) < 0; })) };
}
/* escolhe a nota mais próxima do alvo, com um pouco de sorte; no tempo forte só nota do acorde */
function mlPick(k, alvo, forte, prev, lo, solto) {
  var f = mlFit(k), set = forte ? f.ch : f.all, c = [], m, a = Math.max(24, lo + 4), z = Math.min(108, lo + 24);
  for (m = a; m <= z; m++) if (set.indexOf(m % 12) >= 0) {
    var d = Math.abs(m - alvo), w = Math.exp(-d / (solto || 2)); if (prev !== null && m === prev) w *= 0.25; if (prev !== null && Math.abs(m - prev) > 9) w *= 0.05;
    c.push([m, w]);
  }
  var tot = c.reduce(function (s, x) { return s + x[1]; }, 0), r = Math.random() * tot, i;
  for (i = 0; i < c.length; i++) { r -= c[i][1]; if (r <= 0) return c[i][0]; }
  return c.length ? c[c.length - 1][0] : lo + 12;
}
function mlGen(id, b, n, lo) {
  var J = ML_JEITO[id], sp = DM[S.dr.m].sp, on = [], r = {}, prev = null, j, dir = Math.random() < 0.5 ? 1 : -1, met = id === 'riff' && n % 2 === 0 ? n / 2 : n;
  function nivel(j) { if (mlStrong(j)) return 0; var q = j % sp; return sp === 2 || (sp === 4 && q === 2) || (sp === 3 && q === 2) ? 1 : 2; }
  for (j = 0; j < met; j++) if (Math.random() < (j === 0 ? 0.9 : J.p[nivel(j)])) on.push(j);
  if (!on.length) on.push(0);
  if (on.length < 2) { j = sp * Math.floor(met / sp / 2); if (on[0] !== j) on.push(j); else on.push(0); }
  if (id === 'riff' && on.length < 3) [0, sp, sp + Math.floor(sp / 2)].forEach(function (x) { if (x < met && on.indexOf(x) < 0) on.push(x); });
  on.sort(function (x, y) { return x - y; });
  if (met < n) on = on.concat(on.map(function (x) { return x + met; }));
  /* continua de onde o compasso anterior parou */
  if (b > 0) { var a = mlBarGet(b - 1), ks = Object.keys(a).map(Number); if (ks.length) prev = a[Math.max.apply(null, ks)].m; }
  if (prev !== null && (prev < lo + 4 || prev > lo + 24)) prev = null;
  on.forEach(function (j, i) {
    var k = b * n + j, prox = i + 1 < on.length ? on[i + 1] : n, longa = prox - j >= sp, forte = mlStrong(j) || longa || i === on.length - 1, base = prev === null ? lo + 14 : prev, m;
    /* o riff repete a primeira metade, ajustando ao acorde; a última nota muda */
    if (met < n && j >= met && i < on.length - 1 && r[j - met]) { var w = r[j - met].m, f = mlFit(k); m = (forte ? f.ch : f.all).indexOf(w % 12) >= 0 ? w : mlPick(k, w, forte, null, lo, 0.8); }
    else {
      if (base > lo + 20) dir = -1; else if (base < lo + 8) dir = 1; else if (Math.random() < 0.3) dir = -dir;
      m = mlPick(k, base + dir * (forte ? 2.5 : 1.7), forte, prev, lo, J.s);
    }
    r[j] = { m: m, l: J.l && !(longa && i === on.length - 1) ? J.l : J.l ? Math.min(sp, n - j) : (id === 'cantada' && longa && Math.random() < 0.3 ? Math.max(1, prox - j - Math.ceil(sp / 2)) : 0) }; prev = m;
  });
  /* nota ligada que atravessa a troca de acorde só continua se também for do acorde novo */
  on.forEach(function (j, i) {
    if (r[j].l) return; var z = i + 1 < on.length ? on[i + 1] : n, x, v0 = dChordAt(b * n + j), v;
    for (x = j + 1; x < z; x++) { v = dChordAt(b * n + x); if (v !== v0) { if (v && mlTones(b * n + x).indexOf(r[j].m % 12) < 0) { r[j].l = x - j; break; } v0 = v; } }
  });
  /* tempos mais fortes, contratempos mais leves, com pequena variação */
  on.forEach(function (j) { r[j].v = rlAcento(j) + Math.round(Math.random() * 10 - 5); });
  return r;
}
var ML_OPS = {
  up: function (o) { Object.keys(o).forEach(function (j) { o[j].m = Math.min(108, o[j].m + 12); }); return o; },
  down: function (o) { Object.keys(o).forEach(function (j) { o[j].m = Math.max(24, o[j].m - 12); }); return o; },
  dbl: function (o, b, n) { var r = {}, h = Math.ceil(n / 2); Object.keys(o).forEach(function (j) { var e = o[j], nj = Math.floor(+j / 2), x = { m: e.m, l: e.l ? Math.max(1, Math.ceil(e.l / 2)) : 0 }; if (e.v) x.v = e.v; r[nj] = x; if (nj + h < n) r[nj + h] = Object.assign({}, x); }); return r; },
  half: function (o, b, n) { var r = {}; Object.keys(o).forEach(function (j) { var e = o[j]; if (+j * 2 < n) { r[+j * 2] = { m: e.m, l: e.l ? Math.min(n, e.l * 2) : 0 }; if (e.v) r[+j * 2].v = e.v; } }); return r; },
  vary: function (o, b, n) {
    Object.keys(o).forEach(function (j) {
      if (Math.random() > 0.45) return;
      var e = o[j], pcs = mlTones(b * n + +j), c = [], m;
      for (m = e.m - 7; m <= e.m + 7; m++) if (m !== e.m && (pcs ? pcs.indexOf(m % 12) >= 0 : Math.abs(m - e.m) <= 2)) c.push(m);
      if (c.length) e.m = c[Math.floor(Math.random() * c.length)];
    });
    return o;
  },
  clr: function () { return {}; },
  acento: function (o) { Object.keys(o).forEach(function (j) { o[j].v = rlAcento(+j); }); return o; },
  igual: function (o) { Object.keys(o).forEach(function (j) { delete o[j].v; }); return o; },
  calma: function (o, b, n, lo) { return mlGen('calma', b, n, lo); }, cantada: function (o, b, n, lo) { return mlGen('cantada', b, n, lo); },
  agitada: function (o, b, n, lo) { return mlGen('agitada', b, n, lo); }, riff: function (o, b, n, lo) { return mlGen('riff', b, n, lo); },
  /* completa só os vazios: nenhuma nota escrita muda de altura ou de lugar */
  fill: function (o, b, n, lo) {
    var js = Object.keys(o).map(Number).sort(function (x, y) { return x - y; }); if (!js.length) return mlGen('cantada', b, n, lo);
    var sp = DM[S.dr.m].sp, st = sp >= 4 ? 2 : 1, free = [], j;
    for (j = 0; j < n; j += st) {
      var a = -1, z = n; js.forEach(function (x) { if (x <= j) a = x; else if (x < z) z = x; });
      var fim = a < 0 ? 0 : a + (o[a].l || st); if (j !== a && j >= fim && z - j >= st) free.push(j);
    }
    var put = free.filter(function () { return Math.random() < 0.6; }); if (!put.length && free.length) put = [free[Math.floor(Math.random() * free.length)]];
    put.forEach(function (j) {
      var a = -1, z = -1; Object.keys(o).map(Number).forEach(function (x) { if (x < j && x > a) a = x; if (x > j && (z < 0 || x < z)) z = x; });
      var alvo = a >= 0 && z >= 0 ? o[a].m + (o[z].m - o[a].m) * (j - a) / (z - a) : o[a >= 0 ? a : z].m;
      o[j] = { m: mlPick(b * n + j, alvo, mlStrong(j), a >= 0 ? o[a].m : null, lo), l: st };
    });
    return o;
  },
  /* mesmo ritmo, notas em outra ordem; entre várias ordens fica a que põe mais notas do acorde nos tempos */
  shuf: function (o, b, n) {
    var js = Object.keys(o).map(Number).sort(function (x, y) { return x - y; }), ms = js.map(function (j) { return o[j].m; }), best = null, t, i;
    if (ms.every(function (m) { return m === ms[0]; })) return o;
    for (t = 0; t < 24; t++) {
      var p = ms.slice(); for (i = p.length - 1; i > 0; i--) { var q = Math.floor(Math.random() * (i + 1)), x = p[i]; p[i] = p[q]; p[q] = x; }
      if (p.join() === ms.join()) continue;
      var pt = Math.random(); js.forEach(function (j, i) { var c = mlTones(b * n + j); if (c && mlStrong(j) && c.indexOf(p[i] % 12) >= 0) pt += 1; });
      if (!best || pt > best.pt) best = { p: p, pt: pt };
    }
    if (best) js.forEach(function (j, i) { o[j].m = best.p[i]; });
    return o;
  },
  root: function (o, b, n, lo) { var r = {}, j, last = null; for (j = 0; j < n; j++) { var k = b * n + j, v = dChordAt(k); if (v && (dPadStart(k) || j === 0) && v !== last) { r[j] = { m: mlNear(+v.split(':')[0], lo), l: 0 }; last = v; } } return r; },
  arpd: function (o, b, n, lo) { return ML_OPS.arp(o, b, n, lo, 'd'); },
  arpu: function (o, b, n, lo) { return ML_OPS.arp(o, b, n, lo, 'u'); },
  arp: function (o, b, n, lo, dir) {
    var r = {}, M = DM[S.dr.m], iv = M.sp >= 4 ? 2 : 1, j, i = 0, cs = -2; /* a tônica fica na oitava de baixo da vista: com a de cima, a tela subia atrás das notas e cada clique gerava uma oitava acima */
    for (j = 0; j < n; j += iv) {
      var k = b * n + j, st = dChordStart(k), v = st >= 0 ? S.dr.chords[st] : null; if (!v) continue;
      if (st !== cs) { cs = st; i = 0; }
      var q = v.split(':'), root = mlNear(+q[0], lo) - 12, qi = QUALITY_BY_ID[q[1]].iv, ivs = (qi.indexOf(0) >= 0 ? qi.slice() : [0].concat(qi)).sort(function (x, y) { return x - y; });
      var tn = ivs.concat([12]), ix = dArpIx(i, tn.length, dir || 'a'); r[j] = { m: root + tn[ix], l: iv }; i++;
    }
    return r;
  }
};
/* apagar pede dois toques: o primeiro arma o botão (vermelho, "Limpar?"), o segundo apaga. Desarma sozinho em 3 s ou com um toque fora */
function rlConfirma(fn) {
  return function () {
    var b = this, fora;
    if (b.classList.contains('arm')) { desarma(); fn(); return; }
    b.classList.add('arm'); b.dataset.tip0 = b.getAttribute('aria-label') || ''; b.setAttribute('aria-label', 'Toque de novo para limpar'); b.appendChild(hx('span', 'arm-t', 'Limpar?'));
    b._arm = setTimeout(desarma, 3000);
    fora = function (e) { if (!b.contains(e.target)) desarma(); }; b._fora = fora; document.addEventListener('pointerdown', fora, true);
    function desarma() { clearTimeout(b._arm); document.removeEventListener('pointerdown', b._fora, true); b.classList.remove('arm'); var s = b.querySelector('.arm-t'); if (s) s.remove(); if (b.dataset.tip0) b.setAttribute('aria-label', b.dataset.tip0); }
  };
}
function rlBtn(cls, ic, txt, tip, fn) { var b = hx('button', 'rl-b' + (cls ? ' ' + cls : ''), ''); b.type = 'button'; b.innerHTML = ic; if (txt) b.appendChild(hx('span', '', txt)); if (tip) { b.title = tip; if (!txt) b.setAttribute('aria-label', tip); } b.addEventListener('click', fn); return b; }
function rlSeg(cls, lbl, its, cur, fn) {
  var g = hx('div', 'rl-g2 rl-sg ' + cls); g.setAttribute('role', 'group'); g.setAttribute('aria-label', lbl);
  its.forEach(function (x) { var c = rlBtn('', rlIc(x[2]), x[1], x[3], function () { g.querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === c)); }); fn(x[0]); }); c.setAttribute('aria-pressed', String(cur === x[0])); g.appendChild(c); });
  return g;
}
function rlMenu(nm, ic, cls, items, pick) {
  var d = document.createElement('details'), sm = document.createElement('summary'), p = hx('div', 'rl-mp'); d.className = 'rl-m ' + cls;
  if (ic) { sm.innerHTML = rlIc(ic); sm.appendChild(hx('span', '', nm)); } else { sm.title = nm; sm.setAttribute('aria-label', nm); } d.appendChild(sm);
  items.forEach(function (x) {
    if (typeof x === 'string') { p.appendChild(hx('h4', '', x)); return; }
    var c = hx('button', '', ''), t = hx('span', '', x[1]); c.type = 'button'; c.innerHTML = rlIc(x[2]); if (x[3]) t.appendChild(hx('small', '', x[3])); if (ML_JEITO[x[0]] || BS_JEITO[x[0]]) c.dataset.st = x[0]; c.appendChild(t);
    c.addEventListener('click', function () { d.open = false; pick(x[0]); }); p.appendChild(c);
  });
  /* abre para o lado que tem espaço: quando a barra quebra, o botão vai para a esquerda e o menu saía da janela */
  d.addEventListener('toggle', function () { if (!d.open) return; p.classList.remove('esq'); var cx = d.closest('.dr-box'), lim = cx ? cx.getBoundingClientRect().left + 8 : 8; if (p.getBoundingClientRect().left < lim) p.classList.add('esq'); });
  d.appendChild(p); return d;
}

/* quantos compassos cabem na tela do editor: começa no bloco que contém b, sem sair da parte */
/* faixa de força embaixo da grade: uma barra por nota, na coluna dela. Arrastar na horizontal desenha a curva inteira.
   o: n casas, r linha da grade, h linhas ocupadas, its() -> [{ j, l, v }], por(j, v) grava, fim(j) salva e toca, nome(j) */
function rlForca(grid, o) {
  var cab = hx('div', 'rl-fl', ''), fz = hx('div', 'rl-fz', ''), val = hx('output', '', ''), els = {}, its = [], dg = null, foco = -1;
  cab.appendChild(hx('span', '', 'Força')); cab.appendChild(val);
  [cab, fz].forEach(function (e, i) { e.style.gridRow = o.r + ' / span ' + o.h; e.style.gridColumn = i ? '2 / span ' + o.n : '1'; grid.appendChild(e); });
  fz.style.setProperty('--n', o.n); fz.title = 'Arraste para cima ou para baixo; de lado, desenha a curva. Dois cliques voltam ao normal';
  function de(j) { return its.filter(function (x) { return x.j === j; })[0] || null; }
  function mostra(x) { val.textContent = x ? x.v + '%' : ''; }
  function poe(x, v) { x.v = v; o.por(x.j, v); pinta(x); }
  function pinta(x) {
    var e = els[x.j]; e.style.setProperty('--v', x.v); e.style.gridColumn = (x.j + 1) + ' / span ' + x.l; e.dataset.l = x.l; e.tabIndex = x.j === foco ? 0 : -1;
    e.setAttribute('aria-valuenow', x.v); e.setAttribute('aria-valuetext', x.v + '%'); e.setAttribute('aria-label', 'Força, ' + o.nome(x.j));
  }
  function lugar(e) {
    var r = fz.getBoundingClientRect(), v = Math.round((r.bottom - e.clientY) / (r.height - 8) * 100);
    v = Math.max(10, Math.min(100, v)); if (Math.abs(v - 75) < 3) v = 75;
    return { j: Math.max(0, Math.min(o.n - 1, Math.floor((e.clientX - r.left) / (r.width / o.n)))), v: v };
  }
  /* sem nota nesta casa, vale a que está soando nela */
  function perto(j) { var a = null; its.forEach(function (x) { if (x.j <= j && x.j + x.l > j) a = x; }); return a; }
  fz.addEventListener('pointerdown', function (e) {
    if (e.button || dg) return; var p = lugar(e), x = perto(p.j); e.preventDefault(); if (!x) return;
    dg = { id: e.pointerId, j: p.j, v: p.v, ult: x, snap: its.map(function (y) { return [y.j, y.v]; }) }; fz.classList.add('dg');
    try { fz.setPointerCapture(e.pointerId); } catch (z) { /* ok */ } poe(x, p.v); mostra(x);
  });
  fz.addEventListener('pointermove', function (e) {
    var p = lugar(e); if (!dg) { if (e.pointerType === 'mouse') mostra(perto(p.j)); return; } if (e.pointerId !== dg.id) return;
    if (p.j === dg.j) poe(dg.ult, p.v);
    else {
      var a = Math.min(p.j, dg.j), z = Math.max(p.j, dg.j), j0 = dg.j, v0 = dg.v;
      its.forEach(function (x) { if (x.j < a || x.j > z || x.j === j0) return; poe(x, Math.round(v0 + (p.v - v0) * (x.j - j0) / (p.j - j0))); if (x.j === p.j || Math.abs(x.j - p.j) < Math.abs(dg.ult.j - p.j)) dg.ult = x; });
    }
    dg.j = p.j; dg.v = p.v; mostra(dg.ult);
  });
  function solta(e, cancel) { if (!dg || e.pointerId !== dg.id) return; var d = dg; dg = null; fz.classList.remove('dg'); if (cancel) d.snap.forEach(function (s) { var x = de(s[0]); if (x) poe(x, s[1]); }); else o.fim(d.ult.j); if (e.pointerType !== 'mouse') mostra(null); }
  fz.addEventListener('pointerup', function (e) { solta(e, false); }); fz.addEventListener('pointercancel', function (e) { solta(e, true); });
  fz.addEventListener('pointerleave', function () { if (!dg) mostra(null); });
  fz.addEventListener('dblclick', function (e) { var x = perto(lugar(e).j); if (x) { poe(x, 75); mostra(x); o.fim(x.j); } });
  fz.addEventListener('keydown', function (e) {
    var b = e.target.closest('.rl-fb'), x = b && de(+b.dataset.j), i = its.indexOf(x), v; if (!x) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); var y = its[i + (e.key === 'ArrowLeft' ? -1 : 1)]; if (y) { foco = y.j; its.forEach(pinta); els[y.j].focus(); mostra(y); } return; }
    v = { ArrowUp: x.v + 5, ArrowDown: x.v - 5, PageUp: x.v + 20, PageDown: x.v - 20, Home: 10, End: 100 }[e.key]; if (v === undefined) return;
    e.preventDefault(); poe(x, Math.max(10, Math.min(100, v))); mostra(x); o.fim(x.j);
  });
  return function () {
    its = o.its().sort(function (a, b) { return a.j - b.j; }); if (!de(foco)) foco = its.length ? its[0].j : -1;
    Object.keys(els).forEach(function (j) { if (!de(+j)) { els[j].remove(); delete els[j]; } });
    its.forEach(function (x) {
      if (!els[x.j]) { var e = els[x.j] = hx('span', 'rl-fb', ''); e.dataset.j = x.j; e.setAttribute('role', 'slider'); e.setAttribute('aria-valuemin', '10'); e.setAttribute('aria-valuemax', '100'); e.appendChild(hx('i', '', '')); fz.appendChild(e); }
      pinta(x);
    });
  };
}
/* linha de reprodução dos editores: a cada casa ela acerta com o relógio e desliza até a próxima; no celular a grade acompanha, menos logo depois de um toque nela */
function rlLinha(grid, wr) {
  var el = hx('span', 'rl-ph', ''), raf = 0, x0 = 0, w = 0, t0 = 0, ms = 1, toque = 0, calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.setAttribute('aria-hidden', 'true'); el.hidden = true;
  ['pointerdown', 'wheel', 'touchmove'].forEach(function (ev) { wr.addEventListener(ev, function () { toque = performance.now(); }, { passive: true, capture: true }); });
  function anda() {
    if (!el.isConnected) { raf = 0; return; }
    el.style.transform = 'translateX(' + (x0 + (calmo ? 0 : w * Math.min(1, (performance.now() - t0) / ms))) + 'px)'; raf = calmo ? 0 : requestAnimationFrame(anda);
  }
  return function (j) {
    cancelAnimationFrame(raf); raf = 0; var c = j < 0 ? null : grid.querySelector('.rl-h[data-j="' + j + '"]'); if (!c) { el.hidden = true; return; }
    if (grid.lastChild !== el) grid.appendChild(el);
    var kw = grid.querySelector('.rl-h0').offsetWidth; x0 = c.offsetLeft - 1; w = c.offsetWidth + 2; t0 = performance.now(); ms = Math.max(20, dStp() * 1000); el.hidden = false;
    if (t0 - toque > 2500 && (x0 + w > wr.scrollLeft + wr.clientWidth || x0 < wr.scrollLeft + kw - 1)) wr.scrollLeft = Math.max(0, x0 - kw - 2);
    anda();
  };
}
/* transporte: a barra vira [ajustes que quebram linha][gravar, ouvir] */
function rlTp(bar, its) { var tp = hx('div', 'rl-tp'); its.forEach(function (x) { tp.appendChild(x); }); bar.classList.add('rl-tb'); bar.appendChild(tp); bar.appendChild(hx('span', 'rl-br', '')); }
function rlVbSeg(fn) {
  var vs = rlVbs(); if (vs.length < 2) return null; if (vs.indexOf(dRoll.vb) < 0) dRoll.vb = vs[vs.length - 1];
  var g = hx('div', 'rl-g2 rl-sg rl-vb'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Compassos na tela');
  vs.forEach(function (v) { var c = hx('button', 'rl-b', ''); c.type = 'button'; c.appendChild(hx('span', '', String(v))); c.title = v > 1 ? v + ' compassos na tela' : '1 compasso na tela'; c.setAttribute('aria-label', c.title); c.setAttribute('aria-pressed', String(v === dRoll.vb)); c.addEventListener('click', function () { dRoll.vb = v; rlSave(); g.querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === c)); }); fn(); }); g.appendChild(c); });
  return g;
}
/* cabeçalho com o nome de cada compasso, só quando há mais de um na tela */
function rlCab(grid, bx, a, q, bn, put) { bx.dataset.v = q; grid.classList.toggle('mb', q > 1); if (q < 2) return; for (var i = 0; i < q; i++) put(hx('span', 'rl-cb' + (i ? ' b1' : ''), 'Compasso ' + drBarNo(a + i)), '2', (i * bn + 2) + ' / span ' + bn); }
/* a chegada vem de baixo ou de cima; para o Mi grave, só de cima (abaixo dele não há corda) */
function bsChega(k) { return +drBsNext(k).v.split(':')[0] === 4 || Math.random() < 0.35 ? 'V' : 'A'; }
function bsGen(id, b, n) {
  var D = S.dr, sp = DM[D.m].sp, on = bsRitmo(id, b, n), r = {}, prev = null, j, vez = 0;
  /* a troca de acorde sempre ganha a tônica */
  for (j = 0; j < n; j++) if (D.chords[b * n + j] !== undefined && D.cx[b * n + j] !== '-' && on.indexOf(j) < 0) on.push(j);
  on.sort(function (x, y) { return x - y; });
  on.forEach(function (j, i) {
    var k = b * n + j, ini = D.chords[k] !== undefined || (j === 0 && id !== 'caminha'), nx = drBsNext(k), prox = i + 1 < on.length ? on[i + 1] - j : n - j, e = { n: 'R', v: '', x: '', a: '' }, m;
    if (ini) vez = 0; else vez++;
    if (!ini && nx.d && nx.d <= sp && prox >= nx.d && Math.random() < BS_JEITO[id]) e.n = bsChega(k);
    else if (!ini) {
      if (id === 'caminha') e.n = bsAcaso([['R', 0.8], ['3', 3], ['5', 3], ['7', 1.2], ['8', 2]].map(function (x) { m = drBassNotes(k, x[0])[0]; return [x[0], m === prev ? 0.02 : x[1] * (prev === null ? 1 : Math.exp(-Math.abs(m - prev) / 6))]; }));
      else if (id === 'bossa') e.n = vez % 3 === 0 ? 'R' : '5';
      else if (id === 'funk') e.n = bsAcaso([['R', 5], ['8', 2.5], ['7', 1.2], ['5', 1.2]]);
      else if (id === 'bumbo') e.n = bsAcaso([['R', 4], ['5', 1.5], ['8', 1]]);
      else e.n = bsAcaso([['R', 9], ['5', 0.8], ['8', 0.5]]);
    }
    if (id === 'funk') { if (j === 0) e.v = 'f'; else if (Math.random() < 0.5) e.x = 'c'; else if (!mlStrong(j) && Math.random() < 0.3) e.v = 'l'; }
    r[j] = e; prev = drBassNotes(k, e.n)[0];
  });
  return r;
}
var BS_OPS = {
  clr: function () { return {}; },
  acento: function (o) { Object.keys(o).forEach(function (j) { if (o[j].n) o[j].v = rlAcento(+j); }); return o; },
  igual: function (o) { Object.keys(o).forEach(function (j) { o[j].v = ''; }); return o; },
  /* última nota antes de cada troca de acorde vira chegada; se não houver nota no tempo da troca, entra uma */
  chega: function (o, b, n) {
    var sp = DM[S.dr.m].sp, h = sp >= 3 ? 2 : 1, j;
    for (j = 0; j < n; j++) {
      var nx = drBsNext(b * n + j); if (nx.d !== 1) continue;
      var i = j, st = S.dr.chords; while (i > j - sp && i >= 0 && !(o[i] && (o[i].n || o[i].x))) i--;
      if (i > j - sp && i >= 0 && o[i] && !dFig(o[i].x) && st[b * n + i] === undefined) o[i] = { n: bsChega(b * n + i), v: o[i].v, x: o[i].x === '-' ? '' : o[i].x, a: '' };
      else if (j - h + 1 >= 0 && !o[j - h + 1] && st[b * n + j - h + 1] === undefined) o[j - h + 1] = { n: bsChega(b * n + j), v: '', x: '', a: '' };
    }
    return o;
  },
  vary: function (o, b, n) {
    var js = bsKeys(o).filter(function (j) { return S.dr.chords[b * n + j] === undefined && j > 0 && !drBsX(o[j].n); }), put = js.filter(function () { return Math.random() < 0.5; });
    if (!put.length && js.length) put = [js[Math.floor(Math.random() * js.length)]];
    put.forEach(function (j) { var c = ['R', '3', '5', '7', '8'].filter(function (x) { return x !== o[j].n; }); o[j].n = c[Math.floor(Math.random() * c.length)]; o[j].a = ''; }); return o;
  },
  root: function (o) { bsKeys(o).forEach(function (j) { o[j].n = 'R'; o[j].a = ''; }); return o; },
  curta: function (o) { var js = bsKeys(o), all = js.every(function (j) { return o[j].x === 'c'; }); js.forEach(function (j) { o[j].x = all ? '' : 'c'; o[j].a = ''; }); return o; }
};
/* ---------- faixa de loop ----------
   A mesma no mapa da Bateria, nos editores e nas Cadências. cels: um trilho por compasso { el, k: unidade em que começa, n: unidades, mk: pontos de encaixe }.
   Arrastar no vazio marca, puxar as pontas estica, arrastar o meio move, tocar liga e desliga. c.get() devolve { on, lo, hi } ou null */
var lpArr = false;
function lpFaixa(cels, c) {
  var mks = [], dr = null; cels.forEach(function (x) { x.mk.forEach(function (m) { if (mks.indexOf(x.k + m) < 0) mks.push(x.k + m); }); }); mks.sort(function (a, b) { return a - b; });
  var A = mks[0], Z = mks[mks.length - 1];
  function chao(u) { return mks.filter(function (m) { return m <= u; }).pop() || A; }
  function teto(u) { var t = mks.filter(function (m) { return m > u; })[0]; return t === undefined ? Z : t; }
  function perto(u) { return mks.reduce(function (a, m) { return Math.abs(m - u) < Math.abs(a - u) ? m : a; }, A); }
  function pinta() {
    var r = c.get(), foco = true;
    cels.forEach(function (x) {
      var s = x.el.firstChild, a = r ? Math.max(r.lo, x.k) : 0, z = r ? Math.min(r.hi, x.k + x.n) : 0; s.hidden = !(a < z); if (s.hidden) return;
      s.className = 'lpr' + (r.on ? ' on' : '') + (a === r.lo ? ' ini' : '') + (z === r.hi ? ' fim' : ' seg'); s.style.left = (a - x.k) / x.n * 100 + '%'; s.style.width = (z - a) / x.n * 100 + '%';
      s.tabIndex = foco ? 0 : -1; s.setAttribute('aria-pressed', String(r.on)); s.setAttribute('aria-label', 'Loop ' + c.nome(r.lo, r.hi) + '. Enter liga e desliga, setas movem, Shift e setas mudam o fim'); foco = false;
    });
  }
  function onde(e) {
    var m = null, md = 1e9, mr; cels.forEach(function (x) { var q = x.el.getBoundingClientRect(), d = Math.max(q.left - e.clientX, 0, e.clientX - q.right) + 4 * Math.max(q.top - e.clientY, 0, e.clientY - q.bottom); if (d < md) { md = d; m = x; mr = q; } });
    return { x: m, u: m.k + Math.max(0, Math.min(1, (e.clientX - mr.left) / mr.width)) * m.n, px: mr.width / m.n };
  }
  cels.forEach(function (x) {
    var el = x.el, s = hx('i', 'lpr', ''); el.textContent = ''; el.appendChild(s); el.dataset.noswipe = ''; s.setAttribute('role', 'button'); if (!el.title) el.title = 'Loop: arraste para marcar, puxe as pontas para esticar, clique para ligar e desligar';
    el.addEventListener('pointerdown', function (e) {
      e.stopPropagation(); if (e.button || dr) return; e.preventDefault();
      var p = onde(e), r = c.get(), t = e.pointerType === 'mouse' ? 9 : 16, m = 'n', w, dentro = false;
      if (r) { w = Math.min(t, (r.hi - r.lo) * p.px / 3); if (Math.abs(p.u - r.lo) * p.px <= (p.u < r.lo ? t / 2 : w)) m = 'a'; else if (Math.abs(p.u - r.hi) * p.px <= (p.u > r.hi ? t / 2 : w)) m = 'z'; else if (p.u > r.lo && p.u < r.hi) { dentro = true; if (r.lo >= A && r.hi <= Z && r.hi - r.lo < Z - A) m = 'm'; } } /* trecho que enche a tela não tem para onde ir: arrastar marca outro */
      dr = { id: e.pointerId, m: m, u: p.u, r: r, x: e.clientX, y: e.clientY, mv: false, cel: x, liga: r && (m !== 'n' || dentro) }; lpArr = true; try { el.setPointerCapture(e.pointerId); } catch (z) { /* ok */ }
    });
    el.addEventListener('pointermove', function (e) {
      if (!dr) { var h = c.get(), o = onde(e); el.style.cursor = h && (Math.abs(o.u - h.lo) * o.px < 8 || Math.abs(o.u - h.hi) * o.px < 8) ? 'ew-resize' : h && o.u > h.lo && o.u < h.hi ? 'grab' : 'crosshair'; return; }
      if (e.pointerId !== dr.id) return; if (!dr.mv && Math.abs(e.clientX - dr.x) < 4 && Math.abs(e.clientY - dr.y) < 8) return; dr.mv = true;
      var u = onde(e).u, r = dr.r, lo, hi, L;
      if (dr.m === 'n') { lo = chao(Math.min(u, dr.u)); hi = teto(Math.max(u, dr.u) - 1e-6); }
      else if (dr.m === 'a') { hi = r.hi; lo = Math.min(perto(u), chao(hi - 1e-6)); }
      else if (dr.m === 'z') { lo = r.lo; hi = Math.max(perto(u), teto(lo)); }
      else { L = r.hi - r.lo; lo = perto(r.lo + u - dr.u); if (lo + L > Z) lo = perto(Z - L); hi = lo + L; }
      if (lo < hi) { c.set(lo, hi, true); pinta(); }
    });
    function fim(e, cancel) {
      if (!dr || e.pointerId !== dr.id) return; var d = dr; dr = null; lpArr = false;
      if (cancel) { if (d.r) c.set(d.r.lo, d.r.hi, d.r.on); else c.set(d.cel.k, d.cel.k + d.cel.n, false); }
      else if (!d.mv) { if (!d.liga) c.set(d.cel.k, d.cel.k + d.cel.n, true); else c.set(d.r.lo, d.r.hi, !d.r.on); }
      pinta(); c.fim();
    }
    el.addEventListener('pointerup', function (e) { fim(e, false); }); el.addEventListener('pointercancel', function (e) { fim(e, true); });
    el.addEventListener('click', function (e) { e.stopPropagation(); }); el.addEventListener('contextmenu', function (e) { e.preventDefault(); e.stopPropagation(); });
    s.addEventListener('keydown', function (e) {
      var r = c.get(), d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, a, z, on = r && r.on; if (!r) return;
      if (e.key === 'Enter' || e.key === ' ') on = !on; else if (!d) return; e.preventDefault(); e.stopPropagation(); a = r.lo; z = r.hi;
      if (d && e.shiftKey) { z = d > 0 ? teto(z) : chao(z - 1e-6); if (z <= a) return; } else if (d) { L = z - a; a = d > 0 ? teto(a) : chao(a - 1e-6); z = a + L; if (a < A || z > Z) return; }
      var L; c.set(a, z, on); pinta(); c.fim(); var f = document.querySelector(c.raiz + ' .lpr[tabindex="0"]:not([hidden])'); if (f) f.focus();
    });
  });
  pinta(); return pinta;
}
function lpEl() { return hx('div', 'lpf', ''); }
/* liga e desliga. Sem trecho marcado entre lo e hi, marca o padrão (a, z) */
function drLpTgl(lo, hi, a, z) {
  var R = rpObj(); if (R.on && rpLo(R) < hi && rpHi(R) > lo) R.on = false; else if (R.tem && rpLo(R) < hi && rpHi(R) > lo) R.on = true; else drLpSet(a, z, true);
  if (R.mx <= S.m.bpm) R.mx = Math.min(240, S.m.bpm + 20); drStUI(); drPager();
}
function rlLoop(grid, bx, a, q, bn, put) {
  var cs = [], i, el, p;
  for (i = 0; i < q; i++) { el = lpEl(); el.classList.add('rl-lp'); put(el, '1', (i * bn + 2) + ' / span ' + bn); cs.push({ el: el, k: (a + i) * bn, n: bn, mk: lpMk() }); }
  function bt() { var b = bx.querySelector('.lpb'), r = drLpGet(); if (b) b.setAttribute('aria-pressed', String(!!(r && r.on && r.lo < (a + q) * bn && r.hi > a * bn))); }
  p = lpFaixa(cs, { raiz: '.dr-box.roll', get: drLpGet, set: drLpSet, nome: drLpNome, fim: function () { bt(); drStUI(); drPager(); } });
  bt(); return function () { p(); bt(); };
}
/* o acorde do primeiro compasso, para dar o tom; sem acorde, a tônica */
function recTom(k0) {
  var k, n = DM[S.dr.m].n, v = dChordAt(k0), t = AC.c.currentTime + 0.05;
  for (k = k0; !v && k < (Math.floor(k0 / n) + 1) * n; k++) v = dChordAt(k);
  if (v) drChordPlay(v, t, VZ_TOM - 0.1); else mlPlay(60 + mlScale().t, t, VZ_TOM - 0.1);
}
/* o = { fone: true libera a banda }. Resolve com { casas, notas, map, atraso }, ou null se pararam no meio; rejeita com texto pronto para a tela.
   notas (hora original) e map servem para refazer a conta com outro ajuste de tempo */
/* enquanto canta: barrinhas no botão mostram que o microfone está ouvindo; sem som por 1,5 s, a dica avisa */
function recNivel(V) {
  var quieto = 0, seguido = 0, ouviu = false, avisado = false, cheio = 0, raf = 0, fase = 0, quieta = matchMedia('(prefers-reduced-motion: reduce)').matches, fonte = V.mic ? 'Microfone: ' + V.mic + '. ' : '';
  /* a onda: o vermelho enche o botão até o volume atual, e a borda da frente ondula como a captura de um gravador */
  function onda() {
    var cv = REC.ed && REC.ed.btn && REC.ed.btn.querySelector('canvas.vz-f'); if (!cv) return;
    var r = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight, g = cv.getContext('2d'), x0 = w * cheio, amp = Math.min(10, 3 + cheio * 9), y, cor = getComputedStyle(cv).color;
    if (cv.width !== Math.round(w * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); fase += quieta ? 0 : 0.22;
    if (x0 > 0.5) {
      g.beginPath(); g.moveTo(0, 0);
      for (y = 0; y <= h; y += 2) g.lineTo(Math.max(0, x0 - amp + Math.sin(y / 5 + fase) * amp * 0.6 + Math.sin(y / 2.6 - fase * 1.7) * amp * 0.4), y);
      g.lineTo(0, h); g.closePath(); g.globalAlpha = 0.28; g.fillStyle = cor; g.fill();
      g.beginPath(); for (y = 0; y <= h; y += 2) { var xx = Math.max(0, x0 - amp + Math.sin(y / 5 + fase) * amp * 0.6 + Math.sin(y / 2.6 - fase * 1.7) * amp * 0.4); if (y) g.lineTo(xx, y); else g.moveTo(xx, y); }
      g.globalAlpha = 0.85; g.lineWidth = 1.5; g.strokeStyle = cor; g.stroke();
    }
    raf = requestAnimationFrame(onda);
  }
  (function v() {
    var b = REC.ed && REC.ed.btn, n = Voz.nivel(), on = n > 0.008, m, alvo;
    if (REC.vz !== V || !V.toca) { m = b && b.querySelector('.vz-f'); if (m) { m.remove(); cancelAnimationFrame(raf); } if (b) b.classList.remove('vz'); if (avisado && REC.ed) REC.ed.diz(VZ_DICA); return; }
    if (!V.n) { setTimeout(v, 50); return; } /* na contagem ainda não é para cantar */
    /* o botão se enche da esquerda para a direita com o volume (escala em dB: −54 a −12 dBFS) */
    if (b) {
      m = b.querySelector('.vz-f'); if (!m) { m = document.createElement('canvas'); m.className = 'vz-f'; m.setAttribute('aria-hidden', 'true'); b.insertBefore(m, b.lastChild); b.classList.add('vz'); /* nunca como primeiro filho: recUI troca o primeiro elemento pelo ícone da fase */ if (REC.ed) REC.ed.diz(fonte + VZ_DICA); raf = requestAnimationFrame(onda); }
      alvo = Math.max(0, Math.min(1, (20 * Math.log10(Voz.pico() + 1e-9) + 54) / 42));
      cheio = alvo > cheio ? alvo : cheio * 0.82 + alvo * 0.18; /* sobe na hora, desce devagar */
      m.dataset.n = cheio.toFixed(3);
    }
    seguido = on ? seguido + 1 : 0; if (seguido === 6) ouviu = true; /* quem já cantou e terminou antes não leva aviso */
    quieto++;
    if (!ouviu && quieto >= 30 && !avisado && REC.ed) { avisado = true; REC.ed.diz('Não estou ouvindo você. Aumente o volume do canto ou aproxime o microfone.'); }
    else if (ouviu && avisado && REC.ed) { avisado = false; REC.ed.diz(fonte + VZ_DICA); }
    setTimeout(v, 50);
  })();
}
/* o canto ao vivo: uma linha na grade, na altura que está chegando ao microfone, andando com o cursor.
   Só referência: as notas de verdade saem no fim, da gravação inteira. A oitava segue a regra da prévia (mediana perto do centro à vista) */
function recTraco(V) {
  var E = REC.ed, grid = E && E.box && E.box.querySelector('.rl-g'); if (!grid) return;
  var cv = document.createElement('canvas'), g = cv.getContext('2d'), pts = [], ult = [], quadro = 0, at = 0, sr = AC.c.sampleRate, L = null, cor;
  cv.className = 'vz-tr'; cv.setAttribute('aria-hidden', 'true'); grid.appendChild(cv);
  try { at = Voz.atraso(AC.c, V.mic).s || 0; } catch (e) { /* sem medida, sem desconto */ }
  function linhas() { return [].map.call(grid.querySelectorAll('.rl-n[data-m]:not(.meia)'), function (k) { return { m: +k.dataset.m, y: k.offsetTop + k.offsetHeight / 2 }; }).sort(function (a, b) { return a.m - b.m; }); }
  function yDe(m) {
    var i, a, b; if (m <= L[0].m) return L[0].y; if (m >= L[L.length - 1].m) return L[L.length - 1].y;
    for (i = 1; i < L.length; i++) if (m <= L[i].m) { a = L[i - 1]; b = L[i]; return a.y + (b.y - a.y) * (m - a.m) / (b.m - a.m); }
  }
  /* x do cursor, menos o atraso da entrada: o que chega agora foi cantado um pouco antes */
  function xAgora() {
    var ph = grid.querySelector('.rl-ph'), h = grid.querySelector('.rl-h[data-j]'), tr = ph && !ph.hidden && /translateX\(([-\d.]+)px\)/.exec(ph.style.transform);
    return tr ? +tr[1] - at / dStp() * (h ? h.offsetWidth + 2 : 30) : null;
  }
  function oitava() {
    var ms = pts.filter(function (p) { return p.m !== null; }).map(function (p) { return p.m; }).sort(function (a, b) { return a - b; }), wr = grid.parentNode, c, d, k;
    if (!ms.length) return 0;
    c = wr.scrollTop + wr.clientHeight / 2; d = 1e9; L.forEach(function (r) { if (Math.abs(r.y - c) < d) { d = Math.abs(r.y - c); k = r.m; } });
    return 12 * Math.round((k - ms[ms.length >> 1]) / 12);
  }
  function desenha() {
    var r = window.devicePixelRatio || 1, W = grid.scrollWidth, H = grid.scrollHeight, o = oitava(), i, p, q, seg = false, ult2 = null, y;
    if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round';
    [[9, 0.16], [2.5, 0.95]].forEach(function (s) {
      g.beginPath(); seg = false;
      for (i = 0; i < pts.length; i++) {
        p = pts[i]; q = pts[i - 1];
        if (p.m === null || (q && (q.m === null || p.x < q.x - 4 || Math.abs(p.m - q.m) > 1.5))) seg = false;
        if (p.m === null) continue;
        y = yDe(p.m + o); if (seg) g.lineTo(p.x, y); else { g.moveTo(p.x, y); seg = true; }
      }
      g.globalAlpha = s[1]; g.lineWidth = s[0]; g.strokeStyle = cor; g.stroke();
    });
    p = pts[pts.length - 1];
    if (p && p.m !== null) {
      y = yDe(p.m + o); g.globalAlpha = 0.22; g.fillStyle = cor; g.beginPath(); g.arc(p.x, y, 11, 0, 7); g.fill();
      g.globalAlpha = 1; g.beginPath(); g.arc(p.x, y, 5, 0, 7); g.fill();
      ult2 = Math.round(p.m + o); cv.dataset.n = mlName(ult2);
    } else cv.dataset.n = '';
    cv.dataset.p = pts.filter(function (x) { return x.m !== null; }).length;
  }
  (function anda() {
    if (REC.vz !== V || !V.toca || !cv.isConnected) { cv.remove(); return; }
    requestAnimationFrame(anda);
    if (!V.n || (quadro++ & 1)) return; /* 30 leituras por segundo bastam */
    if (!L) { L = linhas(); cor = getComputedStyle(cv).color; } if (L.length < 2) return;
    var x = xAgora(), s = Voz.recente(), m = null, rr, vs;
    if (x === null) return;
    if (s && Voz.nivel() > 0.008) { rr = LIG.Tun.yin(s, sr); if (rr && rr.hz > 0 && rr.q > 0.75) m = 69 + 12 * Math.log2(rr.hz / 440); }
    ult.push(m); if (ult.length > 3) ult.shift();
    vs = ult.filter(function (v) { return v !== null; }).sort(function (a, b) { return a - b; });
    pts.push({ x: x, m: vs.length >= 2 ? vs[vs.length >> 1] : null });
    desenha();
  })();
}
function recVoz(o) {
  var E = REC.ed; if (!E || !E.voz) return Promise.resolve(null);
  recVzPara(); if (Dru.isOn()) Dru.stop(); LIG.hearStop(); if (LIG.Met.isOn()) LIG.Met.stop(); if (LIG.Rit.isOn()) LIG.Rit.stop();
  if (REC.pv) { REC.pv = null; E.refaz(); }
  ctxOk(); sampWarm(S.dr.ci); sampWarm(S.dr.mi);
  return new Promise(function (ok, erro) {
    var V = REC.vz = { ok: ok, fone: !!(o && o.fone), toca: false, n: 0, fim: 0 }; recUI(); E.diz(VZ_DICA + ' Espere a contagem de um compasso.');
    function falha(e) { if (REC.vz !== V) return; REC.vz = null; REC.map = []; Voz.fecha(); recVzUI(); erro(e); }
    /* espera a hora h no relógio do áudio; se pararam antes, não segue */
    function ate(h, fn) { (function v() { if (REC.vz !== V) return; if (AC.c.currentTime < h) { setTimeout(v, 20); return; } try { fn(); } catch (e) { falha(e); } })(); }
    function cantou() {
      V.toca = false; Dru.stop(); recUI();
      var at = Voz.atraso(AC.c, V.mic), q = REC.map; REC.map = [];
      ate(V.fim + at.s + VZ_CAUDA, function () {
        var g = Voz.fecha(); if (!g) { recVzPara(); return; }
        Voz.analisa(g, LIG.Tun.yin).then(function (ns) { if (REC.vz !== V) return; REC.vz = null; recVzUI(); ok({ casas: recCasas(ns, q, at.s), notas: ns, map: q, atraso: at }); }).catch(falha);
      });
    }
    Voz.abre(AC.c, recPref().micId).then(function (m) {
      if (REC.vz !== V) return; if (!m) { recVzPara(); return; }
      V.mic = m.label; recTom(E.ini());
      ate(AC.c.currentTime + VZ_TOM, function () {
        pararTudo(); Voz.grava(); REC.map = []; V.toca = true; E.play('voz'); recUI(); recNivel(V); recTraco(V);
        (function v() { if (REC.vz !== V) return; if (V.fim) ate(V.fim, cantou); else setTimeout(v, 20); })();
      });
    }).catch(falha);
  });
}
/* grava a voz e mostra a prévia no editor */
function recCanta(o) {
  var E = REC.ed;
  return recVoz(o).then(function (r) { if (r && REC.ed === E) E.previa(r); return r; });
}
/* aba do navegador escondida: o relógio engasga e o microfone não pode ficar aberto */
document.addEventListener('visibilitychange', function () { if (document.hidden) recVzPara(); });
window.GravaVoz = { passada: recVoz, casas: recCasas, canta: recCanta };
try { Object.assign(TV.st, JSON.parse(localStorage.getItem('fretta_teclado')) || {}); } catch (e) { /* ok */ }
function tvNota(on, m, ts) {
  var E = REC.ed, at = recAt(ts), k = E && E.box.querySelector('.rl-n[data-m="' + m + '"]'); if (!E) return;
  if (on && !REC.vz) try { ctxOk(); E.toca(m, TV.st.f, REC.on && REC.map.length ? REC.map[recCasa(at)].k : -1); rlAcende(k, 0); } catch (x) { /* ok */ }
  if (!on) rlAcende(k, 160);
  if (REC.on) REC.fila.push({ on: on, m: m, v: TV.st.f, at: at });
}
/* quem = o dedo, o mouse ou a letra. A mesma nota por dois caminhos só apaga quando os dois soltam */
function tvAperta(quem, m, ts) { if (TV.ap[quem] === m) return; tvSolta(quem, ts); TV.ap[quem] = m; tvPinta(); tvNota(true, m, ts); }
function tvSolta(quem, ts) {
  var m = TV.ap[quem]; if (m === undefined) return; delete TV.ap[quem]; tvPinta();
  if (!Object.keys(TV.ap).some(function (q) { return TV.ap[q] === m; })) tvNota(false, m, ts);
}
function tvSoltaTudo() { Object.keys(TV.ap).forEach(function (q) { tvSolta(q); }); }
function tvOit(d) { var l = tvLn(), v = TV.st[l] + 12 * d; if (v < 24 || v > 84) return; tvSoltaTudo(); TV.st[l] = v; tvSave(); tvDesenha(); }
function tvForca(d) { TV.st.f = Math.max(10, Math.min(100, TV.st.f + 5 * d)); tvSave(); tvDesenha(); }
function tvDesenha() {
  var w = TV.w, lo = TV.st[tvLn()], brancas = 0, m, i, k, pt, letra; if (!w) return;
  w.oit.v.textContent = mlName(lo) + '\u2013' + mlName(lo + 16); w.oit.a.disabled = lo <= 24; w.oit.z.disabled = lo >= 84;
  w.fo.v.textContent = TV.st.f; w.fo.a.disabled = TV.st.f <= 10; w.fo.z.disabled = TV.st.f >= 100;
  w.ks.textContent = '';
  for (i = 0; i <= 16; i++) {
    m = lo + i; pt = [1, 3, 6, 8, 10].indexOf(i % 12) >= 0; k = hx('button', 'tv-k' + (pt ? ' preta' : ''), ''); k.type = 'button'; k.tabIndex = i ? -1 : 0; k.dataset.m = m;
    letra = 'AWSEDFTGYHUJKOLP\u00c7'.charAt(i); k.setAttribute('aria-label', mlName(m) + ', letra ' + letra);
    k.style.setProperty('--i', brancas); if (!pt) { k.appendChild(hx('span', '', mlName(m))); brancas++; } k.appendChild(hx('kbd', '', letra)); w.ks.appendChild(k);
  }
  tvPinta();
}
function tvLugar(x, y) {
  var el = TV.w.el; if (tvCel()) { el.style.left = el.style.top = ''; return; }
  x = Math.round(Math.max(8, Math.min(document.documentElement.clientWidth - el.offsetWidth - 8, x))); y = Math.round(Math.max(8, Math.min(window.innerHeight - 52, y)));
  el.style.left = x + 'px'; el.style.top = y + 'px'; return { x: x, y: y };
}
function tvPos() {
  var r = REC.ed.box.getBoundingClientRect(), el = TV.w.el;
  if (TV.st.x === null) tvLugar(r.left + 110, Math.min(r.bottom, window.innerHeight) - el.offsetHeight - 20); else tvLugar(TV.st.x, Math.min(TV.st.y, window.innerHeight - el.offsetHeight - 8)); /* abre sempre inteiro na tela */
}
function tvFecha() {
  var w = TV.w; if (!w) return; tvSoltaTudo(); TV.w = null; TV.vz = false; w.el.remove(); w.ed.box.classList.remove('com-tv'); w.bt.setAttribute('aria-pressed', 'false');
  window.removeEventListener('keydown', tvLetra, true); window.removeEventListener('keyup', tvLetra, true); window.removeEventListener('blur', tvSoltaTudo); window.removeEventListener('resize', tvPos); recUI();
}
/* antes dos atalhos do app: com o teclado aberto, a letra é nota */
function tvLetra(e) {
  var sobe = e.type === 'keyup', t = e.target;
  if (sobe && TV.ap[e.code] !== undefined) { e.stopPropagation(); tvSolta(e.code, e.timeStamp); return; }
  if (sobe || e.ctrlKey || e.metaKey || e.altKey || (t.closest && t.closest('input:not([type=range]), textarea, select, [contenteditable="true"]'))) return;
  if (t.closest && t.closest('.tv')) {
    if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); var bt = TV.w.bt; tvFecha(); bt.focus(); return; }
  }
  var ac = { KeyZ: [tvOit, -1], KeyX: [tvOit, 1], KeyC: [tvForca, -1], KeyV: [tvForca, 1] }[e.code], n = TV_K[e.code];
  if (!ac && n === undefined) return;
  e.preventDefault(); e.stopPropagation(); if (ac) ac[0](ac[1]); else if (!e.repeat) tvAperta(e.code, TV.st[tvLn()] + n, e.timeStamp);
}
function tvAbre(bt) {
  if (TV.w || !REC.ed) return;
  var el = hx('section', 'tv'), hd = hx('header', 'tv-h'), ks = hx('div', 'tv-ks'), pe = hx('p', 'tv-p'), w = { el: el, ks: ks, ed: REC.ed, bt: bt }, d = null;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Teclado');
  function ib(cls, ic, tip, fn) { var b = hx('button', cls, ''); b.type = 'button'; b.innerHTML = ic; b.title = tip; b.setAttribute('aria-label', tip); b.addEventListener('click', fn); return b; }
  function passo(cls, nome, rot, ics, tips, fn) {
    var g = hx('div', 'tv-g ' + cls), v = hx('output', '', ''), a = ib('', rlIc(ics[0]), tips[0], function () { fn(-1); }), z = ib('', rlIc(ics[1]), tips[1], function () { fn(1); });
    g.setAttribute('role', 'group'); g.setAttribute('aria-label', nome); g.appendChild(a); if (rot) g.appendChild(hx('span', '', rot)); g.appendChild(v); g.appendChild(z); return { el: g, v: v, a: a, z: z };
  }
  hd.innerHTML = '<svg class="tv-al" viewBox="0 0 12 18" aria-hidden="true" fill="currentColor"><circle cx="3" cy="3" r="1.400"/><circle cx="9" cy="3" r="1.400"/><circle cx="3" cy="9" r="1.400"/><circle cx="9" cy="9" r="1.400"/><circle cx="3" cy="15" r="1.400"/><circle cx="9" cy="15" r="1.400"/></svg>';
  hd.appendChild(hx('h3', '', 'Teclado'));
  w.oit = passo('tv-oit', 'Oitava', '', ['prev', 'next'], ['Oitava abaixo (Z)', 'Oitava acima (X)'], tvOit); hd.appendChild(w.oit.el);
  w.fo = passo('tv-for', 'Força', 'Força', ['menos', 'mais'], ['Mais fraco (C)', 'Mais forte (V)'], tvForca); hd.appendChild(w.fo.el);
  var mn = ib('tv-b tv-min', rlIc('menos'), 'Minimizar', function () { var f = el.classList.toggle('mini'); tvSoltaTudo(); mn.innerHTML = rlIc(f ? 'up' : 'menos'); mn.title = f ? 'Mostrar as teclas' : 'Minimizar'; mn.setAttribute('aria-label', mn.title); }); hd.appendChild(mn);
  hd.appendChild(ib('tv-b tv-x', rlIc('nao'), 'Fechar o teclado', tvFecha));
  pe.innerHTML = '<span><kbd>Z</kbd><kbd>X</kbd>Oitava</span><span><kbd>C</kbd><kbd>V</kbd>Força</span><span>Arraste pela barra para mover</span>';
  el.appendChild(hd); el.appendChild(ks); el.appendChild(pe);
  /* clicar aqui não tira o foco do editor: o espaço continua tocando */
  el.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' || e.target.closest('.tv-ks')) e.preventDefault(); }); el.addEventListener('mousedown', function (e) { e.preventDefault(); });
  function tecla(e) { var x = document.elementFromPoint(e.clientX, e.clientY); return x && x.closest('.tv-k'); }
  ks.addEventListener('pointerdown', function (e) { var k = e.target.closest('.tv-k'); if (!k || e.button) return; try { ks.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } tvAperta('p' + e.pointerId, +k.dataset.m, e.timeStamp); });
  ks.addEventListener('pointermove', function (e) { if (TV.ap['p' + e.pointerId] === undefined) return; var k = tecla(e); if (k) tvAperta('p' + e.pointerId, +k.dataset.m, e.timeStamp); });
  ['pointerup', 'pointercancel'].forEach(function (t) { ks.addEventListener(t, function (e) { tvSolta('p' + e.pointerId, e.timeStamp); }); });
  ks.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  /* Enter e leitor de tela: o clique chega sem ponteiro */
  ks.addEventListener('click', function (e) { var k = e.target.closest('.tv-k'); if (!k || e.detail) return; tvAperta('c', +k.dataset.m); setTimeout(function () { tvSolta('c'); }, 250); });
  ks.addEventListener('keydown', function (e) { var a = { ArrowLeft: -1, ArrowRight: 1 }[e.key], k = e.target.closest('.tv-k'), o = a && k && ks.querySelector('[data-m="' + (+k.dataset.m + a) + '"]'); if (!o) return; e.preventDefault(); k.tabIndex = -1; o.tabIndex = 0; o.focus(); });
  hd.addEventListener('pointerdown', function (e) { if (e.button || tvCel() || e.target.closest('button')) return; var q = el.getBoundingClientRect(); d = { x: e.clientX - q.left, y: e.clientY - q.top }; hd.setPointerCapture(e.pointerId); el.classList.add('mvg'); });
  hd.addEventListener('pointermove', function (e) { if (d) Object.assign(TV.st, tvLugar(e.clientX - d.x, e.clientY - d.y)); });
  ['pointerup', 'pointercancel'].forEach(function (t) { hd.addEventListener(t, function () { if (!d) return; d = null; el.classList.remove('mvg'); tvSave(); }); });
  TV.w = w; TV.vz = false; REC.ed.box.classList.add('com-tv'); document.body.appendChild(el); tvDesenha(); tvPos(); bt.setAttribute('aria-pressed', 'true'); recUI();
  window.addEventListener('keydown', tvLetra, true); window.addEventListener('keyup', tvLetra, true); window.addEventListener('blur', tvSoltaTudo); window.addEventListener('resize', tvPos);
}
function tvBtn() {
  var b = rlBtn('tg rl-tv', rlIc('tecla'), 'Teclado', 'Teclado na tela: toque com o mouse, o dedo ou as letras do computador', function () { if (TV.w) tvFecha(); else tvAbre(b); }); b.setAttribute('aria-pressed', 'false');
  return b;
}
try { var knv = JSON.parse(localStorage.getItem('fretta_knobs') || 'null'); if (knv && typeof knv === 'object') Object.keys(knv).forEach(function (k) { if (+k >= 0 && +k < 128 && knv[k] >= 0 && knv[k] < 8) KN.m[+k] = knv[k] | 0; }); } catch (e) { /* ok */ }
function knTem() { var t = false; if (MIDI.acc) MIDI.acc.inputs.forEach(function (x) { if (x.state !== 'disconnected') t = true; }); return t; }
function knUI() { if (KN.box) { KN.box.classList.toggle('kn-on', knTem()); (KN.r || []).forEach(function (x, i) { x.b.classList.toggle('ap', KN.ap === i); }); } }
function knCC(cc, v) {
  var p, k, x;
  if (MM.on && MM.alvo) mmPrende(cc);
  if (KN.ap >= 0 && MM.m[cc]) { delete MM.m[cc]; mmSave(); } /* a troca feita na janela vale mais */
  if (MM.m[cc]) { mmAplica(MM.m[cc], v); return; }
  if (MM.on || !KN.r) return;
  if (KN.ap >= 0) { for (k in KN.m) if (KN.m[k] === KN.ap) delete KN.m[k]; KN.m[cc] = KN.ap; KN.ap = -1; try { localStorage.setItem('fretta_knobs', JSON.stringify(KN.m)); } catch (e) { /* ok */ } knUI(); }
  p = knPos(cc); x = KN.r[p]; if (!x) return; if (x.antes) x.antes();
  x.i.value = String(+x.i.min + Math.round(v / 127 * (x.i.max - x.i.min))); x.i.dispatchEvent(new Event('input', { bubbles: true }));
  x.l.classList.add('gira'); clearTimeout(x.tm); x.tm = setTimeout(function () { x.l.classList.remove('gira'); }, 500);
}
/* its: [{ i: controle, l: linha, antes }] */
function knLiga(bx, its) {
  KN.box = bx; KN.ap = -1; KN.r = its.slice(0, 8);
  KN.r.forEach(function (x, i) {
    var b = x.b = hx('button', 'kn-b', String(i + 1)); b.type = 'button'; b.title = 'Knob ' + (i + 1) + '. Clique e gire outro knob para trocar'; b.setAttribute('aria-label', 'Trocar o knob ' + (i + 1));
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); KN.ap = KN.ap === i ? -1 : i; knUI(); }); x.l.firstChild.insertBefore(b, x.l.firstChild.firstChild);
  });
  if (navigator.requestMIDIAccess && !MIDI.acc) {
    /* no celular a linha só aparece se o MIDI já foi liberado antes */
    var w = hx('button', 'kn-w', 'Usar os knobs do teclado MIDI'); w.type = 'button'; if (matchMedia('(pointer: fine)').matches) bx.appendChild(w);
    w.addEventListener('click', function () { midiEnsure(function (ok) { w.textContent = !ok ? 'O navegador bloqueou o MIDI. Libere no cadeado do endereço.' : knTem() ? 'Knobs ligados.' : 'Nenhum teclado MIDI encontrado. Ligue por USB.'; knUI(); }); });
    try { navigator.permissions.query({ name: 'midi' }).then(function (q) { if (q.state === 'granted') { w.remove(); midiEnsure(knUI); } }, function () { /* ok */ }); } catch (e) { /* ok */ }
  }
  if (navigator.requestMIDIAccess && matchMedia('(pointer: fine)').matches) { var mp = hx('button', 'kn-w kn-map', 'Mapear knobs (Ctrl+M)'); mp.type = 'button'; mp.addEventListener('click', mmLiga); bx.appendChild(mp); }
  knUI();
}
try { var pdv = JSON.parse(localStorage.getItem('fretta_pads') || 'null'); if (pdv) Object.keys(pdv).forEach(function (k) { if (/^\d{1,2}:\d{1,3}$/.test(k) && typeof pdv[k] === 'string') PD.m[k] = pdv[k]; }); } catch (e) { /* ok */ }
try { var mmv = JSON.parse(localStorage.getItem('fretta_midimap') || 'null'); if (mmv) Object.keys(mmv).forEach(function (c) { var x = mmv[c]; if (+c >= 0 && +c < 128 && x && MM_OK.test(x.k)) MM.m[+c] = { k: String(x.k), n: String(x.n || x.k) }; }); } catch (e) { /* ok */ }
function mmSave() { try { localStorage.setItem('fretta_midimap', JSON.stringify(MM.m)); } catch (e) { /* ok */ } mmPonto(); }
/* bolinha laranja no botão quando há algum knob atribuído */
function mmPonto() { var b = $('btn-map'), n = Object.keys(MM.m).length + Object.keys(PD.m).length; if (!b) return; b.classList.toggle('tem', !!n); b.setAttribute('aria-label', 'Mapear knobs MIDI' + (n ? ' (' + n + (n > 1 ? ' atribuídos)' : ' atribuído)') : '')); }
function mmEl(k) { return k.slice(0, 3) === 'el:' ? $(k.slice(3)) : document.querySelector('input[data-map="' + k + '"]'); }
function mmAplica(x, v) {
  var i = mmEl(x.k), p = x.k.split(':'), P, D, ok, R, n, tk, id, syn, x0, MX = { a: 2000, r: 4000, gl: 1000 };
  if (i) {
    i.value = String(mmVal(v, +i.min || 0, i.max === '' ? 100 : +i.max)); i.dispatchEvent(new Event('input', { bubbles: true }));
    if (p[0] === 'el') { clearTimeout(x.ch); x.ch = setTimeout(function () { i.dispatchEvent(new Event('change', { bubbles: true })); }, 400); }
    if (p[0] === 'vol') mmGrava();
  } else if (p[0] === 'vol') { S.dr.vol[p[1]] = mmVal(v, 0, 100) / 100; mmGrava(); }
  else if (p[0] === 'pc') {
    R = { af: [-12, 12], du: [0, 100], br: [0, 100], la: [-100, 100], dl: [0, 100], db: [1, 7], df: [0, 100] }[p[2]]; if (!R) return;
    P = Object.assign({}, pxGet(p[1])); D = S.dr.dd || (S.dr.dd = ddOk()); n = mmVal(v, R[0], R[1]);
    if (p[2] === 'db' || p[2] === 'df') D[p[2]] = n; else P[p[2]] = n;
    ok = pxOk(P); S.dr.px = S.dr.px || {}; if (ok) S.dr.px[p[1]] = ok; else delete S.dr.px[p[1]];
    if (DLB.dr) dlPoe(DLB.dr, D, AC.c.currentTime); mmGrava();
  } else if (p[0] === 'snd') {
    tk = p[1]; id = S.dr[SN[tk][1]]; syn = id === 'syn' || id === 'synb';
    if (id === 'guitar' || (!syn && ['c', 'a', 'r', 'dl', 'df', 'dt', 'ch', 'ph', 'tr', 'sl'].indexOf(p[2]) < 0)) return;
    P = Object.assign({}, SY_DL, syn ? SY_X : null, syGet(tk, id)); x0 = mmVal(v, 0, 100);
    if (p[2] === 'ld' && !P.lt) P.lt = 'f';
    if (p[2] === 'lr' && P.lb) P.lb = 1 + Math.round(x0 / 20); else if (p[2] === 'dt' && P.db) P.db = 1 + Math.round(x0 * 6 / 100); else P[p[2]] = MX[p[2]] ? Math.round(MX[p[2]] * x0 * x0 / 10000) : x0;
    if (syn && !(p[2] in SY_DL)) P.p = ''; delete P.n; (S.dr.sy || (S.dr.sy = {}))[tk + ':' + id] = P; syVivo(tk, P); mmGrava();
  } else return;
  if (!i) mmAviso(x.n, v);
}
function mmGrava() { clearTimeout(MM.sv); MM.sv = setTimeout(drSave, 400); }
/* janela fechada: um aviso curto diz o que o knob está mexendo */
function mmAviso(n, v) {
  var h = MM.hud; if (!h) { h = MM.hud = hx('div', 'mm-hud'); h.setAttribute('role', 'status'); h.appendChild(hx('span', '')); h.appendChild(hx('i', '')); document.body.appendChild(h); }
  h.firstChild.textContent = n; h.lastChild.style.setProperty('--v', Math.round(v / 127 * 100) + '%'); h.classList.add('on'); clearTimeout(MM.ht); MM.ht = setTimeout(function () { h.classList.remove('on'); }, 1100);
}
function mmPrende(cc) {
  var k = MM.alvo.k, c = mmCC(k); if (c >= 0) delete MM.m[c];
  MM.m[cc] = { k: k, n: MM.alvo.n }; MM.alvo = null; mmSave(); mmBarra(); mmPinta();
}
function mmBarra() {
  var b = MM.bar; if (!b) return; b.textContent = '';
  var tx = hx('div', 'mm-tx'); tx.setAttribute('role', 'status');
  var ePad = MM.alvo && MM.alvo.k.indexOf('pad:') === 0;
  tx.appendChild(hx('strong', '', MM.alvo ? (ePad ? 'Agora bata no pad' : 'Agora gire o knob') : 'Modo Mapear'));
  tx.appendChild(hx('span', '', MM.alvo ? MM.alvo.n : PD.aviso ? 'Este pad está no canal das teclas: a tecla com a mesma nota também toca a peça. Mude os pads para o canal 10 no MPK mini Editor.' : knTem() ? 'Clique num controle aceso e gire um knob, ou no nome de uma peça e bata num pad.' : 'Ligue o teclado MIDI por USB para atribuir.'));
  b.appendChild(tx);
  var ch = hx('div', 'mm-chs');
  Object.keys(MM.m).forEach(function (c) {
    var x = hx('button', 'mm-ch'); x.type = 'button'; x.appendChild(hx('b', '', 'CC ' + c)); x.appendChild(hx('span', '', MM.m[c].n)); x.appendChild(hx('em', '', '\u00d7')); x.title = 'Soltar este knob'; x.setAttribute('aria-label', 'Soltar CC ' + c + ': ' + MM.m[c].n);
    x.addEventListener('click', function () { delete MM.m[c]; mmSave(); mmBarra(); mmPinta(); }); ch.appendChild(x);
  });
  Object.keys(PD.m).forEach(function (k) {
    var L = padL(PD.m[k]); if (!L) return; var x = hx('button', 'mm-ch pad'); x.type = 'button'; x.appendChild(hx('b', '', padNota(k))); x.appendChild(hx('span', '', L.n)); x.appendChild(hx('em', '', '\u00d7')); x.title = 'Soltar este pad'; x.setAttribute('aria-label', 'Soltar ' + padNota(k) + ': ' + L.n);
    x.addEventListener('click', function () { delete PD.m[k]; padSave(); mmBarra(); mmPinta(); }); ch.appendChild(x);
  });
  if (ch.firstChild) b.appendChild(ch);
  var ok = hx('button', 'mm-ok', 'Concluir'); ok.type = 'button'; ok.addEventListener('click', mmSai); b.appendChild(ok);
}
function mmPinta() {
  if (!MM.on) return; var vistos = new Set();
  [].forEach.call(document.querySelectorAll('input[type=range]'), function (i) {
    var k = mmKey(i), r, cx, cy, top, lb, bx, c; if (!k || i.id === 'bt-seek' || i.disabled) return;
    r = i.getBoundingClientRect(); if (r.width < 8 || r.height < 8) return; cx = r.left + r.width / 2; cy = r.top + r.height / 2; if (cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight) return;
    top = document.elementsFromPoint(cx, cy).filter(function (e) { return !MM.layer.contains(e) && !MM.bar.contains(e); })[0]; lb = top && top.closest('label'); if (!top || !(top === i || (lb && lb.contains(i)))) return;
    vistos.add(i); bx = MM.bx.get(i);
    if (!bx) {
      bx = hx('button', 'mm-box'); bx.type = 'button'; bx.appendChild(hx('b', '')); MM.layer.appendChild(bx); MM.bx.set(i, bx);
      bx.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); var q = mmKey(i); MM.alvo = MM.alvo && MM.alvo.k === q ? null : { k: q, n: mmNome(i, q) }; mmBarra(); mmPinta(); });
    }
    c = mmCC(k); bx.classList.toggle('tem', c >= 0); bx.classList.toggle('esp', !!(MM.alvo && MM.alvo.k === k));
    bx.firstChild.textContent = c >= 0 ? 'CC ' + c : ''; bx.setAttribute('aria-label', 'Mapear ' + mmNome(i, k) + (c >= 0 ? ', hoje no CC ' + c : ''));
    bx.style.left = (r.left - 5) + 'px'; bx.style.top = (r.top + r.height / 2 - Math.max(30, r.height + 8) / 2) + 'px'; bx.style.width = (r.width + 10) + 'px'; bx.style.height = Math.max(30, r.height + 8) + 'px';
  });
  /* nomes das peças da bateria: recebem um pad */
  [].forEach.call(document.querySelectorAll('.dr-lb[data-l]'), function (lb) {
    var id = lb.dataset.l, L = padL(id), k = 'pad:' + id, r = lb.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, top, bx, pk;
    if (!L || r.width < 8 || cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight) return;
    top = document.elementsFromPoint(cx, cy).filter(function (e) { return !MM.layer.contains(e) && !MM.bar.contains(e); })[0]; if (!top || !lb.contains(top) && top !== lb) return;
    vistos.add(lb); bx = MM.bx.get(lb);
    if (!bx) {
      bx = hx('button', 'mm-box mm-pad'); bx.type = 'button'; bx.appendChild(hx('b', '')); MM.layer.appendChild(bx); MM.bx.set(lb, bx);
      bx.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); MM.alvo = MM.alvo && MM.alvo.k === k ? null : { k: k, n: 'Bateria · ' + L.n }; mmBarra(); mmPinta(); });
    }
    pk = padDe(id); bx.classList.toggle('tem', !!pk); bx.classList.toggle('esp', !!(MM.alvo && MM.alvo.k === k));
    bx.firstChild.textContent = pk ? padNota(pk).replace(' · canal ', ' c') : ''; bx.setAttribute('aria-label', 'Atribuir um pad a ' + L.n + (pk ? ', hoje na ' + padNota(pk) : ''));
    bx.style.left = (r.left - 3) + 'px'; bx.style.top = (r.top - 3) + 'px'; bx.style.width = (r.width + 6) + 'px'; bx.style.height = (r.height + 6) + 'px';
  });
  MM.bx.forEach(function (bx, i) { if (!vistos.has(i)) { bx.remove(); MM.bx.delete(i); } });
}
function mmBtn() { var b = $('btn-map'); if (b) b.setAttribute('aria-pressed', String(MM.on)); }
function mmLiga() {
  if (MM.on) { mmSai(); return; }
  MM.on = true; MM.alvo = null; MM.bx = new Map(); MM.layer = hx('div', 'mm-layer'); MM.bar = hx('div', 'mm-bar'); document.body.appendChild(MM.layer); document.body.appendChild(MM.bar);
  mmBarra(); mmPinta(); MM.tm = setInterval(mmPinta, 150); mmBtn(); midiEnsure(function () { mmBarra(); });
}
function mmSai() {
  if (!MM.on) return; MM.on = false; MM.alvo = null; clearInterval(MM.tm); MM.layer.remove(); MM.bar.remove(); MM.layer = MM.bar = MM.bx = null; mmBtn();
}
(function () {
  if (!navigator.requestMIDIAccess) return;
  var b = $('btn-map'), fino = matchMedia('(pointer: fine)').matches;
  if (b) { b.addEventListener('click', mmLiga); b.hidden = !fino; mmPonto(); }
  var rb = $('d-rec'); if (rb) { rb.addEventListener('click', function () { midiEnsure(); padRec(!PD.rec); }); padUI(); }
  window.addEventListener('keydown', function (e) {
    if (MM.on && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); mmSai(); }
    else if (e.ctrlKey && !e.metaKey && !e.altKey && (e.key || '').toLowerCase() === 'm') { e.preventDefault(); mmLiga(); }
  }, true);
  /* MIDI já liberado: os knobs mapeados funcionam desde que a página abre */
  try { navigator.permissions.query({ name: 'midi' }).then(function (q) { if (q.state !== 'granted') return; if (b) b.hidden = false; if (rb && fino) rb.hidden = false; if (Object.keys(MM.m).length || Object.keys(PD.m).length) midiEnsure(); }, function () { /* ok */ }); } catch (e) { /* ok */ }
})();
/* ---------- pads de bateria (MPK e afins): cada pad toca uma peça; no modo Mapear, clique no nome da peça e bata no pad.
   Sem atribuição, o canal 10 segue o mapa General MIDI das Opções MIDI. Com Gravar ligado e a música tocando, a batida vai para a casa mais próxima ---------- */
function padSave() { try { localStorage.setItem('fretta_pads', JSON.stringify(PD.m)); } catch (e) { /* ok */ } mmPonto(); padUI(); }
function padGM(n) { for (var mk in MIDI.map) if (MIDI.map[mk] === n) { var L = padL(mk) || DRL.filter(function (x) { return DRMIDI[x.id] === mk; })[0]; if (L) return L.id; } return ''; }
function padIn(d, ev) {
  var st = d[0] & 0xf0, cn = d[0] & 15, key = cn + ':' + d[1], on, id;
  if (st !== 0x90 && st !== 0x80) return false;
  if (MIDI.out !== 'site' && MIDI.dev && ev.target && ev.target.name === MIDI.dev.name) return false;
  on = st === 0x90 && d[2] > 0;
  if (MM.on && MM.alvo && MM.alvo.k.indexOf('pad:') === 0) { if (on) padPrende(key, MM.alvo.k.slice(4)); return true; }
  /* editor de notas aberto: fora do canal 10 é tecla tocando nota, mesmo que um pad use o mesmo número */
  if (REC.ed && cn !== 9) return false;
  id = PD.m[key] || (cn === 9 ? padGM(d[1]) : '');
  if (!id || !padL(id)) return cn === 9;
  if (on) padBate(id, d[2], ev.timeStamp);
  return true;
}
function padPrende(key, id) {
  Object.keys(PD.m).forEach(function (k) { if (PD.m[k] === id) delete PD.m[k]; }); PD.m[key] = id; MM.alvo = null; PD.aviso = key.split(':')[0] !== '9'; padSave(); mmBarra(); mmPinta(); padBate(id, 100, 0);
}
function padBate(id, v, ts) {
  var L = padL(id), ch = v >= 104 ? 'X' : v < 48 ? 'o' : 'x', lb;
  try { ctxOk(); if (!Dru.isOn()) auDrums().gain.value = 0.9; drFetch(drKey(L, ch === 'o')); drHit(L, ch, AC.c.currentTime + 0.003, Math.max(0.5, Math.min(1.15, v / 100))); } catch (e) { return; }
  lb = document.querySelector('.dr-lb[data-l="' + id + '"]'); if (lb) { lb.classList.remove('bate'); void lb.offsetWidth; lb.classList.add('bate'); }
  if (PD.rec && Dru.isOn() && ts) padGrava(L, ch, ts);
}
function padGrava(L, ch, ts) {
  var at = recAt(ts), b = null, k, row, cur, nv, c;
  PD.tk.forEach(function (x) { if (!b || Math.abs(x.t - at) < Math.abs(b.t - at)) b = x; });
  if (!b || Math.abs(b.t - at) > b.d * 0.75) return;
  k = b.k; row = drRow(L.id); cur = row.charAt(k); nv = ch === 'X' || cur === 'X' ? 'X' : cur === 'x' ? 'x' : ch;
  S.dr.rows[L.id] = row.substr(0, k) + nv + row.substr(k + 1); PD.mudou = true;
  if (b.t0 > AC.c.currentTime) PD.pula[L.id + ':' + k] = b.t0; /* a casa ainda vai tocar: não repete a batida */
  c = DV.dCell[L.id] && DV.dCell[L.id][k]; if (c) { c.dataset.v = DVAL[nv]; c.classList.remove('pd-in'); void c.offsetWidth; c.classList.add('pd-in'); }
}
function padRec(on) {
  PD.rec = on; PD.tk = []; PD.pula = {}; clearInterval(PD.tm); padUI();
  if (on) { if (!Dru.isOn()) $('d-play').click(); PD.tm = setInterval(function () { if (!Dru.isOn()) padRec(false); }, 250); return; }
  if (PD.mudou) { PD.mudou = false; S.dr.pre = ''; drSync(); drSave(); LIG.drSrc(); }
}
function padUI() {
  var b = $('d-rec'); if (!b) return;
  if (Object.keys(PD.m).length || MIDI.acc) b.hidden = false;
  b.setAttribute('aria-pressed', String(PD.rec)); b.title = PD.rec ? 'Parar de gravar os pads' : 'Gravar os pads do teclado MIDI na grade'; b.setAttribute('aria-label', b.title);
}
function midiIn(ev) {
  var d = ev.data, E = REC.ed, st, on, at, v;
  if (d && d.length > 2 && (d[0] & 0xf0) === 0xb0 && !(MIDI.out !== 'site' && MIDI.dev && ev.target && ev.target.name === MIDI.dev.name)) { knCC(d[1], d[2]); return; }
  if (d && d.length > 2 && padIn(d, ev)) return;
  if (!E || !d || d.length < 3) return;
  st = d[0] & 0xf0; if ((st !== 0x90 && st !== 0x80) || (d[0] & 15) === 9) return; /* pads ficam de fora */
  if (MIDI.out !== 'site' && MIDI.dev && ev.target && ev.target.name === MIDI.dev.name) return; /* não regrava o que o Fretta manda */
  on = st === 0x90 && d[2] > 0; if (on && (d[1] < 24 || d[1] > 108)) return;
  at = recAt(ev.timeStamp); v = recV(d[2] || 1);
  if (on) try { ctxOk(); E.toca(d[1], v, REC.on && REC.map.length ? REC.map[recCasa(at)].k : -1); } catch (x) { /* ok */ }
  if (REC.on) REC.fila.push({ on: on, m: d[1], v: v, at: at });
}
function recGo() {
  if (REC.on) { Dru.stop(); return; }
  if (REC.vz) { recVzPara(); return; }
  if (recEntrada() === 'voz') { var Z = REC.ed; recCanta({ fone: !!recPref().fone }).catch(function (e) { if (REC.ed === Z) Z.diz(e.message); }); return; }
  function comeca(E) {
    if (Dru.isOn()) Dru.stop();
    REC.pv = null; REC.map = []; REC.fila = []; REC.seg = null; REC.mudou = false; REC.oc = null; REC.on = true; E.play(true); E.refaz(); recUI();
  }
  if (TV.w && REC.ed) { comeca(REC.ed); return; }
  midiEnsure(function (ok) {
    var E = REC.ed, tem = false; if (!E) return;
    if (ok) MIDI.acc.inputs.forEach(function (x) { if (x.state !== 'disconnected') tem = true; });
    if (!ok) { E.diz(navigator.requestMIDIAccess ? 'O navegador bloqueou o MIDI. Libere no cadeado da barra de endereço e toque em Gravar de novo.' : 'Este navegador não lê teclado MIDI. Use o botão Teclado ou abra o Fretta no Chrome ou no Edge.'); return; }
    if (!tem) { E.diz('Nenhum teclado MIDI encontrado. Ligue o seu por USB ou abra o Teclado, e toque em Gravar de novo.'); return; }
    comeca(E);
  });
}
/* registra o editor e devolve o botão. Celular sem Web MIDI (iPhone, iPad) não mostra o botão */
function recBtn(E) {
  var b = rlBtn('tg rec', REC_IC, 'Gravar', 'Gravar tocando no teclado MIDI', recGo); E.btn = b; REC.ed = E;
  E.diz = function (m) { E.sub.textContent = m; E.sub.classList.add('av'); E.sub.setAttribute('role', 'status'); };
  /* permissão já dada antes: o teclado soa assim que o editor abre */
  try { navigator.permissions.query({ name: 'midi' }).then(function (p) { if (p.state === 'granted') midiEnsure(); }, function () { /* ok */ }); } catch (e) { /* ok */ }
  if (!E.voz) { recUI(); return b; }
  var w = hx('div', 'rl-rc'); w.appendChild(b); w.appendChild(recMenu(E)); recUI(); return w;
}
/* ao lado do Gravar: por onde a nota entra e, para a voz, o fone e o atraso */
function recMenu(E) {
  var d = document.createElement('details'), sm = document.createElement('summary'), p = hx('div', 'rl-mp'), vz = hx('div', 'rc-vz'), sw = hx('button', 'swi sm', ''), l = hx('div', 'rc-sw'), tx, at;
  d.className = 'rl-m'; sm.title = 'Como gravar: teclado MIDI ou voz'; sm.setAttribute('aria-label', sm.title); d.appendChild(sm); p.setAttribute('role', 'group'); p.setAttribute('aria-label', 'Como gravar'); E.menu = p;
  p.appendChild(hx('h4', '', 'Gravar com'));
  [['midi', 'Teclado MIDI', 'tecla'], ['voz', 'Voz', 'mic']].forEach(function (x) {
    if (x[0] === 'midi' && !navigator.requestMIDIAccess) return;
    var c = hx('button', '', ''); c.type = 'button'; c.dataset.en = x[0]; c.setAttribute('role', 'radio'); c.innerHTML = rlIc(x[2]); c.appendChild(hx('span', '', x[1]));
    c.addEventListener('click', function () { recSai(); TV.vz = x[0] === 'voz'; recGuarda('entrada', x[0]); if (x[0] === 'voz') E.diz(VZ_DICA); else { d.open = false; E.refaz(); } }); p.appendChild(c);
  });
  /* de onde vem a voz: escolhido aqui, não na barra do navegador. A lista se refaz ao abrir o menu e ao ligar ou tirar um aparelho */
  var ml = hx('label', 'rc-mi', ''), sel = document.createElement('select'), mt = hx('span', '', 'Microfone');
  ml.innerHTML = rlIc('mic'); mt.appendChild(sel); ml.appendChild(mt); vz.appendChild(ml);
  function micLista() {
    Voz.lista().then(function (ls) {
      var P = recPref(), cur = P.micId || '';
      sel.textContent = ''; sel.appendChild(new Option('Padrão do aparelho', ''));
      ls.forEach(function (m) { sel.appendChild(new Option(m.nome, m.id)); });
      if (cur && !ls.some(function (m) { return m.id === cur; })) sel.appendChild(new Option((P.mic || 'Microfone escolhido') + ' (desconectado)', cur));
      sel.value = cur;
    });
  }
  sel.addEventListener('change', function () { var o = sel.selectedOptions[0]; recSai(); recGuarda('micId', sel.value); recGuarda('mic', sel.value ? o.textContent : ''); E.diz((sel.value ? 'Microfone: ' + o.textContent + '. ' : '') + 'Faça o Acertar atraso com ele antes de gravar.'); });
  d.addEventListener('toggle', function () { if (d.open) micLista(); });
  if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) navigator.mediaDevices.addEventListener('devicechange', function () { if (d.isConnected && d.open) micLista(); });
  sw.type = 'button'; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-label', 'Estou de fone'); sw.appendChild(hx('i', '')); sw.addEventListener('click', function () { recGuarda('fone', !recPref().fone); });
  tx = hx('span', '', 'Estou de fone'); tx.appendChild(hx('small', '', 'Ligado, a banda toca junto. Desligado, só o clique')); l.innerHTML = rlIc('solo'); l.appendChild(tx); l.appendChild(sw); vz.appendChild(l);
  at = hx('button', '', ''); at.type = 'button'; at.innerHTML = rlIc('atraso'); tx = hx('span', '', 'Acertar atraso'); tx.appendChild(hx('small', '', 'Se as notas caem fora do lugar, ou ao trocar de fone')); at.appendChild(tx);
  at.addEventListener('click', function () { d.open = false; recAcerta(E); }); vz.appendChild(at); p.appendChild(vz); d.appendChild(p); return d;
}
/* para o que estiver tocando, gravando ou medindo */
function recSai() { recVzPara(); if (Dru.isOn()) Dru.stop(); }
function recAcerta(E) {
  recSai(); LIG.hearStop(); if (LIG.Met.isOn()) LIG.Met.stop(); if (LIG.Rit.isOn()) LIG.Rit.stop();
  var eu = REC.med = {}, fim = function (tx) { if (REC.med !== eu) return; REC.med = null; if (REC.ed === E) E.diz(tx); };
  E.diz('Ouvindo 8 cliques. Encoste o fone no microfone, ou aumente o volume, e fique em silêncio.');
  Voz.mede(ctxOk(), recPref().micId).then(function (r) { fim(r ? 'Atraso acertado: ' + Math.round(r.s * 1000) + ' ms. Pode gravar.' : 'Medida interrompida.'); }, function (e) { fim(e.message); });
}
/* o baixo guarda graus, não alturas: a nota tocada vira o grau de mesmo nome; de fora do acorde, a chegada (se for ela) ou o grau mais perto */
function recGrau(k, m) {
  var g = 'R', bd = 99, nb = 0, r = drBassNotes(k, 'R')[0], oc;
  ['R', '5', '3', '7'].forEach(function (c) { var x = drBassNotes(k, c)[0], d = (((m - x) % 12) + 12) % 12; d = Math.min(d, 12 - d); if (d < bd) { bd = d; g = c; nb = x; } });
  if (bd) ['A', 'V'].forEach(function (c) { if (bd && (m - drBassNotes(k, c)[0]) % 12 === 0) { g = c; bd = 0; } });
  oc = REC.oc === null ? 12 * Math.round((m - nb) / 12) : REC.oc; if (REC.on && REC.seg) REC.oc = oc;
  return g === 'R' && m - oc - r >= 11 ? '8' : g;
}
function drBsBox(b) {
  var linha = null, forca = null, lpUI = null;
  var D = S.dr, M = DM[D.m], bn = M.n, n = bn, q = 1, box = null, hd = 0, grid = null, wr = null, ttl = null, sub = null, pBtn = null, uBtn = null, u0 = drH.u.length, dg = null, rp0 = null, bar = null, tls = null, foi = 0;
  function k0() { return b * bn; }
  /* a tela mostra q compassos a partir de b; n = casas na tela, bn = casas de um compasso */
  function vista(x) { var V = rlVista(x); b = V.a; q = V.q; n = q * bn; }
  function nbs() { return drSeqBars(b, b + q); }
  function pega() { var o = {}; nbs().forEach(function (x, i) { var y = bsGet(x); Object.keys(y).forEach(function (j) { o[i * bn + +j] = y[j]; }); }); return o; }
  function poe(o) { nbs().forEach(function (x, i) { var y = {}; Object.keys(o).forEach(function (j) { if (Math.floor(+j / bn) === i) y[+j - i * bn] = o[j]; }); bsSet(x, y); }); }
  function rowOf(c) { for (var i = 0; i < BS_ROWS.length; i++) if (BS_ROWS[i][0] === c) return i + 3 + hd; return 3 + hd; }
  function hear(j, c) { if (Dru.isOn() || c === '-') return; drBassAudition(k0() + j, c, '', dRoll.bc); }
  function save() { drBassPaint(); drSave(); paint(); }
  function paint() {
    var o = pega(), ev = {}, j, vem = null;
    drEvs('b').forEach(function (e) { if (!e.f && e.k >= k0() && e.k < k0() + n) ev[e.k - k0()] = e;
      else if (!e.f && !e.r && !e.cut && e.k < k0() && e.k >= drPartOf(b).a * bn && e.k + e.len > k0() + 0.5) vem = e; });
    grid.querySelectorAll('.rl-no').forEach(function (x) { x.remove(); });
    Object.keys(o).map(Number).forEach(function (j) {
      var e = o[j], fig = dFig(e.x), len = fig ? M.sp : e.x ? 1 : Math.max(1, Math.min(n - j, Math.round(ev[j] ? ev[j].len : 1)));
      (e.x === '-' ? ['-'] : e.n.split('')).forEach(function (c) {
        var el = hx('button', 'rl-no bs' + (e.x === '-' ? ' ps' : e.x === 'c' ? ' ct' : '') + (dg && dg.j === j ? ' dg' : ''), ''), nm = c === '-' ? '' : mlName(drBassNotes(k0() + j, c)[0]);
        el.type = 'button'; el.dataset.j = j; el.dataset.c = c; el.dataset.l = len; el.style.gridRow = String(rowOf(c)); el.style.gridColumn = (j + 2) + ' / span ' + len;
        el.appendChild(hx('span', '', fig ? nm + ' ' + drFigL(DFIG[fig.length - 1]).toLowerCase() : nm));
        el.title = c === '-' ? 'Pausa: corta a nota anterior. Toque para tirar' : 'Arraste para mover, toque para apagar. Botão direito: força, figuras e arpejo';
        el.setAttribute('aria-label', (c === '-' ? 'Pausa' : nm) + ', tempo ' + drCount(j % bn, M) + '. Setas movem, Delete apaga'); grid.appendChild(el);
      });
    });
    if (vem) vem.n.split('').forEach(function (c) { var g = hx('span', 'rl-no bs gh', mlName(drBassNotes(vem.k, c)[0])); g.title = 'Vem do compasso anterior'; g.style.gridRow = String(rowOf(c)); g.style.gridColumn = '2 / span ' + Math.min(n, Math.round(vem.k + vem.len - k0())); grid.appendChild(g); });
    if (forca) forca();
    if (uBtn) uBtn.disabled = drH.u.length <= u0;
  }
  function build() {
    var j, m, el, v, c, vz = !Object.keys(D.chords).length;
    sub.textContent = vz ? 'Sem acordes na grade, o baixo toca em Dó maior. Marque acordes e ele acompanha sozinho.' : 'O baixo segue os acordes: se você trocar um acorde, ele acompanha. Uma nota soa até a próxima ou até uma pausa.'; sub.classList.remove('av'); if (REC.on) sub.textContent = recTxt();
    hd = q > 1 ? 2 : 1; ttl.textContent = rlTtl(b, q); grid.textContent = ''; grid.style.setProperty('--n', n);
    function put(e, r, cc) { e.style.gridRow = r; e.style.gridColumn = cc; grid.appendChild(e); return e; }
    put(hx('span', 'rl-h0', ''), '1 / span ' + (2 + hd), '1'); rlCab(grid, box, b, q, bn, put); lpUI = rlLoop(grid, box, b, q, bn, put);
    for (j = 0; j < n; j = m) { v = drChordAt(k0() + j); for (m = j + 1; m < n && drChordAt(k0() + m) === v && D.chords[k0() + m] === undefined; m++); v = drChordSym(v); el = put(hx('span', 'rl-ch', vz ? '' : v.r + v.s), String(1 + hd), (j + 2) + ' / span ' + (m - j)); if (vz) el.classList.add('vz'); }
    for (j = 0; j < n; j++) { el = put(hx('span', 'rl-h' + (drG0(j % bn) ? ' hb' : ''), drCount(j % bn, M)), String(2 + hd), String(j + 2)); el.dataset.j = j; }
    BS_ROWS.forEach(function (R, i) {
      el = put(hx('button', 'rl-n dg' + (R[0] === 'R' ? ' tn' : ''), ''), String(i + 3 + hd), '1'); el.type = 'button'; el.tabIndex = -1; el.dataset.c = R[0]; el.appendChild(hx('i', '', '')); el.appendChild(hx('span', '', R[1]));
      el.title = R[0] === 'A' ? 'Meio tom abaixo da tônica do próximo acorde' : R[0] === 'V' ? 'Meio tom acima da tônica do próximo acorde' : R[0] === '-' ? 'Silêncio: corta a nota anterior' : 'Ouvir: ' + R[1];
      for (j = 0; j < n; j++) {
        /* as chegadas só ficam pintadas no tempo antes da troca, onde fazem sentido */
        var nx = drBsX(R[0]) ? drBsNext(k0() + j) : null;
        c = hx('button', 'rl-c bs' + (j && j % bn === 0 ? ' b1' : drG0(j % bn) && j ? ' b0' : '') + (R[0] === 'R' || (nx && nx.d && nx.d <= M.sp) ? ' ct' : '') + (R[0] === '-' ? ' bk' : ''), ''); c.type = 'button'; c.tabIndex = i === 5 && !j ? 0 : -1; c.dataset.c = R[0]; c.dataset.j = j; c.dataset.i = i;
        c.setAttribute('aria-label', 'Pôr ' + R[1] + ', tempo ' + drCount(j % bn, M)); put(c, String(i + 3 + hd), String(j + 2));
      }
    });
    forca = rlForca(grid, {
      n: n, r: BS_ROWS.length + 3 + hd, h: 2,
      its: function () { var o = pega(), r = {}; grid.querySelectorAll('.rl-no:not(.gh):not(.ps)').forEach(function (x) { var j = +x.dataset.j; r[j] = { j: j, l: +x.dataset.l, v: dVp(o[j].v) }; }); return Object.keys(r).map(function (j) { return r[j]; }); },
      por: function (j, v) { if (v === 75) delete D.bv[k0() + j]; else D.bv[k0() + j] = v; },
      fim: function (j) { save(); if (!Dru.isOn() && !dFig(D.bx[k0() + j])) drBassAudition(k0() + j, D.bass[k0() + j], D.bv[k0() + j], D.bx[k0() + j] === 'c'); },
      nome: function (j) { return mlName(drBassNotes(k0() + j, D.bass[k0() + j].charAt(0))[0]) + ', tempo ' + drCount(j % bn, M); }
    });
    paint();
  }
  function go(x) { vista(x); D.page = b; if (dRoll.on) dRoll.rg = { b: b, q: q }; else LIG.drPage(); build(); }
  function apply(op) { nbs().forEach(function (x) { bsSet(x, BS_OPS[op](bsGet(x), x, bn)); }); save(); }
  function gerar(st) { if (st) { dRoll.bst = st; rlSave(); stUI(); } nbs().forEach(function (x) { bsSet(x, bsGen(dRoll.bst, x, bn)); }); save(); }
  function gerarTudo() { for (var x = 0; x < D.bars; x++) bsSet(x, bsGen(dRoll.bst, x, bn)); save(); }
  function stUI() { tls.querySelectorAll('.rl-mp button[data-st]').forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.st === dRoll.bst)); }); }
  function playUI() { pBtn.setAttribute('aria-pressed', String(Dru.isOn())); pBtn.lastChild.textContent = Dru.isOn() ? 'Parar' : 'Ouvir'; }
  function play(rec) {
    if (Dru.isOn()) { Dru.stop(); return; }
    LIG.hearStop(); if (LIG.Met.isOn()) LIG.Met.stop(); if (LIG.Rit.isOn()) LIG.Rit.stop();
    dRoll.rg = { b: b, q: q }; D.page = b; D.pre_n = rec === true ? bn : 0; dRoll.on = true; dRoll.ln = 'bs'; sampWarm(D.bi); Dru.start(); playUI();
  }
  /* põe ou troca a nota de uma casa; dentro de uma figura (tercina, sextina) a figura sai */
  function set(o, j, c) {
    var f = j - j % M.sp; if (f !== j && o[f] && dFig(o[f].x)) delete o[f];
    o[j] = c === '-' ? { n: '', v: '', x: '-', a: '' } : { n: c, v: o[j] ? o[j].v : '', x: dRoll.bc ? 'c' : '', a: '' }; return o;
  }
  function tira(o, j, c) { var e = o[j]; if (!e) return o; if (c !== '-' && e.n.length > 1 && !dFig(e.x)) e.n = e.n.replace(c, ''); else delete o[j]; return o; }
  drBox('Baixo', ' ', function (bx) {
    bx.classList.add('wide', 'deck', 'roll', 'bs'); box = bx; vista(b); sub = bx.querySelector('.sub');
    bx.querySelector('h3').insertAdjacentHTML('afterbegin', '<svg class="rl-tt" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.500 3.500l-9 9M18.500 3l2.500 2.500M12.800 10.500c-1.500-1.200-3.200-1-4.200.2-.8 1-1.800 1.300-3 1.600-2.600.700-3.400 3.700-1.500 5.700 1.900 2 5 1.300 5.800-1.300.4-1.200.800-2.100 1.800-2.800 1.200-.9 1.700-2.200 1.100-3.400z"/><circle cx="7.300" cy="15.700" r="1.100"/></svg>');
    tls = hx('div', 'rl-tools'); bx.appendChild(tls); bar = hx('div', 'rl-bar');
    pBtn = rlBtn('play', RL_PLAY, 'Ouvir', 'Ouvir os compassos da tela em repetição', play);
    var so = rlBtn('tg rl-so', rlIc('solo'), 'Só o baixo', 'Só o baixo: tocar sem acordes, melodia e bateria', function () { dRoll.solo = !dRoll.solo; so.setAttribute('aria-pressed', String(dRoll.solo)); }); so.setAttribute('aria-pressed', String(dRoll.solo));
    var lf = hx('div', 'rl-lf'); lf.appendChild(so); ttl = hx('span', 'rl-t', '');
    var gv = recBtn({
      box: bx, sub: sub, play: play, refaz: build,
      toca: function (m, v, k) { if (k < 0) k = k0(); var g = recGrau(k, m); sampWarm(D.bi); drBassHit(drBassNotes(k, g), AC.c.currentTime + 0.005, 0.6, 0.8 * dVm(v)); rlAcende(grid.querySelector('.rl-n[data-c="' + g + '"]'), 420, true); },
      poe: function (k, m, v) { var f = k - k % M.sp, g; if (dFig(D.bx[f])) larga(f); REC.seg = REC.seg || {}; g = recGrau(k, m); larga(k); D.bass[k] = g; if (v !== 75) D.bv[k] = v; drBassPaint(); if (!dg) paint(); },
      /* soltou antes da próxima: uma pausa corta o som ali */
      fim: function (k, L) { var z = k + L, i; for (i = k + 1; i < z; i++) larga(i); if (z % bn && !D.bass[z] && !D.bx[z] && !dFig(D.bx[z - z % M.sp])) D.bx[z] = '-'; drBassPaint(); if (!dg) paint(); }
    }); lf.appendChild(rlBtn('tg lpb', rlIc('lp'), 'Loop', 'Loop: repetir só o trecho marcado na faixa de cima', function () { drLpTgl(k0(), k0() + n, k0(), k0() + n); if (lpUI) lpUI(); }));
    function larga(k) { delete D.bass[k]; delete D.bv[k]; delete D.bx[k]; delete D.ab[k]; delete dBa()[k]; delete dBj()[k]; }
    if (D.bars > 1) {
      var nav = hx('div', 'rl-g2 rl-nav'); nav.setAttribute('role', 'group'); nav.setAttribute('aria-label', 'Compasso');
      nav.appendChild(rlBtn('ic', rlIc('prev'), '', 'Compassos anteriores', function () { go((b + D.bars - 1) % D.bars); })); nav.appendChild(ttl); nav.appendChild(rlBtn('ic', rlIc('next'), '', 'Próximos compassos', function () { go((b + q) % D.bars); })); lf.appendChild(nav);
      var vb = rlVbSeg(function () { go(b); }); if (vb) { vista(b); lf.appendChild(vb); }
    }
    lf.appendChild(hx('span', 'rl-sp', ''));
    uBtn = rlBtn('ic', rlIc('undo'), '', 'Desfazer', function () { if (drH.u.length <= u0) return; var p = dRoll.on; if (p) Dru.stop(); drHistGo(drH.u, drH.r); build(); if (p) play(); });
    lf.appendChild(uBtn); lf.appendChild(rlBtn('ic del', ICO_DEL, '', 'Limpar os compassos da tela', rlConfirma(function () { apply('clr'); }))); bar.appendChild(lf); rlTp(bar, [gv, pBtn]); tls.appendChild(bar);
    bar = hx('div', 'rl-bar');
    bar.appendChild(rlSeg('rl-len', 'Toque da nota nova', [[false, 'Cheia', 'l4', 'A nota soa até a próxima ou até uma pausa'], [true, 'Curta', 'l1', 'A nota soa bem curta']], dRoll.bc, function (v) { dRoll.bc = v; }));
    bar.appendChild(tvBtn()); bar.appendChild(hx('span', 'rl-sp', ''));
    function pick(id) { if (BS_JEITO[id] !== undefined) gerar(id); else if (id === 'todos') gerarTudo(); else if (id === 'som') { if (!dRoll.on && Dru.isOn()) Dru.stop(); sndBox('bs', function () { drBsBox(b); }); } else apply(id); }
    var gn = hx('div', 'rl-gen'); gn.appendChild(rlBtn('go', rlIc('gen'), 'Gerar', 'Gerar uma linha nova nos compassos da tela', function () { gerar(); }));
    gn.appendChild(rlMenu('Escolher o jeito do baixo', '', 'm0', ['Jeito do baixo', ['caminha', 'Caminhando', 'arp', 'Uma nota por tempo, como no jazz'], ['reto', 'Reto', 'free', 'Colcheias na tônica, rock e pop'], ['bossa', 'Bossa', 'riff', 'Tônica e quinta, com antecipação'], ['funk', 'Funk', 'agitada', 'Sincopado, com notas curtas'], ['bumbo', 'Junto com o bumbo', 'bmb', 'Toca onde o bumbo da grade toca']]
      .concat(D.bars > 1 ? [['todos', 'Gerar em todos os compassos', 'todos', 'Substitui a linha inteira']] : []), pick));
    bar.appendChild(gn);
    bar.appendChild(rlMenu('Ajustar', 'vary', 'm1', [['chega', 'Chegar ao próximo acorde', 'chega'], ['vary', 'Trocar algumas notas', 'vary'], ['root', 'Deixar só tônicas', 'root'], ['curta', 'Encurtar ou soltar as notas', 'l1'], ['acento', 'Acentuar os tempos', 'acento'], ['igual', 'Igualar a força', 'igual'], 'Timbre', ['som', 'Ajustar som', 'knob']], pick));
    tls.appendChild(bar); stUI();
    bx.addEventListener('pointerdown', function (e) { bx.querySelectorAll('details.rl-m[open]').forEach(function (d) { if (!d.contains(e.target)) d.open = false; }); });
    wr = hx('div', 'rl-wrap'); wr.dataset.noswipe = ''; grid = hx('div', 'rl-g bs'); wr.appendChild(grid); bx.appendChild(wr);
    grid.addEventListener('pointerdown', function (e) {
      var no = e.target.closest('.rl-no:not(.gh)'); if (e.button || dg || !no) return; e.preventDefault();
      var a = grid.querySelector('.rl-c[data-j="0"]').getBoundingClientRect(), z = grid.querySelector('.rl-c[data-j="' + (n - 1) + '"]').getBoundingClientRect();
      dg = { j: +no.dataset.j, j0: +no.dataset.j, c: no.dataset.c, c0: no.dataset.c, x: e.clientX, y: e.clientY, w: (z.left - a.left) / (n - 1), h: a.height + 2, snap: pega(), id: e.pointerId, mv: false };
      dg.fix = !!dFig(dg.snap[dg.j].x) || dg.snap[dg.j].n.length > 1; no.classList.add('dg'); try { grid.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
    });
    grid.addEventListener('pointermove', function (e) {
      if (!dg || e.pointerId !== dg.id) return; var dx = e.clientX - dg.x, dy = e.clientY - dg.y;
      if (!dg.mv) { if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return; dg.mv = true; }
      if (dg.fix) return;
      var nj = Math.max(0, Math.min(n - 1, dg.j0 + Math.round(dx / dg.w))), ri = Math.max(0, Math.min(BS_ROWS.length - 1, rowOf(dg.c0) - 3 - hd + Math.round(dy / dg.h))), c = BS_ROWS[ri][0]; if (nj === dg.j && c === dg.c) return;
      var o = JSON.parse(JSON.stringify(dg.snap)), e0 = o[dg.j0]; delete o[dg.j0]; set(o, nj, c); if (c !== '-') { o[nj].v = e0.v; if (e0.x !== '-') o[nj].x = e0.x; if (e0.a && !drBsX(c)) o[nj].a = e0.a; }
      poe(o); if (c !== dg.c) hear(nj, c); dg.j = nj; dg.c = c; paint();
    });
    function up(e, cancel) {
      if (!dg || e.pointerId !== dg.id) return; var d = dg; dg = null; foi = Date.now();
      if (cancel) poe(d.snap); else if (!d.mv) poe(tira(pega(), d.j0, d.c0)); save();
    }
    grid.addEventListener('pointerup', function (e) { up(e, false); }); grid.addEventListener('pointercancel', function (e) { up(e, true); });
    grid.addEventListener('contextmenu', function (e) { var no = e.target.closest('.rl-no:not(.gh)'); if (!no) return; e.preventDefault(); if (e.pointerType !== 'touch' && no.dataset.c !== '-') { dg = null; drBassBox(k0() + +no.dataset.j); } });
    grid.addEventListener('click', function (e) {
      var c = e.target.closest('.rl-c'), no = e.target.closest('.rl-no');
      if (e.target.closest('.rl-n')) return;
      if (Date.now() - foi < 60) return;
      if (c) { poe(set(pega(), +c.dataset.j, c.dataset.c)); hear(+c.dataset.j, c.dataset.c); save(); if (e.detail === 0) { var x = grid.querySelector('.rl-no[data-j="' + c.dataset.j + '"]'); if (x) x.focus(); } }
      else if (no && e.detail === 0) { poe(tira(pega(), +no.dataset.j, no.dataset.c)); save(); }
    });
    rlTeclas(grid, function (k) { if (k.dataset.c !== '-') drBassAudition(k0(), k.dataset.c, ''); });
    grid.addEventListener('keydown', function (e) {
      var t = e.target, ar = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], x, j, o, i;
      if (t.classList.contains('rl-c') && ar) { e.preventDefault(); x = grid.querySelector('.rl-c[data-j="' + (+t.dataset.j + ar[0]) + '"][data-i="' + (+t.dataset.i + ar[1]) + '"]'); if (x) { t.tabIndex = -1; x.tabIndex = 0; x.focus(); } return; }
      if (!t.classList.contains('rl-no')) return; j = +t.dataset.j; o = pega();
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); poe(tira(o, j, t.dataset.c)); save(); return; }
      if (!ar) return; e.preventDefault(); if (dFig(o[j].x) || o[j].n.length > 1) return;
      i = rowOf(t.dataset.c) - 3 - hd + ar[1]; if (i < 0 || i >= BS_ROWS.length || j + ar[0] < 0 || j + ar[0] >= n || (ar[0] && o[j + ar[0]])) return;
      x = o[j]; delete o[j]; j += ar[0]; set(o, j, BS_ROWS[i][0]); if (BS_ROWS[i][0] !== '-') { o[j].v = x.v; if (x.x !== '-') o[j].x = x.x; }
      poe(o); hear(j, BS_ROWS[i][0]); save(); x = grid.querySelector('.rl-no[data-j="' + j + '"]'); if (x) x.focus();
    });
    dRoll.vis = function (k) {
      grid.querySelectorAll('.now').forEach(function (x) { x.classList.remove('now'); }); if (!linha) linha = rlLinha(grid, wr); if (k < 0 || k < k0() || k >= k0() + n) { linha(-1); rlSoam(grid, []); return; } linha(k - k0());
      var j = k - k0(); grid.querySelectorAll('.rl-h[data-j="' + j + '"]').forEach(function (x) { x.classList.add('now'); });
      var soa = []; grid.querySelectorAll('.rl-no, .rl-fb').forEach(function (x) { if (+x.dataset.j <= j && j < +x.dataset.j + +x.dataset.l) { x.classList.add('now'); if (x.dataset.c && x.dataset.c !== '-' && drAudible('bs')) soa.push(['c', x.dataset.c, +x.dataset.j === j]); } });
      rlSoam(grid, soa);
    };
    dRoll.end = function () { dRoll.on = false; playUI(); dRoll.vis(-1); };
    build(); playUI(); setTimeout(function () { wr.scrollTop = wr.scrollHeight; }, 0);
  }, function (row) { var d = drOkBtn(); d.addEventListener('click', drBoxClose); row.appendChild(d); });
}
try { var rlv = JSON.parse(localStorage.getItem('fretta_roll') || 'null'); if (rlv) { dRoll.gd = rlv.gd !== false; if (ML_JEITO[rlv.st]) dRoll.st = rlv.st; if (BS_JEITO[rlv.bst]) dRoll.bst = rlv.bst; if ([1, 2, 4].indexOf(rlv.vb) >= 0) dRoll.vb = rlv.vb; dRoll.tab = rlv.tab === true; } } catch (e) { /* ok */ } mqTab.addEventListener('change', function () { if (dRoll.muda) dRoll.muda(); });
function drRollBox(b) {
  var linha = null, forca = null, lpUI = null;
  var D = S.dr, M = DM[D.m], bn = M.n, n = bn, q = 1, box = null, hd = 0, grid = null, wr = null, ttl = null, rng = null, pBtn = null, uBtn = null, u0 = drH.u.length, dg = null, mouseAt = 0, rp0 = null, bar = null, rows = [], sub = null, pn = null, pvb = null, delB = null, tbAv = null, tbAj = null, tc = null, dt = null, buf = { t: 0, v: '', k: -1 };
  function k0() { return b * bn; }
  /* a tela mostra q compassos a partir de b; n = casas na tela, bn = casas de um compasso */
  function vista(x) { var V = rlVista(x); b = V.a; q = V.q; n = q * bn; }
  function nbs() { return drSeqBars(b, b + q); }
  function pega() { var o = {}; nbs().forEach(function (x, i) { var y = mlBarGet(x); Object.keys(y).forEach(function (j) { o[i * bn + +j] = y[j]; }); }); return o; }
  function poe(o) { nbs().forEach(function (x, i) { var y = {}; Object.keys(o).forEach(function (j) { if (Math.floor(+j / bn) === i) y[+j - i * bn] = o[j]; }); mlBarSet(x, y); }); }
  /* linhas da grade, da aguda para a grave. Guiado: a escala, as notas dos acordes deste compasso e o que já está escrito, mesmo fora da escala */
  function setRows() {
    var ok = {}, m, j, ml = dMl(), hv = {};
    mlScale().pcs.forEach(function (p) { ok[p] = 1; }); for (j = 0; j < n; j++) { (mlTones(k0() + j) || []).forEach(function (p) { ok[p] = 1; }); if (ml[k0() + j]) hv[ml[k0() + j].m] = 1; if (REC.pv && REC.pv.ml[k0() + j]) hv[REC.pv.ml[k0() + j].m] = 1; }
    rows = []; for (m = dRoll.lo + 24; m >= dRoll.lo; m--) if (!dRoll.gd || ok[m % 12] || hv[m]) rows.push(m);
  }
  function rowOf(m) { return 3 + hd + rows.indexOf(m); }
  function hear(m, tecla) { if (Dru.isOn() && !tecla) return; try { ctxOk(); sampWarm(S.dr.mi); mlPlay(m, AC.c.currentTime + 0.02, tecla ? 0.6 : 0.35, true); } catch (x) { /* ok */ } if (!tecla) rlAcende(tecl(m), 380, true); }
  function tecl(m) { return grid.querySelector('.rl-n[data-m="' + m + '"]'); }
  /* até onde a nota pode ir: a próxima nota ou o fim do compasso */
  /* até onde a borda pode ser puxada: passa por cima das outras, menos de uma nota da mesma altura */
  function vai(j) { var ml = dMl(), m = ml[k0() + j].m, i; for (i = j + 1; i < n; i++) if (ml[k0() + i] && ml[k0() + i].m === m) return i - j; return n - j; }
  function tam(j, L) { var e = dMl()[k0() + j]; e.l = L; if (L > room(j)) e.o = 1; else delete e.o; }
  function room(j) { var ml = dMl(), i; for (i = j + 1; i < n; i++) if (ml[k0() + i]) return i - j; return n - j; }
  /* as notas em tablatura: o número fica na corda e o rastro mostra quanto ela dura. Na prévia, valem as cantadas */
  function tabDig(ml, ks) { return TabMel.digita(ks.map(function (k) { return ml[k].m; }), ks.map(function (k) { return ml[k].c; })); }
  function paintTab() {
    var V = REC.pv, ml = V ? V.ml : dMl(), ks = Object.keys(ml).map(Number).filter(function (k) { return k < drTot(); }).sort(function (x, y) { return x - y; });
    var dig = tabDig(ml, ks), ini = drPartOf(b).a * bn, ac = 0, gr = 0, um = null, rit = [];
    grid.querySelectorAll('.tb-n, .tb-r').forEach(function (x) { x.remove(); });
    ks.forEach(function (k, i) {
      var j = k - k0(), L = mlLen(k, ml), d = dig[i], e = ml[k], lig = j < 0; if (k < ini || j >= n || j + L <= 0) return;
      if (lig) { L += j; j = 0; } var ac0 = dChordAt(k), tn = mlTones(k), cl = lig || !ac0 ? '' : +ac0.split(':')[0] === e.m % 12 ? ' tbt' : tn && tn.indexOf(e.m % 12) >= 0 ? ' tba' : '', el = hx('button', 'tb-n' + cl + (lig ? ' lig' : '') + (d.fora ? ' fora' : '') + (V && k >= V.lo && k < V.hi ? ' pv' : ''), ''), nu = d.f === null || d.f > 24 ? mlName(e.m) : String(d.f);
      el.type = 'button'; el.appendChild(hx('b', '', lig ? '(' + nu + ')' : nu)); el.dataset.k = k; el.dataset.j = j; el.dataset.l = Math.min(L, n - j); el.dataset.m = e.m; el.dataset.s = d.s;
      el.style.gridRow = String(2 + hd + d.s); el.style.gridColumn = (j + 2) + ' / span ' + Math.min(L, n - j); el.tabIndex = -1;
      el.title = mlName(e.m) + (d.fora === 'g' ? ': mais grave que o Mi da 6ª corda' : d.f > 24 ? ': aguda demais para a guitarra' : ': ' + d.s + 'ª corda, ' + (d.f ? 'casa ' + d.f : 'solta')) + (d.fora === 'a' && d.f <= 24 ? ', acima da casa 15' : '') + (lig ? ', vem do compasso anterior' : '');
      el.setAttribute('aria-label', el.title + ', tempo ' + drCount(j % bn, M)); grid.appendChild(el); um = um || el; if (!lig) rit.push({ j: j, v: L / M.sp, t: Math.floor((j % bn) / M.sp) + 100 * Math.floor(j / bn) });
      if (d.fora === 'a') ac++; if (d.fora === 'g') gr++;
    });
    /* ritmo embaixo, como nas Escalas: uma haste por nota e as barras ligam as do mesmo tempo. Uma barra até meio tempo, duas até um quarto */
    rit.forEach(function (x, i) {
      var P = rit[i + 1], A = rit[i - 1], junta = P && P.t === x.t && P.v < 1 && x.v < 1, vem = A && A.t === x.t && A.v < 1 && x.v < 1, el = hx('span', 'tb-r', '');
      el.style.gridRow = String(9 + hd); el.style.gridColumn = (x.j + 2) + ' / span ' + (junta ? P.j - x.j : 1); el.setAttribute('aria-hidden', 'true');
      if (x.v >= 2) el.classList.add('meia'); if (x.v < 1 && (junta || !vem)) el.appendChild(hx('i', junta ? 'b1' : 'b1 so', ''));
      if (x.v <= .25) { if (junta && P.v <= .25) el.appendChild(hx('i', 'b2', '')); else if (!(vem && A.v <= .25)) el.appendChild(hx('i', 'b2 so' + (junta ? '' : vem ? ' tras' : ''), '')); }
      grid.appendChild(el);
    });
    tabCur();
    /* fora do braço: diz quantas são e, quando uma oitava resolve tudo, oferece o ajuste */
    tbAv.textContent = ''; tbAv.hidden = !(ac + gr); if (!(ac + gr)) return;
    tbAv.appendChild(hx('span', '', [ac ? ac + (ac > 1 ? ' notas passam' : ' nota passa') + ' da casa 15' : '', gr ? gr + (gr > 1 ? ' notas são mais graves' : ' nota é mais grave') + ' que a 6ª corda' : ''].filter(Boolean).join(' e ') + '.'));
    if (!V) tbAv.appendChild(rlBtn('', rlIc(ac ? 'dn' : 'up'), 'Trazer para o braço', 'Muda de oitava os compassos que não cabem no braço, na melodia inteira. Dá para desfazer', trazBraco));
  }
  /* o cursor: a corda e o tempo onde o próximo número entra. Fica sempre à vista, para se ver que ali se escreve */
  function tabCur() {
    var c = grid.querySelector('.tb-cu'), foco = c && document.activeElement === c; if (c) c.remove(); if (REC.pv) return;
    if (!tc) { var p = grid.querySelector('.tb-n:not(.lig)'); tc = p ? { j: +p.dataset.j, s: +p.dataset.s } : { j: 0, s: 2 }; } tc.j = Math.max(0, Math.min(n - 1, tc.j));
    var e = dMl()[k0() + tc.j], no = grid.querySelector('.tb-n:not(.lig)[data-j="' + tc.j + '"]'); c = hx('button', 'tb-cu', ''); c.type = 'button'; c.style.gridRow = String(2 + hd + tc.s); c.style.gridColumn = String(tc.j + 2);
    c.setAttribute('aria-label', tc.s + 'ª corda, tempo ' + drCount(tc.j % bn, M) + (e && no && +no.dataset.s === tc.s ? ', casa ' + no.textContent + ', ' + mlName(e.m) : ', vazio') + '. Digite a casa; as setas andam'); grid.appendChild(c); if (foco) c.focus({ preventScroll: true });
  }
  function tabFoco() { var c = grid.querySelector('.tb-cu'); if (c) c.focus({ preventScroll: true }); }
  /* antes da primeira mudança, as cordas à vista viram escolha: mexer numa nota não troca as outras de lugar */
  function tabFixa() { var ml = dMl(), ks = Object.keys(ml).map(Number).sort(function (x, y) { return x - y; }), d = tabDig(ml, ks); ks.forEach(function (k, i) { var c = d[i].fora ? 0 : TabMel.cod(d[i].s, ml[k].m); if (c) ml[k].c = c; else delete ml[k].c; }); }
  function tabPoe(f) {
    tabFixa(); var ml = dMl(), k = k0() + tc.j, a = ml[k], e = { m: TabMel.SOLTA[tc.s] + f, l: a ? a.l : dRoll.len }; if (a && a.v) e.v = a.v; if (a && a.o) e.o = 1; e.c = TabMel.cod(tc.s, e.m);
    ml[k] = e; drSave(); paint(); hear(e.m);
  }
  function tabTira(j) { var k = k0() + j; if (!dMl()[k]) return; tabFixa(); delete dMl()[k]; drSave(); paint(); }
  function tabAnda(d) {
    var j = tc.j + d; if (j >= n && b + q < D.bars) { tc.j = j - n; go(b + q); } else if (j < 0 && b > 0) { var s = tc.s; go(b - 1); tc = { j: n + j, s: s }; tabCur(); } else { tc.j = Math.max(0, Math.min(n - 1, j)); tabCur(); } tabFoco();
  }
  /* a casa da grade embaixo do mouse: a corda mais perto e o tempo */
  function tabCel(e) {
    var h = grid.querySelector('.rl-h[data-j="0"]').getBoundingClientRect(), z = grid.querySelector('.rl-h[data-j="' + (n - 1) + '"]').getBoundingClientRect(), l = grid.querySelectorAll('.tb-c'), y1 = l[0].getBoundingClientRect().top, rh = (l[5].getBoundingClientRect().top - y1) / 5;
    var j = Math.floor((e.clientX - h.left) / ((z.left - h.left) / (n - 1))), s = Math.round((e.clientY - y1) / rh) + 1; return j < 0 || j >= n || s < 1 || s > 6 || e.target.closest('.rl-h, .rl-ch, .rl-h0, .rl-cb, .rl-fz, .rl-fl, .lpf, .tb-s') ? null : { j: j, s: s };
  }
  function tabDesce(e) {
    if (e.button || (e.ctrlKey && e.pointerType === 'mouse') || REC.pv) return; var c = tabCel(e), no = e.target.closest('.tb-n:not(.lig)'); if (!c && !no) return; e.preventDefault(); buf.v = '';
    tc = no ? { j: +no.dataset.j, s: +no.dataset.s } : c; if (no) { dt = { id: e.pointerId, j0: tc.j, s0: tc.s, m: +no.dataset.m, mv: false }; try { grid.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } } tabCur(); tabFoco();
  }
  /* arrastar a nota: de lado muda o tempo; para outra corda, a mesma altura em outra casa, se existir ali */
  function tabMove(e) {
    if (!dt || e.pointerId !== dt.id) return; var c = tabCel(e); if (!c) return; var s = TabMel.cod(c.s, dt.m) ? c.s : tc.s; if (c.j === tc.j && s === tc.s) return;
    if (!dt.mv) { tabFixa(); dt.snap = pega(); dt.mv = true; grid.classList.add('dgt'); }
    var o = JSON.parse(JSON.stringify(dt.snap)), x = o[dt.j0]; delete o[dt.j0]; x.c = TabMel.cod(s, dt.m) || x.c; o[c.j] = x; poe(o); tc = { j: c.j, s: s }; paint();
  }
  function tabSobe(e, cancela) { if (!dt || e.pointerId !== dt.id) return; var d = dt; dt = null; grid.classList.remove('dgt'); if (cancela) { if (d.mv) { poe(d.snap); tc = { j: d.j0, s: d.s0 }; paint(); } return; } if (d.mv) { drSave(); paint(); } hear(d.m); }
  function tabTecla(e) {
    if (e.ctrlKey || e.metaKey) return; var j = tc.j, x = dMl()[k0() + j], L = x ? mlLen(k0() + j) : 0, ok = true, s, c;
    if (/^[0-9]$/.test(e.key)) { var v = Date.now() - buf.t < 900 && buf.k === k0() + j + tc.s * 1e5 && +(buf.v + e.key) <= TabMel.MAX ? buf.v + e.key : e.key; buf = { t: Date.now(), v: v, k: k0() + j + tc.s * 1e5 }; tabPoe(+v); tabFoco(); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { var d = e.key === 'ArrowRight' ? 1 : -1; if (!e.shiftKey) tabAnda(d); else if (x) { tabFixa(); tam(j, Math.max(1, Math.min(vai(j), L + d))); drSave(); paint(); tabFoco(); } }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      s = tc.s + (e.key === 'ArrowDown' ? 1 : -1); if (s >= 1 && s <= 6) { if (e.altKey && x) { c = TabMel.cod(s, x.m); if (c) { tabFixa(); x.c = c; tc.s = s; drSave(); paint(); } } else { tc.s = s; tabCur(); } tabFoco(); }
    } else if (e.key === 'Delete' || e.key === 'Backspace') { tabTira(j); tabFoco(); }
    else if (e.key === 'Enter') tabAnda(x ? L : dRoll.len || 1);
    else ok = false;
    if (!/^[0-9]$/.test(e.key)) buf.v = ''; if (ok) { e.preventDefault(); e.stopPropagation(); }
  }
  /* cada compasso com nota fora do braço anda as oitavas que deixam mais notas dentro; no empate, as que mexem menos */
  function trazBraco() {
    var x; function cabe(m) { return m >= 40 && m <= 79; }
    for (x = 0; x < D.bars; x++) {
      var o = mlBarGet(x), js = Object.keys(o), bom = 0, n0 = js.filter(function (j) { return cabe(o[j].m); }).length; if (n0 === js.length) continue;
      [-1, 1, -2, 2, -3, 3, -4, 4, -5, 5].forEach(function (k) { var c = js.filter(function (j) { return cabe(o[j].m + 12 * k); }).length; if (c > n0) { n0 = c; bom = k; } });
      if (bom) { js.forEach(function (j) { o[j].m += 12 * bom; }); mlBarSet(x, o); }
    }
    drSave(); fit(); build();
  }
  function paint() {
    if (ehTab()) { paintTab(); if (forca) forca(); if (uBtn) uBtn.disabled = !!REC.pv || drH.u.length <= u0; if (delB) delB.disabled = !!REC.pv; mlPaint(); return; }
    var ml = dMl(), keep = dg && dg.el, seen = false, j, V = REC.pv;
    grid.querySelectorAll('.rl-no').forEach(function (x) { if (x !== keep) x.remove(); });
    for (j = 0; j < n; j++) {
      var e = ml[k0() + j]; if (!e) continue;
      var mine = keep && dg.j === j, el = mine ? keep : null, L = Math.min(mlLen(k0() + j), n - j);
      if (rows.indexOf(e.m) < 0) continue;
      if (V && k0() + j >= V.lo && k0() + j < V.hi) { fixa(j, e, L, 'old'); continue; }
      if (!el) { el = hx('button', 'rl-no', ''); el.type = 'button'; el.appendChild(hx('span', '', '')); el.appendChild(hx('i', 'rl-hd', '')); el.appendChild(hx('i', 'rl-hd rl-hl', '')); grid.appendChild(el); } else seen = true;
      el.dataset.j = j; el.dataset.m = e.m; el.dataset.l = L; el.style.gridRow = String(rowOf(e.m)); el.style.gridColumn = (j + 2) + ' / span ' + L;
      el.firstChild.textContent = mlName(e.m); el.classList.toggle('vz', mlLen(k0() + j) > n - j); el.title = 'Arraste para mover, puxe as bordas para esticar, botão direito apaga';
      el.setAttribute('aria-label', mlName(e.m) + ', tempo ' + drCount(j % bn, M) + ', ' + L + (L > 1 ? ' casas' : ' casa') + '. Setas movem, Shift e setas mudam o tamanho, Delete apaga');
    }
    if (V) for (j = 0; j < n; j++) if (k0() + j >= V.lo && k0() + j < V.hi && V.ml[k0() + j]) fixa(j, V.ml[k0() + j], Math.min(mlLen(k0() + j, V.ml), n - j), 'pv');
    for (j = 1; j <= 64 && k0() - j >= drPartOf(b).a * bn; j++) {
      var ea = ml[k0() - j], La = ea ? mlLen(k0() - j) - j : 0; if (La <= 0 || rows.indexOf(ea.m) < 0) continue;
      var gh = hx('span', 'rl-no gh', mlName(ea.m)); gh.dataset.gm = ea.m; gh.dataset.gl = La; gh.title = 'Vem do compasso anterior'; gh.style.gridRow = String(rowOf(ea.m)); gh.style.gridColumn = '2 / span ' + Math.min(n, La); grid.appendChild(gh);
    }
    if (keep && !seen) keep.remove();
    if (forca) forca();
    if (uBtn) uBtn.disabled = !!V || drH.u.length <= u0; if (delB) delB.disabled = !!V;
    mlPaint();
  }
  /* nota que não se mexe: a cantada, na prévia, ou a antiga atrás dela */
  function fixa(j, e, L, cls) {
    var el = hx('span', 'rl-no ' + cls, ''), r = rows.indexOf(e.m); if (r < 0) return;
    el.appendChild(hx('span', '', mlName(e.m))); el.dataset.j = j; el.dataset.m = e.m; el.dataset.l = L; el.style.gridRow = String(rowOf(e.m)); el.style.gridColumn = (j + 2) + ' / span ' + L; grid.appendChild(el);
  }
  /* prévia: recalcula, mostra a região das notas e atualiza os controles */
  function pvMuda() {
    var V = REC.pv, a, z; if (V) { a = V.a + V.oit; z = V.z + V.oit; if (a < dRoll.lo || z > dRoll.lo + 24) dRoll.lo = Math.max(24, Math.min(84, Math.floor(a / 12) * 12)); }
    build(); if (V) show();
  }
  function pvSai(aceita) {
    var V = REC.pv; if (!V) return; if (aceita) { pvConta(); D.ml = V.ml; } REC.pv = null; if (!aceita) dRoll.lo = V.volta;
    if (aceita) { if (D.mo) drSave(); else drMlSet(true); }
    build(); show();
  }
  function pvUI() {
    var V = REC.pv, o; box.classList.toggle('pvw', !!V); if (!V || !pvb) return; o = V.oit / 12; var ms = Math.round(V.aj * 1000);
    pvb.querySelector('.pv-o').textContent = o ? (o > 0 ? '+' : '\u2212') + Math.abs(o) : '0'; pvb.querySelector('.pv-t').textContent = (ms > 0 ? '+' : ms < 0 ? '\u2212' : '') + Math.abs(ms) + ' ms';
    [['od', !pvPode(-12)], ['ou', !pvPode(12)], ['td', V.aj <= PV_AJ / 2 - PV_MAX], ['tu', V.aj >= PV_MAX - PV_AJ / 2]].forEach(function (x) { pvb.querySelector('[data-pv="' + x[0] + '"]').disabled = x[1]; });
  }
  function pvBarra() {
    var w = hx('div', 'rl-pvb'), g, acs = hx('div', 'pv-ac'); w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'Prévia do que você cantou');
    function passo(nome, cls, ids, ics, tips, fn, ic) {
      var l = hx('span', 'pv-l', ''); if (ic) l.innerHTML = rlIc(ic); l.appendChild(document.createTextNode(nome)); g = hx('div', 'pv-g'); g.appendChild(l); var c = hx('div', 'rl-g2'), v = hx('output', 'rl-t ' + cls, '');
      [0, 1].forEach(function (i) { var x = rlBtn('ic', rlIc(ics[i]), '', tips[i], function () { if (!REC.pv) return; fn(REC.pv, i ? 1 : -1); pvMuda(); }); x.dataset.pv = ids[i]; if (i) c.appendChild(v); c.appendChild(x); }); g.appendChild(c); w.appendChild(g);
    }
    passo('Oitava', 'pv-o', ['od', 'ou'], ['dn', 'up'], ['Uma oitava abaixo', 'Uma oitava acima'], function (V, d) { if (pvPode(12 * d)) V.oit += 12 * d; });
    passo('Tempo', 'pv-t', ['td', 'tu'], ['menos', 'mais'], ['Notas 20 ms mais cedo', 'Notas 20 ms mais tarde'], function (V, d) { V.aj = Math.max(-PV_MAX, Math.min(PV_MAX, Math.round((V.aj + d * PV_AJ) * 1000) / 1000)); }, 'relogio');
    acs.appendChild(rlBtn('snd2', rlIc('nao'), 'Descartar', '', function () { pvSai(false); })); acs.appendChild(rlBtn('go2', rlIc('ok'), 'Aceitar', '', function () { pvSai(true); })); w.appendChild(acs); return w;
  }
  function build() {
    if (REC.pv) pvConta(); pvUI();
    var j, m, c, k, v, st, el, tb = ehTab(); box.classList.toggle('tab', tb); grid.classList.toggle('tab', tb); if (!tb) tbAv.hidden = true; tbAj.hidden = true;
    hd = q > 1 ? 2 : 1; ttl.textContent = rlTtl(b, q);
    rng.textContent = mlName(dRoll.lo) + ' a ' + mlName(dRoll.lo + 24);
    var sc = mlScale(); setRows();
    sub.textContent = (dRoll.gd ? 'Só as notas de ' + sc.nm + ' e dos acordes. As teclas pretas soam para ouvir; para escrevê-las, use o Livre. ' : 'Todas as notas. ') + 'Toque para criar, arraste para mover, puxe as bordas para esticar. ' + (window.matchMedia('(hover: hover)').matches ? 'Botão direito apaga.' : 'Segurar apaga.');
    if (tb) sub.textContent = 'Clique numa corda e digite o número da casa. Arraste a nota para mudar o tempo ou a corda. O que você escreve aqui aparece no Rolo, e o contrário também.';
    sub.classList.remove('av'); if (REC.on) sub.textContent = recTxt(); if (REC.pv) sub.textContent = 'Prévia: as notas tracejadas são o que você cantou. Toque em Ouvir, ajuste se precisar e aceite. A melodia só muda ao aceitar.';
    grid.classList.toggle('gd', dRoll.gd && !tb);
    grid.textContent = ''; grid.style.setProperty('--n', n);
    function put(e, r, cc) { e.style.gridRow = r; e.style.gridColumn = cc; grid.appendChild(e); return e; }
    put(hx('span', 'rl-h0', ''), '1 / span ' + (2 + hd), '1'); rlCab(grid, box, b, q, bn, put); lpUI = rlLoop(grid, box, b, q, bn, put);
    /* acorde de cada trecho, em cima dos tempos */
    for (j = 0; j < n; j = m) {
      st = dChordStart(k0() + j); for (m = j + 1; m < n && dChordStart(k0() + m) === st; m++);
      el = hx('span', 'rl-ch', ''); if (st >= 0) { v = drChordSym(D.chords[st]); el.textContent = v.r + v.s; el.title = v.r + v.s; put(el, String(1 + hd), (j + 2) + ' / span ' + (m - j)); }
      else { el.classList.add('vz'); put(el, String(1 + hd), (j + 2) + ' / span ' + (m - j)); }
    }
    for (j = 0; j < n; j++) { el = put(hx('span', 'rl-h' + (drG0(j % bn) ? ' hb' : ''), drCount(j % bn, M)), String(2 + hd), String(j + 2)); el.dataset.j = j; }
    var tns = []; for (j = 0; j < n; j++) tns.push(mlTones(k0() + j));
    if (tb) {
      for (k = 1; k <= 6; k++) { el = put(hx('span', 'tb-s', 'EBGDAE'.charAt(k - 1)), String(2 + hd + k), '1'); el.title = k + 'ª corda'; el = put(hx('span', 'tb-c', ''), String(2 + hd + k), '2 / span ' + n); el.style.setProperty('--gr', (.7 + k * .16) + 'px'); }
      for (j = 0; j < n; j++) if (drG0(j % bn)) put(hx('span', 'tb-ba' + (j % bn ? '' : ' b1'), ''), (3 + hd) + ' / ' + (9 + hd), String(j + 2));
      tbAj.hidden = false;
    }
    for (var ri = 0; !tb && ri < rows.length; ri++) {
      m = rows[ri]; var bk = [1, 3, 6, 8, 10].indexOf(m % 12) >= 0; el = put(hx('button', 'rl-n' + (bk ? ' bk' : '') + (m % 12 === sc.t ? ' tn' : ''), ''), String(rowOf(m)), '1');
      el.type = 'button'; el.tabIndex = -1; el.dataset.m = m; el.appendChild(hx('i', '', '')); el.appendChild(hx('span', '', mlName(m))); el.title = 'Ouvir ' + mlName(m) + (m % 12 === sc.t ? ' (tônica)' : ''); el.setAttribute('aria-label', el.title);
      /* Guiado: a preta que ficou sem linha vai sobre a divisa das duas brancas; soa e acende, mas não escreve na grade */
      if (dRoll.gd && ri && rows[ri - 1] - m === 2 && [1, 3, 6, 8, 10].indexOf((m + 1) % 12) >= 0) {
        var pk = put(hx('button', 'rl-n meia', ''), String(rowOf(m)), '1'); pk.type = 'button'; pk.tabIndex = -1; pk.dataset.m = m + 1; pk.appendChild(hx('i', '', '')); pk.appendChild(hx('span', '', mlName(m + 1))); pk.title = 'Ouvir ' + mlName(m + 1) + ' (para escrever, use o Livre)'; pk.setAttribute('aria-label', pk.title);
      }
      for (j = 0; j < n; j++) {
        v = tns[j];
        c = hx('button', 'rl-c' + (bk ? ' bk' : '') + (j && j % bn === 0 ? ' b1' : drG0(j % bn) && j ? ' b0' : '') + (v && v.indexOf(m % 12) >= 0 ? ' ct' : ''), ''); c.type = 'button'; c.tabIndex = -1; c.dataset.m = m; c.dataset.j = j;
        c.setAttribute('aria-label', 'Pôr ' + mlName(m) + ', tempo ' + drCount(j % bn, M)); put(c, String(rowOf(m)), String(j + 2));
      }
    }
    if (!tb) grid.querySelector('.rl-c[data-m="' + rows[rows.length >> 1] + '"]').tabIndex = 0;
    forca = rlForca(grid, {
      n: n, r: (tb ? 7 : rows.length) + 3 + hd, h: dRoll.gd || tb ? 2 : 3,
      its: function () { var ml = dMl(), r = [], j; for (j = 0; j < n; j++) if (ml[k0() + j]) r.push({ j: j, l: Math.min(mlLen(k0() + j), n - j), v: dVp(ml[k0() + j].v) }); return r; },
      por: function (j, v) { var e = dMl()[k0() + j]; if (v === 75) delete e.v; else e.v = v; },
      fim: function (j) { var e = dMl()[k0() + j]; drSave(); paint(); if (!Dru.isOn()) try { ctxOk(); sampWarm(S.dr.mi); mlPlay(e.m, AC.c.currentTime + 0.02, 0.35, true, e.v); } catch (x) { /* ok */ } },
      nome: function (j) { return mlName(dMl()[k0() + j].m) + ', tempo ' + drCount(j % bn, M); }
    });
    paint();
  }
  /* a oitava à vista acompanha as notas do compasso */
  function fit() { var o = pega(), ms = Object.keys(o).map(function (j) { return o[j].m; }); if (!ms.length) return; var a = Math.min.apply(null, ms), z = Math.max.apply(null, ms); if (a < dRoll.lo || z > dRoll.lo + 24) dRoll.lo = Math.max(24, Math.min(84, Math.floor(a / 12) * 12)); }
  function show() { if (ehTab()) return; var f = grid.querySelector('.rl-no.pv') || grid.querySelector('.rl-no') || grid.querySelector('.rl-c[data-m="' + rows[rows.length >> 1] + '"]'); if (f && wr.scrollHeight > wr.clientHeight) wr.scrollTop = Math.max(0, f.offsetTop - wr.clientHeight / 2); }
  function go(x) { recVzPara(); REC.pv = null; vista(x); D.page = b; if (dRoll.on) dRoll.rg = { b: b, q: q }; else LIG.drPage(); fit(); build(); show(); }
  /* na tablatura, o que se gera cai no meio do braço */
  function apply(op) { if (ehTab()) dRoll.lo = 48; nbs().forEach(function (x) { mlBarSet(x, ML_OPS[op](mlBarGet(x), x, bn, dRoll.lo)); }); drSave(); fit(); build(); show(); }
  function gerar(st) { if (st) { dRoll.st = st; rlSave(); stUI(); } apply(dRoll.st); }
  function gerarTudo() { var x; if (ehTab()) dRoll.lo = 48; for (x = 0; x < D.bars; x++) mlBarSet(x, ML_OPS[dRoll.st]({}, x, bn, dRoll.lo)); drSave(); build(); show(); }
  function stUI() { bar.parentNode.querySelectorAll('.rl-mp button[data-st]').forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.st === dRoll.st)); }); }
  /* ouvir: o compasso aberto em repetição, com a banda ou só a melodia; dá para editar tocando */
  function playUI() { pBtn.setAttribute('aria-pressed', String(Dru.isOn())); pBtn.lastChild.textContent = Dru.isOn() ? 'Parar' : 'Ouvir'; }
  function play(rec) {
    var on = Dru.isOn(); if (rec !== 'voz') recVzPara(); if (on) { Dru.stop(); return; }
    LIG.hearStop(); if (LIG.Met.isOn()) LIG.Met.stop(); if (LIG.Rit.isOn()) LIG.Rit.stop();
    dRoll.rg = { b: b, q: q }; D.page = b; D.pre_n = rec === true || rec === 'voz' ? bn : 0; dRoll.on = true; dRoll.ln = 'ml'; sampWarm(D.mi); Dru.start(); playUI();
  }
  drBox('Melodia', ' ', function (bx) {
    bx.classList.add('wide', 'deck', 'roll'); box = bx; vista(b); sub = bx.querySelector('.sub');
    bx.querySelector('h3').insertAdjacentHTML('afterbegin', '<svg class="rl-tt" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/></svg>');
    /* a vista é uma escolha entre duas, não uma ferramenta: chave que desliza, ao lado do título */
    var vw = hx('div', 'rl-vw'), vwB = []; vw.setAttribute('role', 'radiogroup'); vw.setAttribute('aria-label', 'Como ver a melodia'); vw.appendChild(hx('i', '', ''));
    function vwUI() { vw.classList.toggle('dir', dRoll.tab); vwB.forEach(function (x, i) { var on = !!i === dRoll.tab; x.setAttribute('aria-checked', String(on)); x.tabIndex = on ? 0 : -1; }); }
    function vwPoe(v) { if (dRoll.tab === v) return; dRoll.tab = v; rlSave(); vwUI(); fit(); build(); show(); }
    [['Rolo', 'rolo', 'Piano roll: escrever e editar'], ['Tablatura', 'tab', 'Tablatura: corda e casa de cada nota, para ler e escrever']].forEach(function (x, i) { var c = hx('button', '', ''); c.type = 'button'; c.innerHTML = rlIc(x[1]); c.appendChild(hx('span', '', x[0])); c.title = x[2]; c.setAttribute('role', 'radio'); c.addEventListener('click', function () { vwPoe(!!i); }); vwB.push(c); vw.appendChild(c); });
    vw.addEventListener('keydown', function (e) { if (!/^Arrow/.test(e.key)) return; e.preventDefault(); vwPoe(!dRoll.tab); vwB[dRoll.tab ? 1 : 0].focus(); });
    vwUI(); bx.querySelector('h3').appendChild(vw);
    var tls = hx('div', 'rl-tools'); bx.appendChild(tls);
    var seg = rlSeg;
    bar = hx('div', 'rl-bar');
    pBtn = rlBtn('play', RL_PLAY, 'Ouvir', 'Ouvir este compasso em repetição', play);
    var so = rlBtn('tg rl-so', rlIc('solo'), 'Só a melodia', 'Só a melodia: tocar sem acordes, baixo e bateria', function () { dRoll.solo = !dRoll.solo; so.setAttribute('aria-pressed', String(dRoll.solo)); }); so.setAttribute('aria-pressed', String(dRoll.solo));
    var lf = hx('div', 'rl-lf'); var gv = recBtn({
      box: bx, sub: sub, play: play, refaz: function () { build(); },
      previa: function (r) {
        if (!r.casas.length) { this.diz('Nenhuma nota encontrada. Cante mais perto do microfone, com lá ou tá, e grave de novo.'); return; }
        REC.pv = pvNova(r); pvMuda();
        if (r.atraso.refazer) this.diz('Prévia pronta. A saída de som mudou desde que o atraso foi acertado: use Acertar atraso, ao lado de Gravar, ou corrija aqui em Tempo.');
      },
      voz: true, ini: function () { var R = S.dr.rp, lo = R && R.on ? rpLo(R) : 0; return lo > k0() && lo < k0() + n ? lo : k0(); },
      toca: function (m, v) { sampWarm(D.mi); mlPlay(m, AC.c.currentTime + 0.005, 0.7, false, v); rlAcende(tecl(m), 420, true); },
      poe: function (k, m, v) {
        var o = { m: m, l: 1 }, e; if (v !== 75) o.v = v; dMl()[k] = o; if (dg || pn) return;
        if (m < dRoll.lo) dRoll.lo = Math.max(24, Math.floor(m / 12) * 12); else if (m > dRoll.lo + 24) dRoll.lo = Math.min(84, Math.ceil((m - 24) / 12) * 12);
        if (ehTab()) { paint(); return; }
        if (rows.indexOf(m) < 0 || m < rows[rows.length - 1] || m > rows[0]) build(); else paint();
        e = noteEl(k - k0()); if (e && (e.offsetTop < wr.scrollTop + 60 || e.offsetTop + e.offsetHeight > wr.scrollTop + wr.clientHeight)) wr.scrollTop = Math.max(0, e.offsetTop - wr.clientHeight / 2);
      },
      fim: function (k, L) { var ml = dMl(), i; for (i = k + 1; i < k + L; i++) delete ml[i]; if (ml[k]) ml[k].l = L; if (!dg && !pn) paint(); }
    }); lf.appendChild(so); lf.appendChild(rlBtn('tg lpb', rlIc('lp'), 'Loop', 'Loop: repetir só o trecho marcado na faixa de cima', function () { drLpTgl(k0(), k0() + n, k0(), k0() + n); if (lpUI) lpUI(); }));
    ttl = hx('span', 'rl-t', '');
    if (D.bars > 1) {
      var nav = hx('div', 'rl-g2 rl-nav'); nav.setAttribute('role', 'group'); nav.setAttribute('aria-label', 'Compasso');
      nav.appendChild(rlBtn('ic', rlIc('prev'), '', 'Compassos anteriores', function () { go((b + D.bars - 1) % D.bars); })); nav.appendChild(ttl); nav.appendChild(rlBtn('ic', rlIc('next'), '', 'Próximos compassos', function () { go((b + q) % D.bars); }));
      lf.appendChild(nav);
      var vb = rlVbSeg(function () { go(b); }); if (vb) { vista(b); lf.appendChild(vb); }
    }
    lf.appendChild(hx('span', 'rl-sp', ''));
    lf.appendChild(seg('rl-md', 'Modo do editor', [[true, 'Guiado', 'guide', 'Só as notas da escala e dos acordes'], [false, 'Livre', 'free', 'Todas as notas']], dRoll.gd, function (v) { dRoll.gd = v; rlSave(); build(); show(); }));
    uBtn = rlBtn('ic', rlIc('undo'), '', 'Desfazer', function () { if (drH.u.length <= u0) return; var p = dRoll.on; if (p) Dru.stop(); drHistGo(drH.u, drH.r); fit(); build(); if (p) play(); });
    lf.appendChild(uBtn); delB = rlBtn('ic del', ICO_DEL, '', 'Limpar os compassos da tela', rlConfirma(function () { apply('clr'); })); lf.appendChild(delB);
    bar.appendChild(lf); rlTp(bar, [gv, pBtn]); tls.appendChild(bar);
    bar = hx('div', 'rl-bar rl-ed');
    bar.appendChild(seg('rl-len', 'Tamanho da nota nova', [[1, 'Curta', 'l1', 'Nota nova com 1 casa'], [2, 'Média', 'l2', 'Nota nova com 2 casas'], [4, 'Longa', 'l4', 'Nota nova com 4 casas'], [0, 'Ligada', 'l0', 'Soa até a próxima nota']], dRoll.len, function (v) { dRoll.len = v; var e = ehTab() && !REC.pv && tc && dMl()[k0() + tc.j]; if (e) { tabFixa(); e.l = v; delete e.o; drSave(); paint(); } }));
    var pt = rlBtn('tg pnt rl-pt', rlIc('paint'), 'Pintar', 'Pintar: arraste pela grade para criar várias notas. Começando em cima de uma nota, apaga', function () { dRoll.pt = !dRoll.pt; pt.setAttribute('aria-pressed', String(dRoll.pt)); grid.classList.toggle('pnt', dRoll.pt); });
    pt.setAttribute('aria-pressed', String(dRoll.pt)); bar.appendChild(pt);
    var oc = hx('div', 'rl-g2 rl-oc'); rng = hx('span', 'rl-t', ''); oc.setAttribute('role', 'group'); oc.setAttribute('aria-label', 'Oitavas à vista');
    oc.appendChild(rlBtn('ic', rlIc('dn'), '', 'Ver notas mais graves', function () { if (dRoll.lo > 24) { dRoll.lo -= 12; build(); } })); oc.appendChild(rng); oc.appendChild(rlBtn('ic', rlIc('up'), '', 'Ver notas mais agudas', function () { if (dRoll.lo < 84) { dRoll.lo += 12; build(); } }));
    bar.appendChild(oc); bar.appendChild(tvBtn()); tbAv = hx('div', 'tb-av', ''); tbAv.hidden = true; tbAv.setAttribute('role', 'status'); bar.appendChild(tbAv); bar.appendChild(hx('span', 'rl-sp', ''));
    function menu(nm, ic, cls, items) { return rlMenu(nm, ic, cls, items, function (id) { if (ML_JEITO[id]) gerar(id); else if (id === 'todos') gerarTudo(); else if (id === 'som') { if (S.dr.mi === 'guitar') drMlInstBox(); else sndBox('ml', function () { drRollBox(b); }); } else apply(id); }); }
    var gn = hx('div', 'rl-gen'); gn.appendChild(rlBtn('go', rlIc('gen'), 'Gerar', 'Gerar uma frase nova nos compassos da tela', function () { gerar(); }));
    gn.appendChild(menu('Escolher o jeito da frase', '', 'm0', ['Jeito da frase', ['calma', 'Calma', 'calma', 'Poucas notas, longas'], ['cantada', 'Cantada', 'cantada', 'Passos curtos, com respiro'], ['agitada', 'Agitada', 'agitada', 'Muitas notas curtas'], ['riff', 'Riff', 'riff', 'Um desenho que se repete']]
      .concat(D.bars > 1 ? [['todos', 'Gerar em todos os compassos', 'todos', 'Substitui a melodia inteira']] : [], ['A partir dos acordes', ['root', 'Tônicas dos acordes', 'root'], ['arp', 'Arpejo subindo', 'arp'], ['arpd', 'Arpejo descendo', 'arpd'], ['arpu', 'Arpejo sobe e desce', 'arpu']])));
    bar.appendChild(gn);
    bar.appendChild(menu('Ajustar', 'vary', 'm1', [['fill', 'Preencher os vazios', 'fill'], ['shuf', 'Embaralhar as notas', 'shuf'], ['vary', 'Trocar algumas notas', 'vary'], ['dbl', 'Dobrar', 'dbl'], ['half', 'Meio tempo', 'half'], ['up', 'Oitava acima', 'up'], ['down', 'Oitava abaixo', 'dn'], ['acento', 'Acentuar os tempos', 'acento'], ['igual', 'Igualar a força', 'igual'], 'Timbre', ['som', 'Ajustar som', 'knob']]));
    tls.appendChild(bar); stUI();
    bx.addEventListener('pointerdown', function (e) { bx.querySelectorAll('details.rl-m[open]').forEach(function (d) { if (!d.contains(e.target)) d.open = false; }); });

    wr = hx('div', 'rl-wrap'); wr.dataset.noswipe = ''; grid = hx('div', 'rl-g' + (dRoll.pt ? ' pnt' : '')); wr.appendChild(grid); bx.appendChild(wr);
    tbAj = hx('div', 'tb-aj', ''); tbAj.hidden = true; var tk = hx('div', 'tb-tk', ''), lg = hx('div', 'tb-lg', ''); tbAj.appendChild(tk); tbAj.appendChild(lg); bx.appendChild(tbAj);
    [['0 a 22', 'casa'], ['\u2190 \u2192', 'tempo'], ['\u2191 \u2193', 'corda'], ['Shift \u2190 \u2192', 'duração'], ['Enter', 'próxima nota'], ['Delete', 'apaga']].forEach(function (x) { var l = hx('span', '', ''); l.appendChild(hx('kbd', '', x[0])); l.appendChild(document.createTextNode(x[1])); tk.appendChild(l); });
    [['tbt', 'Tônica do acorde'], ['tba', 'Nota do acorde'], ['', 'Passagem']].forEach(function (x) { var l = hx('span', '', ''); l.appendChild(hx('i', x[0], '')); l.appendChild(document.createTextNode(x[1])); lg.appendChild(l); });
    pvb = pvBarra(); bx.appendChild(pvb);
    /* na prévia a grade não se edita: só as teclas de ouvir e a faixa de loop respondem */
    ['pointerdown', 'click', 'contextmenu', 'keydown'].forEach(function (ev) { grid.addEventListener(ev, function (e) { if (REC.pv && !e.target.closest('.rl-n, .tb-n, .lpf') && (ev !== 'keydown' || /^(Arrow|Delete|Backspace|Enter)/.test(e.key))) { e.stopImmediatePropagation(); if (ev === 'contextmenu') e.preventDefault(); } }, true); });
    function geo() { var a = grid.querySelector('.rl-c[data-j="0"]').getBoundingClientRect(), z = grid.querySelector('.rl-c[data-j="' + (n - 1) + '"]').getBoundingClientRect(); return { x: a.left - 1, w: (z.left - a.left) / (n - 1), h: a.height + 2 }; }
    function add(j, m) { dMl()[k0() + j] = { m: m, l: dRoll.len }; hear(m); }
    /* casa debaixo do dedo ou do mouse */
    function at(e) {
      var g = geo(), y0 = grid.querySelector('.rl-c').getBoundingClientRect().top - 1, r = Math.floor((e.clientY - y0) / g.h), j = Math.floor((e.clientX - g.x) / g.w);
      if (!pn && (j < 0 || j >= n || r < 0 || r >= rows.length || e.target.closest('.rl-n, .rl-h, .rl-ch, .rl-h0'))) return null;
      return { j: Math.max(0, Math.min(n - 1, j)), m: rows[Math.max(0, Math.min(rows.length - 1, r))] };
    }
    function stroke(j, m) {
      var ml = dMl(), L = dRoll.len || 1, i;
      if (pn.del) { for (i = j; i >= 0; i--) if (ml[k0() + i]) { if (i + Math.min(mlLen(k0() + i), n - i) > j) delete ml[k0() + i]; break; } return; }
      /* a nota pintada ocupa o tamanho escolhido: dentro dela só muda a altura */
      if (j > pn.b0 && j < pn.b0 + L) j = pn.b0; else if (j < pn.b0 && j > pn.b0 - L) return;
      ml[k0() + j] = { m: m, l: dRoll.len }; pn.b0 = j; if (m !== pn.m) hear(m); pn.m = m;
    }
    function noteEl(j) { return grid.querySelector('.rl-no[data-j="' + j + '"]'); }
    /* apagar: botão direito no computador, segurar no celular (vale também em cima das bordas) */
    var segura = 0, solta = false;
    function apaga(j) { clearTimeout(segura); if (dg) { poe(dg.snap); dg.el.classList.remove('dg'); dg = null; } delete dMl()[k0() + j]; drSave(); paint(); }
    grid.addEventListener('contextmenu', function (e) {
      if (ehTab()) { var tx = e.target.closest('.tb-n'), cc = tabCel(e); if (tx || cc) e.preventDefault(); if (tx && !tx.classList.contains('lig') && !REC.pv) { tc = { j: +tx.dataset.j, s: +tx.dataset.s }; tabTira(tc.j); tabFoco(); } return; }
      var no = e.target.closest('.rl-no:not(.gh)'); if (!no && !e.target.closest('.rl-c')) return; e.preventDefault();
      if (no && !pn && !solta && !(dg && dg.tq)) { mouseAt = Date.now(); apaga(+no.dataset.j); }
    });
    grid.addEventListener('pointerdown', function (e) {
      if (solta) { solta = false; mouseAt = 0; }
      if (e.button || (e.ctrlKey && e.pointerType === 'mouse') || dg || pn || e.target.closest('.rl-fz, .rl-fl')) return;
      if (ehTab()) { tabDesce(e); return; }
      if (dRoll.pt) {
        var q0 = at(e); if (!q0) return; e.preventDefault(); mouseAt = Date.now();
        pn = { id: e.pointerId, snap: pega(), g: geo(), del: !!e.target.closest('.rl-no'), j: q0.j, m: null, b0: -9 }; stroke(q0.j, q0.m); paint();
        try { grid.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } return;
      }
      var no = e.target.closest('.rl-no:not(.gh)'), c = e.target.closest('.rl-c'), j, el, fresh = false, snap;
      if (!no && !(c && e.pointerType === 'mouse')) return;
      e.preventDefault(); snap = pega();
      if (!no) { mouseAt = Date.now(); j = +c.dataset.j; add(j, +c.dataset.m); paint(); no = noteEl(j); fresh = true; }
      j = +no.dataset.j; el = no;
      dg = { el: el, j: j, j0: j, m0: +el.dataset.m, m: +el.dataset.m, size: fresh || !!e.target.closest('.rl-hd'), esq: !fresh && !!e.target.closest('.rl-hl'), fim: j + +el.dataset.l, fresh: fresh, x: e.clientX, y: e.clientY, g: geo(), snap: snap, id: e.pointerId, mv: false, tq: e.pointerType !== 'mouse' };
      if (dg.tq) { clearTimeout(segura); segura = setTimeout(function () { if (!dg || dg.mv) return; solta = true; mouseAt = Date.now() + 1e5; apaga(dg.j0); try { navigator.vibrate(12); } catch (x) { /* ok */ } }, 450); }
      el.classList.add('dg'); try { grid.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
    });
    grid.addEventListener('pointermove', function (e) {
      if (ehTab()) { tabMove(e); return; }
      if (pn && e.pointerId === pn.id) {
        var q = at(e), s = q.j < pn.j ? -1 : 1, x, m0 = pn.m === null ? q.m : pn.m; if (q.j === pn.j && q.m === pn.m) return;
        var i0 = rows.indexOf(m0), i1 = rows.indexOf(q.m), d = Math.abs(q.j - pn.j);
        if (!d) stroke(q.j, q.m); for (x = 1; x <= d; x++) stroke(pn.j + s * x, rows[Math.round(i0 + (i1 - i0) * x / d)]);
        pn.j = q.j; paint(); return;
      }
      if (!dg || e.pointerId !== dg.id) return;
      var dx = e.clientX - dg.x, dy = e.clientY - dg.y;
      if (!dg.mv) { if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return; dg.mv = true; }
      if (dg.esq) {
        /* borda esquerda: o fim fica parado e o começo anda, sem cair na casa de outra nota */
        var ini = Math.max(0, Math.min(dg.fim - 1, Math.floor((e.clientX - dg.g.x) / dg.g.w))), ob = dg.snap, me = ob[dg.j0], q1;
        for (q1 = dg.j0 - 1; q1 >= ini; q1--) if (ob[q1] && ob[q1].m === me.m) { ini = q1 + 1; break; }
        while (ini < dg.j0 && ob[ini]) ini++; while (ini > dg.j0 && ob[ini]) ini--;
        if (ini === dg.j) return; var oo = JSON.parse(JSON.stringify(ob)); delete oo[dg.j0]; oo[ini] = { m: me.m, l: dg.fim - ini }; if (me.v) oo[ini].v = me.v; poe(oo); tam(ini, dg.fim - ini); dg.j = ini; paint(); return;
      }
      if (dg.size) {
        var L = Math.max(1, Math.min(vai(dg.j), Math.floor((e.clientX - dg.g.x) / dg.g.w) - dg.j + 1)), nt = dMl()[k0() + dg.j];
        if (dg.fresh && L === 1 && Math.abs(dx) < dg.g.w * 0.6) return;
        if (nt && nt.l !== L) { tam(dg.j, L); paint(); }
        return;
      }
      var nj = Math.max(0, Math.min(n - 1, dg.j0 + Math.round(dx / dg.g.w))), nm = rows[Math.max(0, Math.min(rows.length - 1, rows.indexOf(dg.m0) + Math.round(dy / dg.g.h)))];
      if (nj === dg.j && nm === dg.m) return;
      var o = JSON.parse(JSON.stringify(dg.snap)), nn = o[dg.j0]; delete o[dg.j0]; o[nj] = { m: nm, l: nn.l }; if (nn.o) o[nj].o = 1; if (nn.v) o[nj].v = nn.v; poe(o);
      if (nm !== dg.m) hear(nm); dg.j = nj; dg.m = nm; paint();
    });
    function up(e, cancel) {
      if (ehTab()) { tabSobe(e, cancel); return; }
      clearTimeout(segura); if (solta) { solta = false; mouseAt = Date.now(); return; }
      if (pn && e.pointerId === pn.id) { if (cancel) poe(pn.snap); pn = null; mouseAt = Date.now(); drSave(); paint(); return; }
      if (!dg || e.pointerId !== dg.id) return;
      var d = dg; dg = null; d.el.classList.remove('dg');
      if (cancel) poe(d.snap); else if (!d.mv && !d.size) delete dMl()[k0() + d.j0];
      drSave(); paint(); mouseAt = Date.now();
    }
    grid.addEventListener('pointerup', function (e) { up(e, false); }); grid.addEventListener('pointercancel', function (e) { up(e, true); });
    /* toque no celular e teclado: o arrasto fica livre para rolar a grade */
    grid.addEventListener('click', function (e) {
      var tn = e.target.closest('.tb-n'); if (tn) { if (e.detail && !REC.pv && !tn.classList.contains('lig')) return; hear(+tn.dataset.m, true); rlAcende(tn, 380, true); return; }
      if (e.target.closest('.rl-n')) return;
      if (Date.now() - mouseAt < 60) return;
      var c = e.target.closest('.rl-c'), no = e.target.closest('.rl-no');
      if (c) { add(+c.dataset.j, +c.dataset.m); drSave(); paint(); if (e.detail === 0) noteEl(c.dataset.j).focus(); }
      else if (no && e.detail === 0) { delete dMl()[k0() + +no.dataset.j]; drSave(); paint(); }
    });
    rlTeclas(grid, function (k) { hear(+k.dataset.m, true); });
    grid.addEventListener('keydown', function (e) {
      var t = e.target, ar = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], j, m, x, ml = dMl();
      if (t.classList.contains('tb-cu')) { tabTecla(e); return; }
      if (t.classList.contains('rl-c') && ar) { e.preventDefault(); x = grid.querySelector('.rl-c[data-j="' + (+t.dataset.j + ar[0]) + '"][data-m="' + rows[rows.indexOf(+t.dataset.m) - ar[1]] + '"]'); if (x) { t.tabIndex = -1; x.tabIndex = 0; x.focus(); } return; }
      if (!t.classList.contains('rl-no')) return;
      j = +t.dataset.j; x = ml[k0() + j]; if (!x) return;
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); delete ml[k0() + j]; drSave(); paint(); return; }
      if (!ar) return; e.preventDefault();
      if (e.shiftKey && ar[0]) tam(j, Math.max(1, Math.min(vai(j), +t.dataset.l + ar[0])));
      else if (ar[0]) { if (j + ar[0] < 0 || j + ar[0] >= n || ml[k0() + j + ar[0]]) return; delete ml[k0() + j]; j += ar[0]; ml[k0() + j] = x; }
      else { m = rows[rows.indexOf(x.m) - ar[1]]; if (m === undefined) return; x.m = m; hear(m); }
      drSave(); paint(); x = noteEl(j); if (x) x.focus();
    });
  dRoll.vis = function (k) {
    grid.querySelectorAll('.now').forEach(function (x) { x.classList.remove('now'); }); if (!linha) linha = rlLinha(grid, wr); if (k < 0 || k < k0() || k >= k0() + n) { linha(-1); rlSoam(grid, []); return; } linha(k - k0());
    var j = k - k0(); grid.querySelectorAll('.rl-h[data-j="' + j + '"]').forEach(function (x) { x.classList.add('now'); });
    var soa = []; grid.querySelectorAll('.rl-no:not(.old), .tb-n, .rl-fb').forEach(function (x) { if (+x.dataset.j <= j && j < +x.dataset.j + +x.dataset.l) { x.classList.add('now'); if (x.dataset.m && drAudible('ml')) soa.push(['m', x.dataset.m, +x.dataset.j === j]); } });
    grid.querySelectorAll('.rl-no.gh').forEach(function (x) { if (j < +x.dataset.gl && drAudible('ml')) soa.push(['m', x.dataset.gm, false]); });
    rlSoam(grid, soa);
  };
  dRoll.end = function () { dRoll.on = false; playUI(); dRoll.vis(-1); };
  dRoll.muda = function () { if (!dg && !pn && grid.isConnected && grid.classList.contains('tab') !== ehTab()) { fit(); build(); show(); } };
    fit(); build(); playUI(); setTimeout(show, 0);
  }, function (row) { var d = drOkBtn(); d.addEventListener('click', drBoxClose); row.appendChild(d); });
}
/* fechar o editor para o que ele estava tocando */
(function () { var f = drBoxClose; drBoxClose = function () { tvFecha(); recVzPara(); if (dRoll.on) Dru.stop(); REC.pv = null; REC.ed = null; KN.r = KN.box = null; KN.ap = -1; dRoll.vis = dRoll.end = dRoll.muda = null; return f.apply(this, arguments); }; })();
try { var hcv = JSON.parse(localStorage.getItem('fretta_hc') || 'null'); if (hcv) { if (HC[hcv.st]) dHc.st = hcv.st; if (hcv.T >= 0 && hcv.T < 12) dHc.T = hcv.T | 0; if (hcv.mode === 'min') dHc.mode = 'min'; if ([0.5, 1, 2].indexOf(hcv.rit) >= 0) dHc.rit = hcv.rit; dHc.rico = hcv.rico === true; } } catch (e) { /* ok */ }
function drHcBox() {
  var D = S.dr, M = DM[D.m], n = M.n, P = drPartNow(), a = P.a, z = P.z, sel = -1, trv = {}, base = {}, u0 = drH.u.length, rp0 = null, pBtn, uBtn, cs, inf, ac, sT, mB, rB, cB, kB, dica, mais;
  /* o tom de partida é o dos acordes que já estão na grade */
  function ks() { return Object.keys(D.chords).map(Number).filter(function (k) { return k >= a * n && k < z * n; }).sort(function (x, y) { return x - y; }); }
  var K0 = ks().length ? drKeyNow() : null; if (K0) { dHc.T = K0.T; dHc.mode = K0.mode === 'maj' ? 'maj' : 'min'; }
  function de(k) { var q = D.chords[k].split(':'); return [((+q[0] - dHc.T) % 12 + 12) % 12, q[1], q.length > 2 ? ((+q[2] - dHc.T) % 12 + 12) % 12 : null]; }
  function nome(k) { var q = D.chords[k].split(':'); return { r: degRoot(LIG.cadKeySym(dHc.T, dHc.mode), +q[0], q[1]).sym, s: QUALITY_BY_ID[q[1]].sfx }; }
  function onde(k) { var j = k % n; return drMulti() || z - a > 1 ? 'Compasso ' + drBarNo(Math.floor(k / n)) + (j ? ', tempo ' + drCount(j, M) : '') : 'Tempo ' + drCount(j, M); }
  function grava() { hcTom(); drChordPaint(); drSave(); pinta(); }
  function gera() {
    var c = hcCasas(a, z, dHc.rit), t = {}, ls; c.forEach(function (k, i) { if (trv[k] && D.chords[k]) t[i] = de(k); });
    Object.keys(trv).forEach(function (k) { if (c.indexOf(+k) < 0) delete trv[k]; });
    ls = hcGera(dHc.st, dHc.mode, c.length, true, t, ks().map(function (k) { return de(k)[0]; }).join()); base = {};
    c.forEach(function (k, i) { base[k] = ls[i]; }); hcPoe(a, z, c, ls.map(function (x, i) { return t[i] || [x[0], hcQ(x[1], dHc.st, dHc.rico)]; })); if (c.indexOf(sel) < 0) sel = -1; grava();
  }
  /* simples ou ricos: a mesma progressão, só muda o tipo do acorde. Sem o acorde de origem, a sétima natural do grau */
  function cor() {
    ks().forEach(function (k) {
      if (trv[k]) return; var c = de(k), q = c[1], o = base[k];
      if (!dHc.rico) q = hcQ(q, dHc.st, false); else if (o && o[0] === c[0] && hcQ(o[1], dHc.st, false) === q) q = o[1];
      else if (dHc.st === 'blues') q = { maj: '7', '7': '9', min: 'm7' }[q] || q; else q = { maj: c[0] === 7 ? '7' : 'maj7', min: 'm7', dim: 'm7b5' }[q] || q;
      D.chords[k] = drVal((c[0] + dHc.T) % 12, q, c[2] === null ? null : (c[2] + dHc.T) % 12);
    }); if (ks().length) grava(); else gera();
  }
  function ouve(k) { if (Dru.isOn()) return; try { ctxOk(); sampStop(); sampWarm(D.ci); drChordPlay(D.chords[k], AC.c.currentTime + 0.03, 1.4, 0.55, k); } catch (e) { /* ok */ } }
  function trocaTom(T) {
    var d = (T - dHc.T + 12) % 12; dHc.T = T; hcSave(); if (!d || !ks().length) { pinta(); return; }
    ks().forEach(function (k) { var q = D.chords[k].split(':'); D.chords[k] = drVal((+q[0] + d) % 12, q[1], q.length > 2 ? (+q[2] + d) % 12 : null); }); grava();
  }
  function pinta() {
    var l = ks(); cs.textContent = ''; if (l.indexOf(sel) < 0) sel = -1;
    cs.classList.toggle('vz', !l.length); inf.parentNode.hidden = !l.length;
    if (!l.length) cs.appendChild(hx('p', '', 'Escolha um clima e a progressão aparece aqui.'));
    l.forEach(function (k) {
      var c = de(k), y = nome(k), b = hx('button', 'hc-c', ''), h = hx('span', 'hc-n', ''); b.type = 'button'; b.dataset.k = k; b.style.setProperty('--fh', hcFn(c[0], c[1], dHc.mode)); b.setAttribute('aria-pressed', String(k === sel));
      h.appendChild(hx('b', '', y.r)); h.appendChild(hx('i', '', y.s)); b.appendChild(h); b.appendChild(hx('span', 'hc-g', hcRom(c[0], c[1])));
      if (k % n === 0) b.dataset.b = drBarNo(k / n);
      if (trv[k]) { b.classList.add('tv'); b.insertAdjacentHTML('beforeend', HC_CAD); }
      b.setAttribute('aria-label', y.r + y.s + ', ' + onde(k) + (trv[k] ? ', travado' : '')); b.addEventListener('click', function () { sel = k; ouve(k); pinta(); var f = cs.querySelector('[data-k="' + k + '"]'); if (f) f.focus(); }); cs.appendChild(b);
    });
    var y1 = sel >= 0 ? nome(sel) : null; inf.textContent = y1 ? y1.r + y1.s + ' · ' + onde(sel) : l.length ? 'Toque num acorde para ouvir, trocar ou travar.' : '';
    ac.hidden = sel < 0; if (sel >= 0) { ac.children[1].setAttribute('aria-pressed', String(!!trv[sel])); ac.children[1].lastChild.textContent = trv[sel] ? 'Travado' : 'Travar'; ac.children[0].disabled = !!trv[sel]; }
    sT.value = dHc.T; uBtn.disabled = drH.u.length <= u0; pBtn.disabled = !l.length;
    cB.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === dHc.st)); });
    dica.textContent = HC[dHc.st].d + '.' + (Object.keys(dMl()).length ? ' A melodia já escrita não muda: gere outra se ela não combinar.' : '');
    mais.hidden = z - a >= 4 || 4 % (z - a) !== 0 || D.bars + 4 - (z - a) > DR_MAXB;
  }
  function nomesTom() { [].forEach.call(sT.options, function (o) { o.textContent = LIG.cadKeySym(+o.value, dHc.mode); }); sT.value = dHc.T; }
  function playUI() { pBtn.setAttribute('aria-pressed', String(Dru.isOn())); pBtn.lastChild.textContent = Dru.isOn() ? 'Parar' : 'Ouvir'; }
  function play() {
    if (Dru.isOn()) { Dru.stop(); return; }
    LIG.hearStop(); if (LIG.Met.isOn()) LIG.Met.stop(); if (LIG.Rit.isOn()) LIG.Rit.stop();
    rp0 = { s: dRoll.solo }; dRoll.rg = { b: a, q: z - a, tudo: true }; D.page = a; D.pre_n = 0; dRoll.on = true; dRoll.ln = 'ch'; dRoll.solo = dHc.solo; sampWarm(D.ci); Dru.start(); playUI();
  }
  drBox('Acordes', ' ', function (bx) {
    bx.classList.add('wide', 'deck', 'roll', 'hc'); dica = bx.querySelector('.sub');
    bx.querySelector('h3').insertAdjacentHTML('afterbegin', '<svg class="rl-tt" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="4.500" width="17" height="15" rx="2.500"/><path d="M9.200 4.500v15M14.800 4.500v15M7.700 4.500v8.500h3V4.500M13.300 4.500v8.500h3V4.500"/></svg>');
    var tls = hx('div', 'rl-tools'), bar = hx('div', 'rl-bar'); bx.appendChild(tls); tls.appendChild(bar);
    pBtn = rlBtn('play', RL_PLAY, 'Ouvir', 'Ouvir a progressão em repetição', play); var lf = hx('div', 'rl-lf');
    var so = rlBtn('tg rl-so', rlIc('solo'), 'Só os acordes', 'Só os acordes: tocar sem baixo, melodia e bateria', function () { dHc.solo = !dHc.solo; if (dRoll.on) dRoll.solo = dHc.solo; so.setAttribute('aria-pressed', String(dHc.solo)); }); so.setAttribute('aria-pressed', String(dHc.solo)); lf.appendChild(so);
    kB = hx('div', 'rl-g2 hc-k'); sT = hx('select', ''); sT.setAttribute('aria-label', 'Tom'); sT.title = 'Trocar o tom transpõe a progressão';
    for (var i = 0; i < 12; i++) { var o = hx('option', '', ''); o.value = i; sT.appendChild(o); } sT.addEventListener('change', function () { trocaTom(+sT.value); });
    var lb = hx('label', '', 'Tom'); lb.appendChild(sT); kB.appendChild(lb); lf.appendChild(kB);
    function seg(cls, lbl, its, cur, fn) { var g = rlSeg(cls, lbl, its.map(function (x) { return [x[0], x[1], 'l1', x[2]]; }), cur, fn); g.querySelectorAll('svg').forEach(function (s) { s.remove(); }); return g; }
    mB = seg('hc-m', 'Modo', [['maj', 'Maior', 'Tom maior'], ['min', 'Menor', 'Tom menor']], dHc.mode, function (v) { if (v === dHc.mode) return; dHc.mode = v; hcSave(); nomesTom(); gera(); }); lf.appendChild(mB);
    lf.appendChild(hx('span', 'rl-sp', ''));
    lf.appendChild(rlBtn('ic rl-ic2', rlIc('knob'), '', 'Ajustar o som dos acordes', function () { if (dRoll.on) Dru.stop(); if (S.dr.ci === 'guitar') drChInstBox(); else sndBox('ch', drHcBox); }));
    uBtn = rlBtn('ic rl-ic2', rlIc('undo'), '', 'Desfazer', function () { if (drH.u.length <= u0) return; var p = dRoll.on; if (p) Dru.stop(); drHistGo(drH.u, drH.r); D = S.dr; pinta(); if (p) play(); }); lf.appendChild(uBtn); bar.appendChild(lf); rlTp(bar, [pBtn]);
    cB = hx('div', 'hc-s'); cB.setAttribute('role', 'group'); cB.setAttribute('aria-label', 'Clima');
    Object.keys(HC).forEach(function (id) { var b = hx('button', 'rl-b', HC[id].n); b.type = 'button'; b.dataset.v = id; b.title = HC[id].d; b.addEventListener('click', function () { dHc.st = id; hcSave(); gera(); }); cB.appendChild(b); }); bx.appendChild(cB);
    var op = hx('div', 'rl-bar hc-o');
    rB = seg('', 'Trocas de acorde', [[0.5, '1 a cada 2', 'Um acorde a cada dois compassos'], [1, '1 por compasso', 'Um acorde por compasso'], [2, '2 por compasso', 'Dois acordes por compasso']], dHc.rit, function (v) { dHc.rit = v; hcSave(); gera(); }); op.appendChild(rB);
    op.appendChild(seg('', 'Tipo dos acordes', [[false, 'Simples', 'Tríades'], [true, 'Ricos', 'Com sétimas e nonas']], dHc.rico, function (v) { dHc.rico = v; hcSave(); cor(); }));
    op.appendChild(hx('span', 'rl-sp', '')); op.appendChild(rlBtn('go2', rlIc('gen'), 'Gerar outra', 'Gerar outra progressão; os acordes travados ficam', gera)); bx.appendChild(op);
    cs = hx('div', 'hc-g4'); cs.dataset.noswipe = ''; bx.appendChild(cs);
    var pe = hx('div', 'hc-p'); inf = hx('p', '', ''); inf.setAttribute('aria-live', 'polite'); ac = hx('div', 'hc-a');
    ac.appendChild(rlBtn('', rlIc('vary'), 'Trocar', 'Trocar só este acorde', function () {
      var l = ks(), i = l.indexOf(sel); if (i < 0) return; var ci = l.length > 1, c = hcTroca(dHc.st, dHc.mode, dHc.rico, ci ? de(l[(i + l.length - 1) % l.length]) : null, de(sel), ci ? de(l[(i + 1) % l.length]) : null);
      D.chords[sel] = (c[0] + dHc.T) % 12 + ':' + c[1]; delete D.cx[sel]; ouve(sel); grava();
    }));
    ac.appendChild(rlBtn('tg2', HC_CAD, 'Travar', 'Travar: este acorde não muda ao gerar outra', function () { if (trv[sel]) delete trv[sel]; else trv[sel] = 1; pinta(); }));
    ac.appendChild(rlBtn('', stIc('edt'), 'Editar', 'Abrir a janela do acorde: nota, tipo, força e ritmo', function () { drChordBox(sel); }));
    pe.appendChild(inf); pe.appendChild(ac); bx.appendChild(pe);
    var leg = hx('div', 'hc-l'); [['Tônica: repouso', 150], ['Subdominante: caminho', 250], ['Dominante: tensão', 50]].forEach(function (x) { var e = hx('span', '', x[0]); e.style.setProperty('--fh', x[1]); leg.appendChild(e); }); bx.appendChild(leg);
    mais = hx('div', 'hc-x'); mais.appendChild(hx('p', '', 'Com quatro compassos cabe uma frase inteira.'));
    mais.appendChild(rlBtn('', rlIc('dbl'), 'Usar 4 compassos', 'Repetir a batida até completar quatro compassos', function () { var ls = [], i; for (i = z - a; i < 4; i++) ls.push(a + i % (z - a)); if (dRoll.on) Dru.stop(); drInsAt(z, ls, P.i); P = drPartOf(a); z = P.z; D.page = a; LIG.drPage(); trv = {}; gera(); })); bx.appendChild(mais);
    nomesTom();
    dRoll.vis = function (k) {
      cs.querySelectorAll('.now').forEach(function (x) { x.classList.remove('now'); }); if (k < 0) return;
      var u = null; ks().forEach(function (x) { if (x <= k) u = x; }); var e = u === null ? null : cs.querySelector('[data-k="' + u + '"]'); if (e) e.classList.add('now');
    };
    dRoll.end = function () { if (rp0) { dRoll.solo = rp0.s; rp0 = null; } dRoll.on = false; playUI(); dRoll.vis(-1); };
    pinta(); playUI();
  }, function (row) { var d = drOkBtn(); d.addEventListener('click', drBoxClose); row.appendChild(d); });
}
/* faixas extras da grade: pad e melodia, num botão ao lado das partes */
var dTrk = null;
function drAdvPaint() {
  if (!dTrk || !dTrk.isConnected) return;
  [['pd', S.dr.pd], ['ml', S.dr.mo]].forEach(function (x) { var r = dTrk.querySelector('.' + x[0]), ed = r.querySelector('.rl-b'); r.querySelector('.sw').setAttribute('aria-pressed', String(!!x[1])); if (ed) ed.hidden = !x[1]; });
}
function drTrkBox() {
  drBox('Faixas', 'Crie acordes, baixo e melodia, ou ligue linhas a mais na grade.', function (bx) {
    bx.classList.add('wide', 'deck'); var w = dTrk = hx('div', 'trk');
    var ra = hx('div', 'trk-r ac'), ta = hx('div', '', ''); ra.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="4.500" width="17" height="15" rx="2.500"/><path d="M9.200 4.500v15M14.800 4.500v15M7.700 4.500v8.500h3V4.500M13.300 4.500v8.500h3V4.500"/></svg>';
    ta.appendChild(hx('h4', '', 'Acordes')); ta.appendChild(hx('p', '', 'Gere uma progressão por tom e clima. Baixo e pad acompanham sozinhos.')); ra.appendChild(ta); ra.appendChild(rlBtn('', stIc('edt'), 'Criar acordes', '', drHcBox)); w.appendChild(ra);
    [['pd', 'Pad', 'Notas longas que seguem os acordes.', '<path d="M3 8h18M3 12h12M3 16h18"/>', function () { drPadSet(!S.dr.pd); }], ['ml', 'Melodia', 'Uma linha de notas gerada com um toque ou escrita por você.', '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>', function () { drMlSet(!S.dr.mo); }]].forEach(function (x) {
      var r = hx('div', 'trk-r ' + x[0]), sw = hx('button', 'b tgl sw', ''), tx = hx('div', '', ''); sw.type = 'button'; sw.setAttribute('aria-label', x[1]); r.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + x[3] + '</svg>';
      tx.appendChild(hx('h4', '', x[1])); tx.appendChild(hx('p', '', x[2])); r.appendChild(tx); r.appendChild(sw); sw.addEventListener('click', x[4]);
      if (x[0] === 'ml') r.appendChild(rlBtn('', stIc('edt'), 'Criar melodia', '', function () { drRollBox(S.dr.page || 0); }));
      w.appendChild(r);
    });
    var rb = hx('div', 'trk-r bx'), tb = hx('div', '', ''); rb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.500 3.500l-9 9M18.500 3l2.500 2.500M12.800 10.500c-1.500-1.200-3.200-1-4.200.2-.8 1-1.800 1.300-3 1.600-2.600.7-3.400 3.700-1.500 5.700 1.900 2 5 1.300 5.800-1.300.4-1.200.8-2.100 1.800-2.800 1.200-.9 1.700-2.200 1.100-3.400z"/></svg>';
    tb.appendChild(hx('h4', '', 'Baixo')); tb.appendChild(hx('p', '', 'Gere uma linha pronta a partir dos acordes: caminhando, reto, bossa, funk ou junto com o bumbo.')); rb.appendChild(tb);
    rb.appendChild(rlBtn('', stIc('edt'), 'Criar baixo', '', function () { drBsBox(S.dr.page || 0); })); w.appendChild(rb);
    bx.appendChild(w); setTimeout(drAdvPaint, 0);
  }, function (row) { var d = drOkBtn(); d.addEventListener('click', drBoxClose); row.appendChild(d); });
}
(function () { var f = drChordPaint; drChordPaint = function () { var r = f.apply(this, arguments); mlPaint(); return r; }; })();
function drBuild() {
  var D = S.dr, M = DM[D.m], tot = drTot(), host = $('d-grid'), k;
  host.textContent = ''; host.style.setProperty('--n', DM[D.m].n);
  dCols = []; dHead = []; DV.dCell = {}; DV.dPrev = -1;
  for (k = 0; k < tot; k++) dCols[k] = [];
  host.appendChild(drAllHead());
  for (k = 0; k < tot; k++) {
    var j = k % M.n, hd = hx('span', 'dr-h' + (drG0(j) ? ' beat' : '') + (D.bars > 1 && j === 0 && k > 0 ? ' bar0' : ''), drCount(j, M));
    host.appendChild(hd); dHead[k] = hd; dCols[k].push(hd);
  }
  var cl = hx('button', 'dr-lw dr-cl', ''); cl.type = 'button'; cl.id = 'd-chi'; cl.dataset.l = 'ch'; cl.title = 'Clique: escolher o instrumento. Botão direito (ou segurar): mudo e solo.'; cl.classList.toggle('mute', !drAudible('ch')); cl.setAttribute('aria-label', 'Instrumento dos acordes'); host.appendChild(drLwWrap(cl, 'ch', 'Acordes')); drChInstLbl();
  DV.dChord = {}; DV.dBassEl = {};
  for (k = 0; k < tot; k++) {
    var cc = document.createElement('button'); cc.type = 'button'; cc.className = 'dr-ch' + (D.bars > 1 && k % M.n === 0 && k > 0 ? ' bar0' : '');
    cc.dataset.k = k; cc.setAttribute('aria-label', 'Acorde no tempo ' + drCount(k % M.n, M) + (D.bars > 1 ? ', compasso ' + drBarL(Math.floor(k / M.n)) : ''));
    host.appendChild(cc); DV.dChord[k] = cc; dCols[k].push(cc);
  }
  drChordPaint();
  if (dPdOn()) drPadRow(host, tot, M);
  if (dMlOn()) drMlRow(host, tot, M);
  var bl = hx('button', 'dr-lw dr-bl' + (drAudible('bs') ? '' : ' mute'), ''); bl.type = 'button'; bl.dataset.l = 'bs'; bl.setAttribute('aria-label', 'Baixo: ajustes'); bl.appendChild(hx('span', 'n', 'Baixo')); bl.appendChild(hx('span', 'v', bsInst(S.dr.bi).short)); bl.title = 'Clique: ajustes do baixo. Botão direito (ou segurar): mudo e solo.'; host.appendChild(drLwWrap(bl, 'bs', 'Baixo'));
  DV.dBassEl = {};
  for (k = 0; k < tot; k++) {
    var bc = document.createElement('button'); bc.type = 'button'; bc.className = 'dr-bs' + (D.bars > 1 && k % M.n === 0 && k > 0 ? ' bar0' : '');
    bc.dataset.k = k; bc.title = 'Clique: tônica. Botão direito ou segurar: notas, corte, pausa e figuras.'; bc.setAttribute('aria-label', 'Baixo no tempo ' + drCount(k % M.n, M) + (D.bars > 1 ? ', compasso ' + drBarL(Math.floor(k / M.n)) : ''));
    host.appendChild(bc); DV.dBassEl[k] = bc; dCols[k].push(bc);
  }
  drBassPaint();
  DRL.forEach(function (L) {
    if (!drShow(L)) return;
    var lb = hx('button', 'dr-lw dr-lb' + (drAudible(L.id) ? '' : ' mute'), ''); lb.type = 'button'; lb.dataset.l = L.id; lb.setAttribute('aria-label', 'Ouvir ' + L.n); lb.appendChild(drIcnSpan(L.id)); lb.appendChild(hx('span', 'n', L.n));
    host.appendChild(drLwWrap(lb, L.id, L.n));
    var row = drRow(L.id); DV.dCell[L.id] = [];
    for (k = 0; k < tot; k++) {
      var j2 = k % M.n, c = document.createElement('button'); c.type = 'button';
      c.className = 'dr-k' + (drGi(j2) % 2 ? ' alt' : '') + (D.bars > 1 && j2 === 0 && k > 0 ? ' bar0' : '');
      c.dataset.l = L.id; c.dataset.k = k; c.dataset.v = DVAL[row.charAt(k)] || '0';
      c.setAttribute('aria-label', L.n + ', tempo ' + (drQ8(D.m) ? j2 + 1 : Math.floor(j2 / M.sp) + 1) + (D.bars > 1 ? ', compasso ' + drBarL(Math.floor(k / M.n)) : '') + (!drQ8(D.m) && j2 % M.sp ? ', ' + drCount(j2, M) : ''));
      var fb = D.fl[Math.floor(k / M.n)], fz = fb && j2 >= M.n - drFlLen(fb.z);
      if (fz) { c.classList.add('fl'); c.dataset.v = DVAL[drAt(L.id, k, fb, false).ch] || '0'; c.title = 'Virada: clique para trocar'; }
      host.appendChild(c); DV.dCell[L.id][k] = c; dCols[k].push(c);
    }
    Object.keys((D.sub && D.sub[L.id]) || {}).forEach(function (k0) { if (!DV.dCell[L.id][k0] || !DV.dCell[L.id][k0].classList.contains('fl')) drSubPaint(L.id, +k0); });
  });
  LIG.drPage();
}
function drCycle(c) {
  if (c.classList.contains('fl')) { drFlBox(Math.floor(+c.dataset.k / DM[S.dr.m].n)); return; }
  var id = c.dataset.l, k = +c.dataset.k, row = drRow(id), ch = DNEXT[row.charAt(k)] || 'x';
  S.dr.rows[id] = row.substr(0, k) + ch + row.substr(k + 1);
  c.dataset.v = DVAL[ch];
  if (ch !== '.') { drWarm(false); if (!Dru.isOn()) { var L = DRL.filter(function (x) { return x.id === id; })[0]; try { ctxOk(); auDrums().gain.value = 0.9; drHit(L, ch, AC.c.currentTime + 0.01, 0.9); } catch (e) { /* ok */ } } }
  drSave(); LIG.drSrc();
}
/* menu rápido: mudo e solo de qualquer linha (acordes e baixo incluídos) */
var dQm = null, dLbHold = false, dLbTm = null;
function drQmClose() {
  if (!dQm) return;
  dQm.remove(); dQm = null;
  document.removeEventListener('pointerdown', drQmOut, true); document.removeEventListener('keydown', drQmKey, true);
}
function drQmOut(e) { if (dQm && !dQm.contains(e.target)) drQmClose(); }
function drQmKey(e) { if (e.key === 'Escape') drQmClose(); }
function drAllHead() {
  var w = hx('div', 'dr-lw dr-lwrap dr-hall'), m = hx('button', 'b dr-mb dr-lctl all-m', 'M'), so = hx('button', 'b dr-mb dr-lctl all-s', 'S');
  m.type = so.type = 'button';
  m.addEventListener('click', function () { var on = !drAllIds().every(function (id) { return S.dr.mute[id]; }); drAllIds().forEach(function (id) { S.dr.mute[id] = on; }); drMixLbl(); drSave(); drMixBuild(); });
  so.addEventListener('click', function () {
    var cur = drAllIds().filter(function (id) { return S.dr.solo[id]; });
    if (cur.length) { S.dr.lastSolo = cur; S.dr.solo = {}; } else (S.dr.lastSolo || []).forEach(function (id) { S.dr.solo[id] = true; });
    drMixLbl(); drMixBuild();
  });
  w.appendChild(hx('span', 'sp')); w.appendChild(m); w.appendChild(so); w.appendChild(hx('span', 'gh'));
  drAllSync(w);
  return w;
}
function drAllSync(w) {
  w = w || document.querySelector('#d-grid .dr-hall'); if (!w) return;
  var m = w.querySelector('.all-m'), so = w.querySelector('.all-s'), muted = drAllIds().every(function (id) { return S.dr.mute[id]; }), soloed = drAllIds().some(function (id) { return S.dr.solo[id]; });
  m.setAttribute('aria-pressed', String(muted)); m.title = muted ? 'Tirar o mudo de todas' : 'Silenciar todas'; m.setAttribute('aria-label', 'Silenciar todas as linhas');
  so.setAttribute('aria-pressed', String(soloed)); so.disabled = !soloed && !(S.dr.lastSolo || []).length;
  so.title = soloed ? 'Tirar o solo de todas' : so.disabled ? 'Marque o S de uma linha para usar o solo' : 'Voltar o último solo'; so.setAttribute('aria-label', 'Tocar só: ' + so.title);
}
function drLwWrap(el, id, name) {
  var w = hx('div', 'dr-lw dr-lwrap'); el.classList.remove('dr-lw'); w.dataset.id = id; w.appendChild(el);
  var m = hx('button', 'b dr-mb dr-lctl', 'M'), so = hx('button', 'b dr-mb dr-lctl', 'S'), ou = hx('button', 'b dr-mb dr-ou dr-lctl', ''); ou.innerHTML = ICO_OU;
  m.type = 'button'; so.type = 'button'; ou.type = 'button';
  m.title = 'Silenciar'; m.setAttribute('aria-label', 'Silenciar ' + name); m.setAttribute('aria-pressed', String(!!S.dr.mute[id]));
  so.title = 'Tocar só esta'; so.setAttribute('aria-label', 'Tocar só ' + name); so.setAttribute('aria-pressed', String(!!S.dr.solo[id]));
  ou.title = 'Ouvir'; ou.setAttribute('aria-label', 'Ouvir ' + name);
  m.addEventListener('click', function () { S.dr.mute[id] = !S.dr.mute[id]; m.setAttribute('aria-pressed', String(!!S.dr.mute[id])); drMixLbl(); drSave(); drMixBuild(); });
  so.addEventListener('click', function () { S.dr.solo[id] = !S.dr.solo[id]; so.setAttribute('aria-pressed', String(!!S.dr.solo[id])); drMixLbl(); drMixBuild(); });
  ou.addEventListener('click', function () {
    if (id === 'ch') { try { ctxOk(); sampWarm(S.dr.ci); drChordPlay('0:maj7', AC.c.currentTime + 0.02, 1.2, 0.55); } catch (e) { /* ok */ } }
    else if (id === 'bs') { try { ctxOk(); drBassHit(drBassNotes(0, 'R35'), AC.c.currentTime + 0.02, 1, 0.8); } catch (e) { /* ok */ } }
    else if (id === 'pd') drPadHear();
    else if (id === 'ml') mlHear();
    else { var L = DRL.filter(function (x) { return x.id === id; })[0]; if (L) drAudition(L); }
  });
  w.appendChild(m); w.appendChild(so); w.appendChild(ou);
  return w;
}
function drIcnKey(k) { var s = hx('span', 'dr-ic', ''); s.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + (LIG.IC[k] || '') + '</svg>'; return s; }
function drIcn24(k) { var s = hx('span', 'dr-ic', ''); s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (NICO[k] || '') + '</svg>'; return s; }
function drIcnSpan(id) { return drIcn24('d' + id); }
function drQuick(id, x, y) {
  drQmClose();
  var pop = hx('div', 'dr-qm'), m = hx('button', 'b', 'Mudo'), so = hx('button', 'b', 'Solo');
  pop.setAttribute('role', 'group'); pop.setAttribute('aria-label', 'Mudo e solo: ' + drLbName(id));
  m.type = 'button'; so.type = 'button'; m.dataset.q = 'm'; so.dataset.q = 's';
  function st() { m.setAttribute('aria-pressed', String(!!S.dr.mute[id])); so.setAttribute('aria-pressed', String(!!S.dr.solo[id])); }
  m.addEventListener('click', function () { S.dr.mute[id] = !S.dr.mute[id]; st(); drMixLbl(); drSave(); drMixBuild(); });
  so.addEventListener('click', function () { S.dr.solo[id] = !S.dr.solo[id]; st(); drMixLbl(); drMixBuild(); });
  pop.appendChild(hx('span', 't', drLbName(id))); pop.appendChild(m); pop.appendChild(so); st();
  document.body.appendChild(pop);
  var w = pop.offsetWidth, h = pop.offsetHeight;
  pop.style.left = Math.max(8, Math.min(x, window.innerWidth - w - 8)) + 'px';
  pop.style.top = Math.max(8, Math.min(y, window.innerHeight - h - 8)) + 'px';
  dQm = pop;
  document.addEventListener('pointerdown', drQmOut, true); document.addEventListener('keydown', drQmKey, true);
}
var BHOST = [];
function bassUI(host, ouvir) {
  var g = hx('div', 'bsx'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Timbre do baixo');
  BS_INSTS.forEach(function (I) {
    var b = hx('button', '', ''); b.type = 'button'; b.dataset.v = I.id; b.appendChild(hx('b', '', I.short)); b.appendChild(hx('span', '', I.d));
    b.addEventListener('click', function () {
      S.dr.bi = I.id; drSave(); bassSync(); sampThen(I.id, ouvir);
      var lb = document.querySelector('.dr-bl .v'); if (lb) lb.textContent = I.short;
    });
    g.appendChild(b);
  });
  host.appendChild(g); BHOST = BHOST.filter(function (x) { return x.isConnected; }); BHOST.push(g); bassSync(); return g;
}
function bassSync() { BHOST.forEach(function (g) { [].forEach.call(g.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === S.dr.bi)); }); }); }
function sndOuve(tk) {
  if (Dru.isOn()) return; try {
    ctxOk(); sampStop(); var t = AC.c.currentTime + 0.03;
    if (tk === 'ml') mlHear(); else if (tk === 'pd') drPadHear(); else if (tk === 'ch') drChordPlay('0:maj7', t, 1.2, 0.55); else [28, 28, 35, 40].forEach(function (m, i) { drBassHit([m], t + i * 0.24, 0.22, 0.85); });
  } catch (e) { /* ok */ }
}
/* botão que abre a janela; a guitarra tem controles próprios */
function sndBtn(tk, host, volta) {
  var b = rlBtn('snd', rlIc('knob'), 'Ajustar som', 'Brilho, ataque, soltura e mais', function () { sndBox(tk, volta); });
  function v() { b.hidden = S.dr[SN[tk][1]] === 'guitar'; } host.addEventListener('click', function () { setTimeout(v, 0); }); v(); return b;
}
function sndBox(tk, volta) {
  var id = S.dr[SN[tk][1]], syn = id === 'syn' || id === 'synb', key = tk + ':' + id, sy = S.dr.sy || (S.dr.sy = {}), P = Object.assign({}, SY_DL, syn ? SY_X : null, syGet(tk, id)), rows = {}, gr, wv, pr, tm = 0, av = [];
  if (id === 'guitar') { if (volta) volta(); return; }
  function grava(ouve) { delete P.n; sy[key] = Object.assign({}, P); syVivo(tk, P); drSave(); pinta(); if (ouve) { clearTimeout(tm); tm = setTimeout(function () { if (!drPvMudo()) sndOuve(tk); }, 60); } }
  function muda(k, v, ouve) { P[k] = v; if (syn && !(k in SY_DL)) P.p = ''; grava(ouve); }
  /* Meus timbres: o Synth vale para todas as faixas; os outros, para o mesmo instrumento */
  function meus(bx) {
    var host = hx('div', 'snd-m'), grp = syn ? 'syn' : id, chips = []; host.setAttribute('role', 'group'); host.setAttribute('aria-label', 'Meus timbres'); bx.appendChild(host);
    function ler() { try { var a = JSON.parse(localStorage.getItem('fretta_timbres') || '[]'); return Array.isArray(a) ? a.filter(function (x) { return x && typeof x.n === 'string' && x.p && typeof x.p === 'object'; }) : []; } catch (e) { return []; } }
    function por(a) { try { localStorage.setItem('fretta_timbres', JSON.stringify(a.slice(-60))); } catch (e) { /* ok */ } }
    function limpo(o) { return Object.assign({}, SY_DL, syn ? SY_X : null, syOk(id, o)); }
    function igual(o) { var x = limpo(o); return Object.keys(x).every(function (k) { return k === 'p' || k === 'lv' || k === 'lk' || x[k] === P[k]; }); }
    function marca() { chips.forEach(function (c) { c[0].setAttribute('aria-pressed', String(igual(c[1]))); }); }
    function lista() {
      host.textContent = ''; chips = [];
      ler().filter(function (x) { return x.g === grp; }).forEach(function (t) {
        var c = hx('span', 'snd-mc'), b = hx('button', 'n', ''), x = hx('button', 'x', '\u00d7'), ok = 0; b.type = x.type = 'button'; x.setAttribute('aria-label', 'Excluir ' + t.n); x.title = 'Excluir';
        b.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 3.5h9v13l-4.5-3-4.5 3z"/></svg>'; b.appendChild(hx('span', '', t.n)); b.title = 'Usar o timbre ' + t.n;
        b.addEventListener('click', function () { P = limpo(t.p); grava(true); });
        x.addEventListener('click', function () { if (!ok) { ok = 1; x.textContent = 'Excluir?'; x.classList.add('ok'); return; } por(ler().filter(function (y) { return !(y.g === grp && y.n === t.n); })); lista(); });
        x.addEventListener('blur', function () { ok = 0; x.textContent = '\u00d7'; x.classList.remove('ok'); });
        c.appendChild(b); c.appendChild(x); host.appendChild(c); chips.push([b, t.p]);
      });
      var n = hx('button', 'novo', ''); n.type = 'button'; n.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 3.5h9v13l-4.5-3-4.5 3z"/><path d="M10 6.5v4M8 8.5h4"/></svg><span>Salvar timbre</span>'; n.title = 'Guardar este ajuste com um nome'; n.addEventListener('click', nomear); host.appendChild(n); marca();
    }
    function nomear() {
      var f = hx('span', 'snd-mf'), i = document.createElement('input'), ok = hx('button', 'ok', ''), no = hx('button', 'no', ''), usados = ler().filter(function (x) { return x.g === grp; }).map(function (x) { return x.n; }), num = 1;
      while (usados.indexOf('Timbre ' + num) >= 0) num++;
      ok.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 10.5 3 3 7-7"/></svg><span>Salvar</span>';
      no.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m6 6 8 8M14 6l-8 8"/></svg>'; no.setAttribute('aria-label', 'Cancelar'); no.title = 'Cancelar';
      i.type = 'text'; i.maxLength = 24; i.value = 'Timbre ' + num; i.setAttribute('aria-label', 'Nome do timbre'); ok.type = no.type = 'button';
      function salva() { var nome = i.value.trim(); if (!nome) { i.focus(); return; } var p = Object.assign({}, P); delete p.n; delete p.lv; delete p.lk; por(ler().filter(function (x) { return !(x.g === grp && x.n === nome); }).concat({ n: nome, g: grp, p: p })); lista(); }
      ok.addEventListener('click', salva); no.addEventListener('click', lista);
      i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); salva(); } else if (e.key === 'Escape') { e.stopPropagation(); lista(); } });
      f.appendChild(i); f.appendChild(ok); f.appendChild(no); host.replaceChild(f, host.lastChild); i.focus(); i.select();
    }
    av.push(marca); lista();
  }
  /* curva do filtro: na horizontal o brilho, na vertical a ressonância */
  function curva() {
    var fc = syHz(P.c), Q = syn ? Math.pow(10, syQ(P) / 20) : 0.71, d = '', i, x, h, y;
    for (i = 0; i <= 80; i++) { x = syHz(i * 1.25) / fc; h = 1 / Math.sqrt((1 - x * x) * (1 - x * x) + x * x / Q / Q); y = 78 - 20 * Math.log10(h) * 2.500; d += (i ? 'L' : 'M') + (i * 4) + ' ' + Math.max(4, Math.min(162, y)).toFixed(1); }
    gr.querySelector('.ln').setAttribute('d', d); gr.querySelector('.ar').setAttribute('d', d + 'L320 160L0 160Z');
    var c = gr.querySelector('.pt'); c.setAttribute('cx', Math.max(9, Math.min(311, P.c * 3.2))); c.setAttribute('cy', Math.max(10, Math.min(150, 78 - 20 * Math.log10(Q) * 2.500)));
  }
  var V = { c: function (v) { return !syn ? v + '%' : v >= 100 ? 'aberto' : syHz(v) < 1000 ? Math.round(syHz(v)) + ' Hz' : (syHz(v) / 1000).toFixed(1).replace('.', ',') + ' kHz'; }, q: function (v) { return v + '%'; }, u: function (v) { return v + '%'; }, a: sndTxt, r: sndTxt, m2: function (v) { return v ? v + '%' : 'sem'; }, gl: function (v) { return v ? sndTxt(v) : 'sem'; }, dr: function (v) { return v ? v + '%' : 'sem'; }, ld: function (v) { return v + '%'; }, dl: function (v) { return v ? v + '%' : 'sem'; }, ch: function (v) { return v ? v + '%' : 'sem'; }, ph: function (v) { return v ? v + '%' : 'sem'; }, tr: function (v) { return v ? v + '%' : 'sem'; }, sl: function (v) { return v ? v + '%' : 'sem'; }, df: function (v) { return v + '%'; }, dt: function (v) { return P.db ? DL_FIG[P.db][0] : Math.round(dlMs(v)) + ' ms'; }, lr: function (v) { return P.lb ? SY_FIG[P.lb][0] : (syLr(v) < 10 ? syLr(v).toFixed(1).replace('.', ',') : Math.round(syLr(v))) + ' Hz'; } };
  /* ataque e soltura andam em escala: mais precisão nos tempos curtos */
  var MX = { a: 2000, r: 4000, gl: 1000 }; function pos(k) { if (k === 'lr' && P.lb) return Math.round((P.lb - 1) * 20); if (k === 'dt' && P.db) return Math.round((P.db - 1) * 100 / 6); return MX[k] ? Math.round(Math.sqrt(P[k] / MX[k]) * 100) : P[k]; } function val(k, x) { return MX[k] ? Math.round(MX[k] * x * x / 10000) : x; }
  function pinta() {
    curva(); Object.keys(rows).forEach(function (k) { rows[k].i.value = pos(k); rows[k].o.textContent = V[k](P[k]); rows[k].i.setAttribute('aria-valuetext', V[k](P[k])); });
    if (wv) wv.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.w === P.w)); });
    if (pr) pr.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.p === P.p)); });
    av.forEach(function (f) { f(); });
  }
  /* slice à mão: arrastar define a altura de cada casa, botão direito zera, Shift ou Selecionar marca várias */
  function sliceDes(host, figs) {
    var CHEIO = '8888888888888888', ult = P.sp || CHEIO, sel = {}, modo = false, cur = 0, ar = null;
    var bx = hx('div', 'snd-l sld'), hd = hx('div', 'sld-h'), liga = hx('button', '', 'Desenhar à mão'), ac = hx('div', 'sld-a'), bs = hx('button', '', 'Selecionar'), ba = hx('button', '', 'Apagar'), bc = hx('button', '', 'Encher');
    var g = hx('div', 'sld-g'), nu = hx('div', 'sld-n'), dica = hx('p', 'sub', '');
    [liga, bs, ba, bc].forEach(function (b) { b.type = 'button'; }); ac.appendChild(bs); ac.appendChild(ba); ac.appendChild(bc); hd.appendChild(liga); hd.appendChild(ac);
    g.tabIndex = 0; g.dataset.noswipe = ''; g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Desenho do slice: setas andam e mudam a altura, Delete apaga, Shift marca');
    for (var i = 0; i < 16; i++) { var c = hx('div', 'sld-c'); c.appendChild(document.createElement('i')); g.appendChild(c); }
    [1, 2, 3, 4].forEach(function (n) { nu.appendChild(hx('span', '', String(n))); });
    bx.appendChild(hd); bx.appendChild(g); bx.appendChild(nu); bx.appendChild(dica); host.appendChild(bx);
    dica.textContent = 'Arraste para cima ou para baixo. Botão direito corta. Shift e arraste marca várias; Delete apaga.';
    if (window.matchMedia('(pointer: coarse)').matches) dica.textContent = 'Arraste para cima ou para baixo. Para cortar várias, toque em Selecionar, marque e toque em Apagar.';
    function arr() { return (P.sp || ult).split('').map(Number); }
    function poe(a, ouve) { ult = a.join(''); if (!P.sl) P.sl = 100; muda('sp', ult, ouve); }
    function marcas() { return Object.keys(sel).map(Number); }
    function onde(e) { var r = g.getBoundingClientRect(); return { i: Math.max(0, Math.min(15, Math.floor((e.clientX - r.left) / r.width * 16))), v: Math.round(Math.max(0, Math.min(1, 1.08 - (e.clientY - r.top) / r.height * 1.16)) * 8) }; }
    function mexe(e) {
      var o = onde(e), a = arr(), i, ini = Math.min(ar.i, o.i), fim = Math.max(ar.i, o.i);
      cur = o.i;
      if (ar.t === 'sel') { sel = Object.assign({}, ar.antes); for (i = ini; i <= fim; i++) sel[i] = 1; pinta(); return; }
      /* passa por todas as casas entre a última e a atual, para um arraste rápido não pular nenhuma */
      for (i = Math.min(ar.u, o.i); i <= Math.max(ar.u, o.i); i++) a[i] = ar.t === 'del' ? 0 : o.v;
      ar.u = o.i; poe(a, false);
    }
    g.addEventListener('pointerdown', function (e) {
      e.preventDefault(); g.focus({ preventScroll: true }); var o = onde(e);
      ar = { t: e.button === 2 ? 'del' : modo || e.shiftKey ? 'sel' : 'des', i: o.i, u: o.i, antes: Object.assign({}, sel) };
      if (ar.t === 'sel' && sel[o.i] && modo) { delete sel[o.i]; ar = null; cur = o.i; pinta(); return; }
      if (ar.t === 'des') sel = {};
      try { g.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } mexe(e);
    });
    g.addEventListener('pointermove', function (e) { if (ar) mexe(e); });
    ['pointerup', 'pointercancel'].forEach(function (n) { g.addEventListener(n, function () { if (!ar) return; var t = ar.t; ar = null; if (t !== 'sel') sndOuve(tk); }); });
    g.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    function apaga() { var a = arr(), m = marcas(); (m.length ? m : [cur]).forEach(function (i) { a[i] = 0; }); sel = {}; modo = false; poe(a, true); }
    g.addEventListener('keydown', function (e) {
      var k = e.key, a = arr();
      if (k === 'ArrowLeft' || k === 'ArrowRight') { if (e.shiftKey) sel[cur] = 1; cur = (cur + (k === 'ArrowLeft' ? 15 : 1)) % 16; if (e.shiftKey) sel[cur] = 1; else sel = {}; pinta(); }
      else if (k === 'ArrowUp' || k === 'ArrowDown') { var m = marcas(); (m.length ? m : [cur]).forEach(function (i) { a[i] = Math.max(0, Math.min(8, a[i] + (k === 'ArrowUp' ? 1 : -1))); }); poe(a, true); }
      else if (k === 'Delete' || k === 'Backspace') apaga();
      else return;
      e.preventDefault(); e.stopPropagation();
    });
    liga.addEventListener('click', function () { sel = {}; modo = false; if (P.sp) { ult = P.sp; muda('sp', '', true); } else poe(ult.split('').map(Number), true); });
    bs.addEventListener('click', function () { modo = !modo; if (!modo) sel = {}; pinta(); });
    ba.addEventListener('click', apaga);
    bc.addEventListener('click', function () { var a = arr(), m = marcas(); (m.length ? m : a.map(function (x, i) { return i; })).forEach(function (i) { a[i] = 8; }); sel = {}; modo = false; poe(a, true); });
    av.push(function () {
      var on = !!P.sp, a = arr(); if (on) ult = P.sp; else { sel = {}; modo = false; }
      liga.setAttribute('aria-pressed', String(on)); bs.setAttribute('aria-pressed', String(modo)); ba.disabled = !marcas().length;
      ac.hidden = g.hidden = nu.hidden = dica.hidden = !on; figs.hidden = on;
      [].forEach.call(g.children, function (c, i) { c.firstChild.style.height = (a[i] / 8 * 100) + '%'; c.classList.toggle('sel', !!sel[i]); c.classList.toggle('cur', i === cur); });
    });
  }
  /* abas Básico, Avançado e LFO: mesma altura, uma de cada vez */
  function avanc(bx, gd) {
    var tb = hx('div', 'snd-tb'), pg = [gd], ab = 0; tb.setAttribute('role', 'tablist'); tb.setAttribute('aria-label', 'Ajustes do Synth');
    function lin(host, k, nome) {
      var l = hx('label', 'snd-s'), i = document.createElement('input'), o = hx('output', '', ''); i.type = 'range'; i.className = 'rng'; i.min = 0; i.max = 100; i.step = 1; l.appendChild(hx('span', '', nome)); l.appendChild(i); l.appendChild(o);
      i.addEventListener('input', function () { if (k === 'lr' && P.lb) muda('lb', 1 + Math.round(i.value / 20), false); else if (k === 'dt' && P.db) muda('db', 1 + Math.round(i.value * 6 / 100), false); else muda(k, val(k, +i.value), false); }); i.addEventListener('change', function () { pinta(); sndOuve(tk); }); rows[k] = { i: i, o: o }; host.appendChild(l); return l;
    }
    function seg(host, nome, its, get, set) {
      if (nome) host.appendChild(hx('h4', 'dr-sub', nome)); var g = hx('div', 'rl-g2 rl-sg snd-w'); g.style.gridTemplateColumns = 'repeat(' + its.length + ', 1fr)'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', nome || 'Opções');
      its.forEach(function (x) { var b = rlBtn('', x[2] || '', x[1], x[3] || '', function () { set(x[0]); }); b.dataset.v = x[0]; g.appendChild(b); }); host.appendChild(g);
      av.push(function () { [].forEach.call(g.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === String(get()))); }); }); return g;
    }
    function ondas() { return Object.keys(SY_W).map(function (w) { return [w, '', '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="' + SY_IC[w] + '"/></svg>', SY_W[w]]; }); }
    function dupla() { var g = hx('div', 'snd-g snd-2'), a = hx('div', 'snd-l'), b = hx('div', 'snd-l'); g.appendChild(a); g.appendChild(b); g.hidden = true; bx.appendChild(g); pg.push(g); return [a, b]; }
    if (syn) (function () {
    /* avançado */
    var d = dupla(), al;
    seg(d[0], 'Segunda onda', [['', 'Sem', '', 'Só a primeira onda']].concat(ondas()), function () { return P.m2 ? P.w2 : ''; }, function (w) { if (w) { P.w2 = w; if (!P.m2) P.m2 = 60; } else P.m2 = 0; muda('m2', P.m2, true); });
    al = seg(d[0], '', [[-12, 'Oitava abaixo'], [0, 'Igual'], [12, 'Oitava acima']], function () { return P.t2; }, function (v) { muda('t2', v, true); }); al.setAttribute('aria-label', 'Altura da segunda onda');
    var vl = lin(d[0], 'm2', 'Volume');
    seg(d[1], 'Oitava do som', [[-2, '\u22122'], [-1, '\u22121'], [0, '0'], [1, '+1'], [2, '+2']], function () { return P.oc; }, function (v) { muda('oc', v, true); });
    if (tk === 'ml' || tk === 'bs') lin(d[1], 'gl', 'Glide').title = 'A nota escorrega da anterior até a atual';
    lin(d[1], 'dr', 'Drive').title = 'Satura o som, como num amplificador';
    /* LFO */
    var f = dupla(), on, sw, ve;
    seg(f[0], 'O que balança', [['', 'Nada'], ['p', 'Altura', '', 'Vibrato'], ['f', 'Brilho', '', 'Abre e fecha o filtro'], ['v', 'Volume', '', 'Tremolo']], function () { return P.lt; }, function (v) { P.lt = v; if (v && !P.ld) P.ld = 35; muda('lt', v, true); });
    on = seg(f[0], 'Forma', ondas(), function () { return P.lw; }, function (w) { muda('lw', w, true); });
    f[1].appendChild(hx('h4', 'dr-sub', 'Movimento')); ve = lin(f[1], 'lr', 'Velocidade'); var qt = lin(f[1], 'ld', 'Quantidade');
    sw = stSw('Seguir o andamento', !!P.lb, function (v) { P.lb = v ? 4 : 0; muda('lb', P.lb, true); }); f[1].appendChild(sw);
    av.push(function () { var x = !P.lt; [on, ve, qt, sw].forEach(function (e) { e.classList.toggle('offx', x); e.inert = x; }); [al, vl].forEach(function (e) { e.classList.toggle('offx', !P.m2); e.inert = !P.m2; }); swp(sw, P.lb);
      tb.children[1].classList.toggle('tem', !!(P.m2 || P.oc || P.gl || P.dr)); tb.children[2].classList.toggle('tem', !!(P.lt && P.ld)); });
    })();
    /* delay: vale para todo timbre */
    function swp(w, v) { w.querySelector('button').setAttribute('aria-checked', String(!!v)); }
    var h = dupla(), rp, tp, s1, s2, nm = syn ? ['Básico', 'Avançado', 'LFO', 'Delay', 'Efeitos'] : ['Básico', 'Delay', 'Efeitos'];
    h[0].appendChild(hx('h4', 'dr-sub', 'Eco')); lin(h[0], 'dl', 'Volume'); rp = lin(h[0], 'df', 'Repetições'); s2 = stSw('Alternar os lados', !!P.dp, function (v) { muda('dp', v ? 1 : 0, true); }); h[0].appendChild(s2);
    h[1].appendChild(hx('h4', 'dr-sub', 'Tempo')); tp = lin(h[1], 'dt', 'Intervalo'); s1 = stSw('Seguir o andamento', !!P.db, function (v) { muda('db', v ? 4 : 0, true); }); h[1].appendChild(s1);
    av.push(function () { [rp, tp, s1, s2].forEach(function (e) { e.classList.toggle('offx', !P.dl); e.inert = !P.dl; }); swp(s1, P.db); swp(s2, P.dp); tb.children[nm.length - 2].classList.toggle('tem', !!P.dl); });
    /* efeitos: também valem para todo timbre */
    var q = dupla(), FIG = [[2, '1/2'], [3, '1/4'], [4, '1/8'], [5, '1/8 T'], [6, '1/16']];
    q[0].appendChild(hx('h4', 'dr-sub', 'Modulação')); lin(q[0], 'ch', 'Chorus').title = 'Dobra o som e abre para os lados'; lin(q[0], 'ph', 'Phaser').title = 'Varredura que gira devagar';
    q[1].appendChild(hx('h4', 'dr-sub', 'No andamento')); lin(q[1], 'tr', 'Tremolo').title = 'O volume balança com suavidade';
    var g1 = seg(q[1], '', FIG, function () { return P.tf; }, function (v) { muda('tf', v, true); }); g1.setAttribute('aria-label', 'Figura do tremolo');
    lin(q[1], 'sl', 'Slice').title = 'Corta o som em pedaços, no ritmo';
    var g2 = seg(q[1], '', FIG, function () { return P.sf; }, function (v) { muda('sf', v, true); }); g2.setAttribute('aria-label', 'Figura do slice');
    sliceDes(q[0].parentNode, g2);
    av.push(function () { [[g1, P.tr], [g2, P.sl]].forEach(function (x) { x[0].classList.toggle('offx', !x[1]); x[0].inert = !x[1]; }); tb.lastChild.classList.toggle('tem', fxTem(P)); });
    tb.style.gridTemplateColumns = 'repeat(' + nm.length + ', minmax(0, 1fr))';
    nm.forEach(function (n, i) { var b = hx('button', '', n); b.type = 'button'; b.setAttribute('role', 'tab'); b.addEventListener('click', function () { ir(i); }); tb.appendChild(b); });
    tb.addEventListener('keydown', function (e) { var q = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (q) { e.preventDefault(); ir((ab + q + nm.length) % nm.length); tb.children[ab].focus(); } });
    function ir(i) { ab = i; pg.forEach(function (g, j) { g.hidden = j !== i; }); [].forEach.call(tb.children, function (b, j) { b.setAttribute('aria-selected', String(j === i)); b.tabIndex = j === i ? 0 : -1; }); }
    bx.vai = function (i) { ir(Math.min(i, nm.length - 1)); }; bx.insertBefore(tb, gd); ir(0);
  }
  drBox(tk === 'ch' ? 'Som dos acordes' : 'Som ' + (tk === 'ml' ? 'da ' : 'do ') + SN[tk][0], (tk === 'bs' ? bsInst(id).short : chInst(id).text) + (syn ? '. Escolha um ponto de partida e ajuste ouvindo.' : '. Muda só nesta faixa.'), function (bx) {
    bx.classList.add('wide', 'deck', 'snd'); bx.classList.toggle('sy', syn);
    meus(bx);
    if (syn) {
      pr = hx('div', 'snd-p'); pr.setAttribute('role', 'group'); pr.setAttribute('aria-label', 'Sons prontos');
      /* prontos de fábrica por família; quem não traz eco nem efeito mantém os do usuário */
      [['solo', 'Solo'], ['baixo', 'Baixo'], ['teclas', 'Teclas'], ['pads', 'Pads']].forEach(function (F) {
        var lin = hx('div', 'snd-pf'), fi = hx('div', 'snd-pr'); lin.appendChild(hx('span', 'snd-pg', F[1])); lin.appendChild(fi); fi.setAttribute('role', 'group'); fi.setAttribute('aria-label', F[1]);
        Object.keys(SY_P).filter(function (k) { return SY_P[k].g === F[0]; }).forEach(function (k) {
          var b = hx('button', '', SY_P[k].b); b.type = 'button'; b.dataset.p = k; b.title = SY_P[k].n;
          /* mini sintetizador: dois botões em cima, teclas embaixo */
          b.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="1.5" y="3.5" width="17" height="13" rx="2.5"/><path d="M1.5 9h17"/><circle cx="5.5" cy="6.2" r=".7"/><circle cx="9" cy="6.2" r=".7"/><path d="M12 6.2h3.5"/><path class="pk" d="M6.5 9.8v3M10 9.8v3M13.5 9.8v3"/><path d="M6.5 13v3.5M10 13v3.5M13.5 13v3.5"/></svg>');
          b.addEventListener('click', function () { var dv = {}, traz = Object.keys(SY_DL).some(function (q) { return q in SY_P[k]; }); if (!traz) Object.keys(SY_DL).forEach(function (q) { dv[q] = P[q]; }); P = Object.assign(syPre(k), dv); grava(true); });
          fi.appendChild(b);
        });
        pr.appendChild(lin);
      }); bx.appendChild(pr);
    }
    var gd = hx('div', 'snd-g'), le = hx('div', 'snd-l'), ri = hx('div', 'snd-r'); gd.appendChild(le); gd.appendChild(ri); bx.appendChild(gd);
    gr = hx('div', 'snd-c'); gr.innerHTML = '<svg viewBox="0 0 320 160" preserveAspectRatio="none" aria-hidden="true"><path class="ar"/><path class="ln" vector-effect="non-scaling-stroke"/></svg><svg class="tp" viewBox="0 0 320 160" aria-hidden="true"><circle class="pt" r="7"/></svg><span>grave</span><span>agudo</span>';
    gr.title = syn ? 'Arraste: para os lados muda o brilho, para cima a ressonância' : 'Arraste para os lados: brilho'; gr.dataset.noswipe = ''; le.appendChild(gr);
    var ar = 0; function arr(e) { var r = gr.getBoundingClientRect(), x = Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 100), db; P.c = x; if (syn) { db = (78 - Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) * 160) / 2.500; P.q = Math.round(Math.max(0, Math.min(100, (db + 3) / 22 * 100))); P.p = ''; } grava(false); }
    gr.addEventListener('pointerdown', function (e) { if (e.button) return; e.preventDefault(); ar = 1; try { gr.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } arr(e); });
    gr.addEventListener('pointermove', function (e) { if (ar) arr(e); }); ['pointerup', 'pointercancel'].forEach(function (n) { gr.addEventListener(n, function () { if (ar) { ar = 0; sndOuve(tk); } }); });
    if (syn) {
      wv = hx('div', 'rl-g2 rl-sg snd-w'); wv.setAttribute('role', 'group'); wv.setAttribute('aria-label', 'Onda');
      Object.keys(SY_W).forEach(function (w) { var b = rlBtn('', '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="' + SY_IC[w] + '"/></svg>', '', SY_W[w], function () { muda('w', w, true); }); b.dataset.w = w; wv.appendChild(b); }); le.appendChild(wv);
    }
    (syn ? [['c', 'Brilho'], ['q', 'Ressonância'], ['a', 'Ataque'], ['r', 'Soltura'], ['u', 'Largura']] : SY_EXT[id] ? [['c', 'Brilho'], ['r', 'Soltura']] : [['c', 'Brilho'], ['a', 'Ataque'], ['r', 'Soltura']]).forEach(function (x) {
      var l = hx('label', 'snd-s'), i = document.createElement('input'), o = hx('output', '', ''); i.type = 'range'; i.className = 'rng'; i.min = 0; i.max = 100; i.step = 1; l.appendChild(hx('span', '', x[1])); l.appendChild(i); l.appendChild(o);
      i.addEventListener('input', function () { muda(x[0], val(x[0], +i.value), false); }); i.addEventListener('change', function () { sndOuve(tk); }); rows[x[0]] = { i: i, o: o }; ri.appendChild(l);
    });
    avanc(bx, gd);
    Object.keys(rows).forEach(function (k) { rows[k].i.dataset.map = 'snd:' + tk + ':' + k; });
    knLiga(bx, ['c', 'q', 'a', 'r', 'u', 'dr', 'ld', 'dl', 'ch', 'ph', 'tr', 'sl'].filter(function (k) { return rows[k]; }).map(function (k) { return { i: rows[k].i, l: rows[k].i.parentNode, antes: function () { if (k === 'ld' && !P.lt) P.lt = 'f'; if (rows[k].i.closest('[hidden]')) bx.vai(k === 'dr' ? 1 : k === 'ld' ? 2 : k === 'dl' ? (syn ? 3 : 1) : /^(ch|ph|tr|sl)$/.test(k) ? 9 : 0); } }; }));
    REC.ed = { box: bx, sub: bx, btn: null, toca: function (m, v) { var t = AC.c.currentTime + 0.005; if (tk === 'ml') { sampWarm(id); mlPlay(m, t, 0.7, false, v); } else if (tk === 'bs') { sampWarm(id); while (m > 52) m -= 12; drBassHit([m], t, 0.6, 0.8 * dVm(v)); } else { var old = Au.inst; sampWarm(id); Au.inst = id; Au.trk = tk; try { pluckSite(m, t, 0.45 * dVm(v), 1); } finally { Au.inst = old; Au.trk = ''; } } } };
    try { navigator.permissions.query({ name: 'midi' }).then(function (p) { if (p.state === 'granted') midiEnsure(); }, function () { /* ok */ }); } catch (e) { /* ok */ }
    sampWarm(id); pinta(); drPvBtn(bx);
  }, function (row) {
    var z = hx('button', 'b sec-out', ''), p = rlBtn('play', RL_PLAY, 'Ouvir', 'Ouvir este som', function () { sndOuve(tk); }), d = drOkBtn(); z.type = 'button'; z.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px;flex:none"><path d="M7.5 5 4 8.5 7.5 12"/><path d="M4 8.5h7a4.5 4.5 0 0 1 0 9H8"/></svg><span>Voltar ao original</span>';
    z.addEventListener('click', function () { delete sy[key]; P = Object.assign({}, syIni(tk, id)); drSave(); syVivo(tk, P); pinta(); if (!drPvMudo()) sndOuve(tk); });
    d.addEventListener('click', function () { drBoxClose(); if (volta) volta(); }); row.appendChild(z); row.appendChild(p); row.appendChild(d);
  });
}
function drBassLblBox() {
  var m = null, so = null;
  function st() { m.setAttribute('aria-pressed', String(!!S.dr.mute.bs)); so.setAttribute('aria-pressed', String(!!S.dr.solo.bs)); }
  drBox('Baixo', 'Uma nota por casa', function (bx) {
    bx.classList.add('wide');
    var r2 = hx('div', 'r'); m = hx('button', 'b dr-mb', 'M'); so = hx('button', 'b dr-mb', 'S');
    m.type = 'button'; so.type = 'button'; m.title = 'Silenciar'; m.setAttribute('aria-label', 'Silenciar o baixo'); so.title = 'Tocar só o baixo'; so.setAttribute('aria-label', 'Tocar só o baixo');
    m.addEventListener('click', function () { S.dr.mute.bs = !S.dr.mute.bs; st(); drMixLbl(); drSave(); });
    so.addEventListener('click', function () { S.dr.solo.bs = !S.dr.solo.bs; st(); drMixLbl(); });
    r2.appendChild(hx('span', 'lbl', 'Estado')); r2.appendChild(m); r2.appendChild(so); bx.appendChild(r2); st();
    bx.appendChild(hx('h4', 'dr-sub', 'Timbre')); bassUI(bx, function () { if (Dru.isOn()) return; try { ctxOk(); drBassHit(drBassNotes(0, 'R'), AC.c.currentTime + 0.05, 1.2, 0.85); } catch (e) { /* ok */ } });
    bx.appendChild(sndBtn('bs', bx, drBassLblBox));
    var wb = rlBtn('go2', rlIc('gen'), 'Criar baixo', 'Gerar e editar a linha do baixo', function () { drBsBox(S.dr.page || 0); }); wb.style.margin = '16px 0 14px'; bx.appendChild(wb);
    bx.appendChild(hx('p', 'sub', 'Clique numa casa para a tônica do acorde. Botão direito, ou segurar no celular, abre notas, corte, pausa, tercina e sextina.'));
  }, function (row) { var d = hx('button', 'b prim', 'Fechar'); d.type = 'button'; d.addEventListener('click', drBoxClose); row.appendChild(d); });
}
var dBsHold = false, dBsTm = null;
$('d-grid').addEventListener('contextmenu', function (e) {
  var b = e.target.closest('.dr-bs'), c = e.target.closest('.dr-ch'), lw = e.target.closest('.dr-lb, .dr-cl, .dr-bl');
  var kc = e.target.closest('.dr-k');
  if (lw) { e.preventDefault(); dLbHold = false; drQuick(lw.dataset.l, e.clientX, e.clientY); }
  else if (kc) { e.preventDefault(); dKHold = false; drSubMenu(kc, e.clientX, e.clientY); }
  else if (b) { e.preventDefault(); dBsHold = false; drBassBox(+b.dataset.k); }
  else if (c) { e.preventDefault(); drChordBox(+c.dataset.k); }
});
$('d-grid').addEventListener('pointerdown', function (e) {
  var lw = e.target.closest('.dr-lb, .dr-cl, .dr-bl');
  if (lw && e.pointerType !== 'mouse') { clearTimeout(dLbTm); var lx = e.clientX, ly = e.clientY; dLbTm = setTimeout(function () { dLbHold = true; drQuick(lw.dataset.l, lx, ly); }, 450); }
  var kc = e.target.closest('.dr-k');
  if (kc && e.pointerType !== 'mouse') { clearTimeout(dKTm); var kx = e.clientX, ky = e.clientY; dKTm = setTimeout(function () { dKHold = true; drSubMenu(kc, kx, ky); }, 450); }
  var b = e.target.closest('.dr-bs'); if (!b || e.pointerType === 'mouse') return;
  clearTimeout(dBsTm); dBsTm = setTimeout(function () { dBsHold = true; drBassBox(+b.dataset.k); }, 450);
});
['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { $('d-grid').addEventListener(ev, function () { clearTimeout(dBsTm); clearTimeout(dLbTm); clearTimeout(dKTm); }); });
$('d-grid').addEventListener('click', function (e) {
  var c = e.target.closest('.dr-k'), lb = e.target.closest('.dr-lb');
  var ch = e.target.closest('.dr-ch'), bs = e.target.closest('.dr-bs');
  if (dLbHold && e.target.closest('.dr-lb, .dr-cl, .dr-bl')) { dLbHold = false; return; }
  if (bs && dBsHold) { dBsHold = false; return; }
  if (dKHold && e.target.closest('.dr-k')) { dKHold = false; return; }
  var sl = e.target.closest('.dr-k .sb i'); if (sl) { drSubToggle(sl.closest('.dr-k'), +sl.dataset.q); return; }
  if (c && c.classList.contains('sub')) return;
  if (bs) { drBassToggle(+bs.dataset.k); return; }
  if (e.target.closest('.dr-cl')) drChInstBox();
  else if (e.target.closest('.dr-bl')) drBassLblBox();
  else if (ch) drChordBox(+ch.dataset.k);
  else if (c) drCycle(c);
  else if (lb) drInstBox(lb.dataset.l);
});
$('d-grid').addEventListener('keydown', function (e) {
  var c = e.target.closest && e.target.closest('.dr-k'); if (!c) return;
  var dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, dy = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
  if (!dx && !dy) return;
  e.preventDefault();
  var ids = DRL.filter(drShow).map(function (L) { return L.id; }), li = ids.indexOf(c.dataset.l), k = +c.dataset.k + dx;
  li = Math.max(0, Math.min(ids.length - 1, li + dy)); k = Math.max(0, Math.min(drTot() - 1, k));
  var n = DV.dCell[ids[li]] && DV.dCell[ids[li]][k]; if (n) n.focus();
});
/* janela de acorde e janela de instrumento (volume, mudo e solo) */
var dBx = null, dBxFrom = null, idfHome = null;
/* Montador dentro da janela: o painel real é levado para a janela e volta ao fechar */
function idfBack() {
  var pn = $('panel-idf'), dc = $('idf-dic');
  if (pn && idfHome.parentNode) { idfHome.parentNode.insertBefore(pn, idfHome); pn.hidden = true; }
  if (idfHome.parentNode) idfHome.remove();
  if (dc) dc.lastElementChild.textContent = 'Ver no Dicionário';
  idfHome = null;
}
function drBoxClose() {
  if (!dBx) return;
  if (dMixOn) drMixHome(); if ($('d-pbtn')) $('d-pbtn').setAttribute('aria-expanded', 'false');
  if (dOptOn) drOptHome();
  if (idfHome) idfBack();
  document.removeEventListener('keydown', dBx.esc);
  dBx.bg.remove(); dBx.bx.remove(); dBx = null;
  if (dBxFrom && dBxFrom.focus) { try { dBxFrom.focus(); } catch (x) { /* ok */ } }
  dBxFrom = null;
}
function drOkBtn() {
  var d = hx('button', 'b prim ok', ''); d.type = 'button';
  d.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9"/></svg><span>Pronto</span>';
  return d;
}
function drBox(title, sub, body, acts, out, ic) {
  drBoxClose();
  dBxFrom = document.activeElement;
  var bg = hx('div', 'dr-bg'), bx = hx('div', 'dr-box');
  bx.setAttribute('role', 'dialog'); bx.setAttribute('aria-modal', 'true'); bx.setAttribute('aria-label', title);
  bg.addEventListener('click', function () { if (out) out(); drBoxClose(); });
  var dxx = hx('button', 'dx-x', ''); dxx.type = 'button'; dxx.setAttribute('aria-label', 'Fechar');
  dxx.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg><span>Fechar</span>';
  dxx.addEventListener('click', function () { drBoxClose(); }); bx.appendChild(dxx);
  if (ic) { var hd = hx('div', 'dr-hd'), ico = hx('span', 'dr-ic', ''), tx = hx('div', 'dr-ht'); ico.setAttribute('aria-hidden', 'true'); ico.innerHTML = ic; tx.appendChild(hx('h3', '', title)); if (sub) tx.appendChild(hx('p', 'sub', sub)); hd.appendChild(ico); hd.appendChild(tx); bx.appendChild(hd); }
  else { bx.appendChild(hx('h3', '', title)); if (sub) bx.appendChild(hx('p', 'sub', sub)); }
  body(bx);
  var row = hx('div', 'acts'); acts(row); bx.appendChild(row);
  bx.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); drBoxClose(); } });
  document.body.appendChild(bg); document.body.appendChild(bx);
  if (bx.classList.contains('deck') && window.frettaSwipe) frettaSwipe(bx, { scrim: bg, mq: '(max-width: 720px)', close: function () { if (dBx && dBx.bx === bx) { if (out) out(); drBoxClose(); } } });
  DBI(bx); new MutationObserver(function () { DBI(bx); }).observe(bx, { childList: true, subtree: true });
  drBoxDrag(bx, bg);
  dBx = { bg: bg, bx: bx, esc: function (e) { if (e.key === 'Escape') drBoxClose(); } };
  document.addEventListener('keydown', dBx.esc);
  /* o foco vai para o campo de texto ou para a própria janela, nunca para o Fechar: senão o espaço fecharia tudo */
  var f = bx.querySelector('input[type=text], textarea'); bx.tabIndex = -1; setTimeout(function () { (f || bx).focus({ preventScroll: true }); }, 0);
  /* espaço toca e para, como em todo editor de música; botão alcançado pelo Tab continua respondendo ao espaço */
  var porTab = false; bx.addEventListener('keydown', function (e) { if (e.key === 'Tab') porTab = true; }); bx.addEventListener('pointerdown', function () { porTab = false; });
  function tocar(e) {
    var t = e.target, p = bx.querySelector('.rl-b.play');
    if (e.code !== 'Space' || !p || e.ctrlKey || e.metaKey || e.altKey || (t.closest && t.closest('input:not([type=range]), textarea, select, [contenteditable="true"]')) || (porTab && t.tagName === 'BUTTON')) return;
    e.preventDefault(); e.stopPropagation(); if (e.type === 'keydown' && !e.repeat) p.click();
  }
  bx.addEventListener('keydown', tocar); bx.addEventListener('keyup', tocar);
}
function drChInstLbl() {
  var b = $('d-chi'); if (!b) return;
  b.textContent = ''; b.appendChild(hx('span', 'n', 'Acordes')); b.appendChild(hx('span', 'v', (dLv() ? dLv().n + ' \u00b7 ' : '') + chInst(S.dr.ci).text + (S.dr.c2 ? ' + ' + chInst(S.dr.c2).text : '')));
}
var dLvTab = 'l';
function drChInstBox() {
  drBox('Acordes', '', function (bx) {
    bx.classList.add('wide', 'lvb');
    var abas = hx('div', 'lv-t'), pL = hx('div', 'lv-p'), pS = hx('div', 'lv-p');
    abas.setAttribute('role', 'tablist');
    [['l', 'Levada', pL], ['s', 'Som', pS]].forEach(function (x) {
      var b = hx('button', '', x[1]); b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.v = x[0];
      b.addEventListener('click', function () { dLvTab = x[0]; aba(); }); abas.appendChild(b); x[2].setAttribute('role', 'tabpanel'); x[2].setAttribute('aria-label', x[1]);
    });
    function aba() { [].forEach.call(abas.children, function (b) { b.setAttribute('aria-selected', String(b.dataset.v === dLvTab)); }); pL.hidden = dLvTab !== 'l'; pS.hidden = dLvTab !== 's'; }
    var hb = rlBtn('go2', rlIc('gen'), 'Criar acordes', 'Gerar uma progressão por tom e clima', drHcBox); hb.style.margin = '14px 0 16px'; bx.appendChild(hb);
    bx.appendChild(abas); bx.appendChild(pL); bx.appendChild(pS); aba();
    var gl = hx('div', 'lv-g'), nl = hx('p', 'dr-sub-n'), bk = hx('button', 'b lv-bk', 'Passar a levada para a grade'), hv = hx('h4', 'dr-sub', 'Montagem'), gv = hx('div', 'dr-pick two'), nv = hx('p', 'dr-sub-n');
    gl.setAttribute('role', 'group'); gl.setAttribute('aria-label', 'Levada'); bk.type = 'button';
    function lvPlay() {
      /* sem tocar o padrão, ouve a levada uma vez no primeiro acorde */
      if (Dru.isOn()) return;
      var L = dLv(), ks = Object.keys(S.dr.chords).map(Number).sort(function (a, b) { return a - b; }), v = ks.length ? S.dr.chords[ks[0]] : '0:maj', M = DM[S.dr.m], st = dStp(), t0, i, j;
      try {
        ctxOk(); sampStop(); sampWarm(S.dr.ci); t0 = AC.c.currentTime + 0.05; if (!L) { drChordPlay(v, t0, 1.2, 0.55, ks[0]); return; }
        var s = L.p.join('');
        for (i = 0; i < s.length; i++) {
          var c = s.charAt(i); if (c === '.') continue; for (j = i + 1; j < s.length && s.charAt(j) === '.'; j++);
          var ct = /c/i.test(c), d = ct ? Math.max(0.07, Math.min(0.2, st * 1.2)) : (j - i) * st * 0.96, t = t0 + (i + drSwOff(i % M.n) * M.sp) * st;
          drDry(ct, t, d, false, function () { drChordPlay(v, t, d, 0.55 * (/[XC]/.test(c) ? 1.2 : c === 'o' ? 0.62 : 0.95), ks[0], L.st && i % M.sp !== 0); });
        }
      } catch (e) { /* sem áudio */ }
    }
    function lvMk() {
      var cur = dLv(), sg = DLVS[S.dr.pre], M = DM[S.dr.m], ls = DLV[S.dr.m].slice().sort(function (a, b) { return (b.id === sg) - (a.id === sg); });
      gl.textContent = '';
      [null].concat(ls).forEach(function (L) {
        var b = hx('button', 'lv'), h = hx('span', 'lv-n', L ? L.n : 'Segurar'), r = hx('span', 'lv-r'); b.type = 'button';
        b.setAttribute('aria-pressed', String((L ? L.id : '') === (cur ? cur.id : ''))); if (L && L.id === sg) h.appendChild(hx('i', '', 'combina'));
        (L ? L.p.join('') : 'h' + new Array(M.n).join('h')).split('').forEach(function (c, i) { r.appendChild(hx('i', (c === '.' ? '' : c === 'h' ? 'h' : /c/i.test(c) ? 'c' : c === 'o' ? 'o' : 'x') + (i % M.sp === 0 && i ? ' t' : ''))); });
        b.appendChild(h); b.appendChild(r);
        b.addEventListener('click', function () { S.dr.lv = L ? L.id : ''; drSave(); drChordPaint(); drChInstLbl(); lvMk(); lvPlay(); var f = gl.querySelector('[aria-pressed="true"]'); if (f) f.focus(); });
        gl.appendChild(b);
      });
      nl.textContent = !cur ? 'Segurar: cada acorde soa até o próximo.' : !Object.keys(S.dr.chords).length ? 'Marque os acordes na grade para a levada tocar com a bateria.' : cur.p.length > 1 && S.dr.bars % 2 ? 'Esta levada tem dois compassos. Com ' + S.dr.bars + (S.dr.bars > 1 ? ' compassos' : ' compasso') + ', ela não fecha o ciclo: use um número par.' : 'Marque só as trocas de acorde. A levada faz o ritmo.';
      bk.hidden = !cur || !Object.keys(S.dr.chords).length;
    }
    bk.addEventListener('click', function () { drLvBake(); drSave(); drChordPaint(); drChInstLbl(); drBoxClose(); });
    [['near', 'Próxima'], ['root', 'Fundamental']].forEach(function (x) {
      var b = hx('button', 'b', x[1]); b.type = 'button'; b.dataset.v = x[0]; b.addEventListener('click', function () { S.dr.vp = x[0]; drSave(); vpMk(); lvPlay(); }); gv.appendChild(b);
    });
    function vpMk() { gv.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === S.dr.vp)); }); nv.textContent = S.dr.vp === 'near' ? 'Troca de acorde com o menor movimento: posições vizinhas no braço, inversões no teclado.' : 'Todo acorde é montado a partir da tônica.'; }
    [gl, nl, bk, hv, gv, nv].forEach(function (e) { pL.appendChild(e); }); bx = pS; lvMk(); vpMk();
    var g = hx('div', 'dr-pick two tr'), h2 = hx('button', 'gtx-b', ''), g2 = hx('div', 'dr-pick two tr'), n2 = hx('p', 'dr-sub-n', 'Um segundo instrumento toca os mesmos acordes, mais baixo.');
    function play() { sampThen(S.dr.ci, function () { if (Dru.isOn()) return; try { ctxOk(); drChordPlay('0:maj7', AC.c.currentTime + 0.02, 1.2, 0.55); } catch (e) { /* ok */ } }); }
    function mk() {
      gSync(); h2.children[1].textContent = S.dr.c2 ? chInst(S.dr.c2).text : 'Nenhum';
      g.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.v === S.dr.ci)); });
      g2.textContent = '';
      var none = hx('button', 'b', 'Nenhuma'); none.type = 'button'; none.setAttribute('aria-pressed', String(!S.dr.c2));
      none.addEventListener('click', function () { S.dr.c2 = ''; drSave(); drChInstLbl(); mk(); });
      g2.appendChild(none);
      CH_DR.forEach(function (I) {
        if (I.id === S.dr.ci) return;
        var c = hx('button', 'b', I.text); c.type = 'button'; c.setAttribute('aria-pressed', String(S.dr.c2 === I.id));
        c.addEventListener('click', function () { S.dr.c2 = I.id; drSave(); drChInstLbl(); sampWarm(I.id); mk(); play(); });
        g2.appendChild(c);
      });
    }
    CH_DR.forEach(function (I) {
      var b = hx('button', 'b', I.text); b.type = 'button'; b.dataset.v = I.id;
      b.addEventListener('click', function () {
        S.dr.ci = I.id; if (S.dr.c2 === I.id) S.dr.c2 = '';
        drSave(); drChInstLbl(); sampWarm(I.id); mk(); play();
      });
      g.appendChild(b);
    });
    bx.appendChild(g); bx.appendChild(sndBtn('ch', bx, drChInstBox)); gtrUI(bx, function () { return S.dr.ci === 'guitar' || S.dr.c2 === 'guitar'; }, true, true); bx.appendChild(h2); bx.appendChild(n2); bx.appendChild(g2);
    h2.type = 'button'; h2.innerHTML = '<span>Somar outro instrumento</span><i></i><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5"/></svg>';
    function cam(v) { n2.hidden = g2.hidden = !v; h2.setAttribute('aria-expanded', String(v)); }
    cam(!!S.dr.c2); h2.addEventListener('click', function () { cam(g2.hidden); }); mk();
  }, function (row) { var d = drOkBtn(); d.addEventListener('click', drBoxClose); row.appendChild(d); });
}
function drChordBox(k) {
  var D = S.dr, M = DM[D.m], j = k % M.n, cur = D.chords[k] ? D.chords[k].split(':') : ['0', 'maj'], rt = +cur[0], ql = cur[1], c0 = cur.slice(), atual = function () { return drVal(rt, ql, rt === +c0[0] && ql === c0[1] && c0.length > 2 ? +c0[2] : null); }, cvl = D.cv[k] || '', tq = null, arp = drArpOf('c', k), aR = null, x0 = cvl === 'g' ? 'g' : D.cx[k] || ''; if (cvl === 'g') cvl = '';
  var gr = null, gq = null, dLive = false;
  function one(t, d, dry) { drDry(dry, t, d, false, function () { if (arp) drArpChord(atual(), arp, t, tq && tq.fig() ? d : Math.min(d, 4 * dStp()), 0.55 * dVm(cvl), k, dStp(), 0, false); else drChordPlay(atual(), t, d, 0.55 * dVm(cvl), k); }); }
  function pv() { dTouchPv('c', tq.val(), one); }
  function mark() {
    gr.querySelectorAll('button').forEach(function (b) { b.textContent = drRt(+b.dataset.v, ql); b.setAttribute('aria-pressed', String(+b.dataset.v === rt)); });
    gq.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === ql)); });
    if (dLive) applyC();
  }
  function sgPaint() {
    var box = sgBox, R = drSuggest(k), kSym = drKeyNm(R.key), rOf = function (c) { return degRoot(kSym, c.pc, c.q).sym + QUALITY_BY_ID[c.q].sfx; }, nm = kSym + ({ maj: ' maior', min: ' menor', hmin: ' menor harmônico', mmin: ' menor melódico' })[R.key.mode];
    box.chips.textContent = '';
    box.info.textContent = R.none ? 'Em ' + nm + '. Marque outros acordes para sugestões melhores.' :
      'Tom provável: ' + nm + (R.prev ? ' · depois de ' + rOf(R.prev) : '') + (R.next ? ' · antes de ' + rOf(R.next) : '');
    R.items.forEach(function (c) {
      var b = hx('button', 'b sg', ''); b.type = 'button';
      b.appendChild(hx('span', 'sy' + (rOf(c).length > 6 ? ' lg' : ''), rOf(c))); b.appendChild(hx('span', 'rm', c.rom + (c.extra ? ' · ' + c.extra : '')));
      b.setAttribute('aria-pressed', String(c.pc === rt && c.q === ql));
      /* função pelo grau em relação ao tom: tônica, subdominante ou dominante */
      var iv = (c.pc - R.key.T + 12) % 12, mn = R.key.mode !== 'maj';
      var fn = dSg.t === 'sec' || iv === 7 || iv === 11 ? 50 : iv === 0 || iv === 4 || iv === 9 && !mn || iv === 3 ? 150 : 250;
      b.style.setProperty('--fh', fn);
      b.addEventListener('click', function () { rt = c.pc; ql = c.q; tq.play(); mark(); pv(); sgPaint(); });
      box.chips.appendChild(b);
    });
    box.tg.value = dSg.t;
    box.kg.value = dSg.k;
  }
  var sgBox = null;
  function applyC() {
    var x = tq.val(); delete D.chords[k]; delete D.cv[k]; delete D.cx[k]; delete D.ar[k];
    if (x === '-') D.cx[k] = '-';
    else { D.chords[k] = atual(); if (x === 'g') D.cv[k] = 'g'; else { if (cvl) D.cv[k] = cvl; if (x) D.cx[k] = x; if (arp) D.ar[k] = arp; } }
    drChordPaint(); drSave();
  }
  drBox('Acorde', 'Tempo ' + drCount(j, M) + (D.bars > 1 ? ' · compasso ' + drBarL(Math.floor(k / M.n)) : ''), function (bx) {
    drPvBtn(bx);
    bx.classList.add('wide', 'crd');
    var sel = function (label, key, list) {
      var s = hx('select'); s.setAttribute('aria-label', label);
      list.forEach(function (x) { var o = hx('option', '', x[1]); o.value = x[0]; s.appendChild(o); });
      s.addEventListener('change', function () { dSg[key] = s.value; sgPaint(); });
      return s;
    };
    sgBox = { info: hx('p', 'sg-i', ''), chips: hx('div', 'sg-c'),
      tg: sel('Tipo de sugestão', 't', [['dia', 'Diatônicos'], ['sec', 'Dominante secundário'], ['emp', 'Empréstimo modal']]),
      kg: sel('Tom das sugestões', 'k', [['auto', 'Tom: automático'], ['maj', 'Tom maior'], ['min', 'Tom menor'], ['hmin', 'Menor harmônico'], ['mmin', 'Menor melódico']]) };
    var sw = hx('div', 'sg'), hd = hx('div', 'sg-h'), leg = hx('div', 'sg-k');
    hd.appendChild(sgBox.tg); hd.appendChild(sgBox.kg);
    [['Tônica', 150], ['Subdominante', 250], ['Dominante', 50]].forEach(function (x) { var e = hx('span', '', x[0]); e.style.setProperty('--fh', x[1]); leg.appendChild(e); });
    sw.appendChild(hd); sw.appendChild(sgBox.info); sw.appendChild(sgBox.chips); sw.appendChild(leg);
    bx.appendChild(sw);
    gr = hx('div', 'dr-pick pr');
    ROOTS.forEach(function (R, i) {
      var b = hx('button', 'b', R.sym); b.type = 'button'; b.dataset.v = i;
      b.addEventListener('click', function () { rt = i; tq.play(); mark(); pv(); }); gr.appendChild(b);
    });
    gq = hx('div', 'dr-pick pq');
    DQ_MAIN.forEach(function (id) {
      var Q = QUALITY_BY_ID[id], b = hx('button', 'b', Q.label); b.type = 'button'; b.dataset.v = id;
      b.addEventListener('click', function () { ql = id; tq.play(); mark(); pv(); }); gq.appendChild(b);
    });
    bx.appendChild(gr); bx.appendChild(gq);
    function aSync() { var v = tq.val(); aR.hidden = v === '-' || v === 'g'; }
    aR = drArpRow(arp, function (q) { arp = q; if (dLive) applyC(); pv(); });
    tq = dTouch({ k: k, w: 'c', x: x0, def: 'x', ch: function () { if (tq) aSync(); if (dLive) applyC(); }, pv: pv }); aSync();
    bx.appendChild(tq.el); bx.appendChild(aR); bx.appendChild(drVelRow(cvl, function (v) { cvl = v; if (dLive) applyC(); pv(); }));
    mark(); sgPaint();
  }, function (row) {
    var clr = hx('button', 'b', 'Limpar'), ok = hx('button', 'b prim', 'Aplicar');
    clr.type = 'button'; ok.type = 'button';
    clr.addEventListener('click', function () { delete D.chords[k]; delete D.cv[k]; delete D.cx[k]; delete D.ar[k]; drChordPaint(); drSave(); drBoxClose(); });
    ok.addEventListener('click', function () { applyC(); drBoxClose(); });
    row.appendChild(clr); row.appendChild(ok);
  }, applyC);
  dLive = true;
}
function drInstBox(id) {
  var L = DRL.filter(function (x) { return x.id === id; })[0]; if (!L) return;
  var m = null, so = null;
  function st() { m.setAttribute('aria-pressed', String(!!S.dr.mute[L.id])); so.setAttribute('aria-pressed', String(!!S.dr.solo[L.id])); }
  drAudition(L);
  var P = Object.assign({}, pxGet(id)), D = S.dr.dd || (S.dr.dd = ddOk()), rows = {}, h2, tm = 0;
  function lado(v) { return v ? (v < 0 ? 'E ' : 'D ') + Math.abs(v) : 'centro'; }
  var V = { vo: function (v) { return v + '%'; }, af: function (v) { return v ? (v > 0 ? '+' : '\u2212') + Math.abs(v) : 'original'; }, du: function (v) { return v >= 100 ? 'inteira' : v + '%'; }, br: function (v) { return v >= 100 ? 'aberto' : v + '%'; }, la: lado, dl: function (v) { return v ? v + '%' : 'sem'; }, df: function (v) { return v + '%'; }, db: function (v) { return DL_FIG[v][0]; } };
  function val(k) { return k === 'vo' ? Math.round(drVol(id) * 100) : k === 'df' || k === 'db' ? D[k] : P[k]; }
  function pinta() { Object.keys(rows).forEach(function (k) { var v = val(k); rows[k].i.value = String(v); rows[k].o.textContent = V[k](v); rows[k].i.setAttribute('aria-valuetext', V[k](v)); }); if (h2) { h2.classList.toggle('offx', !P.dl); h2.inert = !P.dl; } }
  function guarda() { var x = pxOk(P); S.dr.px = S.dr.px || {}; if (x) S.dr.px[id] = x; else delete S.dr.px[id]; if (DLB.dr) dlPoe(DLB.dr, D, AC.c.currentTime); clearTimeout(tm); tm = setTimeout(drSave, 250); }
  drBox(L.n, L.fx ? 'Silêncio e solo' : 'Volume e som desta peça', function (bx) {
    bx.classList.add('wide', 'deck', 'snd'); var gd = hx('div', 'snd-r');
    function lin(host, k, nome, mn, mx) {
      var l = hx('label', 'snd-s'), i = document.createElement('input'), o = hx('output', '', ''); i.type = 'range'; i.className = 'rng'; i.min = mn; i.max = mx; i.step = 1; l.appendChild(hx('span', '', nome)); l.appendChild(i); l.appendChild(o);
      i.addEventListener('input', function () { var v = +i.value; if (k === 'vo') S.dr.vol[id] = v / 100; else if (k === 'df' || k === 'db') D[k] = v; else P[k] = v; guarda(); pinta(); });
      i.addEventListener('change', function () { drSave(); if (k === 'vo') drMixBuild(); if (!Dru.isOn()) drAudition(L); }); rows[k] = { i: i, o: o, l: l }; host.appendChild(l);
    }
    if (!L.fx) {
      [['vo', 'Volume', 0, 100], ['af', 'Afinação', -12, 12], ['du', 'Duração', 0, 100], ['br', 'Brilho', 0, 100], ['la', 'Pan', -100, 100], ['dl', 'Delay', 0, 100]].forEach(function (x) { lin(gd, x[0], x[1], x[2], x[3]); }); bx.appendChild(gd);
      h2 = hx('div', 'snd-dd'); h2.appendChild(hx('p', 'sub', 'Tempo do delay, igual para todas as peças')); lin(h2, 'db', 'Intervalo', 1, 7); lin(h2, 'df', 'Repetições', 0, 100); bx.appendChild(h2);
      rows.la.l.classList.add('pan');
    }
    var r2 = hx('div', 'r');
    m = hx('button', 'b dr-mb', 'M'); so = hx('button', 'b dr-mb', 'S'); m.type = 'button'; so.type = 'button';
    m.title = 'Silenciar'; m.setAttribute('aria-label', 'Silenciar ' + L.n); so.title = 'Tocar só esta'; so.setAttribute('aria-label', 'Tocar só ' + L.n);
    m.addEventListener('click', function () { S.dr.mute[L.id] = !S.dr.mute[L.id]; st(); drMixLbl(); drSave(); drMixBuild(); });
    so.addEventListener('click', function () { S.dr.solo[L.id] = !S.dr.solo[L.id]; st(); drMixLbl(); drMixBuild(); });
    r2.appendChild(hx('span', 'lbl', 'Estado')); r2.appendChild(m); r2.appendChild(so); bx.appendChild(r2); st(); pinta();
    Object.keys(rows).forEach(function (k) { rows[k].i.dataset.map = k === 'vo' ? 'vol:' + id : 'pc:' + id + ':' + k; });
    if (!L.fx) knLiga(bx, ['vo', 'af', 'du', 'br', 'la', 'dl', 'db', 'df'].map(function (k) { return { i: rows[k].i, l: rows[k].l }; }));
  }, function (row) {
    var d = drOkBtn(); d.addEventListener('click', drBoxClose);
    if (!L.fx) { var z = hx('button', 'b', ''); z.type = 'button'; z.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px;flex:none"><path d="M7.5 5 4 8.5 7.5 12"/><path d="M4 8.5h7a4.5 4.5 0 0 1 0 9H8"/></svg><span>Voltar ao original</span>'; z.addEventListener('click', function () { P = Object.assign({}, PX0); guarda(); pinta(); drAudition(L); }); row.appendChild(z); row.appendChild(rlBtn('play', RL_PLAY, 'Ouvir', 'Ouvir esta peça', function () { drAudition(L); })); }
    row.appendChild(d);
  }, undefined, drIc(id));
}
/* mixer: volume, mudo e solo de cada peça */
function drMixBuild() {
  var host = $('d-mix'); host.textContent = '';
  var rows = [
    { id: 'mx', n: 'Geral', vol: true, svg: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 4v16M12 4v16M18 4v16"/><rect x="4" y="13" width="4" height="3" rx="1" fill="currentColor"/><rect x="10" y="7" width="4" height="3" rx="1" fill="currentColor"/><rect x="16" y="11" width="4" height="3" rx="1" fill="currentColor"/></svg>', play: function () { try { ctxOk(); sampWarm(S.dr.ci); auDrums().gain.value = 0.9; drWarm(false); var t = AC.c.currentTime + 0.02, K = DRL.filter(function (L) { return L.id === 'k'; })[0]; if (K) { drFetch(drKey(K, false)); drHit(K, 'X', t, 1); } drChordPlay('0:maj7', t, 1.2, 0.55); drBassHit(drBassNotes(0, 'R'), t, 1, 0.8); } catch (e) { /* ok */ } } },
    { id: 'ch', n: 'Acordes', ic: 'ch', vol: true, play: function () { try { ctxOk(); sampWarm(S.dr.ci); drChordPlay('0:maj7', AC.c.currentTime + 0.02, 1.2, 0.55); } catch (e) { /* ok */ } } },
    { id: 'bs', n: 'Baixo', ic: 'bs', vol: true, play: function () { try { ctxOk(); drBassHit(drBassNotes(0, 'R35'), AC.c.currentTime + 0.02, 1, 0.8); } catch (e) { /* ok */ } } }
  ].concat(DRL.map(function (L) { return { id: L.id, n: L.n, vol: !L.fx, play: function () { drAudition(L); } }; }));
  if (dPdOn()) rows.splice(3, 0, { id: 'pd', n: 'Pad', vol: true, svg: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 15c3-6 6-6 9 0s6 6 9 0"/><path d="M3 10c3-6 6-6 9 0s6 6 9 0" opacity=".5"/></svg>', play: function () { drPadHear(); } });
  if (dMlOn()) rows.splice(dPdOn() ? 4 : 3, 0, { id: 'ml', n: 'Melodia', vol: true, svg: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>', play: function () { mlHear(); } });
  rows.splice(3 + (dPdOn() ? 1 : 0) + (dMlOn() ? 1 : 0), 0, { id: 'dm', n: 'Bateria', vol: true, svg: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="10" rx="8.500" ry="3.500"/><path d="M3.500 10v6c0 1.900 3.800 3.500 8.500 3.500s8.500-1.600 8.500-3.500v-6M8 13.200v6M16 13.200v6M9.500 9L4 3.500M14.500 9L20 3.500"/></svg>', play: function () {
    try { ctxOk(); auDrums().gain.value = 0.9; drWarm(false); var t = AC.c.currentTime + 0.03, q = 60 / S.m.bpm / 2, L = {}; DRL.forEach(function (x) { L[x.id] = x; }); [['k', 0], ['h', 0], ['h', 1], ['s', 2], ['h', 2], ['h', 3]].forEach(function (x) { drHit(L[x[0]], 'x', t + x[1] * q, 1); }); } catch (e) { /* ok */ }
  } });
  rows.forEach(function (it) {
    var r = hx('div', 'dr-mr' + (it.vol ? '' : ' nov')); r.dataset.id = it.id; var nm = hx('span', 'dr-mn', ''), tx = hx('span', 'dr-mt', it.n), m = hx('button', 'b dr-mb', 'M'), so = hx('button', 'b dr-mb', 'S'), ou = hx('button', 'b dr-mb dr-ou', ''); ou.innerHTML = ICO_OU;
    m.type = 'button'; m.title = 'Silenciar'; m.setAttribute('aria-label', 'Silenciar ' + it.n); m.setAttribute('aria-pressed', String(!!S.dr.mute[it.id]));
    so.type = 'button'; so.title = 'Tocar só esta'; so.setAttribute('aria-label', 'Tocar só ' + it.n); so.setAttribute('aria-pressed', String(!!S.dr.solo[it.id]));
    ou.type = 'button'; ou.title = 'Ouvir'; ou.setAttribute('aria-label', 'Ouvir ' + it.n);
    if (it.svg) { var ic0 = hx('span', 'dr-mxi', ''); ic0.innerHTML = it.svg; nm.appendChild(ic0); } else nm.appendChild(it.ic ? drIcn24(it.ic) : drIcnSpan(it.id)); nm.appendChild(tx);
    if (it.id === 'mx') [m, so].forEach(function (x) { x.style.visibility = 'hidden'; x.tabIndex = -1; x.setAttribute('aria-hidden', 'true'); });
    r.appendChild(nm);
    if (it.vol) {
      var rg = document.createElement('input');
      rg.type = 'range'; rg.className = 'rng'; rg.min = '0'; rg.max = '100'; rg.step = '1'; rg.value = String(Math.round(drVol(it.id) * 100)); rg.setAttribute('aria-label', 'Volume: ' + it.n); rg.dataset.map = 'vol:' + it.id;
      var vv = document.createElement('input');
      vv.type = 'number'; vv.className = 'dr-vv'; vv.min = '0'; vv.max = '100'; vv.value = rg.value; vv.setAttribute('inputmode', 'numeric'); vv.setAttribute('aria-label', 'Volume em número: ' + it.n); vv.title = 'Digite um valor de 0 a 100';
      var fill = function () { rg.style.setProperty('--p', 'calc(8px + (100% - 16px) * ' + (+rg.value / 100) + ')'); };
      var done = function () { drSave(); if (it.id === 'mx' || it.id === 'ch' || it.id === 'bs' || it.id === 'pd' || it.id === 'ml' || it.id === 'dm') it.play(); else drAudition({ id: it.id, n: it.n, smp: null }); };
      fill();
      rg.addEventListener('input', function () { S.dr.vol[it.id] = +rg.value / 100; vv.value = rg.value; fill(); });
      rg.addEventListener('change', done);
      vv.addEventListener('input', function () { if (vv.value === '') return; rg.value = String(Math.max(0, Math.min(100, Math.round(+vv.value) || 0))); S.dr.vol[it.id] = +rg.value / 100; fill(); });
      vv.addEventListener('change', function () { vv.value = rg.value; done(); });
      vv.addEventListener('focus', function () { vv.select(); });
      vv.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); vv.blur(); } });
      var fd = hx('span', 'dr-fd', ''), sc = hx('span', 'dr-sc', ''); sc.setAttribute('aria-hidden', 'true');
      [100, 75, 50, 25, 0].forEach(function (n) { var t = hx('i', '', String(n)); t.style.top = 'calc(8px + (100% - 16px) * ' + (1 - n / 100) + ')'; sc.appendChild(t); });
      fd.appendChild(sc); fd.appendChild(rg); r.appendChild(fd); r.appendChild(vv);
    } else { r.appendChild(hx('span', 'dr-nv', '')); r.appendChild(hx('span', 'dr-vv', '—')); }
    m.addEventListener('click', function () { S.dr.mute[it.id] = !S.dr.mute[it.id]; m.setAttribute('aria-pressed', String(!!S.dr.mute[it.id])); drMixLbl(); drSave(); });
    so.addEventListener('click', function () { S.dr.solo[it.id] = !S.dr.solo[it.id]; so.setAttribute('aria-pressed', String(!!S.dr.solo[it.id])); drMixLbl(); drMixBuild(); });
    ou.addEventListener('click', it.play);
    r.appendChild(m); r.appendChild(so); r.appendChild(ou);
    /* liga e desliga a peça: desligada, sai da grade e fica em silêncio, sem perder as notas */
    if (DR_ISPC[it.id]) {
      var L = DRL.filter(function (x) { return x.id === it.id; })[0], on = !!drShow(L), sw = hx('button', 'swi sm dr-on', '');
      sw.type = 'button'; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-checked', String(on)); sw.setAttribute('aria-label', 'Mostrar ' + it.n + ' na grade'); sw.title = on ? 'Na grade. Toque para tirar' : 'Fora da grade. Toque para mostrar'; sw.appendChild(hx('i', ''));
      r.classList.toggle('off', !on);
      sw.addEventListener('click', function () { var v = sw.getAttribute('aria-checked') !== 'true'; S.dr.vis[it.id] = v ? 1 : 0; sw.setAttribute('aria-checked', String(v)); sw.title = v ? 'Na grade. Toque para tirar' : 'Fora da grade. Toque para mostrar'; r.classList.toggle('off', !v); drBuild(); drMixLbl(); drSave(); });
      r.appendChild(sw);
    }
    host.appendChild(r);
  });
}
/* tela cheia da grade: o topo (barra e grade) ocupa a tela; o mesmo botão volta ao normal */
(function () {
  var f = $('d-fsbtn'); if (!f) return;
  function sy() { var on = document.body.classList.contains('dr-fs'); f.setAttribute('aria-pressed', String(on)); f.setAttribute('aria-label', on ? 'Sair da tela cheia' : 'Ver a grade em tela cheia'); }
  f.addEventListener('click', function () { document.body.classList.toggle('dr-fs'); sy(); });
  sy();
})();
/* mixer: o ícone do topo abre e fecha o mixer */
/* mixer: o ícone do topo abre uma janela com o mixer; o conteúdo volta ao lugar ao fechar */
var dOptOn = false;
function drOptHome() {
  var o = document.querySelector('.dr-opts'), pn = $('panel-dru'), mx = document.querySelector('.dr-mix');
  if (o && pn && o.parentNode !== pn) pn.insertBefore(o, mx);
  dOptOn = false;
  var b = $('d-optbtn'); if (b) b.setAttribute('aria-expanded', 'false');
}
(function () {
  var b = $('d-optbtn'); if (!b) return;
  b.addEventListener('click', function () {
    if (dOptOn) { drBoxClose(); return; }
    drBox('Opções do padrão', 'Kit, suingue, pratos, reverb e variação', function (bx) {
      bx.classList.add('opts');
      var o = document.querySelector('.dr-opts'); if (o) bx.appendChild(o);
      dOptOn = true; b.setAttribute('aria-expanded', 'true');
    }, function (row) {
      var d = drOkBtn(); d.addEventListener('click', drBoxClose); row.appendChild(d);
    });
  });
})();
/* limpar: apaga só depois de confirmar */
function drClearDo(k) {
  var D = S.dr, was = Dru.isOn(); if (was) Dru.stop();
  if (k === 'rows' || k === 'all') { D.rows = {}; D.sub = {}; D.fl = {}; D.pre = ''; }
  if (k === 'chords' || k === 'all') { D.chords = {}; D.cv = {}; D.cx = {}; D.ar = {}; D.lv = ''; D.pm = {}; D.pc = {}; }
  if (k === 'mel' || k === 'all') D.ml = {};
  if (k === 'bass' || k === 'all') { D.bass = {}; D.bv = {}; D.bx = {}; D.ab = {}; D.ba = {}; D.bj = {}; }
  drBoxClose(); drFull();
}
function drClearConfirm(k, name) {
  drBox('Limpar ' + (k === 'all' ? 'tudo' : name.toLowerCase()) + '?', 'Se mudar de ideia, use Desfazer na barra da Bateria.', function () {}, function (row) {
    var c = hx('button', 'b', 'Cancelar'); c.type = 'button'; c.addEventListener('click', drBoxClose);
    var d = hx('button', 'b dr-danger', 'Limpar'); d.type = 'button'; d.addEventListener('click', function () { drClearDo(k); });
    row.appendChild(c); row.appendChild(d);
  });
}
/* limpar: escolhe o que apagar (bateria, acordes, baixo ou tudo) */
function drClearBox() {
  var D = S.dr;
  var has = {
    rows: Object.keys(D.rows || {}).some(function (l) { return /[^.]/.test(D.rows[l] || ''); }) || Object.keys(D.fl).length > 0,
    chords: Object.keys(D.chords || {}).length + Object.keys(D.cx || {}).length > 0,
    bass: Object.keys(D.bass || {}).length + Object.keys(D.bx || {}).length > 0,
    mel: Object.keys(dMl()).length > 0
  };
  drBox('Limpar o padrão', 'O que você quer apagar?', function (bx) {
    var g = hx('div', 'dr-pick clr');
    [['rows', 'Bateria', has.rows], ['chords', 'Acordes', has.chords], ['bass', 'Baixo', has.bass]].concat(dMlOn() || has.mel ? [['mel', 'Melodia', has.mel]] : [], [['all', 'Tudo', has.rows || has.chords || has.bass || has.mel]]).forEach(function (it) {
      var b = hx('button', 'b', it[1]); b.type = 'button'; b.disabled = !it[2];
      b.addEventListener('click', function () { drClearConfirm(it[0], it[1]); });
      g.appendChild(b);
    });
    bx.appendChild(g);
  }, function (row) { var d = hx('button', 'b', 'Cancelar'); d.type = 'button'; d.addEventListener('click', drBoxClose); row.appendChild(d); });
}
(function () {
  var b = $('d-clrbtn'); if (b) b.addEventListener('click', drClearBox);
})();
/* novo: padrão em branco, 4/4, um compasso. Kit, timbres e volumes ficam como estão */
function drNew() {
  var D = S.dr, was = Dru.isOn(); if (was) Dru.stop();
  ['rows', 'chords', 'bass', 'sub', 'cv', 'bv', 'cx', 'bx', 'ar', 'ab', 'ba', 'bj', 'pm', 'pc', 'ml', 'fl', 'mute', 'solo', 'vis'].forEach(function (k) { D[k] = {}; }); D.all = false;
  D.pre = ''; D.m = '44'; D.bars = 1; D.sw = 50; D.lv = ''; D.hs = ''; D.pt = []; D.od = []; D.gr = '223'; D.rp = null; D.page = 0; D.p0 = null;
  drStruct(); LIG.setBpm(100); drBoxClose(); drFull(); drMixLbl(); drMixBuild();
}
function drNewAsk() {
  var D = S.dr, tem = Object.keys(D.rows).some(function (l) { return /[^.]/.test(D.rows[l] || ''); }) || ['chords', 'cx', 'bass', 'bx', 'fl'].some(function (k) { return Object.keys(D[k] || {}).length; }) || Object.keys(dMl()).length || drMulti();
  if (!tem) { drNew(); return; }
  drBox('Começar do zero?', 'A grade, os acordes, o baixo, a melodia e as partes ficam vazios. Desfazer traz tudo de volta.', function () {}, function (row) {
    var c = hx('button', 'b', 'Cancelar'), ok = hx('button', 'b prim', 'Começar'); c.type = ok.type = 'button'; c.addEventListener('click', drBoxClose); ok.addEventListener('click', drNew); row.appendChild(c); row.appendChild(ok);
  });
}
$('d-new').addEventListener('click', drNewAsk);
var dMixOn = false;
function drMixHome() {
  var m = $('d-mix'), det = document.querySelector('.dr-mix');
  if (m && det && m.parentNode !== det) det.appendChild(m);
  dMixOn = false;
  var b = $('d-mixbtn'); if (b) b.setAttribute('aria-expanded', 'false');
}
function drMixOpen() {
  var b = $('d-mixbtn');
  drBox('Mixer', 'Volume, mudo e solo de cada instrumento', function (bx) {
    bx.classList.add('mix');
    bx.appendChild(LIG.spkBtn());
    var m = $('d-mix'); if (m) bx.appendChild(m);
    dMixOn = true; if (b) b.setAttribute('aria-expanded', 'true');
  }, function (row) {
    var d = drOkBtn(); d.addEventListener('click', drBoxClose); row.appendChild(d);
  });
}
(function () {
  var b = $('d-mixbtn'); if (!b) return;
  b.addEventListener('click', function () { if (dMixOn) drBoxClose(); else drMixOpen(); });
})();
function dscSym(c) { return drRt(c.pc, c.q) + QUALITY_BY_ID[c.q].sfx; }
function drScaleGo(id, r) {
  var SS = S.s, sc = SCALE_BY_ID[id]; drBoxClose();
  SS.root = r; SS.id = id; SS.derFrom = null; SS.deg = 0; SS.pos = 0; SS.anchor = null;
  if (sc.group === 'Pentatônicas e blues' || sc.group === 'Japonesas' || sc.blue) SS.div = true;
  SS.auto = true; LIG.scBack = 'dru'; LIG.setTab('scales');
}
/* escalas fixadas: janelas soltas sobre a tela, para ver sem sair de onde está. Só no computador */
var PIN_MQ = matchMedia('(min-width: 1100px) and (hover: hover) and (pointer: fine)'), PINS = [], pinZ = 93;
function pinBtn(rot) { var b = hx('button', 'pin-add', ''); b.type = 'button'; b.innerHTML = PIN_IC; b.title = rot; b.setAttribute('aria-label', rot); return b; }
function pinSave() { try { localStorage.setItem('fretta_pins', JSON.stringify(PINS.map(function (w) { return w.st; }))); } catch (e) { /* ok */ } }
function pinFront(w) { if (+w.el.style.zIndex !== pinZ) w.el.style.zIndex = ++pinZ; }
function pinPlace(w, x, y) {
  var el = w.el, W = document.documentElement.clientWidth, H = window.innerHeight;
  w.st.x = Math.round(Math.max(8, Math.min(W - el.offsetWidth - 8, x))); w.st.y = Math.round(Math.max(8, Math.min(H - 48, y)));
  el.style.left = w.st.x + 'px'; el.style.top = w.st.y + 'px';
}
function pinClose(w) { PINS.splice(PINS.indexOf(w), 1); w.el.remove(); pinSave(); }
function pinDraw(w) {
  if (w.st.k === 'c') { pinChordDraw(w); return; }
  var st = w.st, sc = SCALE_BY_ID[st.id], notes = scaleNotes(sc, scRoot(st.r, st.id).sym), by = {}, pos = pinPos(st), sel = null, i, s, f, h = '';
  notes.forEach(function (n) { by[n.pc] = n; });
  if (st.p >= pos.length) st.p = -1;
  if (st.p >= 0) { sel = {}; pos[st.p].notes.forEach(function (n) { sel[n.s + ':' + n.f] = 1; }); }
  var X = function (f) { return f === 0 ? 14 : 28 + (f - 0.5) * 35; }, Y = function (s) { return 14 + (s - 1) * 23; };
  for (i = 0; i <= MAX_FRET; i++) h += '<line class="' + (i === 0 ? 'nut' : 'fr') + '" x1="' + (28 + i * 35) + '" y1="' + Y(1) + '" x2="' + (28 + i * 35) + '" y2="' + Y(6) + '"/>';
  for (s = 1; s <= 6; s++) h += '<line class="st" x1="28" y1="' + Y(s) + '" x2="' + (28 + MAX_FRET * 35) + '" y2="' + Y(s) + '"/>';
  [3, 5, 7, 9, 12, 15].forEach(function (f) { if (f <= MAX_FRET) h += '<text class="num" x="' + X(f) + '" y="' + (Y(6) + 23) + '">' + f + '</text>'; });
  for (s = 1; s <= 6; s++) for (f = 0; f <= MAX_FRET; f++) {
    var n = by[(OPEN_ABS[s] + f) % 12]; if (!n) continue;
    var cl = (n.semis === 0 ? 'rt' : sc.blue && n.semis === 6 ? 'bl' : 'nt') + (sel && !sel[s + ':' + f] ? ' off' : '');
    h += '<g class="' + cl + '" data-m="' + (OPEN_ABS[s] + f) + '" data-s="' + s + '"><circle cx="' + X(f) + '" cy="' + Y(s) + '" r="10.500"/><text x="' + X(f) + '" y="' + (Y(s) + 3.800) + '">' + (st.g ? n.deg : n.name.replace('#', '\u266f').replace(/b/g, '\u266d')) + '</text></g>';
  }
  w.svg.setAttribute('viewBox', '0 0 ' + (34 + MAX_FRET * 35) + ' 158'); w.svg.innerHTML = h;
  w.svg.setAttribute('aria-label', pinName(st) + ': ' + notes.map(function (n) { return n.name; }).join(', '));
  w.ttl.textContent = pinName(st); w.el.setAttribute('aria-label', 'Escala fixada: ' + pinName(st));
  Array.prototype.forEach.call(w.rs.options, function (o) { o.textContent = scRoot(+o.value, st.id).sym; }); w.rs.value = String(st.r); w.is.value = st.id;
  w.ps.textContent = '';
  [-1].concat(pos.map(function (x, i) { return i; })).forEach(function (i) {
    var b = hx('button', '', i < 0 ? 'Braço todo' : String(i + 1)); b.type = 'button'; b.setAttribute('aria-pressed', String(st.p === i)); if (i >= 0) b.title = 'Posição ' + (i + 1) + ': casas ' + pos[i].lo + ' a ' + pos[i].hi;
    b.addEventListener('click', function () { st.p = i; pinDraw(w); pinSave(); }); w.ps.appendChild(b);
  });
  w.fs.hidden = sc.semis.length < 7;
  w.fs.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === (st.f || '3'))); });
  w.ls.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.v === (st.g ? 1 : 0))); });
}
/* toca a posição escolhida; no braço todo, uma oitava a partir da tônica mais grave */
function pinPlay(w) {
  var st = w.st, pos = pinPos(st), ns;
  if (st.p >= 0) ns = pos[st.p].notes.map(function (n) { return OPEN_ABS[n.s] + n.f; }).sort(function (a, b) { return a - b; });
  else { var r = 40 + ((st.r - 4) % 12 + 12) % 12; ns = SCALE_BY_ID[st.id].semis.map(function (v) { return r + v; }).concat(r + 12); }
  try {
    ctxOk(); sampWarm('guitar'); var t = AC.c.currentTime + 0.05, old = Au.inst; Au.inst = 'guitar';
    try { ns.forEach(function (m, i) { pluckSite(m, t + i * 0.2, 0.7, 0.3); }); } finally { Au.inst = old; }
  } catch (e) { /* sem áudio */ }
}
/* as formas de um acorde, na mesma ordem dos cartões do dicionário */
function pinForms(st) {
  var q = QUALITY_BY_ID[st.q], root = chRoot(st.r, st.q), out = [];
  function casa(n) { return n > 1 ? 'casa ' + n : 'posição aberta'; }
  if (st.b != null && st.i !== 'uk') return LIG.bassForms(st.r, st.q, st.i, st.b);
  if (st.i === 'uk') return LIG.ukeShapes(st.r, q).map(function (u) { var d = LIG.ukeSvg(u.fr, st.r); return { svg: d.svg, t: 'Ukulele', s: casa(d.start), play: function () { LIG.ukeStrum(u.fr); } }; });
  if (st.i === 'pn') {
    var ivs = q.iv.slice().sort(function (a, b) { return a - b; }), base = 48 + st.r, N = ['Fundamental', '1ª inversão', '2ª inversão', '3ª inversão', '4ª inversão'];
    for (var k = 0; k < Math.min(ivs.length, 5); k++) (function (k) {
      var ms = ivs.map(function (iv, j) { return base + iv + (j < k ? 12 : 0); }).sort(function (a, b) { return a - b; });
      out.push({ svg: LIG.pianoSvg(ms, base + (k === 0 ? 0 : 12)), t: N[k], s: 'baixo: ' + spell(root.sym, ivs[k], labelOf(q, ivs[k])), play: function () { LIG.pianoPlay(ms); } });
    })(k);
    return out;
  }
  var nn = q.iv.length, VF = LIG.VFORMS ? LIG.VFORMS[nn] : null, inv = ['fundamental no baixo', '1ª inversão', '2ª inversão', '3ª inversão'];
  if (VF && st.v !== 'caged') {
    var vk = Object.keys(VF), vs = VF[st.v === 'a' ? vk[0] : vk[1]];
    vs.sets.forEach(function (set) {
      for (var i = 0; i < nn; i++) (function (i) {
        var shs = inversionShapes(st.r, st.q, i, set, vs.seq, vs.span); if (!shs.length) return;
        var d = LIG.chordSvg(shs[0].notes, q); out.push({ svg: d.svg, t: inv[i].charAt(0).toUpperCase() + inv[i].slice(1), s: 'cordas ' + set.join(' ') + ' · ' + casa(d.start), play: function () { LIG.dictStrum(shs[0].notes); } });
      })(i);
    });
    return out;
  }
  return instances(st.r, st.q).map(function (x) { var d = LIG.chordSvg(x.notes, q); return { svg: d.svg, t: 'Forma de ' + x.shape, s: casa(d.start), play: function () { LIG.dictStrum(x.notes); } }; });
}
function pinChordName(st) { var r = chRoot(st.r, st.q), q = QUALITY_BY_ID[st.q]; return r.sym + q.sfx + (st.b != null && st.i !== 'uk' ? '/' + LIG.bassInfo(r, q, st.b).name : ''); }
function pinChordDraw(w) {
  var st = w.st, L = pinForms(st), q = QUALITY_BY_ID[st.q]; if (!L.length) return;
  st.n = ((st.n % L.length) + L.length) % L.length;
  var f = L[st.n];
  w.form = f; w.ttl.textContent = pinChordName(st); w.el.setAttribute('aria-label', 'Acorde fixado: ' + pinChordName(st));
  w.el.style.setProperty('--q', 'oklch(0.55 0.17 ' + (st.i === 'pn' ? 215 : st.i === 'uk' ? 50 : q.h) + ')');
  w.dg.textContent = ''; w.dg.appendChild(f.svg);
  w.t.textContent = f.t; w.s.textContent = f.s; w.ct.textContent = (st.n + 1) + ' de ' + L.length;
}
function pinChordMake(st) {
  var el = hx('section', 'pin-w pin-c' + (st.i === 'pn' ? ' pn' : '')), hd = hx('header', 'pin-h'), ttl = hx('h3', '', ''), x = hx('button', 'pin-x', '');
  var dg = hx('div', 'pin-dg dcard'), cap = hx('div', 'pin-cap'), foot = hx('div', 'pin-t'), nav = hx('div', 'pin-seg'), w = { st: st, el: el, ttl: ttl, dg: dg };
  x.type = 'button'; x.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m5 5 10 10M15 5 5 15"/></svg>'; x.setAttribute('aria-label', 'Fechar este acorde'); x.title = 'Fechar';
  x.addEventListener('click', function () { pinClose(w); });
  hd.insertAdjacentHTML('afterbegin', PIN_IC); hd.appendChild(ttl); hd.appendChild(x); hd.title = 'Arraste para mover';
  w.t = hx('b', '', ''); w.s = hx('span', '', ''); w.ct = hx('span', 'pin-ct', ''); cap.appendChild(w.t); cap.appendChild(w.s);
  function seta(d, rot, path) { var b = hx('button', '', ''); b.type = 'button'; b.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + path + '"/></svg>'; b.title = rot; b.setAttribute('aria-label', rot); b.addEventListener('click', function () { st.n += d; pinChordDraw(w); pinSave(); }); return b; }
  nav.appendChild(seta(-1, 'Forma anterior', 'M10 3L5 8l5 5')); nav.appendChild(w.ct); nav.appendChild(seta(1, 'Próxima forma', 'M6 3l5 5-5 5'));
  var pl = hx('button', 'pin-play', ''); pl.type = 'button'; pl.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.500v9l7.500-4.500z"/></svg>'; pl.setAttribute('aria-label', 'Ouvir o acorde'); pl.title = 'Ouvir';
  pl.addEventListener('click', function () { if (w.form) w.form.play(); });
  foot.appendChild(nav); foot.appendChild(pl);
  el.appendChild(hd); el.appendChild(dg); el.appendChild(cap); el.appendChild(foot);
  pinDrag(w, hd);
  PINS.push(w); document.body.appendChild(el); pinChordDraw(w); pinFront(w);
  return w;
}
/* primeiro espaço livre, do canto direito para a esquerda, sem cobrir o dicionário aberto nem outra janela */
function pinSlot(w) {
  var W = document.documentElement.clientWidth, H = window.innerHeight, ww = w.el.offsetWidth, hh = w.el.offsetHeight, pan = $('dpanel');
  var lim = pan && !pan.hidden ? pan.getBoundingClientRect().left - 12 : W - 16;
  var R = PINS.filter(function (p) { return p !== w; }).map(function (p) { return p.el.getBoundingClientRect(); });
  for (var x = lim - ww; x >= 8; x -= 24) for (var y = 72; y + hh <= H - 12; y += 12) {
    if (R.every(function (r) { return x + ww + 8 <= r.left || x >= r.right + 8 || y + hh + 8 <= r.top || y >= r.bottom + 8; })) { pinPlace(w, x, y); return; }
  }
  pinPlace(w, lim - ww - PINS.length * 24, 72 + PINS.length * 24);
}
function pinChordAdd(o) {
  if (!PIN_MQ.matches) return;
  var all = PINS.filter(function (p) { return p.st.k === 'c'; });
  var w = all.filter(function (p) { var a = p.st; return a.r === o.r && a.q === o.q && a.i === o.i && a.v === o.v && a.n === o.n && a.b === o.b; })[0];
  if (!w) {
    if (all.length >= 8) pinClose(all[0]);
    w = pinChordMake({ k: 'c', r: o.r, q: o.q, i: o.i, v: o.v, n: o.n, b: o.b });
    pinSlot(w); pinSave();
  }
  pinFront(w); w.el.classList.remove('flash'); void w.el.offsetWidth; w.el.classList.add('flash');
}
function pinDrag(w, hd) {
  var st = w.st, el = w.el, d = null;
  el.addEventListener('pointerdown', function () { pinFront(w); }, true);
  hd.addEventListener('pointerdown', function (e) { if (e.button || e.target.closest('button')) return; e.preventDefault(); d = { x: e.clientX - st.x, y: e.clientY - st.y }; hd.setPointerCapture(e.pointerId); el.classList.add('mvg'); });
  hd.addEventListener('pointermove', function (e) { if (d) pinPlace(w, e.clientX - d.x, e.clientY - d.y); });
  function fim() { if (!d) return; d = null; el.classList.remove('mvg'); pinSave(); }
  hd.addEventListener('pointerup', fim); hd.addEventListener('pointercancel', fim);
}
function pinSeg(rot, list, set) {
  var g = hx('div', 'pin-seg'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', rot);
  list.forEach(function (x) { var b = hx('button', '', x[1]); b.type = 'button'; b.dataset.v = x[0]; b.addEventListener('click', function () { set(x[0]); }); g.appendChild(b); });
  return g;
}
function pinMake(st) {
  var el = hx('section', 'pin-w'), hd = hx('header', 'pin-h'), ttl = hx('h3', '', ''), x = hx('button', 'pin-x', ''), tools = hx('div', 'pin-t'), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), foot = hx('div', 'pin-t');
  var rs = document.createElement('select'), is = document.createElement('select'), ps = hx('div', 'pin-seg pin-ps'), w = { st: st, el: el, ttl: ttl, svg: svg, rs: rs, is: is, ps: ps }, i, grp = {};
  x.type = 'button'; x.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m5 5 10 10M15 5 5 15"/></svg>'; x.setAttribute('aria-label', 'Fechar esta escala'); x.title = 'Fechar';
  x.addEventListener('click', function () { pinClose(w); });
  hd.insertAdjacentHTML('afterbegin', PIN_IC); hd.appendChild(ttl); hd.appendChild(x); hd.title = 'Arraste para mover';
  rs.setAttribute('aria-label', 'Tônica'); is.setAttribute('aria-label', 'Escala');
  for (i = 0; i < 12; i++) rs.appendChild(new Option('', String(i)));
  SCALES.forEach(function (sc) { var g = grp[sc.group]; if (!g) { g = grp[sc.group] = document.createElement('optgroup'); g.label = sc.group || 'Outras'; is.appendChild(g); } g.appendChild(new Option(sc.pt, sc.id)); });
  rs.addEventListener('change', function () { st.r = +rs.value; pinDraw(w); pinSave(); });
  is.addEventListener('change', function () { st.id = is.value; st.p = -1; pinDraw(w); pinSave(); });
  w.fs = pinSeg('Digitação', [['3', '3 por corda'], ['box', 'Vertical']], function (v) { st.f = v === 'box' ? v : ''; st.p = -1; pinDraw(w); pinSave(); });
  w.ls = pinSeg('Mostrar', [[0, 'Notas'], [1, 'Graus']], function (v) { st.g = v; pinDraw(w); pinSave(); });
  tools.appendChild(rs); tools.appendChild(is); tools.appendChild(w.fs); tools.appendChild(w.ls);
  var pl = hx('button', 'pin-play', ''); pl.type = 'button'; pl.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.500v9l7.500-4.500z"/></svg>'; pl.setAttribute('aria-label', 'Ouvir a escala'); pl.title = 'Ouvir a posição escolhida';
  pl.addEventListener('click', function () { pinPlay(w); });
  foot.appendChild(ps); foot.appendChild(pl);
  el.appendChild(hd); el.appendChild(tools); el.appendChild(svg); el.appendChild(foot);
  if (st.w) el.style.width = st.w + 'px';
  pinDrag(w, hd);
  /* a largura se ajusta pelo canto, e fica guardada */
  el.addEventListener('pointerup', function () { if (el.offsetWidth && el.offsetWidth !== (st.w || 520)) { st.w = el.offsetWidth; pinSave(); } });
  PINS.push(w); document.body.appendChild(el); pinDraw(w); pinFront(w);
  return w;
}
function pinAdd(r, id) {
  if (!SCALE_BY_ID[id] || !PIN_MQ.matches) return;
  var w = PINS.filter(function (p) { return p.st.r === r && p.st.id === id; })[0], esc = PINS.filter(function (p) { return !p.st.k; });
  if (!w) {
    if (esc.length >= 6) pinClose(esc[0]);
    w = pinMake({ r: r, id: id, p: -1, g: 0, f: '' });
    pinSlot(w); pinSave();
  }
  pinFront(w); w.el.classList.remove('flash'); void w.el.offsetWidth; w.el.classList.add('flash');
}
function pinInit() {
  var L = [];
  try { L = JSON.parse(localStorage.getItem('fretta_pins') || '[]'); } catch (e) { /* ok */ }
  if (PIN_MQ.matches && Array.isArray(L)) L.slice(0, 14).forEach(function (o) {
    if (o && o.k === 'c') {
      if (!QUALITY_BY_ID[o.q] || !(o.r >= 0 && o.r < 12)) return;
      var c = pinChordMake({ k: 'c', r: o.r | 0, q: o.q, i: o.i === 'pn' || o.i === 'uk' ? o.i : 'gt', v: o.v === 'a' || o.v === 'b' ? o.v : 'caged', n: o.n | 0, x: +o.x || 0, y: +o.y || 72, b: o.b >= 0 && o.b < 12 ? o.b | 0 : undefined }); pinPlace(c, c.st.x, c.st.y); return;
    }
    if (!o || !SCALE_BY_ID[o.id] || !(o.r >= 0 && o.r < 12)) return;
    var w = pinMake({ r: o.r | 0, id: o.id, p: o.p >= 0 ? o.p | 0 : -1, g: o.g ? 1 : 0, f: o.f === 'box' ? 'box' : '', x: +o.x || 0, y: +o.y || 72, w: +o.w > 0 ? +o.w : 0 }); pinPlace(w, w.st.x, w.st.y);
  });
  window.addEventListener('resize', function () { PINS.forEach(function (w) { w.el.hidden = !PIN_MQ.matches; if (PIN_MQ.matches) pinPlace(w, w.st.x, w.st.y); }); });
  /* o dicionário foi desenhado antes: redesenha com o botão de fixar */
  LIG.dictRefresh(); PIN_MQ.addEventListener && PIN_MQ.addEventListener('change', LIG.dictRefresh);
  var host = $('panel-scales'); if (!host) return;
  var b = pinBtn('Fixar esta escala na tela'); b.classList.add('pin-page'); b.appendChild(hx('span', '', 'Fixar na tela'));
  b.addEventListener('click', function () { pinAdd(S.s.root, S.s.id); });
  /* dentro da linha "Tocar junto": como filho direto da grade, empurrava as duas colunas e abria um vão */
  ($('s-fixa') || host).appendChild(b);
}
setTimeout(pinInit, 0);
var dscTab = null;
function drScaleBox() {
  var I = drScaleInfo(), nm = I ? drKeyNm(I.key) + (I.key.mode === 'maj' ? ' maior' : ' menor') : '';
  drBox('Escalas para esta harmonia', I ? 'Tom provável: ' + nm + '. Toque numa escala para vê-la no braço.' : 'Marque acordes na linha de cima e as escalas aparecem aqui.', function (bx) {
    if (!I) return;
    bx.classList.add('dr-wide');
    var tabs = hx('div', 'dr-tabs'), host = hx('div', 'dr-sp'), tb = {};
    tabs.setAttribute('role', 'tablist');
    function row(id, r, chips) {
      var b = hx('button', 'b dr-go' + (chips && !chips.length ? ' quiet' : ''), ''); b.type = 'button';
      b.appendChild(hx('span', 'n', dscName(id, r)));
      if (chips && chips.length) b.appendChild(hx('span', 'cs', chips.map(dscSym).join(' · ')));
      b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3l5 5-5 5"/></svg>');
      b.addEventListener('click', function () { drScaleGo(id, r); });
      if (!PIN_MQ.matches) return b;
      var w = hx('div', 'dr-pinrow'), pn = pinBtn('Fixar ' + dscName(id, r) + ' na tela'); pn.addEventListener('click', function () { pinAdd(r, id); });
      w.appendChild(b); w.appendChild(pn); return w;
    }
    function show(id) {
      dscTab = id; host.textContent = '';
      Object.keys(tb).forEach(function (k) { tb[k].setAttribute('aria-selected', String(k === id)); });
      if (id === 'pen') {
        host.appendChild(hx('h4', 'dr-sub', 'Pentatônicas e blues que cobrem mais acordes'));
        var l = hx('div', 'dr-scl');
        I.pen.forEach(function (x) { var b = row(x.id, x.r, null); b.querySelector('.n').after(hx('span', 'cs', x.ok + ' de ' + I.n + ' acordes')); l.appendChild(b); });
        host.appendChild(l); return;
      }
      var f = I.fams.filter(function (x) { return x.F.id === id; })[0];
      host.appendChild(hx('h4', 'dr-sub', dscName(f.F.par, f.r)));
      host.appendChild(hx('p', 'dr-sub-n', f.ok === I.n ? 'Cobre todos os ' + I.n + ' acordes.' : 'Cobre ' + f.ok + ' de ' + I.n + ' acordes. Fora: ' + f.out.map(dscSym).join(', ') + '.'));
      var l2 = hx('div', 'dr-scl'); f.rows.forEach(function (x) { l2.appendChild(row(x.id, x.r, x.chips)); });
      host.appendChild(l2);
    }
    var order = I.fams.slice().sort(function (a, b) { return b.ok - a.ok; }), first = order[0].F.id;
    I.fams.forEach(function (f) {
      var b = hx('button', 'dr-tab', ''); b.type = 'button'; b.setAttribute('role', 'tab');
      b.appendChild(hx('span', 'tn', f.F.tab)); b.appendChild(hx('span', 'tc', f.ok + ' de ' + I.n));
      b.addEventListener('click', function () { show(f.F.id); }); tabs.appendChild(b); tb[f.F.id] = b;
    });
    var pb = hx('button', 'dr-tab', ''); pb.type = 'button'; pb.setAttribute('role', 'tab'); pb.appendChild(hx('span', 'tn', 'Penta')); pb.appendChild(hx('span', 'tc', I.pen.length ? I.pen[0].ok + ' de ' + I.n : '—'));
    pb.addEventListener('click', function () { show('pen'); }); tabs.appendChild(pb); tb.pen = pb;
    bx.appendChild(tabs); bx.appendChild(host); show(dscTab && tb[dscTab] ? dscTab : first);
  }, function (row) { var d = drOkBtn(); d.addEventListener('click', drBoxClose); row.appendChild(d); });
}
function dcFindBox() {
  drBox('Achar o acorde', 'Toque nas casas como se estivesse tocando. O nome aparece ao lado.', function (bx) {
    var pn = $('panel-idf'), dc = $('idf-dic');
    if (!pn) return;
    bx.classList.add('idfbox');
    idfHome = document.createComment('idf'); pn.parentNode.insertBefore(idfHome, pn);
    pn.hidden = false; bx.appendChild(pn);
    if (dc) dc.lastElementChild.textContent = 'Usar no Dicionário';
    setTimeout(function () { if (window.Idf && idfHome) window.Idf.set([-1, -1, -1, -1, -1, -1]); }, 0);
  }, function (row) {
    var d = drOkBtn(); d.addEventListener('click', drBoxClose); row.appendChild(d);
  });
}
function drMixLbl() {
  var bs = document.querySelectorAll('#d-grid .dr-lb, #d-grid .dr-cl, #d-grid .dr-bl, #d-grid .dr-pl');
  for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('mute', !drAudible(bs[i].dataset.l));
  document.querySelectorAll('#d-grid .dr-lwrap[data-id]').forEach(function (w) { var id = w.dataset.id, c = w.querySelectorAll('.dr-lctl'); c[0].setAttribute('aria-pressed', String(!!S.dr.mute[id])); c[1].setAttribute('aria-pressed', String(!!S.dr.solo[id])); });
  drAllSync();
}
function swUI() {
  var r = $('g-dsw'), D = S.dr, t = DM[D.m].sp !== 4, v = D.sw; r.disabled = t; r.value = t ? 50 : v;
  $('g-dswv').textContent = t ? (D.m === '78' ? 'Não se aplica' : 'Já é ternário') : v + '% ' + (v <= 50 ? 'reto' : v < 58 ? 'leve' : v < 65 ? 'médio' : v < 69 ? 'tercina' : 'forte');
  r.setAttribute('aria-valuetext', $('g-dswv').textContent);
}
/* nome e dica; com partes, os da parte aberta */
function drNameSync() {
  var D = S.dr, id = drCurPre(), p = DPRE_BY[id], mu = drMulti() && !D.pre, all = document.querySelectorAll('#g-dsty .qpanel button'), j;
  var nm = $('d-name'); nm.textContent = '';
  nm.appendChild(hx('span', 'dn-t', p ? p.n : 'Padrão livre'));
  if (drMulti()) { var pn = drPartNow(), bd = hx('span', 'st-c dr-pbadge', ''); bd.dataset.p = pn.i; bd.appendChild(hx('b', '', 'Parte ' + pn.n)); nm.appendChild(bd); }
  frettaKw($('d-tip'), mu ? (p ? 'Estilo de base: ' + p.n + '. ' : '') + 'Escolher um estilo troca só esta parte.' : p ? p.tip : 'Toque nas casas para montar o seu padrão.');
  for (j = 0; j < all.length; j++) all[j].setAttribute('aria-pressed', String(!!p && all[j].dataset.id === id));
  if (window.drPselSync) window.drPselSync(); $('d-pbl').textContent = p ? p.n : 'Escolher estilo';
}
function drSync() {
  var D = S.dr, p = DPRE_BY[D.pre], M = DM[D.m];
  drNameSync(); mark('g-dkit', D.kit); mark('g-dmeter', D.m); swUI(); 
  LIG.markTgl('g-dopt', { click: D.click, all: D.all, hmy: D.hmy }); mark('g-dring', D.ring); mark('g-droom', D.room); (function () { var r = $('g-drv'); if (r) { r.value = String(Math.round(D.rv * 100)); r.disabled = D.room === 'n'; $('g-drvv').textContent = Math.round(D.rv * 100) + '%'; } })(); mark('g-dhum', D.hl); ['c', 'b'].forEach(function (k) { var rg = $('g-dr' + k), ou = $('g-dr' + k + 'v'), pc = Math.round((k === 'c' ? (D.ci === 'guitar' ? (Au.grv.t === 'n' ? 0 : Au.grv.v) : D.rc) : D.rb) * 100); if (rg) { rg.value = String(pc); if (ou) ou.textContent = pc + '%'; } });
  if (DV.dTabs) DV.dTabs();
  selSync();
  if (LIG.dStar) { var fo = !!D.pre && LIG.DFAV.indexOf(D.pre) >= 0, tt = !D.pre ? 'Salvar padrão' : fo ? (p && p.raw ? 'Favorito salvo: gerenciar' : 'Tirar dos favoritos') : 'Favoritar'; LIG.dStar.classList.toggle('on', fo); LIG.dStar.setAttribute('aria-pressed', String(fo)); LIG.dStar.setAttribute('aria-label', tt); LIG.dStar.title = tt; }
}
function selMirror(ids) {
  ids.forEach(function (id) {
    var grp = $(id); if (!grp || grp._sel) return;
    var w = document.createElement('span'), sl = document.createElement('select'), bs = grp.querySelectorAll('button');
    w.className = 'seg-selw'; sl.className = 'seg-sel'; sl.setAttribute('aria-label', grp.getAttribute('aria-label') || '');
    [].forEach.call(bs, function (b) { var o = document.createElement('option'); o.value = b.dataset.id; o.textContent = b.textContent; sl.appendChild(o); });
    sl.addEventListener('change', function () { var b = grp.querySelector('button[data-id="' + sl.value + '"]'); if (b && !b.disabled) b.click(); selSync(); });
    w.appendChild(sl); grp.parentNode.insertBefore(w, grp); grp.classList.add('has-sel'); grp._sel = sl;
  });
  selSync();
}
function selSync() {
  DSELS.forEach(function (id) {
    var grp = $(id), sl = grp && grp._sel; if (!sl) return;
    var on = grp.querySelector('button[aria-pressed="true"]'), bs = grp.querySelectorAll('button'), all = true;
    sl.value = on ? on.dataset.id : '';
    [].forEach.call(bs, function (b) { if (!b.disabled) all = false; });
    sl.disabled = all;
  });
}
function drFull() { drStruct(); drBuild(); drStUI(); drSync(); drWarm(false); LIG.drSrc(); drSave(); }
function drOpen() { drWarm(false); LIG.drSrc(); }
function drPick(id, sim) { if (window.drPselSync) window.drPselSync();
  var p = DPRE_BY[id]; if (!p) return;
  if (drMulti() && !(p.pt && p.pt.length)) {
    if (p.m === S.dr.m) { drEdit(function () { drApplyPart(p); }); return; }
    if (!sim) {
      drBox('Trocar a música toda?', p.n + ' é em ' + DM[p.m].name + ' e as partes estão em ' + DM[S.dr.m].name + '. Desfazer traz as partes de volta.', function () {}, function (row) {
        var c = hx('button', 'b', 'Cancelar'), ok = hx('button', 'b prim', 'Trocar'); c.type = ok.type = 'button'; c.addEventListener('click', drBoxClose); ok.addEventListener('click', function () { drBoxClose(); drPick(id, true); }); row.appendChild(c); row.appendChild(ok);
      });
      return;
    }
  }
  var was = Dru.isOn() && p.m !== S.dr.m; if (was) Dru.stop();
  drApply(p); if (!Dru.isOn()) LIG.setBpm(p.bpm);
  drFull(); if (was) Dru.start();
}
function drPresetsBuild() {
  var groups = LIG.groupBy(DPRE, function (p) { return p.g; }).map(function (g) { return { cap: g.cap, items: g.items.map(function (p) { return { id: p.id, text: p.n }; }) }; });
  var fv = DPRE.filter(function (p) { return LIG.DFAV.indexOf(p.id) >= 0; });
  if (fv.length) groups.unshift({ cap: 'Favoritos', items: fv.map(function (p) { return { id: p.id, text: p.n }; }) });
  DV.dTabs = LIG.mkTabs('g-dsty', groups, S.dr, 'gtab', drCurPre, function (id) { drPick(id); });
  [].forEach.call(document.querySelectorAll('#g-dsty .qpanel button'), drMini);
  if (window.drPselFill) window.drPselFill();
}
function drSaveBox() {
  var D = S.dr, base = DPRE_BY[D.pre] && !DPRE_BY[D.pre].raw ? DPRE_BY[D.pre].n : 'Meu padrão', inp = null;
  drBox('Salvar padrão', 'Fica em Meus padrões e nos favoritos, guardado neste navegador.', function (bx) {
    inp = hx('input', 'dr-name-in', ''); inp.type = 'text'; inp.maxLength = 40; inp.value = base + ' ' + (LIG.DUSR.length + 1); inp.setAttribute('aria-label', 'Nome do padrão');
    bx.appendChild(inp);
  }, function (row) {
    var c = hx('button', 'b', 'Cancelar'), ok = hx('button', 'b prim', 'Salvar');
    c.type = ok.type = 'button';
    c.addEventListener('click', drBoxClose);
    ok.addEventListener('click', function () { drSaveNow((inp.value || '').trim() || base); });
    row.appendChild(c); row.appendChild(ok);
  });
  setTimeout(function () { if (inp) { inp.focus(); inp.select(); } }, 30);
}
function drStarClick() {
  var D = S.dr, id = D.pre, p = DPRE_BY[id], i = LIG.DFAV.indexOf(id);
  if (!id || !p) { drSaveBox(); return; }
  if (i < 0) { LIG.DFAV.push(id); drStore(LIG.DFAV_KEY, LIG.DFAV); drPresetsBuild(); drSync(); return; }
  if (!p.raw) { LIG.DFAV.splice(i, 1); drStore(LIG.DFAV_KEY, LIG.DFAV); drPresetsBuild(); drSync(); return; }
  drBox(p.n, 'Padrão salvo por você. Tirar dos favoritos mantém ele em Meus padrões.', function () {}, function (row) {
    var c = hx('button', 'b', 'Cancelar'), un = hx('button', 'b', 'Tirar dos favoritos'), del = hx('button', 'b dr-danger', 'Apagar padrão');
    c.type = un.type = del.type = 'button';
    c.addEventListener('click', drBoxClose);
    un.addEventListener('click', function () { var j = LIG.DFAV.indexOf(id); if (j >= 0) LIG.DFAV.splice(j, 1); drStore(LIG.DFAV_KEY, LIG.DFAV); drBoxClose(); drPresetsBuild(); drSync(); });
    del.addEventListener('click', function () { drDelUser(id); });
    row.appendChild(c); row.appendChild(un); row.appendChild(del);
  });
}
function drDelUser(id) {
  var p = DPRE_BY[id], ix = DPRE.indexOf(p);
  LIG.DUSR = LIG.DUSR.filter(function (x) { return x.id !== id; }); if (ix >= 0) DPRE.splice(ix, 1); delete DPRE_BY[id];
  LIG.DFAV = LIG.DFAV.filter(function (x) { return x !== id; });
  drStore(LIG.DUSR_KEY, LIG.DUSR); drStore(LIG.DFAV_KEY, LIG.DFAV);
  if (S.dr.pre === id) S.dr.pre = '';
  drBoxClose(); drPresetsBuild(); drSync(); drSave();
}
function drSaveNow(name) {
  var D = S.dr, id = 'u' + Date.now().toString(36), cp = function (o) { return JSON.parse(JSON.stringify(o || {})); };
  var p = { id: id, g: 'Meus padrões', n: name, m: D.m, bars: D.bars, bpm: S.m.bpm, kit: D.kit, sw: D.sw, tip: 'Padrão salvo por você neste navegador.', raw: true, rows: cp(D.rows), chords: cp(D.chords), bass: cp(D.bass), sub: cp(D.sub), cv: cp(D.cv), bv: cp(D.bv), cx: cp(D.cx), bx: cp(D.bx), ar: cp(D.ar), ab: cp(D.ab), lv: D.lv, pt: cp(D.pt), od: cp(D.od), fl: cp(D.fl), gr: D.gr };
  if (!D.pt.length) p.pt = p.od = [];
  LIG.DUSR.push(p); DPRE.push(p); DPRE_BY[id] = p; drStore(LIG.DUSR_KEY, LIG.DUSR);
  if (LIG.DFAV.indexOf(id) < 0) LIG.DFAV.push(id); drStore(LIG.DFAV_KEY, LIG.DFAV);
  drBoxClose(); D.pre = id; D.gtab = p.g; drSave(); drPresetsBuild(); drFull();
}
function drMidiBytes() {
  var D = S.dr, M = DM[D.m], PPQ = 480, sq = drSeq(false), tot = sq.length * M.n, st = M.st || PPQ / M.sp, bt = st * M.sp, tps = bt * (M.f || 1) * S.m.bpm / 60, end = tot * st, dr = [], ac = [], bx = [], pd = [], ml = [], k;
  function nota(l, t0, dur, ch, n, v) { t0 = Math.max(0, Math.round(t0)); l.push([t0, 1, ch, n, Math.max(1, Math.min(127, Math.round(v)))], [Math.max(t0 + 1, Math.round(t0 + dur)), 0, ch, n, 0]); }
  [['c', ac, 0], ['b', bx, 1]].forEach(function (w) {
    var evs = drEvs(w[0]).filter(function (e) { return !e.r; });
    sq.forEach(function (Q, p) { DV.BSQ = { s: sq, p: p }; evs.forEach(function (e) {
      if (Math.floor(e.k / M.n) !== Q.b) return;
      var c = w[0] === 'c', t1 = (e.at + (p - Q.b) * M.n) * st, dur = Math.min(dEvDur(e, st / tps) * tps, end - t1);
      var aq = c ? drArpOf('c', e.ck) : e.f || e.cut ? '' : drArpOf('b', e.k);
      if (aq) {
        var ad = c ? dur : Math.min(2.5 * tps, dur);
        drArpHits(c ? drVoiced(e.n, D.ci, e.ck).map(function (n) { return n.m; }) : drArpBass(e.k, e.n), aq, ad, st, c ? e.at - e.ck : 0, c && !!(e.lv || e.f || e.cut)).forEach(function (h) { nota(w[1], t1 + h[1], h[2], w[2], h[0], c ? 80 * (e.vm || 1) * dVm(D.cv[e.ck]) : 88 * dVm(D.bv[e.k])); });
        return;
      }
      (c ? drVoiced(e.n, D.ci, e.ck).map(function (n) { return n.m; }) : drBassNotes(e.k, e.n)).forEach(function (n) { nota(w[1], t1, c ? dur : Math.min(2.5 * tps, dur), w[2], n, c ? 80 * (e.vm || 1) * dVm(D.cv[e.ck]) : 88 * dVm(D.bv[e.k])); });
    }); }); DV.BSQ = null;
  });
  for (k = 0; k < tot; k++) {
    var t0 = k * st + drSwOff(k % M.n) * PPQ, qp = Math.floor(k / M.n), Q = sq[qp], fl = drFlOn(Q.b, Q.last), ant = qp && drFlOn(sq[qp - 1].b, sq[qp - 1].last), kg = Q.b * M.n + k % M.n;
    DRL.forEach(function (L) {
      var a = drAt(L.id, kg, fl, !!(ant && ant.c)), n = DGM[L.id]; if (n === undefined || a.ch === '.') return;
      var ch = a.ch, sb = a.sb, p = sb || ch, gap = sb ? bt / sb.length : st;
      p.split('').forEach(function (c, i) {
        if (c === '.') return;
        var v = c === 'X' ? 118 : c === 'o' ? 42 : 90, at = t0 + i * gap, len = Math.min(PPQ / 8, gap * 0.9), j;
        if (L.id === 'ru') { var nr = Math.max(3, Math.round(st / tps / 0.042)); for (j = 0; j < nr; j++) nota(dr, at + j * st / nr, st / nr * 0.9, 9, n, v * (c === 'X' ? 0.4 + 0.6 * j / (nr - 1) : 0.75)); return; }
        if (L.id === 'fl') { var gr = Math.min(at, 0.034 * tps); if (gr > 2) nota(dr, at - gr, gr * 0.8, 9, n, 40); }
        nota(dr, at, len, 9, n, v);
      });
    });
  }
  /* melodia e pad: o mesmo cálculo de quem toca ao vivo, andando pela ordem da música */
  (function () {
    var seq = [], i, j, q;
    sq.forEach(function (Q) { for (j = 0; j < M.n; j++) seq.push(Q.b * M.n + j); });
    var sw = function (i) { return drSwOff(i % M.n) * PPQ; };
    if (dMlOn()) seq.forEach(function (kk, i) {
      var e = dMl()[kk]; if (!e || kk >= drTot()) return;
      var t0 = i * st + sw(i);
      nota(ml, t0, Math.min(mlLen(kk) * st * 0.96, end - t0), MIDI.mch, e.m, 96 * dVm(e.v));
    });
    if (!dPdOn()) return;
    function toca(ns, t0, dur) { ns.forEach(function (n) { nota(pd, t0, Math.min(dur, end - t0), MIDI.pch, n, 62); }); }
    function voz(cs) { return drVoiced(dPadChord(cs), D.pi, cs).map(function (n) { return n.m; }).sort(function (a, b) { return a - b; }); }
    var iv = M.sp >= 4 ? 2 : 1;
    for (i = 0; i < seq.length; i++) {
      var kk = seq[i];
      if (D.pq !== 'h') {
        var cs = dChordStart(kk); if (cs < 0 || D.pm[cs] || (kk % M.n) % iv) continue;
        var ns = voz(cs), t1 = i * st + sw(i);
        if (D.pq === 'p') toca(ns, t1, iv * st * 0.85);
        else toca([ns[dArpIx(Math.floor((kk - cs) / iv), ns.length, D.pq)]], t1, iv * st * 1.8);
        continue;
      }
      var s0 = -1;
      if (dPadStart(kk)) s0 = kk;
      else if (i === 0) { for (q = kk - 1; q >= 0; q--) { if (dPadBreak(q)) break; if (dPadStart(q)) { s0 = q; break; } } }
      if (s0 < 0 || D.pm[s0]) continue;
      for (q = i + 1; q < seq.length && !dPadBreak(seq[q]) && !dPadStart(seq[q]); q++);
      toca(voz(s0), i * st, (q - i) * st);
    }
  })();
  function vlq(n) { var b = [n & 0x7f]; while ((n >>= 7)) b.unshift((n & 0x7f) | 0x80); return b; }
  function txt(s) { return s.split('').map(function (c) { c = c.charCodeAt(0); return c < 128 ? c : 63; }); }
  function trilha(nome, ini, ev) {
    var o = [0, 0xff, 0x03, nome.length].concat(txt(nome), ini), last = 0;
    ev.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    ev.forEach(function (e) { var x = vlq(e[0] - last); last = e[0]; for (var i = 0; i < x.length; i++) o.push(x[i]); o.push((e[1] ? 0x90 : 0x80) | e[2], e[3], e[4]); });
    o = o.concat(vlq(Math.max(0, Math.round(end) - last)), [0xff, 0x2f, 0]);
    return [0x4d, 0x54, 0x72, 0x6b, (o.length >>> 24) & 255, (o.length >>> 16) & 255, (o.length >>> 8) & 255, o.length & 255].concat(o);
  }
  var us = Math.round(60000000 / (S.m.bpm * (M.qf || 1)));
  var tr = [trilha((DPRE_BY[D.pre] ? DPRE_BY[D.pre].n : 'Padrao') + ' - Fretta', [0, 0xff, 0x51, 3, (us >> 16) & 255, (us >> 8) & 255, us & 255, 0, 0xff, 0x58, 4, M.ts ? M.ts[0] : M.bt, M.ts ? M.ts[1] : 2, 24, 8], []), trilha('Bateria', [], dr)];
  if (ac.length) tr.push(trilha('Acordes', [], ac));
  if (bx.length) tr.push(trilha('Baixo', [], bx));
  if (pd.length) tr.push(trilha('Pad', [], pd));
  if (ml.length) tr.push(trilha('Melodia', [], ml));
  return tr.reduce(function (o, t) { return o.concat(t); }, [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 1, 0, tr.length, PPQ >> 8, PPQ & 255]);
}
function drMidi() {
  var D = S.dr;
  var blob = new Blob([new Uint8Array(drMidiBytes())], { type: 'audio/midi' }), a = document.createElement('a');
  var fn = 'fretta-bateria-' + (D.pre || 'padrao').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + S.m.bpm + 'bpm.mid';
  a.href = URL.createObjectURL(blob); a.download = fn; document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  return fn;
}
function drMidiAsk(o) {
  var mesmo = !!(S.dr.mo || Object.keys(S.dr.rows || {}).length || Object.keys(dMl()).length);
  var tem = o.tracks.some(function (t) { return t.name === 'Bateria' || t.name === 'Melodia'; });
  if (!tem) { drBox('Nada para importar', 'Este .mid não tem as faixas Bateria nem Melodia do Fretta.', function () {}, function (row) { var ok = hx('button', 'b prim', 'Fechar'); ok.type = 'button'; ok.addEventListener('click', drBoxClose); row.appendChild(ok); }); return; }
  drBox('Importar o arquivo?', (mesmo ? 'A bateria e a melodia da grade são trocadas pelas do arquivo. ' : '') + 'Acordes, baixo e pad do arquivo não entram. Desfazer traz a grade de volta.', function () {}, function (row) {
    var c = hx('button', 'b', 'Cancelar'), ok = hx('button', 'b prim', 'Importar'); c.type = ok.type = 'button';
    c.addEventListener('click', drBoxClose); ok.addEventListener('click', function () { drBoxClose(); drMidiApply(o); }); row.appendChild(c); row.appendChild(ok);
  });
}
function drMidiApply(o) {
  var D = S.dr, ts = o.ts || [4, 4], mk = { '4-4': '44', '3-4': '34', '2-4': '24', '5-4': '54', '6-8': '68', '7-8': '78', '9-8': '98', '12-8': '128' }[ts[0] + '-' + ts[1]] || D.m;
  var M = DM[mk], tp = (M.st || 480 / M.sp) * o.div / 480, maxT = 0, bars, tot, dr = null, ml = null;
  o.tracks.forEach(function (t) { t.notes.forEach(function (n) { if (n.t > maxT) maxT = n.t; }); if (t.name === 'Bateria') dr = t; if (t.name === 'Melodia') ml = t; });
  bars = Math.max(1, Math.min(DR_MAXB, Math.ceil((maxT + 1) / (M.n * tp)))); tot = M.n * bars;
  if (Dru.isOn()) Dru.stop();
  D.m = mk; D.bars = bars; D.pre = ''; D.page = 0; D.rp = null;
  D.rows = {}; D.ml = {};
  if (dr) dr.notes.forEach(function (n) {
    var id = DGM_INV[n.m], k = Math.round(n.t / tp); if (!id || k >= tot) return;
    var r = D.rows[id] || drBlank(tot), c = n.v >= 104 ? 'X' : n.v < 60 ? 'o' : 'x';
    D.rows[id] = r.substr(0, k) + c + r.substr(k + 1);
  });
  if (ml) { D.mo = true; ml.notes.forEach(function (n) { var k = Math.round(n.t / tp); if (k < tot) D.ml[k] = { m: n.m, l: Math.max(1, Math.round(n.d / tp)) }; }); }
  if (o.tempo) LIG.setBpm(Math.round(60000000 / o.tempo / (M.qf || 1)));
  drStruct(); drFull(); drMixLbl(); drMixBuild(); drSave();
}
var midIn = document.createElement('input');
/* ganchos: o que os módulos de baixo chamam aqui */
ligar('drHistUI', function () { return drHistUI; });
ligar('drSrc', function () { return drSrc; });
ligar('drVis', function () { return drVis; });
ligar('drPage', function () { return drPage; });
ligar('drStSync', function () { return drStSync; });

export { BS_OPS, DFIG, ML_OPS, PINS, PIN_MQ, bassUI, bsGen, dBx, dcFindBox, dgBtn, dgFaz, drAdvPaint, drApply, drAudition, drBox, drBoxClose, drBsBox, drBuild, drChInstLbl, drChordPaint, drChordSym, drClearBox, drEdit, drFull, drGoto, drHcBox, drHistGo, drHistUI, drMenu, drMeterSet, drMidi, drMidiAsk, drMixBuild, drMixLbl, drMixOpen, drMlLbl, drOkBtn, drPadLbl, drPage, drPager, drPartDel, drPick, drPresetsBuild, drResize, drRollBox, drScaleBox, drSrc, drStPlace, drStUI, drStarClick, drSubFig, drSubRefresh, drSync, drTrkBox, druToggle, idfHome, knUI, lpEl, lpFaixa, midIn, midiIn, pinAdd, pinBtn, pinChordAdd, pinClose, pinDraw, pinSave, pxOk, selMirror, sndBox, swUI };
