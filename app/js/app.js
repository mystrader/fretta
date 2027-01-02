import { AC, NS, $, svg, ROOT_BY_PC, DEG_LB, S, FONTS, mkRoot, chRoot, scRoot, rtPlain, degRoot, scNm, rootNames, mark, hx, fit } from 'fretta/nucleo';
import { aoParar, pararTudo } from 'fretta/paradas';
import { CH_INSTS, BS_INSTS, BS_BY, BS_OLD, BS_AKA, bsInst, CH_DR, chInst, OPENM2, Au, auMus, auMusBs, drMusRv, gRvSet, INST_ICON, pluck, GOPEN, sampThen, gSync, gtrUI, SAMP, SY_W, SY_EXT, SY_P, SY_D, SY_X, SY_FIG, SY_DL, DL_FIG, DLB, PX0, PXL, dlMs, dlPoe, dlBus, fxTem, fxSync, syPre, syLr, syHz, syIni, syGet, syQ, syVivo, SY_LIM, syOk, sampGet, sampWarm, sampPaint, sampStop, pluckSite, padNote, metClick, woodHit, auDrums, drNoise, drTone, DRUM, mkClock, DRVERB, rvBuf, Fora, ctxOk } from 'fretta/audio';
import { MIDI_GM, MIDI_WK, MIDI_NAMES, MIDI, midiSave, midiStatus, midiEnsure, midiRaw, midiNote, midiPanic, cadSiteOn, cadMidiOn, MIDIG } from 'fretta/midi';
import { DBS, DBT, DFL_T, DG, DHM, DLV, DM, DPRE, DPRE_BY, DPT_N, DPT_ORD, DPT_REP, DRB, DRL, DROOMK, DRRV, DRSTU, DRTRIM, DR_MAXB, DSELS, DV, HC, KN, ML_INSTS, PAD_INSTS, PIN_IC, REC, SN, bsGet, bsSet, dBa, dChordStart, dFig, dFigNs, dGen, dHc, dLig, dLv, dMl, dSnd, dVc, dVok, dVp, dXOk, dgBars, drBassOk, drBsX, drChordNotes, drChordOk, drCompose, drCurPre, drFigL, drFlHalf, drGs, drH, drLoadList, drLpNome, drMulti, drPartNow, drPartOf, drParts, drRow, drSeqBars, drSnap, drStruct, drSubGet, drSubSet, drTot, drVal, drVol, hcCasas, hcGera, hcPoe, hcSave, ligar, midRead, mlBarGet, mlBarSet, mlName, pinName, pinPos, rpObj, rpSet, swN } from 'fretta/bateria/dados';
import { DQ, Dru, dPadG, ddOk, drChoke, drFetch, drPadStop, drRoomSend, drSave, drWarm, pxGet, recVzPara } from 'fretta/bateria/motor';
import { BS_OPS, DFIG, ML_OPS, PINS, PIN_MQ, bassUI, bsGen, dBx, dcFindBox, dgBtn, dgFaz, drAdvPaint, drApply, drAudition, drBox, drBoxClose, drBsBox, drBuild, drChInstLbl, drChordPaint, drChordSym, drClearBox, drEdit, drFull, drGoto, drHcBox, drHistGo, drHistUI, drMenu, drMeterSet, drMidi, drMidiAsk, drMixBuild, drMixLbl, drMixOpen, drMlLbl, drOkBtn, drPadLbl, drPage, drPager, drPartDel, drPick, drPresetsBuild, drResize, drRollBox, drScaleBox, drSrc, drStPlace, drStUI, drStarClick, drSubFig, drSubRefresh, drSync, drTrkBox, druToggle, idfHome, knUI, lpEl, lpFaixa, midIn, midiIn, pinAdd, pinBtn, pinChordAdd, pinClose, pinDraw, pinSave, pxOk, selMirror, sndBox, swUI } from 'fretta/bateria/telas';
(function () {
  'use strict';

  /* ---------- braço (estático) ---------- */
  var X0 = 76, XW = 908, TOP = 44, BOT = 296;
  var YS = { 1: 70, 2: 110, 3: 150, 4: 190, 5: 230, 6: 270 };
  var fx = function (n) {
    var real = (1 - Math.pow(2, -n / 12)) / (1 - Math.pow(2, -MAX_FRET / 12));
    return X0 + XW * (0.5 * real + 0.5 * n / MAX_FRET);
  };
  var cxOf = function (f) { return f === 0 ? X0 - 26 : (fx(f - 1) + fx(f)) / 2; };
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var gBoard = el('g', {}, svg);
  el('rect', { 'class': 'bsh', x: X0, y: TOP, width: fx(MAX_FRET) - X0, height: BOT - TOP, rx: 6, fill: 'var(--bd-sh)' }, gBoard);
  el('rect', { x: X0, y: TOP, width: fx(MAX_FRET) - X0, height: BOT - TOP, rx: 6, fill: 'var(--bd-fill)', stroke: 'var(--bd-line)' }, gBoard);
  [3, 5, 7, 9, 15].forEach(function (n) { el('circle', { cx: (fx(n - 1) + fx(n)) / 2, cy: 170, r: 5, fill: 'var(--bd-dot)' }, gBoard); });
  [130, 210].forEach(function (y) { el('circle', { cx: (fx(11) + fx(12)) / 2, cy: y, r: 5, fill: 'var(--bd-dot)' }, gBoard); });
  for (var n = 1; n <= MAX_FRET; n++) el('line', { x1: fx(n), x2: fx(n), y1: TOP, y2: BOT, stroke: 'var(--bd-line)', 'stroke-width': 1.1 }, gBoard);
  el('line', { x1: X0, x2: X0, y1: TOP - 1, y2: BOT + 1, stroke: 'var(--ink)', 'stroke-width': 4 }, gBoard);
  [1, 2, 3, 4, 5, 6].forEach(function (s) {
    el('line', { x1: X0 - 52, x2: fx(MAX_FRET), y1: YS[s], y2: YS[s], stroke: 'var(--bd-str)', 'stroke-width': 0.8 + s * 0.28 }, gBoard);
    el('text', { 'class': 'sname', x: X0 - 62, y: YS[s], dy: '.35em', 'text-anchor': 'middle' }, gBoard).textContent = ['E', 'B', 'G', 'D', 'A', 'E'][s - 1];
  });
  [3, 5, 7, 9, 12, 15].forEach(function (m) {
    el('text', { x: (fx(m - 1) + fx(m)) / 2, y: 322, 'text-anchor': 'middle', 'font-size': 13, fill: 'var(--bd-num)', 'font-weight': 400 }, gBoard).textContent = m;
  });
  var gTint = el('g', { 'class': 'g-tint' }, svg);
  var gDots = el('g', {}, svg);
  var gBars = el('g', {}, svg);
  var pos = {};
  var gGlide;
  for (var s = 1; s <= 6; s++) {
    for (var f = 0; f <= MAX_FRET; f++) {
      var g = el('g', { 'class': 'pos', transform: 'translate(' + cxOf(f) + ',' + YS[s] + ')' }, gDots);
      el('circle', { 'class': 'ring', r: 17 }, g);
      el('circle', { 'class': 'dot', r: 13 }, g);
      var tx = el('text', { 'class': 't', dy: '.35em' }, g);
      g.setAttribute('data-k', s + '-' + f); pos[s + '-' + f] = { g: g, t: tx, s: s, f: f, cls: 'pos', txt: '' };
    }
  }
  gGlide = el('g', { 'pointer-events': 'none' }, svg);
  function setPos(key, cls, text) {
    var p = pos[key];
    if (p.cls !== cls) { p.g.setAttribute('class', cls); p.cls = cls; }
    if (p.txt !== text) { p.t.textContent = text; p.txt = text; }
  }


  /* Região do braço: mostra só as notas de uma faixa de casas (vale para Escalas e Arpejos) */
  S.reg = 0;
  var REG = [null, { lo: 0, hi: 5 }, { lo: 5, hi: 9 }, { lo: 8, hi: 12 }, { lo: 12, hi: MAX_FRET }];
  function regionPass() {
    var R = REG[S.reg]; if (!R) return;
    Object.keys(pos).forEach(function (k) { var p = pos[k]; if (p.f < R.lo || p.f > R.hi) setPos(k, 'pos', ''); });
    var x1 = R.lo === 0 ? X0 - 40 : fx(R.lo - 1) + 2, x2 = fx(R.hi) - 2;
    el('rect', { x: x1, y: TOP - 8, width: x2 - x1, height: BOT - TOP + 16, rx: 10, fill: 'var(--q)', 'fill-opacity': 0.07, stroke: 'var(--q)', 'stroke-opacity': 0.3 }, gTint);
  }

  /* ---------- botões ---------- */
  function mkBtn(it, cls, onPick) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'b' + (cls ? ' ' + cls : '');
    if (it.num !== undefined) {
      b.classList.add('pcard');
      var nn = document.createElement('i'); nn.className = 'nn'; nn.textContent = it.num;
      var tx = document.createElement('span'); tx.className = 'tx'; tx.textContent = it.text;
      if (it.sub) { var sm0 = document.createElement('small'); sm0.textContent = it.sub; tx.appendChild(sm0); }
      b.appendChild(nn); b.appendChild(tx);
    } else {
    b.textContent = it.text;
    if (it.sub) { b.classList.add('two'); var sm = document.createElement('small'); sm.textContent = it.sub; b.appendChild(sm); }
    }
    b.dataset.id = it.id;
    if (it.aria) b.setAttribute('aria-label', it.aria);
    if (it.h !== undefined) { b.classList.add('hue'); b.style.setProperty('--h', it.h); }
    b.addEventListener('click', function () { onPick(it.id); });
    return b;
  }
  function buildSeg(id, items, onPick, cls) {
    var grp = $(id);
    items.forEach(function (it) { grp.appendChild(mkBtn(it, cls, onPick)); });
    if (/^g-(m|r|d|n|cad)opt$/.test(id)) [].forEach.call(grp.querySelectorAll('button'), function (b) { b.classList.add('sw'); });
  }
  function buildGroups(id, groups, onPick) {
    var host = $(id);
    groups.forEach(function (gr) {
      var d = document.createElement('div'); d.className = 'grp';
      var cap = document.createElement('span'); cap.className = 'gcap'; cap.textContent = gr.cap;
      var seg = document.createElement('div'); seg.className = 'seg';
      gr.items.forEach(function (it) { seg.appendChild(mkBtn(it, '', onPick)); });
      d.appendChild(cap); d.appendChild(seg); host.appendChild(d);
    });
  }
  function groupBy(list, keyFn) {
    var order = [], map = {};
    list.forEach(function (x) { var k = keyFn(x); if (!map[k]) { map[k] = []; order.push(k); } map[k].push(x); });
    return order.map(function (k) { return { cap: k, items: map[k] }; });
  }

  buildSeg('g-label', [{ id: 'iv', text: 'Intervalos' }, { id: 'nt', text: 'Notas' }], function (id) { if (S.tab === 'arp') S.a.fing = false; S.label = id; render(); });
  (function () {
    var IC = { iv: '<path d="M2.5 4v8M13.5 4v8M5 8h6M6.5 6.200L4.800 8l1.700 1.800M9.500 6.200L11.200 8l-1.700 1.800"/>', nt: '<path d="M6.500 12V3.500l6-1.300v8"/><circle cx="4.700" cy="12" r="1.800"/><circle cx="10.700" cy="10.200" r="1.800"/>' };
    [].forEach.call($('g-label').children, function (b) { b.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 16 16" aria-hidden="true">' + IC[b.dataset.id] + '</svg>'); });
  })();
  var rootItems = ROOTS.map(function (r) { return { id: r.pc, text: r.sym, aria: r.pt }; });
  buildSeg('g-root', rootItems, function (id) { S.c.root = +id; render(true); });
  var REG_ITEMS = [{ id: 0, text: 'Braço todo' }, { id: 1, text: '1–5', aria: 'Casas 1 a 5' }, { id: 2, text: '5–9', aria: 'Casas 5 a 9' }, { id: 3, text: '8–12', aria: 'Casas 8 a 12' }, { id: 4, text: '12+', aria: 'Da casa 12 em diante' }];
  function pickReg(id) { S.reg = +id; if (S.reg) { S.s.div = false; S.a.div = false; } render(true); }
  buildSeg('g-sroot', rootItems, function (id) { S.s.root = +id; S.s.anchor = null; S.s.auto = true; render(true); });
  /* tipo do acorde: um grupo por vez (essenciais, tríades, sétimas, tensões) */
  var QTABS = [{ id: 'ess', cap: 'Essenciais', ids: ['maj', 'min', '7', 'maj7', 'm7', 'm7b5', 'dim', 'sus4', 'add9'] }]
    .concat(groupBy(QUALITIES, function (q) { return q.group; }).map(function (g) {
      return { id: g.cap, cap: g.cap === 'Sextas e sétimas' ? 'Sextas e sétimas' : g.cap, ids: g.items.map(function (q) { return q.id; }) };
    }));
  /* monta as abas em host; botao(q, seg) põe o botão do tipo, guarda(id) lembra a aba aberta. Devolve o que acompanha o tipo escolhido */
  function qTabs(host, pre, botao, guarda) {
    var bar = document.createElement('div'), panels = {}, lastQ = null, homeTab = null, aba = 'ess', q = 'maj';
    function sync(novoQ) {
      q = novoQ || q;
      var cur = QTABS.filter(function (x) { return x.id === aba; })[0];
      /* o tipo escolhido precisa estar sempre à vista: se não está neste grupo, abre o grupo dele */
      if (q !== lastQ && cur.ids.indexOf(q) < 0) { cur = QTABS.filter(function (x) { return x.ids.indexOf(q) >= 0; })[1] || QTABS[0]; aba = cur.id; }
      if (q !== lastQ) homeTab = aba;
      lastQ = q;
      var shown = QTABS.some(function (x) { return x.id === aba && x.ids.indexOf(q) >= 0; }), firstOther = null;
      QTABS.forEach(function (tb) { if (!firstOther && tb.id !== aba && tb.ids.indexOf(q) >= 0) firstOther = tb.id; });
      if (homeTab && homeTab !== aba && QTABS.some(function (x) { return x.id === homeTab && x.ids.indexOf(q) >= 0; })) firstOther = homeTab;
      QTABS.forEach(function (tb) {
        var b = bar.querySelector('[data-tab="' + tb.id.replace(/"/g, '') + '"]'), on = tb.id === aba;
        b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
        var sh = !on && !shown && tb.id === firstOther; b.classList.toggle('has', sh); b.querySelector('.qsel').textContent = sh ? QUALITY_BY_ID[q].label : '';
        panels[tb.id].hidden = !on;
      });
      if (guarda) guarda(aba);
    }
    bar.className = 'qtabs'; bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', 'Grupo de tipos de acorde');
    host.appendChild(bar);
    QTABS.forEach(function (tb) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'qtab'; b.id = pre + tb.id.replace(/\W/g, '');
      b.setAttribute('role', 'tab'); b.dataset.tab = tb.id;
      b.innerHTML = '<span></span><em></em><i class="qsel"></i>'; b.firstChild.textContent = tb.cap; b.children[1].textContent = tb.ids.length;
      b.addEventListener('click', function () { aba = tb.id; sync(); });
      bar.appendChild(b);
      var seg = document.createElement('div'); seg.className = 'seg qpanel'; seg.setAttribute('role', 'tabpanel'); seg.setAttribute('aria-labelledby', b.id); seg.dataset.tab = tb.id;
      tb.ids.forEach(function (id) { botao(QUALITY_BY_ID[id], seg); });
      seg.addEventListener('click', function (e) { if (e.target.closest('.b')) homeTab = tb.id; }, true);
      host.appendChild(seg); panels[tb.id] = seg;
    });
    bar.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!k) return;
      var i = QTABS.map(function (x) { return x.id; }).indexOf(aba), n = QTABS[(i + k + QTABS.length) % QTABS.length];
      aba = n.id; sync(); bar.querySelector('[data-tab="' + n.id + '"]').focus(); e.preventDefault();
    });
    return sync;
  }
  S.c.qtab = 'ess';
  window.qTabsSync = (function () {
    var sync = qTabs($('g-q'), 'qtab-', function (q, seg) {
      seg.appendChild(mkBtn({ id: q.id, text: q.label, h: q.h, aria: q.pt }, '', function (v) { bassKeep(S.c, v); S.c.q = v; render(true); }));
    }, function (aba) { S.c.qtab = aba; });
    return function () { sync(S.c.q); };
  })();
  /* botões do baixo pela função da nota: 3ª (ou 4ª/2ª no sus), 5ª e 7ª (ou 6ª). Devolve posições em iv, 0 = não tem; as tensões ficam em "Outra nota" */
  function bassSlots(q) {
    function pos(l) { for (var i = 0; i < l.length; i++) { var k = q.iv.indexOf(l[i]); if (k > 0) return k; } return 0; }
    return [pos([4, 3, 5, 2]), pos([7, 6, 8]), pos([10, 11, 9])];
  }
  /* ao trocar o tipo, o baixo segue a função: quem estava na 3ª continua na 3ª */
  function bassKeep(st, novo) {
    var i = bassSlots(QUALITY_BY_ID[st.q]).indexOf(+st.bm), k = i < 0 || !+st.bm ? -1 : bassSlots(QUALITY_BY_ID[novo])[i];
    if (k >= 0) st.bm = k ? String(k) : 'r';
  }
  /* classe de altura do baixo guardado em st (bm, bp), ou null quando é a tônica */
  function bassOf(st, rootPc, q) {
    var m = st.bm, pc;
    if (m === 'o') pc = st.bp; else if (m !== 'r' && q.iv[+m] !== undefined) pc = (rootPc + q.iv[+m]) % 12; else return null;
    return pc === rootPc % 12 ? null : pc;
  }
  /* o caminho de volta: marca em st o baixo pc (null = tônica) */
  function bassPut(st, rootPc, qid, pc) {
    if (pc == null || pc < 0 || pc === rootPc) { st.bm = 'r'; return; }
    var q = QUALITY_BY_ID[qid], i = q.iv.map(function (x) { return (rootPc + x) % 12; }).indexOf(pc);
    st.bm = i > 0 && bassSlots(q).indexOf(i) >= 0 ? String(i) : 'o'; st.bp = pc;
  }
  /* grau, grafia e nome do baixo dentro do acorde */
  function bassInfo(root, q, bass) {
    var d = (bass - root.pc + 12) % 12, ix = q.iv.map(function (x) { return x % 12; }).indexOf(d), tone = ix >= 0;
    var lab = tone ? labelOf(q, q.iv[ix]) : funcLabel(q, d);
    return { d: d, ix: ix, tone: tone, lab: lab, name: tone ? spell(root.sym, q.iv[ix], lab) : chRoot(bass, 'maj').sym };
  }
  /* baixo do acorde: tônica, um grau (3ª, 5ª, 7ª) ou outra nota; a corda do baixo escolhe a forma */
  S.c.bm = 'r'; S.c.bp = 0; S.c.bs = 'auto';
  buildSeg('g-cbass', [{ id: 'r', text: 'Tônica' }, { id: '1', text: '3ª' }, { id: '2', text: '5ª' }, { id: '3', text: '7ª' }, { id: 'o', text: 'Outra nota' }], function (id) { if (+id) id = String(bassSlots(QUALITY_BY_ID[S.c.q])[id - 1]); S.c.bm = id; S.c.bs = 'auto'; if (id === 'o') { S.c.bp = (S.c.root + 10) % 12; } render(true); });
  buildSeg('g-cbn', rootItems, function (id) { S.c.bp = +id; render(true); });
  buildSeg('g-cbs', [{ id: 'auto', text: 'Auto' }, { id: '6', text: '6ª' }, { id: '5', text: '5ª' }, { id: '4', text: '4ª' }, { id: '3', text: '3ª' }, { id: 'all', text: 'Todas' }], function (id) { S.c.bs = id; render(); });
  /* posição automática e todas as formas valem para a forma CAGED ou, com outro baixo, para a corda do baixo */
  function cAlvo() { return chordBass() === null ? 'shape' : 'bs'; }
  $('c-auto').addEventListener('click', function () { var k = cAlvo(); S.c[k] = S.c[k] === 'auto' ? S.c.atual : 'auto'; S.c.lo = null; render(true); });
  $('c-todas').addEventListener('click', function () { var k = cAlvo(); if (S.c[k] === 'all') S.c[k] = S.c.antes || 'auto'; else { S.c.antes = S.c[k]; S.c[k] = 'all'; } render(true); });
  $('c-all').addEventListener('click', function () { S.c.all = !S.c.all; render(); });
  $('c-ghost').addEventListener('click', function () { S.c.ghost = !S.c.ghost; render(); });
  /* abas de grupo reutilizáveis: um grupo por vez, o escolhido sempre à vista */
  function mkTabs(hostId, groups, st, key, curId, pick) {
    var host = $(hostId), bar = document.createElement('div'), panels = {}, lastId = null, homeTab = null;
    bar.className = 'qtabs'; bar.setAttribute('role', 'tablist');
    host.className = 'qhost'; host.textContent = ''; host.appendChild(bar);
    groups.forEach(function (g) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'qtab'; b.id = 'tab-' + hostId + '-' + g.cap.replace(/\W/g, '');
      b.setAttribute('role', 'tab'); b.dataset.tab = g.cap; b.innerHTML = '<span></span><em></em><i class="qsel"></i>'; b.firstChild.textContent = g.cap; b.children[1].textContent = g.items.length;
      b.addEventListener('click', function () { st[key] = g.cap; sync(); });
      bar.appendChild(b);
      var seg = document.createElement('div'); seg.className = 'seg ink qpanel'; seg.setAttribute('role', 'tabpanel'); seg.setAttribute('aria-labelledby', b.id); seg.dataset.tab = g.cap;
      g.items.forEach(function (it) { seg.appendChild(mkBtn(it, '', pick)); });
      seg.addEventListener('click', function (e) { if (e.target.closest('.b')) homeTab = g.cap; }, true);
      host.appendChild(seg); panels[g.cap] = seg;
    });
    function has(g, id) { return g.items.some(function (x) { return x.id === id; }); }
    function sync() {
      var id = curId(), cur = groups.filter(function (x) { return x.cap === st[key]; })[0];
      if (!cur) cur = groups[0], st[key] = cur.cap;
      if (id !== lastId && !has(cur, id)) { var fg = groups.filter(function (x) { return has(x, id); })[0]; if (fg) { cur = fg; st[key] = cur.cap; } }
      if (id !== lastId) homeTab = st[key];
      lastId = id;
      var shown = has(cur, id), firstOther = null;
      groups.forEach(function (g) { if (!firstOther && g.cap !== st[key] && has(g, id)) firstOther = g.cap; });
      var hg = groups.filter(function (x) { return x.cap === homeTab; })[0];
      if (hg && homeTab !== st[key] && has(hg, id)) firstOther = homeTab;
      groups.forEach(function (g) {
        var b = bar.querySelector('[data-tab="' + g.cap + '"]'), on = g.cap === st[key];
        b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
        var sh = !on && !shown && g.cap === firstOther; b.classList.toggle('has', sh); b.querySelector('.qsel').textContent = sh ? g.items.filter(function (x) { return x.id === id; })[0].text : '';
        panels[g.cap].hidden = !on;
      });
    }
    bar.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      var i = groups.map(function (x) { return x.cap; }).indexOf(st[key]), n = groups[(i + d + groups.length) % groups.length];
      st[key] = n.cap; sync(); bar.querySelector('[data-tab="' + n.cap + '"]').focus(); e.preventDefault();
    });
    return sync;
  }
  S.s.stab = 'Maior e menor natural';
  var sTabsSync = mkTabs('g-scale', groupBy(SCALES, function (x) { return x.group; }).map(function (g) {
    return { cap: g.cap, items: g.items.map(function (x) { return { id: x.id, text: x.name }; }) };
  }), S.s, 'stab', function () { return S.s.id; }, function (id) { S.s.id = id; S.s.derFrom = null; S.s.deg = 0; S.s.pos = 0; S.s.anchor = null; if (SCALE_BY_ID[id].group === 'Pentatônicas e blues' || SCALE_BY_ID[id].group === 'Japonesas' || SCALE_BY_ID[id].blue) S.s.div = true; S.s.auto = true; csShow('', 's'); render(true); $('s-tq').focus({ preventScroll: true }); });
  ['overlay', 'bghost', 'others', 'blue', 'avoid'].forEach(function (id) { $('s-' + id).addEventListener('click', function () { S.s[id] = !S.s[id]; render(true); }); });
  (function () {
    function op(s, v, t) { var o = document.createElement('option'); o.value = v; o.textContent = t; s.appendChild(o); }
    var ver = $('s-ver'); op(ver, 'pos', 'Em posições'); REG_ITEMS.forEach(function (x) { op(ver, x.id, x.aria || x.text); });
    ver.addEventListener('change', function () {
      S.s.anchor = null;
      if (ver.value === 'pos') { S.s.div = true; S.s.auto = true; S.reg = 0; render(true); } else { S.s.div = false; pickReg(ver.value); }
    });
  })();
  var FING = [{ id: '3nps', text: '3 notas por corda', aria: 'Três notas por corda, em diagonal' }, { id: 'box', text: 'Vertical (4 casas)', aria: 'Caixa vertical, como no violão clássico' }];
  FING.forEach(function (x) { var o = document.createElement('option'); o.value = x.id; o.textContent = x.text; $('s-fing').appendChild(o); });
  /* pentatônica: 2 notas por corda ou o desenho estendido, com 3. Escolha só da aba Escalas (S.s.ext); S.fing vale também para Acorde × escala */
  var optExt = document.createElement('option'); optExt.value = 'ext'; optExt.textContent = 'Estendida (3 por corda)';
  function estendida(n) { return n === 5 && !!S.s.ext && S.fing !== 'box'; }
  function posEscala(pcs, rp) { return estendida(pcs.length) ? scalePositions(pcs, 2, true) : scalePos(pcs, pcs.length, rp); }
  function digitacao(n) {
    var s = $('s-fing'); s.options[0].textContent = n >= 7 ? FING[0].text : '2 notas por corda';
    if (n === 5) { if (!optExt.parentNode) s.insertBefore(optExt, s.options[1]); } else if (optExt.parentNode) optExt.remove();
    s.value = estendida(n) ? 'ext' : S.fing;
  }
  $('s-fing').addEventListener('change', function () { S.s.ext = this.value === 'ext'; S.fing = S.s.ext ? '3nps' : this.value; S.s.auto = true; S.s.pos = 0; render(true); });
  $('s-open').addEventListener('click', function () { $('btn-open').click(); });
  /* Modelos CAGED: para cada forma do acorde da tônica, janela de 5 casas que começa uma casa abaixo da forma */
  function cagedWin(pcs, w) {
    var has = {}; pcs.forEach(function (x) { has[x] = 1; });
    var notes = [];
    for (var s = 6; s >= 1; s--) for (var f = w; f <= w + 4 && f <= MAX_FRET; f++) { var pc = pcAt(s, f); if (has[pc]) notes.push({ s: s, f: f, pc: pc }); }
    return notes;
  }
  function cagedBox(pcs, rp) {
    var has = {}; pcs.forEach(function (x) { has[x] = 1; });
    var maj = !!has[(rp + 4) % 12] || !has[(rp + 3) % 12], out = [], seen = {};
    instances(rp, maj ? 'maj' : 'min').forEach(function (ins) {
      var w = Math.max(0, ins.lo - 1); if (seen[w]) return; seen[w] = 1;
      var notes = cagedWin(pcs, w); if (notes.length < 8) return;
      var fr = notes.map(function (n) { return n.f; });
      out.push({ k: Math.max(0, pcs.indexOf(notes[0].pc)), full: w + 4 <= MAX_FRET, notes: notes, lo: Math.min.apply(null, fr), hi: Math.max.apply(null, fr), shape: ins.shape, w: w });
    });
    return out.sort(function (a, b) { return a.lo - b.lo || a.hi - b.hi; });
  }
  function scalePos(pcs, n, rp) { return S.fing === 'box' ? cagedBox(pcs, rp) : scalePositions(pcs, n >= 7 ? 3 : 2); }
  buildSeg('g-iroot', rootItems, function (id) { S.i.root = +id; S.i.focus = null; render(true); });
  S.i.qtab = 'Tríades';
  var iTabsSync = mkTabs('g-iq', [
    { cap: 'Tríades', items: ['maj', 'min', 'dim', 'aug'].map(function (id) { var x = QUALITY_BY_ID[id]; return { id: id, text: x.label, h: x.h }; }) },
    { cap: 'Tétrades', items: ['maj7', '7', 'm7', 'm7b5', 'dim7'].map(function (id) { var x = QUALITY_BY_ID[id]; return { id: id, text: x.label, h: x.h }; }) }
  ], S.i, 'qtab', function () { return S.i.q; }, function (id) { S.i.q = id; S.i.inv = 0; S.i.set = 0; S.i.focus = null; csShow('', 'i'); render(true); $('i-tq').focus({ preventScroll: true }); });
  $('i-all').addEventListener('click', function () { S.i.all = !S.i.all; render(); });
  $('i-dedos').addEventListener('click', function () { S.i.fing = !S.i.fing; render(); });
  buildSeg('g-stack', [{ id: 3, text: 'Tríades' }, { id: 4, text: 'Tétrades' }], function (id) { S.s.stack = +id; render(true); });

  var fpanel = $('fpanel'), fbtn = $('btn-font');
  ['Tradicionais', 'Modernas', 'Com personalidade', 'Futuristas'].forEach(function (g) {
    var box = document.createElement('div'); box.className = 'fgrp';
    var lab = document.createElement('span'); lab.textContent = g; box.appendChild(lab);
    Object.keys(FONTS).forEach(function (k) {
      if (FONTS[k].g !== g) return;
      var c = document.createElement('button'); c.type = 'button'; c.className = 'fchip'; c.dataset.k = k;
      c.textContent = FONTS[k].name; c.style.fontFamily = FONTS[k].fam + ', system-ui, sans-serif';
      c.addEventListener('click', function () { S.font = k; applyFont(); });
      box.appendChild(c);
    });
    fpanel.appendChild(box);
  });
  fbtn.addEventListener('click', function () {
    var open = fpanel.hidden; fpanel.hidden = !open; fbtn.setAttribute('aria-expanded', String(open));
  });


  /* controles: linhas longas ocupam a largura toda; as curtas dividem a linha em duas colunas */

  /* tema claro/escuro */
  (function () {
    var b = $('btn-theme'), root = document.documentElement;
    root.removeAttribute('data-theme');
    function sync() {
      var d = root.getAttribute('data-theme') === 'dark';
      b.setAttribute('aria-pressed', String(d)); b.setAttribute('aria-label', d ? 'Ativar modo claro' : 'Ativar modo escuro'); b.setAttribute('data-tip', d ? 'Modo claro' : 'Modo escuro');
    }
    b.addEventListener('click', function () {
      var d = root.getAttribute('data-theme') !== 'dark';
      root.classList.add('themeanim');
      if (d) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
      sync();
      setTimeout(function () { root.classList.remove('themeanim'); }, 450);
    });
    sync();
  })();
  function applyFont() {
    var F = FONTS[S.font], root = document.documentElement.style;
    root.setProperty('--fd', F.fam); root.setProperty('--fw1', F.w1); root.setProperty('--fw2', F.w2);
    var ui = F.ui ? F.fam : "'Oxanium'";
    root.setProperty('--fui', ui);
    root.setProperty('--font', ui + ", 'Segoe UI', system-ui, sans-serif");
    $('font-cur').textContent = F.name;
    Array.prototype.forEach.call(fpanel.querySelectorAll('.fchip'), function (c) { c.setAttribute('aria-pressed', String(c.dataset.k === S.font)); });
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  }

  /* Ouvido e Partitura: em telas largas o braço vai para a coluna ao lado */
  function placeNeck() {
    var ns = document.querySelector('.neck-scroll'), stage = document.querySelector('.stage');
    var slot = (S.tab === 'ear' || S.tab === 'nt') && window.innerWidth >= 1180 ? $(S.tab === 'ear' ? 'e-slot' : 'n-slot') : null;
    document.body.classList.toggle('neck-side', !!slot);
    if (slot) { if (ns.parentNode !== slot) slot.appendChild(ns); }
    else if (ns.parentNode !== stage) stage.insertBefore(ns, stage.firstChild);
  }
  window.addEventListener('resize', function () { placeNeck(); var ib = $('ivbar'); if (ib && ib._place) ib._place(); });
  var BT = null, scBack = null, bkEl = null;
  function bkSync() {
    if (!bkEl) return;
    var pn = $('ptitle').querySelector('.ptxt');
    if (S.tab === 'scales' && scBack && pn) { pn.appendChild(bkEl); bkEl.hidden = false; } else bkEl.hidden = true;
  }
  function tabWarm(t) {
    if ((t !== 'dru' && t !== 'cad') || (navigator.connection && navigator.connection.saveData)) return;
    try { if (t === 'dru') { sampWarm(S.dr.ci); if (Object.keys(S.dr.bass).length) sampWarm(S.dr.bi); } else { sampWarm(Au.inst); if (S.cad.bass !== 'off') sampWarm(S.dr.bi); } } catch (e) { /* ainda carregando */ }
  }
  function setTab(t) {
    tabWarm(t);
    if (t !== 'scales') scBack = null;
    S.tab = t; if (window.trainTabUI) window.trainTabUI(t);
    $('tab-home').setAttribute('aria-selected', String(t === 'home')); $('panel-home').hidden = t !== 'home'; if (window.Inicio) Inicio.onTab(t);
    $('tab-plan').setAttribute('aria-selected', String(t === 'plan')); $('panel-plan').hidden = t !== 'plan'; if (window.Plan) Plan.onTab(t);
    $('tab-chords').setAttribute('aria-selected', String(t === 'chords'));
    $('tab-scales').setAttribute('aria-selected', String(t === 'scales'));
    $('tab-inv').setAttribute('aria-selected', String(t === 'inv'));
    $('tab-arp').setAttribute('aria-selected', String(t === 'arp'));
    $('tab-cs').setAttribute('aria-selected', String(t === 'cs'));
    $('panel-arp').hidden = t !== 'arp';
    $('panel-cs').hidden = t !== 'cs';
    $('cs-bar').hidden = t !== 'cs'; $('cs-under').hidden = t !== 'cs'; $('cs-rule').hidden = t !== 'cs'; if (t !== 'cs') csShow('');
    $('a-bar').hidden = t !== 'arp'; $('a-under').hidden = t !== 'arp'; $('g-apos').hidden = t !== 'arp'; if (t !== 'arp') csShow('', 'a');
    $('i-bar').hidden = t !== 'inv'; $('i-under').hidden = t !== 'inv'; $('i-rule').hidden = t !== 'inv'; if (t !== 'inv') csShow('', 'i');
    $('c-bar').hidden = t !== 'chords'; $('c-under').hidden = t !== 'chords'; $('g-shape').hidden = t !== 'chords'; if (t !== 'chords') csShow('', 'c');
    $('p-bar').hidden = t !== 'prog'; $('p-trilha').hidden = t !== 'prog'; $('p-under').hidden = t !== 'prog'; if (t !== 'prog') csShow('', 'p');
    $('s-bar').hidden = t !== 'scales'; $('s-under').hidden = t !== 'scales'; $('s-regua').hidden = t !== 'scales'; if (t !== 'scales') csShow('', 's');
    (t === 'chords' ? $('c-tocar') : t === 'scales' ? $('s-tocar') : document.querySelector('.chord .cbtns')).appendChild($('c-ipick'));
    $('tab-prog').setAttribute('aria-selected', String(t === 'prog'));
    $('panel-prog').hidden = t !== 'prog';
    if (t !== 'prog') stopProg();
    $('panel-inv').hidden = t !== 'inv';
    $('panel-chords').hidden = t !== 'chords';
    $('tab-dic').setAttribute('aria-selected', String(t === 'dic')); $('panel-dic').hidden = t !== 'dic';
    $('panel-scales').hidden = t !== 'scales';
    ['met', 'rit', 'dru', 'ear', 'nt', 'tun', 'cap', 'idf', 'cad', 'fun'].forEach(function (id) { $('tab-' + id).setAttribute('aria-selected', String(t === id)); $('panel-' + id).hidden = t !== id; });
    if (t !== 'tun' && window.Tun) Tun.stop();
    if (t !== 'cad' && typeof Cad !== 'undefined' && Cad) Cad.stop();
    if (REC) recVzPara(); hearStop(); if (t !== 'met') Met.stop(); if (t !== 'rit') Rit.stop(); if (typeof Dru !== 'undefined' && Dru && t !== 'dru') Dru.stop(); if (BT && t !== 'scales') BT.stop();
    placeNeck();
    var pt = { home: 'Início', plan: 'Plano', chords: 'Acordes', scales: 'Escalas', prog: 'Progressões', inv: 'Inversões', arp: 'Arpejos', cs: 'Acorde × escala', dic: 'Dicionário', met: 'Metrônomo', rit: 'Ritmos', dru: 'Bateria', ear: 'Intervalos', nt: 'Partitura', tun: 'Afinador', cap: 'Capotraste', idf: 'Montador', cad: 'Cadências', fun: 'Harmonia' };
    var pn = $('ptitle').querySelector('.ptxt'); pn.textContent = pt[t] || '';
    var SEC_H = window.SEC_H = { home: 258, plan: 215, chords: 262, scales: 300, prog: 215, inv: 190, arp: 150, cs: 75, dic: 232, met: 25, rit: 35, dru: 35, ear: 330, nt: 170, tun: 120, cap: 20, idf: 285, cad: 60, fun: 330 };
    $('ptitle').style.setProperty('--ph', SEC_H[t] !== undefined ? SEC_H[t] : 262);
    var pico = $('pico'); pico.textContent = ''; var srcI = $('tab-' + t), svI = srcI && srcI.querySelector('svg'); if (svI) pico.appendChild(svI.cloneNode(true)); if (t === 'chords') { var sm = document.createElement('small'); sm.textContent = 'base CAGED'; pn.appendChild(document.createTextNode(' ')); pn.appendChild(sm); }
    var SUBT = { dru: 'Monte o padrão e ouça com sons de bateria de verdade', home: 'Continue o estudo ou escolha por onde ir', plan: 'Siga um caminho de estudo, etapa por etapa', chords: 'Formas do acorde no braço, em posições CAGED', scales: 'Notas de uma escala e os acordes que ela forma', prog: 'Sequências de acordes para tocar em loop', inv: 'O mesmo acorde com outra nota no baixo', arp: 'Notas do acorde tocadas uma a uma', cs: 'Quais notas da escala combinam com o acorde', dic: 'Consulte acordes por tônica e tipo', met: 'Andamento, compasso e divisão do pulso', rit: 'Células e estilos rítmicos para estudar a batida', ear: 'Identifique intervalos pelo ouvido', nt: 'Leitura de notas na pauta', tun: 'Afine o instrumento pelo microfone', cap: 'Transponha a cifra e escolha a casa do capo', idf: 'Monte o acorde no braço e descubra o nome', cad: 'Monte a sequência de acordes e a duração de cada um', fun: 'Reconheça a função do acorde e a cadência' };
    var ps = pn.querySelector('.psub'); if (!ps) { ps = document.createElement('span'); ps.className = 'psub'; pn.appendChild(ps); }
    ps.textContent = SUBT[t] || '';
    bkSync();
    render(true);
  }

  /* Tocar junto: backing tracks com escalas sugeridas */
  BT = (function () {
    var Q = { maj: 'maior', min: 'menor', blues: 'blues' };
    var TRACKS = [
      { id: 'am-penta', f: 'audio/am-pentatonica.mp3', n: 'Am Pentatônica', root: 9, q: 'min', bpm: 84, dur: 182, sug: [
        { s: 'pmin', r: 9, h: 'Pentatônica menor de A: comece pelo desenho 1 e use o A como ponto de repouso.' },
        { s: 'blues', r: 9, h: 'Blues menor: a nota azul (b5) funciona como passagem entre a 4 e a 5.' },
        { s: 'nat', r: 9, h: 'Menor natural de A: as mesmas notas da escala maior de C.' },
        { s: 'dor', r: 9, h: 'Dórico de A: mais aberta, com a sexta maior.' }] },
      { id: 'blues-jam', f: 'audio/blues-jam.mp3', n: 'Blues Jam', root: 4, q: 'blues', bpm: 120, dur: 186, est: true, sug: [
        { s: 'pmin', r: 4, h: 'O clássico do blues: funciona nos três acordes do 12 compassos.' },
        { s: 'blues', r: 4, h: 'A mesma pentatônica com a nota azul (b5), boa como passagem.' },
        { s: 'bluesmaj', r: 4, h: 'Som mais doce: ótima para frases de resposta.' },
        { s: 'mix', r: 4, h: 'Mixolídio: cobre o acorde de E7 com a terça maior.' }] },
      { id: 'jazz-funk-1', f: 'audio/jazz-funk-1.mp3', n: 'Jazz Funk I', root: 0, q: 'min', bpm: 87, dur: 322, sug: [
        { s: 'dor', r: 0, h: 'Dórico: o som natural do funk e do jazz em menor.' },
        { s: 'pmin', r: 0, h: 'Pentatônica menor: segura e funcional para começar.' },
        { s: 'pm6', r: 0, h: 'Menor 6: adiciona o brilho da sexta maior.' },
        { s: 'nat', r: 0, h: 'Menor natural: mais escura, bom em trechos parados.' }] },
      { id: 'jazz-funk-2', f: 'audio/jazz-funk-2.mp3', n: 'Jazz Funk II', root: 0, q: 'min', bpm: 87, dur: 322, sug: [
        { s: 'dor', r: 0, h: 'Dórico: o som natural do funk e do jazz em menor.' },
        { s: 'pmin', r: 0, h: 'Pentatônica menor: segura e funcional para começar.' },
        { s: 'pm6', r: 0, h: 'Menor 6: adiciona o brilho da sexta maior.' },
        { s: 'nat', r: 0, h: 'Menor natural: mais escura, bom em trechos parados.' }] },
      { id: 'neo-soul', f: 'audio/neo-soul.mp3', n: 'Neo Soul', root: 2, q: 'min', bpm: 90, dur: 435, sug: [
        { s: 'dor', r: 2, h: 'Dórico: suave e moderno, a escolha do neo soul.' },
        { s: 'pmin', r: 2, h: 'Pentatônica menor: frases curtas e melódicas.' },
        { s: 'pm6', r: 2, h: 'Menor 6: dá um toque de jazz às frases.' },
        { s: 'nat', r: 2, h: 'Menor natural: mais melancólica.' }] },
      { id: 'rock-ambiente', f: 'audio/rock-ambiente.mp3', n: 'Rock Ambiente', root: 2, q: 'min', bpm: 70, dur: 684, sug: [
        { s: 'nat', r: 2, h: 'Menor natural: o clima dramático da faixa.' },
        { s: 'pmin', r: 2, h: 'Pentatônica menor: notas longas e com peso.' },
        { s: 'dor', r: 2, h: 'Dórico: tira um pouco da escuridão.' },
        { s: 'harm', r: 2, h: 'Menor harmônica: tensão extra, use no final das frases.' }] },
      { id: 'silver-lining', f: 'audio/silver-lining.mp3', n: 'Silver Lining', root: 7, q: 'maj', bpm: 114, dur: 480, sug: [
        { s: 'maj', r: 7, h: 'Escala maior: a base de tudo nesta faixa.' },
        { s: 'pmaj', r: 7, h: 'Pentatônica maior: simples e sempre soa bem.' },
        { s: 'lyd', r: 7, h: 'Lídio: o brilho típico do fusion.' },
        { s: 'mix', r: 7, h: 'Mixolídio: mais solta, com sabor de rock e funk.' }] },
      { id: 'summer-breeze', f: 'audio/summer-breeze.mp3', n: 'Summer Breeze', root: 7, q: 'maj', bpm: 97, dur: 554, sug: [
        { s: 'maj', r: 7, h: 'Escala maior: a base de tudo nesta faixa.' },
        { s: 'pmaj', r: 7, h: 'Pentatônica maior: leve e melódica.' },
        { s: 'mix', r: 7, h: 'Mixolídio: um ar descontraído.' },
        { s: 'bluesmaj', r: 7, h: 'Blues maior: a nota b3 dá um tempero.' }] },
      { id: 'groove-105', f: 'audio/groove-105.mp3', n: 'Groove 105', root: 2, q: 'maj', bpm: 105, dur: 608, est: true, sug: [
        { s: 'maj', r: 2, h: 'Escala maior de D: as mesmas notas de Bm natural.' },
        { s: 'pmaj', r: 2, h: 'Pentatônica maior de D: a mais segura.' },
        { s: 'pmin', r: 11, h: 'Pentatônica menor de B (relativa): se a faixa soar em Bm.' },
        { s: 'nat', r: 11, h: 'Menor natural de B: mesmas notas da escala maior de D.' }] },
      { id: 'mellow-groove', f: 'audio/mellow-groove.mp3', n: 'Mellow Groove', root: 6, q: 'min', dur: 584, est: true, sug: [
        { s: 'pmin', r: 6, h: 'Pentatônica menor: o ponto de partida seguro.' },
        { s: 'nat', r: 6, h: 'Menor natural: cobre todos os acordes.' },
        { s: 'dor', r: 6, h: 'Dórico: mais aberta e suave.' },
        { s: 'pm6', r: 6, h: 'Menor 6: toque de jazz.' }] },
      { id: 'wikiloops-jam', f: 'audio/wikiloops-jam.mp3', n: 'Wikiloops Jam', root: 9, q: 'min', dur: 228, est: true, sug: [
        { s: 'pmin', r: 9, h: 'Pentatônica menor de A: encaixa em todos os acordes.' },
        { s: 'nat', r: 9, h: 'Menor natural de A: as mesmas notas da escala maior de C.' },
        { s: 'dor', r: 9, h: 'Dórico: mais aberta, boa sobre o acorde de D.' },
        { s: 'blues', r: 9, h: 'Blues menor: use a nota azul como passagem.' }] }
    ];
    var NAME = { pmin: 'Pentatônica menor', pmaj: 'Pentatônica maior', pm6: 'Menor 6', blues: 'Blues menor', bluesmaj: 'Blues maior', dor: 'Dórico', mix: 'Mixolídio', nat: 'Menor natural', maj: 'Maior', lyd: 'Lídio', harm: 'Menor harmônica' };
    var SPEEDS = [1, 0.9, 0.8, 0.7, 0.5], sp = 0, cur = TRACKS[0], au = new Audio(), picked = false;
    au.loop = true; au.preload = 'none'; au.volume = 0.8;
    au.preservesPitch = true; au.mozPreservesPitch = true; au.webkitPreservesPitch = true;
    var el = { play: $('bt-play'), pick: $('bt-pick'), nm: $('bt-nm'), mt: $('bt-mt'), t0: $('bt-t0'), t1: $('bt-t1'), seek: $('bt-seek'), sp: $('bt-sp'), vol: $('bt-vol'), list: $('bt-list'), sug: $('bt-sug'), hint: $('bt-hint') };
    function fmt(t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
    function dur() { return isFinite(au.duration) && au.duration > 0 ? au.duration : cur.dur; }
    function meta(t) { return (t.q === 'min' ? chRoot(t.root, 'min') : ROOT_BY_PC[t.root]).sym + ' ' + Q[t.q] + (t.bpm ? ' · ' + t.bpm + ' bpm' : ''); }
    function ui() {
      var on = !au.paused;
      el.play.setAttribute('aria-pressed', String(on)); el.play.setAttribute('aria-label', on ? 'Pausar' : 'Tocar');
      el.t0.textContent = fmt(au.currentTime); el.t1.textContent = fmt(dur());
      el.seek.value = String(Math.round(1000 * au.currentTime / dur()));
    }
    function stop() { if (!au.paused) au.pause(); ui(); }
    function play() {
      hearStop(); if (Met.isOn()) Met.stop(); if (Rit.isOn()) Rit.stop(); if (typeof Dru !== 'undefined' && Dru && Dru.isOn()) Dru.stop();
      if (!au.src) au.src = cur.f;
      el.play.classList.add('load');
      var pr = au.play(); if (pr && pr.catch) pr.catch(function () { el.play.classList.remove('load'); hint('Não consegui carregar esta faixa. Tente de novo ou escolha outra.'); });
    }
    function activeIdx() { var S0 = S.s; for (var i = 0; i < cur.sug.length; i++) if (cur.sug[i].s === S0.id && cur.sug[i].r === S0.root) return i; return -1; }
    function hint(msg) { el.hint.textContent = msg; }
    function sync() {
      mark('bt-sug', activeIdx());
      var i = activeIdx();
      hint(i >= 0 ? cur.sug[i].h : 'Escolha uma sugestão para ver a escala no braço.' + (cur.est ? ' O tom desta faixa foi estimado pelo áudio: confira de ouvido.' : ''));
    }
    function apply(i) {
      var u = cur.sug[i], sc = SCALE_BY_ID[u.s], SS = S.s;
      SS.root = u.r; SS.id = u.s; SS.deg = 0; SS.pos = 0; SS.anchor = null;
      if (sc.group === 'Pentatônicas e blues' || sc.blue) SS.div = true;
      SS.auto = true; render(true);
    }
    function buildSug() {
      el.sug.textContent = '';
      cur.sug.forEach(function (u, i) {
        var txt = (NAME[u.s] || SCALE_BY_ID[u.s].name) + (u.r !== cur.root ? ' de ' + scRoot(u.r, u.s).sym : '');
        el.sug.appendChild(mkBtn({ id: i, text: txt }, '', function (id) { apply(+id); }));
      });
    }
    function pickTrack(t, userPick) {
      var was = !au.paused;
      cur = t; au.pause(); au.removeAttribute('src'); au.load(); au.playbackRate = SPEEDS[sp];
      el.nm.textContent = t.n; el.mt.textContent = meta(t);
      buildSug(); ui();
      var b = el.list.querySelectorAll('button'); for (var i = 0; i < b.length; i++) b[i].setAttribute('aria-selected', String(b[i].dataset.id === t.id));
      if (userPick) { apply(0); if (was) play(); }
      sync();
    }
    function openList(open) {
      el.list.hidden = !open; el.pick.setAttribute('aria-expanded', String(open));
      if (open) { var sel = el.list.querySelector('[aria-selected="true"]'); if (sel) sel.scrollIntoView({ block: 'nearest' }); }
    }
    TRACKS.forEach(function (t) {
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'option'); b.dataset.id = t.id;
      var n = document.createElement('span'); n.textContent = t.n;
      var m = document.createElement('span'); m.className = 'mt'; m.textContent = meta(t);
      b.appendChild(n); b.appendChild(m);
      b.addEventListener('click', function () { openList(false); pickTrack(t, true); });
      li.appendChild(b); el.list.appendChild(li);
    });
    el.pick.addEventListener('click', function (e) { e.stopPropagation(); openList(el.list.hidden); });
    document.addEventListener('click', function (e) { if (!el.list.hidden && !el.list.contains(e.target)) openList(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !el.list.hidden) { openList(false); el.pick.focus(); } });
    el.play.addEventListener('click', function () { if (au.paused) play(); else stop(); });
    el.seek.addEventListener('input', function () { au.currentTime = (+el.seek.value / 1000) * dur(); ui(); });
    el.vol.addEventListener('input', function () { au.volume = +el.vol.value / 100; });
    el.sp.addEventListener('click', function () { sp = (sp + 1) % SPEEDS.length; au.playbackRate = SPEEDS[sp]; el.sp.textContent = String(SPEEDS[sp]).replace('.', ',') + '×'; });
    ['timeupdate', 'play', 'pause', 'loadedmetadata', 'durationchange'].forEach(function (ev) { au.addEventListener(ev, ui); });
    au.addEventListener('playing', function () { el.play.classList.remove('load'); au.playbackRate = SPEEDS[sp]; });
    au.addEventListener('error', function () { el.play.classList.remove('load'); if (au.getAttribute('src')) hint('Não consegui carregar esta faixa. Tente de novo ou escolha outra.'); });
    pickTrack(TRACKS[0], false);
    return { stop: stop, sync: sync, pause: stop, isOn: function () { return !au.paused; } };
  })();

  /* Afinador: microfone + detecção de altura (YIN) */
  var Tun = window.Tun = (function () {
    var TUNS = [
      { id: 'std', text: 'Padrão', m: [40, 45, 50, 55, 59, 64] },
      { id: 'dropd', text: 'Drop D', m: [38, 45, 50, 55, 59, 64] },
      { id: 'half', text: 'Meio tom abaixo', m: [39, 44, 49, 54, 58, 63] },
      { id: 'dadgad', text: 'DADGAD', m: [38, 45, 50, 55, 57, 62] },
      { id: 'openg', text: 'Open G', m: [38, 43, 50, 55, 59, 62] },
      { id: 'uke', text: 'Ukulele', m: [67, 60, 64, 69] }
    ];
    var NM = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    var T = { tun: 'std', mode: 'str', on: false, stream: null, src: null, an: null, buf: null, raf: 0, last: 0, hist: [], quiet: 0 };
    try { var sv = JSON.parse(localStorage.getItem('fretta.tun') || 'null'); if (sv) { if (sv.tun) T.tun = sv.tun; if (sv.mode) T.mode = sv.mode; } } catch (e) { /* ok */ }
    function save() { try { localStorage.setItem('fretta.tun', JSON.stringify({ tun: T.tun, mode: T.mode })); } catch (e) { /* ok */ } }
    function cur() { for (var i = 0; i < TUNS.length; i++) if (TUNS[i].id === T.tun) return TUNS[i]; return TUNS[0]; }
    function nname(m) { return NM[((m % 12) + 12) % 12]; }
    function nfull(m) { return nname(m) + (Math.floor(m / 12) - 1); }
    /* YIN: devolve { hz, rms }, com hz = -1 sem sinal claro.
       Antes: tira o DC, corta graves abaixo das cordas (ronco da rede) e agudos acima de 1,5 kHz.
       Sem um vale abaixo de 0,15 usa o mais fundo, se for razoável; e confere a oitava, porque a metade do período engana quando o segundo harmônico é forte */
    function vfun(a, i) { var p = a[i - 1], q = a[i], r = a[i + 1], den = p - 2 * q + r; return den > 0 ? Math.max(0, q - (p - r) * (p - r) / (8 * den)) : q; }
    function yin(raw, sr, gate) {
      var n = raw.length, buf = T.wk && T.wk.length === n ? T.wk : (T.wk = new Float32Array(n)), m = 0, i, t, x, sum, run = 0, e = 0, best = -1, lp = 0, hp = 0, px = 0;
      var kl = 1 - Math.exp(-2 * Math.PI * 1500 / sr), kh = Math.exp(-2 * Math.PI * 55 / sr);
      for (i = 0; i < n; i++) m += raw[i]; m /= n;
      for (i = 0; i < n; i++) { lp += kl * (raw[i] - m - lp); hp = kh * (hp + lp - px); px = lp; buf[i] = hp; }
      var tauMax = Math.min(Math.floor(sr / 68), (n >> 1) - 1), tauMin = Math.max(2, Math.floor(sr / 1400)), N = n - tauMax - 1, d = new Float32Array(tauMax + 2), dr = new Float32Array(tauMax + 2);
      for (i = 0; i < N; i++) e += buf[i] * buf[i];
      var rms = Math.sqrt(e / N); if (rms < (gate || 0.0015)) return { hz: -1, rms: rms };
      d[0] = 1;
      for (t = 1; t <= tauMax; t++) { sum = 0; for (i = 0; i < N; i++) { x = buf[i] - buf[i + t]; sum += x * x; } dr[t] = sum; run += sum; d[t] = run ? sum * t / run : 1; }
      for (t = tauMin; t < tauMax; t++) if (d[t] < 0.15) { while (t + 1 < tauMax && d[t + 1] < d[t]) t++; best = t; break; }
      if (best < 0) { var g = tauMin; for (t = tauMin + 1; t < tauMax; t++) if (d[t] < d[g]) g = t; if (d[g] < 0.35) best = g; }
      if (best < 0) return { hz: -1, rms: rms };
      var b2 = best * 2, j, lo; if (b2 + 2 < tauMax) { lo = b2 - 2; for (j = b2 - 1; j <= b2 + 2; j++) if (dr[j] < dr[lo]) lo = j; if (vfun(dr, lo) < vfun(dr, best) * 0.5) best = lo; }
      var a = d[best - 1], bb = d[best], c = d[best + 1], den = a - 2 * bb + c;
      return { hz: sr / (den ? best + (a - c) / (2 * den) : best), rms: rms, q: 1 - bb };
    }
    function mhzf(m) { return 440 * Math.pow(2, (m - 69) / 12); }
    function targetFor(hz) {
      var f0 = 12 * Math.log(hz / 440) / Math.LN2 + 69, ms = cur().m, best = null, bd = 1e9, f = f0, i, d;
      if (T.mode === 'str') {
        /* pelas cordas: se a leitura caiu uma oitava acima ou abaixo de uma corda, fica com a corda */
        [0, -12, 12].forEach(function (o) { for (i = 0; i < ms.length; i++) { d = Math.abs(f0 + o - ms[i]) + (o ? 0.6 : 0); if (d < bd) { bd = d; best = i; f = f0 + o; } } });
        if (bd <= 3.5 + (f !== f0 ? 0.6 : 0)) return { m: ms[best], idx: best, cents: (f - ms[best]) * 100, f: f };
        f = f0;
      }
      var r = Math.round(f); return { m: r, idx: -1, cents: (f - r) * 100, f: f };
    }
    function buildStr() {
      var host = $('g-tstr'); host.textContent = '';
      var ms = cur().m;
      ms.forEach(function (m, i) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'b'; b.dataset.id = String(i);
        b.setAttribute('aria-label', 'Ouvir ' + nfull(m)); b.style.setProperty('--w', (1 + (ms.length - 1 - i) * (ms.length > 4 ? .7 : .5)).toFixed(1) + 'px');
        b.appendChild(document.createTextNode(nname(m)));
        var sm = document.createElement('small'); sm.textContent = nfull(m); b.appendChild(sm);
        b.addEventListener('click', function () { ref(m); });
        host.appendChild(b);
      });
    }
    function ref(m) {
      ctxOk(); pararTudo(); var keep = Au.inst; Au.inst = 'guitar'; Au.clean = true;
      try { pluck(m, AC.c.currentTime + 0.02, 0.9, 3); } finally { Au.inst = keep; Au.clean = false; }
    }
    function ticks() {
      var h = $('tn-ticks'); if (h.firstChild) return;
      for (var c = -50; c <= 50; c += 10) { var i = document.createElement('i'); if (c % 50 === 0 || c === 0) i.className = 'm'; i.style.left = (50 + c) + '%'; h.appendChild(i); }
    }
    function show(r) {
      var root = document.querySelector('#panel-tun .tun');
      if (!r) {
        $('tn-needle').style.opacity = '.25'; root.dataset.ok = '0';
        return;
      }
      /* afinado entra com 4 cents e sai com 7: a cor não pisca no limite */
      var cents = Math.max(-50, Math.min(50, r.cents)), ok = T.ok = Math.abs(r.cents) <= (T.ok ? 7 : 4);
      $('tn-n').textContent = nname(r.m); $('tn-o').textContent = String(Math.floor(r.m / 12) - 1);
      $('tn-needle').style.opacity = '1';
      $('tn-needle').style.transform = 'translateX(' + (cents * 5.4 * (Math.min($('tn-meter').clientWidth || 540, 560) / 540)) + 'px)';
      root.dataset.ok = ok ? '1' : '0';
      $('tn-msg').textContent = ok ? 'Afinada' : (r.cents < 0 ? 'Aperte a corda (grave)' : 'Afrouxe a corda (aguda)');
      $('tn-hz').textContent = r.hz.toFixed(1) + ' Hz';
      $('tn-c').textContent = (r.cents > 0 ? '+' : r.cents < 0 ? '−' : '') + Math.abs(Math.round(r.cents)) + ' cents';
      var btns = $('g-tstr').querySelectorAll('button');
      for (var i = 0; i < btns.length; i++) btns[i].setAttribute('aria-pressed', String(i === r.idx));
    }
    function median(a) { var b = a.slice().sort(function (x, y) { return x - y; }); return b[b.length >> 1]; }
    function loop(ts) {
      if (!T.on) return;
      T.raf = requestAnimationFrame(loop);
      if (ts - T.last < 45) return; T.last = ts;
      T.an.getFloatTimeDomainData(T.buf);
      var r = yin(T.buf, AC.c.sampleRate, Math.min(0.02, Math.max(0.0012, T.nf * 2))), lv = $('tn-lv');
      /* ruído de fundo: segue o mínimo e sobe devagar, assim o corte acompanha a sala */
      T.nf = Math.min(r.rms, (T.nf || 0.001) * 1.005);
      if (lv) lv.style.transform = 'scaleX(' + Math.max(0, Math.min(1, (20 * Math.log10(r.rms + 1e-9) + 60) / 50)).toFixed(3) + ')';
      if (r.hz > 0) {
        var t0 = targetFor(r.hz), hz = 440 * Math.pow(2, (t0.f - 69) / 12), fm = t0.f;
        T.quiet = 0;
        /* leitura duvidosa no meio de uma nota estável é descartada; troca de nota só depois de três leituras seguidas que concordam entre si */
        if (T.hist.length && r.q < 0.9 && Math.abs(fm - T.fm) <= 0.6) return;
        if (T.hist.length && Math.abs(fm - T.fm) > 0.6) { if (T.cd != null && Math.abs(fm - T.cd) < 0.5) T.chg++; else { T.cd = fm; T.chg = 1; } if (T.chg < 3) return; T.hist = []; T.sm = null; }
        T.chg = 0; T.cd = null; T.hist.push(hz); if (T.hist.length > 5) T.hist.shift();
        var mh = median(T.hist), tg = targetFor(mh); T.fm = tg.f;
        T.sm = T.sm == null || T.smm !== tg.m ? tg.cents : T.sm + 0.35 * (tg.cents - T.sm); T.smm = tg.m;
        tg.cents = T.sm; tg.hz = mh; show(tg);
      } else if (++T.quiet > 14) { T.hist = []; T.sm = null; T.ok = false; show(null); $('tn-msg').textContent = r.rms > T.nf * 1.6 && r.rms < 0.003 ? 'Sinal fraco: chegue o instrumento mais perto do microfone.' : 'Toque uma corda perto do microfone.'; }
    }
    function start() {
      var nd = navigator.mediaDevices;
      if (!nd || !nd.getUserMedia) { $('tn-msg').textContent = 'Este navegador não permite usar o microfone.'; return; }
      $('tn-go').disabled = true; $('tn-msg').textContent = 'Aguardando permissão do microfone…';
      audioSess('auto');
      nd.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (st) {
        ctxOk(); T.stream = st; T.src = AC.c.createMediaStreamSource(st);
        T.an = AC.c.createAnalyser(); T.an.fftSize = 4096; T.buf = new Float32Array(T.an.fftSize); T.src.connect(T.an);
        T.on = true; T.hist = []; T.quiet = 0; T.nf = 0; T.sm = null; T.chg = 0; T.ok = false; $('tn-go').disabled = false; $('tn-go').lastElementChild.textContent = 'Desligar microfone';
        $('tn-msg').textContent = 'Toque uma corda perto do microfone.'; T.raf = requestAnimationFrame(loop);
      }, function (err) {
        audioSess('playback');
        $('tn-go').disabled = false;
        $('tn-msg').textContent = (err && err.name === 'NotAllowedError') ? 'Microfone bloqueado. Libere o acesso no cadeado da barra de endereço e tente de novo.' : 'Não foi possível abrir o microfone neste aparelho.';
      });
    }
    function stop() {
      if (!T.on && !T.stream) return;
      T.on = false; cancelAnimationFrame(T.raf);
      try { if (T.src) T.src.disconnect(); } catch (e) { /* ok */ }
      if (T.stream) T.stream.getTracks().forEach(function (tr) { tr.stop(); });
      T.stream = T.src = T.an = null; audioSess('playback'); $('tn-go').lastElementChild.textContent = 'Ligar microfone'; $('tn-go').disabled = false; show(null);
      $('tn-msg').textContent = 'Microfone desligado.';
    }
    buildSeg('g-tun', TUNS.map(function (x) { return { id: x.id, text: x.text }; }), function (id) { T.tun = id; save(); buildStr(); mark('g-tun', id); });
    buildSeg('g-tmode', [{ id: 'str', text: 'Pelas cordas' }, { id: 'chr', text: 'Qualquer nota' }], function (id) { T.mode = id; save(); mark('g-tmode', id); });
    mark('g-tun', T.tun); mark('g-tmode', T.mode); buildStr(); ticks();
    $('tn-go').addEventListener('click', function () { if (T.on) stop(); else start(); });
    return { stop: stop, yin: yin };
  })();

  /* Capotraste e transposição */
  var Cap = window.Cap = (function () {
    var FL = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], SH = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    var PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    var C = { txt: 'G Em C D', capo: 0, tr: 0 };
    try { var sv = JSON.parse(localStorage.getItem('fretta.cap') || 'null'); if (sv) { if (typeof sv.txt === 'string') C.txt = sv.txt; if (typeof sv.tr === 'number') C.tr = sv.tr; } } catch (e) { /* ok */ }
    function save() { try { localStorage.setItem('fretta.cap', JSON.stringify(C)); } catch (e) { /* ok */ } }
    function rootOf(str) {
      var m = /^([A-Ga-g])([#b♯♭]?)/.exec(str); if (!m) return null;
      var pc = PC[m[1].toUpperCase()], a = m[2]; if (a === '#' || a === '♯') pc++; else if (a === 'b' || a === '♭') pc--;
      return { pc: (pc + 12) % 12, len: m[0].length, acc: a };
    }
    function parse(txt) {
      var out = [], sharp = false;
      txt.split(/[\s,;|]+(?![^()]*\))/).forEach(function (tk) {
        if (!tk) return; var parts = tk.split('/'), r = rootOf(parts[0]); if (!r) { out.push({ raw: tk, bad: true }); return; }
        var b = parts[1] ? rootOf(parts[1]) : null;
        if (r.acc === '#' || r.acc === '♯' || (b && (b.acc === '#' || b.acc === '♯'))) sharp = true;
        out.push({ pc: r.pc, sfx: parts[0].slice(r.len), bass: b ? b.pc : null, rawn: tk });
      });
      return { list: out, sharp: sharp };
    }
    function nm(pc, sharp) { return (sharp ? SH : FL)[((pc % 12) + 12) % 12]; }
    function fmt(c, sh, sharp) { if (c.bad) return c.raw; if (((sh % 12) + 12) % 12 === 0) return c.rawn.charAt(0).toUpperCase() + c.rawn.slice(1); return nm(c.pc + sh, sharp) + c.sfx + (c.bass !== null ? '/' + nm(c.bass + sh, sharp) : ''); }
    function easy(c, sh) {
      if (c.bad) return false;
      var pc = ((c.pc + sh) % 12 + 12) % 12, minor = /^m(?!aj)/.test(c.sfx);
      return minor ? (pc === 9 || pc === 4 || pc === 2) : (pc === 0 || pc === 2 || pc === 4 || pc === 7 || pc === 9);
    }
    function score(list, sh) { var n = 0; list.forEach(function (c) { if (easy(c, sh)) n++; }); return n; }
    /* mini diagrama de acorde (cordas 6 a 1; -1 = abafada, 0 = solta): formas abertas e pestana em forma de E ou de A */
    var OPEN_SH = { '0:': [-1, 3, 2, 0, 1, 0], '0:7': [-1, 3, 2, 3, 1, 0], '0:maj7': [-1, 3, 2, 0, 0, 0], '2:': [-1, -1, 0, 2, 3, 2], '2:m': [-1, -1, 0, 2, 3, 1], '2:7': [-1, -1, 0, 2, 1, 2], '2:m7': [-1, -1, 0, 2, 1, 1], '2:maj7': [-1, -1, 0, 2, 2, 2],
      '4:': [0, 2, 2, 1, 0, 0], '4:m': [0, 2, 2, 0, 0, 0], '4:7': [0, 2, 0, 1, 0, 0], '4:m7': [0, 2, 0, 0, 0, 0], '5:maj7': [-1, -1, 3, 2, 1, 0], '7:': [3, 2, 0, 0, 0, 3], '7:7': [3, 2, 0, 0, 0, 1],
      '9:': [-1, 0, 2, 2, 2, 0], '9:m': [-1, 0, 2, 2, 1, 0], '9:7': [-1, 0, 2, 0, 2, 0], '9:m7': [-1, 0, 2, 0, 1, 0], '9:maj7': [-1, 0, 2, 1, 2, 0], '11:7': [-1, 2, 1, 2, 0, 2] };
    var BAR_E = { '': [0, 2, 2, 1, 0, 0], m: [0, 2, 2, 0, 0, 0], '7': [0, 2, 0, 1, 0, 0], m7: [0, 2, 0, 0, 0, 0], maj7: [0, 2, 1, 1, 0, 0] };
    var BAR_A = { '': [-1, 0, 2, 2, 2, 0], m: [-1, 0, 2, 2, 1, 0], '7': [-1, 0, 2, 0, 2, 0], m7: [-1, 0, 2, 0, 1, 0], maj7: [-1, 0, 2, 1, 2, 0] };
    function qcls(sfx) { if (sfx === '' || sfx === 'M') return ''; if (sfx === 'm' || sfx === 'min' || sfx === '-') return 'm'; if (sfx === '7') return '7'; if (sfx === 'm7') return 'm7'; if (sfx === 'maj7' || sfx === '7M' || sfx === 'M7') return 'maj7'; return null; }
    function shapeOf(pc, sfx) {
      var q = qcls(sfx); if (q === null) return null;
      if (OPEN_SH[pc + ':' + q]) return { f: OPEN_SH[pc + ':' + q], bar: false };
      var fe = (pc - 4 + 12) % 12, fa = (pc - 9 + 12) % 12, useE = fe <= fa + 2, f = useE ? fe : fa, base = (useE ? BAR_E : BAR_A)[q];
      if (!base) return null;
      return { f: base.map(function (x) { return x < 0 ? -1 : x + f; }), bar: f > 0 };
    }
    function diagram(sh) {
      var NSV = 'http://www.w3.org/2000/svg', f = sh.f, pr = f.filter(function (x) { return x > 0; }), mx = pr.length ? Math.max.apply(null, pr) : 1, mn = pr.length ? Math.min.apply(null, pr) : 1;
      var base = mx <= 4 ? 1 : mn, X = function (i) { return 9 + i * 6.2; }, Y = function (j) { return 12 + j * 8; };
      var v = document.createElementNS(NSV, 'svg'); v.setAttribute('viewBox', '0 0 46 50'); v.setAttribute('class', 'dg'); v.setAttribute('aria-hidden', 'true');
      function el(n, a, txt) { var e = document.createElementNS(NSV, n); for (var k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; v.appendChild(e); return e; }
      for (var j = 0; j <= 4; j++) el('line', { x1: X(0), x2: X(5), y1: Y(j), y2: Y(j), 'class': j === 0 && base === 1 ? 'nut' : 'gl' });
      for (var i = 0; i < 6; i++) el('line', { x1: X(i), x2: X(i), y1: Y(0), y2: Y(4), 'class': 'gl' });
      if (base > 1) el('text', { x: 1, y: Y(0) + 6, 'class': 'bf' }, String(base));
      if (sh.bar) { var bi = [], k; for (k = 0; k < 6; k++) if (f[k] === mn) bi.push(k); if (bi.length > 1) el('rect', { x: X(bi[0]) - 2.6, y: Y(mn - base) + 1.4, width: X(bi[bi.length - 1]) - X(bi[0]) + 5.2, height: 5.2, rx: 2.6, 'class': 'dt' }); }
      f.forEach(function (fr, i) {
        if (fr < 0) { el('path', { d: 'M' + (X(i) - 2) + ' 4.5l4 4M' + (X(i) + 2) + ' 4.5l-4 4', 'class': 'mx' }); return; }
        if (fr === 0) { el('circle', { cx: X(i), cy: 6.5, r: 2.2, 'class': 'op' }); return; }
        if (sh.bar && fr === mn && f.filter(function (x) { return x === mn; }).length > 1) return;
        el('circle', { cx: X(i), cy: Y(fr - base) + 4, r: 2.7, 'class': 'dt' });
      });
      return v;
    }
    function lightbox(k, good, tr, sharp, at) {
      var prev = document.activeElement, sh2 = tr - k;
      var ov = hx('div', 'cp-lb', ''), box = hx('div', 'cp-lb-box', ''); ov.appendChild(box);
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', k === 0 ? 'Formas sem capotraste' : 'Formas com capotraste na ' + k + 'ª casa');
      var hd = hx('div', 'cp-lb-h', ''), tt = hx('div', 'cp-lb-t', k === 0 ? 'Sem capotraste' : 'Capo na ' + k + 'ª casa'), cx = hx('button', 'cp-lb-x', '');
      cx.type = 'button'; cx.setAttribute('aria-label', 'Fechar'); cx.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>';
      hd.appendChild(tt); hd.appendChild(cx); box.appendChild(hd);
      var gr = hx('div', 'cp-lb-g', '');
      good.forEach(function (c, i) {
        var shp = shapeOf(((c.pc + sh2) % 12 + 12) % 12, c.sfx), cell = hx('div', 'cp-lb-c' + (easy(c, sh2) ? ' ez' : '') + (i === at ? ' at' : ''), ''); var qh = qcls(c.sfx), HU = { '': 250, m: 300, '7': 55, m7: 335, maj7: 185 }; cell.style.setProperty('--h', qh !== null && HU.hasOwnProperty(qh) ? HU[qh] : 150);
        cell.appendChild(hx('div', 'n', fmt(c, sh2, sharp)));
        if (shp) cell.appendChild(diagram(shp)); else cell.appendChild(hx('div', 'nd', 'sem desenho'));
        var sd = hx('div', 'sd', 'soa '); sd.appendChild(hx('b', '', fmt(c, tr, sharp))); cell.appendChild(sd);
        gr.appendChild(cell);
      });
      box.appendChild(gr);
      var ft = hx('div', 'cp-lb-f', ''), use = hx('button', 'b prim', C.capo === k ? 'Em uso' : (k === 0 ? 'Usar sem capo' : 'Usar capo na ' + k + 'ª'));
      use.type = 'button'; if (C.capo === k) use.disabled = true; ft.appendChild(use); box.appendChild(ft);
      function close() { document.removeEventListener('keydown', key, true); ov.remove(); document.body.style.overflow = ''; if (prev && prev.focus) { try { prev.focus({ preventScroll: true }); } catch (e) { } } }
      function key(e) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
        else if (e.key === 'Tab') { var f = [cx, use].filter(function (n) { return !n.disabled; }), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); }
      }
      cx.addEventListener('click', close);
      ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
      use.addEventListener('click', function () { C.capo = k; save(); close(); render(); });
      document.addEventListener('keydown', key, true);
      document.body.style.overflow = 'hidden'; document.body.appendChild(ov); (C.capo === k ? cx : use).focus({ preventScroll: true }); box.scrollTop = 0;
    }
    function ordn(n) { return n === 0 ? 'sem capotraste' : n + 'ª casa'; }
    function render() {
      var P = parse(C.txt), L = P.list, tr = C.tr, res = $('cp-res'), good = L.filter(function (c) { return !c.bad; });
      var sharp = P.sharp; res.textContent = '';
      $('cp-ts').textContent = (tr > 0 ? '+' : tr < 0 ? '−' : '') + Math.abs(tr);
      $('cp-trn').textContent = tr === 0 ? 'tom original' : (Math.abs(tr) === 1 ? 'meio tom' : Math.abs(tr) / 2 === Math.round(Math.abs(tr) / 2) ? Math.abs(tr) / 2 + ' tom(ns)' : Math.abs(tr) + ' meios tons') + (tr > 0 ? ' acima' : ' abaixo');
      chain(sharp); mark('g-cpf', C.capo);
      var sg = $('cp-sug'); sg.textContent = '';
      var opts = []; for (var k = 0; k <= 9; k++) opts.push({ k: k, sc: score(good, tr - k) });
      var bestK = opts.slice().sort(function (a, b) { return b.sc - a.sc || a.k - b.k; })[0].k, n = good.length;
      /* cada casa do braço diz quantos acordes ficam fáceis com o capo ali */
      [].forEach.call($('g-cpf').children, function (b) {
        var o = opts[+b.dataset.id], sc = b.querySelector('.cp-n') || b.appendChild(hx('span', 'cp-n')), lab = o.k ? 'Capotraste na ' + o.k + 'ª casa' : 'Sem capotraste', top = n && o.k === bestK;
        sc.textContent = n ? String(o.sc) : ''; b.classList.toggle('full', !!n && o.sc === n); b.classList.toggle('mid', !!n && o.sc < n && o.sc >= n * 0.6); b.classList.toggle('best', !!top);
        b.title = lab + (n ? ': ' + o.sc + ' de ' + n + (o.sc === 1 ? ' fácil' : ' fáceis') : ''); b.setAttribute('aria-label', b.title + (top ? ', melhor opção' : ''));
      });
      if (!n) { res.textContent = 'Digite os acordes acima, como G Em C D.'; return; }
      var LO = opts[C.capo].sc;
      res.innerHTML = C.capo === bestK ? '<b></b><span class="cp-best"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2h6v4a3 3 0 0 1-6 0zM5 3.500H2.800c0 2 .9 3 2.400 3.200M11 3.500h2.200c0 2-.9 3-2.400 3.200M8 9v2.600M5.600 14h4.800M6.400 11.600h3.200"/></svg>melhor opção</span>' : '<b></b><span></span>';
      res.firstChild.textContent = C.capo ? 'Com o capotraste na ' + C.capo + 'ª casa, toque estas formas' : 'Sem capotraste, toque como está escrito';
      if (C.capo !== bestK) { res.lastChild.textContent = LO + ' de ' + n + (LO === 1 ? ' fica fácil. ' : ' ficam fáceis. '); var ir = hx('button', 'b', (bestK ? 'Ir para a ' + bestK + 'ª casa: ' : 'Tirar o capotraste: ') + opts[bestK].sc + (opts[bestK].sc === 1 ? ' fácil' : ' fáceis')); ir.type = 'button'; ir.addEventListener('click', function () { C.capo = bestK; save(); render(); }); res.lastChild.appendChild(ir); }
      var sh3 = tr - C.capo, pn = hx('div', 'cp-panel', ''), row = hx('div', 'cp-row', '');
      good.forEach(function (c, i) {
        var shp = shapeOf(((c.pc + sh3) % 12 + 12) % 12, c.sfx), q = qcls(c.sfx), ez = easy(c, sh3);
        var t = document.createElement('button'); t.type = 'button'; t.className = 'cp-tile' + (ez ? ' ez' : ''); t.style.setProperty('--h', q !== null && HUE.hasOwnProperty(q) ? HUE[q] : 150);
        t.setAttribute('aria-label', fmt(c, sh3, sharp) + ', ampliar'); 
        t.appendChild(hx('span', 'n', fmt(c, sh3, sharp)));
        if (shp) t.appendChild(diagram(shp)); else t.appendChild(hx('span', 'nd', 'sem desenho'));
        var soa = hx('span', 'soa', 'soa '); soa.appendChild(hx('b', '', fmt(c, tr, sharp))); t.appendChild(soa);
        t.appendChild(hx('span', 'tgx', ez ? 'fácil' : shp && shp.bar ? 'pestana' : 'mais difícil'));
        t.addEventListener('click', function () { lightbox(C.capo, good, tr, sharp, i); });
        row.appendChild(t);
      });
      L.filter(function (c) { return c.bad; }).forEach(function (c) { var t = hx('div', 'cp-tile bad'); t.appendChild(hx('span', 'n', c.raw)); t.appendChild(hx('span', 'nd', 'não reconheci este acorde')); row.appendChild(t); });
      var lgd = hx('div', 'cp-legend', ''), LG = [['Maior', 250], ['Menor', 300], ['7', 55], ['m7', 335], ['7M', 185]];
      LG.forEach(function (x) { var it = hx('span', 'li', ''), dot = hx('i', '', ''); dot.style.setProperty('--h', x[1]); it.appendChild(dot); it.appendChild(document.createTextNode(x[0])); lgd.appendChild(it); });
      var fa = hx('span', 'li fx', ''); fa.appendChild(hx('i', 'ez', '')); fa.appendChild(document.createTextNode('forma aberta fácil')); lgd.appendChild(fa);
      pn.appendChild(row); pn.appendChild(lgd); sg.appendChild(pn);
    }
    /* a música vira uma corrente: cada acorde é um elo, na cor do seu tipo */
    var HUE = { '': 250, m: 300, '7': 55, m7: 335, maj7: 185 };
    var SEP = /[\s,;|]+(?![^()]*\))/, TIPO = { '': 'maior', m: 'menor', '7': 'com 7ª', m7: 'menor com 7ª', maj7: 'com 7ª maior' };
    var ELO = '<svg viewBox="0 0 20 12" aria-hidden="true"><rect x="1" y="2.500" width="11" height="7" rx="3.500"/><rect x="8" y="2.500" width="11" height="7" rx="3.500"/></svg>';
    function toks() { return C.txt.split(SEP).filter(Boolean); }
    function guarda(l) { C.txt = l.join(' '); save(); render(); }
    function chain(sharp) {
      var box = $('cp-chain'), inp = $('cp-in'), l = toks(), list = parse(C.txt).list;
      [].slice.call(box.querySelectorAll('.cp-it')).forEach(function (n) { n.remove(); });
      list.forEach(function (c, i) {
        var it = hx('span', 'cp-it', ''), q = c.bad ? null : qcls(c.sfx), ch = hx('span', 'cp-chip' + (c.bad ? ' bad' : ''), ''), tx = hx('span', 'cp-ch-t', ''), x = hx('button', 'cp-x', '×');
        if (i) { var e = hx('span', 'cp-elo', ''); e.innerHTML = ELO; it.appendChild(e); }
        if (!c.bad) ch.style.setProperty('--h', q !== null && HUE.hasOwnProperty(q) ? HUE[q] : 150);
        tx.appendChild(hx('b', '', c.bad ? c.raw : fmt(c, 0, sharp)));
        tx.appendChild(hx('small', '', c.bad ? 'não reconheci' : C.tr ? 'vira ' + fmt(c, C.tr, sharp) : q !== null ? TIPO[q] : 'outro tipo'));
        x.type = 'button'; x.setAttribute('aria-label', 'Tirar ' + l[i]); x.addEventListener('click', function () { var n = toks(); n.splice(i, 1); guarda(n); $('cp-in').focus(); });
        ch.appendChild(tx); ch.appendChild(x); it.appendChild(ch); box.insertBefore(it, inp);
      });
      inp.placeholder = l.length ? '+ acorde' : 'Ex.: Am, depois Enter'; $('cp-limpa').hidden = !l.length;
    }
    function fecha(tudo) {
      var inp = $('cp-in'), p = inp.value.split(SEP), resto = tudo ? '' : p.pop(), novos = p.filter(Boolean);
      if (!novos.length) { if (tudo) inp.value = ''; return; }
      inp.value = resto || ''; guarda(toks().concat(novos));
    }
    var items = []; for (var i = 0; i <= 9; i++) items.push({ id: i, text: i === 0 ? 'Sem capo' : String(i) });
    buildSeg('g-cpf', items, function (id) { C.capo = +id; save(); render(); });
    $('cp-in').addEventListener('input', function () { fecha(false); });
    $('cp-in').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); fecha(true); }
      else if (e.key === 'Backspace' && !this.value) { var l = toks(); if (l.length) { e.preventDefault(); l.pop(); guarda(l); } }
    });
    $('cp-in').addEventListener('blur', function () { fecha(true); });
    $('cp-limpa').addEventListener('click', function () { $('cp-in').value = ''; guarda([]); $('cp-in').focus(); });
    $('cp-chain').addEventListener('click', function (e) { if (e.target === this) $('cp-in').focus(); });
    $('cp-m').addEventListener('click', function () { C.tr = Math.max(-11, C.tr - 1); save(); render(); });
    $('cp-p').addEventListener('click', function () { C.tr = Math.min(11, C.tr + 1); save(); render(); });
    render();
    return { render: render, parse: parse, fmt: fmt };
  })();

  /* Montador: monte o acorde no braço e descubra o nome */
  var Idf = window.Idf = (function () {
    var OPEN = [40, 45, 50, 55, 59, 64], X0 = 50, DX = 40, Y0 = 44, DY = 44, ROWS = 5, NS = 'http://www.w3.org/2000/svg';
    var I = { f: [-1, -1, -1, -1, -1, -1], start: 1 };
    function svgEl(n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }
    function pcsOf() {
      var ms = [], i; for (i = 0; i < 6; i++) if (I.f[i] >= 0) ms.push(OPEN[i] + I.f[i]);
      return ms;
    }
    /* devolve candidatos ordenados: {root, q, bass, exact, miss} */
    function identify(ms) {
      if (ms.length < 2) return [];
      var bass = Math.min.apply(null, ms) % 12, set = {}, list = [];
      ms.forEach(function (m) { set[m % 12] = 1; });
      var pcs = Object.keys(set).map(Number);
      if (pcs.length < 3) {
        if (pcs.length === 2) {
          var a = pcs[0], b = pcs[1], d = (b - a + 12) % 12;
          if (d === 7) return [{ txt: ROOT_BY_PC[a].sym + '5', pt: 'power chord (sem terça)', root: a, q: null }];
          if (d === 5) return [{ txt: ROOT_BY_PC[b].sym + '5', pt: 'power chord invertido (sem terça)', root: b, q: null }];
        }
        return [];
      }
      pcs.forEach(function (root) {
        var rel = {}; pcs.forEach(function (p) { rel[(p - root + 12) % 12] = 1; });
        QUALITIES.forEach(function (q) {
          var need = q.must || q.iv, ok = true, i, miss = 0, extra = 0;
          for (i = 0; i < need.length; i++) if (!rel[need[i]]) { ok = false; break; }
          if (!ok) return;
          Object.keys(rel).forEach(function (r) { if (q.iv.indexOf(+r) < 0) extra++; });
          if (extra) return;
          q.iv.forEach(function (v) { if (!rel[v]) miss++; });
          var sc = miss + (root === bass ? 0 : 0.6) + q.iv.length * 0.01;
          list.push({ root: root, q: q, bass: bass, miss: miss, sc: sc });
        });
      });
      list.sort(function (x, y) { return x.sc - y.sc; });
      return list.slice(0, 5).map(function (c) {
        var q = c.q, rt = chRoot(c.root, q.id).sym, bv = (c.bass - c.root + 12) % 12, bn = spell(rt, bv, labelOf(q, bv)), nm = rt + q.sfx + (bv ? '/' + bn : '');
        return { txt: nm, pt: ptName(rt) + ' ' + q.pt + (bv ? ', baixo em ' + ptName(bn) : '') + (c.miss ? ' (sem a quinta)' : ''), root: c.root, q: q.id, bass: bv ? c.bass : null };
      });
    }
    function draw() {
      var sv = $('idf-svg'); sv.textContent = '';
      var st = I.start, i, r;
      /* cordas e trastes */
      for (r = 0; r <= ROWS; r++) sv.appendChild(svgEl('line', { x1: X0, x2: X0 + 5 * DX, y1: Y0 + r * DY, y2: Y0 + r * DY, stroke: 'currentColor', 'stroke-opacity': r === 0 && st === 1 ? 1 : .35, 'stroke-width': r === 0 && st === 1 ? 5 : 1.2 }));
      for (i = 0; i < 6; i++) sv.appendChild(svgEl('line', { x1: X0 + i * DX, x2: X0 + i * DX, y1: Y0, y2: Y0 + ROWS * DY, stroke: 'currentColor', 'stroke-opacity': .5, 'stroke-width': 1 + (5 - i) * 0.18 }));
      if (st > 1) { var t = svgEl('text', { x: X0 - 34, y: Y0 + DY / 2 + 6, 'font-size': 18, 'font-weight': 600, fill: 'currentColor', 'text-anchor': 'middle' }); t.textContent = st; sv.appendChild(t); }
      /* marcadores do topo */
      for (i = 0; i < 6; i++) {
        var x = X0 + i * DX, v = I.f[i];
        if (v === -1) { var xl = svgEl('path', { d: 'M' + (x - 7) + ' 15L' + (x + 7) + ' 29M' + (x + 7) + ' 15L' + (x - 7) + ' 29', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-opacity': .65, fill: 'none' }); sv.appendChild(xl); }
        else if (v === 0) sv.appendChild(svgEl('circle', { cx: x, cy: 22, r: 8, 'class': 'idf-o dg-' + grau(OPEN[i]), 'stroke-width': 2.4 }));
        var hit = svgEl('rect', { x: x - 20, y: 4, width: 40, height: 34, class: 'hit', tabindex: 0, role: 'button', 'aria-label': 'Corda ' + (6 - i) + ': alternar solta ou abafada' });
        (function (i) { function go() { I.f[i] = I.f[i] === 0 ? -1 : 0; upd(); } hit.addEventListener('click', go); hit.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); })(i);
        sv.appendChild(hit);
      }
      /* casas */
      for (i = 0; i < 6; i++) for (r = 0; r < ROWS; r++) {
        (function (i, r) {
          var fret = st + r, x = X0 + i * DX, y = Y0 + r * DY;
          var hit = svgEl('rect', { x: x - 20, y: y, width: 40, height: DY, class: 'hit', tabindex: 0, role: 'button', 'aria-label': 'Corda ' + (6 - i) + ', casa ' + fret });
          function go() { I.f[i] = I.f[i] === fret ? -1 : fret; upd(); }
          hit.addEventListener('click', go); hit.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
          sv.appendChild(hit);
        })(i, r);
      }
      var hid = 0;
      for (i = 0; i < 6; i++) {
        var f = I.f[i]; if (f <= 0) continue;
        if (f < st || f >= st + ROWS) { hid++; continue; }
        var cx = X0 + i * DX, cy = Y0 + (f - st) * DY + DY / 2;
        var g = svgEl('g', { 'pointer-events': 'none' });
        g.setAttribute('class', 'idf-n dg-' + grau(OPEN[i] + f)); g.appendChild(svgEl('circle', { cx: cx, cy: cy, r: 16 }));
        var nt = svgEl('text', { x: cx, y: cy + 5, 'font-size': 13, 'font-weight': 600, 'text-anchor': 'middle' }); nt.textContent = nota(OPEN[i] + f); g.appendChild(nt); sv.appendChild(g);
      }
      $('idf-hid').textContent = hid ? hid + (hid === 1 ? ' nota fora da janela' : ' notas fora da janela') : '';
      $('idf-st').textContent = st;
    }
    var cur = [];
    /* com o acorde reconhecido, as notas seguem a grafia dele */
    function nota(m) { var c = cur[0], q = c && c.q ? QUALITY_BY_ID[c.q] : null, d = q ? ((m - c.root) % 12 + 12) % 12 : 0; return q && q.iv.indexOf(d) >= 0 ? spell(chRoot(c.root, c.q).sym, d, labelOf(q, d)) : ROOT_BY_PC[m % 12].sym; }
    /* papel da nota no acorde reconhecido: a mesma cor de Acordes e Arpejos ('n' enquanto não há nome) */
    function grau(m) { var c = cur[0], q = c && c.q ? QUALITY_BY_ID[c.q] : null; if (!q) return 'n'; var d = ((m - c.root) % 12 + 12) % 12, l = d ? labelOf(q, d) : 'r'; return grauDe(d, l); }
    var EXEMPLOS = [['C', [-1, 3, 2, 0, 1, 0]], ['Am', [-1, 0, 2, 2, 1, 0]], ['G7', [3, 2, 0, 0, 0, 1]], ['F7M', [-1, -1, 3, 2, 1, 0]]];
    function upd() {
      var ms = pcsOf(); cur = identify(ms); draw();
      var nts = $('idf-nts'); nts.textContent = '';
      var nm = $('idf-name'), sub = $('idf-sub'), alt = $('idf-alt'); alt.textContent = '';
      var anyOn = I.f.some(function (v) { return v >= 0; });
      $('idf-dic').hidden = !(cur.length && cur[0].q); $('idf-play').disabled = !ms.length;
      if (!ms.length) { nm.textContent = 'Monte um acorde'; sub.textContent = 'O nome aparece aqui assim que houver três notas diferentes. Sem ideia? Comece por um destes e mude uma nota:';
        EXEMPLOS.forEach(function (x) { var b = hx('button', 'b', x[0]); b.type = 'button'; b.addEventListener('click', function () { I.f = x[1].slice(); I.start = 1; upd(); }); alt.appendChild(b); }); return; }
      if (!cur.length) { nm.textContent = ms.length < 3 ? 'Faltam notas' : 'Não reconheci'; sub.textContent = ms.length < 3 ? 'Toque pelo menos três notas diferentes para formar um acorde.' : 'Essas notas não formam um acorde da lista do Dicionário. Tente tirar ou mudar uma nota.'; return; }
      nm.textContent = cur[0].txt;
      sub.textContent = cur[0].pt.charAt(0).toUpperCase() + cur[0].pt.slice(1);
      var qc = cur[0].q ? QUALITY_BY_ID[cur[0].q] : null, visto = {};
      ms.slice().sort(function (a, b) { return a - b; }).forEach(function (m) { var pc = m % 12; if (visto[pc]) return; visto[pc] = 1; var s = hx('span', 'dg-' + grau(m)), d = ((m - cur[0].root) % 12 + 12) % 12; if (qc) s.appendChild(hx('em', '', labelOf(qc, d))); s.appendChild(document.createTextNode(nota(m))); nts.appendChild(s); });
      cur.slice(1).forEach(function (c) { var b = hx('span', 'b', c.txt); b.title = c.pt; alt.appendChild(b); });
      if (cur.length > 1) alt.insertBefore(hx('span', 'idf-l', 'Também pode ser'), alt.firstChild);
    }
    $('idf-clr').addEventListener('click', function () { I.f = [-1, -1, -1, -1, -1, -1]; upd(); });
    $('idf-m').addEventListener('click', function () { I.start = Math.max(1, I.start - 1); upd(); });
    $('idf-p').addEventListener('click', function () { I.start = Math.min(12, I.start + 1); upd(); });
    $('idf-dic').addEventListener('click', function () { if (cur[0] && cur[0].q) { S.d.root = cur[0].root; S.d.q = cur[0].q; bassPut(S.d, cur[0].root, cur[0].q, cur[0].bass); setTab('dic'); } });
    $('idf-play').addEventListener('click', function () {
      ctxOk(); pararTudo(); var keep = Au.inst; Au.inst = 'guitar'; var t0 = AC.c.currentTime + 0.03, k = 0;
      try { for (var i = 0; i < 6; i++) if (I.f[i] >= 0) pluck(OPEN[i] + I.f[i], t0 + (k++) * 0.05, 0.8, 2.2, 6 - i); } finally { Au.inst = keep; }
    });
    upd();
    return { identify: identify, set: function (a) { I.f = a; upd(); } };
  })();

  /* linha preenchida até a bola em todo controle deslizante (o mixer do computador tem o próprio) */
  (function () {
    function own(r) { return r.closest && r.closest('.dr-fd'); }
    function fill(r) { if (!r || r.type !== 'range' || own(r)) return; var mn = +r.min || 0, mx = r.max === '' ? 100 : +r.max, v = +r.value, k = mx > mn ? (v - mn) / (mx - mn) : 0; r.style.setProperty('--p', 'calc(10px + (100% - 20px) * ' + Math.max(0, Math.min(1, k)).toFixed(4) + ')'); }
    var d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    if (d && d.set) Object.defineProperty(HTMLInputElement.prototype, 'value', { configurable: true, enumerable: d.enumerable, get: d.get, set: function (v) { d.set.call(this, v); if (this.type === 'range') fill(this); } });
    function all() { [].forEach.call(document.querySelectorAll('input[type=range]'), fill); }
    document.addEventListener('input', function (e) { fill(e.target); }, true);
    var tm = 0; new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(all, 60); }).observe(document.body, { childList: true, subtree: true });
    all(); window.frettaRangeFill = all;
  })();
  /* gota animada com o número ao mexer num controle deslizante */
  (function () {
    var bub = document.createElement('div'); bub.className = 'bub'; bub.setAttribute('aria-hidden', 'true');
    var bi = document.createElement('i'), bt = document.createElement('b'); bub.appendChild(bi); bub.appendChild(bt); document.body.appendChild(bub);
    var timer = 0, held = false;
    function place(r) {
      var rc = r.getBoundingClientRect(), mn = +r.min, mx = +r.max, v = +r.value, tw = 20;
      var x = rc.left + tw / 2 + (mx > mn ? (v - mn) / (mx - mn) : 0) * (rc.width - tw);
      bt.textContent = v; bub.style.left = (x - 18) + 'px'; bub.style.top = (rc.top - 38) + 'px';
    }
    function show(r) { clearTimeout(timer); place(r); bub.classList.add('on'); }
    function hide(d) { clearTimeout(timer); timer = setTimeout(function () { bub.classList.remove('on'); }, d || 0); }
    /* vale para todo controle deslizante horizontal (os faders do mixer já mostram o número embaixo) */
    function alvo(e) { var t = e.target; return t && t.matches && t.matches('input[type=range]') && !t.closest('#d-mix, .snd-s') ? t : null; }
    document.addEventListener('pointerdown', function (e) { var r = alvo(e); if (r && !r.disabled) { held = true; show(r); } });
    document.addEventListener('input', function (e) { var r = alvo(e); if (r) { show(r); if (!held) hide(900); } });
    ['pointerup', 'pointercancel'].forEach(function (ev) { window.addEventListener(ev, function () { if (held) { held = false; hide(350); } }); });
    document.addEventListener('focusout', function (e) { if (alvo(e)) { held = false; hide(0); } });
  })();

  /* ajuda: botão ? e painel de dúvidas (conteúdo entra na lista hlp-list) */
  (function () {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'theme hlp-btn'; b.textContent = '?';
    b.setAttribute('aria-label', 'Dúvidas e ajuda'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'hlp-pan');
    var pan = document.createElement('div'); pan.className = 'hlp-pan'; pan.id = 'hlp-pan'; pan.hidden = true; pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-label', 'Dúvidas');
    var h = document.createElement('h3');
    var t = document.createElement('p');
    var ul = document.createElement('ul'); ul.className = 'hlp-list'; ul.id = 'hlp-list';
    pan.appendChild(h); pan.appendChild(t); pan.appendChild(ul);
    $('btn-stick').insertAdjacentElement('afterend', b); document.body.appendChild(pan);
    function place() { var r = b.getBoundingClientRect(); pan.style.top = (r.bottom + 8) + 'px'; pan.style.right = Math.max(8, window.innerWidth - r.right) + 'px'; }
    function set(open) { if (open) place(); pan.hidden = !open; b.setAttribute('aria-expanded', String(open)); if (open) b.focus(); }
    var HLP = {
      chords: ['Acordes', 'Escolha uma tônica e um tipo de acorde. As formas aparecem no braço; clique numa para ouvir.'],
      scales: ['Escalas', 'Escolha tônica e escala. Os pontos mostram as notas no braço; o acorde de cada grau aparece nos cards.'],
      prog: ['Progressões', 'Monte ou escolha uma sequência de acordes e toque em loop para treinar a troca de posições.'],
      inv: ['Inversões', 'Mostra o mesmo acorde com outra nota no baixo. Use Mostrar dedos para ver a digitação.'],
      arp: ['Arpejos', 'Toque as notas do acorde uma a uma. Ajuste padrão, direção e velocidade.'],
      cs: ['Acorde × escala', 'Veja quais notas da escala combinam com o acorde e quais são tensões.'],
      dic: ['Dicionário', 'Consulte acordes por tônica e tipo, no violão, piano ou ukulele. Use a estrela para favoritar.'],
      met: ['Metrônomo', 'Ajuste o andamento em BPM, o compasso e a divisão. Tap tempo mede o andamento batendo na tela.'],
      dru: ['Bateria', 'Toque nas casas para montar o padrão: uma vez para a nota, de novo para acento, de novo para nota fantasma. Escolha um estilo, ajuste o BPM e ouça com sons de bateria gravados.'],
      rit: ['Ritmos', 'Escolha compasso, célula e estilo. A partitura mostra o padrão para estudar a batida.'],
      ear: ['Intervalos', 'Ouça um intervalo e tente identificá-lo. Comece pelos mais fáceis e aumente a dificuldade.'],
      nt: ['Partitura', 'Treine leitura de notas na pauta. Responda e acompanhe o acerto.'],
      tun: ['Afinador', 'Toque uma corda perto do microfone. A agulha fica verde quando estiver afinada.'],
      cap: ['Capotraste', 'Digite a cifra e escolha a casa do capo para ver as formas que você toca e o som resultante.'],
      idf: ['Montador', 'Toque nas casas como se estivesse tocando o acorde. O site diz o nome.'],
      fun: ['Harmonia', 'Ouça um acorde ou uma cadência no tom escolhido e diga a função ou o nome. Comece pelo nível 1.']
    };
    function fill() {
      var k = HLP[S.tab] || ['Ajuda', 'Explicação desta seção.'];
      h.textContent = k[0]; t.textContent = k[1];
    }
    b.addEventListener('click', function () { if (pan.hidden) fill(); set(pan.hidden); });
    window.addEventListener('resize', function () { if (!pan.hidden) place(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pan.hidden) { set(false); b.focus(); } });
    document.addEventListener('click', function (e) { if (!pan.hidden && !pan.contains(e.target) && e.target !== b) set(false); });
  })();
  /* menu Treino (hover no desktop, toque no celular) */
  (function () {
    var grp = $('tgrp'), tgt = $('tab-train'), menu = $('tmenu'), timer = 0;
    var NAMES = { met: 'Metrônomo', rit: 'Ritmos', dru: 'Bateria', ear: 'Intervalos', nt: 'Partitura', tun: 'Afinador', cap: 'Capotraste', idf: 'Montador', cad: 'Cadências', fun: 'Harmonia' };
    function place() { var r = tgt.getBoundingClientRect(); menu.style.top = (r.bottom + 6) + 'px'; menu.style.left = Math.max(8, Math.min(r.left, window.innerWidth - menu.offsetWidth - 8)) + 'px'; }
    var openedAt = 0, pinned = false;
    function openM() { clearTimeout(timer); if (!menu.hidden) return; openedAt = Date.now(); menu.hidden = false; tgt.setAttribute('aria-expanded', 'true'); place(); }
    function closeM() { pinned = false; clearTimeout(timer); menu.hidden = true; tgt.setAttribute('aria-expanded', 'false'); }
    function later() { clearTimeout(timer); timer = setTimeout(closeM, 180); }
    grp.addEventListener('mouseenter', function (e) { if (window.matchMedia('(hover:hover)').matches) openM(); });
    grp.addEventListener('mouseleave', function () { if (!pinned) later(); });
    tgt.addEventListener('click', function () { if (menu.hidden) { openM(); pinned = true; } else if (!pinned) pinned = true; else closeM(); });
    grp.addEventListener('focusin', function () { if (!menu.hidden) clearTimeout(timer); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { closeM(); tgt.focus(); } });
    document.addEventListener('click', function (e) { if (!grp.contains(e.target)) closeM(); });
    function rep() { if (!menu.hidden) place(); }
    window.addEventListener('resize', rep); document.querySelector('.tabs').addEventListener('scroll', rep);
    menu.addEventListener('click', function (e) { if (e.target.closest('button')) closeM(); });
    tgt.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); openM(); var f = menu.querySelector('button'); if (f) f.focus(); } });
    menu.addEventListener('keydown', function (e) {
      var bs = [].slice.call(menu.querySelectorAll('button')), i = bs.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); bs[(i + 1) % bs.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); bs[(i + bs.length - 1) % bs.length].focus(); }
    });
    window.trainTabUI = function (t) {
      var on = !!NAMES[t]; tgt.setAttribute('aria-selected', String(on));
      var l = $('tgt-l'); l.textContent = 'Treino'; if (on) { var em = document.createElement('em'); em.textContent = ' · ' + NAMES[t]; l.appendChild(em); }
    };
  })();
  $('tab-chords').addEventListener('click', function () { setTab('chords'); });
  $('tab-scales').addEventListener('click', function () { setTab('scales'); });
  $('tab-inv').addEventListener('click', function () { setTab('inv'); });
  $('tab-arp').addEventListener('click', function () { setTab('arp'); });
  $('tab-cs').addEventListener('click', function () { setTab('cs'); });
  $('tab-prog').addEventListener('click', function () { setTab('prog'); });
  $('tab-dic').addEventListener('click', function () { setTab('dic'); });
  ['met', 'rit', 'dru', 'ear', 'nt', 'tun', 'cap', 'idf', 'cad', 'fun'].forEach(function (id) { $('tab-' + id).addEventListener('click', function () { setTab(id); }); });

  /* ---------- Plano de estudo: caminhos guiados que levam às abas do Fretta ---------- */
  window.Plan = (function () {
    var K = 'fretta.plan', st = { id: null, done: {}, cur: {}, mine: { ids: [], min: 20 }, g: { days: [], ach: {}, steps: 0, plans: 0 }, notes: {} }, view = 'home', note = '', MID = 'meu';
    var PL = [
      { id: 'mel', lv: 3, cat: 'Escalas', h: 150, ic: '<path d="M3 15.5h3.5v-3H10v-3h3.5v-3H17"/>', t: 'Menor melódica', d: 'Ver, tocar e ouvir a escala sobre os acordes, até acertar.', steps: [
        { t: 'Ver a escala em um desenho', d: 'Abra Escalas na menor melódica de A e olhe o desenho no braço. Repare nas notas que mudam em relação à menor natural: a 6ª e a 7ª maiores.', tab: 'scales', min: 5, set: function () { S.s.root = 9; S.s.id = 'mel'; S.s.deg = 0; S.s.pos = 0; S.s.anchor = null; S.s.div = true; S.s.auto = true; } },
        { t: 'Tocar a escala de A', d: 'Toque a escala subindo e descendo, uma posição de cada vez, com o metrônomo lento.', tab: 'scales', min: 8, set: function () { S.s.root = 9; S.s.id = 'mel'; } },
        { t: 'Ouvir a cor sobre um acorde', d: 'Em Acorde × escala, escolha um acorde com sétima maior e ouça a escala por cima dele.', tab: 'cs', min: 7, set: function () { S.k.root = 9; } },
        { t: 'Os acordes que nascem dela', d: 'Em Escalas, clique em cada nota da escala, a partir da sexta corda, e veja o acorde de cada grau.', tab: 'scales', min: 6, set: function () { S.s.root = 9; S.s.id = 'mel'; } },
        { t: 'Desafio final: 5 acertos seguidos', d: 'Em Intervalos, acerte cinco seguidos. A etapa fecha sozinha quando a sequência chegar a 5.', tab: 'ear', min: 10, auto: 'ear' }
      ] },
      { id: 'cad', lv: 2, cat: 'Harmonia', h: 45, ic: '<path d="M8 14.5V5l8-1.8v9.3"/><circle cx="6" cy="14.5" r="2"/><circle cx="14" cy="12.5" r="2"/>', t: 'Tocar por cima de cadências', d: 'Monte uma progressão, entenda cada acorde e improvise em cima.', steps: [
        { t: 'Escolha uma cadência', d: 'Comece pela ii–V–I. Aperte Tocar e ouça sem pressa, olhando os acordes passarem.', tab: 'cad', min: 5 },
        { t: 'Veja a função de cada acorde', d: 'Ligue "Cor por função" e identifique tônica, subdominante e dominante na sequência.', tab: 'cad', min: 5 },
        { t: 'Descubra a escala de cada acorde', d: 'Para cada acorde da cadência, veja em Acorde × escala qual escala combina com ele.', tab: 'cs', min: 8 },
        { t: 'Toque por cima', d: 'Volte à cadência, deixe em loop e improvise com a escala de cada acorde. Com um sintetizador, escolha a saída em Saída do som e toque com a bateria dele.', tab: 'cad', min: 12 }
      ] },
      { id: 'ouv', lv: 1, cat: 'Ouvido', h: 20, ic: '<path d="M6.5 8a3.5 3.5 0 1 1 6.7 1.4c-.7 1.5-2 2-2.3 3.4-.2 1-.9 1.7-1.9 1.7"/><path d="M9 8.2a1.2 1.2 0 1 1 2.1.8"/>', t: 'Ouvir intervalos', d: 'Reconhecer a distância entre duas notas, dos intervalos mais fáceis aos mais difíceis.', steps: [
        { t: 'Os intervalos mais fáceis', d: 'Em Intervalos, fique no nível Iniciante, subindo. Ouça, escolha e leia as músicas de referência que o site mostra.', tab: 'ear', min: 8 },
        { t: 'Subindo e descendo', d: 'Troque a direção para "Subindo ou descendo" e suba para o nível Intermediário.', tab: 'ear', min: 8 },
        { t: 'Desafio: 5 acertos seguidos', d: 'Acerte cinco seguidos em Intervalos. A etapa fecha sozinha.', tab: 'ear', min: 10, auto: 'ear' }
      ] },
      { id: 'har', lv: 1, cat: 'Ouvido', h: 300, ic: '<path d="M3 14.5h3v-4h3.5v-4H13"/><circle cx="15.5" cy="6.5" r="1.6"/>', t: 'Ouvir cadências e função', d: 'Sentir quando um acorde repousa, sai de casa ou pede para voltar, e reconhecer as cadências.', steps: [
        { t: 'Conhecer as três funções', d: 'Em Cadências, monte I – IV – V – I e ligue "Cor por função". Ouça e repare: a tônica repousa, a subdominante sai de casa, a dominante pede para voltar.', tab: 'cad', min: 6 },
        { t: 'A função de um acorde', d: 'Em Harmonia, nível 1: ouça o acorde de referência e o acorde escondido. Ele repousa, sai de casa ou pede para voltar?', tab: 'fun', min: 8 },
        { t: 'Seis acordes, três funções', d: 'No nível 2 entram ii, iii e vi. Perceba que iii e vi também repousam, ii prepara o V.', tab: 'fun', min: 8 },
        { t: 'Como a frase termina', d: 'No nível 3, diferencie a cadência perfeita, a plagal, a de engano e a meia cadência.', tab: 'fun', min: 10 },
        { t: 'Desafio: 5 acertos seguidos', d: 'Em Harmonia, acerte cinco seguidos. Use o nível 4 para um desafio maior. A etapa fecha sozinha.', tab: 'fun', min: 10, auto: 'fun' }
      ] },
      { id: 'nt', lv: 1, cat: 'Leitura', h: 190, ic: '<path d="M3 5.5h14M3 8.5h14M3 11.5h14M3 14.5h14"/><circle cx="9" cy="8.5" r="1.8" fill="currentColor"/>', t: 'Ler a pauta', d: 'Da nota escrita ao lugar dela no braço da guitarra.', steps: [
        { t: 'Notas dentro da pauta', d: 'Em Partitura, leia as notas dentro das cinco linhas e confira onde cada uma fica no braço.', tab: 'nt', min: 8 },
        { t: 'Com linhas suplementares', d: 'Ative as linhas suplementares e continue. Use a cola só quando travar.', tab: 'nt', min: 8 },
        { t: 'Desafio: 5 acertos seguidos', d: 'Acerte cinco seguidos em Partitura. A etapa fecha sozinha.', tab: 'nt', min: 8, auto: 'nt' }
      ] }
    ];
    /* mais planos: acordes, escalas, modos, inversões, harmonia e ritmo */
    function fS(r, id, pos) { return function () { S.s.root = r; S.s.id = id; S.s.deg = 0; S.s.pos = pos || 0; S.s.anchor = null; S.s.div = true; S.s.auto = true; }; }
    function fC(q, r) { return function () { S.c.root = r || 0; S.c.q = q; S.c.shape = 'auto'; S.c.bm = 'r'; }; }
    function fI(q, inv, set) { return function () { S.i.root = 0; S.i.q = q; S.i.inv = inv; S.i.set = set || 0; S.i.focus = null; }; }
    function fD(q, vf) { return function () { S.d.root = 0; S.d.q = q; S.d.vf = vf; S.d.bm = 'r'; }; }
    function fP(id, rhythm) { return function () { S.p.id = id; var pb = typeof PROG_BY_ID !== 'undefined' && PROG_BY_ID[id]; if (pb) S.p.grp = pb.grp; S.p.step = 0; if (rhythm) S.p.rhythm = rhythm; }; }
    var MORE = [
      { id: 'caged', lv: 1, cat: 'Acordes', h: 262, ic: '<path d="M6 3v14M10 3v14M14 3v14M4 7h12M4 12h12"/>', t: 'Acordes abertos e formas CAGED', d: 'Dos acordes de primeira posição às cinco formas que cobrem o braço todo.', steps: [
        { t: 'Os acordes abertos', d: 'Em Acordes, veja C maior e toque devagar, corda por corda. Depois repita com A, G, E e D.', tab: 'chords', min: 8, set: fC('maj', 0) },
        { t: 'As cinco formas', d: 'Escolha "Todas" e veja o mesmo acorde nas formas C, A, G, E e D, espalhadas pelo braço.', tab: 'chords', min: 7, set: function () { S.c.root = 0; S.c.q = 'maj'; S.c.shape = 'all'; } },
        { t: 'Do maior para o menor', d: 'Troque para menor e repare em qual nota muda. Toque a forma de E e a de A nas duas versões.', tab: 'chords', min: 7, set: fC('min', 9) },
        { t: 'Trocar de forma sem parar', d: 'Escolha dois acordes e alterne entre eles com o metrônomo lento, sem deixar o tempo cair.', tab: 'chords', min: 8 }
      ] },
      { id: 'acm', lv: 1, cat: 'Acordes', h: 340, ic: '<path d="M4 15h3V9h3v6h3V5h3"/>', t: 'Montar um acorde', d: 'Fundamental, terça, quinta e sétima: de onde cada acorde vem e como montar um sozinho.', steps: [
        { t: 'Fundamental, terça e quinta', d: 'Em Acordes, veja um C maior e identifique as três notas: fundamental, terça e quinta.', tab: 'chords', min: 6, set: fC('maj', 0) },
        { t: 'Maior ou menor', d: 'Só a terça muda. Compare C e Cm e ouça a diferença de cor.', tab: 'chords', min: 6, set: fC('min', 0) },
        { t: 'Diminuto e aumentado', d: 'Mexa na quinta: diminuta fecha o acorde, aumentada deixa ele aberto. Ouça os dois.', tab: 'chords', min: 6, set: fC('dim', 0) },
        { t: 'Entra a sétima', d: 'Veja C7M, C7 e Cm7. Repare qual sétima cada um usa.', tab: 'chords', min: 8, set: fC('maj7', 0) },
        { t: 'Monte no braço', d: 'Em Montador, toque nas casas como se estivesse tocando e veja o nome do acorde que você formou.', tab: 'idf', min: 8 }
      ] },
      { id: 'pent', lv: 1, cat: 'Escalas', h: 40, ic: '<path d="M3 15h3v-3h3V9h3V6h3"/><circle cx="16" cy="4.5" r="1.2"/>', t: 'Pentatônica menor, os 5 desenhos', d: 'A escala mais usada na guitarra, um desenho de cada vez, até cobrir o braço.', steps: [
        { t: 'O primeiro desenho', d: 'Em Escalas, escolha a pentatônica menor de A e olhe o desenho 1 no braço.', tab: 'scales', min: 6, set: fS(9, 'pmin', 0) },
        { t: 'Tocar o desenho 1', d: 'Suba e desça devagar, com o metrônomo. Sinta onde cada nota fica.', tab: 'scales', min: 8, set: fS(9, 'pmin', 0) },
        { t: 'Os outros quatro desenhos', d: 'Passe pelos desenhos 2 a 5 e repare que cada um começa onde o anterior termina.', tab: 'scales', min: 10, set: fS(9, 'pmin', 1) },
        { t: 'Ligar tudo', d: 'Mostre todos os desenhos de uma vez e toque uma frase que passe de um para o outro.', tab: 'scales', min: 8, set: fS(9, 'pmin', 0) },
        { t: 'Ouvir sobre o acorde', d: 'Em Acorde × escala, escolha Am7 e ouça a pentatônica por cima.', tab: 'cs', min: 6, set: function () { S.k.root = 9; S.k.q = 'm7'; } }
      ] },
      { id: 'bat', lv: 1, cat: 'Ritmos', h: 75, ic: '<path d="M10 3 6 17h8z"/><path d="M10 12l4-6"/>', t: 'Batida e tempo', d: 'Sentir o pulso, ler células de ritmo e tocar firme no tempo.', steps: [
        { t: 'Bater o tempo', d: 'No Metrônomo, deixe o clique em 70 e acompanhe batendo o pé. Só depois toque.', tab: 'met', min: 5 },
        { t: 'Células de ritmo', d: 'Em Ritmos, leia as células simples e bata cada uma antes de ouvir.', tab: 'rit', min: 8 },
        { t: 'Misturar células', d: 'Ligue "Misturar" e siga o sorteio sem parar o pulso.', tab: 'rit', min: 8 },
        { t: 'Subir a velocidade', d: 'No Metrônomo, suba de 5 em 5 batidas por minuto e pare quando o ritmo ficar frouxo.', tab: 'met', min: 8 }
      ] },
      { id: 'inv', lv: 2, cat: 'Inversões', h: 175, ic: '<path d="M4 7h9l-2.5-2.5M16 13H7l2.5 2.5"/>', t: 'Inversões e vozes', d: 'O mesmo acorde com outra nota no baixo, para o som caminhar sem pular pelo braço.', steps: [
        { t: 'Posição fundamental', d: 'Em Inversões, veja a tríade de C com a fundamental no baixo e toque.', tab: 'inv', min: 5, set: fI('maj', 0, 0) },
        { t: 'Primeira inversão', d: 'Agora a terça no baixo. Toque e compare com a anterior.', tab: 'inv', min: 6, set: fI('maj', 1, 0) },
        { t: 'Segunda inversão', d: 'A quinta no baixo. Ouça como o acorde fica mais suspenso.', tab: 'inv', min: 6, set: fI('maj', 2, 0) },
        { t: 'Em outro grupo de cordas', d: 'Repita as três inversões em outro conjunto de cordas, subindo pelo braço.', tab: 'inv', min: 8, set: fI('maj', 0, 1) },
        { t: 'Tétrades', d: 'Com sétima, ganhamos uma quarta inversão. Comece pelas formas em drop 2.', tab: 'inv', min: 8, set: fI('maj7', 0, 0) }
      ] },
      { id: 'mod', lv: 2, cat: 'Escalas', h: 262, ic: '<path d="M3 15h2.5v-2.5H8V10h2.5V7.5H13V5h4"/>', t: 'Modos gregos', d: 'Começa por maior e menor natural. Depois cada modo, a nota que o define e o acorde onde ele fica.', steps: [
        { t: 'Maior (Jônio)', base: 'ion', d: 'O ponto de partida. Em Escalas, veja C maior e toque subindo e descendo.', tab: 'scales', min: 6, set: fS(0, 'maj', 0) },
        { t: 'Menor natural (Eólio)', base: 'aeo', d: 'O mesmo conjunto de notas, começando na sexta nota. Toque A menor e compare o clima.', tab: 'scales', min: 6, set: fS(9, 'nat', 0) },
        { t: 'Dórico: sobre m7', base: 'dor', d: 'Menor com 6ª maior, o som do funk e do rock modal. Toque D dórico sobre Dm7.', tab: 'scales', min: 7, set: fS(2, 'dor', 0) },
        { t: 'Mixolídio: sobre 7', base: 'mix', d: 'Maior com 7ª menor. É o modo do acorde dominante, no blues e no rock. Toque G mixolídio.', tab: 'scales', min: 7, set: fS(7, 'mix', 0) },
        { t: 'Lídio: sobre 7M', base: 'lyd', d: 'Maior com 4ª aumentada, som aberto e sonhador. Toque F lídio sobre F7M.', tab: 'scales', min: 7, set: fS(5, 'lyd', 0) },
        { t: 'Frígio: sobre o menor', base: 'phr', d: 'Menor com 2ª bemol, som espanhol e tenso. Toque E frígio.', tab: 'scales', min: 7, set: fS(4, 'phr', 0) },
        { t: 'Lócrio: sobre m7(b5)', base: 'loc', d: 'O mais instável, com 2ª e 5ª bemol. Toque B lócrio sobre Bm7(b5).', tab: 'scales', min: 7, set: fS(11, 'loc', 0) },
        { t: 'Ouvir cada modo no seu acorde', d: 'Em Acorde × escala, passe pelos acordes da tonalidade e ouça o modo certo sobre cada um.', tab: 'cs', min: 10, set: function () { S.k.root = 0; S.k.q = 'maj7'; } },
        { t: 'Comparar na mesma tônica', d: 'Em Escalas, fique no Ré e alterne entre Eólio e Dórico com a base ligada. Só uma nota muda: ouça a diferença.', tab: 'scales', min: 8, set: fS(2, 'nat', 0) }
      ] },
      { id: 'arp', lv: 2, cat: 'Arpejos', h: 190, ic: '<path d="M3 14l3-7 3 7 3-7 3 7"/>', t: 'Arpejos', d: 'As notas do acorde tocadas uma a uma, para solar mostrando a harmonia.', steps: [
        { t: 'Arpejo de 7M', d: 'Em Arpejos, veja o arpejo de C7M e toque subindo e descendo.', tab: 'arp', min: 7, set: function () { S.a.root = 0; S.a.q = 'maj7'; S.a.pos = 0; } },
        { t: 'Arpejo de m7', d: 'Agora Dm7. Repare que só a terça e a sétima mudam.', tab: 'arp', min: 7, set: function () { S.a.root = 2; S.a.q = 'm7'; S.a.pos = 0; } },
        { t: 'Arpejo de dominante', d: 'G7 tem a terça maior e a sétima menor. Toque e ouça a tensão.', tab: 'arp', min: 7, set: function () { S.a.root = 7; S.a.q = '7'; S.a.pos = 0; } },
        { t: 'Ligar os três', d: 'Toque Dm7, G7 e C7M em sequência, um arpejo por compasso, sem parar.', tab: 'arp', min: 10 }
      ] },
      { id: 'prg', lv: 2, cat: 'Progressões', h: 215, ic: '<path d="M4 10a6 6 0 0 1 10-4l1.5 1.500M16 10a6 6 0 0 1-10 4l-1.500-1.500"/>', t: 'Progressões', d: 'Sequências de acordes para tocar em loop, de uma volta simples ao turnaround.', steps: [
        { t: 'ii–V–I maior', d: 'Em Progressões, escolha ii–V–I e ouça com calma, olhando os acordes passarem.', tab: 'prog', min: 6, set: fP('maj251', 'block') },
        { t: 'Mudar o ritmo', d: 'Troque entre Bloco, Dedilhado e Batida pop. Toque junto com cada um.', tab: 'prog', min: 8, set: fP('maj251', 'arp') },
        { t: 'Turnaround I–VI–ii–V', d: 'A volta clássica do jazz. Ouça e toque os acordes em loop.', tab: 'prog', min: 8, set: fP('turn', 'block') },
        { t: 'Outro tom', d: 'Troque a tônica e refaça a progressão. As funções são as mesmas, só o lugar muda.', tab: 'prog', min: 8 }
      ] },
      { id: 'hrm', lv: 2, cat: 'Harmonia', h: 330, ic: '<path d="M4 15V8M8 15V5M12 15V9M16 15V3"/>', t: 'Harmonizar a escala', d: 'Os acordes que nascem de cada grau e o treino de ouvido da função de cada um.', steps: [
        { t: 'Tríades dos sete graus', d: 'Em Escalas, na maior de C, veja a tríade de cada grau: I, ii, iii, IV, V, vi e vii°.', tab: 'scales', min: 7, set: function () { fS(0, 'maj', 0)(); S.s.stack = 3; } },
        { t: 'Com sétima', d: 'Agora em tétrades: 7M, m7, m7, 7M, 7, m7 e m7(b5).', tab: 'scales', min: 7, set: function () { fS(0, 'maj', 0)(); S.s.stack = 4; } },
        { t: 'A função de cada grau', d: 'Em Cadências, ligue "Cor por função" e veja quem é tônica, subdominante e dominante.', tab: 'cad', min: 6 },
        { t: 'Ouvir a função', d: 'Em Harmonia, treine os níveis 1 e 2 até reconhecer sem olhar.', tab: 'fun', min: 10 },
        { t: 'Desafio: 5 acertos seguidos', d: 'Em Harmonia, acerte cinco seguidos. A etapa fecha sozinha.', tab: 'fun', min: 10, auto: 'fun' }
      ] },
      { id: 'mha', lv: 3, cat: 'Escalas', h: 340, ic: '<path d="M3 14h3v-3h3V8h3v3h3"/><path d="M14 4l2 2"/>', t: 'Menor harmônica', d: 'A escala do acorde dominante em tom menor, com o salto característico.', steps: [
        { t: 'Ver a escala', d: 'Em Escalas, veja A menor harmônica. Só a 7ª muda em relação à menor natural: sobe meio tom.', tab: 'scales', min: 6, set: fS(9, 'harm', 0) },
        { t: 'O salto de segunda aumentada', d: 'Entre a 6ª e a 7ª há três semitons. Toque só esse trecho até soar natural.', tab: 'scales', min: 8, set: fS(9, 'harm', 0) },
        { t: 'Sobre o V7 menor', d: 'Em Acorde × escala, escolha E7 e ouça a escala por cima.', tab: 'cs', min: 7, set: function () { S.k.root = 4; S.k.q = '7'; } },
        { t: 'Frígio dominante', base: 'phrdom', d: 'O 5º modo da menor harmônica. Toque E frígio dominante sobre E7(b9).', tab: 'scales', min: 8, set: fS(4, 'phrdom', 0) },
        { t: 'Acordes que nascem dela', d: 'Clique em cada grau e veja o acorde, repare em m(7M) e 7M(#5).', tab: 'scales', min: 6, set: fS(9, 'harm', 0) }
      ] },
      { id: 'iivi', lv: 3, cat: 'Harmonia', h: 25, ic: '<path d="M3 15c3-8 5-8 7-4s4 4 7-6"/>', t: 'Improvisar sobre ii–V–I', d: 'Escolher a escala de cada acorde e conduzir as notas-guia de um para o outro.', steps: [
        { t: 'Ouvir o ii–V–I', d: 'Em Progressões, escolha ii–V–I maior e deixe em loop.', tab: 'prog', min: 5, set: fP('maj251', 'block') },
        { t: 'A escala de cada acorde', d: 'Dm7 pede dórico, G7 pede mixolídio e C7M pede jônio ou lídio. Confira em Acorde × escala.', tab: 'cs', min: 8 },
        { t: 'Notas-guia', d: 'Toque só a 3ª e a 7ª de cada acorde. A 7ª de um vira a 3ª do seguinte.', tab: 'prog', min: 10, set: fP('maj251', 'block') },
        { t: 'Improvisar em loop', d: 'Com o loop ligado, solte uma frase por acorde. Comece com poucas notas.', tab: 'prog', min: 12 },
        { t: 'ii–V–i menor', d: 'Repita no menor: m7(b5), 7 e m. Aqui a menor harmônica entra no V.', tab: 'prog', min: 10, set: fP('min251', 'block') }
      ] },
      { id: 'drop', lv: 3, cat: 'Acordes', h: 130, ic: '<path d="M6 3v14M10 3v14M14 3v14M4 8h12M4 13h12"/><circle cx="10" cy="8" r="1.300" fill="currentColor"/>', t: 'Drop 2 e Drop 3', d: 'Acordes de quatro notas em quatro cordas, as vozes que o jazz usa para caminhar.', steps: [
        { t: 'Drop 2', d: 'No Dicionário, veja C7M em drop 2: a segunda nota de cima desce uma oitava.', tab: 'dic', min: 8, set: fD('maj7', 'a') },
        { t: 'Drop 3', d: 'Agora em drop 3, com a terceira nota de cima descendo. Note que o baixo fica mais separado.', tab: 'dic', min: 8, set: fD('maj7', 'b') },
        { t: 'Comparar com CAGED', d: 'Volte às formas CAGED e perceba o que cada tipo de forma ganha ou perde.', tab: 'dic', min: 6, set: fD('maj7', 'caged') },
        { t: 'As inversões', d: 'Em Inversões, passe pelas inversões de m7 em drop 2 e escolha as que ficam perto.', tab: 'inv', min: 10, set: fI('m7', 0, 0) },
        { t: 'Uma cadência inteira', d: 'Toque ii–V–I só com formas de drop 2, trocando o mínimo de dedos.', tab: 'prog', min: 12, set: fP('maj251', 'block') }
      ] },
      { id: 'swing', lv: 3, cat: 'Ritmos', h: 75, ic: '<path d="M4 14c2-8 4-8 6 0s4 8 6 0"/>', t: 'Ritmo e swing', d: 'Tocar com o balanço do shuffle e do jazz: tempo ternário e contratempos.', steps: [
        { t: 'Sentir o shuffle', d: 'Em Progressões, troque o ritmo para Shuffle blues e ouça o balanço do tempo ternário.', tab: 'prog', min: 6, set: fP('maj251', 'shuffle') },
        { t: 'Tocar a batida', d: 'Bata o pé nos tempos e toque a batida shuffle devagar, sem apressar o contratempo.', tab: 'prog', min: 8, set: fP('maj251', 'shuffle') },
        { t: 'Metrônomo no 2 e no 4', d: 'No Metrônomo, deixe o clique só nos tempos 2 e 4, como num bateria de jazz.', tab: 'met', min: 8 },
        { t: 'Misturar células', d: 'Em Ritmos, ligue "Misturar" e mantenha o balanço em cada célula.', tab: 'rit', min: 8 }
      ] }
    ];
    MORE.forEach(function (q) { PL.push(q); });
    var ORD = ['caged', 'acm', 'pent', 'bat', 'ouv', 'har', 'nt', 'inv', 'mod', 'arp', 'prg', 'hrm', 'cad', 'mel', 'mha', 'iivi', 'drop', 'swing'];
    PL.sort(function (a, b) { return ORD.indexOf(a.id) - ORD.indexOf(b.id); });
    var TABN = { scales: 'Escalas', cs: 'Acorde × escala', cad: 'Cadências', fun: 'Harmonia', ear: 'Intervalos', nt: 'Partitura', chords: 'Acordes', inv: 'Inversões', prog: 'Progressões', arp: 'Arpejos', dic: 'Dicionário', rit: 'Ritmos', dru: 'Bateria', met: 'Metrônomo', idf: 'Montador' };
    try { var sv = JSON.parse(localStorage.getItem(K) || 'null'); if (sv && typeof sv === 'object') { st.id = sv.id || null; if (sv.notes && typeof sv.notes === 'object') st.notes = sv.notes; st.done = sv.done || {}; st.cur = sv.cur || {}; if (sv.g && Array.isArray(sv.g.days)) st.g = { days: sv.g.days.slice(-90), ach: sv.g.ach || {}, steps: sv.g.steps | 0, plans: sv.g.plans | 0 }; if (sv.mine && Array.isArray(sv.mine.ids)) st.mine = { ids: sv.mine.ids, min: [10, 20, 30].indexOf(sv.mine.min) >= 0 ? sv.mine.min : 20 }; } } catch (e) { /* ok */ }
    function save() { try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) { /* ok */ } }
    function byPL(id) { for (var i = 0; i < PL.length; i++) if (PL[i].id === id) return PL[i]; return null; }
    function buildMine() {
      var steps = [];
      st.mine.ids.forEach(function (id) { var q = byPL(id); if (q) q.steps.forEach(function (x) { var c = {}; for (var k in x) c[k] = x[k]; c.from = q.t; c.h = q.h; steps.push(c); }); });
      return { id: MID, lv: 0, cat: 'Personalizado', h: 255, ic: '<path d="M4 6h8M4 10h6M4 14h4"/><path d="M15 5v6M12 8h6"/>', t: 'Meu plano', d: 'Os conteúdos que você escolheu, na ordem que você definiu.', steps: steps, mine: true };
    }
    function byId(id) { if (id === MID) return st.mine.ids.length ? buildMine() : null; return byPL(id); }
    /* progresso e conquistas */
    var ACH = [
      { id: 'first', t: 'Primeira etapa', d: 'Concluir a primeira etapa de um plano.', h: 150, ic: '<circle cx="10" cy="10" r="6.5"/><path d="m7 10.2 2.2 2.2L13.2 8"/>' },
      { id: 'five', t: 'Pegando ritmo', d: 'Concluir 5 etapas.', h: 250, ic: '<path d="M11 3 5.5 11H10l-1 6 5.5-8H10z"/>' },
      { id: 'tf', t: 'Constante', d: 'Concluir 25 etapas.', h: 300, ic: '<path d="m10 3.5 2 4.1 4.5.6-3.3 3.1.8 4.5L10 13.6 6 15.8l.8-4.5L3.5 8.2l4.5-.6z"/>' },
      { id: 'plano', t: 'Plano concluído', d: 'Terminar todas as etapas de um plano.', h: 190, ic: '<path d="M5 17V4M5 4.5h8.5l-1.8 3 1.8 3H5"/>' },
      { id: 'mine', t: 'Do seu jeito', d: 'Montar o seu próprio plano.', h: 255, ic: '<path d="M4 6h8M4 10h6M4 14h4"/><path d="M15 5v6M12 8h6"/>' },
      { id: 'desafio', t: 'Desafio vencido', d: 'Fechar um desafio de 5 acertos seguidos.', h: 75, ic: '<path d="M6 4h8v4a4 4 0 0 1-8 0zM6 5.5H3.800v1.200A2.300 2.300 0 0 0 6 9M14 5.5h2.200v1.200A2.300 2.300 0 0 1 14 9M10 12v3M7 16h6"/>' },
      { id: 'ear', t: 'Ouvido afiado', d: 'Vencer o desafio de Intervalos.', h: 20, ic: '<path d="M3 10h2l1.500-4 3 8 2-6 1.500 2H17"/>' },
      { id: 'fun', t: 'Ouvido harmônico', d: 'Vencer o desafio de Harmonia.', h: 300, ic: '<path d="M3.500 9.500 10 4l6.500 5.500M5.500 8.500V16h9V8.500"/>' },
      { id: 'nt', t: 'Leitor de pauta', d: 'Vencer o desafio de Partitura.', h: 190, ic: '<path d="M3 6h14M3 10h14M3 14h14"/>' },
      { id: 's3', t: '3 dias seguidos', d: 'Estudar 3 dias seguidos.', h: 50, ic: '<path d="M10 17c3 0 5-2 5-4.800 0-2.600-2-3.800-2.500-6.200-1.600 1-2.600 2.400-2.700 4C9.200 9.800 8.200 9 8 7.500 6 9 5 11 5 12.600 5 15.200 7 17 10 17z"/>' },
      { id: 's7', t: 'Semana inteira', d: 'Estudar 7 dias seguidos.', h: 35, ic: '<circle cx="10" cy="10" r="3"/><path d="M10 3v1.800M10 15.200V17M3 10h1.800M15.200 10H17M5.100 5.100l1.300 1.300M13.600 13.600l1.300 1.300M5.100 14.900l1.300-1.300M13.600 6.400l1.300-1.300"/>' }
    ], fresh = {}, gnote = '';
    function dkey(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function streak() {
      var set = {}; st.g.days.forEach(function (x) { set[x] = 1; });
      var d = new Date(); if (!set[dkey(d)]) d.setDate(d.getDate() - 1);
      var n = 0; while (set[dkey(d)]) { n++; d.setDate(d.getDate() - 1); } return n;
    }
    function toast(a) {
      var t = document.getElementById('pl-toast');
      if (!t) { t = document.createElement('div'); t.id = 'pl-toast'; t.className = 'pl-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
      t.textContent = ''; t.style.setProperty('--h', a.h);
      var mi = document.createElement('span'); mi.className = 'mi'; mi.appendChild(svgI(a.ic, 22)); t.appendChild(mi);
      var tx = document.createElement('span'); tx.className = 'tx'; var b = document.createElement('b'); b.textContent = a.t; var sm = document.createElement('small'); sm.textContent = 'Conquista desbloqueada'; tx.appendChild(b); tx.appendChild(sm); t.appendChild(tx);
      t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); clearTimeout(toast.k); toast.k = setTimeout(function () { t.classList.remove('on'); }, 4200);
    }
    function unlock(id) {
      if (st.g.ach[id]) return; st.g.ach[id] = Date.now(); fresh[id] = 1;
      for (var i = 0; i < ACH.length; i++) if (ACH[i].id === id) { toast(ACH[i]); break; }
    }
    function reward(s, finished) {
      var g = st.g, t = dkey(new Date()); if (g.days.indexOf(t) < 0) { g.days.push(t); g.days = g.days.slice(-90); }
      g.steps++; var n = streak();
      if (g.steps >= 1) unlock('first'); if (g.steps >= 5) unlock('five'); if (g.steps >= 25) unlock('tf');
      if (s && s.auto) { unlock('desafio'); if (s.auto === 'ear' || s.auto === 'fun' || s.auto === 'nt') unlock(s.auto); }
      if (finished) { g.plans++; unlock('plano'); }
      if (n >= 3) unlock('s3'); if (n >= 7) unlock('s7');
      save();
    }
    /* qualquer prática conta o dia na sequência (não só etapas do plano) */
    function markDay() {
      var g = st.g, t = dkey(new Date()); if (g.days.indexOf(t) >= 0) return;
      g.days.push(t); g.days = g.days.slice(-90);
      var n = streak(); if (n >= 3) unlock('s3'); if (n >= 7) unlock('s7');
      save();
    }
    window.FrettaStudy = { mark: markDay };
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('#cad-play, #p-play, #m-play, #r-play, #d-play, #e-play, #f-play, #n-play, .mfab')) markDay();
    }, true);
    /* dias seguidos: a faixa do Início */
    function diasEl() {
      var n = streak(), set = {}; st.g.days.forEach(function (x) { set[x] = 1; });
      var left = h('div', 'pl-st'), big = h('div', 'big'), fl = h('span', 'pl-fl' + (n ? ' on' : '')); fl.appendChild(svgI(ACH[9].ic, 24)); big.appendChild(fl);
      var tx = h('div'); tx.appendChild(h('b', '', plural(n, 'dia', 'dias'))); tx.appendChild(h('small', '', n ? 'seguidos estudando' : 'Estude hoje para começar')); big.appendChild(tx); left.appendChild(big);
      var wk = h('div', 'pl-wk'), ini = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
      for (var k = 6; k >= 0; k--) {
        var d = new Date(); d.setDate(d.getDate() - k); var on = !!set[dkey(d)], c = h('span', 'dd' + (on ? ' on' : '') + (k === 0 ? ' hoje' : '')); c.style.setProperty('--k', 6 - k);
        c.appendChild(h('i', '', on ? '' : '')); c.appendChild(h('small', '', ini[d.getDay()])); c.setAttribute('aria-label', (on ? 'Estudou' : 'Sem estudo') + (k === 0 ? ' hoje' : ''));
        if (on) c.querySelector('i').appendChild(svgI(CHK, 12)); wk.appendChild(c);
      }
      left.appendChild(wk); return left;
    }
    function renderG() {
      var box = $('pl-g'); if (!box) return; box.textContent = '';
      var right = h('div', 'pl-mw'), got = ACH.filter(function (a) { return st.g.ach[a.id]; }).length;
      var hd = h('div', 'pl-mh'); hd.appendChild(h('b', '', 'Conquistas')); hd.appendChild(h('small', '', got + ' de ' + ACH.length)); right.appendChild(hd);
      var grid = h('div', 'pl-md'), line = h('p', 'pl-gd', gnote || 'Toque numa conquista para ver como ganhar.'); line.setAttribute('aria-live', 'polite');
      ACH.forEach(function (a) {
        var on = !!st.g.ach[a.id], m = h('button', 'pl-m' + (on ? ' on' : '') + (fresh[a.id] ? ' new' : '')); m.type = 'button'; m.style.setProperty('--h', a.h);
        var mi = h('span', 'mi'); mi.appendChild(svgI(a.ic, 22)); m.appendChild(mi); m.appendChild(h('span', 'nm', a.t));
        m.setAttribute('aria-label', a.t + (on ? ', conquistada. ' : ', ainda não conquistada. ') + a.d);
        m.addEventListener('click', function () { gnote = a.t + ': ' + a.d; line.textContent = gnote; });
        grid.appendChild(m);
      });
      right.appendChild(grid); right.appendChild(line); box.appendChild(right); fresh = {};
    }
    function dayList(steps, budget) { var d = 1, used = 0, out = []; steps.forEach(function (x) { if (used > 0 && used + x.min > budget) { d++; used = 0; } out.push(d); used += x.min; }); return out; }
    function done(p) { return st.done[p.id] || []; }
    function isDone(p, i) { return done(p).indexOf(i) >= 0; }
    function next(p, from) { for (var k = 0; k < p.steps.length; k++) { var i = (from + k) % p.steps.length; if (!isDone(p, i)) return i; } return -1; }
    function minutes(p) { return p.steps.reduce(function (a, s) { return a + s.min; }, 0); }
    function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    /* destaque limpo nas instruções: acordes, graus, rótulos entre aspas, ferramentas, níveis e graus da escala viram negrito. Monta nós de texto, sem innerHTML */
    var EM_SFX = '(?:7M\\(#5\\)|m\\(7M\\)|m7\\(b5\\)|7\\(b9\\)|7M|m7|m6|m|7|6|9|dim|aug)';
    var EM_CH = '[A-G][#b]?' + EM_SFX + '?', EM_CHS = '[A-G][#b]?' + EM_SFX;
    var EM_R = '(?:vii°|VII|vii|VI|vi|IV|iv|III|iii|II|ii|V|v|I|i)', EM_R2 = '(?:vii°|VII|vii|VI|vi|IV|iv|III|iii|II|ii|V|I)';
    var EM_A = new RegExp('(^|[^\\wÀ-ÿ])(' + [
      '"[^"]+"',
      EM_R + '(?:\\s?[–-]\\s?' + EM_R + ')+7?',
      EM_CHS,
      '(?:m\\(7M\\)|7M\\(#5\\)|m7\\(b5\\)|m7|7M)',
      EM_R2 + '7?',
      '(?:Escalas|Acordes|Acorde × escala|Arpejos|Intervalos|Harmonia|Cadências|Partitura|Progressões|Inversões|Ritmos|Metrônomo|Dicionário|Montador|Saída do som)(?=[\\s,.:;]|$)',
      '(?:nível|níveis)\\s(?:Iniciante|Intermediário|Avançado|\\d(?:\\se\\s\\d)?)',
      '(?:cinco seguidos|5 acertos seguidos|desenhos? \\d(?:\\sa\\s\\d)?|drop [23])',
      '\\d[ªº](?:\\s(?:maior|menor|aumentada|bemol))?'
    ].join('|') + ')(?![\\wÀ-ÿ])', 'g');
    var EM_B = new RegExp('(?:^|[^\\wÀ-ÿ])(?:de|com|sobre|menor|maior|Toque|toque|escala|veja|Veja|Compare|compare|formas|tríade|dórico|frígio|lócrio|mixolídio|lídio)\\s(' + EM_CH + '(?:(?:,\\s|\\se\\s)' + EM_CH + ')*)(?![\\wÀ-ÿ])', 'g');
    function emph(el, txt) {
      var sp = [], m, t = String(txt);
      EM_A.lastIndex = 0;
      while ((m = EM_A.exec(t))) { var a = m.index + m[1].length; if (m[2] === 'Em') continue; sp.push(m[2].charAt(0) === '"' ? { s: a, e: a + m[2].length, t: m[2].slice(1, -1) } : { s: a, e: a + m[2].length }); }
      EM_B.lastIndex = 0;
      while ((m = EM_B.exec(t))) { var e2 = m.index + m[0].length, a2 = e2 - m[1].length; if (m[1] === 'Em') continue; sp.push({ s: a2, e: e2 }); }
      sp.sort(function (x, y) { return x.s - y.s; });
      var pos = 0;
      sp.forEach(function (x) {
        if (x.s < pos) return;
        if (x.s > pos) el.appendChild(document.createTextNode(t.slice(pos, x.s)));
        var b = document.createElement('b'); b.textContent = x.t != null ? x.t : t.slice(x.s, x.e); el.appendChild(b); pos = x.e;
      });
      if (pos < t.length) el.appendChild(document.createTextNode(t.slice(pos)));
      return el;
    }
    var PIC = {
      go: '<path d="M4 10h11M11 5.5 15.5 10 11 14.5"/>',
      pencil: '<path d="M12.5 4.5l3 3L8 15l-3.5.5.5-3.5z"/><path d="M11 6l3 3"/>',
      trash: '<path d="M4.5 6h11M8 6V4.5h4V6M6 6l.7 9.5h6.6L14 6"/><path d="M8.5 9v4M11.5 9v4"/>',
      check: '<path d="m4.5 10.5 3.5 3.5 7.5-8"/>',
      back: '<path d="M12.5 4.5 7 10l5.5 5.5"/>',
      redo: '<path d="M15.5 9A5.5 5.5 0 1 0 14 13.5M15.5 4.5V9H11"/>',
      list: '<path d="M7.5 5.5h8M7.5 10h8M7.5 14.5h8M4.5 5.5h.01M4.5 10h.01M4.5 14.5h.01"/>',
      grid: '<rect x="4" y="4" width="5" height="5" rx="1.2"/><rect x="11" y="4" width="5" height="5" rx="1.2"/><rect x="4" y="11" width="5" height="5" rx="1.2"/><rect x="11" y="11" width="5" height="5" rx="1.2"/>'
    };
    function btn(txt, cls, fn, ic) {
      var b = h('button', cls || 'b'); b.type = 'button';
      if (ic && PIC[ic]) { var sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('viewBox', '0 0 20 20'); sv.setAttribute('width', '16'); sv.setAttribute('height', '16'); sv.setAttribute('aria-hidden', 'true'); sv.setAttribute('class', 'bi bi-' + ic); sv.innerHTML = PIC[ic]; b.appendChild(sv); }
      b.appendChild(document.createTextNode(txt)); b.addEventListener('click', fn); return b;
    }
    function svgI(paths, sz) { var sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('viewBox', '0 0 20 20'); sv.setAttribute('width', sz); sv.setAttribute('height', sz); sv.setAttribute('aria-hidden', 'true'); sv.innerHTML = paths; return sv; }
    function ico(paths, sz) { var w = h('span', 'pl-ic'); w.appendChild(svgI(paths, sz)); return w; }
    var CLK = '<circle cx="10" cy="10" r="6.5"/><path d="M10 6.5V10l2.5 1.5"/>', DAY = '<rect x="4" y="5" width="12" height="11" rx="2"/><path d="M4 8.5h12M7.5 3.5v3M12.5 3.5v3"/>', STP = '<path d="M7.5 5.5h8M7.5 10h8M7.5 14.5h8M4.5 5.5h.01M4.5 10h.01M4.5 14.5h.01"/>', CHK = '<path d="m4.5 10.5 3.5 3.5 7.5-8"/>';
    function mspan(paths, txt) { var e = h('span'); e.appendChild(svgI(paths, 14)); e.appendChild(document.createTextNode(txt)); return e; }
    function meter(n, tot) { var m = h('div', 'pl-meter'); for (var k = 0; k < tot; k++) m.appendChild(h('i', k < n ? 'on' : '')); return m; }
    function plural(n, a, b) { return n + ' ' + (n === 1 ? a : b); }

    var LVH = { 0: 85, 1: 160, 2: 235, 3: 295 };
    function lvHead(lv, label) {
      var lh = h('h3', 'pl-lv'), ch = h('span', 'lvi');
      ch.appendChild(svgI(lv ? '<path d="M5 15v-3" /><path d="M10 15V9" stroke-opacity="' + (lv > 1 ? 1 : .3) + '"/><path d="M15 15V5" stroke-opacity="' + (lv > 2 ? 1 : .3) + '"/>' : '<circle cx="10" cy="7" r="2.6"/><path d="M4.6 16c.5-2.8 2.6-4.2 5.4-4.2s4.9 1.4 5.4 4.2"/>', 14));
      lh.style.setProperty('--lh', LVH[lv]); lh.appendChild(ch); lh.appendChild(document.createTextNode(label)); return lh;
    }
    function band(lv, label) {
      var b = h('section', 'pl-band'); b.setAttribute('data-lv', lv); b.style.setProperty('--lh', LVH[lv]);
      var hd = h('div', 'pl-bh'), nav = h('div', 'pl-nav'), g = h('div', 'pl-grid');
      var AR = { '-1': '<path d="m12 4-6 6 6 6"/>', '1': '<path d="m8 4 6 6-6 6"/>' }, bt = {};
      [-1, 1].forEach(function (d) {
        var x = h('button', 'pl-arw'); x.type = 'button'; x.setAttribute('aria-label', d < 0 ? 'Planos anteriores' : 'Mais planos'); x.appendChild(svgI(AR[d], 20)); bt[d] = x; nav.appendChild(x);
        x.addEventListener('click', function () { g.scrollBy({ left: d * Math.max(240, g.clientWidth * 0.8), behavior: 'smooth' }); });
      });
      var trk = h('div', 'pl-trk'), fl = h('i'); trk.setAttribute('aria-hidden', 'true'); trk.appendChild(fl);
      var cnt = h('span', 'pl-cnt'); cnt.setAttribute('aria-live', 'polite'); nav.insertBefore(cnt, nav.firstChild);
      function upd() {
        var m = g.scrollWidth - g.clientWidth - 2, tot = g.children.length, first = 0, last = 0, cs = g.children;
        for (var k = 0; k < tot; k++) { var c = cs[k]; if (c.offsetLeft + c.offsetWidth > g.scrollLeft + 4) { if (!first) first = k + 1; if (c.offsetLeft < g.scrollLeft + g.clientWidth - 4) last = k + 1; } }
        cnt.textContent = tot && first ? (first === last ? first + ' de ' + tot : first + '–' + last + ' de ' + tot) : '';
        var pc = tot ? last / tot : 0; fl.style.setProperty('--r', (100 - pc * 100).toFixed(1) + '%'); trk.classList.toggle('done', tot > 0 && last === tot);
        var noOv = m <= 0; nav.hidden = !tot; trk.hidden = !tot; bt[-1].hidden = bt[1].hidden = noOv; bt[-1].disabled = g.scrollLeft <= 2; bt[1].disabled = g.scrollLeft >= m;
      }
      g.addEventListener('scroll', upd, { passive: true }); if (window.ResizeObserver) new ResizeObserver(upd).observe(g); requestAnimationFrame(upd);
      hd.appendChild(lvHead(lv, label)); hd.appendChild(trk); hd.appendChild(nav); b.appendChild(hd); b.appendChild(g); return b;
    }
    /* busca da página inicial: leva direto à etapa, ao modo ou à ferramenta */
    var TOOLS = [['chords', 'Acordes', 'formas caged dissonantes'], ['scales', 'Escalas', 'modos gregos pentatonica solo solar improvisar'], ['arp', 'Arpejos', 'solo'], ['cs', 'Acorde × escala', 'qual escala usar sobre o acorde improvisar'], ['prog', 'Progressões', 'sequencia de acordes'], ['inv', 'Inversões', 'baixo'], ['cad', 'Cadências', 'base tocar junto harmonia'], ['dic', 'Dicionário', 'nome do acorde'], ['met', 'Metrônomo', 'tempo bpm'], ['rit', 'Ritmos', 'batida levada'], ['dru', 'Bateria', 'base groove'], ['ear', 'Intervalos', 'ouvido percepcao treino'], ['nt', 'Partitura', 'leitura pauta'], ['tun', 'Afinador', 'afinar'], ['cap', 'Capotraste', 'capo tom']];
    function fold(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
    function hit(text, words) { var f = fold(text); return words.every(function (w) { return f.indexOf(w) >= 0; }); }
    function search(q) {
      var words = fold(q).split(/\s+/).filter(function (w) { return w.length > 1 && ['de', 'no', 'na', 'em', 'um', 'como', 'o'].indexOf(w) < 0; }), out = [];
      if (!words.length) return out;
      PL.forEach(function (p) {
        var head = p.t + ' ' + (p.cat || '');
        if (hit(head + ' ' + p.d, words)) out.push({ w: hit(head, words) ? 0 : 2, ic: p.ic, hue: p.h, t: p.t, s: 'Roteiro com ' + p.steps.length + ' etapas', go: function () { st.id = p.id; if (st.cur[p.id] == null) st.cur[p.id] = 0; save(); view = 'road'; setTab('plan'); } });
        p.steps.forEach(function (x, i) {
          if (hit(x.t + ' ' + x.d, words)) out.push({ w: hit(x.t, words) ? 1 : 3, ic: p.ic, hue: p.h, t: x.t, s: p.t + ', etapa ' + (i + 1) + ' de ' + p.steps.length, go: function () { st.id = p.id; view = 'road'; go(i); } });
        });
      });
      TOOLS.forEach(function (x) {
        var sv = $('tab-' + x[0]) && $('tab-' + x[0]).querySelector('svg');
        if (hit(x[1] + ' ' + x[2], words)) out.push({ w: hit(x[1], words) ? 0.5 : 4, svg: sv, hue: 222, t: x[1], s: 'Ferramenta', go: function () { setTab(x[0]); window.scrollTo({ top: 0, behavior: 'auto' }); } });
      });
      return out.sort(function (a, b) { return a.w - b.w; }).slice(0, 8);
    }
    var found = [];
    function paintSearch() {
      var q = $('pl-q').value.trim(), box = $('pl-res'), on = q.length > 1;
      [].forEach.call($('pl-tags').children, function (t) { t.setAttribute('aria-pressed', String(fold(t.textContent) === fold(q))); });
      $('hm-tudo').hidden = on; box.hidden = !on; box.textContent = ''; found = on ? search(q) : [];
      if (!on) return;
      if (!found.length) {
        var vz = h('div', 'pl-vazio'), lupa = h('span', 'pl-vz-ic');
        lupa.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.5"/><path d="M13 13l4 4M7 9h4"/></svg>';
        vz.appendChild(lupa); vz.appendChild(h('b', '', 'Nada encontrado para “' + q + '”')); vz.appendChild(h('p', '', 'Confira a escrita ou comece por um destes:'));
        var sg = h('div', 'pl-vz-sg');
        ['Modos', 'Blues', 'Ouvido', 'Acordes'].forEach(function (w) { var c = h('button', '', w); c.type = 'button'; c.addEventListener('click', function () { $('pl-q').value = w; paintSearch(); }); sg.appendChild(c); });
        vz.appendChild(sg); box.appendChild(vz); return;
      }
      found.forEach(function (r) {
        var b = h('button', 'pl-hit'); b.type = 'button'; b.style.setProperty('--h', r.hue);
        var i = r.svg ? h('span', 'pl-ic') : ico(r.ic, 20); if (r.svg) i.appendChild(r.svg.cloneNode(true));
        b.appendChild(i); var tx = h('span', 'tx'); tx.appendChild(h('b', '', r.t)); tx.appendChild(h('small', '', r.s)); b.appendChild(tx); b.appendChild(svgI(PIC.go, 16));
        b.addEventListener('click', r.go); box.appendChild(b);
      });
    }
    $('pl-q').addEventListener('input', paintSearch);
    $('pl-q').addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter' && found[0]) { e.preventDefault(); this.blur(); found[0].go(); } if (e.key === 'Escape') { this.value = ''; paintSearch(); } });
    ['Modos', 'Pentatônica', 'Improvisar', 'Acordes', 'Ouvido', 'Ritmo'].forEach(function (t) {
      var b = h('button', '', t); b.type = 'button'; b.addEventListener('click', function () { $('pl-q').value = fold($('pl-q').value) === fold(t) ? '' : t; paintSearch(); }); $('pl-tags').appendChild(b);
    });
    window.PlanBase = { som: function () { return chInst(Au.inst).text.toLowerCase() + ' e baixo'; }, stop: baseStop, btn: function (k, sh) { return baseBtn(sh ? k + ':' + sh : k); }, playing: function () { return baseKey; }, chord: function (pc, sfx, iv) { var bass = 40 + (pc + 8) % 12, a = iv.map(function (v) { return 52 + (pc + v + 8) % 12; }).sort(function (x, y) { return x - y; }), b2 = a.slice(1).concat([a[0] + 12]), sig = pc + sfx, novo = !BASES.cs || BASES.cs.sig !== sig; BASES.cs = { bass: bass, c: [a, b2], sig: sig }; BASE_CH.cs = [[0, sfx], [0, sfx]]; if (novo && baseKey === 'cs') { pararTudo(); baseBar = 0; baseAt = 0; } }, swap: function (k, sh) { var n = sh ? k + ':' + sh : k; if (baseKey && baseKey !== n) baseToggle(n); } };
    function renderHome() {
      var cont = $('pl-cont'), cards = $('pl-cards'); cards.textContent = ''; cont.textContent = ''; renderG();
      var p = byId(st.id), i = p ? next(p, st.cur[p.id] || 0) : -1;
      cont.hidden = !(p && i >= 0);
      if (p && i >= 0) {
        cont.style.setProperty('--h', p.h); cont.appendChild(ico(p.ic, 22));
        var sp = h('span', 'tx', 'Continuar: ' + p.t); sp.appendChild(h('small', '', 'Etapa ' + (i + 1) + ' de ' + p.steps.length + ': ' + p.steps[i].t));
        cont.appendChild(sp); cont.appendChild(btn('Continuar', 'b prim', function () { view = 'road'; go(i); }, 'go'));
      }
      var mt0 = $('pl-mine-t'), mi0 = $('pl-mine-i'); $('pl-mine').classList.toggle('prim', cont.hidden); if (mt0) mt0.textContent = st.mine.ids.length ? 'Editar meu plano' : 'Montar meu plano'; if (mi0) mi0.innerHTML = st.mine.ids.length ? PIC.pencil : '<path d="M4 6h8M4 10h6M4 14h4"/><path d="M15 5v6M12 8h6" />';
      if (st.mine.ids.length) {
        var mp = buildMine(), mb = band(0, 'Criado por mim'), mgrid = mb.lastChild;
        var mc = h('button', 'pl-card'); mc.type = 'button'; mc.style.setProperty('--h', mp.h); mc.appendChild(ico(mp.ic, 22)); mc.appendChild(h('b', '', mp.t));
        mc.appendChild(h('span', 'd', st.mine.ids.map(function (id) { var q = byPL(id); return q ? q.t : ''; }).join(' · ')));
        var dl0 = dayList(mp.steps, st.mine.min), nd0 = dl0.length ? dl0[dl0.length - 1] : 0, n0 = done(mp).length, mt1 = h('div', 'mt');
        mt1.appendChild(mspan(CLK, minutes(mp) + ' min')); mt1.appendChild(mspan(STP, plural(mp.steps.length, 'etapa', 'etapas'))); mt1.appendChild(mspan(DAY, plural(nd0, 'dia', 'dias')));
        if (n0) mt1.appendChild(mspan(CHK, plural(n0, 'feita', 'feitas'))); if (noteN(mp)) mt1.appendChild(mspan(PIC.pencil, plural(noteN(mp), 'anotação', 'anotações'))); mc.appendChild(mt1); if (n0) mc.appendChild(meter(n0, mp.steps.length));
        var gb0 = h('span', 'go'); gb0.appendChild(svgI(PIC.go, 16)); mc.appendChild(gb0);
        mc.addEventListener('click', function () { st.id = MID; save(); view = 'road'; show(); });
        mgrid.appendChild(mc); cards.appendChild(mb);
      }
      var LVN = { 1: 'Iniciante', 2: 'Intermediário', 3: 'Avançado' };
      [1, 2, 3].forEach(function (lv) {
      var list = PL.filter(function (q) { return (q.lv || 2) === lv; });
      if (!list.length) return;
      var bd = band(lv, LVN[lv]), grid = bd.lastChild; cards.appendChild(bd);
      list.forEach(function (q) {
        var c = h('button', 'pl-card'); c.type = 'button'; c.style.setProperty('--h', q.h);
        c.appendChild(ico(q.ic, 22)); c.appendChild(h('b', '', q.t)); c.appendChild(emph(h('span', 'd'), q.d));
        var n = done(q).length, mt = h('div', 'mt'); if (q.cat) mt.appendChild(h('span', 'cat', q.cat)); mt.appendChild(mspan(CLK, minutes(q) + ' min')); mt.appendChild(mspan(STP, plural(q.steps.length, 'etapa', 'etapas')));
        if (n) mt.appendChild(mspan(CHK, plural(n, 'feita', 'feitas'))); if (noteN(q)) mt.appendChild(mspan(PIC.pencil, plural(noteN(q), 'anotação', 'anotações'))); c.appendChild(mt);
        if (n) c.appendChild(meter(n, q.steps.length));
        var gb = h('span', 'go'); gb.appendChild(svgI(PIC.go, 16)); c.appendChild(gb);
        c.addEventListener('click', function () { st.id = q.id; if (st.cur[q.id] == null) st.cur[q.id] = 0; save(); view = 'road'; show(); });
        grid.appendChild(c);
      });
      });
    }
    /* anotação pessoal por etapa, guardada no aparelho; a chave vem do título para valer também no "meu plano" */
    function noteN(p) { return p.steps.filter(function (s) { return st.notes[(s.from || p.t) + '|' + s.t]; }).length; }
    function noteShare(p, s, i, text) {
      var msg = 'Fretta · ' + (s.from || p.t) + '\nEtapa ' + (i + 1) + ': ' + s.t + ' (' + s.min + ' min)' + (S.m && S.m.bpm ? '\nMetrônomo: ' + S.m.bpm + ' bpm' : '') + (text ? '\nAnotação: ' + text : '');
      var wa = function () { window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener'); };
      if (navigator.share) navigator.share({ text: msg }).catch(function (e) { if (!e || e.name !== 'AbortError') wa(); });
      else wa();
    }
    function noteBox(p, s, i, cur) {
      var key = (s.from || p.t) + '|' + s.t, w = h('div', 'pl-note');
      var tog = h('button', 'pl-note-t'); tog.type = 'button';
      var ed = h('div', 'pl-note-e'); ed.hidden = true;
      var ta = document.createElement('textarea'); ta.rows = 3; ta.maxLength = 500; ta.placeholder = 'Ex.: travei na troca para Fá, voltar a 60 bpm'; ta.setAttribute('aria-label', 'Minha anotação: ' + s.t);
      function paint() {
        var v = st.notes[key] || '', open = !ed.hidden;
        tog.textContent = '';
        if (v && !open) tog.appendChild(h('span', 'tx', v));
        var act = h('span', 'act'); act.appendChild(svgI(PIC.pencil, 15)); act.appendChild(h('span', null, open ? 'Fechar anotação' : v ? 'Editar' : 'Anotar')); tog.appendChild(act);
        del.hidden = !v;
        tog.classList.toggle('has', !!v && !open); tog.setAttribute('aria-expanded', String(open)); tog.setAttribute('aria-label', (open ? 'Fechar anotação: ' : v ? 'Editar anotação: ' : 'Anotar: ') + s.t);
      }
      var del = h('button', 'b pl-note-del'); del.type = 'button';
      del.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg><span>Excluir</span>';
      del.addEventListener('click', function () {
        drBox('Excluir a anotação?', 'Ela só existe neste aparelho e não dá para recuperar depois.', function (bx) { bx.appendChild(h('p', 'pl-note-q', st.notes[key] || '')); }, function (acts) {
          var c = h('button', 'b', 'Cancelar'), ok = h('button', 'b dr-danger', 'Excluir'); c.type = ok.type = 'button';
          c.addEventListener('click', drBoxClose);
          ok.addEventListener('click', function () { drBoxClose(); delete st.notes[key]; ta.value = ''; save(); paint(); ta.focus(); });
          acts.appendChild(c); acts.appendChild(ok);
        });
      });
      ta.value = st.notes[key] || '';
      ta.addEventListener('input', function () { var v = ta.value.trim(); if (v) st.notes[key] = ta.value; else delete st.notes[key]; del.hidden = !v; save(); });
      ta.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') { ed.hidden = true; paint(); tog.focus(); } });
      tog.addEventListener('click', function () { ed.hidden = !ed.hidden; paint(); if (!ed.hidden) ta.focus(); });
      var row = h('div', 'pl-note-a');
      row.appendChild(btn('Compartilhar', 'b prim', function () { noteShare(p, s, i, ta.value.trim()); }));
      row.appendChild(del);
      row.appendChild(h('small', '', 'Salva sozinho, só neste aparelho.'));
      ed.appendChild(ta); ed.appendChild(row); w.appendChild(tog); w.appendChild(ed); paint(); return w;
    }
    function renderRoad() {
      var box = $('pl-road'), p = byId(st.id); box.textContent = '';
      if (!p) { view = 'home'; show(); return; }
      var ci = next(p, st.cur[p.id] || 0), nd = done(p).length;
      box.appendChild(btn('Todos os planos', 'b pl-back', function () { view = 'home'; show(); }, 'back'));
      box.style.setProperty('--h', p.h);
      var hd = h('div', 'pl-head'); hd.appendChild(ico(p.ic, 26)); var htx = h('div'); htx.appendChild(h('h2', 'pl-h', p.t)); htx.appendChild(emph(h('p', 'pl-sub'), p.d)); hd.appendChild(htx); box.appendChild(hd);
      var pr = h('div', 'pl-prog'); pr.appendChild(h('small', '', nd + ' de ' + p.steps.length + ' etapas · ' + minutes(p) + ' min no total')); pr.appendChild(meter(nd, p.steps.length)); box.appendChild(pr);
      if (p.mine) pr.appendChild(btn('Editar meu plano', 'b pl-edit', openBuild, 'pencil'));
      var ol = h('ol', 'pl-steps'), dl = p.mine ? dayList(p.steps, st.mine.min) : null;
      p.steps.forEach(function (s, i) {
        if (dl && (i === 0 || dl[i] !== dl[i - 1])) { var dm = 0; p.steps.forEach(function (z, k) { if (dl[k] === dl[i]) dm += z.min; }); ol.appendChild(h('li', 'pl-day', 'Dia ' + dl[i] + ' · ' + dm + ' min')); }
        var dn = isDone(p, i), cur = i === ci, li = h('li', 'pl-step' + (dn ? ' done' : '') + (cur ? ' cur' : '')); if (p.mine && s.h != null) li.style.setProperty('--h', s.h);
        var nn = h('span', 'n', dn ? null : String(i + 1)); if (dn) nn.appendChild(svgI(CHK, 16)); li.appendChild(nn);
        var body = h('div'); if (p.mine && s.from) body.appendChild(h('small', 'pl-from', s.from)); var tt = h('h3', '', s.t); body.appendChild(tt);
        if (cur || dn === false && i === ci) { body.appendChild(emph(h('p'), s.d)); if (s.base) body.appendChild(emph(h('p', 'pl-basetxt'), 'Base: ' + BASES[s.base].txt)); }
        if (cur) {
          var ac = h('div', 'acts');
          ac.appendChild(btn('Ir para ' + TABN[s.tab], 'b prim', function () { go(i); }, 'go'));
          if (s.base) ac.appendChild(baseBtn(s.base));
          if (!s.auto) ac.appendChild(btn('Marcar como feita', 'b ok', function () { finish(i); }, 'check'));
          else ac.appendChild(btn('Marcar como feita', 'b ok', function () { finish(i); }, 'check'));
          body.appendChild(ac);
        } else if (!dn) {
          var jb = h('button', 'jump'); jb.type = 'button'; jb.setAttribute('aria-label', 'Fazer esta etapa agora: ' + s.t);
          tt.textContent = ''; jb.textContent = s.t; tt.appendChild(jb); jb.addEventListener('click', function () { st.cur[p.id] = i; save(); show(); });
        } else {
          var rb = h('button', 'jump'); rb.type = 'button'; rb.textContent = s.t; tt.textContent = ''; tt.appendChild(rb); rb.setAttribute('aria-label', 'Refazer: ' + s.t);
          rb.addEventListener('click', function () { st.cur[p.id] = i; var a = st.done[p.id] || []; st.done[p.id] = a.filter(function (x) { return x !== i; }); save(); show(); });
        }
        var mc = h('span', 'meta'), ts = document.querySelector('#tab-' + s.tab + ' svg'), mi;
        if (ts) { mi = ts.cloneNode(true); mi.removeAttribute('id'); mi.setAttribute('width', '14'); mi.setAttribute('height', '14'); mi.setAttribute('aria-hidden', 'true'); mc.appendChild(mi); } else mc.appendChild(svgI(CLK, 14));
        mc.appendChild(document.createTextNode(TABN[s.tab] + ' · ' + s.min + ' min')); body.appendChild(noteBox(p, s, i, cur)); li.appendChild(body); li.appendChild(mc); ol.appendChild(li);
      });
      box.appendChild(ol);
      if (ci < 0) {
        var en = h('div', 'pl-end'); en.appendChild(h('b', '', 'Plano concluído. ')); en.appendChild(document.createTextNode('Escolha outro caminho ou volte a explorar o Fretta.'));
        en.appendChild(document.createElement('br')); var row = h('div', 'acts'); row.style.marginTop = '12px';
        row.appendChild(btn('Escolher outro plano', 'b prim', function () { view = 'home'; show(); }, 'grid'));
        row.appendChild(btn('Refazer este plano', 'b', function () { st.done[p.id] = []; st.cur[p.id] = 0; save(); show(); }, 'redo'));
        en.appendChild(row); box.appendChild(en);
      }
    }
    function renderBar() {
      var bar = $('pl-bar'), p = byId(st.id), i = p ? next(p, st.cur[p.id] || 0) : -1;
      if (!p || S.tab === 'plan' || S.tab === 'home' || (i < 0 && !note) || (i >= 0 && p.steps[i].tab !== S.tab)) { bar.hidden = true; return; }
      bar.textContent = ''; bar.hidden = false;
      var tx = h('div', 'plt');
      tx.appendChild(h('small', '', 'Plano · ' + p.t + (i >= 0 ? ' · ' + (i + 1) + ' de ' + p.steps.length : '')));
      tx.appendChild(h('span', '', i >= 0 ? p.steps[i].t : note));
      bar.appendChild(tx);
      var ac = h('div', 'pla');
      if (i >= 0) {
        var ok = btn('', 'b prim', function () { finish(i); }, 'check');
        ok.setAttribute('aria-label', 'Marcar etapa como feita');
        ok.appendChild(h('span', 'full', 'Marcar como feita')); ok.appendChild(h('span', 'short', 'Feita'));
        ac.appendChild(ok);
      }
      if (i >= 0 && p.steps[i].base) ac.appendChild(baseBtn(p.steps[i].base));
      var rd = btn('', 'b ghost', function () { view = 'road'; setTab('plan'); }, 'list');
      rd.setAttribute('aria-label', 'Abrir o roteiro'); rd.appendChild(h('span', 'rt', 'Roteiro'));
      ac.appendChild(rd); bar.appendChild(ac);
    }
    function show() {
      $('pl-home').hidden = view !== 'home'; $('pl-road').hidden = view !== 'road'; $('pl-build').hidden = view !== 'build';
      if (view === 'road') renderRoad(); else if (view === 'build') renderBuild(); else renderHome();
      renderBar();
    }
    /* montar o próprio plano */
    var draft = null;
    function stepsOf(ids) { var a = []; ids.forEach(function (id) { var q = byPL(id); if (q) a = a.concat(q.steps); }); return a; }
    function openBuild() { draft = { ids: st.mine.ids.slice(), min: st.mine.min || 20 }; view = 'build'; show(); window.scrollTo({ top: 0, behavior: 'auto' }); }
    function renderBuild() {
      var box = $('pl-build'); box.textContent = '';
      box.appendChild(btn('Todos os planos', 'b pl-back', function () { view = 'home'; show(); }, 'back'));
      box.appendChild(h('h2', 'pl-h', 'Montar meu plano'));
      box.appendChild(h('p', 'pl-sub', 'Marque o que quer estudar, arrume a ordem e diga quanto tempo tem por dia. O Fretta divide o plano em dias.'));
      var cols = h('div', 'pl-bd'), pick = h('div', 'pl-pick'), mine = h('aside', 'pl-mine'), rows = {};
      var jump = h('button', 'pl-jump'); jump.type = 'button'; jump.addEventListener('click', function () { mine.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); pick.appendChild(jump);
      pick.appendChild(h('h3', 'pl-col', 'Escolha o que estudar'));
      [1, 2, 3].forEach(function (lv) {
        var list = PL.filter(function (q) { return (q.lv || 2) === lv; }); if (!list.length) return;
        pick.appendChild(lvHead(lv, { 1: 'Iniciante', 2: 'Intermediário', 3: 'Avançado' }[lv])); var g = h('div', 'pl-rows');
        list.forEach(function (q) {
          var r = h('button', 'pl-row'); r.type = 'button'; r.setAttribute('role', 'checkbox'); r.style.setProperty('--h', q.h);
          var ck = h('span', 'ck'); ck.appendChild(svgI(CHK, 16)); r.appendChild(ck); r.appendChild(ico(q.ic, 20));
          var tx = h('span', 'tx'); tx.appendChild(h('b', '', q.t)); var sm = h('small'); if (q.cat) sm.appendChild(h('span', 'cat', q.cat)); sm.appendChild(h('span', '', minutes(q) + ' min · ' + plural(q.steps.length, 'etapa', 'etapas'))); tx.appendChild(sm); r.appendChild(tx);
          r.addEventListener('click', function () { var i = draft.ids.indexOf(q.id); if (i >= 0) draft.ids.splice(i, 1); else draft.ids.push(q.id); sync(); });
          rows[q.id] = r; g.appendChild(r);
        });
        pick.appendChild(g);
      });
      mine.appendChild(h('h3', 'pl-col', 'Seu plano'));
      var ul = h('ol', 'pl-q'); mine.appendChild(ul);
      var empty = h('p', 'pl-empty', 'Nada escolhido ainda. Toque nos conteúdos da lista para montar a sequência.'); mine.appendChild(empty);
      var tl = h('div', 'pl-time'); tl.appendChild(h('span', 'pl-lbl', 'Tempo por dia'));
      var sg = h('div', 'seg ink'); sg.setAttribute('role', 'group'); sg.setAttribute('aria-label', 'Tempo por dia');
      [10, 20, 30].forEach(function (m) { var b = h('button', 'b', m + ' min'); b.type = 'button'; b.setAttribute('data-m', m); b.addEventListener('click', function () { draft.min = m; stats(); [].forEach.call(sg.children, function (x) { x.setAttribute('aria-pressed', String(+x.getAttribute('data-m') === draft.min)); }); }); sg.appendChild(b); });
      tl.appendChild(sg); mine.appendChild(tl);
      var sum = h('div', 'pl-sum'); mine.appendChild(sum);
      var start = btn('Começar este plano', 'b prim pl-start', function () {
        var key = draft.ids.join(','), old = st.mine.ids.join(',');
        st.mine = { ids: draft.ids.slice(), min: draft.min }; if (key !== old) { st.done[MID] = []; st.cur[MID] = 0; }
        st.id = MID; save(); unlock('mine'); save(); view = 'road'; show(); window.scrollTo({ top: 0, behavior: 'auto' });
      }, 'go'); mine.appendChild(start);
      var sub = h('div', 'pl-sub2'); mine.appendChild(sub);
      var clr = h('button', 'pl-link', 'Limpar escolha'); clr.type = 'button'; clr.addEventListener('click', function () { draft.ids = []; sync(); }); sub.appendChild(clr);
      if (st.mine.ids.length) {
        var dwrap = h('span', 'pl-delw'), del = btn('Apagar meu plano salvo', 'pl-danger', null, 'trash'); del.type = 'button';
        var conf = h('span', 'pl-conf'); conf.hidden = true; conf.appendChild(h('span', 'q', 'Tem certeza que deseja apagar?'));
        var yes = h('button', 'pl-danger-y', 'Sim, apagar'); yes.type = 'button';
        var no = h('button', 'pl-link', 'Cancelar'); no.type = 'button';
        conf.appendChild(yes); conf.appendChild(no);
        del.addEventListener('click', function () { conf.hidden = false; del.hidden = true; yes.focus(); });
        no.addEventListener('click', function () { conf.hidden = true; del.hidden = false; del.focus(); });
        yes.addEventListener('click', function () { st.mine = { ids: [], min: 20 }; st.done[MID] = []; st.cur[MID] = 0; if (st.id === MID) st.id = null; save(); view = 'home'; show(); });
        dwrap.appendChild(del); dwrap.appendChild(conf); sub.appendChild(dwrap);
      }
      cols.appendChild(pick); cols.appendChild(mine); box.appendChild(cols);

      function renum() { [].forEach.call(ul.children, function (li, k) { li.querySelector('.qn').textContent = String(k + 1); }); }
      function stats() {
        var steps = stepsOf(draft.ids), dl = dayList(steps, draft.min), nd = steps.length ? dl[dl.length - 1] : 0, tot = steps.reduce(function (a, x) { return a + x.min; }, 0);
        sum.textContent = ''; var big = h('b', '', plural(nd, 'dia', 'dias')); sum.appendChild(big); sum.appendChild(h('span', '', plural(steps.length, 'etapa', 'etapas') + ' · ' + tot + ' min no total'));
        start.disabled = !draft.ids.length; clr.hidden = !draft.ids.length;
        jump.textContent = draft.ids.length ? plural(draft.ids.length, 'conteúdo', 'conteúdos') + ' · ' + plural(nd, 'dia', 'dias') + '. Ver meu plano' : 'Seu plano está vazio';
      }
      function item(id) {
        var q = byPL(id), li = h('li', 'pl-qi'); li.setAttribute('data-id', id); li.style.setProperty('--h', q.h);
        var hd = h('button', 'qh'); hd.type = 'button'; hd.setAttribute('aria-label', 'Reordenar ' + q.t + '. Arraste, ou use as setas para cima e para baixo.');
        hd.appendChild(svgI('<path d="M7.5 5h.01M12.5 5h.01M7.5 10h.01M12.5 10h.01M7.5 15h.01M12.5 15h.01" stroke-width="2.6"/>', 18)); li.appendChild(hd);
        li.appendChild(h('span', 'qn', ''));
        var tx = h('span', 'tx'); tx.appendChild(h('b', '', q.t)); tx.appendChild(h('small', '', (q.cat || '') + ' · ' + minutes(q) + ' min')); li.appendChild(tx);
        var x = h('button', 'qx'); x.type = 'button'; x.setAttribute('aria-label', 'Tirar ' + q.t); x.appendChild(svgI('<path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/>', 16));
        x.addEventListener('click', function () { draft.ids.splice(draft.ids.indexOf(id), 1); sync(); }); li.appendChild(x);
        hd.addEventListener('pointerdown', function (e) { drag(e, li, hd); });
        hd.addEventListener('keydown', function (e) {
          if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return; e.preventDefault();
          var i = draft.ids.indexOf(id), j = i + (e.key === 'ArrowUp' ? -1 : 1); if (j < 0 || j >= draft.ids.length) return;
          draft.ids.splice(i, 1); draft.ids.splice(j, 0, id); sync(); var nh = ul.children[j] && ul.children[j].querySelector('.qh'); if (nh) nh.focus();
        });
        return li;
      }
      function drag(e, li, hd) {
        if (e.pointerType === 'mouse' && e.button !== 0) return; e.preventDefault();
        try { hd.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
        var cur = 0, off = e.clientY - li.getBoundingClientRect().top; li.classList.add('drag');
        function mv(ev) {
          var want = ev.clientY - off, nat = li.getBoundingClientRect().top - cur; cur = want - nat; li.style.transform = 'translateY(' + cur + 'px)';
          for (var g = 0; g < 24; g++) {
            var r = li.getBoundingClientRect(), c = r.top + r.height / 2, pv = li.previousElementSibling, nx = li.nextElementSibling, moved = false;
            if (pv) { var pr = pv.getBoundingClientRect(); if (c < pr.top + pr.height / 2) { ul.insertBefore(pv, li.nextSibling); moved = true; } }
            if (!moved && nx) { var nr = nx.getBoundingClientRect(); if (c > nr.top + nr.height / 2) { ul.insertBefore(nx, li); moved = true; } }
            if (!moved) break;
            nat = li.getBoundingClientRect().top - cur; cur = want - nat; li.style.transform = 'translateY(' + cur + 'px)';
          }
        }
        function up() {
          hd.removeEventListener('pointermove', mv); hd.removeEventListener('pointerup', up); hd.removeEventListener('pointercancel', up);
          li.classList.remove('drag'); li.style.transform = '';
          draft.ids = [].map.call(ul.children, function (x) { return x.getAttribute('data-id'); }); renum(); stats();
        }
        hd.addEventListener('pointermove', mv); hd.addEventListener('pointerup', up); hd.addEventListener('pointercancel', up);
      }
      function sync() {
        Object.keys(rows).forEach(function (id) { rows[id].setAttribute('aria-checked', String(draft.ids.indexOf(id) >= 0)); });
        ul.textContent = ''; draft.ids.forEach(function (id) { if (byPL(id)) ul.appendChild(item(id)); }); renum();
        empty.hidden = draft.ids.length > 0;
        [].forEach.call(sg.children, function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-m') === draft.min)); });
        stats();
      }
      sync();
    }
    $('pl-mine').addEventListener('click', openBuild);
    /* base em loop das lições de modos: dois acordes com a tônica do modo sempre no baixo, para o ouvido não escorregar para a tonalidade maior */
    var BASES = {
      ion: { bass: 48, c: [[52, 55, 59, 64], [53, 57, 60, 64]], txt: 'C7M e F7M sobre o Dó. Repouse no Dó.' },
      aeo: { bass: 45, c: [[55, 60, 64, 69], [53, 57, 60, 64]], txt: 'Am7 e F7M sobre o Lá. A nota que dá a cor é o Fá.' },
      dor: { bass: 50, c: [[53, 57, 60, 62], [53, 55, 59, 62]], txt: 'Dm7 e G7 sobre o Ré. A nota que dá a cor é o Si.' },
      mix: { bass: 43, c: [[53, 55, 59, 62], [53, 57, 60, 65]], txt: 'G7 e F sobre o Sol. A nota que dá a cor é o Fá.' },
      lyd: { bass: 41, c: [[57, 60, 64, 65], [55, 59, 62, 67]], txt: 'F7M e G sobre o Fá. A nota que dá a cor é o Si.' },
      phr: { bass: 40, c: [[55, 59, 64, 67], [53, 57, 60, 64]], txt: 'Em e F7M sobre o Mi. A nota que dá a cor é o Fá: toque e resolva no Mi.' },
      loc: { bass: 47, c: [[53, 57, 59, 62], [53, 57, 59, 62]], txt: 'Bm7(b5) sobre o Si. A nota que dá a cor é o Fá.' },
      phrdom: { bass: 40, c: [[56, 59, 62, 65], [53, 57, 60, 65]], txt: 'E7(b9) e F sobre o Mi. As notas que dão a cor são Fá e Sol sustenido.' }
    };
    /* menor harmônica, melódica e pentatônicas: semitons acima da tônica (base gravada em Mi) */
    var GEN = { harm: [[3, 7, 11, 14], [11, 14, 17, 19]], locn6: [[3, 6, 10, 15], [5, 9, 13, 15]], ion5: [[4, 8, 11, 16], [5, 9, 12, 16]], dor4: [[3, 7, 10, 14], [2, 6, 9, 12]], phrdom: null, lyd2: [[4, 7, 11, 18], [4, 6, 11, 15]], superloc: [[3, 6, 9, 12], [4, 8, 13, 15]],
      mel: [[3, 7, 11, 14], [5, 9, 12, 15]], dorb2: [[3, 7, 10, 13], [5, 9, 13, 15]], lydaug: [[4, 8, 11, 14], [2, 6, 9, 16]], lyddom: [[4, 10, 14, 18], [2, 6, 9, 14]], mixb6: [[4, 10, 14, 20], [5, 8, 12, 14]], locn2: [[3, 6, 10, 14], [5, 8, 12, 15]], alt: [[4, 10, 15, 20], [4, 10, 13, 18]],
      pmin: [[3, 7, 10, 15], [5, 10, 15, 19]], pmaj: [[4, 7, 9, 14], [2, 7, 9, 16]], pm6: [[3, 7, 9, 12], [5, 9, 12, 15]], pdom: [[4, 10, 14, 19], [4, 7, 10, 12]], blues: [[3, 7, 10, 15], [5, 10, 15, 19]], bluesmaj: [[4, 7, 9, 14], [4, 9, 12, 16]] };
    Object.keys(GEN).forEach(function (id) { if (GEN[id]) BASES[id] = { bass: 40, c: GEN[id].map(function (ch) { return ch.map(function (o) { return 52 + o; }); }), txt: 'Dois acordes em loop com a tônica no baixo.' }; });
    /* cifra dos dois acordes de cada base: [semitons acima da nota do baixo, tipo] */
    var BASE_CH = { ion: [[0, '7M'], [5, '7M']], aeo: [[0, 'm7'], [8, '7M']], dor: [[0, 'm7'], [5, '7']], mix: [[0, '7'], [10, '']], lyd: [[0, '7M'], [2, '']], phr: [[0, 'm'], [1, '7M']], loc: [[0, 'm7(b5)'], [0, 'm7(b5)']], phrdom: [[0, '7(b9)'], [1, '']],
      harm: [[0, 'm(7M,9)'], [7, '7']], locn6: [[0, 'm7(b5)'], [5, '7(#5)']], ion5: [[0, '7M(#5)'], [5, '7M']], dor4: [[0, 'm7(9)'], [2, '7']], lyd2: [[0, '7M(#11)'], [11, '(add11)']], superloc: [[0, '°7'], [1, 'm(add9)']],
      mel: [[0, 'm(7M,9)'], [5, '7']], dorb2: [[0, 'm7(b9)'], [5, '7(#5)']], lydaug: [[0, '7M(#5,9)'], [2, '(add9)']], lyddom: [[0, '7(9,#11)'], [2, '']], mixb6: [[0, '7(9,b13)'], [5, 'm6']], locn2: [[0, 'm7(b5,9)'], [5, 'm7']], alt: [[0, '7(#9,b13)'], [0, '7(b9,b5)']],
      pmin: [[0, 'm7'], [0, 'm7(11)']], pmaj: [[0, '6(9)'], [0, '6(9)']], pm6: [[0, 'm6'], [5, '7']], pdom: [[0, '7(9)'], [0, '7']], blues: [[0, 'm7'], [0, 'm7(11)']], bluesmaj: [[0, '6(9)'], [0, '6']] };
    function baseChords(key) {
      var kk = key.split(':'), root = BASES[kk[0]].bass + (+kk[1] || 0), sd = { ion: 'maj', aeo: 'nat' }[kk[0]] || kk[0], rs = scRoot(root, sd).sym, l = (BASE_CH[kk[0]] || []).map(function (c) { return (SCALE_BY_ID[sd] ? rtPlain(scNm(SCALE_BY_ID[sd], rs, root + c[0])) : ROOT_BY_PC[(root + c[0]) % 12].sym) + c[1]; });
      return l[0] === l[1] ? [l[0]] : l;
    }
    var baseKey = null, baseTm = null, baseAt = 0, baseBar = 0, baseWait = 0;
    function baseReady() {
      return [Au.inst === 'guitar' ? 'g_' + Au.gtr : Au.inst, S.dr.bi].every(function (id) { var X = SAMP[id]; if (!X) return true; sampGet(id); return X.ok || X.fail || !X.inst; });
    }
    function baseLabel(on) { return on ? (baseWait ? 'Carregando…' : 'Parar base') : 'Tocar a base'; }
    function basePaint() {
      [].forEach.call(document.querySelectorAll('button.pl-base'), function (b) {
        var on = baseKey === b.dataset.base; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
        b.querySelector('.bl').textContent = baseLabel(on);
      });
      csSom();
    }
    function baseMark(n) {
      [].forEach.call(document.querySelectorAll('button.pl-base'), function (b) {
        var pl = b.querySelectorAll('.bn');
        [].forEach.call(pl, function (x, i) { x.classList.toggle('agora', baseKey === b.dataset.base && (pl.length < 2 || i === n)); });
      });
    }
    function baseStop() { if (!baseKey) return; clearInterval(baseTm); baseKey = null; baseWait = 0; pararTudo(); basePaint(); baseMark(-1); }
    function baseTick() {
      if (['plan', 'scales', 'cs', 'arp', 'chords', 'dic'].indexOf(S.tab) < 0) { baseStop(); return; }
      if (baseWait) { if (!baseReady() && Date.now() < baseWait) return; baseWait = 0; baseAt = 0; basePaint(); }
      var kk = baseKey.split(':'), B = BASES[kk[0]], sh = +kk[1] || 0, beat = 60 / 72; if (AC.c.currentTime + 0.3 < baseAt) return;
      var t = Math.max(baseAt, AC.c.currentTime + 0.05), ch = B.c[baseBar % 2], keep = Au.inst;
      /* pequenas variações de tempo e força: é o que tira a cara de máquina */
      var at = function (x) { return t + x * beat + Math.random() * 0.012; }, v = function (x) { return x * (0.92 + Math.random() * 0.16); };
      try {
        var a = at(0); ch.forEach(function (m, i) { pluck(m + sh, a + i * 0.035, v(Au.inst === 'guitar' ? 0.56 : 0.4), beat * 3.8); });
        var c = at(2.5); ch.slice(-2).forEach(function (m, i) { pluck(m + sh, c + i * 0.03, v(0.22), beat * 1.4); });
        Au.inst = S.dr.bi;
        var root = cadBassMidi({ pc: (B.bass + sh + 120) % 12 });
        pluck(root, at(0), v(0.66), beat * 1.95); pluck(root + (baseBar % 2 ? 7 : 0), at(2), v(0.56), beat * 1.8);
      } finally { Au.inst = keep; }
      /* acende o acorde que está soando */
      var k0 = baseKey, bar = baseBar; setTimeout(function () { if (baseKey === k0) baseMark(bar % 2); }, Math.max(0, (t - AC.c.currentTime) * 1000));
      baseAt = t + 4 * beat; baseBar++;
    }
    function baseToggle(key) {
      if (baseKey === key) { baseStop(); return; }
      baseStop(); ctxOk(); pararTudo(); baseKey = key; baseBar = 0; baseAt = 0;
      baseWait = baseReady() ? 0 : Date.now() + 12000; baseTm = setInterval(baseTick, 100); baseTick(); basePaint();
    }
    function baseBtn(key) {
      var b = h('button', 'b pl-base'); b.type = 'button'; b.dataset.base = key; var on = baseKey === key;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.appendChild(h('span', 'bl', baseLabel(on)));
      /* os acordes que a base toca, na cifra do tom escolhido */
      var cs = baseChords(key), box = h('span', 'bns');
      cs.forEach(function (c) { box.appendChild(h('span', 'bn', c)); });
      b.appendChild(box);
      b.title = 'Toca em loop: ' + cs.join(' e ') + (cs.length > 1 ? ', um compasso cada' : ''); b.addEventListener('click', function () { baseToggle(key); });
      return b;
    }
    function go(i) {
      var p = byId(st.id); if (!p) return; var s = p.steps[i];
      if (baseKey && baseKey !== s.base) baseStop(); st.cur[p.id] = i; save(); note = '';
      try { if (s.set) s.set(); } catch (e) { /* ok */ }
      setTab(s.tab); window.scrollTo({ top: 0, behavior: 'auto' });
    }
    function finish(i, auto) {
      var p = byId(st.id); if (!p) return; var a = st.done[p.id] || [], isNew = a.indexOf(i) < 0; if (isNew) a.push(i); st.done[p.id] = a;
      var n = next(p, i + 1); st.cur[p.id] = n < 0 ? i : n; save(); if (isNew) reward(p.steps[i], n < 0);
      note = n < 0 ? 'Plano concluído.' : (auto ? 'Etapa concluída.' : '');
      if (S.tab === 'plan') { view = 'road'; show(); } else { renderBar(); if (n >= 0 && !auto) go(n); }
    }
    function watch(id, key) {
      var el = $(id); if (!el) return;
      new MutationObserver(function () {
        var m = /Sequência (\d+)/.exec(el.textContent || ''), p = byId(st.id); if (!m || +m[1] < 5 || !p) return;
        var i = st.cur[p.id] || 0, s = p.steps[i]; if (s && s.auto === key && !isDone(p, i)) finish(i, true);
      }).observe(el, { childList: true, characterData: true, subtree: true });
    }
    function home() { view = 'home'; note = ''; setTab('plan'); window.scrollTo({ top: 0, behavior: 'auto' }); }
    $('tab-plan').addEventListener('click', function () { view = 'home'; note = ''; setTab('plan'); });
    var mk = document.querySelector('.top .mark');
    if (mk) { mk.setAttribute('tabindex', '0'); mk.setAttribute('role', 'link'); function toLanding() { if (/\/app\/(index\.html)?$/.test(location.pathname)) location.href = '../'; else setTab('home'); }
      mk.addEventListener('click', toLanding); mk.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toLanding(); } }); }
    watch('e-score', 'ear'); watch('n-score', 'nt'); watch('f-score', 'fun');
    function boot() { if (location.hash === '#explorar') return; setTab('home'); }
    /* módulo roda com o HTML já lido (readyState 'interactive'), mas antes do DOMContentLoaded: o boot tem de esperar o fim do fechamento */
    document.addEventListener('DOMContentLoaded', boot);
    /* ---- o que a tela Início precisa saber ---- */
    /* o assunto da etapa, sem mexer no que está nas outras abas: roda o set numa cópia */
    function assunto(s) {
      if (!s || !s.set) return null;
      var old = {}, r = null; Object.keys(S).forEach(function (k) { var v = S[k]; if (v && typeof v === 'object' && !Array.isArray(v)) { old[k] = v; S[k] = Object.assign({}, v); } });
      try { s.set(); var x = { scales: 's', cs: 'k', chords: 'c', arp: 'a', inv: 'i', dic: 'd' }[s.tab]; if (x) r = s.tab === 'scales' ? { esc: S.s.id, root: S.s.root } : { q: S[x].q, root: S[x].root, forma: s.tab === 'chords' || s.tab === 'inv' || s.tab === 'dic' }; } catch (e) { r = null; }
      Object.keys(old).forEach(function (k) { S[k] = old[k]; }); return r;
    }
    function faltam(n) { return !st.g.ach.s3 && n < 3 ? [3 - n, '3 dias seguidos'] : !st.g.ach.s7 && n < 7 ? [7 - n, 'Semana inteira'] : null; }
    function inicio() {
      var p = byId(st.id), i = p ? next(p, st.cur[p.id] || 0) : -1, n = streak(), pref = { 1: 'caged', 2: 'mod', 3: 'iivi' }, o = { dias: n, estudou: st.g.days.length > 0, feitas: st.g.steps, falta: faltam(n), temMeu: !!st.mine.ids.length };
      if (p && i >= 0) o.agora = { t: p.t, lv: p.id === MID ? 0 : p.lv || 2, i: i, n: p.steps.length, feito: p.steps.map(function (x, k) { return isDone(p, k); }), etapa: p.steps[i].t, d: p.steps[i].d, min: p.steps[i].min, assunto: assunto(p.steps[i]) };
      o.niveis = [1, 2, 3].map(function (lv) {
        var l = PL.filter(function (q) { return (q.lv || 2) === lv && next(q, 0) >= 0; }), q = l.filter(function (x) { return x.id === pref[lv]; })[0] || l[0];
        return q && { lv: lv, id: q.id, t: q.t, n: q.steps.length, min: minutes(q) };
      }).filter(Boolean);
      return o;
    }
    return { onTab: function (t) { if (t === 'plan') show(); else renderBar(); }, inicio: inicio, dias: diasEl, seta: function () { return svgI(PIC.go, 18); },
      continuar: function () { var p = byId(st.id), i = p ? next(p, st.cur[p.id] || 0) : -1; if (i >= 0) { view = 'road'; go(i); } },
      abre: function (id) { st.id = id; if (st.cur[id] == null) st.cur[id] = 0; save(); view = 'road'; setTab('plan'); window.scrollTo({ top: 0, behavior: 'auto' }); },
      roteiro: function () { view = 'road'; setTab('plan'); window.scrollTo({ top: 0, behavior: 'auto' }); }, lista: home,
      montar: function () { home(); $('pl-mine').click(); } };
  })();
  /* o braço do Início: que notas mostrar e como tocar */
  window.FrettaAba = setTab;
  window.InicioBraco = {
    notas: function (a) {
      a = a || { esc: 'pmin', root: 9 }; var l = [], nome, forma = false, sc = SCALE_BY_ID[a.esc], q = QUALITY_BY_ID[a.q], gr = function (v, lb) { return v === 0 ? 'r' : v === 3 || v === 4 ? '3' : /5$/.test(lb) ? '5' : /7$/.test(lb) ? '7' : 'x'; };
      if (sc) {
        var base = sc.base || sc.semis, sy = scRoot(a.root, sc.id).sym, ps = posEscala(base.map(function (x) { return (a.root + x) % 12; }), a.root), p = ps.filter(function (x) { return x.k === 0 && x.notes.some(function (n) { return n.s === 6 && pcAt(6, n.f) === a.root; }); })[0] || ps[0];
        nome = sy + ' ' + sc.pt; p.notes.forEach(function (n) { var v = (pcAt(n.s, n.f) - a.root + 12) % 12, lb = sc.degs[sc.semis.indexOf(v)]; l.push({ s: n.s, f: n.f, lb: lb, g: gr(v, lb) }); });
      } else if (q) {
        var ins = instances(a.root, a.q), v0 = ins.filter(function (x) { return x.lo >= 0; }).sort(function (x, y) { return x.lo - y.lo; })[0], rot = { 0: '1', 2: '9', 3: 'b3', 4: '3', 5: '4', 6: 'b5', 7: '5', 8: '#5', 9: '6', 10: 'b7', 11: '7' };
        if (!v0) return this.notas(); nome = chRoot(a.root, a.q).sym + q.sfx; forma = true;
        v0.notes.forEach(function (n) { var v = n.iv % 12; l.push({ s: n.s, f: n.f, lb: rot[v] || '', g: gr(v, rot[v] || '') }); });
      } else return this.notas();
      return { nome: nome, l: l, forma: forma };
    },
    midi: function (s, f) { return OPENM2[s] + f; },
    nome: function (s, f) { return ptName(['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'][pcAt(s, f)]); },
    /* quando = lista de [segundos, corda, casa]; avisa com o instante em que começou */
    toca: function (l, cb) {
      sampThen(Au.inst, function () {
        if (S.tab !== 'home') return; try { ctxOk(); } catch (e) { return; }
        var t0 = AC.c.currentTime + 0.06; l.forEach(function (x) { pluck(OPENM2[x[1]] + x[2], t0 + x[0], 0.9, 1.4, x[1]); }); if (cb) cb(0.06);
      });
    },
    para: function () { Au.then = (Au.then || 0) + 1; pararTudo(); }
  };
  $('btn-open').addEventListener('click', function () {
    var ch = currentScaleChord();
    if (!ch) return;
    S.c.root = ch.rootPc; S.c.q = ch.qid; S.c.shape = 'auto'; S.c.bm = 'r';
    setTab('chords');
  });

  /* ---------- exibição do acorde grande ---------- */
  function showChord(d) {
    document.body.style.setProperty('--h', d.h);
    $('c-root').textContent = d.sym.charAt(0);
    $('c-acc').textContent = d.sym.slice(1);
    $('c-sfx').textContent = d.sfx;
    var L = d.sfx.length;
    document.querySelector('.chord').style.setProperty('--sfs', L <= 2 ? 0.27 : L === 3 ? 0.22 : L === 4 ? 0.19 : L === 5 ? 0.16 : 0.14);
    if (d.ptHtml) $('c-pt').innerHTML = d.ptHtml; else $('c-pt').textContent = d.pt; $('c-ton').hidden = true;
    var ul = $('c-tones');
    ul.textContent = '';
    d.tones.forEach(function (t) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.className = 'iv'; a.textContent = t.label;
      var b = document.createElement('span'); b.className = 'nt'; b.textContent = t.name;
      if (t.kind) li.className = t.kind === 'chord' ? 'c' : t.kind === 'avoid' ? 'a' : 't';
      else if (t.label === 'R' || t.label === '1') li.className = 'r';
      if (t.gap) li.className += ' gap';
      if (t.pc != null) li.setAttribute('data-pc', t.pc);
      li.appendChild(a); li.appendChild(b); ul.appendChild(li);
    });
    if (d.animate) {
      var name = $('c-name');
      name.classList.remove('fade'); void name.offsetWidth; name.classList.add('fade');
    }
    fit();
  }

  /* ---------- modo acordes ---------- */
  var chordVoice = null;
  var ipPlay = null, ipTimer = 0;
  function syncStop() {
    var b = $('c-ipstop'); if (b) b.hidden = !ipPlay;
    csSom();
    var pb = $('c-play'); if (pb) {
      pb.classList.toggle('on', !!ipPlay);
      pb.setAttribute('aria-label', ipPlay ? 'Parar o acorde' : 'Tocar o acorde (sustentado)');
      pb.innerHTML = ipPlay ? '<svg viewBox="0 0 10 10" aria-hidden="true"><rect x="1.6" y="1.6" width="6.8" height="6.8" rx="1.3"/></svg><span class="chpl">Parar</span>' : '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5.8v8.4l7.3-4.2z"/></svg><span class="chpl">Tocar acorde</span>';
    }
  }
  function playVoice(list, inst, hold) {
    if (!list) return;
    var it = chInst(inst);
    try {
      ctxOk(); pararTudo();
      var keep = Au.inst; Au.inst = it.id;
      try {
        var arr = list.map(function (n) { return [n.s, n.f]; }).sort(function (a, b) { return b[0] - a[0]; });
        arr.forEach(function (n, i) { pluck(OPENM2[n[0]] + n[1], AC.c.currentTime + 0.03 + i * (it.sus || hold ? 0.02 : 0.014), 0.9, it.sus || hold ? 30 : 1.5, n[0]); });
      } finally { Au.inst = keep; }
      ipPlay = it.id; syncStop(); clearTimeout(ipTimer);
      if (!it.sus && !hold) ipTimer = setTimeout(function () { ipPlay = null; syncStop(); if (!$('c-ipop').hidden) buildIpop(); }, 1800);
    } catch (e) { /* ok */ }
  }
  /* instrumento escolhido: um só para o app todo; todos os seletores e rótulos acompanham */
  function instPick(id) {
    Au.inst = id; try { localStorage.setItem('caged.inst', id); } catch (e) { /* ok */ }
    sampWarm(); $('c-instv').textContent = chInst(id).text; hearUI(); cboRender(); gSync();
  }
  function selectInst(id) { instPick(id); buildIpop(); }
  document.addEventListener('DOMContentLoaded', function () { var pb = $('c-play'); if (pb) pb.addEventListener('click', function () { if (ipPlay) { pararTudo(); return; } sampThen(Au.inst || 'guitar', function () { playVoice(chordVoice, Au.inst || 'guitar', true); }); }); var b = $('c-ipstop'); if (b) b.addEventListener('click', function () { pararTudo(); }); });
  function closeIp() { $('c-ipop').hidden = true; $('c-inst').setAttribute('aria-expanded', 'false'); }
  function buildIpop() {
    var pop = $('c-ipop'), hd = document.createElement('div'), xb = document.createElement('button'); pop.textContent = '';
    hd.className = 'ip-hd'; hd.innerHTML = '<b>Som do acorde</b>'; xb.type = 'button'; xb.setAttribute('aria-label', 'Fechar'); xb.textContent = '×'; xb.addEventListener('click', closeIp); hd.appendChild(xb); pop.appendChild(hd);
    CH_INSTS.forEach(function (it) {
      var row = document.createElement('div'); row.className = 'ip-row';
      var nb = document.createElement('button'); nb.type = 'button'; nb.className = 'ip-name';
      nb.setAttribute('aria-pressed', String(Au.inst === it.id));
      nb.textContent = it.text; if (it.sus) { var sm = document.createElement('small'); sm.textContent = 'sustenta'; nb.appendChild(sm); }
      nb.addEventListener('click', function () { selectInst(it.id); closeIp(); });
      var pb = document.createElement('button'); pb.type = 'button'; pb.className = 'ip-play';
      var isOn = ipPlay === it.id;
      pb.setAttribute('aria-label', (isOn ? 'Pausar ' : 'Tocar acorde com ') + it.text);
      pb.innerHTML = isOn ? '<svg viewBox="0 0 10 10" aria-hidden="true"><rect x="1.8" y="1" width="2.4" height="8" rx=".6"/><rect x="5.8" y="1" width="2.4" height="8" rx=".6"/></svg>' : '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 .5v9l8-4.5z"/></svg>';
      pb.addEventListener('click', function () { if (isOn) { pararTudo(); return; } selectInst(it.id); sampThen(it.id, function () { playVoice(chordVoice, it.id); buildIpop(); }); });
      row.appendChild(nb); row.appendChild(pb); pop.appendChild(row);
      if (it.id === 'guitar' && Au.inst === 'guitar') gtrUI(pop, null, true, true);
    });
    var st = document.createElement('button'); st.type = 'button'; st.className = 'ip-stop';
    st.innerHTML = '<svg viewBox="0 0 10 10" aria-hidden="true"><rect x="1.5" y="1.5" width="7" height="7" rx="1.2"/></svg><span>Parar som</span>';
    st.addEventListener('click', function () { pararTudo(); });
    pop.appendChild(st);
  }
  $('c-inst').addEventListener('click', function () {
    var pop = $('c-ipop'), open = pop.hidden;
    if (open) buildIpop();
    /* no celular a lista vira gaveta: sai do cartão do acorde para não ser cortada */
    var fone = window.matchMedia('(max-width: 720px)').matches; if (fone !== (pop.parentNode === document.body)) (fone ? document.body : $('c-ipick')).appendChild(pop);
    pop.classList.toggle('gav', fone);
    pop.hidden = !open; this.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', function (e) { if (e.target.isConnected && !$('c-ipick').contains(e.target) && !$('c-ipop').contains(e.target)) closeIp(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('c-ipop').hidden) { closeIp(); $('c-inst').focus({ preventScroll: true }); } });
  var chordNow = null; /* nome do acorde que está na aba Acordes, com o baixo: { chord, spoken } */
  function renderChords(animate) {
    var q = QUALITY_BY_ID[S.c.q], root = chRoot(S.c.root, S.c.q), C = S.c;
    var insts = instances(root.pc, q.id);
    var have = {};
    insts.forEach(function (i) { have[i.shape] = true; });
    var shapeId = C.shape === 'auto' ? autoShape(root.pc, q.id) : C.shape;
    if (shapeId !== 'all' && !have[shapeId]) shapeId = autoShape(root.pc, q.id);
    var sel = shapeId === 'all' ? insts : insts.filter(function (x) { return x.shape === shapeId; });
    /* a mesma forma pode caber duas vezes no braço: mostra a escolhida na régua */
    if (shapeId !== 'all' && sel.length > 1) sel = [sel.filter(function (x) { return x.lo === C.lo; })[0] || sel[0]];
    var naRegua = insts.map(function (x) { return { id: x.shape, shape: x.shape, lo: x.lo, hi: x.hi }; }), acesas = insts.map(function (x, i) { return sel.indexOf(x) >= 0 ? i : -1; }).filter(function (i) { return i >= 0; });
    C.atual = shapeId === 'all' ? 'auto' : shapeId;
    var slots = bassSlots(q);
    /* baixo numa tensão (a 9ª do add9) é "Outra nota" */
    if (+C.bm && q.iv[+C.bm] !== undefined && slots.indexOf(+C.bm) < 0) { C.bp = (C.root + q.iv[+C.bm]) % 12; C.bm = 'o'; }
    var bass = chordBass(), porCorda = null, corda = null;
    /* "Sem tônica": só nos acordes de jazz e com o baixo na tônica */
    var podeSemR = q.group === G_JAZ && bass === null, semR = podeSemR && !!C.semr;
    $('c-semr').hidden = !podeSemR; $('c-semr').setAttribute('aria-pressed', String(semR));
    if (semR) sel = sel.map(semTonica);
    if (bass !== null) {
      porCorda = slashShapes(root.pc, q.id, bass);
      var cordas = Object.keys(porCorda);
      /* automática: a que tem mais notas do acorde, depois a mais perto da pestana; no empate, o baixo mais grave */
      corda = C.bs === 'all' ? 'all' : porCorda[C.bs] ? C.bs : cordas.slice().sort(function (a, b) { return (porCorda[a].cut || 0) - (porCorda[b].cut || 0) || porCorda[a].hi - porCorda[b].hi || b - a; })[0];
      sel = corda === 'all' ? cordas.map(function (k) { return porCorda[k]; }) : corda ? [porCorda[corda]] : [];
      shapeId = sel.length === 1 ? 'baixo' : 'all';
      naRegua = cordas.map(function (k) { return { id: k, corda: k, lo: porCorda[k].lo, hi: porCorda[k].hi }; }); acesas = cordas.map(function (k, i) { return corda === 'all' || k === corda ? i : -1; }).filter(function (i) { return i >= 0; });
      C.atual = corda && corda !== 'all' ? corda : 'auto';
    }
    var bi = bass === null ? null : bassInfo(root, q, bass), bd = bi ? bi.d : 0, chordTone = !bi || bi.tone;
    var bassIv = bi && bi.tone ? q.iv[bi.ix] : 0, bassLab = bi ? bi.lab : '', bassName = bi ? bi.name : '';
    $('r-cbs').hidden = bass === null; $('r-cbn').hidden = C.bm !== 'o';
    [].forEach.call($('g-cbass').querySelectorAll('button'), function (b) {
      if (!+b.dataset.id) return;
      var k = slots[b.dataset.id - 1];
      b.hidden = !k;
      if (k) { var t = labelOf(q, q.iv[k]).replace(/^[b#]+|M$|m$/g, '') + 'ª'; b.textContent = t; b.setAttribute('aria-label', t); }
    });
    mark('g-cbass', C.bm === 'o' ? 'o' : bass === null ? 'r' : String(slots.indexOf(+C.bm) + 1)); mark('g-cbn', C.bp); rootNames('g-cbn', function (pc) { return chRoot(pc, 'maj'); });
    if (porCorda) {
      [].forEach.call($('g-cbs').querySelectorAll('button'), function (b) { var k = b.dataset.id; b.disabled = !(k === 'auto' || k === 'all' || porCorda[k]); });
      mark('g-cbs', C.bs === 'all' || porCorda[C.bs] ? C.bs : 'auto');
      $('cbs-hint').textContent = corda === 'all' ? 'Uma forma para cada corda do baixo.' : corda ? 'Baixo em ' + ptName(bassName) + ' na ' + corda + 'ª corda.' : 'Sem forma tocável com esse baixo.';
    }
    chordVoice = (shapeId !== 'all' && sel.length && sel[0].notes) ? sel[0].notes : null;
    $('c-ipick').hidden = !chordVoice; if (!chordVoice) closeIp();
    var escolhe = function (i) { var x = naRegua[i]; if (x.corda) C.bs = x.corda; else { C.shape = x.shape; C.lo = x.lo; } };
    regua('g-shape', naRegua, acesas, function (x) { return x.corda ? x.corda + 'ª corda' : 'Forma ' + x.shape; }, escolhe);
    reguaSetas(naRegua, acesas.length === 1 ? acesas[0] : null, escolhe);
    var grau = function (lab) { return lab === 'R' || lab === '1' ? 'r' : /^[b#]?3$/.test(lab) ? '3' : /^[b#]?5$/.test(lab) ? '5' : /^b{0,2}7M?$/.test(lab) ? '7' : 'x'; }, vistos = {};

    var selMap = {}, ghostMap = {}, vazia = {};
    sel.forEach(function (x) {
      (x.raiz || []).forEach(function (n) { vazia[n.s + '-' + n.f] = 1; });
      x.notes.forEach(function (n) { selMap[n.s + '-' + n.f] = n.iv; });
      /* corda com × não recebe tracejado: ali a única marca é "não tocar" */
      var usa = {}; x.notes.forEach(function (n) { usa[n.s] = 1; });
      if (C.ghost && bass === null && shapeId !== 'all' && q.id !== 'maj') x.major.forEach(function (n) { if (usa[n.s]) ghostMap[n.s + '-' + n.f] = n.iv; });
    });

    var nameCache = {};
    var nameOf = function (iv, label) { var k = iv + label; return nameCache[k] || (nameCache[k] = spell(root.sym, iv, label)); };
    var esc = mtaEsc = escadaDe(q.id, mtaEsc), passo = esc ? esc.indexOf(q.id) : 0, nova = passo ? novaNota(esc[passo - 1], q.id) : null;
    Object.keys(pos).forEach(function (key) {
      var p = pos[key], pc = pcAt(p.s, p.f), rel = (pc - root.pc + 12) % 12;
      var tone = C.all && q.iv.indexOf(rel) !== -1;
      var isSel = key in selMap;
      var isGhost = (key in ghostMap) && !isSel;
      var cls = 'pos' + (isSel ? ' sel' : tone ? ' tone' : '') + ((tone || isSel) && rel === 0 ? ' isroot' : '') + (isGhost ? ' ghost' : '') + (isSel && nova !== null && selMap[key] % 12 === nova ? ' nova' : '');
      var text = '';
      if (isSel || tone) {
        var iv = isSel ? selMap[key] : rel, fora = !q.iv.some(function (x) { return x % 12 === iv % 12; }), lab = fora ? bassLab : labelOf(q, iv);
        text = S.label === 'iv' ? lab : fora ? bassName : nameOf(iv, lab);
      } else if (isGhost) {
        var gv = ghostMap[key];
        text = S.label === 'iv' ? LABELS[gv] : nameOf(gv, LABELS[gv]);
      }
      if (vazia[key] && !isSel) { cls = 'pos vazia'; text = S.label === 'iv' ? labelOf(q, 0) : nameOf(0, labelOf(q, 0)); }
      if (isSel || tone) { var gl = grau(lab); cls += ' dg-' + gl; if (isSel) vistos[gl] = (vistos[gl] || []).concat(lab === 'R' || (vistos[gl] || []).indexOf(lab) >= 0 ? [] : lab); }
      setPos(key, cls, text);
    });

    gTint.textContent = '';
    gBars.textContent = '';
    sel.forEach(function (x) {
      var x1 = x.lo === 0 ? X0 - 46 : fx(x.lo - 1), x2 = fx(x.hi);
      el('rect', { x: x1, y: TOP - 8, width: x2 - x1, height: BOT - TOP + 16, rx: 10, fill: 'var(--pri)', 'fill-opacity': shapeId === 'all' ? 0.05 : 0.08 }, gTint);
    });
    /* sem forma: o aviso fica no braço, à esquerda, onde o celular também mostra */
    if (bass !== null && !sel.length) { svg.closest('.neck-scroll').scrollLeft = 0; el('text', { x: X0 + 24, y: (TOP + BOT) / 2, dy: '.35em', 'font-size': 17, 'font-weight': 500, style: 'fill:var(--ink);paint-order:stroke;stroke:var(--surf);stroke-width:8px;stroke-linejoin:round' }, gTint).textContent = 'Sem forma tocável com esse baixo'; }
    /* pestana (dedo deitado) e cordas que não tocam */
    var temB = false, temX = false;
    if (shapeId !== 'all') sel.forEach(function (x) {
      barresOf(x.notes).forEach(function (r) {
        temB = true;
        var g = el('g', { 'class': 'pst' }, gTint), y1 = YS[r.b], y2 = YS[r.a], cx = cxOf(r.f);
        el('rect', { x: cx - 18, y: y1 - 18, width: 36, height: y2 - y1 + 36, rx: 18 }, g);
        el('title', {}, g).textContent = 'Pestana na casa ' + r.f + ', da ' + r.a + 'ª à ' + r.b + 'ª corda';
      });
      var toca = {}; x.notes.forEach(function (n) { toca[n.s] = 1; });
      var xm = x.lo === 0 ? X0 - 46 : fx(x.lo - 1);
      [1, 2, 3, 4, 5, 6].forEach(function (s) { if (!toca[s]) { temX = true; el('text', { 'class': 'mut', x: xm + (x.lo === 0 ? 10 : 11), y: YS[s], dy: '.35em', 'text-anchor': 'middle' }, gTint).textContent = '×'; } });
    });
    var tons = q.iv.map(function (iv) { var lab = labelOf(q, iv); return { label: lab, name: nameOf(iv, lab) }; });
    if (bass !== null) { tons = tons.filter(function (t) { return t.name !== bassName; }); tons.unshift({ label: bassLab, name: bassName }); }
    var cifra = q.sfx + (bass === null ? '' : '/' + bassName), falado = root.pt + ' ' + q.pt + (bass === null ? '' : ' com baixo em ' + ptName(bassName));
    chordNow = { chord: root.sym + cifra, spoken: falado };
    showChord({
      sym: root.sym, sfx: cifra, h: q.h, animate: animate,
      pt: falado,
      tones: tons
    });
    $('btn-open').hidden = true;
    monteTela({ root: root, q: q, esc: esc, passo: passo, nova: nova, voz: sel.length ? sel[0] : null, forma: shapeId, bass: bass, corda: corda, semR: semR });

    mark('g-root', C.root); rootNames('g-root', function (pc) { return chRoot(pc, C.q); }); mark('g-q', C.q); qTabsSync();
    var modo = bass === null ? C.shape : (C.bs === 'all' || (porCorda && porCorda[C.bs])) ? C.bs : 'auto';
    $('c-auto').setAttribute('aria-checked', String(modo === 'auto')); $('c-todas').setAttribute('aria-checked', String(modo === 'all')); $('c-todas').firstChild.textContent = bass === null ? 'Todas as formas' : 'Todas as cordas';
    $('c-all').setAttribute('aria-checked', String(!!C.all)); $('c-ghost').setAttribute('aria-checked', String(!!C.ghost)); $('c-ghost').hidden = bass !== null || q.id === 'maj';
    $('c-tq').querySelector('span').textContent = root.sym + q.sfx; $('c-tk').querySelector('span').textContent = bass === null ? 'na tônica' : 'em ' + bassName;
    var v0 = sel.length ? sel[0] : null; $('c-shape').hidden = !v0 || !v0.notes.length;
    if (v0 && v0.notes.length) {
      var nms = {}, lbs = {}; v0.notes.forEach(function (n) { var fora = !q.iv.some(function (x) { return x % 12 === n.iv % 12; }), l = fora ? bassLab : labelOf(q, n.iv); lbs[n.iv] = l; nms[n.iv] = fora ? bassName : nameOf(n.iv, l); });
      cartaoAcorde($('c-shape'), v0.notes, q, nms, root.sym + cifra, bass === null ? 'forma ' + v0.shape : 'baixo na ' + v0.notes.reduce(function (m, n) { return Math.max(m, n.s); }, 0) + 'ª corda', semR ? 'sem tônica' : '', null, lbs);
    }
    svg.setAttribute('aria-label', 'Braço da guitarra com ' + root.sym + cifra + ', ' + (shapeId === 'all' ? 'todas as formas' : bass !== null ? corda ? 'baixo na ' + corda + 'ª corda' : 'sem forma tocável' : 'forma de ' + shapeId) + (semR ? ', sem tônica' : ''));
    $('legend').textContent = '';
    var LG = [['r', 'Tônica'], ['3', '3ª'], ['5', '5ª'], ['7', '7ª'], ['x', 'Cor: ' + (vistos.x || []).join(', ')]].filter(function (x) { return vistos[x[0]]; });
    $('c-leg').innerHTML = '<span class="kleg">' + LG.map(function (x) { return '<span><i class="dg-' + x[0] + '"></i>' + x[1] + '</span>'; }).join('') +
      (nova !== null ? '<span><i class="dg-nova"></i>Nota nova</span>' : '') + (semR ? '<span><i class="dg-anel"></i>Bolinha vazia: tônica, quem toca é o baixo</span>' : '') +
      (temB ? '<span><i class="dg-pst"></i>Pestana</span>' : '') + (temX ? '<span><b class="mutk" aria-hidden="true">×</b>Não tocar a corda</span>' : '') +
      (C.all ? '<span><i class="dg-resto"></i>Fora da forma</span>' : '') + (C.ghost && bass === null && q.id !== 'maj' ? '<span><i class="dg-origem"></i>Forma maior de origem</span>' : '') + '</span>';
  }

  /* ---------- "Monte o acorde": a escada de uma nota por passo, abaixo do braço ---------- */
  var mtaEsc = null, mtaCtx = null, mtaSom = 0, mtaVez = 0;
  var MTA_CAP = { fica: 'essencial', sai: 'opcional', nova: 'nova', cabe: 'pode somar', evitar: 'evitar' };
  function mtaPara() { mtaVez++; if (mtaSom) { clearTimeout(mtaSom); mtaSom = 0; pararTudo(); } }
  function monteTela(x) {
    var box = $('mta'), chave = [x.root.pc, x.q.id, x.forma, x.bass, x.corda].join();
    if (mtaCtx && mtaCtx.chave !== chave) mtaPara();
    x.chave = chave; mtaCtx = x;
    $('mta-topo').hidden = !x.esc;
    var sym = x.root.sym, i = x.esc ? x.passo : 0, de = i ? x.esc[i - 1] : null;
    var nomeDe = function (q, iv, lab) { return spell(sym, iv, lab || labelOf(q, iv)); };
    $('mta-passos').innerHTML = (x.esc || []).map(function (id, k) {
      var q = QUALITY_BY_ID[id], mais = 'base';
      if (k) {
        var n = novaNota(x.esc[k - 1], id), lab = labelOf(q, n);
        mais = (id === '7b5' ? 'troca: ' : '+ ') + nomeDe(q, n, lab) + ', <i>a </i>' + nomeGrau(lab);
      }
      return '<button type="button" class="mta-p" data-q="' + id + '" aria-pressed="' + (k === i) + '"><strong>' + sym + q.sfx + '</strong><span>' + mais + '</span></button>';
    }).join('');
    var lab = i ? labelOf(x.q, x.nova) : '';
    $('mta-titulo').textContent = i ? 'A nota nova é ' + ptName(nomeDe(x.q, x.nova, lab)) + ', a ' + nomeGrau(lab) : x.esc ? 'A tríade' : x.q.id === '5' ? 'Nem maior, nem menor' : 'A 3ª deu lugar';
    $('mta-frase').textContent = i ? fraseMonte(de, x.q.id, sym) : x.esc ? FRASE_TRIADE : x.q.id === '5' ? 'Só a tônica e a 5ª. Sem a 3ª, serve por cima de um acorde maior e de um menor.' : 'A 2ª entra no lugar da 3ª, e o acorde fica aberto: nem maior, nem menor.';
    /* a forma escolhida pode deixar a 5ª de fora */
    $('mta-quinta').hidden = !(i && x.voz && x.forma !== 'all' && x.q.iv.indexOf(7) >= 0 && !x.voz.notes.some(function (n) { return n.iv % 12 === 7; }));
    $('mta-dif').hidden = !i || !x.voz;
    if (i) $('mta-ordem').textContent = 'Toca ' + sym + QUALITY_BY_ID[de].sfx + ', depois ' + sym + x.q.sfx;
    var m = monteAcorde(x.root.pc, x.q.id, de), evit = '';
    var cartas = function (l) {
      return l.map(function (c) {
        var nome = nomeDe(x.q, c.iv, c.label === '1' ? 'R' : c.label);
        if (c.casa === 11 && c.estado === 'evitar' && x.q.iv.indexOf(4) >= 0) evit = '11ª (' + nome + '). ' + FRASE_EVITAR;
        return '<li class="' + c.estado + ' dg-' + ({ 1: 'r', 3: '3', 5: '5', 7: '7' }[c.casa] || 'x') + '"><div><b>' + c.label + '</b><span>' + nome + '</span></div><small>' + MTA_CAP[c.estado] + '</small></li>';
      }).join('');
    };
    $('mta-base').innerHTML = cartas(m.base); $('mta-ext').innerHTML = cartas(m.ext);
    $('mta-evitar').textContent = evit; $('mta-evitar').hidden = !evit;
    $('mta-sair').textContent = textoSair(x.q.id);
  }
  /* mudar de passo mantém a forma CAGED (ou a corda do baixo) que está na tela */
  $('mta-passos').addEventListener('click', function (e) {
    var b = e.target.closest('.mta-p'), C = S.c, x = mtaCtx; if (!b || b.dataset.q === C.q) return;
    mtaPara();
    if (x.bass === null) { if (C.shape === 'auto' && x.voz) C.shape = x.voz.shape; }
    else if (C.bs === 'auto' && x.corda && x.corda !== 'all') C.bs = String(x.corda);
    bassKeep(C, b.dataset.q); C.q = b.dataset.q; render(true);
    var novo = $('mta-passos').querySelector('[data-q="' + C.q + '"]'); if (novo) novo.focus({ preventScroll: true });
  });
  $('mta-ouvir').addEventListener('click', function () {
    var x = mtaCtx; if (!x || !x.passo || !x.voz) return;
    mtaPara(); pararTudo();
    var de = x.esc[x.passo - 1], inst = Au.inst || 'guitar', voz = x.voz.notes, antes = null, vez = mtaVez;
    if (x.bass === null) antes = instances(x.root.pc, de).filter(function (y) { return y.shape === x.voz.shape && y.base === x.voz.base; })[0];
    else if ((x.bass - x.root.pc + 12) % 12 === x.nova) antes = instances(x.root.pc, de)[0];
    else antes = slashShapes(x.root.pc, de, x.bass)[x.voz.s];
    if (x.semR && antes) antes = semTonica(antes);
    var um = vozDiferenca(voz, antes && antes.notes, de, x.q.id);
    sampThen(inst, function () {
      if (vez !== mtaVez) return;
      playVoice(um, inst);
      mtaSom = setTimeout(function () {
        if (!ipPlay) { mtaSom = 0; return; }
        playVoice(voz, inst);
        mtaSom = setTimeout(function () { mtaSom = 0; if (chInst(inst).sus) pararTudo(); }, 2400);
      }, 1500);
    });
  });

  $('c-semr').addEventListener('click', function () { mtaPara(); pararTudo(); S.c.semr = !S.c.semr; render(); });

  /* classe de altura do baixo escolhido, ou null quando é a tônica */
  function chordBass() { return bassOf(S.c, S.c.root, QUALITY_BY_ID[S.c.q]); }
  /* formas com a nota bass no grave, uma por corda do baixo (a mais baixa no braço). Nota do acorde em tríade e tétrade:
     as inversões. Nota de fora (D/C) ou acordes maiores: baixo na 6ª, 5ª ou 4ª e as notas essenciais (must) nas cordas de cima,
     em 4 casas e 4 dedos. Se não couber, sai a tônica e depois a 5ª justa (cut diz quantas saíram); as outras nunca saem */
  function slashShapes(rootPc, qid, bass) {
    var q = QUALITY_BY_ID[qid], n = q.iv.length, d = (bass - rootPc + 12) % 12, ix = q.iv.map(function (x) { return x % 12; }).indexOf(d), out = {};
    if (ix >= 0 && n <= 4) (STR_SETS[n] || []).forEach(function (set) {
      var sh = inversionShapes(rootPc, qid, ix, set)[0];
      if (sh) out[set[0]] = { s: set[0], lo: sh.lo, hi: sh.hi, notes: sh.notes };
    });
    if (Object.keys(out).length) return out;
    var ess = q.must.filter(function (x) { return x % 12 !== d; }), tent = [ess];
    [0, 7].forEach(function (x) { var u = tent[tent.length - 1], v = u.filter(function (y) { return y !== x; }); if (v.length < u.length && v.length > 1) tent.push(v); });
    [6, 5, 4].forEach(function (bs) { tent.some(function (up, cut) {
      var best = null;
      for (var f0 = 0; f0 <= 12; f0++) {
        if (pcAt(bs, f0) !== bass) continue;
        for (var top = bs - 1; top >= up.length; top--) (function (top) {
          var acc = [{ s: bs, f: f0, iv: d }];
          (function rec(j, used) {
            if (j === up.length) {
              var fr = acc.map(function (x) { return x.f; }), pr = fr.filter(function (f) { return f > 0; }), span = pr.length ? Math.max.apply(null, pr) - Math.min.apply(null, pr) : 0;
              if (span > 3) return;
              if (barresOf(acc).reduce(function (t, r) { return t - r.n + 1; }, pr.length) > 4) return;
              var lo = Math.min.apply(null, fr), score = Math.max.apply(null, fr) * 2 + span + (bs - 1 - top);
              if (!best || score < best.score) best = { s: bs, lo: lo, hi: Math.max.apply(null, fr), score: score, cut: cut, notes: acc.slice() };
              return;
            }
            var s = top - j, ant = acc[acc.length - 1], min = OPEN_ABS[ant.s] + ant.f;
            up.forEach(function (iv, i) {
              if (used[i]) return;
              for (var f = 0; f <= 15; f++) {
                if (pcAt(s, f) !== (rootPc + iv) % 12 || OPEN_ABS[s] + f <= min || (f && f0 && Math.abs(f - f0) > 3)) continue;
                used[i] = 1; acc.push({ s: s, f: f, iv: iv % 12 }); rec(j + 1, used); acc.pop(); used[i] = 0;
              }
            });
          })(0, {});
        })(top);
      }
      if (best) out[bs] = best;
      return best;
    }); });
    return out;
  }

  /* ---------- modo escalas ---------- */
  var scaleCtx = null;
  function currentScaleChord() { return scaleCtx && scaleCtx.chord && scaleCtx.chord.qid ? { rootPc: scaleCtx.sel.rootPc, qid: scaleCtx.chord.qid } : null; }

  var ANCHOR_SHAPE = { 6: 'E', 5: 'A', 4: 'D' };
  var USE = {
    maj: 'Sobre acordes maiores com sétima maior (7M).',
    dor: 'Sobre acordes m7, muito usado em vamps menores.',
    phr: 'Sobre m7(b9) e sus4(b9); som espanhol.',
    lyd: 'Sobre 7M(#11); sonoridade aberta e sonhadora.',
    mix: 'Sobre dominantes 7, 9 e 13.',
    nat: 'Sobre m7 e m7(b13); o menor "triste" clássico.',
    loc: 'Sobre m7(b5), meio-diminuto.',
    harm: 'Sobre m(7M) e sobre o V7(b9, b13) que resolve em menor.',
    locn6: 'Sobre m7(b5) com sexta natural.',
    ion5: 'Sobre 7M(#5).',
    dor4: 'Sobre m7 com 11ª aumentada (escala dórica #4, a "romena").',
    phrdom: 'Sobre dominantes 7(b9, b13) que resolvem em menor; som flamenco.',
    lyd2: 'Sobre 7M com 9ª aumentada e 11ª aumentada.',
    superloc: 'Sobre acordes diminutos (dim7).',
    mel: 'Sobre m(7M) e m6; também como aproximação em m7.',
    dorb2: 'Sobre sus4(b9) e m7 em contextos mais exóticos.',
    lydaug: 'Sobre 7M(#5).',
    lyddom: 'Sobre dominantes 7(#11) e substitutos tritonais (subV7).',
    mixb6: 'Sobre dominantes 7(b13) que resolvem em acordes menores ou maiores.',
    locn2: 'Sobre m7(b5), meio-diminuto.',
    alt: 'Sobre dominantes alterados: 7(b9, #9, #5, b5).',
    pmin: 'Sobre acordes menores e dominantes; base do blues e do rock. Blue note: b5.',
    pmaj: 'Sobre acordes maiores; country, pop e rock. Blue note: b3.',
    pm6: 'Pentatônica menor com 6ª (1 b3 4 5 6): som de jazz, sobre m7, m6 e m(7M). Em verde: a 6ª, a nota que difere da pentatônica menor. Blue note: b5.',
    pdom: 'Pentatônica maior com b7 (1 2 3 5 b7): sobre dominantes 7 e 9; som de blues-jazz. Em verde: a b7, a nota que difere da pentatônica maior. Blue note: b3.',
    blues: 'A forma da pentatônica menor + a blue note (b5) em outra cor.',
    bluesmaj: 'A forma da pentatônica maior + a blue note (b3) em outra cor.',
    wt: 'Sobre 7(#5) e 7(b5); som flutuante, sem resolução.',
    hw: 'Sobre dominantes 7(b9): semitom-tom.',
    wh: 'Sobre acordes diminutos (dim7): tom-semitom.'
  };
  var PARENT = {
    maj: { pt: 'maior', name: 'Modos da escala maior' },
    harm: { pt: 'menor harmônica', name: 'Modos da menor harmônica' },
    mel: { pt: 'menor melódica', name: 'Modos da menor melódica' }
  };
  var ORD = ['1º', '2º', '3º', '4º', '5º', '6º', '7º'];

  /* lista de modos da família da escala escolhida */
  function renderModes(sc, root) {
    var box = $('modes');
    if (!sc.parent) { box.hidden = true; return; }
    var par = SCALE_BY_ID[sc.parent];
    var parPc = (root.pc - par.semis[sc.mode - 1] + 12) % 12;
    var parRoot = mkRoot(rtPlain(scNm(sc, root.sym, parPc)));
    var parNotes = scaleNotes(par, parRoot.sym);
    var fam = SCALES.filter(function (x) { return x.parent === sc.parent; }).sort(function (a, b) { return a.mode - b.mode; });
    box.hidden = false;
    $('m-title').textContent = PARENT[sc.parent].name + ' de ' + ptName(parRoot.sym);
    var ul = $('m-list'); ul.textContent = '';
    fam.forEach(function (m) {
      var k = m.mode - 1;
      var names = parNotes.map(function (_, i) { return parNotes[(k + i) % 7].name; });
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'mrow';
      b.setAttribute('aria-pressed', String(m.id === sc.id));
      var mn = document.createElement('span'); mn.className = 'mn'; mn.textContent = ORD[k];
      var nm = document.createElement('span'); nm.className = 'mname'; nm.textContent = m.name;
      var sm = document.createElement('small'); sm.textContent = 'em ' + ptName(names[0]);
      nm.appendChild(sm);
      var nts = document.createElement('span'); nts.className = 'mnotes';
      names.forEach(function (n, i) {
        var s = document.createElement('span'); s.className = 'n' + (i === 0 ? ' r' : '');
        var e = document.createElement('em'); e.textContent = m.degs[i]; var t = document.createElement('b'); t.textContent = n;
        s.appendChild(e); s.appendChild(t); nts.appendChild(s);
      });
      var info = document.createElement('span'); info.className = 'minfo';
      var u = document.createElement('span'); u.className = 'mu';
      (function (txt) {
        var re = /(?<![A-Za-zÀ-ú\d])(?:subV7|sus4|m|7M|7)\d?(?:\([^)]*\))?(?![A-Za-zÀ-ú])/g, last = 0, mm;
        while ((mm = re.exec(txt))) {
          if (mm.index > last) u.appendChild(document.createTextNode(txt.slice(last, mm.index)));
          var c = document.createElement('b'); c.className = 'ch'; c.textContent = mm[0]; u.appendChild(c); last = mm.index + mm[0].length;
        }
        if (last < txt.length) u.appendChild(document.createTextNode(txt.slice(last)));
      })(USE[m.id] || '');
      info.appendChild(u);
      b.appendChild(mn); b.appendChild(nm); b.appendChild(nts); b.appendChild(info);
      b.addEventListener('click', function () {
        S.s.id = m.id; S.s.root = (parPc + par.semis[k]) % 12; S.s.deg = 0; S.s.pos = 0; S.s.anchor = null; render(true);
      });
      li.appendChild(b);
      var mctx = hearFor(m, (parPc + par.semis[k]) % 12), pb = document.createElement('button');
      pb.type = 'button'; pb.className = 'b mplay'; pb.dataset.key = mctx.rootPc + ':' + mctx.semis.join();
      pb.setAttribute('aria-pressed', 'false'); pb.setAttribute('aria-label', 'Ouvir ' + m.name + ' sobre o acorde'); pb.title = 'Ouvir a escala sobre o acorde';
      pb.addEventListener('click', function () {
        if (hear.mode === 'both' && hear.ctx && hear.ctx.rootPc + ':' + hear.ctx.semis.join() === pb.dataset.key) { hearStop(); return; }
        if (m.id !== sc.id) { S.s.id = m.id; S.s.root = (parPc + par.semis[k]) % 12; S.s.deg = 0; S.s.pos = 0; S.s.anchor = null; render(true); }
        var nb = document.querySelector('.mplay[data-key="' + pb.dataset.key + '"]');
        hearPlay('both', mctx); if (nb) nb.focus();
      });
      li.appendChild(pb); ul.appendChild(li);
    });
    hearUI();
  }

  /* clique em uma nota do braço (modo escalas) */
  Object.keys(pos).forEach(function (key) {
    pos[key].g.addEventListener('click', function () {
      if (S.tab !== 'scales' || !scaleCtx || !scaleCtx.field) return;
      var p = pos[key], pc = pcAt(p.s, p.f), SS = S.s, d = -1;
      scaleCtx.field.forEach(function (x, i) { if (x.rootPc === pc) d = i; });
      if (d < 0) {
        var bdeg = -1;
        scaleCtx.field.forEach(function (x, i) { if (bdeg < 0 && (SS.stack === 3 ? x.tri : x.tet).notes.some(function (m) { return m.pc === pc; })) bdeg = i; });
        if (bdeg < 0) return;
        SS.deg = bdeg; SS.bass = pc; SS.anchor = null; SS.vi = 0; SS.tp = false; SS.dq = null;
        render(true); return;
      }
      var isTonic = d === SS.deg && scaleCtx.field[SS.deg] && scaleCtx.field[SS.deg].rootPc === pc;
      if (isTonic && scaleCtx.chord && scaleCtx.chord.qid) { SS.vi = ((SS.vi | 0) + 1) % 3; SS.anchor = null; SS.tp = true; SS.bass = null; SS.tpk = key; }
      else { SS.deg = d; SS.anchor = null; SS.vi = 0; SS.tp = false; SS.dq = null; SS.bass = pc; }
      render(true);
      if (isTonic && scaleCtx.chord && scaleCtx.chord.qid && lastVlistLen > 1) showViBadge(pos[key].g, ((SS.vi | 0) % lastVlistLen) + 1, lastVlistLen);
      if (isTonic && scaleCtx.chord && scaleCtx.chord.qid) {
        Object.keys(lastVset).forEach(function (k, i) {
          var hg = pos[k] && pos[k].g; if (!hg) return;
          hg.classList.remove('hop'); void hg.getBoundingClientRect(); hg.style.animationDelay = (i * 35) + 'ms'; hg.classList.add('hop');
          setTimeout(function () { hg.classList.remove('hop'); hg.style.animationDelay = ''; }, 600 + i * 35);
        });
      }
    });
  });

  /* digitação real do acorde dentro da posição: formas E/A/D com a tônica nas cordas 6, 5 ou 4, ou bloco em cordas vizinhas */
  function autoVoicingList(rootPc, qid, posSet, bassPc) {
    var q = QUALITY_BY_ID[qid], n = q.iv.length, cands = [];
    [6, 5, 4].forEach(function (st) {
      for (var f = 0; f <= MAX_FRET; f++) {
        if (pcAt(st, f) !== rootPc) continue;
        var v = voicingAt(ANCHOR_SHAPE[st], f, rootPc, qid);
        if (v) cands.push({ v: v, kind: 1, st: st });
      }
    });
    (STR_SETS[n] || []).forEach(function (set) {
      for (var inv = 0; inv < n; inv++) inversionShapes(rootPc, qid, inv, set).forEach(function (sh) {
        cands.push({ v: { shape: 'bloco', base: sh.lo, notes: sh.notes }, kind: 0, inv: inv });
      });
    });
    /* drop 3 na fundamental (R-7-3-5 pulando uma corda): a forma que vai para a pestana, muito usada em acordes de 4 notas */
    if (n === 4) [[6, 4, 3, 2], [5, 3, 2, 1]].forEach(function (set) {
      inversionShapes(rootPc, qid, 0, set, [0, 3, 1, 2], 22).forEach(function (sh) {
        cands.push({ v: { shape: 'drop 3', base: sh.lo, notes: sh.notes }, kind: 2, st: set[0] });
      });
    });
    var ranked = [];
    cands.forEach(function (c) {
      var out = c.v.notes.filter(function (m) { return !posSet[m.s + '-' + m.f]; }).length;
      var fr = c.v.notes.map(function (m) { return m.f; }).filter(function (x) { return x > 0; });
      c.out = out; c.span = fr.length ? Math.max.apply(null, fr) - Math.min.apply(null, fr) : 0;
      c.n = c.v.notes.length;
      if (c.n < 4 || out > 2) return;
      c.lo = fr.length ? Math.min.apply(null, fr) : 0;
      /* prefere a forma mais fácil de tocar: poucos trastes, quatro notas, poucas notas fora da região */
      var rr = c.kind === 2 ? (c.st === 6 ? -2 : -1) : c.kind === 1 ? (c.st === 6 ? 0 : c.st === 5 ? 1 : 2) : 3;
      var key = [c.span > 4 ? 1 : 0, out > 1 ? 1 : 0, rr, c.span, c.lo, -c.n, c.inv || 0];
      ranked.push({ c: c, key: key });
    });
    ranked.sort(function (a, b) { return cmpKey(a.key, b.key); });
    if (bassPc != null) {
      var onBass = ranked.filter(function (r) {
        var ns = r.c.v.notes, low = ns[0];
        ns.forEach(function (m) { if (m.s > low.s || (m.s === low.s && m.f < low.f)) low = m; });
        return pcAt(low.s, low.f) === bassPc;
      });
      if (onBass.length) ranked = onBass;
    }
    var picks = [], seen = {};
    ranked.forEach(function (r) {
      if (picks.length >= 3) return;
      var sig = r.c.v.notes.map(function (m) { return m.s + '-' + m.f; }).sort().join(',');
      if (seen[sig]) return; seen[sig] = true; picks.push(r.c.v);
    });
    return picks;
  }
  function autoVoicing(rootPc, qid, posSet) { var l = autoVoicingList(rootPc, qid, posSet); return l.length ? l[0] : null; }
  function cmpKey(a, b) { for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; }

  function spellBlue(pc) {
    var n = scaleNotes({ semis: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], degs: null }, scRoot(S.s.root, S.s.id).sym);
    return (n.filter(function (x) { return x.pc === pc; })[0] || {}).name || ROOT_BY_PC[pc].sym;
  }
  /* diagrama de acorde (estilo cifra): devolve { svg, start } */
  function chordSvg(notes, q, names, labs) {
    var fr = notes.map(function (n) { return n.f; }).filter(function (f) { return f > 0; });
    var lo = fr.length ? Math.min.apply(null, fr) : 1, hi = fr.length ? Math.max.apply(null, fr) : 1;
    var start = hi <= 4 ? 1 : lo, rows = Math.max(4, hi - start + 1);
    var W = 196, X0 = 44, DX = 23, Y0 = 36, DY = 28, H = Y0 + rows * DY + 30 + (names ? 15 : 0);
    var NS = 'http://www.w3.org/2000/svg';
    var sv = document.createElementNS(NS, 'svg'); sv.setAttribute('viewBox', '0 0 ' + W + ' ' + H); sv.setAttribute('aria-hidden', 'true');
    function E(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); (p || sv).appendChild(e); return e; }
    function px(s) { return X0 + (6 - s) * DX; }
    var bot = Y0 + rows * DY;
    for (var r = 1; r <= rows; r++) E('line', { 'class': 'fr', x1: X0, x2: X0 + 5 * DX, y1: Y0 + r * DY, y2: Y0 + r * DY });
    for (var i = 0; i < 6; i++) E('line', { 'class': 'st', 'stroke-width': (1.7 - i * 0.2).toFixed(2), x1: X0 + i * DX, x2: X0 + i * DX, y1: Y0, y2: bot });
    if (start === 1) E('rect', { 'class': 'nut', x: X0 - 3, y: Y0 - 4, width: 5 * DX + 6, height: 5, rx: 2.5 });
    else E('line', { 'class': 'fr top', x1: X0, x2: X0 + 5 * DX, y1: Y0, y2: Y0 });
    if (start > 1) { var fl = E('text', { 'class': 'fn', x: X0 - 27, y: Y0 + DY / 2 }); fl.textContent = start; }
    var byS = {}; notes.forEach(function (n) { byS[n.s] = n; });
    var bars = barresOf(notes), finger = {}, nextF = 1, prevB = null;
    function barAt(n) { return bars.filter(function (r) { return n.f === r.f && n.s <= r.a && n.s >= r.b; })[0] || null; }
    notes.filter(function (n) { return n.f > 0; }).sort(function (x, y) { return x.f - y.f || y.s - x.s; }).forEach(function (n) {
      var r = barAt(n); finger[n.s] = r && r === prevB ? nextF - 1 : Math.min(nextF++, 4); prevB = r;
    });
    bars.forEach(function (r) { E('rect', { 'class': 'bar', x: px(r.a) - 9, y: Y0 + (r.f - start + 0.5) * DY - 9, width: px(r.b) - px(r.a) + 18, height: 18, rx: 9 }); });
    for (var s = 6; s >= 1; s--) {
      var x = px(s), n = byS[s];
      if (!n) { var m = E('text', { 'class': 'mx', x: x, y: Y0 - 14 }); m.textContent = '×'; continue; }
      if (n.f === 0) { E('circle', { 'class': 'mk' + (n.iv === 0 ? ' root' : '') + ' dg-' + grauDe(n.iv, labelOf(q, n.iv)), cx: x, cy: Y0 - 14, r: 4.2 }); }
      else {
        var y = Y0 + (n.f - start + 0.5) * DY;
        var br = barAt(n);
        if (!br || n.s === br.a || n.iv === 0) {
          E('circle', { 'class': 'd' + (n.iv === 0 ? ' root' : '') + ' gr' + q.iv.indexOf(n.iv) + ' dg-' + grauDe(n.iv, labelOf(q, n.iv)), cx: x, cy: y, r: 10 });
          if (!br || n.s === br.a) { var tx = E('text', { 'class': 'dt dg-' + grauDe(n.iv, labelOf(q, n.iv)), x: x, y: y + 0.5 }); tx.textContent = finger[n.s]; }
        }
      }
      E('circle', { 'class': 'ib' + (n.iv === 0 ? ' r' : '') + ' dg-' + grauDe(n.iv, labelOf(q, n.iv)), cx: x, cy: bot + 17, r: 8.5 });
      var iv = E('text', { 'class': 'iv' + (n.iv === 0 ? ' r' : '') + ' dg-' + grauDe(n.iv, labelOf(q, n.iv)), x: x, y: bot + 17.5 }); iv.textContent = labs && labs[n.iv] !== undefined ? labs[n.iv] : labelOf(q, n.iv);
      if (names && names[n.iv] != null) { var nn = E('text', { 'class': 'nn' + (n.iv === 0 ? ' r' : ''), x: x, y: bot + 37 }); nn.textContent = names[n.iv]; }
    }
    return { svg: sv, start: start };
  }
  /* cifra do acorde da tônica, com a tônica na 6ª corda quando possível */
  function tonicPop(root, q) {
    var base = (root.pc - 4 + 12) % 12, v = null, str = 6;
    v = voicingAt('E', base, root.pc, q.id);
    if (!v) { v = voicingAt('A', (root.pc - 9 + 12) % 12, root.pc, q.id); str = 5; }
    if (!v) return null;
    var d = chordSvg(v.notes, q);
    var box = document.createElement('div'); box.className = 'tpop'; box.setAttribute('role', 'tooltip');
    var hd = document.createElement('div'); hd.className = 'ph';
    var cn = document.createElement('span'); cn.className = 'cn'; cn.textContent = root.sym + q.sfx; hd.appendChild(cn);
    var cf = document.createElement('span'); cf.className = 'cf'; cf.textContent = d.start > 1 ? 'casa ' + d.start : 'posição aberta'; hd.appendChild(cf);
    box.appendChild(hd); box.appendChild(d.svg);
    var cap = document.createElement('p');
    cap.innerHTML = '<b>' + root.sym + ' com forma de ' + (str === 6 ? 'E' : 'A') + '</b><br>tônica na ' + str + 'ª corda';
    box.appendChild(cap);
    return box;
  }

  /* =====================================================================
     DICIONÁRIO DE ACORDES (aba + widget flutuante)
     ===================================================================== */
  S.d = { root: 0, q: 'maj', vf: 'caged', inst: 'gt', bm: 'r', bp: 0 };
  var DICTS = [];
  function dictStrum(notes) {
    try { ctxOk(); } catch (e) { return; }
    pararTudo();
    var t0 = AC.c.currentTime + 0.03;
    notes.slice().sort(function (a, b) { return b.s - a.s; }).forEach(function (n, i) { pluck(OPENM2[n.s] + n.f, t0 + i * 0.05, 0.9, 2.4, n.s); });
  }
  /* ukulele: afinação G C E A (G agudo). Formas calculadas: toda corda toca, cobre as notas obrigatórias e cabe em 4 casas */
  var UKE = [67, 60, 64, 69];
  function ukeShapes(rootPc, q) {
    var pcs = {}, must = {}, out = {}, f0, f1, f2, f3;
    q.iv.forEach(function (iv) { pcs[(rootPc + iv) % 12] = 1; });
    q.must.forEach(function (iv) { must[(rootPc + iv) % 12] = 1; });
    var need = Object.keys(must).length;
    for (f0 = 0; f0 <= 12; f0++) for (f1 = 0; f1 <= 12; f1++) for (f2 = 0; f2 <= 12; f2++) for (f3 = 0; f3 <= 12; f3++) {
      var fr = [f0, f1, f2, f3], seen = {}, ok = true, k, c = 0;
      for (k = 0; k < 4; k++) { var pc = (UKE[k] + fr[k]) % 12; if (!pcs[pc]) { ok = false; break; } if (must[pc] && !seen[pc]) { seen[pc] = 1; c++; } }
      if (!ok || c < need) continue;
      var pl = fr.filter(function (x) { return x > 0; }), lo = pl.length ? Math.min.apply(null, pl) : 1, hi = pl.length ? Math.max.apply(null, pl) : 1;
      if (hi - lo > 3) continue;
      var hasOpen = fr.indexOf(0) >= 0;
      if (hasOpen && hi > 4) continue;
      var key = hasOpen ? 0 : lo, sc = pl.length * 10 + hi + (fr.indexOf(0) >= 0 ? -3 : 0);
      if (!out[key] || sc < out[key].sc) out[key] = { fr: fr, sc: sc, lo: key };
    }
    var list = Object.keys(out).map(function (x) { return out[x]; }).sort(function (a, b) { return a.lo - b.lo; }), pick = [], last = -9;
    list.forEach(function (x) { if (pick.length < 4 && x.lo - last >= 3) { pick.push(x); last = x.lo; } });
    return pick;
  }
  function ukeSvg(fr, rootPc) {
    var NS = 'http://www.w3.org/2000/svg', pl = fr.filter(function (x) { return x > 0; }), lo = pl.length ? Math.min.apply(null, pl) : 1, hi = pl.length ? Math.max.apply(null, pl) : 1;
    var start = hi <= 4 ? 1 : lo, rows = Math.max(4, hi - start + 1), W = 150, X0 = 33, DX = 28, Y0 = 30, DY = 26, H = Y0 + rows * DY + 14, sv = document.createElementNS(NS, 'svg'), r, i;
    function E(t, a) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); sv.appendChild(e); return e; }
    sv.setAttribute('viewBox', '0 0 ' + W + ' ' + H); sv.setAttribute('aria-hidden', 'true'); sv.setAttribute('class', 'uks');
    for (r = 1; r <= rows; r++) E('line', { 'class': 'fr', x1: X0, x2: X0 + 3 * DX, y1: Y0 + r * DY, y2: Y0 + r * DY });
    for (i = 0; i < 4; i++) E('line', { 'class': 'st', 'stroke-width': (1.5 - i * 0.12).toFixed(2), x1: X0 + i * DX, x2: X0 + i * DX, y1: Y0, y2: Y0 + rows * DY });
    if (start === 1) E('rect', { 'class': 'nut', x: X0 - 3, y: Y0 - 4, width: 3 * DX + 6, height: 5, rx: 2.5 });
    else { E('line', { 'class': 'fr top', x1: X0, x2: X0 + 3 * DX, y1: Y0, y2: Y0 }); E('text', { 'class': 'fn', x: X0 - 22, y: Y0 + DY / 2 }).textContent = start; }
    fr.forEach(function (f, k) {
      var x = X0 + k * DX, isRoot = (UKE[k] + f) % 12 === rootPc;
      if (f === 0) E('circle', { 'class': 'mk' + (isRoot ? ' root' : ''), cx: x, cy: Y0 - 13, r: 4.4 });
      else { E('circle', { 'class': 'd' + (isRoot ? ' root' : ''), cx: x, cy: Y0 + (f - start + 1) * DY - DY / 2, r: 9.5 }); }
    });
    return { svg: sv, start: start };
  }
  function ukeStrum(fr) {
    try { ctxOk(); } catch (e) { return; }
    pararTudo();
    var t0 = AC.c.currentTime + 0.03;
    fr.forEach(function (f, k) { pluck(UKE[k] + f, t0 + k * 0.045, 0.85, 1.6); });
  }
  function ukeArt() {
    var NS = 'http://www.w3.org/2000/svg', sv = document.createElementNS(NS, 'svg');
    sv.setAttribute('viewBox', '0 0 70 150'); sv.setAttribute('class', 'dart uk'); sv.setAttribute('aria-hidden', 'true');
    sv.innerHTML = '<rect class="uk-n" x="28" y="8" width="14" height="76" rx="3"/><rect class="uk-h" x="26" y="0" width="18" height="16" rx="5"/>' +
      '<path class="uk-b" d="M35 74c-9 0-16 5-16 13 0 4 2 6 2 9 0 3-6 5-6 15 0 12 9 19 20 19s20-7 20-19c0-10-6-12-6-15 0-3 2-5 2-9 0-8-7-13-16-13z"/>' +
      '<circle class="uk-s" cx="35" cy="102" r="7.5"/><rect class="uk-br" x="27" y="123" width="16" height="4" rx="2"/>' +
      [29.5, 33.2, 36.8, 40.5].map(function (x, i) { return '<line class="uk-st st' + i + '" x1="' + x + '" y1="14" x2="' + x + '" y2="125"/>'; }).join('');
    return sv;
  }
  function gtArt() {
    var NS = 'http://www.w3.org/2000/svg', sv = document.createElementNS(NS, 'svg'), x = [29, 31.4, 33.8, 36.2, 38.6, 41], i, st = '';
    sv.setAttribute('viewBox', '0 0 70 170'); sv.setAttribute('class', 'dart gt'); sv.setAttribute('aria-hidden', 'true');
    for (i = 0; i < 6; i++) st += '<line class="gt-st st' + (i % 4) + '" stroke-width="' + (1.3 - i * 0.12).toFixed(2) + '" x1="' + x[i] + '" y1="16" x2="' + x[i] + '" y2="148"/>';
    sv.innerHTML = '<rect class="gt-n" x="27" y="8" width="16" height="84" rx="3"/><rect class="gt-h" x="25" y="0" width="20" height="18" rx="5"/>' +
      '<path class="gt-b" d="M35 82c-8 0-14 4-14 11 0 5 3 7 3 11 0 3-9 6-9 17 0 13 10 22 20 22s20-9 20-22c0-11-9-14-9-17 0-4 3-6 3-11 0-7-6-11-14-11z"/>' +
      '<circle class="gt-s" cx="35" cy="112" r="8.5"/><rect class="gt-br" x="26" y="143" width="18" height="4.5" rx="2"/>' + st;
    return sv;
  }
  function pnArt() {
    var NS = 'http://www.w3.org/2000/svg', sv = document.createElementNS(NS, 'svg'), h = '', i;
    sv.setAttribute('viewBox', '0 0 126 84'); sv.setAttribute('class', 'dart pn'); sv.setAttribute('aria-hidden', 'true');
    h += '<rect class="pn-c" x="0" y="0" width="126" height="14" rx="4"/>';
    for (i = 0; i < 7; i++) h += '<rect class="pn-w k' + i + '" x="' + (i * 18) + '" y="14" width="18" height="70" rx="2.5"/>';
    [1, 2, 4, 5, 6].forEach(function (k, j) { h += '<rect class="pn-b b' + j + '" x="' + (k * 18 - 5.5) + '" y="14" width="11" height="42" rx="2"/>'; });
    sv.innerHTML = h;
    return sv;
  }
  /* teclado de piano: notas em MIDI, janela de 2 oitavas (3 se o acorde pedir) */
  function pianoSvg(midis, rootMidi) {
    var NS = 'http://www.w3.org/2000/svg', lo = Math.min.apply(null, midis), hi = Math.max.apply(null, midis);
    var start = Math.floor(lo / 12) * 12, oct = Math.max(2, Math.ceil((hi + 1 - start) / 12)), end = start + oct * 12;
    var WH = { 0: 1, 2: 1, 4: 1, 5: 1, 7: 1, 9: 1, 11: 1 }, KW = 18, KH = 84, BW = 11, BH = 52, sv = document.createElementNS(NS, 'svg'), wx = {}, n = 0, m;
    function E(t, a) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); sv.appendChild(e); return e; }
    for (m = start; m <= end; m++) if (WH[m % 12]) { wx[m] = n * KW; n++; }
    sv.setAttribute('viewBox', '-1 -1 ' + (n * KW + 2) + ' ' + (KH + 2)); sv.setAttribute('aria-hidden', 'true'); sv.setAttribute('class', 'pno');
    function on(x) { return midis.indexOf(x) >= 0; }
    for (m = start; m <= end; m++) if (WH[m % 12]) E('rect', { 'class': 'pk' + (on(m) ? ' on' : ''), x: wx[m], y: 0, width: KW, height: KH, rx: 2.5 });
    for (m = start; m <= end; m++) if (!WH[m % 12] && wx[m - 1] !== undefined && m < end) E('rect', { 'class': 'pb' + (on(m) ? ' on' : ''), x: wx[m - 1] + KW - BW / 2, y: 0, width: BW, height: BH, rx: 2 });
    midis.forEach(function (x) {
      var w = WH[x % 12], cx = w ? wx[x] + KW / 2 : wx[x - 1] + KW, cy = w ? KH - 12 : BH - 11;
      E('circle', { 'class': 'pd' + (w ? '' : ' bk') + (x === rootMidi ? ' root' : ''), cx: cx, cy: cy, r: 4.6 });
    });
    return sv;
  }
  function pianoPlay(midis) {
    try { ctxOk(); } catch (e) { return; }
    pararTudo();
    var t0 = AC.c.currentTime + 0.03, keep = Au.inst;
    Au.inst = 'piano';
    try { midis.forEach(function (x, i) { pluck(x, t0 + i * 0.012, 0.8, 2.6); }); } finally { Au.inst = keep; }
  }
  /* favoritos e recentes do dicionário (localStorage, por navegador) */
  var FavSt = (function () {
    var D = { f: [], r: [] };
    try { var sv = JSON.parse(localStorage.getItem('fretta.dictfav') || 'null'); if (sv && sv.f && sv.r) D = sv; } catch (e) { /* ok */ }
    function save() { try { localStorage.setItem('fretta.dictfav', JSON.stringify(D)); } catch (e) { /* ok */ } }
    /* item: [tônica, tipo] ou [tônica, tipo, baixo]; o formato antigo, sem baixo, continua valendo */
    function bx(b) { return b == null ? -1 : b; }
    function idx(a, r, q, b) { for (var i = 0; i < a.length; i++) if (a[i][0] === r && a[i][1] === q && bx(a[i][2]) === bx(b)) return i; return -1; }
    function item(r, q, b) { return b == null ? [r, q] : [r, q, b]; }
    return {
      has: function (r, q, b) { return idx(D.f, r, q, b) >= 0; },
      toggle: function (r, q, b) { var i = idx(D.f, r, q, b); if (i >= 0) D.f.splice(i, 1); else D.f.push(item(r, q, b)); save(); },
      seen: function (r, q, b) { var i = idx(D.r, r, q, b); if (i >= 0) D.r.splice(i, 1); D.r.unshift(item(r, q, b)); D.r = D.r.slice(0, 12); save(); },
      favs: function () { return D.f; }, recs: function () { return D.r; }
    };
  })();
  /* cartões do dicionário quando há baixo (piano e violão); a janela fixada usa a mesma lista */
  function bassForms(r, qid, inst, bass) {
    var q = QUALITY_BY_ID[qid], root = chRoot(r, qid), bi = bassInfo(root, q, bass);
    var titulo = bi.tone && q.iv.length <= 4 ? ['', '1ª inversão', '2ª inversão', '3ª inversão'][bi.ix] : 'Baixo em ' + bi.name;
    if (inst === 'pn') {
      var low = 48 + bass, rootMidi = 0, ms = [low];
      q.iv.forEach(function (iv) { var pc = (r + iv) % 12; if (pc === bass) return; var m = low + (pc - bass + 12) % 12 + (iv >= 12 ? 12 : 0); if (iv === 0) rootMidi = m; ms.push(m); });
      ms.sort(function (a, b) { return a - b; });
      return [{ svg: pianoSvg(ms, rootMidi), t: titulo, s: 'baixo: ' + bi.name, play: function () { pianoPlay(ms); } }];
    }
    var L = slashShapes(r, qid, bass), labs = {}; if (!bi.tone) labs[bi.d] = bi.lab;
    return Object.keys(L).sort(function (a, b) { return b - a; }).map(function (k) {
      var d = chordSvg(L[k].notes, q, null, labs);
      return { svg: d.svg, t: 'Baixo na ' + k + 'ª corda', s: d.start > 1 ? 'casa ' + d.start : 'posição aberta', play: function () { dictStrum(L[k].notes); } };
    });
  }
  /* papel da nota pelo nome do grau: tônica, 3ª, 5ª, 7ª (e 6ª) ou tensão */
  function grauDe(iv, l) { return iv % 12 === 0 ? 'r' : /3$/.test(l) && !/13$/.test(l) ? '3' : /5$/.test(l) ? '5' : /7|^6$/.test(l) ? '7' : 'x'; }
  function buildDict(host, compact) {
    host.textContent = ''; host.className = 'dict g-cor' + (compact ? ' compact' : '');
    var head = hx('div', 'dhead'), nm = hx('div', 'dnm'), pt = hx('div', 'dpt'), nts = hx('div', 'dnt');
    head.appendChild(nm); var side = hx('div', 'dside'); side.appendChild(pt); side.appendChild(nts); head.appendChild(side);
    var art = ukeArt(), art2 = gtArt(), art3 = pnArt(); /* desenhos do cabeçalho removidos a pedido; o usuário vai enviar os dele */
    function artPlay() {
      var a = head.querySelector('.dart.' + S.d.inst); if (!a) return;
      a.classList.remove('play'); void a.getBoundingClientRect(); a.classList.add('play');
      clearTimeout(a._t); a._t = setTimeout(function () { a.classList.remove('play'); }, 1700);
    }
    host.appendChild(head);
    var instBox = hx('div', 'dinst'); instBox.setAttribute('role', 'group'); instBox.setAttribute('aria-label', 'Instrumento');
    var ibtn = {};
    var ICO = {
      gt: '<circle cx="6.3" cy="9.7" r="3.5"/><circle cx="6.3" cy="9.7" r=".9"/><path d="M8.9 7.1 13.4 2.6M12 2l2 2"/>',
      pn: '<rect x="1.8" y="3" width="12.4" height="10" rx="1.8"/><path d="M5.2 3v5.8M8 3v10M10.8 3v5.8"/>',
      uk: '<path d="M8 1.8v6"/><rect x="6.8" y="0.9" width="2.4" height="2.4" rx=".8"/><path d="M8 7.3c-1.7 0-2.8.9-2.8 2.1 0 .9.5 1.2.5 1.9 0 .8-1.2 1.1-1.2 2.1 0 1 1.5 1.7 3.5 1.7s3.5-.7 3.5-1.7c0-1-1.2-1.3-1.2-2.1 0-.7.5-1 .5-1.9 0-1.2-1.1-2.1-2.8-2.1z"/><circle cx="8" cy="11.3" r=".8"/>'
    };
    [['gt', 'Violão'], ['pn', 'Piano'], ['uk', 'Ukulele']].forEach(function (x) {
      var b = hx('button', 'dc dib'); b.type = 'button'; b.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true">' + ICO[x[0]] + '</svg><span></span>'; b.lastChild.textContent = x[1];
      b.addEventListener('click', function () { S.d.inst = x[0]; dictRefresh(); }); instBox.appendChild(b); ibtn[x[0]] = b;
    });
    host.appendChild(instBox);
    var fbtn = hx('button', 'dfind', 'Achar o acorde pelas notas'); fbtn.type = 'button';
    fbtn.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="7" cy="7" r="4.2"/><path d="M10.2 10.2L14 14"/></svg>');
    fbtn.addEventListener('click', function () { dcFindBox(); }); host.appendChild(fbtn);
    var rootsBox = hx('div', 'dr'); rootsBox.setAttribute('role', 'group'); rootsBox.setAttribute('aria-label', 'Tônica');
    var rb = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (pc) {
      var b = hx('button', 'dc', ROOT_BY_PC[pc].sym); b.type = 'button'; b.addEventListener('click', function () { S.d.root = pc; dictRefresh(); }); rootsBox.appendChild(b); return b;
    });
    host.appendChild(rootsBox);
    var qb = [], qsel = null;
    if (compact) {
      qsel = hx('select', 'dsel'); qsel.setAttribute('aria-label', 'Tipo de acorde');
      var gs = {};
      QUALITIES.forEach(function (q) {
        if (!gs[q.group]) { gs[q.group] = hx('optgroup'); gs[q.group].label = q.group; qsel.appendChild(gs[q.group]); }
        var o = hx('option', '', (q.sfx || 'maior') + ' · ' + q.pt); o.value = q.id; gs[q.group].appendChild(o);
      });
      qsel.addEventListener('change', function () { bassKeep(S.d, qsel.value); S.d.q = qsel.value; dictRefresh(); });
      host.appendChild(qsel);
    } else {
      var qbox = hx('div', 'dqt'), tbar = hx('div', 'qtabs'), tgroups = [], tpan = {}, homeTab = null, lastQ = null;
      tbar.setAttribute('role', 'tablist'); qbox.appendChild(tbar);
      QUALITIES.forEach(function (q) {
        var g = tgroups.filter(function (x) { return x.cap === q.group; })[0];
        if (!g) {
          g = { cap: q.group, ids: [] }; tgroups.push(g);
          var tb = hx('button', 'qtab'); tb.type = 'button'; tb.setAttribute('role', 'tab'); tb.dataset.tab = g.cap; tb.innerHTML = '<span></span><em></em><i class="qsel"></i>';
          tb.firstChild.textContent = g.cap; tbar.appendChild(tb);
          tb.addEventListener('click', function () { S.d.qtab = g.cap; tabsSync(); });
          var pn = hx('div', 'dq qpanel'); pn.setAttribute('role', 'tabpanel'); pn.dataset.tab = g.cap;
          pn.addEventListener('click', function (e) { if (e.target.closest('.dc')) homeTab = g.cap; }, true);
          qbox.appendChild(pn); tpan[g.cap] = pn;
        }
        g.ids.push(q.id);
        var b = hx('button', 'dc', q.sfx || 'maior'); b.type = 'button'; b.title = q.pt; b.addEventListener('click', function () { bassKeep(S.d, q.id); S.d.q = q.id; dictRefresh(); }); tpan[g.cap].appendChild(b); qb.push([q.id, b]);
      });
      tgroups.forEach(function (g) { tbar.querySelector('[data-tab="' + g.cap + '"] em').textContent = g.ids.length; });
      if (!S.d.qtab) S.d.qtab = tgroups[0].cap;
      var tabsSync = function () {
        var id = S.d.q, cur = tgroups.filter(function (x) { return x.cap === S.d.qtab; })[0] || tgroups[0];
        if (id !== lastQ && cur.ids.indexOf(id) < 0) { cur = tgroups.filter(function (x) { return x.ids.indexOf(id) >= 0; })[0] || tgroups[0]; S.d.qtab = cur.cap; }
        if (id !== lastQ) homeTab = S.d.qtab;
        lastQ = id;
        var shown = cur.ids.indexOf(id) >= 0, firstOther = null;
        tgroups.forEach(function (g) { if (!firstOther && g.cap !== S.d.qtab && g.ids.indexOf(id) >= 0) firstOther = g.cap; });
        if (homeTab && homeTab !== S.d.qtab && tgroups.some(function (x) { return x.cap === homeTab && x.ids.indexOf(id) >= 0; })) firstOther = homeTab;
        tgroups.forEach(function (g) {
          var tb = tbar.querySelector('[data-tab="' + g.cap + '"]'), on = g.cap === S.d.qtab, sh = !on && !shown && g.cap === firstOther;
          tb.setAttribute('aria-selected', String(on)); tb.tabIndex = on ? 0 : -1; tb.classList.toggle('has', sh);
          tb.querySelector('.qsel').textContent = sh ? (QUALITY_BY_ID[id].sfx || 'maior') : '';
          tpan[g.cap].hidden = !on;
        });
      };
      host.appendChild(qbox);
    }
    var dbx = hx('div', 'dbx'); dbx.setAttribute('role', 'group'); dbx.setAttribute('aria-label', 'Baixo');
    var dbs = hx('div', 'dbs'), dbn = hx('div', 'dbn'); dbx.appendChild(hx('span', 'dbl', 'Baixo')); dbx.appendChild(dbs); dbx.appendChild(dbn);
    var bbtn = [['r', 'Tônica'], ['1', '3ª'], ['2', '5ª'], ['3', '7ª'], ['o', 'Outra nota']].map(function (x) {
      var b = hx('button', 'dc', x[1]); b.type = 'button'; b.dataset.dbass = x[0];
      b.addEventListener('click', function () { S.d.bm = +x[0] ? String(bassSlots(QUALITY_BY_ID[S.d.q])[x[0] - 1]) : x[0]; dictRefresh(); }); dbs.appendChild(b); return b;
    });
    var nbtn = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (pc) {
      var b = hx('button', 'dc', chRoot(pc, 'maj').sym); b.type = 'button'; b.dataset.pc = pc; b.addEventListener('click', function () { S.d.bp = pc; dictRefresh(); }); dbn.appendChild(b); return b;
    });
    host.appendChild(dbx);
    var vbox = hx('div', 'dvf'); vbox.setAttribute('role', 'group'); vbox.setAttribute('aria-label', 'Tipo de forma');
    var vbtn = {};
    var vtrack = hx('div', 'dvt'); vbox.appendChild(vtrack);
    [['caged', 'Formas CAGED'], ['a', 'Drop 2'], ['b', 'Drop 3']].forEach(function (x) {
      var b = hx('button', 'dc', x[1]); b.type = 'button'; b.addEventListener('click', function () { S.d.vf = x[0]; dictRefresh(); }); vtrack.appendChild(b); vbtn[x[0]] = b;
    });
    vbox.insertBefore(hx('span', 'dbl', 'Forma'), vtrack); var vnote = hx('p', 'dvn'); vbox.appendChild(vnote);
    host.appendChild(vbox);
    var fbox = hx('div', 'dfav'), fstar = hx('button', 'dfs'); fstar.type = 'button'; fstar.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.8l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.600 4.200 13.600l.7-4.300-3.100-3 4.300-.6z"/></svg><span></span>';
    var fchips = hx('div', 'dfc'); head.appendChild(fstar); fbox.appendChild(fchips); host.appendChild(fbox);
    function baixoNaTela() { return S.d.inst === 'uk' ? null : bassOf(S.d, S.d.root, QUALITY_BY_ID[S.d.q]); }
    fstar.addEventListener('click', function () { FavSt.toggle(S.d.root, S.d.q, baixoNaTela()); dictRefresh(); });
    var grid = hx('div', 'dgrid'); host.appendChild(grid);
    grid.addEventListener('click', function (e) { if (e.target.closest('.dcard')) artPlay(); });
    function render() {
      var q = QUALITY_BY_ID[S.d.q], root = chRoot(S.d.root, S.d.q);
      host.style.setProperty('--q', 'oklch(0.55 0.17 ' + q.h + ')');
      var slots = bassSlots(q);
      /* baixo numa tensão (a 9ª do add9) é "Outra nota" */
      if (+S.d.bm && q.iv[+S.d.bm] !== undefined && slots.indexOf(+S.d.bm) < 0) { S.d.bp = (S.d.root + q.iv[+S.d.bm]) % 12; S.d.bm = 'o'; }
      var bass = baixoNaTela(), bi = bass === null ? null : bassInfo(root, q, bass), sym = root.sym + q.sfx + (bi ? '/' + bi.name : '');
      dbx.hidden = S.d.inst === 'uk'; dbn.hidden = S.d.bm !== 'o';
      var marcado = S.d.bm === 'o' ? 'o' : bass === null ? 'r' : String(slots.indexOf(+S.d.bm) + 1);
      bbtn.forEach(function (b) {
        var id = b.dataset.dbass;
        if (+id) { var k = slots[id - 1]; b.hidden = !k; if (k) b.textContent = labelOf(q, q.iv[k]).replace(/^[b#]+|M$|m$/g, '') + 'ª'; }
        b.setAttribute('aria-pressed', String(id === marcado));
      });
      nbtn.forEach(function (b, pc) { b.setAttribute('aria-pressed', String(pc === S.d.bp)); });
      nm.textContent = ''; nm.appendChild(hx('span', 'dn1', root.sym)); nm.appendChild(hx('span', 'dn2', q.sfx));
      if (bi) nm.appendChild(hx('span', 'dn3', '/' + bi.name));
      pt.textContent = ptName(root.sym) + ' ' + q.pt + (bi ? ' com baixo em ' + ptName(bi.name) : '');
      var fk = S.d.root + ':' + S.d.q + ':' + bass; if (host._k !== undefined && host._k !== fk) FavSt.seen(S.d.root, S.d.q, bass); host._k = fk;
      (function () {
        var on = FavSt.has(S.d.root, S.d.q, bass); fstar.classList.toggle('on', on); fstar.setAttribute('aria-pressed', String(on));
        fstar.lastChild.textContent = on ? 'Favorito' : 'Favoritar'; fstar.setAttribute('aria-label', (on ? 'Remover dos favoritos: ' : 'Favoritar: ') + sym);
        fchips.textContent = '';
        function chip(it, cls) {
          var qq = QUALITY_BY_ID[it[1]]; if (!qq) return null; var r0 = chRoot(it[0], it[1]), b = hx('button', 'dc dfx' + cls, r0.sym + qq.sfx + (it[2] == null ? '' : '/' + bassInfo(r0, qq, it[2]).name)); b.type = 'button'; b.title = qq.pt;
          b.addEventListener('click', function () { S.d.root = it[0]; S.d.q = it[1]; bassPut(S.d, it[0], it[1], it[2]); dictRefresh(); }); fchips.appendChild(b); return b;
        }
        var fv = FavSt.favs(), rc = FavSt.recs().filter(function (r) { return !FavSt.has(r[0], r[1], r[2]); }).slice(0, compact ? 4 : 8);
        fv.forEach(function (it) { var l = chip(it, ' fv'); if (l) { var x = hx('span', 'dfr', '×'); x.title = 'Remover dos favoritos'; x.addEventListener('click', function (e) { e.stopPropagation(); FavSt.toggle(it[0], it[1], it[2]); dictRefresh(); }); l.appendChild(x); } }); rc.forEach(function (it) { chip(it, ' rc'); });
        if (!fv.length && !rc.length) fchips.appendChild(hx('span', 'dfe', 'Favorite acordes com a estrela; os últimos vistos aparecem aqui.'));
        fbox.hidden = false;
      })();
      nts.textContent = '';
      q.iv.forEach(function (iv) { var lb = labelOf(q, iv), np = hx('span', 'dnp dg-' + grauDe(iv, lb)); np.appendChild(hx('em', '', lb)); np.appendChild(hx('b', '', spell(root.sym, iv, lb))); nts.appendChild(np); });
      if (bi && !bi.tone) { var bx = hx('span', 'dnp dg-x'); bx.appendChild(hx('em', '', bi.lab)); bx.appendChild(hx('b', '', bi.name)); nts.appendChild(bx); }
      rb.forEach(function (b, pc) { var rs = chRoot(pc, S.d.q).sym; if (b.textContent !== rs) b.textContent = rs; b.setAttribute('aria-pressed', String(pc === S.d.root)); });
      qb.forEach(function (x) { x[1].setAttribute('aria-pressed', String(x[0] === S.d.q)); });
      if (typeof tabsSync === 'function') tabsSync();
      if (qsel) qsel.value = S.d.q;
      grid.textContent = '';
      /* cada cartão pode virar uma janela solta (só em tela grande); n segue a ordem de pinForms */
      var pinN = 0;
      function poe(card) {
        var n = pinN++;
        if (!PIN_IC || !PIN_MQ.matches) { grid.appendChild(card); return; }
        var w = hx('div', 'dcw'), pb = pinBtn('Fixar este acorde na tela'), st = { r: S.d.root, q: S.d.q, i: S.d.inst, v: S.d.inst === 'gt' ? (VFORMS && VFORMS[QUALITY_BY_ID[S.d.q].iv.length] ? S.d.vf : 'caged') : '', n: n };
        if (bass !== null) st.b = bass;
        pb.addEventListener('click', function () { pinChordAdd(st); }); w.appendChild(card); w.appendChild(pb); grid.appendChild(w);
      }
      ['gt', 'pn', 'uk'].forEach(function (k) { ibtn[k].setAttribute('aria-pressed', String(k === S.d.inst)); });
      var pn = S.d.inst === 'pn', uk = S.d.inst === 'uk'; host.dataset.inst = S.d.inst; grid.classList.toggle('pn', pn); grid.classList.toggle('uk', uk); vbox.hidden = pn || uk || bass !== null;
      if (pn) host.style.setProperty('--q', 'oklch(0.55 0.13 215)');
      if (uk) host.style.setProperty('--q', 'oklch(0.6 0.15 50)');
      if (uk) {
        var us = ukeShapes(S.d.root, q);
        if (!us.length) { grid.appendChild(hx('p', 'dnone', 'Sem forma simples deste acorde no ukulele.')); return; }
        us.forEach(function (u) {
          var d = ukeSvg(u.fr, S.d.root), card = hx('button', 'dcard'); card.type = 'button';
          card.setAttribute('aria-label', 'Tocar ' + root.sym + q.sfx + ' no ukulele, ' + (d.start > 1 ? 'casa ' + d.start : 'posição aberta'));
          card.appendChild(d.svg);
          var cap = hx('div', 'dcap'); cap.appendChild(hx('b', '', root.sym + q.sfx));
          cap.appendChild(hx('span', '', d.start > 1 ? 'casa ' + d.start : 'posição aberta')); card.appendChild(cap);
          card.addEventListener('click', function () {
            ukeStrum(u.fr);
          });
          poe(card);
        });
        return;
      }
      if (bass !== null) {
        var bf = bassForms(S.d.root, S.d.q, S.d.inst, bass);
        if (!bf.length) { grid.appendChild(hx('p', 'dnone', 'Sem forma tocável com esse baixo.')); return; }
        bf.forEach(function (f) {
          var card = hx('button', 'dcard'); card.type = 'button'; card.setAttribute('aria-label', 'Tocar ' + sym + ', ' + f.t.toLowerCase());
          card.appendChild(f.svg);
          var cap = hx('div', 'dcap'); cap.appendChild(hx('b', '', f.t)); cap.appendChild(hx('span', '', f.s)); card.appendChild(cap);
          card.addEventListener('click', f.play);
          poe(card);
        });
        return;
      }
      if (pn) {
        var ivs = q.iv.slice().sort(function (a, b) { return a - b; }), base = 48 + S.d.root, invs = ['Fundamental', '1ª inversão', '2ª inversão', '3ª inversão', '4ª inversão'];
        for (var k = 0; k < Math.min(ivs.length, 5); k++) {
          (function (k) {
            var ms = ivs.map(function (iv, j) { return base + iv + (j < k ? 12 : 0); }).sort(function (a, b) { return a - b; });
            var card = hx('button', 'dcard'); card.type = 'button';
            card.setAttribute('aria-label', 'Tocar ' + root.sym + q.sfx + ', ' + invs[k].toLowerCase() + ', no piano');
            card.appendChild(pianoSvg(ms, base + (k === 0 ? 0 : 12)));
            var cap = hx('div', 'dcap'); cap.appendChild(hx('b', '', invs[k]));
            cap.appendChild(hx('span', '', 'baixo: ' + spell(root.sym, ivs[k], labelOf(q, ivs[k])))); card.appendChild(cap);
            card.addEventListener('click', function () { pianoPlay(ms); });
            poe(card);
          })(k);
        }
        return;
      }
      var nn = q.iv.length, VF = VFORMS ? VFORMS[nn] : null, vf = S.d.vf;
      vbtn.a.textContent = nn === 3 ? 'Fechada' : 'Drop 2'; vbtn.b.textContent = nn === 3 ? 'Aberta' : 'Drop 3';
      vbtn.a.disabled = vbtn.b.disabled = !VF;
      if (!VF) vf = 'caged';
      ['caged', 'a', 'b'].forEach(function (k) { vbtn[k].setAttribute('aria-pressed', String(k === vf)); });
      vnote.textContent = !VF ? 'Drop e tríades abertas valem para acordes de 3 e 4 notas.' : vf === 'caged' ? (nn === 3 ? 'Drop 2 e Drop 3 valem para acordes de 4 notas (6, 7, 7M, m7...). Nas tríades, use Fechada e Aberta.' : 'Escolha Drop 2 ou Drop 3 para ver as inversões em cordas vizinhas.') : (nn === 3 ? (vf === 'a' ? 'Três notas juntas, em cordas vizinhas.' : 'Três notas espalhadas, com uma corda pulada.') : vf === 'a' ? 'A segunda nota mais aguda cai uma oitava. Quatro cordas vizinhas.' : 'A terceira nota mais aguda cai uma oitava. Uma corda é pulada.');
      if (vf !== 'caged') {
        var vk = Object.keys(VF), vs = VF[vf === 'a' ? vk[0] : vk[1]], invN = ['fundamental no baixo', '1ª inversão', '2ª inversão', '3ª inversão'], any = false;
        vs.sets.forEach(function (set) {
          var items = [];
          for (var inv = 0; inv < nn; inv++) {
            var shs = inversionShapes(S.d.root, S.d.q, inv, set, vs.seq, vs.span);
            if (shs.length) items.push({ inv: inv, sh: shs[0] });
          }
          if (!items.length) return;
          any = true;
          grid.appendChild(hx('p', 'dgh', 'Cordas ' + set.join(' · ')));
          items.forEach(function (it) {
            var d = chordSvg(it.sh.notes, q), card = hx('button', 'dcard'); card.type = 'button';
            card.setAttribute('aria-label', 'Tocar ' + root.sym + q.sfx + ', cordas ' + set.join(' ') + ', ' + invN[it.inv]);
            card.appendChild(d.svg);
            var cap = hx('div', 'dcap'); cap.appendChild(hx('b', '', invN[it.inv].charAt(0).toUpperCase() + invN[it.inv].slice(1)));
            cap.appendChild(hx('span', '', d.start > 1 ? 'casa ' + d.start : 'posição aberta')); card.appendChild(cap);
            card.addEventListener('click', function () { dictStrum(it.sh.notes); });
            poe(card);
          });
        });
        if (!any) grid.appendChild(hx('p', 'dnone', 'Sem forma deste tipo para este acorde no braço.'));
        return;
      }
      var list = instances(S.d.root, S.d.q);
      if (!list.length) { grid.appendChild(hx('p', 'dnone', 'Sem forma CAGED para este acorde no braço.')); return; }
      list.forEach(function (inst) {
        var d = chordSvg(inst.notes, q);
        var card = hx('button', 'dcard'); card.type = 'button';
        card.setAttribute('aria-label', 'Tocar ' + root.sym + q.sfx + ', forma de ' + inst.shape);
        card.appendChild(d.svg);
        var cap = hx('div', 'dcap'); cap.appendChild(hx('b', '', root.sym + ' com forma de ' + inst.shape));
        cap.appendChild(hx('span', '', d.start > 1 ? 'casa ' + d.start : 'posição aberta')); card.appendChild(cap);
        card.addEventListener('click', function () { dictStrum(inst.notes); });
        poe(card);
      });
    }
    DICTS.push(render); render();
  }
  function dictRefresh() { DICTS.forEach(function (f) { f(); }); }
  buildDict($('dict-main'), false);
  buildDict($('dict-w'), true);
  (function () {
    var fab = $('fab'), pan = $('dpanel');
    var closeT = 0;
    function open(on) {
      clearTimeout(closeT); fab.setAttribute('aria-expanded', String(on)); fab.classList.toggle('on', on);
      if (on) { pan.classList.remove('out'); pan.hidden = false; }
      else if (!pan.hidden) { pan.classList.add('out'); closeT = setTimeout(function () { pan.hidden = true; pan.classList.remove('out'); }, 220); }
      if (on && S.tab === 'chords') { S.d.root = S.c.root; S.d.q = S.c.q; S.d.bm = S.c.bm; S.d.bp = S.c.bp; dictRefresh(); }
    }
    fab.addEventListener('click', function () { open(pan.hidden); });
    $('dclose').addEventListener('click', function () { open(false); fab.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pan.hidden) { open(false); fab.focus(); } });
    document.addEventListener('pointerdown', function (e) { if (!pan.hidden && !pan.contains(e.target) && !fab.contains(e.target) && !(e.target.closest && e.target.closest('.pin-w'))) open(false); });
  })();

  /* faixa com os intervalos da escala, acima do braço */
  function renderIvBar(sc, notes, cp) {
    var host = $('ivbar'); host.textContent = '';
    var dset = {}; (sc.diff || []).forEach(function (d) { dset[d] = true; });
    function step(a, b) { var d = b - a; return d === 1 ? '½' : d === 2 ? 'T' : d === 3 ? '1½' : d === 4 ? '2T' : String(d); }
    notes.forEach(function (n, i) {
      var c = hx('div', 'ivc' + (n.semis === 0 ? ' r' : '') + (dset[n.semis] ? ' df' : '') + (cp && cp[n.pc] ? ' ac' : '') + ((sc.blue || []).indexOf(n.semis) >= 0 ? ' bl' : '') + (MODE_INFO[sc.id] && MODE_INFO[sc.id].c === n.semis ? ' cor' : ''));
      c.appendChild(hx('span', 'iv', n.deg)); c.appendChild(hx('span', 'nt', n.name)); host.appendChild(c);
      var nx = i < notes.length - 1 ? notes[i + 1].semis : 12;
      host.appendChild(hx('span', 'ivs', step(n.semis, nx)));
    });
    var oc = hx('div', 'ivc r oct'); oc.appendChild(hx('span', 'iv', '8ª')); oc.appendChild(hx('span', 'nt', notes[0].name)); host.appendChild(oc);
    host.setAttribute('aria-label', 'Intervalos da escala: ' + notes.map(function (n) { return n.deg; }).join(' '));
    host.hidden = false;
    /* colchete deitado sob passos iguais em sequência (3 ou mais) */
    host.classList.remove('hasbrk');
    var GHB = { 'Maior e menor natural': 262, 'Menor harmônica': 340, 'Menor melódica': 300, 'Simétricas': 190, 'Pentatônicas e blues': 40, 'Japonesas': 8, 'Exóticas': 150 };
    host.style.setProperty('--fh', GHB[sc.group] !== undefined ? GHB[sc.group] : 262);
    var lab = notes.map(function (n, i) { return step(n.semis, i < notes.length - 1 ? notes[i + 1].semis : 12); });
    var cells = host.querySelectorAll('.ivc'), i0 = 0, runs = [];
    while (i0 < lab.length) { var j0 = i0; while (j0 + 1 < lab.length && lab[j0 + 1] === lab[i0]) j0++; if (j0 - i0 + 1 >= 3) runs.push([i0, j0]); i0 = j0 + 1; }
    var brks = [];
    runs.forEach(function (r) {
      var cnt = r[1] - r[0] + 1, nm = lab[r[0]] === 'T' ? 'tons' : lab[r[0]] === '½' ? 'semitons' : lab[r[0]];
      var bk = hx('div', 'brk'); bk.appendChild(hx('span', 'brkl', cnt + ' ' + nm + ' seguidos')); host.appendChild(bk); host.classList.add('hasbrk'); brks.push([bk, r]);
    });
    function placeBrk() {
      brks.forEach(function (x) {
        var a = cells[x[1][0]], z = cells[x[1][1] + 1]; if (!a || !z) return;
        var left = a.offsetLeft + a.offsetWidth / 2, right = z.offsetLeft + z.offsetWidth / 2;
        x[0].style.left = left + 'px'; x[0].style.width = Math.max(0, right - left) + 'px';
      });
    }
    placeBrk(); requestAnimationFrame(placeBrk); setTimeout(placeBrk, 120);
    if (window.ResizeObserver) { if (host._ro) host._ro.disconnect(); host._ro = new ResizeObserver(placeBrk); host._ro.observe(host); }
    host._place = placeBrk;
  }
  var lastVlistLen = 0, lastVset = {};
  var DISS_IDS = ['7', 'maj7', 'm7', '7sus4', '7b5', '7#5', 'add9'];
  var TP_ICON = {
    forms: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="3" cy="8" r="2.2"/><circle cx="8" cy="8" r="2.2"/><circle cx="13" cy="8" r="2.2"/></svg>',
    diss: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1l1.7 4.6L14.5 7l-4.8 1.4L8 13l-1.7-4.6L1.5 7l4.8-1.4z"/></svg>',
    orig: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="4.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
  };
  var TP_TENS = { '7': 'b7', 'maj7': '7M', 'm7': 'b7', '7sus4': 'sus4', '7b5': 'b5', '7#5': '#5', 'add9': '9' };
  function mkTp(host, text, on, fn, icon, badge) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'b tgl tpb';
    if (icon) b.insertAdjacentHTML('beforeend', icon);
    b.appendChild(document.createTextNode(text));
    if (badge) { var t = document.createElement('span'); t.className = 'tbg'; t.textContent = badge; b.appendChild(t); }
    b.setAttribute('aria-pressed', String(on)); b.addEventListener('click', fn); host.appendChild(b);
  }
  /* selo "1/3", "2/3", "3/3" perto da nota clicada na tônica */
  function showViBadge(g, k, n) {
    var r = g.getBoundingClientRect(), b = document.createElement('div');
    b.className = 'vi-badge'; b.textContent = k + '/' + n;
    b.style.left = (r.right + 8) + 'px'; b.style.top = (r.top - 6) + 'px';
    document.body.appendChild(b);
    setTimeout(function () { b.classList.add('out'); }, 900);
    setTimeout(function () { b.remove(); }, 1400);
  }
  /* escala de origem: a que a escala deriva (menor natural para pentatônicas, melódica e harmônica) */
  function baseFor(sc, rootPc) {
    if (sc.id === 'mel' || sc.id === 'harm') return { id: 'nat', root: rootPc };
    if (sc.parent === 'mel' || sc.parent === 'harm') return { id: 'nat', root: (rootPc - SCALE_BY_ID[sc.parent].semis[sc.mode - 1] + 12) % 12 };
    var BO = { pmin: 'nat', pm6: 'nat', pmaj: 'maj', pdom: 'mix', blues: 'pmin', bluesmaj: 'pmaj' };
    return BO[sc.id] ? { id: BO[sc.id], root: rootPc } : null;
  }

  /* resumo de aplicação dos modos (adaptado de guitarrainteligente.blogspot.com) */
  var MODE_APPLY = {
    maj: { off: 0, ch: ['', '7M', '7M(9)', '6', '6(9)', '7M(13)'], avoid: 'a 4ª (11ª), que bate com a 3ª do acorde', char: 'a 7M', pent: [3, 6], tip: 'Arpejos dos graus I, iii, V e vi (7M, m7, 7 e m7) são o caminho mais seguro. Evite parar na 4ª.' },
    dor: { off: 2, ch: ['m', 'm7', 'm7(9)', 'm6', 'm6(9)', 'm7(13)', 'sus4'], avoid: null, char: 'a 6ª (13ª)', pent: [2, 3, 6], tip: 'Sem nota a evitar, é o menor com mais liberdade para improvisar.' },
    phr: { off: 4, ch: ['m', 'm7', 'm(b9)', 'm6(b13)', 'sus4(b9)', 'm7(b13)'], avoid: 'a b6 (b13)', char: 'a b9 (b2)', pent: [2], tip: 'Arpejos do campo harmônico, com atenção às notas de resolução.' },
    lyd: { off: 5, ch: ['', '7M', '7M(9)', '6', '6(9)', '7M(#11)', '7M(13)'], avoid: null, char: 'a #4 (#11)', pent: [2, 3, 6], tip: 'Tocar a pentatônica do 2º grau do campo cria um efeito lídio imediato.' },
    mix: { off: 7, ch: ['', '7', '7(9)', '6', '6(9)', '7(13)', 'sus4'], avoid: null, char: 'a b7', pent: [2, 3, 6], tip: 'Tocar o dórico da mesma tônica sobre o dominante dá um som de blues; a pentatônica menor da tônica faz o mesmo.' },
    nat: { off: 9, ch: ['m', 'm7', 'm7(9)', 'm(b13)', 'sus4', 'm7(b13)'], avoid: 'a b6 (que também é a nota característica: use, mas resolva com cuidado)', char: 'a b6', pent: [2, 3, 6], tip: 'Numa sequência como C – Am – F – G, vale Lá eólio ou Fá lídio: os acordes são do mesmo campo harmônico.' },
    loc: { off: 11, ch: ['°', 'm7(b5)', 'm7(b5,b9)', 'm7(b5,11)'], avoid: 'a b6 (b13)', char: 'a b5', pent: [2], tip: 'Frases do dórico a partir do 2º grau e do mixolídio a partir do 5º grau do campo funcionam bem.' }
  };
  /* c = semitom da nota característica; a = nota a evitar; t = tônica da base gravada em BASES */
  var MODE_INFO = { lyd: { n: 'Lídio', c: 6, t: 5, b: 'lyd' }, maj: { n: 'Jônio', c: 11, a: 5, t: 0, b: 'ion' }, mix: { n: 'Mixolídio', c: 10, t: 7, b: 'mix' }, dor: { n: 'Dórico', c: 9, t: 2, b: 'dor' }, nat: { n: 'Eólio', c: 8, t: 9, b: 'aeo' }, phr: { n: 'Frígio', c: 1, a: 8, t: 4, b: 'phr' }, loc: { n: 'Lócrio', c: 6, a: 8, t: 11, b: 'loc' } };
  var MODE_FAM = [
    { n: 'Maior', ttl: 'Mesma tônica, do mais claro ao mais escuro', ids: ['lyd', 'maj', 'mix', 'dor', 'nat', 'phr', 'loc'] },
    { n: 'Harmônica', ttl: 'Modos da menor harmônica, na mesma tônica', ids: ['harm', 'locn6', 'ion5', 'dor4', 'phrdom', 'lyd2', 'superloc'] },
    { n: 'Melódica', ttl: 'Modos da menor melódica, na mesma tônica', ids: ['mel', 'dorb2', 'lydaug', 'lyddom', 'mixb6', 'locn2', 'alt'] },
    { n: 'Pentatônicas', ttl: 'Pentatônicas e blues, na mesma tônica', ids: ['pmin', 'pmaj', 'blues', 'bluesmaj', 'pm6', 'pdom'] }
  ], modePrev = null;
  (function () {
    /* [nome curto, semitom da nota característica] */
    var X = { harm: ['Harmônica', 11], locn6: ['Lócrio #6', 9], ion5: ['Jônio #5', 8], dor4: ['Dórico #4', 6], phrdom: ['Frígio dom.', 4], lyd2: ['Lídio #2', 3], superloc: ['Superlócrio', 9],
      mel: ['Melódica', 11], dorb2: ['Dórico b2', 1], lydaug: ['Lídio aum.', 8], lyddom: ['Lídio dom.', 6], mixb6: ['Mixo b6', 8], locn2: ['Lócrio #2', 2], alt: ['Alterada', 4],
      pmin: ['Menor', 3], pmaj: ['Maior', 4], blues: ['Blues menor', null], bluesmaj: ['Blues maior', null], pm6: ['Menor 6', 9], pdom: ['Dominante', 10] };
    Object.keys(X).forEach(function (id) { MODE_INFO[id] = { n: X[id][0], c: X[id][1], t: 4, b: id }; });
  })();
  function modePick(id) { S.s.id = id; S.s.deg = 0; S.s.pos = 0; S.s.anchor = null; S.s.auto = true; render(true); }
  function renderModeBar(sc, rootPc) {
    var box = $('mode-bar'), m = MODE_INFO[sc.id];
    box.hidden = !m; if (!m) { if (window.PlanBase && (modePrev || PlanBase.playing() === 'cs')) PlanBase.stop(); modePrev = null; return; }
    var fam = MODE_FAM.filter(function (f) { return f.ids.indexOf(sc.id) >= 0; })[0];
    var root = scRoot(rootPc, sc.id).sym, notes = scaleNotes(sc, root);
    var sh = ((rootPc - m.t + 18) % 12) - 6;
    var named = function (semi) { var n = notes.filter(function (x) { return x.semis === semi; })[0]; return n ? ptName(n.name) : ''; };
    box.textContent = '';
    var mk = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
    box.appendChild(mk('span', 'lbl', 'Estudo'));
    var body = mk('div', 'mbar');
    if (window.PlanBase) { PlanBase.swap(m.b, sh); body.appendChild(PlanBase.btn(m.b, sh)); }
    /* o caminho para ouvir o modo: base, escala por cima, repouso na tônica */
    var tonica = ptName(root), passos = mk('ol', 'mbar-passos');
    passos.setAttribute('aria-label', 'Como ouvir o som ' + m.n);
    [['Ligue a base', ''], ['Solo com esta escala', ''], ['Descanse no ', tonica]].forEach(function (x) { var li = mk('li', '', x[0]); if (x[1]) li.appendChild(mk('b', '', x[1])); passos.appendChild(li); });
    body.appendChild(mk('p', 'mbar-ttl', 'Para ouvir o som ' + m.n)); body.insertBefore(body.lastChild, body.firstChild); body.appendChild(passos);
    var key = mk('div', 'mbar-key');
    if (m.c != null) { var k1 = mk('span'); k1.appendChild(mk('i', 'k-car')); k1.appendChild(document.createTextNode('A cor vem do ' + named(m.c) + ': toque e volte ao ' + tonica)); key.appendChild(k1); }
    if (m.a != null) { var k2 = mk('span'); k2.appendChild(mk('i', 'k-ev')); k2.appendChild(document.createTextNode('Passe sem parar: ' + named(m.a))); key.appendChild(k2); }
    if (modePrev && modePrev.root === rootPc && modePrev.id !== sc.id && fam.ids.indexOf(modePrev.id) >= 0 && fam.n !== 'Pentatônicas') {
      var old = SCALE_BY_ID[modePrev.id], on = scaleNotes(old, root), dif = [];
      sc.semis.forEach(function (x, i) { if (x !== old.semis[i]) dif.push(ptName(on[i].name) + ' vira ' + ptName(notes[i].name)); });
      modePrev.msg = 'Do ' + MODE_INFO[modePrev.id].n + ' para o ' + m.n + ': ' + dif.join(', ') + '.';
    }
    var msg = modePrev && modePrev.root === rootPc && fam.ids.indexOf(modePrev.id) >= 0 && fam.n !== 'Pentatônicas' ? modePrev.msg : '';
    if (msg) key.appendChild(mk('span', 'mbar-dif', msg));
    body.appendChild(key); box.appendChild(body);
    modePrev = { id: sc.id, root: rootPc, msg: msg };
  }
  function renderApply(sc, rootPc) {
    var d = $('acc-apply'), a = MODE_APPLY[sc.id];
    if (!a) { d.hidden = true; return; }
    d.hidden = false;
    var r = scRoot(rootPc, sc.id).sym, nm = function (pc) { return scNm(sc, r, pc); }, par = rootPc - a.off;
    var h = '<h3>Acordes onde encaixa</h3><div class="chips">' + a.ch.map(function (c) { return '<span>' + r + c + '</span>'; }).join('') + '</div>';
    h += '<p><b>Nota característica:</b> ' + a.char + '. <b>Nota a evitar:</b> ' + (a.avoid || 'nenhuma') + '.</p>';
    var DEG = { 2: 2, 3: 4, 6: 9 };
    h += '<h3>Para improvisar</h3><ul><li>' + a.tip + '</li><li>Pentatônicas menores sobre ' + a.pent.map(function (g) { return nm(par + DEG[g]) + 'm7'; }).join(', ') + ' (graus ' + a.pent.join(', ') + ' da escala maior de origem, ' + nm(par) + ').</li></ul>';
    h += '<p class="src">Resumo adaptado de <a href="https://guitarrainteligente.blogspot.com/2013/05/modos-gregos-teoria-acordes-escalas-e.html" target="_blank" rel="noopener">Guitarra Inteligente</a>.</p>';
    $('apply-body').innerHTML = h;
  }

  /* uma forma comum do acorde, para ouvir e desenhar quando nenhuma está acesa no braço */
  function tonicShape(pc, qid) { return voicingAt('E', (pc - 4 + 12) % 12, pc, qid) || voicingAt('A', (pc - 9 + 12) % 12, pc, qid) || voicingAt('D', (pc - 2 + 12) % 12, pc, qid); }
  function renderScales(animate) {
    var sc = SCALE_BY_ID[S.s.id], root = scRoot(S.s.root, S.s.id), SS = S.s;
    if (S.reg) SS.div = false;
    var notes = scaleNotes(sc, root.sym);
    var field = harmonize(sc, root.sym);
    var sel = field ? field[SS.deg] : null;
    var chord = sel ? (SS.stack === 3 ? sel.tri : sel.tet) : null;
    var q = chord && chord.qid ? QUALITY_BY_ID[chord.qid] : null;
    var vkey = SS.id + '|' + SS.root + '|' + SS.deg;
    if (SS.vkey !== vkey) { SS.vkey = vkey; SS.vi = 0; SS.dq = null; SS.tp = false; }
    /* dissonância escolhida no painel da tônica: troca só o tipo do acorde desta casa */
    if (SS.tp && SS.dq && chord && chord.qid && QUALITY_BY_ID[SS.dq]) { chord = Object.assign({}, chord, { qid: SS.dq }); q = QUALITY_BY_ID[SS.dq]; }
    scaleCtx = { sel: sel, chord: chord, field: field };
    hearCtx = hearFor(sc, SS.root);
    $('hear-note').textContent = 'O acorde que soa é o da tônica' + (hearCtx.name ? ' (' + hearCtx.name + ')' : '') + (sc.semis.length === 7 ? ', montado com as notas 1, 3, 5 e 7 da escala.' : '.');

    var byPc = {}, bluePc = {}, rp = SS.root;
    var baseSemis = sc.base || sc.semis;
    (sc.blue || []).forEach(function (b, i) { bluePc[(rp + b) % 12] = sc.blueLabel ? sc.blueLabel[i] : null; });
    notes.forEach(function (n) { if (!(sc.base && bluePc[n.pc] !== undefined)) byPc[n.pc] = n; });
    var diffPc = {};
    (sc.diff || []).forEach(function (d) { diffPc[(rp + d) % 12] = true; });
    var chordPcs = {};
    if (chord) chord.notes.forEach(function (m) { chordPcs[m.pc] = true; });
    var overlay = !!(q && SS.overlay), avoidSeen = false, visto = {};
    /* sem campo harmônico, o acorde da tônica é o que o app já usa para ouvir a escala */
    var tonQ = field ? null : sc.tonicQ || (QUALITIES.filter(function (x) { return hearCtx.name === root.sym + x.sfx; })[0] || {}).id;
    renderIvBar(sc, notes, overlay ? chordPcs : {});
    /* cor pelo papel da nota no acorde escolhido: as mesmas de Acordes e Arpejos */
    var grau = function (pc) { return { 0: 'r', 3: '3', 4: '3', 6: '5', 7: '5', 8: '5', 9: '7', 10: '7', 11: '7' }[(pc - sel.rootPc + 12) % 12] || 'x'; };
    var gBase = baseFor(sc, root.pc);

    /* posições */
    var plist = [], cur = null, posSet = {};
    if (SS.div) {
      plist = posEscala(baseSemis.map(function (x) { return (rp + x) % 12; }), rp);
      if (SS.auto) {
        SS.auto = false;
        var pick = -1;
        plist.forEach(function (pp, k) {
          if (pick < 0 && pp.k === 0 && pp.notes.some(function (n) { return n.s === 6 && pcAt(6, n.f) === rp; })) pick = k;
        });
        if (pick < 0) plist.forEach(function (pp, k) { if (pick < 0 && pp.k === 0) pick = k; });
        SS.pos = pick < 0 ? 0 : pick;
      }
      if (SS.pos >= plist.length) SS.pos = 0;
      cur = plist[SS.pos];
      cur.notes.forEach(function (n) { posSet[n.s + '-' + n.f] = true; });
    }

    /* forma do acorde ao clicar numa nota das cordas 6, 5 ou 4 */
    var voic = null, vset = {};
    if (q && SS.anchor && ANCHOR_SHAPE[SS.anchor.s] && pcAt(SS.anchor.s, SS.anchor.f) === sel.rootPc) {
      voic = voicingAt(ANCHOR_SHAPE[SS.anchor.s], SS.anchor.f, sel.rootPc, chord.qid);
      if (voic) voic.notes.forEach(function (n) { vset[n.s + '-' + n.f] = true; });
    }

    /* sem clique: escolhe sozinho uma digitação real (forma em bloco) que caiba na posição */
    var autoV = false, vlist = [];
    if (q && !voic && overlay && SS.div && cur && !SS.anchor) {
      vlist = autoVoicingList(sel.rootPc, chord.qid, posSet, SS.bass);
      if (vlist.length) { voic = vlist[(SS.vi | 0) % vlist.length]; autoV = true; voic.notes.forEach(function (n) { vset[n.s + '-' + n.f] = true; }); }
    }

    lastVlistLen = vlist.length;
    lastVset = vset;

    /* escala base pontilhada (ex.: a menor natural sob a pentatônica ou a melódica/harmônica) */
    var bgPc = {};
    if (SS.bghost && gBase && SS.div && cur) {
      scaleNotes(SCALE_BY_ID[gBase.id], scRoot(gBase.root, gBase.id).sym).forEach(function (n) { bgPc[n.pc] = n; });
    }

    Object.keys(pos).forEach(function (key) {
      var p = pos[key], pc = pcAt(p.s, p.f), info = byPc[pc];
      if (bluePc[pc] !== undefined && SS.blue) {
        var near = !SS.div || (cur && p.f >= cur.lo - 1 && p.f <= cur.hi + 1 && (posSet[p.s + '-' + (p.f - 1)] || posSet[p.s + '-' + (p.f + 1)]));
        if (near && !posSet[key]) { setPos(key, 'pos blue', bluePc[pc] && S.label === 'iv' ? bluePc[pc] : ptName(spellBlue(pc))); return; }
      }
      if (bgPc[pc] && !posSet[key] && !vset[key] && p.f >= cur.lo - 1 && p.f <= cur.hi + 1) {
        setPos(key, 'pos bg', S.label === 'iv' ? bgPc[pc].deg : bgPc[pc].name); return;
      }
      if (!info) { setPos(key, 'pos', ''); return; }
      var inPos = !SS.div || !!posSet[key], isChord = !!chordPcs[pc], inV = !!vset[key];
      var cls;
      if (inV) cls = 'pos sel';
      else if (!inPos) cls = SS.others ? 'pos faint' : 'pos';
      else if (voic) cls = 'pos tone';
      else cls = overlay && isChord ? 'pos sel' : 'pos tone';
      if (SS.avoid && overlay && inPos && !isChord && !inV && chordPcs[(pc + 11) % 12]) { cls = 'pos tone avoid'; avoidSeen = true; }
      if (cls === 'pos') { setPos(key, 'pos', ''); return; }
      if (cls === 'pos sel') { var gr = grau(pc); cls += ' dg-' + gr; visto[gr] = 1; }
      if (info.semis === 0) cls += ' isroot';
      if (inPos && MODE_INFO[sc.id]) { if (info.semis === MODE_INFO[sc.id].c) { cls += ' carac'; visto.carac = 1; } else if (info.semis === MODE_INFO[sc.id].a && !inV && !isChord) { cls += ' evitar'; visto.evitar = 1; } }
      if (inPos && diffPc[pc]) cls += ' diff';
      if (inV && SS.bass != null && pc === SS.bass) cls += ' bass';
      if (SS.anchor && voic && SS.anchor.s === p.s && SS.anchor.f === p.f) cls += ' anchor';
      setPos(key, cls, S.label === 'iv' ? info.deg : info.name);
    });

    /* nome do desenho (posição) em relação à escala */
    function posName(k) {
      var start = notes[k];
      if (sc.parent) {
        var par = SCALE_BY_ID[sc.parent], mi = (sc.mode - 1 + k) % 7 + 1;
        var m = SCALES.filter(function (x) { return x.parent === sc.parent && x.mode === mi; })[0];
        return { title: m.name, sub: mi === 1 ? 'começa na tônica (' + start.name + '), a escala de origem' : 'começa no ' + (k + 1) + 'º grau (' + start.name + '), o ' + mi + 'º modo da ' + (sc.parent === 'maj' ? 'escala maior' : par.pt) };
      }
      return { title: 'começa no ' + (k + 1) + 'º grau (' + start.name + ')', sub: '' };
    }
    var pegaPos = function (i) { SS.pos = i; SS.anchor = null; }, largo = window.matchMedia('(min-width: 1280px)').matches;
    $('s-regua').hidden = !cur; if (!cur) $('s-regua').textContent = ''; else regua('s-regua', plist, SS.pos, function (x) { var i = plist.indexOf(x) + 1; return x.shape ? 'Forma ' + x.shape : i + 'ª ' + (sc.parent && largo ? posName(x.k).title : 'posição'); }, pegaPos);
    if (cur) reguaSetas(plist, SS.pos, pegaPos); else neckNav(0, 0, null);
    var pl = $('posline');
    if (cur) {
      var pn = posName(cur.k);
      pl.innerHTML = '';
      var strong = document.createElement('span');
      strong.textContent = (cur.shape ? 'Forma ' + cur.shape : (SS.pos + 1) + 'ª posição') + ': ' + pn.title;
      pl.appendChild(strong);
      var sm = document.createElement('small');
      sm.textContent = ', ' + (pn.sub ? pn.sub + ' · ' : '') + 'casas ' + cur.lo + ' a ' + cur.hi + ' de ' + ptName(root.sym) + ' ' + sc.pt + (sc.diff ? ' · em verde: o que difere da ' + sc.diffRef : '');
      pl.appendChild(sm);
      pl.hidden = false;
    } else pl.hidden = true;

    /* faixa da posição escolhida */
    gTint.textContent = '';
    gBars.textContent = '';
    if (cur) {
      var x1 = cur.lo === 0 ? X0 - 40 : fx(cur.lo - 1) + 2, x2 = fx(cur.hi) - 2;
      el('rect', { x: x1, y: TOP - 8, width: x2 - x1, height: BOT - TOP + 16, rx: 10, fill: 'var(--q)', 'fill-opacity': 0.07, stroke: 'var(--q)', 'stroke-opacity': 0.3 }, gTint);
    }
    regionPass();

    /* acorde grande */
    var shapeTxt = voic ? (voic.shape === 'bloco' ? ' (em bloco, cordas vizinhas)' : ' (forma de ' + voic.shape + ')') : '';
    if (q) {
      showChord({
        sym: sel.root, sfx: q.sfx, h: q.h, animate: animate,
        pt: ptName(sel.root) + ' ' + q.pt + shapeTxt,
        tones: chord.notes.map(function (m, k) { return { label: labelOf(q, q.iv[k]), name: m.name }; })
      });
    } else {
      showChord({
        sym: root.sym, sfx: '', h: 262, animate: animate,
        pt: ptName(root.sym) + ' ' + sc.pt,
        tones: notes.map(function (n) { return { label: n.deg, name: n.name }; })
      });
    }
    $('btn-open').hidden = !q;
    /* o desenho do acorde e o som dele: a forma acesa no braço ou, sem posição, uma forma comum */
    (function () {
      var qv = q || (tonQ ? QUALITY_BY_ID[tonQ] : null), rv = q ? sel.rootPc : root.pc, vz = voic, nms = {}; if (!vz && qv) vz = tonicShape(rv, qv.id);
      var vk = vz ? vz.notes.map(function (m) { return m.s + '-' + m.f; }).join() : null;
      if (window.__vkey !== vk) { if (ipPlay) pararTudo(); window.__vkey = vk; }
      chordVoice = vz ? vz.notes : null; $('c-ipick').hidden = !vz; if (!vz) closeIp();
      var shp = $('s-shape'); shp.hidden = !(vz && qv); if (!vz || !qv) { shp.textContent = ''; return; }
      vz.notes.forEach(function (m) { var iv = (pcAt(m.s, m.f) - rv + 12) % 12, nn = byPc[(rv + iv) % 12], ok = qv.iv.filter(function (v) { return v % 12 === iv; })[0]; nms[ok !== undefined ? ok : iv] = nn ? nn.name : scNm(sc, root.sym, (rv + iv) % 12); });
      var nv = vlist.length, vi = nv ? (SS.vi | 0) % nv : 0;
      cartaoAcorde(shp, vz.notes.map(function (m) { var iv = (pcAt(m.s, m.f) - rv + 12) % 12, ok = qv.iv.filter(function (v) { return v % 12 === iv; })[0]; return { s: m.s, f: m.f, iv: ok !== undefined ? ok : iv }; }), qv, nms, (q ? sel.root : root.sym) + qv.sfx, q ? 'grau ' + sel.roman : 'na tônica', '', autoV && nv > 1 ? { i: vi, n: nv, go: function (i) { SS.vi = i; render(true); } } : null);
    })();
    var tn = $('c-ton'); tn.textContent = '';
    if (!q && sc.tonicQ) {
      var tq = QUALITY_BY_ID[sc.tonicQ], tnames = notes.filter(function (n) { return tq.iv.indexOf(n.semis) >= 0; }).map(function (n) { return n.name; });
      var tb = document.createElement('b'); tb.textContent = 'Acorde na tônica: ' + root.sym + tq.sfx;
      var ts = document.createElement('span'); ts.textContent = ' · ' + tnames.join(' ');
      tn.appendChild(tb); tn.appendChild(ts); tn.hidden = false;
      tn.tabIndex = 0;
      var pop = tonicPop(root, tq); if (pop) tn.appendChild(pop);
    } else tn.hidden = true;

    /* controles */
    mark('g-sroot', SS.root); rootNames('g-sroot', function (pc) { return scRoot(pc, SS.id); }); mark('g-scale', SS.id); sTabsSync(); mark('g-stack', SS.stack);
    $('s-tq').querySelector('span').textContent = sc.name; $('g-stack').hidden = !field;
    ['overlay', 'bghost', 'others', 'blue', 'avoid'].forEach(function (id) { $('s-' + id).setAttribute('aria-checked', String(!!SS[id])); });
    $('s-overlay').hidden = !field; $('s-bghost').hidden = !gBase || !SS.div; $('s-others').hidden = !SS.div; $('s-blue').hidden = !sc.blue; $('s-avoid').hidden = !field || !SS.overlay;
    $('s-ver').value = SS.div ? 'pos' : String(S.reg | 0); digitacao(baseSemis.length); $('s-fw').hidden = !SS.div;
    renderModes(sc, root);

    $('f-title').textContent = field ? 'Os acordes que nascem desta escala' : tonQ ? 'O acorde da tônica' : 'Acordes desta escala';
    $('s-csub').textContent = field ? 'É o campo harmônico: cada nota vira a tônica de um acorde. Toque num deles, ou numa nota do braço. Toque na tônica de novo para trocar a forma e somar dissonâncias.' : '';
    var sub = $('f-sub');
    var parts = [];
    if (sc.parent) {
      var par = SCALE_BY_ID[sc.parent];
      var parRoot = mkRoot(rtPlain(scNm(sc, root.sym, root.pc - par.semis[sc.mode - 1])));
      parts.push(sc.mode === 1 ? '<b>Escala de origem</b> dos modos abaixo.' :
        '<b>' + ORD[sc.mode - 1] + ' modo</b> da ' + (sc.parent === 'maj' ? 'escala maior' : 'escala ' + par.pt) + '. Mesmas notas de ' + ptName(parRoot.sym) + ' ' + par.pt + '.');
    }
    if (USE[sc.id]) parts.push(USE[sc.id]);
    var DEG_NM = ['1', '2', 'b3', '4', '5', 'b6', 'b7'];
    var BASE_OF = { pmin: 'nat', pm6: 'nat', pmaj: 'maj', pdom: 'mix', blues: 'pmin', bluesmaj: 'pmaj' };
    var CHR = ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7'];
    var base = null;
    if (sc.parent === 'mel' || sc.parent === 'harm') {
      base = { id: 'nat', root: (root.pc - SCALE_BY_ID[sc.parent].semis[sc.mode - 1] + 12) % 12 };
    } else if (BASE_OF[sc.id]) {
      base = { id: BASE_OF[sc.id], root: root.pc };
    }
    if (base) {
      var bsc = SCALE_BY_ID[base.id];
      var bset = bsc.semis.map(function (x) { return (base.root + x) % 12; });
      var sset = sc.semis.map(function (x) { return (root.pc + x) % 12; });
      var nm = function (pc) { return CHR[(pc - base.root + 12) % 12]; };
      var add = sset.filter(function (x) { return bset.indexOf(x) < 0; }).map(nm);
      var rem = bset.filter(function (x) { return sset.indexOf(x) < 0; }).map(nm);
      var dtxt;
      if (add.length && add.length === rem.length) dtxt = rem.map(function (r, i) { return r + ' → ' + add[i]; }).join(' e ');
      else dtxt = (add.length ? 'acrescenta ' + add.join(', ') : '') + (add.length && rem.length ? ' e ' : '') + (rem.length ? 'retira ' + rem.join(', ') : '');
      parts.unshift('<b>Deriva da ' + bsc.pt + (sc.parent ? ' de ' + ptName(scRoot(base.root, base.id).sym) : '') + ':</b> ' + dtxt + '.');
    }
    var TIP = {
      harm: 'Macete: o 7º elevado vira a sensível e forma o acorde de dominante (V7) da tonalidade menor.',
      mel: 'Macetes: um tom acima da tônica sai o dórico b2; a partir do 4º grau, o lídio dominante; a partir do 7º, a alterada.',
      dorb2: 'Macete: é o 2º modo da melódica menor, que sai um tom acima da tônica.',
      lydaug: 'Macete: é o 3º modo da melódica menor, que sai da 3ª menor da tônica.',
      lyddom: 'Macete: é o 4º modo da melódica menor. Em Dó, sai de Fá e serve a dominantes com #11.',
      alt: 'Macete: é o 7º modo da melódica menor. A alterada de Dó sai da melódica de Réb (meio tom acima).',
      phrdom: 'Macete: é o 5º modo da menor harmônica. Em Dó, sai de Sol (Sol Láb Si Dó Ré Mib Fá).',
      hw: 'Macete: sai da tônica de um dominante 7 (C7 → C Db Eb E F# G A Bb). Dá as tensões b9, #9, #11 e 13.',
      wh: 'Macete: sai de uma tônica de acorde diminuto (C°7 = C Eb Gb A). Use sobre acordes diminutos.',
      wt: 'Macete: só existem duas escalas de tons inteiros. Servem a acordes aumentados, como C+ ou C7#5.',
      pmin: 'Macete: é a menor natural sem a 2ª e a 6ª. Por isso cabe em qualquer tonalidade menor.',
      pmaj: 'Macete: é a maior sem a 4ª e a 7ª.',
      pm6: 'Macete: é a pentatônica menor com a 6ª, o som de menor 6 do jazz.',
      pdom: 'Macete: é o mixolídio sem a 4ª e a 6ª.',
      blues: 'Macete: é a pentatônica menor com a b5, a nota azul.',
      bluesmaj: 'Macete: é a pentatônica maior com a b3, a nota azul.'
    };
    var tipEl = $('f-tip'); tipEl.textContent = TIP[sc.id] || ''; tipEl.hidden = !TIP[sc.id];
    var bt = $('f-base');
    if (base) {
      bt.dataset.k = 'ver'; bt.hidden = false; bt.textContent = 'Ver escala base: ' + SCALE_BY_ID[base.id].pt + (sc.parent ? ' de ' + ptName(scRoot(base.root, base.id).sym) : '');
      bt.onclick = function () { S.s.derFrom = { id: sc.id, root: root.pc }; S.s.id = base.id; S.s.root = base.root; S.s.deg = 0; S.s.pos = 0; S.s.anchor = null; render(true); };
    } else if (S.s.derFrom && sc.id === 'nat') {
      var dfr = S.s.derFrom;
      bt.dataset.k = 'back'; bt.hidden = false; bt.textContent = 'Voltar à ' + SCALE_BY_ID[dfr.id].pt + ' de ' + ptName(scRoot(dfr.root, dfr.id).sym);
      bt.onclick = function () { S.s.derFrom = null; S.s.id = dfr.id; S.s.root = dfr.root; S.s.deg = 0; S.s.pos = 0; S.s.anchor = null; render(true); };
    } else { bt.hidden = true; bt.onclick = null; }
    sub.innerHTML = parts.join(' ').replace(/(Sobre [^<]*?)(?=<|$)/g, function (m) {
      return m.replace(/(m\(7M\)|7M\([^)]*\)|7M|m7\([^)]*\)|m7|m6|7\([^)]*\)|sus4\([^)]*\)|sus4|sus2|aug|dim|\b9\b|\b13\b)/g, '<b>$1</b>');
    });
    sub.hidden = !parts.length;

    var cards = $('f-cards'); cards.textContent = '';
    $('f-note').hidden = !!field; $('s-ac').hidden = !q && !tonQ; $('s-open').hidden = !q; $('c-ton').hidden = true;
    $('s-nts').innerHTML = !q && tonQ ? (function (tq) { return '<b>' + root.sym + tq.sfx + '</b>' + tq.iv.map(function (v) { var n = notes.filter(function (x) { return x.semis === v % 12; })[0]; return '<span class="dg-' + ({ 0: 'r', 3: '3', 4: '3', 6: '5', 7: '5', 8: '5', 9: '7', 10: '7', 11: '7' }[v % 12] || 'x') + '"><em>' + labelOf(tq, v) + '</em>' + (n ? n.name : scNm(sc, root.sym, (root.pc + v) % 12)) + '</span>'; }).join(''); })(QUALITY_BY_ID[tonQ]) : q ? '<b>' + sel.root + q.sfx + '</b>' + chord.notes.map(function (m, k) { return '<span class="dg-' + grau(m.pc) + '"><em>' + labelOf(q, q.iv[k]) + '</em>' + m.name + '</span>'; }).join('') : '';
    renderModeBar(sc, root.pc);
    renderApply(sc, root.pc);
    if (!field) {
      $('f-note').textContent = 'Esta escala tem ' + notes.length + ' notas e não forma um campo harmônico em terças.' + (tonQ ? ' Use sobre o acorde abaixo.' : '');
      cards.hidden = true;
    } else {
      cards.hidden = false;
      field.forEach(function (x, d) {
        var c = SS.stack === 3 ? x.tri : x.tet, cq = c.qid ? QUALITY_BY_ID[c.qid] : null;
        var li = document.createElement('li');
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'b hue';
        b.style.setProperty('--h', cq ? cq.h : 262);
        b.setAttribute('aria-pressed', String(d === SS.deg));
        b.setAttribute('aria-label', x.roman + ', ' + x.root + (cq ? cq.sfx : ''));
        var rn = document.createElement('span'); rn.className = 'rn';
        var dot = document.createElement('i'); rn.appendChild(dot); rn.appendChild(document.createTextNode(x.roman));
        var cn = document.createElement('span'); cn.className = 'cn'; cn.textContent = x.root + (cq ? cq.sfx : '');
        b.appendChild(rn); b.appendChild(cn);
        b.addEventListener('click', function () { SS.deg = d; SS.anchor = null; render(true); });
        li.appendChild(b); cards.appendChild(li);
      });
    }

    /* dica sob o braço */
    var hint = '';
    if (field && q) {
      if (voic && autoV) hint = 'Toque numa nota do braço para ver o acorde dela. Toque na tônica de novo para trocar a forma e somar dissonâncias.' + (SS.bass != null ? ' No baixo: ' + ptName(scNm(sc, root.sym, SS.bass)) + '.' : '');
      else if (voic) hint = ptName(sel.root) + ' ' + q.pt + ' com a forma de ' + voic.shape + ' na casa ' + voic.base + '. Clique de novo na nota para voltar à forma automática.';
      else if (SS.anchor) hint = 'Esse acorde não tem a forma ' + ANCHOR_SHAPE[SS.anchor.s] + ' nessa casa. Tente outra tônica nas cordas 6, 5 ou 4.';
      else hint = 'Toque numa nota do braço para ver o acorde dela.';
    }
    $('hint').textContent = hint;

    /* painel da tônica: formas do acorde (em cima) e dissonâncias (embaixo) */
    var tpnl = $('tpanel');
    if (!tpnl.dataset.x) { tpnl.dataset.x = '1'; $('tpx').addEventListener('click', function () { S.s.tp = false; S.s.dq = null; S.s.bass = null; render(true); }); }
    var SHP = ['F', 'C', 'G', 'D', 'A', 'E', 'B'], FLT = ['B', 'E', 'A', 'D', 'G', 'C', 'F'];
    var nmS = notes.map(function (n) { return n.name; });
    var shA = SHP.filter(function (l) { return nmS.indexOf(l + '#') >= 0; }), flA = FLT.filter(function (l) { return nmS.indexOf(l + 'b') >= 0; });
    var ksEl = $('ks');
    if (shA.length >= flA.length && shA.length) ksEl.innerHTML = '<b>' + shA.length + '♯</b><small>' + shA.map(function (l) { return l + '♯'; }).join(' ') + '</small>';
    else if (flA.length) ksEl.innerHTML = '<b>' + flA.length + '♭</b><small>' + flA.map(function (l) { return l + '♭'; }).join(' ') + '</small>';
    else ksEl.innerHTML = '<b>0</b><small>sem<br>acidentes</small>';
    (function () {
      var b = ksEl.querySelector('b'), n = b ? parseInt(b.textContent, 10) : 0, sm = ksEl.querySelector('small');
      ksEl.title = 'Armadura de clave: ' + (n ? n + (shA.length >= flA.length && shA.length ? ' sustenido' : ' bemol') + (n > 1 ? 's' : '') + ' (' + (sm ? sm.textContent : '') + ') para escrever a escala ' + ptName(root.sym) + ' ' + sc.pt + ' em partitura.' : 'sem sustenidos nem bemóis na escala ' + ptName(root.sym) + ' ' + sc.pt + '.');
      ksEl.setAttribute('aria-label', ksEl.title);
    })();
    if (SS.tp && field && sel && chord && chord.qid) {
      tpnl.hidden = false;
      var fb = $('tp-forms'), db = $('tp-diss');
      fb.textContent = ''; db.textContent = '';
      var nv = lastVlistLen;
      if (nv > 0) for (var kk = 0; kk < nv; kk++) mkTp(fb, (kk + 1) + '/' + nv, (SS.vi | 0) % nv === kk, (function (k) { return function () { SS.vi = k; SS.anchor = null; render(true); }; })(kk), TP_ICON.forms, '');
      else { var no = document.createElement('span'); no.className = 'tpnote'; no.textContent = 'Sem forma para este acorde nesta casa.'; fb.appendChild(no); }
      mkTp(db, 'Original', !SS.dq, function () { SS.dq = null; SS.vi = 0; render(true); }, TP_ICON.orig, '');
      DISS_IDS.forEach(function (id) {
        var dq = QUALITY_BY_ID[id];
        mkTp(db, ptName(sel.root) + dq.sfx, SS.dq === id, function () { SS.dq = SS.dq === id ? null : id; SS.vi = 0; render(true); }, TP_ICON.diss, TP_TENS[id] || '');
      });
    } else tpnl.hidden = true;
    if (!tpnl.hidden) {
      var placeArrow = function () {
        if (tpnl.hidden) return;
        var el = SS.tpk && pos[SS.tpk] && pos[SS.tpk].g, dot = el && el.querySelector('.dot');
        if (!dot) { var cand = svg.querySelector('.pos.sel.isroot .dot'); dot = cand; }
        if (!dot) return;
        var r = dot.getBoundingClientRect(), pr = tpnl.getBoundingClientRect();
        var x = r.left + r.width / 2 - pr.left; x = Math.max(22, Math.min(pr.width - 22, x));
        tpnl.style.setProperty('--ax', x + 'px');
      };
      placeArrow(); requestAnimationFrame(placeArrow); setTimeout(placeArrow, 320); setTimeout(placeArrow, 800);
      if (!window._tpRO && window.ResizeObserver) { window._tpRO = new ResizeObserver(function () { if (window._tpPlace) window._tpPlace(); }); window._tpRO.observe(svg); window._tpRO.observe(tpnl); }
      if (!window._tpMO) { var stg = tpnl.closest('.stage'); if (stg) { window._tpMO = new MutationObserver(function () { if (window._tpPlace) window._tpPlace(); }); window._tpMO.observe(stg, { attributes: true, attributeFilter: ['class'] }); } }
      svg.addEventListener('transitionend', placeArrow, { once: true });
      if (!window._tpResize) { window._tpResize = true; window.addEventListener('resize', function () { if (window._tpPlace) window._tpPlace(); }); }
      window._tpPlace = placeArrow;
    }

    svg.setAttribute('aria-label', 'Braço da guitarra com a escala de ' + ptName(root.sym) + ' ' + sc.pt);
    $('legend').textContent = '';
    var lg = function (c, x) { return '<span><i class="' + c + '"></i>' + x + '</span>'; };
    $('s-leg').innerHTML = '<span class="kleg">' + (visto.r ? lg('dg-r', 'Tônica do acorde') : '') + (visto['3'] ? lg('dg-3', '3ª') : '') + (visto['5'] ? lg('dg-5', '5ª') : '') + (visto['7'] ? lg('dg-7', '7ª') : '') + (visto.x ? lg('dg-x', 'Dissonância') : '') +
      lg('s-t', 'Tônica da escala') + lg('s-n', 'Nota da escala') + (visto.carac ? lg('s-c', 'Nota que dá a cor') : '') + (visto.evitar ? lg('s-e', 'Passe sem parar') : '') + (sc.blue && SS.blue ? lg('s-b', 'Blue note') : '') + (sc.diff ? lg('s-d', 'Difere da ' + sc.diffRef) : '') +
      (SS.bghost && gBase && SS.div && cur ? lg('s-g', 'Só na escala de base') : '') + (avoidSeen ? lg('s-a', 'A evitar: meio tom acima do acorde') : '') + '</span>';
    csSom();
  }


  /* ---------- modo inversões ---------- */
  var STR_SETS = { 3: [[6, 5, 4], [5, 4, 3], [4, 3, 2], [3, 2, 1]], 4: [[6, 5, 4, 3], [5, 4, 3, 2], [4, 3, 2, 1]] };
  var INV_NAME = ['Fundamental', '1ª inversão', '2ª inversão', '3ª inversão'];
  var invShapes = [];

  var IC = {
    dc: '<path d="M3 8.5c2.3-2.2 11.7-2.2 14 0-2.3 2.2-11.7 2.2-14 0z"/><path d="M10 11v5.5M7.5 16.5h5"/>',
    drd: '<path d="M3 8.5c2.3-2.2 11.7-2.2 14 0-2.3 2.2-11.7 2.2-14 0z"/><circle cx="10" cy="8.5" r="1"/><path d="M10 11v5.5M7.5 16.5h5"/>',
    dh: '<path d="M3 7.5h14M3 9.5h14"/><path d="M10 9.5v7M7.5 16.5h5"/>',
    da: '<path d="M3 4.5c2.3 1.5 11.7 1.5 14 0"/><path d="M3 10.5c2.3 1.5 11.7 1.5 14 0"/><path d="M10 11v6"/>',
    dp: '<rect x="4" y="13.5" width="12" height="3" rx="1.5"/><path d="M10 13.5V6.5"/>',
    dt: '<ellipse cx="10" cy="7" rx="5.5" ry="2"/><path d="M4.5 7v6c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2V7"/>',
    du: '<ellipse cx="10" cy="5" rx="6" ry="2"/><path d="M4 5v10c0 1.1 2.7 2 6 2s6-.9 6-2V5"/>',
    ds: '<ellipse cx="10" cy="7" rx="6" ry="2"/><path d="M4 7v6c0 1.1 2.7 2 6 2s6-.9 6-2V7"/><path d="M6.5 11.5l7-1.5"/>',
    dx: '<path d="M4 15.5 14.5 5"/><path d="M8 16 15.5 9"/>',
    dk: '<circle cx="10" cy="10" r="6.5"/><circle cx="10" cy="10" r="2.2"/>',
    str: '<path d="M3 5h14M3 10h14M3 15h14"/><circle cx="7" cy="5" r="1.5"/><circle cx="12" cy="10" r="1.5"/><circle cx="9" cy="15" r="1.5"/>',
    bass: '<path d="M10 3v10M5.500 9 10 13.500 14.500 9"/><path d="M4 17h12"/>',
    tag: '<path d="M3 3h7l7 7-7 7-7-7z"/><circle cx="7" cy="7" r="1.200"/>',
    loop: '<path d="M4 8h10l-3-3M16 12H6l3 3"/>',
    bars: '<path d="M4 4h12M4 9h12M4 14h7"/><circle cx="15" cy="14" r="1.500"/>',
    clock: '<circle cx="10" cy="10" r="7"/><path d="M10 6v4l3 2"/>',
    cycle: '<path d="M15 7a6 6 0 0 0-10-1.500L4 7M5 13a6 6 0 0 0 10 1.500L16 13"/><path d="M4 3v4h4M16 17v-4h-4"/>',
    play: '<path d="M7 4.500v11l9-5.500z"/>',
    check: '<path d="M4 10.500l4 4 8-9"/>',
    spark: '<path d="M10 3v5M10 12v5M3 10h5M12 10h5"/>',
    warn: '<path d="M10 3 18 16H2z"/><path d="M10 8v4M10 14v.1"/>',
    pause: '<path d="M6.500 4.500v11M13.500 4.500v11" stroke-width="2.600" stroke-linecap="round"/>',
    stop: '<rect x="5" y="5" width="10" height="10" rx="1.500"/>',
    prev: '<path d="M5 4.500v11M16 4.500v11l-9-5.500z"/>',
    brain: '<path d="M10 4v12M10 6C8 3 4 4 4 8c0 1.500 1 2 1 3 0 2 2 3 5 3M10 6c2-3 6-2 6 2 0 1.500-1 2-1 3 0 2-2 3-5 3"/>',
    down: '<path d="M10 3v13M5 11l5 5 5-5"/>',
    up: '<path d="M10 17V4M5 9l5-5 5 5"/>',
    flat: '<path d="M3 10h14M13 6l4 4-4 4"/>',
    bulb: '<path d="M7 14h6M8 17h4M10 2.500a5 5 0 0 0-3 9c.600.500 1 1.200 1 2h4c0-.800.400-1.500 1-2a5 5 0 0 0-3-9z"/>',
    info: '<circle cx="10" cy="10" r="7.500"/><path d="M10 9v5M10 6.200v.1"/>',
    note: '<path d="M8 15V4l8-1v11"/><circle cx="6" cy="15" r="2"/><circle cx="14" cy="14" r="2"/>'
  };
  function icn(n) { return '<svg viewBox="0 0 20 20" aria-hidden="true">' + IC[n] + '</svg>'; }
  function tipRow(h, ic, html) { return '<div class="tip" style="--h:oklch(0.58 0.12 ' + h + ')"><span class="ic">' + icn(ic) + '</span><p>' + html + '</p></div>'; }
  function chordChip(c) { var x = c[0], i = x.indexOf('/'); return '<span class="f' + c[1] + '">' + (i < 0 ? x : x.slice(0, i) + '<i>' + x.slice(i) + '</i>') + '</span>'; }
  function renderInvStudy(root) {
    var nm = function (x) { return rtPlain(spell(root.sym, x, DEG_LB[x])); };
    var steps = [
      ['5 min', 'str', 'Um acorde (' + nm(0) + ') em todas as inversões e em todas as famílias de cordas.'],
      ['5 min', 'cycle', 'Troque a tônica pelo ciclo de quartas (' + nm(0) + ' → ' + nm(5) + ' → ' + nm(10) + ' → ' + nm(3) + ' …) mantendo o mesmo grupo de cordas.'],
      ['5 min', 'play', 'Toque uma das progressões abaixo, escolhendo sempre a inversão mais próxima da anterior.']
    ];
    $('istudy-body').innerHTML = '<div class="accg">' +
      '<div class="accc"><h3>' + icn('brain') + 'Para memorizar</h3>' +
      tipRow(190, 'str', 'Aprenda uma <b>família de cordas</b> por vez (6-5-4, depois 5-4-3, 4-3-2, 3-2-1). A forma é a mesma; só muda a casa.') +
      tipRow(250, 'bass', 'Olhe sempre para o <b>baixo</b>: fundamental, 3ª ou 5ª na corda mais grave diz qual é a inversão.') +
      tipRow(300, 'tag', 'Diga o nome das notas (R, 3, 5) enquanto toca e cante a nota do baixo. Fixa mais do que decorar o desenho.') +
      tipRow(25, 'loop', 'Suba o braço pelas três inversões no mesmo grupo de cordas e volte descendo, sem pausa.') +
      tipRow(150, 'bars', 'Nas tétrades, comece pelas inversões de drop 2 e compare com a posição fundamental.') + '</div>' +
      '<div class="accc"><h3>' + icn('clock') + 'Rotina de 15 minutos</h3>' +
      steps.map(function (x) { return '<div class="step"><span class="ic">' + icn(x[1]) + '</span><div><b>' + x[0] + '</b><span>' + x[2] + '</span></div></div>'; }).join('') + '</div></div>';
  }
  /* ---- player das progressões com inversão (play/pausa, parar, voltar) ---- */
  var IPL = { card: null, i: -1, playing: false, timer: null, bound: false, step: 1700 };
  var IP_Q = { '': [0, 4, 7], m: [0, 3, 7], m7: [0, 3, 7, 10], '7': [0, 4, 7, 10], '7M': [0, 4, 7, 11] };
  function ipPc(n) { return n && NAT[n[0]] !== undefined ? rootPcOf(n) : 0; }
  function ipNotes(name) {
    var m = /^([A-G][^m/\d]?)(m7|7M|m|7)?(?:\/([A-G].*))?$/.exec(name) || [null, 'C', '', null];
    var r = ipPc(m[1]), iv = IP_Q[m[2] || ''] || IP_Q[''], b = m[3] ? ipPc(m[3]) : r, out = [];
    out.push(40 + (((b - 4) % 12) + 12) % 12);
    iv.forEach(function (x) { var pc = (r + x) % 12; out.push(55 + (((pc - 55) % 12) + 12) % 12); });
    return out;
  }
  function ipMark(card, i) {
    if (!card) return;
    [].forEach.call(card.querySelectorAll('.on'), function (e) { e.classList.remove('on'); });
    if (i < 0) return;
    var a = card.querySelectorAll('.chips > span:not(.ar)'), b = card.querySelectorAll('.bassl i');
    if (a[i]) a[i].classList.add('on'); if (b[i]) b[i].classList.add('on');
  }
  function ipSound(card, i) {
    try {
      ctxOk(); var t = AC.c.currentTime + 0.02;
      ipNotes(card.querySelectorAll('.chips > span:not(.ar)')[i].textContent.replace(/\s+/g, '')).forEach(function (n, k) { pluck(n, t + k * 0.022, k ? 0.8 : 1, 1.8); });
    } catch (e) { /* sem áudio */ }
  }
  function ipSync() {
    [].forEach.call(document.querySelectorAll('#iprog-body .tp [data-act="play"]'), function (b) {
      var on = IPL.playing && b.closest('.accp') === IPL.card;
      b.innerHTML = icn(on ? 'pause' : 'play'); b.setAttribute('aria-label', on ? 'Pausar' : 'Tocar'); b.title = on ? 'Pausar' : 'Tocar';
    });
  }
  function ipHalt() { clearTimeout(IPL.timer); IPL.timer = null; IPL.playing = false; pararTudo(); }
  function ipTick() {
    var n = IPL.card.querySelectorAll('.chips > span:not(.ar)').length;
    if (IPL.i >= n) { ipHalt(); ipMark(IPL.card, -1); IPL.i = -1; ipSync(); return; }
    ipMark(IPL.card, IPL.i); ipSound(IPL.card, IPL.i);
    IPL.timer = setTimeout(function () { IPL.i++; ipTick(); }, IPL.step);
  }
  function ipAct(card, act) {
    if (act === 'play') {
      if (IPL.card === card && IPL.playing) { ipHalt(); ipSync(); return; }
      if (IPL.card && IPL.card !== card) { ipHalt(); ipMark(IPL.card, -1); IPL.i = -1; }
      IPL.card = card; if (IPL.i < 0) IPL.i = 0; IPL.playing = true; ipSync(); ipTick();
    } else if (act === 'stop') {
      ipHalt(); ipMark(IPL.card, -1); IPL.i = -1; ipSync();
    } else if (act === 'back') {
      var was = IPL.playing && IPL.card === card;
      if (IPL.card && IPL.card !== card) { ipHalt(); ipMark(IPL.card, -1); }
      ipHalt(); IPL.card = card; IPL.i = Math.max(0, IPL.i - 1);
      if (was) { IPL.playing = true; ipSync(); ipTick(); } else { ipMark(card, IPL.i); ipSound(card, IPL.i); ipSync(); }
    }
  }
  function renderInvProg(root) {
    ipHalt(); IPL.card = null; IPL.i = -1;
    var nm = function (x) { return rtPlain(spell(ROOT_BY_PC[root.pc].sym, x, DEG_LB[x])); };
    var bs = function (c) { var i = c[0].indexOf('/'); return i < 0 ? c[0].replace(/(m7|7M|m|7).*$/, '') : c[0].slice(i + 1); };
    var P = [
      ['Baixo descendo', 'down', 'desce', 190, [[nm(0), 'T'], [nm(7) + '/' + nm(11), 'D'], [nm(9) + 'm', 'T'], [nm(9) + 'm/' + nm(7), 'T'], [nm(5), 'S'], [nm(0) + '/' + nm(4), 'T'], [nm(2) + 'm7', 'S'], [nm(7) + '7', 'D']], 'I – V/3 – vi – vi/b7 – IV – I/3 – ii7 – V7. O baixo desce quase em graus conjuntos e o acorde "caminha".'],
      ['Baixo subindo', 'up', 'sobe', 75, [[nm(0), 'T'], [nm(0) + '/' + nm(4), 'T'], [nm(5), 'S'], [nm(5) + '/' + nm(9), 'S'], [nm(7), 'D'], [nm(7) + '/' + nm(11), 'D'], [nm(0), 'T']], 'I – I/3 – IV – IV/6 – V – V/3 – I. A 3ª e a 6ª no baixo ligam os acordes numa linha ascendente.'],
      ['ii–V–I suave', 'flat', 'quase parado', 22, [[nm(2) + 'm7/' + nm(0), 'S'], [nm(7) + '7/' + nm(11), 'D'], [nm(0) + '7M', 'T']], 'ii7/b7 – V7/3 – I7M. O baixo faz 1 – 7 – 1 (tônica, sétima, tônica) e quase não se move.']
    ];
    $('iprog-body').innerHTML = '<div class="flg"><span class="fT">Tônica (repouso)</span><span class="fS">Subdominante (afasta)</span><span class="fD">Dominante (tensão)</span></div>' +
      P.map(function (x) {
        return '<div class="accp" style="--c:oklch(0.58 0.13 ' + x[3] + ')"><div class="ph"><span class="ic">' + icn(x[1]) + '</span><h3>' + x[0] + '</h3><span class="tag">baixo ' + x[2] + '</span></div>' +
          '<div class="chips">' + x[4].map(function (c, i) { return (i ? '<span class="ar">›</span>' : '') + chordChip(c); }).join('') + '<b class="tp"><button type="button" data-act="back" aria-label="Acorde anterior" title="Voltar">' + icn('prev') + '</button><button type="button" data-act="play" aria-label="Tocar" title="Tocar">' + icn('play') + '</button><button type="button" data-act="stop" aria-label="Parar" title="Parar">' + icn('stop') + '</button></b></div>' +
          '<div class="bassl"><span class="lb">' + icn('bass') + 'Linha do baixo</span>' + x[4].map(function (c, i) { return (i ? '<u></u>' : '') + '<i class="f' + c[1] + '">' + bs(c) + '</i>'; }).join('') + '</div>' +
          '<p>' + x[5] + '</p></div>';
      }).join('') + '<p>Dica: use a régua sobre o braço para achar a forma que deixa o baixo exatamente na nota indicada depois da barra.</p>';
    if (!IPL.bound) { IPL.bound = true; $('iprog-body').addEventListener('click', function (e) {
      var b = e.target.closest('.tp button'), i; if (!b) return;
      /* parar a sequência redesenha a lista: acha o mesmo cartão de novo */
      i = [].indexOf.call(this.querySelectorAll('.accp'), b.closest('.accp')); estPara();
      ipAct(this.querySelectorAll('.accp')[i], b.getAttribute('data-act'));
    }); }
  }

  function renderInv(animate) {
    var I = S.i, q = QUALITY_BY_ID[I.q], root = chRoot(I.root, I.q), n = q.iv.length;
    renderInvStudy(root); renderInvProg(root);
    var sets = STR_SETS[n];
    if (I.set >= sets.length) I.set = 0;
    if (I.inv >= n) I.inv = 0;
    var nameCache = {};
    var nameOf = function (iv) { var lab = labelOf(q, iv); return nameCache[iv] || (nameCache[iv] = spell(root.sym, iv, lab)); };
    var seq = n === 3 ? [0, 1, 2] : [0, 2, 3, 1];
    var bassIv = function (inv) { return q.iv[inv % n]; };
    var slash = function (inv) { return inv === 0 ? root.sym : root.sym + '/' + nameOf(bassIv(inv)); };

    var cur = inversionShapes(root.pc, q.id, I.inv, sets[I.set]);
    if (I.focus !== null && I.focus >= cur.length) I.focus = null;
    invShapes = cur;
    var grau = function (iv) { return ['r', '3', '5', '7'][q.iv.indexOf(iv)] || 'x'; };
    /* a régua: todas as inversões, na ordem em que aparecem no braço */
    var formas = []; for (var kk = 0; kk < n; kk++) (kk === I.inv ? cur : inversionShapes(root.pc, q.id, kk, sets[I.set])).forEach(function (x, idx) { formas.push({ k: kk, idx: idx, lo: x.lo, hi: x.hi, notes: x.notes }); });
    var mapaFormas = function (y) { return y.k === I.inv && (I.focus === null || I.focus === y.idx); }, acesas = [], atual = null;
    formas.forEach(function (y, i) { if (mapaFormas(y)) { acesas.push(i); if (atual === null) atual = i; } });
    var vaiInv = function (i) { var y = formas[i], mesmo = I.inv === y.k && I.focus === y.idx; I.inv = y.k; I.focus = mesmo ? null : y.idx; };
    regua('i-rule', formas, acesas, function (y) { return INV_NAME[y.k]; }, vaiInv);
    reguaSetas(formas, atual, function (i) { I.inv = formas[i].k; I.focus = formas[i].idx; });
    var map = {}, curKeys = {};
    if (I.all) for (var k = 0; k < n; k++) {
      if (k === I.inv) continue;
      inversionShapes(root.pc, q.id, k, sets[I.set]).forEach(function (x) {
        x.notes.forEach(function (m) { map[m.s + '-' + m.f] = { iv: m.iv, cls: 'tone' }; });
      });
    }
    cur.forEach(function (x, idx) {
      var on = I.focus === null || I.focus === idx;
      x.notes.forEach(function (m, j) {
        map[m.s + '-' + m.f] = { iv: m.iv, cls: on ? 'sel' + (j === 0 ? ' bass' : '') : 'tone dim', idx: idx };
        curKeys[m.s + '-' + m.f] = idx;
      });
    });
    /* digitação sugerida: indicador na casa mais baixa e um dedo por casa seguinte (1 a 4); corda solta = 0 */
    var fingMap = {};
    if (I.fing) cur.forEach(function (x, idx) {
      if (I.focus !== null && I.focus !== idx) return;
      var fr = x.notes.map(function (m) { return m.f; }).filter(function (f) { return f > 0; });
      var base = fr.length ? Math.min.apply(null, fr) : 0, span = fr.length ? Math.max.apply(null, fr) - base : 0;
      x.notes.forEach(function (m) {
        var off = m.f - base, fg;
        if (m.f === 0) fg = 0;
        else if (span <= 3) fg = off + 1;
        else fg = off === 0 ? 1 : off === span ? 4 : (off <= 2 ? 2 : 3);
        fingMap[m.s + '-' + m.f] = String(fg);
      });
    });
    Object.keys(pos).forEach(function (key) {
      var d = map[key];
      if (!d) { setPos(key, 'pos', ''); return; }
      var lab = labelOf(q, d.iv);
      setPos(key, 'pos ' + d.cls + (d.iv === 0 ? ' isroot' : '') + ' dg-' + grau(d.iv), fingMap[key] !== undefined && curKeys[key] !== undefined ? fingMap[key] : (S.label === 'iv' ? lab : nameOf(d.iv)));
    });
    gTint.textContent = '';
    gBars.textContent = '';
    cur.forEach(function (x, idx) {
      var on = I.focus === null || I.focus === idx;
      var x1 = x.lo === 0 ? X0 - 40 : fx(x.lo - 1) + 2, x2 = fx(x.hi) - 2;
      el('rect', { x: x1, y: TOP - 8, width: x2 - x1, height: BOT - TOP + 16, rx: 10, fill: 'var(--pri)', 'fill-opacity': on ? 0.08 : 0.03 }, gTint);
    });
    invCurKeys = curKeys;

    var order = seq.map(function (i) { return q.iv[(I.inv + i) % n]; });
    showChord({
      sym: root.sym, sfx: q.sfx + (I.inv ? '/' + nameOf(bassIv(I.inv)) : ''), h: q.h, animate: animate,
      pt: root.pt + ' ' + q.pt + ' · ' + INV_NAME[I.inv].toLowerCase() + (I.inv ? ', baixo em ' + ptName(nameOf(bassIv(I.inv))) : ''),
      tones: order.map(function (iv) { return { label: labelOf(q, iv), name: nameOf(iv) }; })
    });
    $('btn-open').hidden = true;
    $('posline').hidden = true;
    $('hint').textContent = '';

    /* lista de inversões e grupos de cordas */
    var gi = $('g-iinv'), foco = gi.contains(document.activeElement) ? document.activeElement.dataset.id : null, CARATER = ['firme, em casa', n === 3 ? 'mais leve, boa de passagem' : 'leve, liga bem dois acordes', 'instável, pede o próximo acorde', 'puxa para baixo: a 7ª quer descer']; gi.textContent = '';
    for (var v = 0; v < n; v++) (function (v) {
      var bt = document.createElement('button'), iv = bassIv(v); bt.type = 'button'; bt.dataset.id = v; bt.className = 'dg-' + grau(iv);
      bt.innerHTML = '<b></b><em></em><span></span>'; bt.children[0].textContent = nameOf(iv); bt.children[1].textContent = root.sym + q.sfx + (v ? '/' + nameOf(iv) : ''); bt.children[2].innerHTML = '<strong></strong>, <small></small>';
      bt.querySelector('strong').textContent = INV_NAME[v]; bt.querySelector('small').textContent = CARATER[v];
      bt.addEventListener('click', function () { I.inv = v; I.focus = null; render(true); }); gi.appendChild(bt);
    })(v);
    if (foco !== null) { var fi = gi.querySelector('[data-id="' + foco + '"]'); if (fi) fi.focus({ preventScroll: true }); }
    var gs = $('g-iset'); gs.textContent = '';
    sets.forEach(function (st, k) {
      var bs = mkBtn({ id: k, text: st.join(' · '), sub: 'Baixo na ' + st[0] + 'ª corda' + (k === 0 ? ', som cheio' : k === sets.length - 1 ? ', som claro' : ''), aria: 'Cordas ' + st.join(', ') + ', baixo na ' + st[0] + 'ª' }, 'csc', function (id) { I.set = +id; I.focus = null; csShow('', 'i'); render(true); $('i-tk').focus({ preventScroll: true }); });
var fio = function (sim) { return [1, 2, 3, 4, 5, 6].filter(function (s) { return (st.indexOf(s) >= 0) === sim; }).map(function (s) { return 'M1.500 ' + (s * 2.6 - .1).toFixed(1) + 'h15'; }).join(''); };
      bs.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 18 18" aria-hidden="true"><path class="fora" d="' + fio(false) + '"/><path d="' + fio(true) + '"/></svg>'); gs.appendChild(bs);
    });
    var forma = cur.length ? (I.focus !== null ? cur[I.focus] : cur[0]) : null, nomeInv = root.sym + q.sfx + (I.inv ? '/' + nameOf(bassIv(I.inv)) : '');
    chordVoice = forma ? forma.notes : null; $('i-shape').hidden = !forma;
    if (forma) {
      var vk = forma.notes.map(function (m) { return m.s + '-' + m.f; }).join(); if (window.__vkey !== vk) { if (ipPlay) pararTudo(); window.__vkey = vk; }
      var nms = {}; forma.notes.forEach(function (m) { nms[m.iv] = nameOf(m.iv); });
      cartaoAcorde($('i-shape'), forma.notes, q, nms, nomeInv, INV_NAME[I.inv].toLowerCase(), 'baixo em ' + ptName(nameOf(bassIv(I.inv))));
    }
    $('i-tq').querySelector('span').textContent = root.sym + q.sfx; $('i-tk').querySelector('span').textContent = sets[I.set].slice(0, -1).join(', ') + ' e ' + sets[I.set][n - 1];
    $('i-all').setAttribute('aria-checked', String(!!I.all)); $('i-dedos').setAttribute('aria-checked', String(!!I.fing));
    mark('g-iroot', I.root); rootNames('g-iroot', function (pc) { return chRoot(pc, I.q); }); mark('g-iq', I.q); iTabsSync(); mark('g-iinv', I.inv); mark('g-iset', I.set);
    svg.setAttribute('aria-label', 'Braço da guitarra com ' + slash(I.inv) + q.sfx + ' nas cordas ' + sets[I.set].join(', '));
    $('legend').textContent = '';
    $('i-leg').innerHTML = '<span class="kleg">' + q.iv.map(function (iv, i) { return '<span><i class="dg-' + grau(iv) + '"></i>' + ['Tônica', '3ª', '5ª', '7ª'][i] + '</span>'; }).join('') + '<span><i class="dg-anel"></i>Baixo</span>' + (I.all ? '<span><i class="dg-resto"></i>Outras inversões</span>' : '') + '</span>';
    csSom();
  }
  var invCurKeys = {};
  Object.keys(pos).forEach(function (key) {
    pos[key].g.addEventListener('click', function () {
      if (S.tab !== 'inv') return;
      var idx = invCurKeys[key];
      if (idx === undefined) return;
      S.i.focus = S.i.focus === idx ? null : idx;
      render(false);
    });
  });

  /* ---------- arpejos e sobreposições ---------- */
  var ARP_Q = ['maj', 'min', 'maj7', '7', 'm7', 'm7b5', 'dim7', 'mMaj7'];
  buildSeg('g-aroot', rootItems, function (id) { S.a.root = +id; S.a.ov = -1; S.a.pos = 0; render(true); });
  buildSeg('g-aq', ARP_Q.map(function (id) { var x = QUALITY_BY_ID[id]; return { id: id, text: x.label, h: x.h }; }), function (id) { S.a.q = id; S.a.ov = -1; S.a.pos = 0; csShow('', 'a'); render(true); $('a-tq').focus({ preventScroll: true }); });
  $('a-todo').addEventListener('click', function () { S.a.div = !S.a.div; S.a.pos = 0; S.reg = 0; render(true); });
  $('a-dedos').addEventListener('click', function () { S.a.fing = !S.a.fing; render(); });
  $('a-base').addEventListener('click', function () { S.a.base = !S.a.base; render(); });
  $('a-mod').addEventListener('change', function () { S.a.mod = this.value; S.a.pos = 0; S.a.div = true; S.reg = 0; render(true); });
  REG_ITEMS.forEach(function (r) { var o = document.createElement('option'); o.value = r.id; o.textContent = r.aria || 'Todas'; $('a-reg').appendChild(o); });
  $('a-reg').addEventListener('change', function () { pickReg(this.value); });

  function relLabel(q, semis) { return funcLabel(q, ((semis % 12) + 12) % 12); }

  /* os 5 desenhos do método CAGED: cada um usa as 6 cordas numa janela de 4 ou 5 casas, ancorada na tônica */
  var ASHAPE = [{ n: 'C', s: 5, d: -3 }, { n: 'A', s: 5, d: -1 }, { n: 'G', s: 6, d: -3 }, { n: 'E', s: 6, d: -1 }, { n: 'D', s: 4, d: 0 }];
  function cagedArp(rootPc, basePcs, pcs) {
    var OPEN = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 };
    function notesIn(lo, hi, set) {
      var out = [];
      for (var s = 6; s >= 1; s--) for (var f = lo; f <= hi; f++) if (set.indexOf(pcAt(s, f)) >= 0) out.push({ s: s, f: f, m: OPEN[s] + f });
      return out;
    }
    return ASHAPE.map(function (sh) {
      var r = 0; while (pcAt(sh.s, r) !== rootPc) r++;
      if (r + sh.d < 0) r += 12;
      if (r + sh.d + 3 > MAX_FRET && r - 12 >= 0) r -= 12;
      var best = null;
      [0, -1, 1].forEach(function (shift) {
        [3, 4].forEach(function (w) {
          var lo = r + sh.d + shift, hi = lo + w;
          if (lo < 0 || hi > MAX_FRET || r < lo || r > hi) return;
          var ns = notesIn(lo, hi, basePcs), got = {}, str = {};
          ns.forEach(function (x) { got[pcAt(x.s, x.f)] = 1; str[x.s] = 1; });
          var score = (basePcs.length - Object.keys(got).length) * 1000 + (6 - Object.keys(str).length) * 100 + (w - 3) * 10 + Math.abs(shift);
          if (!best || score < best.score) best = { score: score, lo: lo, hi: hi };
        });
      });
      if (!best) return null;
      var ns = notesIn(best.lo, best.hi, pcs), perStr = {};
      ns.forEach(function (x) { perStr[x.s] = (perStr[x.s] || 0) + 1; });
      /* mesma altura em duas cordas: fica só uma (a da corda mais aguda, sem esvaziar a outra) */
      ns.slice().forEach(function (x) {
        var tw = ns.filter(function (y) { return y !== x && y.m === x.m && y.s < x.s; })[0];
        if (!tw || ns.indexOf(x) < 0) return;
        var drop = perStr[x.s] > 1 ? x : tw;
        perStr[drop.s]--; ns.splice(ns.indexOf(drop), 1);
      });
      /* um dedo por casa; em 5 casas, o indicador ou o mínimo abre */
      var fr = ns.map(function (x) { return x.f; }), lo = Math.min.apply(null, fr), hi = Math.max.apply(null, fr), fing = {}, keys = {};
      var nLo = fr.filter(function (f) { return f === lo; }).length, nHi = fr.filter(function (f) { return f === hi; }).length;
      ns.forEach(function (x) {
        var fg;
        if (x.f === 0) fg = 0;
        else if (lo === 0) fg = Math.min(4, x.f);
        else if (hi - lo <= 3) fg = x.f - lo + 1;
        else fg = nLo <= nHi ? Math.max(1, x.f - lo) : Math.min(4, x.f - lo + 1);
        keys[x.s + '-' + x.f] = true; fing[x.s + '-' + x.f] = String(fg);
      });
      return { shape: sh.n, lo: lo, hi: hi, keys: keys, fing: fing };
    }).filter(Boolean).sort(function (a, b) { return a.lo - b.lo || a.hi - b.hi; });
  }

  /* posições como nos livros: começam na tônica do arpejo (corda 6, 5 ou 4) e sobem; nada fica abaixo da tônica */
  function arpWins(rootPc, qid, o, mod) {
    var wins, basePcs = QUALITY_BY_ID[qid].iv.map(function (iv) { return (rootPc + iv) % 12; }), ovPcs = o ? QUALITY_BY_ID[o.q].iv.map(function (iv) { return (rootPc + o.off + iv) % 12; }) : [];
    function findWins(need) {
      var out = [];
      [6, 5, 4].forEach(function (ws) {
        for (var wf = 0; wf <= MAX_FRET; wf++) {
          if (pcAt(ws, wf) !== rootPc) continue;
          var rp0 = OPENM2[ws] + wf;
          [3, 4].some(function (ext) {
            var lo = Math.max(0, wf - 1), hi = Math.min(wf + ext, MAX_FRET), got = {};
            for (var s2 = ws; s2 >= 1; s2--) for (var f2 = lo; f2 <= hi; f2++) if (OPENM2[s2] + f2 >= rp0) got[pcAt(s2, f2)] = true;
            if (need.every(function (pc) { return got[pc]; })) { out.push({ lo: lo, hi: hi, s0: ws, f0: wf, rp: rp0 }); return true; }
            return false;
          });
        }
      });
      return out;
    }
    if (mod === 'caged') return cagedArp(rootPc, basePcs, o ? ovPcs : basePcs);
    wins = findWins(basePcs.concat(ovPcs));
    if (!wins.length) wins = findWins(basePcs);
    return wins.sort(function (a, b) { return a.rp - b.rp; });
  }

  /* desenho do acorde base, perto da posição do arpejo; é ele que soa em "Só o acorde" */
  function vozCompacta(rootPc, q, it) {
    if (q.iv.length !== 4) return null;
    var r = { s: 0, f: 0 }; it.notes.forEach(function (n) { if (n.iv === 0 && n.s > r.s) { r.s = n.s; r.f = n.f; } });
    var set = { 6: [6, 4, 3, 2], 5: [5, 4, 3, 2], 4: [4, 3, 2, 1] }[r.s]; if (!set) return null;
    var l = inversionShapes(rootPc, q.id, 0, set, r.s === 6 ? [0, 3, 1, 2] : [0, 2, 3, 1], 22).filter(function (sh) { return sh.notes[0].f === r.f; });
    return l.length ? l[0].notes : null;
  }
  function arpDesenho(root, q, win, nome) {
    var A = S.a, host = $('a-shape'), l = [], vistos = {}, insts = instances(A.root, A.q);
    var comp = insts.map(function (it) { return vozCompacta(A.root, q, it); }), tem = comp.some(Boolean);
    insts.forEach(function (it, i) {
      var nt = tem ? comp[i] : it.notes; if (!nt) return;
      var r = { s: 0, f: 0 }, fs = nt.map(function (n) { return n.f; }); nt.forEach(function (n) { if (n.iv === 0 && n.s > r.s) { r.s = n.s; r.f = n.f; } });
      var k = nt.map(function (n) { return n.s + '-' + n.f; }).sort().join(); if (vistos[k]) return; vistos[k] = 1;
      l.push({ nt: nt, s: r.s, f: r.f, m: (Math.min.apply(null, fs) + Math.max.apply(null, fs)) / 2 });
    });
    l.sort(function (a, b) { return a.m - b.m || b.s - a.s; });
    host.textContent = ''; host.hidden = !l.length; if (!l.length) { chordVoice = null; return; }
    var alvo = win ? (win.lo + win.hi) / 2 : 0, k = A.vz != null && l[A.vz] ? A.vz : 0;
    if (A.vz == null || !l[A.vz]) l.forEach(function (x, i) { if (Math.abs(x.m - alvo) < Math.abs(l[k].m - alvo)) k = i; });
    var cur = l[k], vkey = cur.nt.map(function (n) { return n.s + '-' + n.f; }).join();
    if (window.__vkey !== vkey) { if (ipPlay) pararTudo(); window.__vkey = vkey; }
    chordVoice = cur.nt;
    var names = {}; cur.nt.forEach(function (n) { names[n.iv] = spell(root.sym, n.iv % 12, labelOf(q, n.iv)); });
    cartaoAcorde(host, cur.nt, q, names, nome, 'tônica na ' + cur.s + 'ª corda', tem ? '4 notas' : '', { i: k, n: l.length, go: function (v) { A.vz = v; render(); } });
  }
  function cartaoAcorde(host, nt, q, names, nome, tit, sub, nav, labs) {
    var d = chordSvg(nt, q, names, labs), card = hx('div', 'dcard kshape'), play = hx('button', 'kshape-d'), side = hx('div', 'kshape-s'), cap = hx('div', 'dcap'); host.textContent = '';
    play.type = 'button'; play.setAttribute('aria-label', 'Ouvir ' + nome + ', ' + tit); play.appendChild(d.svg);
    play.addEventListener('click', function () { dictStrum(nt); });
    cap.appendChild(hx('b', '', nome + ' · ' + tit)); cap.appendChild(hx('span', '', (d.start > 1 || !nt.some(function (n) { return n.f === 0; }) ? 'casa ' + Math.min.apply(null, nt.map(function (n) { return n.f; }).filter(Boolean)) : 'posição aberta') + (sub ? ' · ' + sub : ''))); side.appendChild(cap);
    if (nav && nav.n > 1) {
      var nv = hx('div', 'kshape-n');
      [['‹', -1, 'Desenho anterior'], ['›', 1, 'Próximo desenho']].forEach(function (x, i) {
        var b = hx('button', 'kshape-b', x[0]); b.type = 'button'; b.setAttribute('aria-label', x[2]); b.disabled = nav.i + x[1] < 0 || nav.i + x[1] >= nav.n;
        b.addEventListener('click', function () { nav.go(nav.i + x[1]); var n = host.querySelectorAll('.kshape-b')[i]; if (n) n.focus({ preventScroll: true }); });
        if (i) nv.appendChild(hx('span', 'kshape-c', (nav.i + 1) + ' de ' + nav.n)); nv.appendChild(b);
      });
      side.appendChild(nv);
    }
    card.appendChild(play); card.appendChild(side); host.appendChild(card);
  }

  function renderArp(animate) {
    var A = S.a, q = QUALITY_BY_ID[A.q], root = chRoot(A.root, A.q), ovSym = function (off) { off = ((off % 12) + 12) % 12; return rtPlain(spell(root.sym, off, relLabel(q, off))); };
    if (S.reg) A.div = false;
    var list = OVERLAYS[A.q] || [];
    if (A.ov >= list.length) A.ov = 0;
    var o = list.length ? list[A.ov] : null;
    var ovBtn = $('g-aov'); ovBtn.textContent = '';
    var CK = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 9.500l3.500 3.500L14 5.500"/></svg>', MA = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 4v10M4 9h10"/></svg>';
    var escolhe = function (v) { A.ov = +v; A.pos = 0; csShow('', 'a'); render(true); $('a-tk').focus({ preventScroll: true }); };
    var carta = function (i, nome, sub, novas, aria) { var b = mkBtn({ id: i, text: nome, sub: sub, aria: aria }, 'csc' + (novas ? ' nova' : ''), escolhe); b.insertAdjacentHTML('afterbegin', novas ? MA : CK); ovBtn.appendChild(b); };
    carta(-1, root.sym + q.sfx, 'As notas do próprio acorde', 0);
    list.forEach(function (x, i) {
      var nm = ovSym(x.off) + QUALITY_BY_ID[x.q].sfx, nv = QUALITY_BY_ID[x.q].iv.map(function (iv) { return (((iv + x.off) % 12) + 12) % 12; }).filter(function (r) { return q.iv.map(function (v) { return v % 12; }).indexOf(r) < 0; }).map(ovSym);
      carta(i, nm, 'Parte da ' + x.at + (nv.length ? ' e acrescenta ' + (nv.length < 2 ? nv[0] : nv.slice(0, -1).join(', ') + ' e ' + nv[nv.length - 1]) : ', só com notas do acorde'), nv.length, nm + ' sobre ' + root.sym + q.sfx + ', a partir da ' + x.at);
    });
    if (A.ov === -1) o = null;
    $('l-aov').textContent = 'Arpejos que soam bem sobre ' + root.sym + q.sfx;
    mark('g-aroot', A.root); rootNames('g-aroot', function (pc) { return chRoot(pc, A.q); }); mark('g-aq', A.q); mark('g-aov', A.ov);

    var baseSet = {}; q.iv.forEach(function (iv) { baseSet[(A.root + iv) % 12] = iv; });
    var oq = o ? QUALITY_BY_ID[o.q] : q, oRoot = o ? (A.root + o.off) % 12 : A.root;
    var ovInfo = {};
    oq.iv.forEach(function (iv) { var pc = (oRoot + iv) % 12, rel = (pc - A.root + 12) % 12; ovInfo[pc] = { rel: rel, lab: relLabel(q, rel), isBase: baseSet[pc] !== undefined, isRoot: iv === 0 }; });
    var nameOfPc = function (pc) { var rel = (pc - A.root + 12) % 12; return spell(root.sym, rel, relLabel(q, rel)); };
    /* cor por grau do acorde: tônica, terça, quinta, sétima; o resto é tensão */
    var degOf = function (pc) { var k = q.iv.map(function (iv) { return iv % 12; }).indexOf((pc - A.root + 12) % 12); return ['r', '3', '5', '7'][k] || 'x'; };

    var caged = A.mod === 'caged', wins = arpWins(A.root, A.q, o, A.mod);
    if (A.pos >= wins.length) A.pos = 0;
    var win = A.div && wins.length ? wins[A.pos] : null;
    var chave = [A.root, A.q, A.ov].join(); if (A.notaDe !== chave) { A.notaDe = chave; A.nota = null; A.vz = null; }
    var vai = function (i) { A.div = true; S.reg = 0; A.pos = i; A.vz = null; };
    regua('g-apos', wins, A.div ? A.pos : null, function (w) { return caged ? 'Forma ' + w.shape : w.s0 + 'ª corda, casa ' + w.f0; }, vai);
    reguaSetas(wins, A.div ? A.pos : null, vai);
    $('a-todo').setAttribute('aria-checked', String(!A.div));
    $('a-dedos').hidden = !(A.div && caged); $('a-dedos').setAttribute('aria-checked', String(!!A.fing));
    $('row-amod').hidden = !A.div; $('a-mod').value = A.mod; $('row-reg2').hidden = A.div; $('a-reg').value = S.reg;
    $('a-base').hidden = !o; $('a-base').setAttribute('aria-checked', String(!!A.base)); $('a-base').querySelector('span').textContent = 'Mostrar o ' + root.sym + q.sfx + ' junto';

    Object.keys(pos).forEach(function (key) {
      var p = pos[key], pc = pcAt(p.s, p.f), d = ovInfo[pc];
      if (win && (p.f < win.lo || p.f > win.hi)) { setPos(key, 'pos', ''); return; }
      if (win && !caged && (p.s > win.s0 || OPENM2[p.s] + p.f < win.rp)) { setPos(key, 'pos', ''); return; }
      /* no desenho, uma nota do arpejo fora da digitação (altura repetida) não aparece */
      if (win && caged && d && !win.keys[key]) { setPos(key, 'pos', ''); return; }
      if (d) {
        var cls = 'pos ' + (d.isBase ? 'sel' : 'ext') + (d.isRoot && o ? ' anchor' : '') + (!o && d.rel === 0 ? ' isroot' : '') + ' dg-' + degOf(pc) + (A.nota != null && A.nota !== pc ? ' apaga' : '');
        setPos(key, cls, win && caged && A.fing ? win.fing[key] : (S.label === 'iv' ? d.lab : nameOfPc(pc)));
      } else if (A.base && baseSet[pc] !== undefined) {
        setPos(key, 'pos tone' + (baseSet[pc] === 0 ? ' isroot' : '') + (A.nota != null ? ' apaga' : ''), S.label === 'iv' ? labelOf(q, baseSet[pc]) : nameOfPc(pc));
      } else setPos(key, 'pos', '');
    });
    gTint.textContent = ''; gBars.textContent = '';
    if (win) {
      var tx1 = win.lo === 0 ? X0 - 40 : fx(win.lo - 1) + 2, tx2 = fx(win.hi) - 2;
      el('rect', { x: tx1, y: TOP - 8, width: tx2 - tx1, height: BOT - TOP + 16, rx: 10, fill: 'var(--pri)', 'fill-opacity': 0.08 }, gTint);
    }
    regionPass();
    $('btn-open').hidden = true; $('posline').hidden = true;

    var baseName = root.sym + q.sfx, ovName = o ? ovSym(o.off) + oq.sfx : baseName;
    var pcs = oq.iv.map(function (iv) { return (oRoot + iv) % 12; });
    showChord({
      sym: o ? ovSym(o.off) : root.sym, sfx: oq.sfx, h: oq.h, animate: animate,
      pt: o ? ovName + ' sobre ' + baseName + ' · da ' + o.at : 'Arpejo de ' + baseName,
      tones: pcs.map(function (pc) { var d = ovInfo[pc]; return { label: d.lab, name: nameOfPc(pc) }; })
    });
    [].forEach.call($('c-tones').children, function (li, i) { li.setAttribute('data-dg', degOf(pcs[i])); });
    $('a-tq').querySelector('span').textContent = baseName; $('a-tk').querySelector('span').textContent = ovName;
    arpDesenho(root, q, win, baseName);
    arpX = { raiz: oRoot, q: oq, sym: o ? ovSym(o.off) : root.sym, nome: ovName, info: {} };
    pcs.forEach(function (pc) { var d = ovInfo[pc]; arpX.info[pc] = { cls: 'pos ' + (d.isBase ? 'sel' : 'ext') + (!o && d.rel === 0 ? ' isroot' : '') + ' dg-' + degOf(pc), lab: d.lab, nt: nameOfPc(pc) }; });

    /* praticar: base, escuta e roteiro */
    (function () {
      var box = $('a-study'); if (!window.PlanBase) return;
      PlanBase.chord(A.root, q.sfx, q.iv); if (PlanBase.playing()) PlanBase.swap('cs');
      var ter = q.iv.filter(function (v) { return v === 3 || v === 4; })[0];
      var pouso = '<b>' + ptName(nameOfPc(A.root)) + '</b>' + (ter !== undefined ? ' ou no ' + ptName(nameOfPc((A.root + ter) % 12)) : '');
      box.innerHTML = '<span class="lbl">Praticar</span><div class="kst"><div class="kst-b"></div><ol class="kst-p mbar-passos"><li>Ligue a base</li><li>Suba e desça o arpejo de ' + ovName + ', uma nota por tempo</li><li>Termine a frase no ' + pouso + '</li></ol></div>';
      box.dataset.chord = baseName;
      var bx = box.querySelector('.kst-b'); bx.appendChild(PlanBase.btn('cs'));
      box.querySelector('.kst').appendChild(estBtn('arpejo'));
      [].forEach.call(box.querySelectorAll('button'), function (b) { b.tabIndex = -1; }); csSom();
    })();

    /* o papel de cada nota sobre o acorde base */
    (function () {
      var PAPEL = { 0: 'o chão: é onde a frase descansa', 1: 'tensão forte: passe por ela', 2: 'cor suave, pode sustentar', 3: 'define o som menor', 4: 'define o som maior', 5: 'suspende: pede resolução', 6: 'tensão marcante: resolva na vizinha', 7: 'dá firmeza, mas tem pouca cor', 8: 'tensão que puxa para a 5ª', 9: 'cor aberta e doce', 10: 'sétima menor: dá o tempero do acorde', 11: 'sétima maior: som sofisticado' };
      if (q.iv.indexOf(3) > -1 && q.iv.indexOf(4) < 0) PAPEL[5] = 'cor aberta, ótima sobre acorde menor';
      if (q.iv.indexOf(9) > -1 && q.sfx.indexOf('dim') > -1) PAPEL[9] = 'sétima diminuta: nota do acorde';
      var novas = pcs.filter(function (pc) { return !ovInfo[pc].isBase; }).length, host = $('a-roles'), foco = host.contains(document.activeElement) ? document.activeElement.dataset.pc : null; host.textContent = '';
      pcs.forEach(function (pc) {
        var d = ovInfo[pc], b = document.createElement('button'), on = A.nota === pc; b.type = 'button'; b.dataset.pc = pc; b.className = 'dg-' + degOf(pc);
        b.innerHTML = '<b></b><em></em><span></span>'; b.children[0].textContent = nameOfPc(pc); b.children[1].textContent = d.lab; b.children[2].textContent = PAPEL[d.rel];
        b.setAttribute('aria-pressed', String(on)); b.addEventListener('click', function () { A.nota = on ? null : pc; render(); }); host.appendChild(b);
      });
      if (foco !== null) { var fb = host.querySelector('[data-pc="' + foco + '"]'); if (fb) fb.focus({ preventScroll: true }); }
      $('a-sub').textContent = (o ? (o.why.indexOf(': ') > -1 ? o.why.split(': ').slice(1).join(': ') : o.why).replace(/\.?$/, '. ') + (novas ? novas + (novas > 1 ? ' notas são novas' : ' nota é nova') + ' sobre ' + baseName + '. ' : 'Todas as notas já são do acorde. ') : '') + 'Toque numa nota para vê-la no braço.';
    })();

    var nt = $('a-note'), txt = OVERLAY_NOTE[A.q] || '';
    nt.textContent = txt; nt.hidden = !txt;
    $('hint').textContent = '';
    svg.setAttribute('aria-label', 'Braço da guitarra com o arpejo ' + ovName);
    $('legend').textContent = '';
    var LG = { r: 'Tônica', 3: '3ª', 5: '5ª', 7: '7ª' }, tem = pcs.map(degOf), it = function (c, tx) { return '<span><i class="dg-' + c + '"></i>' + tx + '</span>'; };
    $('a-leg').innerHTML = '<span class="kleg">' + ['r', '3', '5', '7'].filter(function (c) { return tem.indexOf(c) >= 0; }).map(function (c) { return it(c, LG[c]); }).join('') +
      (tem.indexOf('x') >= 0 ? it('x', 'Tensão que o ' + ovName + ' acrescenta') : '') + (o ? it('anel', 'Tônica do ' + ovName) : '') + (o && A.base ? it('resto', 'Resto do ' + baseName) : '') + '</span>';
  }

  /* ---------- acorde × escala ---------- */
  var CS_GROUPS = [
    { cap: 'Maiores', ids: ['maj7', '6', '69', 'maj7#11', 'maj13', 'maj7#5'] },
    { cap: 'Menores', ids: ['m7', 'm11', 'm13', 'm6', 'm69', 'madd9', 'm7b5', 'm9b5', 'mMaj7', 'dim7'] },
    { cap: 'Dominantes', ids: ['7', '7sus4', '7sus49', '7#11', '7b13', '7b9', '7#9', '7#5', '7b5', '13b9', '7b9b13', '7#9b13', '9#11', '13#11'] }
  ];
  /* frase de controle: um painel aberto por vez ('q' = acorde, 'k' = escala) */
  function csShow(w, pre) {
    pre = pre || 'cs';
    ['q', 'k'].forEach(function (x) { if (!$(pre + '-t' + x)) return; $(pre + '-p' + x).hidden = x !== w; $(pre + '-t' + x).setAttribute('aria-expanded', String(x === w)); });
  }
  ['cs', 'a', 'i', 'c', 'p', 's'].forEach(function (pre) {
    ['q', 'k'].forEach(function (x) { if ($(pre + '-t' + x)) $(pre + '-t' + x).addEventListener('click', function () { csShow($(pre + '-p' + x).hidden ? x : '', pre); }); });
    $(pre + '-bar').addEventListener('keydown', function (e) {
      var b = $(pre + '-bar').querySelector('.cst[aria-expanded="true"]');
      if (e.key === 'Escape' && b) { csShow('', pre); b.focus(); e.stopPropagation(); }
    });
  });
  buildSeg('g-kroot', rootItems, function (id) { S.k.root = +id; S.k.pos = 0; render(true); });
  (function () {
    var host = $('g-kq'), bar = document.createElement('div'), panels = {}, lastQ = null, homeTab = null;
    host.className = 'qhost';
    bar.className = 'qtabs'; bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', 'Grupo de acordes');
    host.appendChild(bar);
    CS_GROUPS.forEach(function (g) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'qtab'; b.id = 'ktab-' + g.cap; b.setAttribute('role', 'tab'); b.dataset.tab = g.cap;
      b.innerHTML = '<span></span><em></em><i class="qsel"></i>'; b.firstChild.textContent = g.cap; b.children[1].textContent = g.ids.length;
      b.addEventListener('click', function () { S.k.qtab = g.cap; kTabsSync(); });
      bar.appendChild(b);
      var seg = document.createElement('div'); seg.className = 'seg qpanel'; seg.setAttribute('role', 'tabpanel'); seg.setAttribute('aria-labelledby', b.id); seg.dataset.tab = g.cap;
      g.ids.forEach(function (id) {
        var x = QUALITY_BY_ID[id];
        seg.appendChild(mkBtn({ id: id, text: x.label, h: x.h, aria: x.pt }, '', function (v) { S.k.q = v; S.k.si = 0; S.k.pos = 0; render(true); }));
      });
      seg.addEventListener('click', function (e) { if (e.target.closest('.b')) homeTab = g.cap; }, true);
      host.appendChild(seg); panels[g.cap] = seg;
    });
    window.kTabsSync = function () {
      var q = S.k.q, cur = CS_GROUPS.filter(function (x) { return x.cap === S.k.qtab; })[0];
      if (q !== lastQ && cur.ids.indexOf(q) < 0) { cur = CS_GROUPS.filter(function (x) { return x.ids.indexOf(q) >= 0; })[0] || CS_GROUPS[0]; S.k.qtab = cur.cap; }
      if (q !== lastQ) homeTab = S.k.qtab;
      lastQ = q;
      var shown = cur.ids.indexOf(q) >= 0, firstOther = null;
      CS_GROUPS.forEach(function (g) { if (!firstOther && g.cap !== S.k.qtab && g.ids.indexOf(q) >= 0) firstOther = g.cap; });
      if (homeTab && homeTab !== S.k.qtab && CS_GROUPS.some(function (x) { return x.cap === homeTab && x.ids.indexOf(q) >= 0; })) firstOther = homeTab;
      CS_GROUPS.forEach(function (g) {
        var b = bar.querySelector('[data-tab="' + g.cap + '"]'), on = g.cap === S.k.qtab;
        b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
        var sh = !on && !shown && g.cap === firstOther; b.classList.toggle('has', sh); b.querySelector('.qsel').textContent = sh ? QUALITY_BY_ID[q].label : '';
        panels[g.cap].hidden = !on;
      });
    };
    bar.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!k) return;
      var i = CS_GROUPS.map(function (x) { return x.cap; }).indexOf(S.k.qtab), n = CS_GROUPS[(i + k + CS_GROUPS.length) % CS_GROUPS.length];
      S.k.qtab = n.cap; kTabsSync(); bar.querySelector('[data-tab="' + n.cap + '"]').focus(); e.preventDefault();
    });
  })();
  /* Braço todo e digitação, na linha sob o braço */
  $('cs-todo').addEventListener('click', function () { S.k.view = S.k.view === 'todo' ? 'bloco' : 'todo'; render(true); });
  FING.forEach(function (x) { var o = document.createElement('option'); o.value = x.id; o.textContent = x.text; $('cs-fing').appendChild(o); });
  $('cs-fing').addEventListener('change', function () { S.fing = this.value; S.s.auto = true; S.s.pos = 0; render(true); });
  /* régua de formas: cada uma sobre a sua região do braço */
  function reguaOrdem(l) { return l.map(function (x, i) { return i; }).sort(function (a, b) { return l[a].lo - l[b].lo || l[a].hi - l[b].hi; }); }
  function regua(id, l, sel, nome, pick) {
    var host = $(id), ord = reguaOrdem(l), esq = function (lo) { return lo ? fx(lo - 1) : X0 - 46; }; host.textContent = '';
    /* cada botão fica sobre o meio da sua forma; formas quase na mesma casa dividem o espaço, com largura mínima para o nome */
    var n = ord.length, min = Math.min(nome(l[0] || { shape: '' }).length > 9 ? 166 : 88, 940 / Math.max(1, n)), b0 = [], meio = function (i) { return (esq(l[i].lo) + fx(l[i].hi)) / 2; };
    if (n) {
      b0[0] = Math.min(esq(l[ord[0]].lo), 1000 - n * min); b0[n] = Math.min(1000, Math.max.apply(null, l.map(function (x) { return fx(x.hi); })));
      for (var j = 1; j < n; j++) b0[j] = Math.max((meio(ord[j - 1]) + meio(ord[j])) / 2, b0[j - 1] + min);
      b0[n] = Math.min(1000, Math.max(b0[n], b0[n - 1] + min));
      for (j = n - 1; j > 0; j--) b0[j] = Math.min(b0[j], b0[j + 1] - min);
    }
    ord.forEach(function (i, k) {
      var x = l[i], a = b0[k], z = b0[k + 1];
      var b = document.createElement('button'); b.type = 'button'; b.dataset.i = i; b.dataset.id = x.id !== undefined ? x.id : i;
      /* o que distingue um botão do outro leva mais peso: Forma C, 1ª inversão */
      var pt = /^(Forma )(.+)$|^(\d.)(.*)$/.exec(nome(x)), forte = document.createElement('b');
      if (pt) { forte.textContent = pt[2] || pt[3]; b.append(pt[1] || '', forte, pt[4] || ''); } else { forte.textContent = nome(x); b.appendChild(forte); }
      b.style.left = (a / 10) + '%'; b.style.width = 'calc(' + ((z - a) / 10) + '% - 4px)';
      b.setAttribute('aria-pressed', String(sel && sel.length !== undefined ? sel.indexOf(i) >= 0 : sel === i));
      b.title = x.lo ? 'Casas ' + x.lo + ' a ' + x.hi : 'Com cordas soltas';
      b.setAttribute('aria-label', nome(x) + ', ' + b.title.toLowerCase());
      b.addEventListener('click', function () { pick(i); render(true); var n = $(id).querySelector('[data-i="' + i + '"]'); if (n) n.focus({ preventScroll: true }); });
      if (pt && / \(.+\)$/.test(pt[4] || '')) { b._nome = pt[4]; b.title = nome(x) + '. ' + b.title; }
      host.appendChild(b);
    });
    reguaCabe(host);
  }
  /* nome que não cabe no botão fica só com o do modo: "Menor natural (Eólio)" vira "Eólio". O inteiro continua na dica */
  function reguaCabe(host) {
    [].forEach.call(host.children, function (b) {
      if (!b._nome) return; b.lastChild.nodeValue = b._nome;
      if (b.scrollWidth > b.clientWidth) b.lastChild.nodeValue = ' ' + /\((.+)\)$/.exec(b._nome)[1];
    });
  }
  window.addEventListener('resize', function () { reguaCabe($('s-regua')); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { reguaCabe($('s-regua')); });
  /* setas ao lado do braço: andam na ordem da régua e param nas pontas */
  function reguaSetas(l, sel, pick) {
    var ord = reguaOrdem(l), k = sel === null ? -1 : ord.indexOf(sel), n = ord.length;
    neckNav(Math.max(0, k), n, function (d) { pick(ord[k < 0 ? (d > 0 ? 0 : n - 1) : k + d]); render(true); }, k < 0 ? '' : (k === 0 ? 'e' : '') + (k === n - 1 ? 'd' : ''));
  }
  function csRule(insts, K) { regua('cs-rule', insts, K.view === 'bloco' ? K.pos : null, function (x) { return 'Forma ' + x.shape; }, function (i) { K.pos = i; K.view = 'bloco'; }); }
  /* no desktop largo as funções do braço ficam no topo, ao lado do desenho do acorde; no resto, sob o braço */
  (function () {
    var op = document.querySelector('#cs-under .csu-op'), mq = window.matchMedia('(min-width: 1280px)'), mq2 = window.matchMedia('(min-width: 1000px)');
    function lugar() {
      if (mq.matches) $('cs-bar').insertBefore(op, $('k-shape')); else $('cs-under').appendChild(op);
      ['a', 'i', 'c', 'p'].forEach(function (x) {
        var o = $(x + '-op'), d = $(x + '-shape'), p = $(x + '-pq');
        if (mq.matches) $(x + '-bar').insertBefore(o, p); else $(x + '-opc').appendChild(o);
        if (mq2.matches) $(x + '-bar').insertBefore(d, p); else $(x + '-opc').appendChild(d);
      });
      if (mq2.matches) $('s-bar').insertBefore($('s-shape'), $('s-pq')); else $('s-opc').appendChild($('s-shape'));
    }
    mq.addEventListener('change', lugar); mq2.addEventListener('change', lugar); lugar();
  })();
  $('k-open').addEventListener('click', function () {
    var it = CHORD_SCALES[S.k.q].list[S.k.si];
    S.s.root = S.k.root; S.s.id = it.s; S.s.deg = 0; S.s.pos = 0; S.s.anchor = null; S.s.div = true; S.s.auto = true;
    setTab('scales');
  });

  function originText(sc, rootPc, sym) {
    if (!sc.parent) return sc.group === 'Simétricas' ? 'escala simétrica' : '';
    var par = SCALE_BY_ID[sc.parent], parPc = (rootPc - par.semis[sc.mode - 1] + 120) % 12;
    return ORD[sc.mode - 1] + ' modo da ' + (sc.parent === 'maj' ? 'escala maior' : par.pt) + ' de ' + rtPlain(scNm(sc, sym || scRoot(rootPc, sc.id).sym, parPc));
  }

  /* macetes por tipo de acorde: tudo calculado em relação à tônica escolhida */
  var TIPS = {
    maj7: function (n) { return [
      ['Escala', 'Lídio = escala maior uma quinta acima', n(7) + ' maior sobre ' + n(0) + 'maj7. Dá a #11 sem mudar o desenho que você já conhece.'],
      ['Pentatônica', 'Menor uma terça maior acima', n(4) + ' pentatônica menor. Enfatiza 9, 7M, 13 e 5 e soa mais moderno que a maior.'],
      ['Pentatônica', 'Menor meio tom abaixo', n(11) + ' pentatônica menor. Toca 7M, 9, 3, #11 e 13.']]; },
    6: function (n) { return [
      ['Escala', 'Maior com a 6ª já incluída', n(0) + ' maior. O Lídio (' + n(7) + ' maior) abre o som com a #11.'],
      ['Pentatônica', 'Maior da tônica', n(0) + ' pentatônica maior: 1 2 3 5 6, o som de 6/9.']]; },
    69: function (n) { return [
      ['Escala', 'Maior da tônica', n(0) + ' maior. O Lídio (' + n(7) + ' maior) abre o som com a #11.'],
      ['Pentatônica', 'Maior da tônica', n(0) + ' pentatônica maior: exatamente as notas do 6/9.']]; },
    madd9: function (n) { return [
      ['Escala', 'Eólio = escala maior uma terça menor acima', n(3) + ' maior sobre ' + n(0) + 'm(add9).'],
      ['Pentatônica', 'Menor da 5ª', n(7) + ' pentatônica menor: traz a 9 para a frente.']]; },
    m11: function (n) { return [
      ['Escala', 'Dórico = escala maior um tom abaixo', n(10) + ' maior sobre ' + n(0) + 'm11.'],
      ['Pentatônica', 'Menor da tônica', n(0) + ' pentatônica menor: já tem a 11.'],
      ['Pentatônica', 'Menor da 5ª', n(7) + ' pentatônica menor: 5, b7, 1, 9 e 11.']]; },
    'maj7#11': function (n) { return [
      ['Escala', 'Lídio = escala maior uma quinta acima', n(7) + ' maior sobre ' + n(0) + '7M(#11).'],
      ['Pentatônica', 'Menor meio tom abaixo', n(11) + ' pentatônica menor. Toca 7M, 9, 3, #11 e 13.']]; },
    '7sus49': function (n) { return [
      ['Pentatônica', 'Maior da b7', n(10) + ' pentatônica maior sobre ' + n(0) + '7sus4(9).'],
      ['Pentatônica', 'Menor da 5ª', n(7) + ' pentatônica menor.']]; },
    'maj7#5': function (n) { return [
      ['Escala', 'Lídio aumentado = 3º modo da melódica menor', n(9) + ' melódica menor sobre ' + n(0) + 'maj7(#5). Cuidado: é a escala com a #5 e a #11 juntas.']]; },
    m7: function (n) { return [
      ['Escala', 'Dórico = escala maior um tom abaixo', n(10) + ' maior sobre ' + n(0) + 'm7. É a escolha padrão para o m7.'],
      ['Pentatônica', 'Menor da própria tônica', n(0) + ' pentatônica menor: m7 com 11, o som de sempre.'],
      ['Pentatônica', 'Menor da 5ª', n(7) + ' pentatônica menor: soa como m11.'],
      ['Pentatônica', 'Menor da 2ª maior acima', n(2) + ' pentatônica menor: soa como m13.']]; },
    m6: function (n) { return [
      ['Escala', 'Melódica menor da tônica', n(0) + ' melódica menor. Ela tem a 6ª e a 7ª maiores, então serve para m6 e m(7M).'],
      ['Escala', 'Dórico', n(0) + ' dórico: a 6ª natural já está nele.']]; },
    m7b5: function (n) { return [
      ['Escala', 'Lócrio #2 = 6º modo da melódica menor', n(3) + ' melódica menor, ou seja, "uma terça menor acima". É o padrão no iiø de tom menor.'],
      ['Pentatônica', 'Menor da 3ª menor acima', n(3) + ' pentatônica menor: soa como m7(b5).'],
      ['Pentatônica', 'Menor da 4ª', n(5) + ' pentatônica menor: soa como m9(b5).']]; },
    mMaj7: function (n) { return [
      ['Escala', 'Melódica menor da tônica', n(0) + ' melódica menor sobre ' + n(0) + 'm(7M).'],
      ['Escala', 'Harmônica menor', n(0) + ' menor harmônica: som mais clássico, com a b6.']]; },
    dim7: function (n) { return [
      ['Escala', 'Diminuta tom-semitom', n(0) + ' tom-semitom. É simétrica: o desenho se repete a cada 3 casas.']]; },
    7: function (n) { return [
      ['Escala', 'Mixolídio = escala maior uma quarta acima', n(5) + ' maior sobre ' + n(0) + '7. É a base para dominantes sem alteração.'],
      ['Escala', 'Lídio dominante se não resolve descendo de quinta', n(7) + ' melódica menor. Serve para dominantes estáticos, subV7 e IV7.'],
      ['Pentatônica', 'Menor da 5ª: soa como sus4', n(7) + ' pentatônica menor. Fica suspenso, sem a 3ª.'],
      ['Pentatônica', 'Menor da 6ª maior acima: soa como 13', n(9) + ' pentatônica menor. Enfatiza a 13 e a 9.'],
      ['Pentatônica', 'Menor da tônica: som de blues', n(0) + ' pentatônica menor. Não tem a 3ª, então soa como um sus7 ou blues.']]; },
    '7sus4': function (n) { return [
      ['Pentatônica', 'Maior da b7', n(10) + ' pentatônica maior sobre ' + n(0) + '7sus4.'],
      ['Pentatônica', 'Menor da 2ª', n(2) + ' pentatônica menor.'],
      ['Pentatônica', 'Maior da 4ª', n(5) + ' pentatônica maior.'],
      ['Pentatônica', 'Menor da 5ª', n(7) + ' pentatônica menor.']]; },
    '7#11': function (n) { return [
      ['Escala', 'Melódica menor uma quinta acima', n(7) + ' melódica menor sobre ' + n(0) + '7(#11). Mesmas notas do mixolídio, com a 4ª aumentada.']]; },
    '7b13': function (n) { return [
      ['Escala', 'Mixolídio b6 = 5º modo da melódica menor', n(5) + ' melódica menor sobre ' + n(0) + '7(b13).']]; },
    '7b9': function (n) { return [
      ['Escala', 'Diminuta semitom-tom', n(0) + ' semitom-tom. Tem b9, #9, #11 e 13, e funciona sobre dominantes com b9.'],
      ['Escala', 'Frígio dominante = 5º modo da menor harmônica', n(5) + ' menor harmônica sobre ' + n(0) + '7(b9). Som espanhol e resolve bem em menor.']]; },
    '7#9': function (n) { return [
      ['Escala', 'Alterada = melódica menor meio tom acima', n(1) + ' melódica menor sobre ' + n(0) + '7(#9). Contém todas as alterações.'],
      ['Pentatônica', 'Menor da 3ª menor acima', n(3) + ' pentatônica menor: som "fora" e alterado.']]; },
    '13b9': function (n) { return [
      ['Escala', 'Diminuta semitom-tom', 'Começando no ' + n(0) + ': tem a b9, a 3 e a 13.'],
      ['Arpejo', 'Tríade maior da 13ª', n(9) + ' maior sobre ' + n(0) + '7: soa 13, b9 e 3.']]; },
    m13: function (n) { return [
      ['Escala', 'Dórico = escala maior um tom abaixo', n(10) + ' maior sobre ' + n(0) + 'm13.'],
      ['Pentatônica', 'Menor da 5ª', n(7) + ' pentatônica menor: 5, b7, 1, 9 e 11.']]; },
    maj13: function (n) { return [
      ['Escala', 'Lídio = escala maior uma quinta acima', n(7) + ' maior sobre ' + n(0) + '7M(13).'],
      ['Pentatônica', 'Maior da 5ª', n(7) + ' pentatônica maior: 5, 13, 7M, 9 e 3.']]; },
    '7b9b13': function (n) { return [
      ['Escala', 'Frígio dominante = menor harmônica uma quarta acima', n(5) + ' menor harmônica sobre ' + n(0) + '7.'],
      ['Arpejo', 'Dim7 da 3ª', n(4) + 'dim7: soa 3, 5, b7 e b9.']]; },
    '7#9b13': function (n) { return [
      ['Escala', 'Alterada = menor melódica meio tom acima', n(1) + ' menor melódica sobre ' + n(0) + '7.'],
      ['Arpejo', 'Meio-diminuto da 3ª', n(4) + 'm7(b5): soa 3, b13, b7 e #9.']]; },
    '9#11': function (n) { return [
      ['Escala', 'Lídio dominante = menor melódica uma quinta acima', n(7) + ' menor melódica sobre ' + n(0) + '7.'],
      ['Arpejo', 'Tríade aumentada da b7', n(10) + 'aug: soa b7, 9 e #11.']]; },
    '13#11': function (n) { return [
      ['Escala', 'Lídio dominante = menor melódica uma quinta acima', n(7) + ' menor melódica sobre ' + n(0) + '7.'],
      ['Arpejo', 'Tríade maior um tom acima', n(2) + ' maior sobre ' + n(0) + '7: soa 9, #11 e 13.']]; },
    m69: function (n) { return [
      ['Escala', 'Dórico = escala maior um tom abaixo', n(10) + ' maior sobre ' + n(0) + 'm6/9.'],
      ['Escala', 'Menor melódica da tônica', 'Deixe a 7ª maior só de passagem.']]; },
    m9b5: function (n) { return [
      ['Escala', 'Lócrio #2 = menor melódica uma terça menor acima', n(3) + ' menor melódica sobre ' + n(0) + 'm7(b5,9).'],
      ['Arpejo', '7M(#5) da b3', n(3) + '7M(#5): soa b3, 5 diminuta, b7 e 9.']]; },
    '7#5': function (n) { return [
      ['Escala', 'Tons inteiros', n(0) + ' tons inteiros: serve para 7(#5) e 7(b5).'],
      ['Escala', 'Alterada = melódica menor meio tom acima', n(1) + ' melódica menor, para ter também b9 e #9.']]; },
    '7b5': function (n) { return [
      ['Escala', 'Tons inteiros', n(0) + ' tons inteiros: serve para 7(#5) e 7(b5).'],
      ['Escala', 'Alterada = melódica menor meio tom acima', n(1) + ' melódica menor.'],
      ['Pentatônica', 'Menor da 3ª menor acima', n(3) + ' pentatônica menor: som alterado.']]; }
  };
  var GENERAL_TIPS = [
    ['Mire na 3ª e na 7ª', 'Elas definem o acorde. A 7ª de um acorde costuma descer para a 3ª do próximo, formando uma linha suave. Veja a aba Progressões.'],
    ['Notas do acorde nos tempos fortes', 'Pouse nas notas do acorde nos tempos 1 e 3. Notas de passagem e aproximações ficam nas partes fracas do tempo.'],
    ['Aproximação e envolvimento', 'Cerque a nota-alvo vindo meio tom de cima e meio tom de baixo antes de pousar nela. É um dos recursos mais característicos do bebop.'],
    ['Uma escala só para o ii–V–I maior', 'Dm7, G7 e Cmaj7 saem todos da escala de Dó maior: dórico, mixolídio e jônio. Mude só a nota de repouso.'],
    ['Uma escala cobre o ii–V–i menor', 'A menor harmônica costuma "cobrir" o ii–V–i menor inteiro. Depois refine acorde por acorde.'],
    ['Melódica menor meio tom acima do V', 'Sobre qualquer dominante alterado, pense na melódica menor que começa meio tom acima da raiz. Em G7, toque Ab melódica menor.'],
    ['Uma pentatônica atravessa vários acordes', 'A mesma pentatônica funciona sobre mais de um acorde. Em Dó, Em e Am pentatônicas servem sobre Dm7, G7 e Cmaj7.'],
    ['Pentatônica "de outro lugar"', 'A pentatônica da 3ª maior sobre maj7 e a da 3ª menor sobre o dominante alterado dão sons modernos com o mesmo desenho que você já sabe.']
  ];
  var IDEIA_IC = { 'Escala': 'escala', 'Pentatônica': 'penta', 'Arpejo': 'arpejo', 'Tríade': 'arpejo' }, IDEIA = {
    escala: '<path d="M2.500 16h4v-4h4V8h4V4h3"/>', penta: '<circle cx="4" cy="14" r="1.700"/><circle cx="8" cy="8" r="1.700"/><circle cx="12" cy="12" r="1.700"/><circle cx="16" cy="5" r="1.700"/>',
    arpejo: '<path d="M2 15L6 5l4 9 4-9 4 10"/>', alvo: '<circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="2.500"/>', tempo: '<path d="M4 4v12M8 9v7M12 4v12M16 9v7"/>',
    cerca: '<circle cx="10" cy="10" r="2"/><path d="M10 2v3.500M8.200 4L10 5.800 11.800 4M10 18v-3.500M8.200 16l1.800-1.800 1.800 1.800"/>', sobe: '<path d="M5 15L15 5M8 5h7v7"/>' };
  function ideias(host, l) {
    var ul = document.createElement('ul'); ul.className = 'ideias';
    l.forEach(function (it) {
      var li = document.createElement('li'); li.className = 'k-' + ({ escala: 'esc', sobe: 'esc', penta: 'pen', arpejo: 'arp', alvo: 'aco', tempo: 'tem', cerca: 'bas' }[it.ic] || 'aco'); li.innerHTML = '<span class="ic"><svg viewBox="0 0 20 20" aria-hidden="true">' + IDEIA[it.ic] + '</svg></span><div><h4></h4><p></p></div>' + (it.tag ? '<small></small>' : '');
      li.querySelector('h4').textContent = it.t; li.querySelector('p').textContent = it.x; if (it.tag) li.querySelector('small').textContent = it.tag; ul.appendChild(li);
    });
    host.appendChild(ul);
  }
  var ESTRELA = '<svg class="estrela" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.600l2.550 5.350 5.850.750-4.300 4.050 1.100 5.800L10 14.700l-5.200 2.850 1.100-5.800L1.600 7.700l5.850-.750z"/></svg>';
  function renderCsTips(K, root) {
    var n = function (semis) { var d = ((semis % 12) + 12) % 12; return rtPlain(spell(root.sym, d, d === 6 ? 'b5' : DEG_LB[d])); };
    var box = $('k-tips'); box.textContent = '';
    var fn = TIPS[K.q], list = fn ? fn(n) : [];
    $('cs-outras').textContent = 'Outras ideias para ' + n(0) + QUALITY_BY_ID[K.q].sfx;
    ideias(box, list.map(function (it) { return { ic: IDEIA_IC[it[0]] || 'escala', t: it[1], tag: it[0], x: it[2] }; }));
    var g = $('k-gen'), IG = ['alvo', 'tempo', 'cerca', 'escala', 'escala', 'sobe', 'penta', 'penta']; g.textContent = '';
    ideias(g, GENERAL_TIPS.map(function (it, i) { return { ic: IG[i], t: it[0], x: it[1] }; }));
  }

  /* Onde pousar: uma barra por nota da escala. Alta = acorde, média = tensão, baixa = evitar */
  function csRegua(an, nm, K) {
    var host = $('cs-regua'), foco = host.contains(document.activeElement) ? document.activeElement.dataset.pc : null;
    host.textContent = '';
    var lista = function (a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]; };
    var de = function (k) { return an.rows.filter(function (r) { return r.kind === k; }).map(function (r) { return nm[r.pc]; }); };
    var PAPEL = { chord: 'nota do acorde', tension: 'tensão', avoid: 'evitar' };
    an.rows.forEach(function (r) {
      var b = document.createElement('button'), ton = r.semis % 12 === 0; b.type = 'button'; b.dataset.pc = r.pc;
      b.className = ton ? 'r' : r.kind === 'chord' ? 'c' : r.kind === 'avoid' ? 'a' : r.col ? 't cor' : 't';
      b.innerHTML = '<b></b>' + (r.col ? ESTRELA : '') + '<em></em>';
      b.querySelector('b').textContent = nm[r.pc]; b.querySelector('em').textContent = r.label;
      b.setAttribute('aria-label', nm[r.pc] + ', ' + r.label + ', ' + (ton ? 'tônica' : PAPEL[r.kind]) + (r.col ? ', cor do modo' : ''));
      b.setAttribute('aria-pressed', String(K.nota === r.pc));
      b.addEventListener('click', function () { K.nota = K.nota === r.pc ? null : r.pc; render(); });
      host.appendChild(b);
    });
    if (foco !== null) { var f = host.querySelector('[data-pc="' + foco + '"]'); if (f) f.focus({ preventScroll: true }); }
    var sel = an.rows.filter(function (r) { return r.pc === K.nota; })[0], cor = an.rows.filter(function (r) { return r.col; }).map(function (r) { return nm[r.pc]; });
    var tom = an.rows.filter(function (r) { return r.semis % 12 === 0; })[0], txt;
    if (sel) {
      var n = nm[sel.pc] + ' (' + sel.label + ')', base = sel.kind === 'avoid' && an.rows.filter(function (x) { return x.kind === 'chord' && x.label === sel.avoidFrom; })[0];
      txt = sel === tom ? nm[sel.pc] + ' é a tônica: o ponto de maior descanso.' : sel.kind === 'chord' ? n + ' está no acorde. Pode pousar e sustentar.' :
        sel.kind === 'avoid' ? n + ' fica meio tom acima ' + (base ? 'de ' + nm[base.pc] + ' (' + base.label + ')' : 'de uma nota do acorde') + ': passe por ela sem parar.' :
        sel.col ? n + ' é a cor do modo. Use com intenção e resolva numa nota do acorde.' : n + ' é uma tensão: dá cor e pode ser sustentada sem brigar com o acorde.';
    } else {
      var t = de('tension'), e = de('avoid');
      txt = 'Pouse em ' + lista(de('chord')) + '.' + (t.length ? ' Use ' + lista(t) + ' para dar cor.' : '') + (e.length ? ' Passe por ' + lista(e) + ' sem parar.' : '');
    }
    $('cs-exp').textContent = txt;
    var lc = $('cs-cor'); lc.hidden = !cor.length; lc.innerHTML = ESTRELA + '<span></span>';
    lc.lastChild.textContent = lista(cor) + (cor.length > 1 ? ' dão' : ' dá') + ' a cor do modo: é o que faz a escala soar como ela é.';
  }

  var csLast = null, nbal = null;
  function nbalClose() { if (nbal) { nbal.remove(); nbal = null; } }
  function nbalText(r) {
    var ord = { 'R': 'Fundamental', '5': 'Quinta' };
    if (r.kind === 'chord') {
      if (/^(3|b3|7|b7|7M)$/.test(r.label)) return ['Nota do acorde', 'É a ' + (r.label.indexOf('3') >= 0 ? '3ª' : '7ª') + ': define o som do acorde. A melhor nota para terminar a frase.'];
      return ['Nota do acorde', (ord[r.label] || r.label) + ': nota estável. Boa para pousar nos tempos fortes.'];
    }
    if (r.kind === 'avoid') return ['Nota a evitar', 'Fica meio tom acima de uma nota do acorde. Passe por ela, mas não pare nela.'];
    if (r.col) return ['Cor do modo', 'É a nota que dá o sabor de ' + csLast.scale + '. Use com intenção e resolva numa nota do acorde.'];
    return ['Tensão disponível', 'Pode ser sustentada sem brigar com o acorde. Depois, resolva numa nota do acorde.'];
  }
  function nbalOpen(g, r) {
    nbalClose();
    var t = nbalText(r), b = document.createElement('div'); b.className = 'nbal ' + (r.kind === 'chord' ? 'k' : r.kind === 'avoid' ? 'a' : r.col ? 'c' : 't'); b.setAttribute('role', 'status');
    b.innerHTML = '<b></b><span></span><em></em>'; b.children[0].textContent = csLast.nm[r.pc] + ' · ' + r.label; b.children[1].textContent = t[0]; b.children[2].textContent = t[1];
    document.body.appendChild(b); nbal = b;
    var a = g.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight, vw = document.documentElement.clientWidth;
    var x = Math.max(8, Math.min(vw - w - 8, a.left + a.width / 2 - w / 2)), up = a.top - h - 12 > 8, y = up ? a.top - h - 12 : a.bottom + 12;
    b.style.left = x + 'px'; b.style.top = y + 'px'; b.classList.toggle('dn', !up); b.style.setProperty('--ax', Math.max(14, Math.min(w - 14, a.left + a.width / 2 - x)) + 'px');
    requestAnimationFrame(function () { b.classList.add('on'); });
  }
  gDots.addEventListener('click', function (e) {
    if (S.tab !== 'cs' || !csLast) return;
    var g = e.target.closest && e.target.closest('g.pos'); if (!g) return;
    var key = Object.keys(pos).filter(function (k) { return pos[k].g === g; })[0]; if (!key) return;
    var r = csLast.byPc[pcAt(pos[key].s, pos[key].f)]; if (!r) return;
    e.stopPropagation(); nbalOpen(g, r);
  });
  document.addEventListener('pointerdown', function (e) { if (nbal && !(e.target.closest && e.target.closest('g.pos'))) nbalClose(); }, true);
  addEventListener('keydown', function (e) { if (e.key === 'Escape') nbalClose(); });
  addEventListener('scroll', nbalClose, true);
  /* setas discretas nas laterais do braço: desenho anterior e próximo */
  var nnGo = null, nnEl = null;
  function neckNav(i, n, go, fim) {
    var st = document.querySelector('main.stage'), neck = $('neck'); if (!st || !neck) return;
    if (!nnEl) {
      nnEl = [-1, 1].map(function (d) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'nnav ' + (d < 0 ? 'ant' : 'prx');
        b.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + (d < 0 ? 'M10 3 5 8l5 5' : 'M6 3l5 5-5 5') + '"/></svg>';
        b.addEventListener('click', function () { if (nnGo) nnGo(d); }); st.appendChild(b); return b;
      });
      window.addEventListener('resize', nnPos);
    }
    nnGo = go;
    nnEl.forEach(function (b, k) { b.hidden = n < 2; b.disabled = !!fim && fim.indexOf(k ? 'd' : 'e') >= 0; var tx = (k ? 'Próximo desenho' : 'Desenho anterior') + ' (' + (i + 1) + ' de ' + n + ')'; b.title = tx; b.setAttribute('aria-label', tx); });
    requestAnimationFrame(nnPos);
  }
  function nnPos() {
    if (!nnEl) return; var st = document.querySelector('main.stage').getBoundingClientRect(), sc = document.querySelector('.neck-scroll').getBoundingClientRect(), r = $('neck').getBoundingClientRect();
    nnEl.forEach(function (b, k) { b.style.top = (r.top - st.top + r.height / 2 - 17) + 'px'; b.style.left = (k ? sc.right - st.left - 34 : sc.left - st.left) + 'px'; });
  }
  function renderCs(animate) {
    var K = S.k, q = QUALITY_BY_ID[K.q], root = chRoot(K.root, K.q), cs = CHORD_SCALES[K.q];
    if (K.si >= cs.list.length) K.si = 0;
    var it = cs.list[K.si], sc = SCALE_BY_ID[it.s];
    var an = analyzeChordScale(K.root, K.q, it.s, it.rule);
    var chordName = root.sym + q.sfx;

    var sb = $('g-ks'); sb.textContent = '';
    cs.list.forEach(function (x, i) {
      var ev = analyzeChordScale(K.root, K.q, x.s, x.rule).rows.filter(function (r) { return r.kind === 'avoid'; }).map(function (r) { return spell(root.sym, r.semis, r.label); });
      var lista = ev.length < 2 ? ev.join('') : ev.slice(0, -1).join(', ') + ' e ' + ev[ev.length - 1];
      var b = mkBtn({ id: i, text: SCALE_BY_ID[x.s].name, sub: ev.length ? 'Passe por ' + lista + ' sem parar' : 'Nenhuma nota a evitar' }, ev.length ? 'csc av' : 'csc', function (v) { K.si = +v; csShow(''); render(true); $('cs-tk').focus({ preventScroll: true }); });
      b.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 16 16" aria-hidden="true">' + (ev.length ? '<path d="M8 2.5 14.5 13.5h-13ZM8 6.5v3.200M8 11.600v.100"/>' : '<path d="M3 8.500 6.500 12 13 4.500"/>') + '</svg>');
      sb.appendChild(b);
    });
    $('cs-tq').firstChild.textContent = chordName; $('cs-tq').setAttribute('aria-label', 'Acorde ' + chordName + ': trocar o tipo');
    $('cs-tk').firstChild.textContent = sc.name; $('cs-tk').setAttribute('aria-label', 'Escala ' + sc.name + ': trocar');
    $('l-ks').textContent = 'Escalas que combinam com ' + chordName;
    /* a primeira forma é a que tem a tônica na 6ª corda (ex.: Dó na casa 8), depois 5ª, 4ª... */
    var insts = instances(K.root, K.q).slice().sort(function (a, b) {
      function k(x) {
        var r = x.major.filter(function (n) { return n.iv === 0; }), st = Math.max.apply(null, r.map(function (n) { return n.s; }));
        var fr = Math.min.apply(null, r.filter(function (n) { return n.s === st; }).map(function (n) { return n.f; }));
        return [-st, fr - x.lo, x.lo, x.hi];
      }
      return cmpKey(k(a), k(b));
    });
    if (!insts.length) K.view = 'todo';
    if (K.pos >= insts.length) K.pos = 0;
    var blk = K.view === 'bloco' ? insts[K.pos] : null, bLo = 0, bHi = 0, spos = null, sset = null;
    if (blk) {
      /* escala na digitação escolhida: pega a posição que mais cobre a forma do acorde (empate: a mais próxima) */
      var spcs = an.rows.map(function (r) { return r.pc; });
      if (S.fing === 'box') {
        /* modelo CAGED: a janela acompanha a forma do acorde (começa uma casa abaixo dela) */
        bLo = Math.max(0, blk.lo - 1); bHi = bLo + 4;
        sset = {}; cagedWin(spcs, bLo).forEach(function (n) { sset[n.s + '-' + n.f] = 1; });
      } else {
      var cnt = {};
      blk.notes.forEach(function (n) { cnt[n.s + '-' + n.f] = 1; });
      var best = -1e9, r6 = blk.major.filter(function (n) { return n.iv === 0 && n.s === 6; })[0];
      scalePos(spcs, spcs.length, K.root).forEach(function (pp) {
        var ov = 0; pp.notes.forEach(function (n) { if (cnt[n.s + '-' + n.f]) ov++; });
        var sc2 = ov * 10 - Math.abs(pp.lo - blk.lo);
        if (r6 && pp.k === 0 && pp.notes.some(function (n) { return n.s === 6 && n.f === r6.f; })) sc2 += 200;
        if (sc2 > best) { best = sc2; spos = pp; }
      });
      if (spos) { sset = {}; spos.notes.forEach(function (n) { sset[n.s + '-' + n.f] = 1; }); bLo = spos.lo; bHi = Math.max(spos.hi, spos.lo + 4); }
      else { bLo = blk.lo; bHi = Math.max(blk.hi, blk.lo + 4); }
      }
    }
    var CHAR = { maj: [], dor: [9], phr: [1], lyd: [6], mix: [10], nat: [8], loc: [1, 6], ion5: [8], dor4: [6], dorb2: [1], lyd2: [3], mel: [9, 11], harm: [8, 11], alt: [1, 3, 6, 8], lyddom: [6, 10], phrdom: [1, 4], mixb6: [8], locn2: [2], locn6: [9], lydaug: [6, 8], blues: [6], bluesmaj: [3] };
    an.rows.forEach(function (r) { r.col = r.kind === 'tension' && (CHAR[it.s] || []).indexOf(r.semis) >= 0; });
    $('cs-fing').value = S.fing; $('row-kfing').hidden = !blk; $('cs-todo').setAttribute('aria-checked', String(!blk));
    csRule(insts, K);
    mark('g-kroot', K.root); rootNames('g-kroot', function (pc) { return chRoot(pc, K.q); }); mark('g-kq', K.q); kTabsSync(); mark('g-ks', K.si);
    renderCsTips(K, root);

    var byPc = {}, nm = {};
    an.rows.forEach(function (r) { byPc[r.pc] = r; nm[r.pc] = spell(root.sym, r.semis, r.label); });
    var chave = K.root + K.q + it.s; if (K.notaDe !== chave) { K.notaDe = chave; K.nota = null; }
    csRegua(an, nm, K);
    hearCtx = hearFor({ semis: an.rows.map(function (r) { return r.semis; }) }, K.root, q.iv);
    Object.keys(pos).forEach(function (key) {
      var p = pos[key], pc = pcAt(p.s, p.f), r = byPc[pc];
      if (!r || (blk && (sset ? !sset[key] : (p.f < bLo || p.f > bHi)))) { setPos(key, 'pos', ''); return; }
      var cls = r.kind === 'chord' ? 'pos sel' : r.kind === 'avoid' ? 'pos tone avoid' : r.col ? 'pos tone cor' : 'pos tone';
      if (r.semis % 12 === 0) cls += ' isroot';
      if (K.nota != null && K.nota !== r.pc) cls += ' apaga';
      setPos(key, cls, S.label === 'iv' ? r.label : nm[pc]);
    });
    csLast = { byPc: byPc, nm: nm, chord: chordName, scale: sc.name, root: root.sym }; nbalClose();
    gTint.textContent = ''; gBars.textContent = '';
    if (blk) {
      var bx1 = bLo === 0 ? X0 - 46 : fx(bLo - 1), bx2 = fx(bHi);
      el('rect', { x: bx1, y: TOP - 8, width: bx2 - bx1, height: BOT - TOP + 16, rx: 10, fill: 'var(--pri)', 'fill-opacity': 0.08 }, gTint);
    }
    $('btn-open').hidden = true; $('posline').hidden = true;

    showChord({
      sym: root.sym, sfx: q.sfx, h: q.h, animate: animate,
      pt: chordName + ' tocado com a escala ' + sc.name + ' de ' + ptName(root.sym),
      ptHtml: '<b class="hc">' + chordName + '</b> tocado com a escala <b>' + sc.name + '</b> de ' + ptName(root.sym),
      tones: (function () {
        var rank = { chord: 0, tension: 1, avoid: 2 }, k = function (r) { return r.kind === 'chord' ? 0 : r.kind === 'avoid' ? 2 : 1; };
        var rows = an.rows.slice().sort(function (a, b) { return k(a) - k(b) || (a.semis % 12) - (b.semis % 12); });
        return rows.map(function (r, i) {
          var kd = k(r) === 0 ? 'chord' : k(r) === 2 ? 'avoid' : 'tension';
          return { label: r.label, name: nm[r.pc], pc: r.pc, kind: kd, gap: i > 0 && k(rows[i - 1]) !== k(r) };
        });
      })()
    });


    /* desenho do acorde (estilo cifra) com a forma escolhida na régua; os tons que ele já mostra saem dos chips */
    (function () {
      var shp = $('k-shape'), chips = $('c-tones').children, inst = insts.length ? insts[K.pos] : null;
      shp.textContent = '';
      if (!inst) { neckNav(0, 0, null); chordVoice = null; window.__vkey = null; if (ipPlay) pararTudo(); $('c-ipick').hidden = true; Object.keys(pos).forEach(function (k) { pos[k].g.classList.remove('vc'); }); shp.hidden = true; fit(); return; }
      /* acordes de 4 notas: forma compacta de cifra (tônica na 6ª: R x 7 3 5 x; na 5ª e 4ª: R 5 7 3 em cordas vizinhas) */
      function rootOf(notes) { var r = { s: 0, f: 0 }; notes.forEach(function (n) { if (n.iv === 0 && n.s > r.s) { r.s = n.s; r.f = n.f; } }); return r; }
      function compact(it) {
        if (q.iv.length !== 4) return null;
        var r = rootOf(it.notes), sets = { 6: [6, 4, 3, 2], 5: [5, 4, 3, 2], 4: [4, 3, 2, 1] }, set = sets[r.s];
        if (!set) return null;
        var l = inversionShapes(K.root, q.id, 0, set, r.s === 6 ? [0, 3, 1, 2] : [0, 2, 3, 1], 22).filter(function (sh) { return sh.notes[0].f === r.f; });
        return l.length ? l[0].notes : null;
      }
      var cardOf = insts.map(function (it) { var c = compact(it), nt = c || it.notes, r = rootOf(nt); return { notes: nt, key: r.s + '-' + r.f, rs: r.s, rf: r.f, compact: !!c, shape: it.shape }; });
      var anyC = cardOf.some(function (c) { return c.compact; }), pool = anyC ? cardOf.filter(function (c) { return c.compact; }) : cardOf;
      var keys = []; pool.forEach(function (c) { if (keys.indexOf(c.key) < 0) keys.push(c.key); });
      var cur = cardOf[K.pos];
      if (anyC && !cur.compact) { var bd = 1e9; pool.forEach(function (c) { var dd = Math.abs(c.rf - cur.rf) + (c.rs === cur.rs ? 0 : 3); if (dd < bd) { bd = dd; cur = c; } }); }
      var ci = keys.indexOf(cur.key), rs = cur.rs;
      var names = {};
      cur.notes.forEach(function (n) { var pc = (K.root + n.iv) % 12; names[n.iv] = nm[pc] || spell(root.sym, n.iv, labelOf(q, n.iv)); });
      var vkey = cur.notes.map(function (n) { return n.s + '-' + n.f; }).join(',');
      if (window.__vkey !== vkey) { if (ipPlay) pararTudo(); window.__vkey = vkey; }
      chordVoice = cur.notes; $('c-ipick').hidden = false;
      /* as notas do desenho aparecem no braço em outra cor (a complementar no círculo cromático) */
      Object.keys(pos).forEach(function (k) { pos[k].g.classList.remove('vc'); });
      cur.notes.forEach(function (n) {
        var key = n.s + '-' + n.f, pp = pos[key], pc = pcAt(n.s, n.f), rr = byPc[pc];
        if (!pp || !rr) return;
        if (!pp.g.classList.contains('sel')) setPos(key, 'pos sel' + (rr.semis % 12 === 0 ? ' isroot' : '') + (K.nota != null && K.nota !== pc ? ' apaga' : ''), S.label === 'iv' ? rr.label : nm[pc]);
        pp.g.classList.add('vc');
      });
      var d = chordSvg(cur.notes, q, names), card = hx('div', 'dcard kshape');
      var play = hx('button', 'kshape-d'); play.type = 'button'; play.setAttribute('aria-label', 'Ouvir ' + chordName + ' com a tônica na ' + rs + 'ª corda');
      play.appendChild(d.svg); play.addEventListener('click', function () { dictStrum(cur.notes); });
      var side = hx('div', 'kshape-s'), cap = hx('div', 'dcap');
      cap.appendChild(hx('b', '', chordName + ' · tônica na ' + rs + 'ª corda'));
      cap.appendChild(hx('span', '', (d.start > 1 ? 'casa ' + d.start : 'posição aberta') + (cur.compact ? ' · 4 notas' : '')));
      cap.appendChild(hx('span', 'kshape-h', 'Toque no desenho para ouvir'));
      side.appendChild(cap);
      if (keys.length > 1) {
        var nav = hx('div', 'kshape-n');
        [['‹', -1, 'Forma anterior'], ['›', 1, 'Próxima forma']].forEach(function (x, i) {
          var b = hx('button', 'kshape-b', x[0]); b.type = 'button'; b.setAttribute('aria-label', x[2]);
          b.addEventListener('click', function () {
            var key = keys[(ci + x[1] + keys.length) % keys.length];
            for (var j = 0; j < cardOf.length; j++) if (cardOf[j].key === key && (!anyC || cardOf[j].compact)) { K.pos = j; break; }
            render(true);
          });
          if (i === 1) nav.appendChild(hx('span', 'kshape-c', (ci + 1) + ' de ' + keys.length));
          nav.appendChild(b);
        });
        side.appendChild(nav);
      }
      card.appendChild(play); card.appendChild(side);
      reguaSetas(insts, K.view === 'bloco' ? K.pos : null, function (i) { K.pos = i; K.view = 'bloco'; });
      var tog = hx('button', 'b kshape-t'); tog.type = 'button';
      function lab() { tog.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3h10v10H3zM6.300 3v10M9.700 3v10M3 6.300h10M3 9.700h10"/></svg><span>' + (K.shp ? 'Esconder o desenho' : 'Ver o desenho do acorde') + '</span>'; tog.setAttribute('aria-expanded', String(!!K.shp)); }
      tog.addEventListener('click', function () { K.shp = !K.shp; shp.classList.toggle('open', !!K.shp); lab(); fit(); });
      lab(); shp.classList.toggle('open', !!K.shp);
      shp.appendChild(tog); shp.appendChild(card); shp.hidden = false; fit();
    })();

    (function () {
      var box = $('k-study'); if (!window.PlanBase) return;
      PlanBase.chord(K.root, q.sfx, q.iv); if (PlanBase.playing()) PlanBase.swap('cs');
      var nome = function (r) { return ptName(nm[r.pc]); };
      var tom = an.rows.filter(function (r) { return r.semis % 12 === 0; })[0], ter = an.rows.filter(function (r) { return r.kind === 'chord' && /^b?3$/.test(r.label); })[0];
      var cor = an.rows.filter(function (r) { return r.col; })[0] || an.rows.filter(function (r) { return r.kind === 'tension'; })[0];
      var cores = an.rows.filter(function (r) { return r.col; }).map(nome);
      box.innerHTML = '<span class="lbl">Praticar</span><div class="kst"><div class="kst-b"></div><ol class="kst-p mbar-passos"><li>Ligue a base</li><li>Sole com ' + sc.name + '</li><li>Descanse no <b>' + nome(tom) + '</b>' + (ter ? ' ou no ' + nome(ter) : '') + '</li></ol>' + (cor ? '<p class="mbar-key"><span>' + (cor.col ? (cores.length > 1 ? 'A cor vem de ' + cores.slice(0, -1).join(', ') + ' e ' + cores[cores.length - 1] : 'A cor vem do ' + nome(cor)) + ': toque e volte ao ' + nome(tom) : 'Para dar cor, sustente o ' + nome(cor) + ' (tensão)') + '</span></p>' : '') + '</div>';
      box.dataset.chord = chordName;
      var bb = PlanBase.btn('cs'); bb.tabIndex = -1; box.querySelector('.kst-b').appendChild(bb);
      csSom();
    })();
    $('k-title').textContent = sc.name + ' de ' + ptName(root.sym) + ' sobre ' + chordName;
    var org = originText(sc, K.root, root.sym);
    $('k-uso').textContent = it.use;
    $('k-sub').innerHTML = '<div><dt>' + icn('tag') + 'Função típica</dt><dd>' + cs.fn + '</dd></div>' + (org ? '<div><dt>' + icn('cycle') + 'Origem</dt><dd>' + org + '</dd></div>' : '');
    var falta = an.missing.length ? 'A escala não tem a ' + an.missing.map(function (m) { var l = labelOf(q, m); return /^\d+$/.test(l) ? l + 'ª' : l; }).join(' nem a ') + ' do acorde. Quem toca o acorde cobre essa nota.' : '';
    $('k-falta').textContent = falta; $('k-falta').hidden = !falta;
    var st = $('k-steps'); st.textContent = '';
    ['Veja a função do acorde no tom.',
     'Escolha uma escala que contenha todas as notas do acorde.',
     'Marque as notas meio tom acima de uma nota do acorde: são as notas a evitar.',
     'Use as tensões para dar cor e pouse nas notas do acorde nos tempos fortes.'].forEach(function (t) { var li = document.createElement('li'); li.textContent = t; st.appendChild(li); });

    $('hint').textContent = '';
    $('cs-leg').innerHTML = '<span class="kleg"><span><i class="r"></i>Tônica</span><span><i class="c"></i>Nota do acorde</span>' + (an.rows.some(function (r) { return r.kind === 'tension' && !r.col; }) ? '<span><i class="t"></i>Tensão</span>' : '') + (an.rows.some(function (r) { return r.col; }) ? '<span><i class="t cor"></i>Cor do modo</span>' : '') + (an.rows.some(function (r) { return r.kind === 'avoid'; }) ? '<span><i class="a"></i>Evitar</span>' : '') + ($('k-shape').hidden ? '' : '<span><i class="f"></i>Desenho do ' + chordName + '</span>') + '</span>';
    svg.setAttribute('aria-label', 'Braço da guitarra com ' + sc.name + ' sobre ' + chordName);
  }

  /* ---------- progressões ---------- */
  var PROGS = [
    { id: 'maj251', grp: 'jazz', name: 'ii–V–I maior', chords: [{ r: 'ii', off: 2, q: 'm7' }, { r: 'V', off: 7, q: '7' }, { r: 'I', off: 0, q: 'maj7' }],
      how: ['É a cadência mais importante do jazz: o ii prepara, o V cria tensão e o I resolve. As raízes descem de quinta em quinta.',
            'O segredo está nas vozes internas. Em Dó: a 7ª do Dm7 (C) desce meio tom e vira a 3ª do G7 (B); a 7ª do G7 (F) desce meio tom e vira a 3ª do Cmaj7 (E).'],
      tip: 'Toque a progressão sempre ligando as notas por perto, sem pular de forma em forma.',
      songs: [['Autumn Leaves', 'Cm7 – F7 – Bbmaj7 abre a música (tom de Sib maior).'], ['Tune Up (Miles Davis)', 'Série de ii–V–I passando por tons diferentes.'], ['Satin Doll (Duke Ellington)', 'Começa com ii–V, em sequência.'], ['Lady Bird (Tadd Dameron)', 'Também é feita de ii–V–I.']] },
    { id: 'min251', grp: 'jazz', name: 'ii–V–i menor', chords: [{ r: 'iiø', off: 2, q: 'm7b5' }, { r: 'V', off: 7, q: '7' }, { r: 'i', off: 0, q: 'm7' }],
      how: ['Aqui o ii é meio-diminuto (m7b5) e o resolve num acorde menor. Soa mais escuro e dramático que o maior.',
            'O V costuma ganhar tensões alteradas (b9, #9, b13), mas a base é a mesma: as notas-guia caminham por semitons até o i.'],
      tip: 'Troque o acorde final por m6 ou m(7M) para ouvir cores diferentes de resolução.',
      songs: [['Autumn Leaves', 'Am7(b5) – D7 – Gm no segundo trecho (Sol menor).'], ['Blue Bossa (Kenny Dorham)', 'Dm7(b5) – G7 – Cm fecham a frase.']] },
    { id: 'turn', grp: 'jazz', name: 'Turnaround I–VI–ii–V', chords: [{ r: 'I', off: 0, q: 'maj7' }, { r: 'VI7', off: 9, q: '7' }, { r: 'ii', off: 2, q: 'm7' }, { r: 'V', off: 7, q: '7' }],
      how: ['O turnaround traz a harmonia de volta ao início. O VI vira dominante (A7 em C), que puxa para o ii; o ii puxa o V; o V puxa o I.',
            'É uma cadeia de quintas descendo: A7 → Dm7 → G7 → Cmaj7. Cada acorde tem vontade de resolver no seguinte.'],
      tip: 'No fim de um blues ou de uma música, use esses dois compassos para voltar ao começo com movimento.',
      songs: [['I Got Rhythm (George Gershwin)', 'As seções A são I–vi–ii–V repetido: os "rhythm changes".'], ['Blues de jazz', 'Os dois últimos compassos costumam ser um turnaround I–VI–ii–V.']] },
    { id: 'tri', grp: 'jazz', name: 'ii–bII7–I (trítono)', chords: [{ r: 'ii', off: 2, q: 'm7' }, { r: 'bII7', off: 1, q: '7' }, { r: 'I', off: 0, q: 'maj7' }],
      how: ['O bII7 é a substituição de trítono do V7: o Db7 no lugar do G7. Os dois dividem a 3ª e a 7ª (B e F, escritos como Cb e F no Db7).',
            'A diferença é o baixo: em vez de cair uma quinta, ele desce meio tom até o I. Fica um movimento cromático e mais suave.'],
      tip: 'Compare com o ii–V–I: as notas-guia são as mesmas, só a raiz muda.',
      songs: [['The Girl from Ipanema (Jobim)', 'Usa a substituição de trítono num ponto marcante da harmonia.'], ['Body and Soul (Johnny Green)', 'Exemplo clássico citado em livros de harmonia.'], ['Satin Doll (Duke Ellington)', 'No fim da frase A, o ii–V ganha a substituição.']] },
    { id: 'leaves', grp: 'jazz', name: 'Trecho de Autumn Leaves', chords: [{ r: 'ii', off: 2, q: 'm7' }, { r: 'V', off: 7, q: '7' }, { r: 'I', off: 0, q: 'maj7' }, { r: 'IV', off: 5, q: 'maj7' }, { r: 'iiø/vi', off: 11, q: 'm7b5' }, { r: 'V/vi', off: 4, q: '7' }, { r: 'vi', off: 9, q: 'm6' }],
      how: ['A música alterna um ii–V–I no tom maior com um ii–V–i no tom menor relativo. A tônica escolhida aqui é a do tom maior (em Sib: Cm7 – F7 – Bbmaj7 – Ebmaj7 – Am7(b5) – D7 – Gm).',
            'O IV maior (Ebmaj7) é a ponte: ele leva do tom maior ao ii–V do menor relativo.'],
      tip: 'Experimente em Sib para tocar no tom original.',
      songs: [['Autumn Leaves (Joseph Kosma)', 'Quase toda a música é formada por ii–V–I maiores e menores.']] },
    { id: 'rhythm', grp: 'jazz', name: 'Rhythm Changes (I–vi–ii–V)', chords: [{ r: 'I', off: 0, q: 'maj7' }, { r: 'vi', off: 9, q: 'm7' }, { r: 'ii', off: 2, q: 'm7' }, { r: 'V', off: 7, q: '7' }],
      how: ['É a base das seções A de "I Got Rhythm": Imaj7 – vi7 – ii7 – V7, ou seja, Cmaj7 – Am7 – Dm7 – G7. Vem direto do I–vi–IV–V do pop, com sétimas e com o ii7 no lugar do IV.',
            'O ii7 faz o mesmo papel do IV (preparar o V), só que com mais força: Dm7 e F compartilham quase todas as notas. As raízes caminham C – A – D – G, quase sempre por quartas e quintas.'],
      tip: 'Repita o ciclo duas vezes e toque a mesma sequência em outros tons. Ela é a estrutura de dezenas de standards.',
      songs: [['I Got Rhythm (George Gershwin)', 'Dá nome aos "rhythm changes", que usam essa sequência nas seções A.'], ['Oleo (Sonny Rollins)', 'Standard de bebop feito sobre a harmonia de I Got Rhythm.'], ['Anthropology (Charlie Parker e Dizzy Gillespie)', 'Outro clássico do bebop sobre rhythm changes.']] },
    { id: 'jblues', grp: 'jazz', name: 'Blues de jazz (com ii–V)', chords: [{ r: 'I7', off: 0, q: '7' }, { r: 'IV7', off: 5, q: '7' }, { r: 'I7', off: 0, q: '7' }, { r: 'v7', off: 7, q: 'm7' }, { r: 'I7', off: 0, q: '7' }, { r: 'IV7', off: 5, q: '7' }, { r: 'I7', off: 0, q: '7' }, { r: 'iiiø', off: 4, q: 'm7b5' }, { r: 'VI7', off: 9, q: '7' }, { r: 'ii7', off: 2, q: 'm7' }, { r: 'V7', off: 7, q: '7' }, { r: 'I7', off: 0, q: '7' }, { r: 'ii7', off: 2, q: 'm7' }, { r: 'V7', off: 7, q: '7' }],
      how: ['Parte do blues de 12 compassos (I7 – IV7 – I7) e insere cadências ii–V no meio. Em Dó: C7 – F7 – C7 – Gm7 C7 – F7 – C7 – Em7(b5) A7 – Dm7 G7 – C7 – Dm7 G7.',
            'Aqui cada card é um acorde, não um compasso: Gm7 e C7 dividem o compasso 4, e Em7(b5) com A7 dividem o 8. Os pares ii–V empurram o blues para o IV, para o vi e de volta ao I.'],
      tip: 'Toque os pares Dm7 – G7 e Em7(b5) – A7 como ii–V isolados. Cada um leva a um alvo (C7 e Dm7).',
      songs: [['Billie’s Bounce (Charlie Parker)', 'Blues de bebop, com cadências ii–V dentro do blues.'], ['Blues for Alice (Charlie Parker)', 'Famoso por ter uma sequência de ii–V descendo ao longo do blues.'], ['Au Privave (Charlie Parker)', 'Mais um blues de jazz de Parker.']] },
    { id: 'pj1645', grp: 'ponte', name: 'I–vi–IV–V → Imaj7–vi7–ii7–V7', chords: [{ r: 'Imaj7', off: 0, q: 'maj7' }, { r: 'vi7', off: 9, q: 'm7' }, { r: 'ii7', off: 2, q: 'm7' }, { r: 'V7', off: 7, q: '7' }],
      how: ['Versão jazz de C – Am – F – G: Cmaj7 – Am7 – Dm7 – G7. As tríades viram tétrades, e o IV (F) cede lugar ao ii7 (Dm7), que cumpre a mesma função de preparar o V.',
            'Na guitarra, o que muda é a forma: em vez de acordes abertos ou com pestana, use formas em drop 2 ou drop 3, em quatro cordas, e deixe as vozes caminharem por semitons.'],
      tip: 'Alterne com a progressão pop I–vi–IV–V. Ouça como o ii7 soa como o IV com mais cor.',
      songs: [['Blue Moon', 'Clássico que mostra o ciclo I–vi–ii–V em versões jazzísticas.'], ['Heart and Soul', 'Música simples feita sobre I–vi–IV–V; dá para reharmonizar com sétimas.']] },
    { id: 'pj1564', grp: 'ponte', name: 'I–V–vi–IV → Imaj7–V/vi–vi7–IVmaj7', chords: [{ r: 'Imaj7', off: 0, q: 'maj7' }, { r: 'V/vi', off: 4, q: '7' }, { r: 'vi7', off: 9, q: 'm7' }, { r: 'IVmaj7', off: 5, q: 'maj7' }],
      how: ['Versão jazz de C – G – Am – F: Cmaj7 – E7 – Am7 – Fmaj7. O G vira E7, o dominante secundário (V/vi) que prepara o Am7 com mais tensão.',
            'O E7 tem a nota G# (3ª), que sobe meio tom até o A do Am7. Esse movimento cromático é o que dá o "sabor" jazz.'],
      tip: 'Compare o G do pop com o E7: as duas versões chegam no vi, mas só o E7 tem o G# puxando para o A.',
      songs: [['Ciclos com dominantes secundários', 'Muito usados em jazz, bossa nova e neo-soul para preparar um acorde menor.']] },
    { id: 'pj145', grp: 'ponte', name: 'I–IV–V → I7–IV7–ii7–V7–I7', chords: [{ r: 'I7', off: 0, q: '7' }, { r: 'IV7', off: 5, q: '7' }, { r: 'ii7', off: 2, q: 'm7' }, { r: 'V7', off: 7, q: '7' }, { r: 'I7', off: 0, q: '7' }],
      how: ['Versão jazz de C – F – G: C7 – F7 – Dm7 – G7 – C7. Os acordes viram dominantes (C7, F7) e o ii–V (Dm7 – G7) entra antes da resolução.',
            'É a estrutura do blues sofisticado: o I7 e o IV7 têm cor de blues, e o ii–V final traz o movimento do jazz.'],
      tip: 'Troque o V7 final por G7(b9) ou G7alt para sentir a tensão antes de voltar ao C7.',
      songs: [['Blues de jazz', 'Essa ideia está na base dos blues de jazz de 12 compassos.']] },
    { id: 'p145', grp: 'pop', name: 'I–IV–V', chords: [{ r: 'I', off: 0, q: 'maj' }, { r: 'IV', off: 5, q: 'maj' }, { r: 'V', off: 7, q: 'maj' }],
      how: ['São os três acordes principais de um tom: o I é o repouso, o IV afasta e o V cria a tensão que pede a volta ao I. Em Dó: C – F – G.',
            'É a base do rock, do blues e do country, e hoje aparece também no pop. Em um tom qualquer, basta contar: I, IV e V.'],
      tip: 'Troque o V por V7 (G7 em Dó) para reforçar a volta ao I. Os acordes ficam bem próximos no braço, então use a mesma região.',
      songs: [['Twist and Shout', 'Citada entre os exemplos clássicos de I–IV–V.'], ['La Bamba (Ritchie Valens)', 'Três acordes, na mesma lógica.'], ['Louie Louie (The Kingsmen)', 'Clássico do rock de garagem feito com I–IV–V.'], ['Wild Thing (The Troggs)', 'Mais um exemplo básico do rock.']] },
    { id: 'p1564', grp: 'pop', name: 'I–V–vi–IV', chords: [{ r: 'I', off: 0, q: 'maj' }, { r: 'V', off: 7, q: 'maj' }, { r: 'vi', off: 9, q: 'min' }, { r: 'IV', off: 5, q: 'maj' }],
      how: ['É a famosa progressão de quatro acordes do pop. Em Dó: C – G – Am – F. O vi (Am) dá um toque de melancolia, e o IV prepara a volta ao I.',
            'Existem milhares de músicas assim. Uma mesma harmonia sustenta melodias bem diferentes.'],
      tip: 'Tente tocar o mesmo ciclo começando em outro acorde. Vira a próxima progressão da lista.',
      songs: [['Let It Be (The Beatles)', 'Exemplo clássico, citado em guias de progressões.'], ['With or Without You (U2)', 'Também citada como exemplo do ciclo.'], ['Demons (Imagine Dragons)', 'Listada com I–V–vi–IV.'], ['Dammit (Blink-182)', 'Exemplo do pop-punk, em Dó.']] },
    { id: 'p6415', grp: 'pop', name: 'vi–IV–I–V', chords: [{ r: 'vi', off: 9, q: 'min' }, { r: 'IV', off: 5, q: 'maj' }, { r: 'I', off: 0, q: 'maj' }, { r: 'V', off: 7, q: 'maj' }],
      how: ['Os mesmos quatro acordes do ciclo anterior, só que começando pelo vi. Em Dó: Am – F – C – G. Por começar no menor, soa mais sombrio.',
            'Muita gente chama de versão pessimista. Compare com a I–V–vi–IV: as formas são as mesmas, só a ordem muda.'],
      tip: 'Cuidado com a tônica: aqui você escolheu o tom maior (I), então o primeiro acorde é o vi dele.',
      songs: [['Despacito (Luis Fonsi)', 'Em Si menor, com vi–IV–I–V.'], ['Drive By (Train)', 'O verso usa vi–IV–I–V; o refrão muda a ordem.']] },
    { id: 'p1645', grp: 'pop', name: 'I–vi–IV–V', chords: [{ r: 'I', off: 0, q: 'maj' }, { r: 'vi', off: 9, q: 'min' }, { r: 'IV', off: 5, q: 'maj' }, { r: 'V', off: 7, q: 'maj' }],
      how: ['É a progressão dos anos 50, conhecida como "changes de Stand By Me" ou doo-wop. Em Dó: C – Am – F – G.',
            'Ela anda por graus: do I ao vi, do vi ao IV, e fecha no V, que puxa de volta ao I. Soa nostálgica e romântica.'],
      tip: 'Mantenha o ritmo em colcheias ou em arpejo para soar como baladas antigas.',
      songs: [['Stand By Me (Ben E. King)', 'Dá nome aos "Stand By Me changes".'], ['Last Kiss (J. Frank Wilson)', 'Exemplo clássico da progressão.'], ['Blue Moon', 'Citada nas listas de I–vi–IV–V.'], ['Crocodile Rock (Elton John, 1972)', 'Exemplo de uso no rock.']] },
    { id: 'p12', grp: 'blues', name: 'Blues de 12 compassos', chords: [{ r: 'I7', off: 0, q: '7' }, { r: 'I7', off: 0, q: '7' }, { r: 'I7', off: 0, q: '7' }, { r: 'I7', off: 0, q: '7' }, { r: 'IV7', off: 5, q: '7' }, { r: 'IV7', off: 5, q: '7' }, { r: 'I7', off: 0, q: '7' }, { r: 'I7', off: 0, q: '7' }, { r: 'V7', off: 7, q: '7' }, { r: 'IV7', off: 5, q: '7' }, { r: 'I7', off: 0, q: '7' }, { r: 'I7', off: 0, q: '7' }],
      how: ['Cada card é um compasso. São quatro no I, dois no IV, dois no I, um no V, um no IV e dois no I. Em Dó: C7 (4) – F7 (2) – C7 (2) – G7 – F7 – C7 (2).',
            'É uma variação da I–IV–V com acordes dominantes. Os blues usam o I7, IV7 e V7, e dá para improvisar a escala de blues por cima.'],
      tip: 'Variações comuns: IV7 já no compasso 2 (quick change) e V7 no último compasso para voltar ao começo.',
      songs: [['Kiss (Prince & The Revolution)', 'Usa a estrutura do blues de 12 compassos em estilo pop leve.']] }
  ];
  var PROG_BY_ID = {}; PROGS.forEach(function (p) { PROG_BY_ID[p.id] = p; });
  var progTimer = null, vcache = {};

  buildSeg('g-proot', rootItems, function (id) { S.p.root = +id; S.p.step = 0; render(true); });
  var GRPS = [{ id: 'jazz', text: 'Jazz' }, { id: 'pop', text: 'Pop e rock' }, { id: 'blues', text: 'Blues' }, { id: 'ponte', text: 'Pop → Jazz' }];
  S.p.ptab = GRPS.filter(function (g) { return g.id === S.p.grp; })[0].text;
  var pTabsSync = mkTabs('g-pid', GRPS.map(function (g) {
    return { cap: g.text, items: PROGS.filter(function (p) { return p.grp === g.id; }).map(function (p) { return { id: p.id, text: p.name }; }) };
  }), S.p, 'ptab', function () { return S.p.id; }, function (id) { S.p.id = id; S.p.grp = PROG_BY_ID[id].grp; S.p.step = 0; csShow('', 'p'); render(true); $('p-tq').focus({ preventScroll: true }); });
  [['block', 'Em bloco', 'M4 3.500h8M4 8h8M4 12.500h8', 'aco'], ['arp', 'Dedilhado', 'M2 12.500l3-3M6.500 9l3-3M11 5.500l3-3', 'arp'], ['pop', 'Batida pop', 'M3 3v10M6.300 7v6M9.700 3v10M13 7v6', 'tem'], ['shuffle', 'Shuffle blues', 'M2 9c2-6 4-6 6 0s4 6 6 0', 'bas']].forEach(function (x) {
    var b = document.createElement('button'); b.type = 'button'; b.dataset.id = x[0]; b.className = 'k-' + x[3];
    b.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + x[2] + '"/></svg><span>' + x[1] + '</span>';
    b.addEventListener('click', function () { S.p.rhythm = x[0]; render(); if (S.p.playing) playCurrent(); }); $('g-prhythm').appendChild(b);
  });
  function opcoes(id, l, fn) { var s = $(id); s.textContent = ''; l.forEach(function (x) { var o = document.createElement('option'); o.value = x[0]; o.textContent = x[1]; if (x[2]) o.title = x[2]; s.appendChild(o); }); if (fn) s.addEventListener('change', function () { fn(s.value); }); }
  try { S.p.pad = ['pad', 'organ', 'synth', 'choir', 'bell'].indexOf(localStorage.getItem('fretta_ppad')) >= 0 ? localStorage.getItem('fretta_ppad') : ''; } catch (e) { S.p.pad = ''; }
  opcoes('p-pad', [['', 'Sem fundo'], ['pad', 'Cordas'], ['organ', 'Órgão'], ['synth', 'Synth suave'], ['choir', 'Coral'], ['bell', 'Sino']], function (id) {
    S.p.pad = id; try { localStorage.setItem('fretta_ppad', id); } catch (e) { /* ok */ } if (id) sampWarm(id);
    if (!id) drPadStop(); else if (S.p.playing) { drPadStop(); playCurrent(); }
  });
  $('p-pad').value = S.p.pad;
  opcoes('p-bass', [[0, 'Baixo automático'], [6, 'Baixo na 6ª corda'], [5, 'Baixo na 5ª corda'], [4, 'Baixo na 4ª corda']], function (v) { S.p.bass = +v; render(true); });
  opcoes('p-vel', [[2600, 'Lenta'], [1800, 'Normal'], [1100, 'Rápida']], function (v) { S.p.speed = +v; if (S.p.playing) startProg(); render(); });
  $('p-vs').addEventListener('change', function () { S.p.vs = this.value; render(true); if (S.p.playing) playCurrent(); });
  [['p-guiasw', 'guia'], ['p-lig', 'lig'], ['p-sound', 'sound'], ['p-click', 'click']].forEach(function (x) { $(x[0]).addEventListener('click', function () { S.p[x[1]] = !S.p[x[1]]; render(); }); });

  /* ritmos: [posição em tempos (0–4), tipo, força]. d = palhetada para baixo, u = para cima (3 cordas agudas), n:i = nota i do acorde */
  var RHYTHMS = {
    block: [[0, 'd', 1]],
    arp: [[0, 0, 1], [0.5, 1, .7], [1, 2, .75], [1.5, 3, .7], [2, 2, .8], [2.5, 1, .7], [3, 2, .75], [3.5, 1, .7]],
    pop: [[0, 'd', 1], [1, 'd', .8], [1.5, 'u', .6], [2.5, 'u', .6], [3, 'd', .9], [3.5, 'u', .6]],
    shuffle: [[0, 'd', 1], [0.667, 'u', .5], [1, 'd', .8], [1.667, 'u', .5], [2, 'd', .9], [2.667, 'u', .5], [3, 'd', .8], [3.667, 'u', .5]]
  };
  var hitT = [];
  function clearHits() { hitT.forEach(clearTimeout); hitT = []; }
  /* iOS: trata o som como música (toca mesmo com a chave de silencioso) */
  function audioSess(t) { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) { /* ok */ } }
  /* reforço de grave para alto-falante pequeno: tudo passa por um barramento; desligado, vai direto para a saída */
  var SPK = false;
  try { SPK = localStorage.getItem('fretta_spk') === '1'; } catch (e) { /* ok */ }
  function spkWire(c) {
    try {
      var real = c.destination, bus = c.createGain();
      Object.defineProperty(c, 'destination', { configurable: true, get: function () { return bus; } });
      c.__bus = bus; c.__real = real; spkRoute(c);
    } catch (e) { /* sem reforço neste navegador */ }
  }
  function spkChain(c) {
    if (c.__spk) return c.__spk;
    var f = function (type, hz, q, g) { var n = c.createBiquadFilter(); n.type = type; n.frequency.value = hz; n.Q.value = q || 0.7; if (g) n.gain.value = g; return n; };
    /* o que o falante não toca sai; no lugar entram harmônicos, que o ouvido lê como grave */
    var cut = f('highpass', 75), low = f('lowpass', 160), drive = c.createGain(), ws = c.createWaveShaper(), h1 = f('highpass', 140), h2 = f('lowpass', 1100), hg = c.createGain();
    var cur = new Float32Array(2048);
    for (var i = 0; i < 2048; i++) { var x = i / 1023.5 - 1; cur[i] = Math.tanh(2.2 * x) * 0.7 + Math.abs(x) * 0.45; }
    ws.curve = cur; ws.oversample = '2x'; drive.gain.value = 2.4; hg.gain.value = 0.6;
    var body = f('peaking', 220, 0.9, 3), pres = f('peaking', 2600, 0.8, 2), lim = c.createDynamicsCompressor();
    lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.16;
    var trim = c.createGain(); trim.gain.value = 1;
    cut.connect(body); low.connect(drive); drive.connect(ws); ws.connect(h1); h1.connect(h2); h2.connect(hg); hg.connect(body);
    body.connect(pres); pres.connect(lim); lim.connect(trim); trim.connect(c.__real);
    c.__spk = [cut, low];
    return c.__spk;
  }
  function spkRoute(c) {
    if (!c || !c.__bus) return;
    try {
      c.__bus.disconnect();
      if (SPK) spkChain(c).forEach(function (n) { c.__bus.connect(n); }); else c.__bus.connect(c.__real);
    } catch (e) { try { c.__bus.connect(c.__real); } catch (x) { /* ok */ } }
  }
  function spkPaint() { document.querySelectorAll('.spk-sw').forEach(function (b) { b.setAttribute('aria-pressed', String(SPK)); }); }
  function spkBtn() {
    var w = document.createElement('div'); w.className = 'spk-row';
    w.innerHTML = '<button type="button" class="b tgl sw spk-sw">Reforço de grave para alto-falante</button><p class="ohint">Para celular ou tablet sem fone. Desligue ao usar fone ou caixa de som. Vale só neste aparelho.</p>';
    var b = w.firstChild;
    b.addEventListener('click', function () {
      SPK = !SPK; try { localStorage.setItem('fretta_spk', SPK ? '1' : '0'); } catch (e) { /* ok */ }
      if (AC.c) spkRoute(AC.c);
      spkPaint();
    });
    b.setAttribute('aria-pressed', String(SPK));
    return w;
  }
  (function () { var h = document.getElementById('g-cadout'); if (h) h.parentNode.insertBefore(spkBtn(), h); })();
  /* placa de som: só pelo seletor do próprio navegador (selectAudioOutput); qualquer falha volta ao padrão */
  var AO = { id: '', name: '' };
  try { localStorage.removeItem('fretta_ao'); localStorage.removeItem('fretta_aoname'); AO.id = localStorage.getItem('fretta_ao2') || ''; AO.name = localStorage.getItem('fretta_ao2n') || ''; } catch (e) { /* ok */ }
  function aoSave() { try { if (AO.id) { localStorage.setItem('fretta_ao2', AO.id); localStorage.setItem('fretta_ao2n', AO.name); } else { localStorage.removeItem('fretta_ao2'); localStorage.removeItem('fretta_ao2n'); } } catch (e) { /* ok */ } }
  function aoSt(t) { var e = document.getElementById('ao-st'), n = document.getElementById('ao-name'); if (e) e.textContent = t || ''; if (n) n.textContent = AO.id ? (AO.name || 'escolhida') : 'padrão do sistema'; }
  function aoApply() {
    if (!AC.c || typeof AC.c.setSinkId !== 'function' || (!AO.id && !AC.c.__aoSet)) { aoSt(''); return; }
    if (AO.id) AC.c.__aoSet = true;
    AC.c.setSinkId(AO.id || '').then(function () { aoSt(''); })
      .catch(function () { AO.id = ''; AO.name = ''; aoSave(); AC.c.setSinkId('').catch(function () { /* ok */ }); aoSt('Não consegui usar essa placa; voltei ao padrão.'); });
  }
  (function () {
    var row = document.getElementById('ao-row'), pick = document.getElementById('ao-pick'), def = document.getElementById('ao-def');
    if (!row || !window.AudioContext || !AudioContext.prototype.setSinkId || !navigator.mediaDevices || !navigator.mediaDevices.selectAudioOutput) return;
    row.hidden = false; aoSt('');
    pick.addEventListener('click', function () {
      navigator.mediaDevices.selectAudioOutput().then(function (d) { if (!d || !d.deviceId) return; AO.id = d.deviceId; AO.name = d.label || 'escolhida'; aoSave(); ctxOk(); aoApply(); })
        .catch(function () { aoSt('Nenhuma placa foi escolhida.'); });
    });
    def.addEventListener('click', function () { AO.id = ''; AO.name = ''; aoSave(); ctxOk(); aoApply(); });
  })();
  /* nota da Progressões: usa o instrumento escolhido em "Som" (samples, sintetizado ou MIDI), como as outras abas */
  function tone(n, t, vel, dur) { pluck(OPENM2[n.s] + n.f, t, vel, dur, n.s); }
  function click(t, accent) {
    var o = AC.c.createOscillator(), g = AC.c.createGain();
    o.type = 'sine'; o.frequency.value = accent ? 1900 : 1300;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(accent ? 0.2 : 0.12, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    o.connect(g); g.connect(AC.c.destination); o.start(t); o.stop(t + 0.06);
  }
  /* toca um compasso (4 tempos) do acorde atual no ritmo escolhido e pulsa as notas no braço */
  function playBar(vo) {
    clearHits();
    var P = S.p, ev = RHYTHMS[P.rhythm] || RHYTHMS.block, beat = P.speed / 4000;
    var low = vo.notes.slice().sort(function (a, b) { return b.s - a.s; });
    var keys = low.map(function (m) { return m.s + '-' + m.f; });
    if (P.sound || P.click) {
      try {
        ctxOk();
        var t0 = AC.c.currentTime + 0.03;
        if (P.click) for (var b = 0; b < 4; b++) click(t0 + b * beat, b === 0);
        if (P.sound && P.pad) progPad(t0, P.speed / 1000);
        if (P.sound) ev.forEach(function (e) {
          var t = t0 + e[0] * beat, kind = e[1];
          if (kind === 'd') low.forEach(function (n, i) { tone(n, t + i * 0.018, e[2], 1.6); });
          else if (kind === 'u') low.slice(-3).reverse().forEach(function (n, i) { tone(n, t + i * 0.012, e[2], 0.9); });
          else tone(low[kind % low.length], t, e[2], 1.3);
        });
      } catch (err) { /* sem áudio disponível */ }
    }
    ev.forEach(function (e) {
      hitT.push(setTimeout(function () {
        var which = typeof e[1] === 'number' ? [keys[e[1] % keys.length]] : e[1] === 'u' ? keys.slice(-3) : keys;
        which.forEach(function (k) { var g = pos[k] && pos[k].g; if (!g) return; g.classList.remove('hit'); void g.getBoundingClientRect(); g.classList.add('hit'); });
      }, e[0] * beat * 1000));
    });
  }

  /* formas por tipo de acorde: tétrades em drop 2 / drop 3, tríades fechadas / abertas */
  var VFORMS = {
    4: { drop2: { seq: [0, 2, 3, 1], sets: STR_SETS[4], span: 17 }, drop3: { seq: [0, 3, 1, 2], sets: [[6, 4, 3, 2], [5, 3, 2, 1]], span: 20 } },
    3: { close: { seq: [0, 1, 2], sets: STR_SETS[3], span: 12 }, open: { seq: [0, 2, 1], sets: [[6, 4, 3], [5, 3, 2], [4, 2, 1]], span: 17 } }
  };
  dictRefresh();
  function vstyles(n) {
    var F = VFORMS[n], v = S.p.vs, k = Object.keys(F);
    if (v === 'drop2' || v === 'close') return [F[k[0]]];
    if (v === 'drop3' || v === 'open') return [F[k[1]]];
    return k.map(function (x) { return F[x]; });
  }
  /* escolhe, para a sequência toda, as formas de 4 notas com menos movimento entre acordes */
  function progVoicings(P, rootPc) {
    var bass = S.p.bass, key = P.id + ':' + rootPc + ':' + bass + ':' + S.p.vs;
    if (vcache[key]) return vcache[key];
    var cands = P.chords.map(function (c) {
      var pc = (rootPc + c.off) % 12, n = QUALITY_BY_ID[c.q].iv.length, all = [], pick = [];
      vstyles(n).forEach(function (vs) {
        for (var set = 0; set < vs.sets.length; set++) for (var inv = 0; inv < n; inv++) {
          inversionShapes(pc, c.q, inv, vs.sets[set], vs.seq, vs.span).forEach(function (sh) {
            var avg = sh.notes.reduce(function (a, m) { return a + m.f; }, 0) / sh.notes.length;
            var cd = { sh: sh, set: vs.sets[set][0], inv: inv, avg: avg };
            all.push(cd);
            /* corda escolhida: a fundamental fica no baixo, como nas formas E (6ª) e A (5ª) do CAGED */
            if (!bass || (vs.sets[set][0] === bass && inv === 0)) pick.push(cd);
          });
        }
      });
      return pick.length ? pick : all;
    });
    function unary(c) { return 0.3 * Math.abs(c.avg - 7) + (c.sh.hi > 13 ? 4 : 0); }
    function trans(a, b) {
      var d = 0, n = 0;
      a.sh.notes.forEach(function (x) { b.sh.notes.forEach(function (y) { if (x.s === y.s) { d += Math.abs(x.f - y.f); n++; } }); });
      return (n ? d / n : 6) + (a.set !== b.set ? 1.5 : 0);
    }
    var best = cands[0].map(function (c) { return { cost: unary(c), prev: -1 }; });
    var hist = [best];
    for (var i = 1; i < cands.length; i++) {
      var row = cands[i].map(function (c, j) {
        var bc = 1e9, bp = -1;
        cands[i - 1].forEach(function (p, k) { var v = hist[i - 1][k].cost + trans(p, c); if (v < bc) { bc = v; bp = k; } });
        return { cost: bc + unary(c), prev: bp };
      });
      hist.push(row);
    }
    var j = 0, last = hist[hist.length - 1];
    last.forEach(function (r, k) { if (r.cost < last[j].cost) j = k; });
    var res = [];
    for (var m = cands.length - 1; m >= 0; m--) { res[m] = cands[m][j]; j = hist[m][j].prev; }
    return (vcache[key] = res.map(function (r) { return r.sh; }));
  }

  function startProg() {
    stopTimer();
    S.p.playing = true;
    progTimer = setInterval(function () { var P = PROG_BY_ID[S.p.id]; S.p.step = (S.p.step + 1) % P.chords.length; render(true); playCurrent(); }, S.p.speed);
  }
  /* pad da progressão: o acorde da vez, seguro pelo compasso inteiro */
  function progPad(t, dur) {
    var P = S.p, Pr = PROG_BY_ID[P.id], c = Pr.chords[P.step]; if (!c) return;
    var ms = drChordNotes(((P.root + c.off) % 12) + ':' + c.q).map(function (m) { return m + 12; }), old = Au.inst, g = null;
    try { g = AC.c.createGain(); g.gain.value = 1; g.connect(auMus()); dPadG.push(g); if (dPadG.length > 24) dPadG.shift(); } catch (e) { g = null; }
    Au.inst = P.pad; Au.gate = g;
    try { ms.forEach(function (m, i) { pluckSite(m, t + i * 0.01, 0.34, dur * 1.02); }); } catch (e) { /* ok */ } finally { Au.inst = old; Au.gate = null; }
  }
  function stopTimer() { if (progTimer) { clearInterval(progTimer); progTimer = null; } }
  function stopProg() { stopTimer(); clearHits(); drPadStop(); S.p.playing = false; var b = $('p-play'); if (b) { b.textContent = 'Tocar'; b.classList.remove('on'); } }
  function playCurrent() {
    var P = PROG_BY_ID[S.p.id], vo = progVoicings(P, S.p.root)[S.p.step];
    playBar(vo);
  }
  $('p-play').addEventListener('click', function () {
    if (S.p.playing) { stopProg(); render(); } else { startProg(); render(true); playCurrent(); }
  });

  function renderProg(animate) {
    var Pp = S.p, P = PROG_BY_ID[Pp.id], n = P.chords.length;
    var pMin = P.chords.some(function (c) { return c.off % 12 === 0 && cadKind(c.q) === 'min'; }) && !P.chords.some(function (c) { return c.off % 12 === 0 && cadKind(c.q) !== 'min'; }), root = mkRoot(cadKeySym(Pp.root, pMin ? 'min' : 'maj'));
    if (Pp.step >= n) Pp.step = 0;
    var four0 = P.chords.some(function (c) { return QUALITY_BY_ID[c.q].iv.length === 4; });
    if (Pp.vs !== 'auto' && (four0 ? Pp.vs === 'close' || Pp.vs === 'open' : Pp.vs === 'drop2' || Pp.vs === 'drop3')) Pp.vs = 'auto';
    var vos = progVoicings(P, Pp.root);
    var cr = P.chords.map(function (c) { var pc = (Pp.root + c.off) % 12; return { pc: pc, r: degRoot(root.sym, pc, c.q), q: QUALITY_BY_ID[c.q], rn: c.r }; });
    var cur = cr[Pp.step], vo = vos[Pp.step], prev = Pp.step > 0 ? vos[Pp.step - 1] : (Pp.playing ? vos[n - 1] : null);
    var nameOf = function (c, iv) { return spell(c.r.sym, iv, labelOf(c.q, iv)); };

    var fnOf = function (c) { var d = ((c.pc - root.pc) % 12 + 12) % 12; return { 0: 'T', 4: 'T', 9: 'T', 2: 'S', 5: 'S', 7: 'D', 11: 'D', 1: 'D', 6: 'D' }[d] || 'S'; };
    var grau = function (c, iv) { return ['r', '3', '5', '7'][c.q.iv.indexOf(iv)] || 'x'; };
    var map = {}, prevMap = {};
    if (prev) prev.notes.forEach(function (m) { prevMap[m.s + '-' + m.f] = true; });
    var gt = cur.q.iv[3] !== undefined ? [cur.q.iv[1], cur.q.iv[3]] : [cur.q.iv[1]];
    vo.notes.forEach(function (m) { map[m.s + '-' + m.f] = m; });
    Object.keys(pos).forEach(function (key) {
      var m = map[key];
      if (m) {
        var cls = 'pos sel' + (m.iv === 0 ? ' isroot' : '') + (Pp.guia && gt.indexOf(m.iv) > -1 ? ' anchor' : '') + ' dg-' + grau(cur, m.iv);
        setPos(key, cls, S.label === 'iv' ? labelOf(cur.q, m.iv) : nameOf(cur, m.iv));
      } else if (Pp.lig && prevMap[key]) setPos(key, 'pos tone dim', '');
      else setPos(key, 'pos', '');
    });
    gTint.textContent = ''; gBars.textContent = '';
    if (Pp.lig && prev) {
      vo.notes.forEach(function (m) {
        prev.notes.forEach(function (o) {
          if (o.s === m.s && o.f !== m.f) el('line', { x1: cxOf(o.f), y1: YS[o.s], x2: cxOf(m.f), y2: YS[m.s], stroke: 'var(--ar-3)', 'stroke-width': 2.4, 'stroke-opacity': 0.7, 'stroke-dasharray': '4 4' }, gBars);
        });
      });
    }
    if (animate && prev && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      vo.notes.forEach(function (m) {
        prev.notes.forEach(function (o) {
          if (o.s !== m.s || o.f === m.f || !gGlide.animate) return;
          var c = el('circle', { cx: cxOf(m.f), cy: YS[m.s], r: 13, fill: 'var(--ar-3)', 'fill-opacity': 0.9 }, gGlide);
          var an = c.animate([{ transform: 'translateX(' + (cxOf(o.f) - cxOf(m.f)) + 'px)', opacity: 1 }, { transform: 'translateX(0)', opacity: 1, offset: 0.85 }, { transform: 'translateX(0)', opacity: 0 }], { duration: 480, easing: 'cubic-bezier(.3,.7,.2,1)' });
          an.onfinish = function () { if (c.parentNode) c.parentNode.removeChild(c); };
        });
      });
    }
    $('btn-open').hidden = true; $('posline').hidden = true;

    showChord({
      sym: cur.r.sym, sfx: cur.q.sfx, h: cur.q.h, animate: animate,
      pt: cur.rn + ' · ' + cur.r.pt + ' ' + cur.q.pt + ' · ' + (Pp.step + 1) + ' de ' + n,
      tones: vo.notes.slice().sort(function (a, b) { return b.s - a.s; }).map(function (m) { return { label: labelOf(cur.q, m.iv), name: nameOf(cur, m.iv) }; })
    });


    /* setas no braço: acorde anterior e próximo da progressão */
    neckNav(Pp.step, n, function (d) { stopProg(); Pp.step = (Pp.step + d + n) % n; render(true); playCurrent(); });

    var opts = four0 ? [['auto', 'Forma automática', 'Escolhe, entre drop 2 e drop 3, as formas com menos movimento'], ['drop2', 'Drop 2', 'Quatro cordas vizinhas: fundamental, 5ª, 7ª e 3ª'], ['drop3', 'Drop 3', 'Pula a 5ª corda ou a 4ª: fundamental, 7ª, 3ª e 5ª']]
      : [['auto', 'Forma automática', 'Escolhe entre fechada e aberta'], ['close', 'Forma fechada', 'Tríade em cordas vizinhas'], ['open', 'Forma aberta', 'Tríade com uma corda pulada: fundamental, 5ª e 3ª']];
    if ($('p-vs').dataset.n !== String(four0)) { opcoes('p-vs', opts); $('p-vs').dataset.n = String(four0); }
    $('p-vs').value = Pp.vs; $('p-vs').title = opts.filter(function (o) { return o[0] === Pp.vs; })[0][2]; $('p-bass').value = Pp.bass; $('p-vel').value = Pp.speed; $('p-pad').value = Pp.pad;
    var nms = {}; vo.notes.forEach(function (m) { nms[m.iv] = nameOf(cur, m.iv); }); chordVoice = vo.notes;
    cartaoAcorde($('p-shape'), vo.notes, cur.q, nms, cur.r.sym + cur.q.sfx, 'grau ' + cur.rn, (Pp.step + 1) + 'º de ' + n, null); $('p-shape').hidden = false;

    /* cartas dos acordes */
    var ul = $('p-cards'), focoP = ul.contains(document.activeElement); ul.textContent = ''; ul.style.setProperty('--n', n); ul.classList.toggle('longa', n > 8);
    cr.forEach(function (c, i) {
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'fn' + fnOf(c); b.setAttribute('aria-pressed', String(i === Pp.step));
      b.innerHTML = '<span class="rn"><i></i><span></span></span><span class="cn"></span>';
      b.querySelector('.rn span').textContent = c.rn;
      b.querySelector('.cn').textContent = c.r.sym + c.q.sfx;
      b.addEventListener('click', function () { stopProg(); Pp.step = i; render(true); playCurrent(); });
      li.appendChild(b); ul.appendChild(li);
    });
    if (focoP) ul.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    var FNT = { T: 'Repouso', S: 'Afasta', D: 'Tensão, pede volta' }; $('p-fn').innerHTML = ['T', 'S', 'D'].filter(function (k) { return cr.some(function (c) { return fnOf(c) === k; }); }).map(function (k) { return '<span class="fn' + k + '"><i></i>' + FNT[k] + '</span>'; }).join('');
    $('p-tq').querySelector('span').textContent = P.name;

    mark('g-prhythm', Pp.rhythm); mark('g-proot', Pp.root); rootNames('g-proot', function (pc) { return mkRoot(cadKeySym(pc, pMin ? 'min' : 'maj')); }); mark('g-pid', Pp.id); pTabsSync();
    [['p-guiasw', 'guia'], ['p-lig', 'lig'], ['p-sound', 'sound'], ['p-click', 'click']].forEach(function (x) { $(x[0]).setAttribute('aria-checked', String(!!Pp[x[1]])); });
    $('p-play').textContent = Pp.playing ? 'Pausar' : 'Tocar'; $('p-play').classList.toggle('on', Pp.playing);

    /* painel de detalhes */
    var body = $('p-como'); ['p-como', 'p-guia', 'p-songs'].forEach(function (x) { $(x).textContent = ''; });
    function add(tag, html, cls) { var e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; body.appendChild(e); return e; }
    var seq = cr.map(function (c) { return c.r.sym + c.q.sfx; }).join(' – ');
    var FNV = { T: 190, S: 75, D: 22 };
    (function () {
      var hues = [190, 250, 300], ics = ['note', 'loop', 'tag'];
      P.how.forEach(function (t, i) { var d = document.createElement('div'); d.innerHTML = tipRow(hues[i % 3], ics[i % 3], t); body.appendChild(d.firstChild); });
      add('div', '<span class="ic">' + icn('bulb') + '</span><p><b>Dica:</b> ' + P.tip + '</p>', 'callout');
    })();
    body = $('p-guia'); (function () {
      var tri = P.chords.some(function (c) { return QUALITY_BY_ID[c.q].iv[3] === undefined; });
      $('p-guia-t').textContent = tri ? 'Notas em comum entre os acordes' : 'Para onde cada nota vai: a 3ª e a 7ª de cada acorde';
      var gl = document.createElement('ul'); gl.className = 'gl';
      function mv(a, b) { var d = ((b - a) % 12 + 12) % 12; return d === 0 ? ['flat', 'fica no lugar'] : d === 11 ? ['down', 'desce meio tom'] : d === 10 ? ['down', 'desce um tom'] : d === 1 ? ['up', 'sobe meio tom'] : d === 2 ? ['up', 'sobe um tom'] : ['flat', 'salta']; }
      cr.forEach(function (c, i) {
        var li = document.createElement('li'), c7 = c.q.iv[3] !== undefined, fn = fnOf(c);
        li.className = 'gcard' + (i === Pp.step ? ' on' : ''); li.style.setProperty('--c', 'var(--f' + fn + ')');
        var h = '<div class="gh"><span class="cn">' + c.r.sym + c.q.sfx + '</span>' +
          '<span class="np g3"><em>3ª</em>' + nameOf(c, c.q.iv[1]) + '</span>' +
          (c7 ? '<span class="np g7"><em>7ª</em>' + nameOf(c, c.q.iv[3]) + '</span>' : '<span class="np g5"><em>5ª</em>' + nameOf(c, c.q.iv[2]) + '</span>') + '</div>';
        var nx = cr[(i + 1) % n];
        if (nx && !(P.chords.length > 4 && i >= n - 1)) {
          if (nx.pc === c.pc && nx.q === c.q) h += '<div class="mv">' + icn('flat') + '<span>O acorde se repete: <b>nada muda</b></span></div>';
          else if (c7 && nx.q.iv[3] !== undefined) {
            var s7 = (c.pc + c.q.iv[3]) % 12, s3n = (nx.pc + nx.q.iv[1]) % 12, s3 = (c.pc + c.q.iv[1]) % 12, s7n = (nx.pc + nx.q.iv[3]) % 12, m1 = mv(s7, s3n), m2 = mv(s3, s7n);
            h += '<div class="mv">' + icn(m1[0]) + '<span>7ª ' + nameOf(c, c.q.iv[3]) + ' → 3ª ' + nameOf(nx, nx.q.iv[1]) + ': <b>' + m1[1] + '</b></span></div>' +
                 '<div class="mv">' + icn(m2[0]) + '<span>3ª ' + nameOf(c, c.q.iv[1]) + ' → 7ª ' + nameOf(nx, nx.q.iv[3]) + ': <b>' + m2[1] + '</b></span></div>';
          } else {
            var nxPcs = nx.q.iv.map(function (v) { return (nx.pc + v) % 12; });
            var common = c.q.iv.filter(function (v) { return nxPcs.indexOf((c.pc + v) % 12) > -1; }).map(function (v) { return nameOf(c, v); });
            h += '<div class="mv">' + icn(common.length ? 'flat' : 'up') + '<span>Com ' + nx.r.sym + nx.q.sfx + ': ' + (common.length ? 'nota em comum <b>' + common.join(', ') + '</b> (pode ficar parada na mesma corda)' : 'nenhuma nota em comum') + '.</span></div>';
          }
        }
        li.innerHTML = h; gl.appendChild(li);
      });
      body.appendChild(gl);
    })();
    body = $('p-songs'); (function () {
      var sl = document.createElement('ul'); sl.className = 'sg';
      P.songs.forEach(function (x, i) {
        var li = document.createElement('li'); li.className = 'scard'; li.style.setProperty('--h', 'oklch(0.58 0.13 ' + [190, 250, 300, 25, 150, 75][i % 6] + ')');
        li.innerHTML = '<span class="ic">' + icn('note') + '</span><div><b></b><small></small></div>';
        li.querySelector('b').textContent = x[0]; li.querySelector('small').textContent = x[1]; sl.appendChild(li);
      });
      body.appendChild(sl);
      add('p', icn('info') + '<span>Procure essas músicas e acompanhe os acordes na trilha acima do braço. As harmonias variam entre gravações, então use como ponto de partida.</span>', 'nb');
    })();

    $('hint').textContent = '';
    svg.setAttribute('aria-label', 'Braço da guitarra com ' + cur.r.sym + cur.q.sfx + ', acorde ' + (Pp.step + 1) + ' de ' + n + ' da progressão ' + P.name);
    $('legend').textContent = '';
    $('p-leg').innerHTML = '<span class="kleg">' + cur.q.iv.map(function (iv, i) { return '<span><i class="dg-' + grau(cur, iv) + '"></i>' + ['Tônica', '3ª', '5ª', '7ª'][i] + '</span>'; }).join('') + (Pp.guia ? '<span><i class="dg-anel"></i>' + (cur.q.iv[3] !== undefined ? 'Notas-guia: 3ª e 7ª' : 'Nota-guia: a 3ª') + '</span>' : '') + (Pp.lig && prev ? '<span><i class="dg-resto"></i>De onde a nota veio</span>' : '') + '</span>';
  }

  function render(animate) {
    formaSai();
    if (hear.mode) hearStop();
    if (EST && !EST.meu) estPara('render');
    if (S.tab !== 'chords' && window.SEC_H && window.SEC_H[S.tab] !== undefined) document.body.style.setProperty('--tb', 'oklch(0.55 0.17 ' + window.SEC_H[S.tab] + ')'); else document.body.style.removeProperty('--tb');
    document.body.dataset.tab = S.tab; gGlide.textContent = '';
    if (S.tab !== 'scales') { $('posline').hidden = true; $('hint').textContent = ''; }
    if (S.tab !== 'scales') { $('tpanel').hidden = true; var vb = document.querySelector('.vi-badge'); if (vb) vb.remove(); }
    if (S.tab !== 'scales') $('ivbar').hidden = true;
    if (S.tab !== 'prog') $('pbar').hidden = true;
    if (S.tab === 'chords') renderChords(animate === true); else if (S.tab === 'inv') renderInv(animate === true); else if (S.tab === 'arp') renderArp(animate === true); else if (S.tab === 'cs') renderCs(animate === true); else if (S.tab === 'prog') renderProg(animate === true); else if (S.tab === 'met' || S.tab === 'plan' || S.tab === 'home') { /* sem braço */ } else if (S.tab === 'rit') ritSync(); else if (S.tab === 'ear') renderEar(); else if (S.tab === 'nt') renderNt(); else if (S.tab === 'dic') dictRefresh(); else renderScales(animate === true);
    var fgOk = S.tab === 'arp' && S.a.div && S.a.mod === 'caged' && !S.reg;
    mark('g-label', fgOk && S.a.fing ? '' : S.label);
    if (BT && S.tab === 'scales') BT.sync();
    handMark();
    seqSync();
    arpSync();
  }
  /* exercícios em tablatura (js/sequencias.js): só em telas largas */
  var SQT = null, SQA = null, seqDesenhos = null, seqLarga = window.matchMedia('(min-width: 960px)');
  seqLarga.addEventListener('change', function () { if (SQT || SQA) render(); });
  function seqPara() { [SQT, SQA].forEach(function (x) { if (x && x.tocando()) x.para(); }); }
  function seqSync() {
    if (!SQT) { if (S.tab !== 'scales' || !window.SeqTela || !$('s-seq')) return; SQT = window.SeqTela(seqPonte()); }
    if (S.tab !== 'scales' || !seqLarga.matches) { document.body.classList.remove('sq-dedos', 'sq-duplas'); SQT.sync(null); return; }
    var sc = SCALE_BY_ID[S.s.id], semis = sc.base || sc.semis, pcs = semis.map(function (x) { return (S.s.root + x) % 12; }), pl = S.s.div ? posEscala(pcs, S.s.root) : [], ext = estendida(pcs.length);
    /* da mais grave à mais aguda, sem repetir a altura */
    /* os desenhos de um tom, na ordem do braço */
    function desenhos(raiz) { var pl = posEscala(semis.map(function (x) { return (raiz + x) % 12; }), raiz); return reguaOrdem(pl).map(function (i) { var x = pl[i]; return { i: i, nome: x.shape ? 'Forma ' + x.shape : i + 1 + 'ª posição', lo: x.lo, hi: x.hi, cheio: x.full, raiz: raiz, notas: ordena(x.notes), corrida: ext ? corrida(x.notes) : null }; }); }
    /* no desenho estendido a mesma altura está em duas cordas: a segunda fica em u, e corrida traz as três notas de cada corda */
    function corrida(l) { return l.slice().sort(function (a, b) { return b.s - a.s || a.f - b.f; }).map(function (n) { return { s: n.s, f: n.f }; }); }
    function ordena(l) { var vis = {}, out = []; l.slice().sort(function (a, b) { return OPENM2[a.s] + a.f - OPENM2[b.s] - b.f || b.s - a.s; }).forEach(function (n) { var m = OPENM2[n.s] + n.f, x = { s: n.s, f: n.f }; if (!vis[m]) out.push(vis[m] = x); else if (ext) vis[m].u = x; }); return out; }
    seqDesenhos = desenhos; var todas = S.s.div ? desenhos(S.s.root) : [];
    var ns = pl[S.s.pos] ? ordena(pl[S.s.pos].notes).map(function (n) { var p = pos[n.s + '-' + n.f]; n.c = p.cls; n.x = p.txt; return n; }) : [];
    var modo = JSON.stringify([S.s.id, S.s.stack, S.s.overlay, S.s.avoid, S.label, S.fing, ext, S.s.div]);
    SQT.sync({ n: pcs.length, notas: ns, corrida: ext && pl[S.s.pos] ? corrida(pl[S.s.pos].notes) : null, pos: S.s.pos, raiz: S.s.root, todas: todas, modo: modo, base: modo + S.s.deg + JSON.stringify(todas) });
  }
  /* a mesma tablatura na aba Arpejos: as inversões da tríade do arpejo na tela, em cada grupo de três cordas vizinhas (grupos) e em cada par (duos).
     arpX vem do renderArp: a tônica e o tipo do arpejo, e a cor e o nome de cada nota (sempre em relação ao acorde de baixo) */
  var arpX = null, arpCtx = null, PARES = [[6, 5], [5, 4], [4, 3], [3, 2], [2, 1]];
  function arpSync() {
    if (!SQA) { if (S.tab !== 'arp' || !window.SeqTela || !$('a-seq')) return; SQA = window.SeqTela(arpPonte()); }
    if (S.tab !== 'arp' || !seqLarga.matches) { SQA.sync(null); return; }
    var X = arpX, tri = triadeDe(X.q), nome = X.sym + QUALITY_BY_ID[tri].sfx;
    function rotula(v) { v.meio = v.notas.reduce(function (a, n) { return a + n.f; }, 0) / 3; v.n = nome + (v.inv ? '/' + X.info[pcAt(v.notas[0].s, v.notas[0].f)].nt : ''); return v; }
    var grupos = STR_SETS[3].map(function (set) {
      var l = []; [0, 1, 2].forEach(function (inv) {
        inversionShapes(X.raiz, tri, inv, set).forEach(function (x) { l.push(rotula({ inv: inv, notas: x.notes.map(function (n) { return { s: n.s, f: n.f }; }) })); });
      });
      return l.sort(function (a, b) { return a.notas[0].f - b.notas[0].f; });
    }), duos = PARES.map(function (par) { return SeqMotor.duplas(X.raiz, QUALITY_BY_ID[tri].iv, par, MAX_FRET).map(rotula); });
    arpCtx = { n: 3, notas: [], todas: SeqMotor.regioes5(S.a.root), pos: 0, raiz: S.a.root, ra: X.raiz, modo: S.label + S.a.q, menor: terca3(S.a.q), exato: ['maj', 'maj7', 'min', 'm7'].indexOf(S.a.q) >= 0, tela: chRoot(S.a.root, S.a.q).sym + QUALITY_BY_ID[S.a.q].sfx, tri: tri, nome: nome, fora: X.q.iv.length > 3 ? X.nome : '', grupos: grupos, duos: duos, info: X.info, label: S.label };
    var w = S.a.div && arpWins(S.a.root, S.a.q, (OVERLAYS[S.a.q] || [])[S.a.ov] || null, S.a.mod)[S.a.pos];
    SQA.sync(arpCtx, w ? { k: S.a.mod + S.a.pos, casa: (w.lo + w.hi) / 2 } : null);
  }
  /* o acorde da tela é o I: com 3ª menor, o II-V-I é o do tom menor */
  function terca3(q) { return QUALITY_BY_ID[q].iv[1] === 3; }
  /* a tríade de dentro do acorde: tônica, 3ª e 5ª */
  function triadeDe(q) { return { '4,7': 'maj', '3,7': 'min', '3,6': 'dim', '4,8': 'aug' }[q.iv.slice(1, 3).join()]; }
  function arpPonte() {
    var B = seqPonte(), mudo = B.silencia, cor = {}, daNota = function (n, v) { return (v && v.info || arpX.info)[pcAt(n.s, n.f)]; };
    B.arp = true; B.cordas = STR_SETS[3]; B.pares = PARES;
    B.silencia = function () { csParaSom(); mudo(); };
    /* II-V-I do tom maior ou menor, conforme o acorde da tela: os três acordes e, em so, o arpejo que nasce na 3ª de cada um. info: cor, grau e nome de cada nota em relação ao acorde da harmonia.
       No menor, o V vem da menor harmônica: a 3ª dele é a sensível, e o arpejo que nasce nela é diminuto (com a b9). O m7(b5) do maior traria a 9ª, que não é do tom */
    B.cadencia = function (raiz) {
      var me = arpCtx.menor, sym = B.tom(raiz);
      return (me ? [[2, 'm7b5', 'II', 'S'], [7, '7', 'V', 'D', { off: 4, q: 'dim7' }], [0, 'm7', 'I', 'T']] : [[2, 'm7', 'II', 'S'], [7, '7', 'V', 'D'], [0, 'maj7', 'I', 'T']]).map(function (x) {
        var sc = SCALE_BY_ID[!me ? 'maj' : x[3] === 'D' ? 'harm' : 'nat'], nt = function (pc) { return scNm(sc, sym, pc); }, r = (raiz + x[0]) % 12, q = QUALITY_BY_ID[x[1]], o = x[4] || OVERLAYS[x[1]][0], oq = QUALITY_BY_ID[o.q], or = (r + o.off) % 12, info = {}, som = function (t, k) { return k.iv.map(function (v) { return (t + v) % 12; }); }, pcs = som(r, q), opcs = som(or, oq);
        pcs.concat(opcs).forEach(function (pc) { var k = pcs.indexOf(pc), l = relLabel(q, pc - r + 12); info[pc] = { cls: 'pos ' + (k < 0 ? 'ext' : 'sel') + (k ? '' : ' isroot') + ' dg-' + (['r', '3', '5', '7'][k] || 'x'), lab: l, nt: nt(pc) }; });
        return { r: r, q: x[1], gr: x[2], fn: x[3], n: rtPlain(nt(r)) + q.sfx, pcs: pcs, info: info, so: { pcs: opcs, n: rtPlain(nt(or)) + oq.sfx } };
      });
    };
    B.desenhos = SeqMotor.regioes5; B.tom = function (pc) { return scRoot(pc, arpCtx.menor ? 'nat' : 'maj').sym; };
    /* Maior ou Menor troca o acorde da tela, para o braço e o estudo dizerem a mesma coisa. A região fica */
    B.modo = function (menor) { if (arpCtx.menor === menor) return; S.a.q = menor ? 'm7' : 'maj7'; S.a.ov = -1; csShow('', 'a'); render(); };
    B.vai = function (i, raiz) { if (S.a.root === raiz) return; S.a.root = raiz; S.a.pos = 0; render(); };
    B.cifra = function (v) { return { r: arpCtx.ra, q: arpCtx.tri, n: v.n, fn: '', rot: v.inv ? INV_NAME[v.inv] : 'Fundamental' }; };
    B.pinta = function (n, a) { var x = daNota(n, a); return [x.cls + ' ac', S.label === 'iv' ? x.lab : x.nt]; };
    B.cores = function (on) { svg.classList.toggle('sem-tr', on); cor = {}; };
    /* o exercício passa por casas que o desenho da tela não mostra: a cor vem de uma bolinha de prova com a mesma classe */
    B.nota = function (n, todo, raiz, v) {
      var x = daNota(n, v), k = x.cls;
      if (!cor[k]) { var g = el('g', { 'class': x.cls }, svg), d = getComputedStyle(el('circle', { 'class': 'dot' }, g)), t = getComputedStyle(el('text', { 'class': 't' }, g)); cor[k] = { f: d.fill, s: d.stroke, t: t.fill }; g.remove(); }
      return { f: cor[k].f, s: cor[k].s, t: cor[k].t, nome: S.label === 'iv' ? 'Grau ' + x.lab : x.nt };
    };
    return B;
  }
  /* um acorde da tablatura aberto no braço: as notas da forma acendem e a escala recua. Sai antes de qualquer redesenho */
  var formaFim = null, corGrau = grauDe;
  function formaSai() { var f = formaFim; formaFim = null; if (f) f(); }
  /* as formas de um acorde ao longo do braço, da pestana para o corpo: as cinco do CAGED e, onde o tipo não cabe nelas, blocos em cordas vizinhas com a tônica no baixo */
  function formasDe(r, qid) {
    var q = QUALITY_BY_ID[qid], out = [], vis = {};
    function poe(ns) {
      var fr = ns.map(function (n) { return n.f; }).filter(Boolean), sig = ns.map(function (n) { return n.s + '-' + n.f; }).sort().join();
      if (vis[sig] || ns.length < 3 || fr.length && Math.max.apply(null, fr) - Math.min.apply(null, fr) > 4) return;
      vis[sig] = 1; out.push({ notas: ns, meio: ns.reduce(function (a, n) { return a + n.f; }, 0) / ns.length });
    }
    SHAPES.forEach(function (sh) { for (var b = (r - sh.key + 12) % 12; b <= MAX_FRET; b += 12) { var v = voicingAt(sh.id, b, r, qid); if (v) poe(v.notes); } });
    if (out.length < 3) STR_SETS[q.iv.length].forEach(function (set) { inversionShapes(r, qid, 0, set).forEach(function (x) { poe(x.notes); }); });
    return out.sort(function (a, b) { return a.meio - b.meio; });
  }
  function seqPonte() {
    var an = [], grauDe = null, B = {
      formas: formasDe, toca: dictStrum,
      forma: function (a, v, fim) {
        if (!a) { formaSai(); return; }
        var antes = formaFim && formaFim.antes, q = QUALITY_BY_ID[a.q], tem = {};
        if (!antes) { antes = {}; Object.keys(pos).forEach(function (k) { antes[k] = [pos[k].cls, pos[k].txt]; }); }
        v.notas.forEach(function (n) { tem[n.s + '-' + n.f] = n; });
        Object.keys(pos).forEach(function (k) {
          var n = tem[k], x = antes[k], iv = n && (pcAt(n.s, n.f) - a.r + 12) % 12, l = n && relLabel(q, iv);
          if (n && B.pinta) { var c = B.pinta(n, a); setPos(k, c[0], c[1]); }
          else if (n) setPos(k, 'pos sel ac dg-' + corGrau(iv, l), S.label === 'iv' ? l : scNm(SCALE_BY_ID[S.s.id], scRoot(a.raiz, S.s.id).sym, pcAt(n.s, n.f)));
          else setPos(k, x[0] === 'pos' ? 'pos' : x[0] + ' fora', x[1]);
        });
        svg.classList.add('com-forma');
        formaFim = function () { svg.classList.remove('com-forma'); Object.keys(antes).forEach(function (k) { setPos(k, antes[k][0], antes[k][1]); }); fim(); };
        formaFim.antes = antes;
      },
      casas: MAX_FRET, ctx: ctxOk, braco: function () { return svg; }, redesenha: function () { render(); },
      silencia: function () { hearStop(); pararTudo(); if (Met.isOn()) Met.stop(); if (Rit.isOn()) Rit.stop(); if (typeof Dru !== 'undefined' && Dru && Dru.isOn()) Dru.stop(); },
      cala: function () { pararTudo(); }, /* ligada: sem palheta, a nota entra macia e um pouco mais baixa */
      som: function (n, t, v, d, ligada) { Au.lig = !!ligada; try { pluck(OPENM2[n.s] + n.f, t, ligada ? v * 0.85 : v, d, n.s); } finally { Au.lig = false; } }, clique: function (t, forte) { metClick(t, forte ? 2 : 1, 'tab'); },
      /* a cor do número é a mesma da bolinha no braço; sem transição na hora de ler, senão viria a cor do meio do caminho */
      cores: function (on) { svg.classList.toggle('sem-tr', on); grauDe = null; },
      /* a cifra com o nome da nota na escala (Bb ou A#, conforme o tom) */
      acorde: function (ns, acha, raiz) {
        var m = ns.map(function (n) { return OPENM2[n.s] + n.f; }), a = acha(m.map(function (x) { return x % 12; }), Math.min.apply(null, m) % 12); if (!a) return null;
        var rz = raiz === undefined ? S.s.root : raiz, tom = { maj: 'maj', nat: 'min', harm: 'min', mel: 'min' }[S.s.id]; /* função só onde há tom: nos modos ela não se aplica */
        return { r: a.r, q: a.q, raiz: rz, n: scNm(SCALE_BY_ID[S.s.id], scRoot(rz, S.s.id).sym, a.r) + QUALITY_BY_ID[a.q].sfx, x: a.x, fn: tom ? funcGrau((a.r - rz + 12) % 12, a.q, tom === 'min') : '' };
      },
      vai: function (i, raiz) { S.s.pos = i; S.s.root = raiz; S.s.auto = false; S.s.anchor = null; render(); },
      desenhos: function (raiz) { return seqDesenhos(raiz); }, pcs: function (raiz) { var sc = SCALE_BY_ID[S.s.id]; return (sc.base || sc.semis).map(function (x) { return (raiz + x) % 12; }); }, tom: function (pc) { return scRoot(pc, S.s.id).sym; },
      /* todo = pelo braço: só a posição atual está pintada, então a cor vem de uma nota de mesmo grau nela (de preferência fora do acorde). raiz: o tom do trecho, no ciclo */
      nota: function (n, todo, raiz) {
        var rz = raiz === undefined ? S.s.root : raiz, grau = function (s, f, r) { return (pcAt(s, f) - r + 12) % 12; };
        if (todo && !grauDe) { grauDe = {}; Object.keys(pos).forEach(function (k) { var p = pos[k], c = ' ' + p.cls + ' ', g = grau(p.s, p.f, S.s.root); if (/ tone /.test(c) || / sel /.test(c) && !grauDe[g]) grauDe[g] = p; }); }
        var p = todo && grauDe[grau(n.s, n.f, rz)] || pos[n.s + '-' + n.f], d = getComputedStyle(p.g.querySelector('.dot')), t = getComputedStyle(p.t); return { f: d.fill, s: d.stroke, t: t.fill, nome: S.label === 'iv' ? 'Grau ' + p.txt : rz === S.s.root ? p.txt : scNm(SCALE_BY_ID[S.s.id], scRoot(rz, S.s.id).sym, pcAt(n.s, n.f)) }; },
      posicoes: function () { S.s.div = true; S.s.auto = true; S.reg = 0; render(true); },
      dedos: function (casa, vai) {
        Object.keys(pos).forEach(function (k) { var p = pos[k], d = p.f - casa + 1; if (p.f >= casa && d <= 4) setPos(k, 'pos sel dd-' + d, String(d)); else setPos(k, 'pos', ''); });
        gTint.textContent = ''; var x1 = fx(casa - 1) + 2; el('rect', { x: x1, y: TOP - 8, width: fx(casa + 3) - 2 - x1, height: BOT - TOP + 16, rx: 10, fill: 'var(--q)', 'fill-opacity': 0.07, stroke: 'var(--q)', 'stroke-opacity': 0.3 }, gTint);
        $('posline').hidden = false; $('posline').innerHTML = '<span>Exercício de dedos</span><small>, casas ' + casa + ' a ' + (casa + 3) + '. Use as setas do braço para mudar de casa e outra família para voltar à escala</small>'; neckNav(casa - 1, MAX_FRET - 3, function (d) { vai(Math.max(1, Math.min(MAX_FRET - 3, casa + d))); }, (casa === 1 ? 'e' : '') + (casa === MAX_FRET - 3 ? 'd' : ''));
      },
      /* double stops: só as notas do estudo ficam no braço, cada uma com a cor e o nome que o grau dela já tem. titulo vazio: a posição continua valendo */
      trilha: function (ns, titulo) {
        var tem = {}, de = {}, k; ns.forEach(function (n) { tem[n.s + '-' + n.f] = 1; });
        for (k in pos) { var p = pos[k], c = ' ' + p.cls + ' ', pc = pcAt(p.s, p.f); if (/ tone /.test(c) || / sel /.test(c) && !de[pc]) de[pc] = [p.cls.replace(/ (anchor|bass)\b/g, ''), p.txt]; }
        for (k in pos) { var x = tem[k] && de[pcAt(pos[k].s, pos[k].f)]; setPos(k, x ? x[0] : 'pos', x ? x[1] : ''); }
        gBars.textContent = ''; if (!titulo) return;
        gTint.textContent = ''; neckNav(0, 0, null); $('posline').hidden = false; $('posline').innerHTML = '<span>' + titulo + '</span><small>, da pestana até a casa ' + MAX_FRET + '. Em outra família, a posição volta</small>';
      },
      /* um anel por nota que soa */
      anel: function () {
        var ns = [].filter.call(arguments, Boolean); while (an.length > ns.length) an.pop().remove();
        ns.forEach(function (n, i) { if (!an[i] || !an[i].isConnected) an[i] = el('circle', { 'class': 'sq-anel', r: 18, cx: 0, cy: 0 }, svg); an[i].style.transform = 'translate(' + cxOf(n.f) + 'px,' + YS[n.s] + 'px)'; });
      }
    };
    return B;
  }
  /* traço fino paralelo à pestana: marca onde a mão fica quando a posição vai até as cordas soltas */
  function handMark() {
    var rs = gTint.querySelectorAll('rect');
    for (var i = 0; i < rs.length; i++) {
      var r = rs[i], x = parseFloat(r.getAttribute('x'));
      var y1 = parseFloat(r.getAttribute('y')) + 6, y2 = y1 + parseFloat(r.getAttribute('height')) - 12;
      var xl = x < X0 - 20 ? X0 - 8 : x - 5;
      el('line', { x1: xl, x2: xl, y1: y1, y2: y2, stroke: 'var(--q)', 'stroke-width': 1.2, 'stroke-opacity': 0.55, 'stroke-linecap': 'round' }, gTint);
    }
  }


  /* ---------- ligações com o som: audio.js e midi.js não importam quem toca, então o app.js se liga a eles ---------- */
  Fora.ocupado = function () { return Dru.isOn() || Cad.isOn() || Rit.isOn() || hear.mode || EST.on; };
  Fora.drOn = function () { return Dru.isOn(); };
  Fora.novoCtx = function (c) { audioSess('playback'); spkWire(c); };
  Fora.ctxPronto = function () { aoApply(); };
  MIDIG.entrada = function (e) { return midiIn.call(this, e); };
  MIDIG.teclado = function () { if (typeof KN !== 'undefined' && KN) knUI(); };
  MIDIG.tela = function () { midiUI(); };
  /* parar o som: o auKill (audio.js) corta o áudio e o MIDI; aqui entra o que toca por cima dele */
  aoParar(function () {
    seqPara();
    if (EST && !EST.meu) estPara('som');
    if (ipPlay) { ipPlay = null; syncStop(); if ($('c-ipop') && !$('c-ipop').hidden) buildIpop(); }
  });

  /* =====================================================================
     CADÊNCIAS: montador de sequência de acordes com duração por acorde
     ===================================================================== */
  var CAD_M = { '2/4': { n: 2, sub: 1 }, '3/4': { n: 3, sub: 1 }, '4/4': { n: 4, sub: 1 }, '6/8': { n: 2, sub: 3 } };
  /* c: [semitons acima da tônica, qualidade, duração em compassos] */
  var CAD_P = [
    { id: '251', n: 'ii – V – I', s: 'A cadência do jazz', c: [[2, 'm7', 1], [7, '7', 1], [0, 'maj7', 2]] },
    { id: 'pop', n: 'I – V – vi – IV', s: 'Pop de todos os tempos', c: [[0, 'maj', 1], [7, 'maj', 1], [9, 'min', 1], [5, 'maj', 1]] },
    { id: '50s', n: 'I – vi – IV – V', s: 'Anos 50', c: [[0, 'maj', 1], [9, 'min', 1], [5, 'maj', 1], [7, 'maj', 1]] },
    { id: 'tri', n: 'I – IV – V – I', s: 'Base do rock e do blues', c: [[0, 'maj', 1], [5, 'maj', 1], [7, 'maj', 1], [0, 'maj', 1]] },
    { id: 'turn', n: 'I – vi – ii – V', s: 'Turnaround, 2 por compasso', c: [[0, 'maj7', 0.5], [9, 'm7', 0.5], [2, 'm7', 0.5], [7, '7', 0.5]] },
    { id: 'jazz', n: 'iii – VI – ii – V – I', s: 'Ciclo de quintas', c: [[4, 'm7', 1], [9, '7', 1], [2, 'm7', 1], [7, '7', 1], [0, 'maj7', 2]] },
    { id: 'and', n: 'i – VII – VI – V', s: 'Cadência andaluza', c: [[0, 'min', 1], [10, 'maj', 1], [8, 'maj', 1], [7, 'maj', 1]] },
    { id: 'pach', n: 'Canon de Pachelbel', s: 'I V vi iii IV I IV V', c: [[0, 'maj', 1], [7, 'maj', 1], [9, 'min', 1], [4, 'min', 1], [5, 'maj', 1], [0, 'maj', 1], [5, 'maj', 1], [7, 'maj', 1]] },
    { id: 'blues', n: 'Blues de 12 compassos', s: 'I7 · IV7 · V7', c: [[0, '7', 4], [5, '7', 2], [0, '7', 2], [7, '7', 1], [5, '7', 1], [0, '7', 1], [7, '7', 1]] },
    { id: 'perf', n: 'V – I', s: 'Cadência perfeita', c: [[7, '7', 1], [0, 'maj', 1]] },
    { id: 'plag', n: 'IV – I', s: 'Cadência plagal, o “amém”', c: [[5, 'maj', 1], [0, 'maj', 1]] }
  ];
  var CAD_STY = [{ id: 'hold', text: 'Acorde inteiro' }, { id: 'beat', text: 'A cada tempo' }, { id: 'arp', text: 'Arpejo' }];

  /* grooves: g = passos por tempo; cada linha é uma string por compasso (ou lista, para ciclos de 2 compassos).
     X = forte, x = normal, o = fantasma; k bumbo, s caixa, r aro, h chimbal fechado, a chimbal aberto */
  var CAD_DR = [
    { id: 'rock', m: '4/4', n: 'Rock', g: 4, r: { k: 'X.......X.x.....', s: '....X.......X...', h: 'X.x.X.x.X.x.X.x.' } },
    { id: 'pop', m: '4/4', n: 'Pop', g: 4, r: { k: 'X.....x.X.....x.', s: '....X.......X...', h: 'X.x.X.x.X.x.X...', a: '..............x.' } },
    { id: 'bal', m: '4/4', n: 'Balada', g: 4, r: { k: 'X.....x.X.......', r: '....X.......X...', h: 'x.o.x.o.x.o.x.o.' } },
    { id: 'disco', m: '4/4', n: 'Disco', g: 4, r: { k: 'X...X...X...X...', s: '....X.......X...', h: 'X...X...X...X...', a: '..x...x...x...x.' } },
    { id: 'funk', m: '4/4', n: 'Funk', g: 4, r: { k: 'X.....x..x.x....', s: '....X..o.o..X..o', h: 'XoxoXoxoXoxoXoxo' } },
    { id: 'shuf', m: '4/4', n: 'Shuffle', g: 3, r: { k: 'X.....X.....', s: '...X.....X..', h: 'X.xX.xX.xX.x' } },
    { id: 'bossa', m: '4/4', n: 'Bossa nova', g: 4, r: { k: 'X.....x.X.....x.', r: ['X.....x.....X...', '....X.....X.....'], h: 'x.o.x.o.x.o.x.o.' } },
    { id: 'valsa', m: '3/4', n: 'Valsa', g: 4, r: { k: 'X...........', s: '....x...x...', h: 'X.o.x.o.x.o.' } },
    { id: 'valsa2', m: '3/4', n: 'Valsa lenta', g: 4, r: { k: 'X...........', r: '....X...X...', h: 'x...x...x...' } },
    { id: 'marcha', m: '2/4', n: 'Marcha', g: 4, r: { k: 'X...X...', s: '..x...x.', h: 'x.x.x.x.' } },
    { id: 'samba', m: '2/4', n: 'Samba', g: 4, r: { k: 'o...X...', s: 'xoxoxoxo', h: 'X.......' } },
    { id: 'polca', m: '2/4', n: 'Polca', g: 4, r: { k: 'X.......', s: '....X...', h: 'x.x.x.x.' } },
    { id: 'v68', m: '6/8', n: 'Seis por oito', g: 3, r: { k: 'X.....', s: '...X..', h: 'XxxXxx' } },
    { id: 'b68', m: '6/8', n: 'Balada 6/8', g: 3, r: { k: 'X.....', r: '...X..', h: 'XoxXox' } }
  ];
  var CAD_FILL = { 4: [['s', 0.5], ['s', 0.65], ['t2', 0.85], ['t3', 1]], 3: [['s', 0.7], ['t2', 0.85], ['t3', 1]] };
  var CAD_DV = [{ id: 0, text: 'Baixo', v: 0.36 }, { id: 1, text: 'Médio', v: 0.6 }, { id: 2, text: 'Alto', v: 0.9 }];
  S.cad = { key: 0, meter: '4/4', bpm: 88, sty: 'hold', loop: true, count: false, click: false, dr: 'off', dv: 1, fill: true, bass: 'off', sw: 0, hu: 0, sel: 0, cur: -1, tn: null, chords: [] };
  var cadMeta = null;
  function cadBarBeats() { return CAD_M[S.cad.meter].n; }
  function cadLoadPreset(p) {
    var C = S.cad, nb = cadBarBeats();
    C.tn = null;
    C.chords = p.c.map(function (x) { return { pc: (C.key + x[0]) % 12, q: x[1], b: Math.max(1, Math.round(x[2] * nb)) }; });
    C.sel = 0;
  }
  try {
    var cadSv = JSON.parse(localStorage.getItem('fretta_cad') || 'null');
    if (cadSv && CAD_M[cadSv.meter] && cadSv.chords && cadSv.chords.length && cadSv.chords.every(function (c) { return QUALITY_BY_ID[c.q] && c.pc >= 0 && c.pc < 12 && c.b >= 1 && c.b <= 64; })) {
      cadSv.chords.forEach(function (c) { if (!(c.bass >= 0 && c.bass < 12 && c.bass !== c.pc)) delete c.bass; });
      ['key', 'meter', 'bpm', 'sty', 'loop', 'count', 'click', 'dr', 'dv', 'fill', 'bass', 'sw', 'hu', 'chords'].forEach(function (k) { if (cadSv[k] !== undefined) S.cad[k] = cadSv[k]; });
      S.cad.tn = cadTnOk(cadSv.tn);
      if (['off', 'root', 'rf'].indexOf(S.cad.bass) < 0) S.cad.bass = 'off';
      if ([0, 1, 2].indexOf(S.cad.sw) < 0) S.cad.sw = 0;
      if ([0, 1, 2].indexOf(S.cad.hu) < 0) S.cad.hu = 0;
      S.cad.dv = (S.cad.dv === 0 || S.cad.dv === 2) ? S.cad.dv : 1; S.cad.fill = S.cad.fill !== false; cadDrFix();
      S.cad.bpm = Math.max(40, Math.min(200, +S.cad.bpm || 88)); S.cad.sel = 0;
    } else cadLoadPreset(CAD_P[0]);
  } catch (e) { cadLoadPreset(CAD_P[0]); }
  function cadDrList() { return CAD_DR.filter(function (g) { return g.m === S.cad.meter; }); }
  function cadDrFix() {
    var C = S.cad; if (C.dr === 'off') return;
    var L = cadDrList(); if (!L.some(function (g) { return g.id === C.dr; })) C.dr = L.length ? L[0].id : 'off';
  }
  /* toca um tempo da bateria; pv = prévia (sem prato nem virada) */
  var cadHv = 1;
  /* suingue: atrasa as colcheias de contratempo; 0, 17% ou 33% (tercina) da meia-batida */
  var CAD_SW = [0, 0.17, 0.33], CAD_JIT = [0, 0.006, 0.014], CAD_VAR = [0, 0.1, 0.2];
  function cadSwA() { return CAD_M[S.cad.meter].sub === 1 ? CAD_SW[S.cad.sw | 0] : 0; }
  function cadSwShift(s, g, beatSec) { var a = cadSwA(); if (!a) return 0; var h = beatSec / 2; if (g === 4) return [0, 0.5, 1, 0.5][s] * a * h; if (g === 2) return s === 1 ? a * h : 0; return 0; }
  function cadDrums(P, pos, t, pv) {
    var C = S.cad, G = null, bt = (pos % P.bar) / P.sub, bar = Math.floor(pos / P.bar), i;
    for (i = 0; i < CAD_DR.length; i++) if (CAD_DR[i].id === C.dr) G = CAD_DR[i];
    if (!G) return;
    var step = P.beatSec / G.g, big = !pv && P.total >= P.bar * 4;
    var fill = big && C.fill && C.loop && pos + P.sub === P.total;
    auDrums().gain.value = CAD_DV[C.dv].v;
    for (var s = 0; s < G.g; s++) {
      var idx = bt * G.g + s, tt = t + s * step + cadSwShift(s, G.g, P.beatSec);
      if (fill) { var fv = CAD_FILL[G.g][s]; if (fv) cadHit(fv[0], tt, fv[1] * (0.95 + Math.random() * 0.08)); continue; }
      for (var rw in G.r) {
        var row = G.r[rw], str = typeof row === 'string' ? row : row[bar % row.length], ch = str.charAt(idx);
        var v = ch === 'X' ? 1 : ch === 'x' ? 0.72 : ch === 'o' ? 0.42 : 0;
        if (v) cadHit(rw, Math.max(AC.c.currentTime, tt + (Math.random() - 0.5) * 0.005), Math.min(1, v * (0.93 + Math.random() * 0.1)));
      }
    }
    if (big && pos === 0) cadHit('c', t, 0.85);
  }
  function cadDrEnd(t) { auDrums().gain.value = CAD_DV[S.cad.dv].v; cadHit('k', t, 1); cadHit('c', t, 1); }
  function cadDrPreview() {
    try {
      if (Cad.isOn()) return; ctxOk(); pararTudo(); midiPanic(); cadWarm();
      var P = cadPlan(), G = null, n;
      CAD_DR.forEach(function (g) { if (g.id === S.cad.dr) G = g; });
      if (!G) return;
      var two = Object.keys(G.r).some(function (k) { return typeof G.r[k] !== 'string'; }), t0 = AC.c.currentTime + 0.05;
      n = P.nb * (two ? 2 : 1);
      for (var b = 0; b < n; b++) cadDrums(P, b * P.sub, t0 + b * P.beatSec, true);
    } catch (e) { /* sem áudio */ }
  }
  var cadDrM = '';
  function cadDrBuild() {
    $('g-caddr').textContent = '';
    buildSeg('g-caddr', [{ id: 'off', text: 'Sem' }].concat(cadDrList().map(function (g) { return { id: g.id, text: g.n }; })), function (id) {
      cadSet(function () { S.cad.dr = id; }); if (id !== 'off') cadDrPreview();
    });
    cadDrM = S.cad.meter;
  }
  function cadSave() { try { localStorage.setItem('fretta_cad', JSON.stringify({ key: S.cad.key, meter: S.cad.meter, bpm: S.cad.bpm, sty: S.cad.sty, loop: S.cad.loop, count: S.cad.count, click: S.cad.click, dr: S.cad.dr, dv: S.cad.dv, fill: S.cad.fill, bass: S.cad.bass, sw: S.cad.sw, hu: S.cad.hu, tn: S.cad.tn, chords: S.cad.chords })); } catch (e) { /* ok */ } }
  /* grau do acorde no tom (I, ii, V, bVII…): minúsculo quando a terça é menor */
  var CAD_RN = ['I', 'bII', 'II', 'bIII', 'III', 'IV', 'bV', 'V', 'bVI', 'VI', 'bVII', 'VII'];
  function cadRoman(c) {
    var iv = QUALITY_BY_ID[c.q].iv, d = ((c.pc - cadCtr()) % 12 + 12) % 12, r = CAD_RN[d], minor = iv.indexOf(3) >= 0 && iv.indexOf(4) < 0;
    if (minor) r = r.replace(/[IV]+$/, function (m) { return m.toLowerCase(); });
    if (minor && iv.indexOf(6) >= 0 && iv.indexOf(7) < 0) r += iv.indexOf(10) >= 0 ? 'ø' : '°';
    else if (iv.indexOf(8) >= 0 && iv.indexOf(7) < 0) r += '+';
    return r;
  }
  /* o que costuma vir depois: [intervalo da tônica, qualidade, motivo] por grau e tipo do acorde atual */
  var CAD_NEXT = {
    '0:maj': [[5, 'maj7', 'subdominante'], [7, '7', 'dominante'], [9, 'm7', 'relativa menor'], [2, 'm7', 'preparação']],
    '0:dom': [[5, '7', 'blues'], [5, 'maj7', 'subdominante']],
    '0:min': [[5, 'm7', 'subdominante'], [7, '7', 'dominante'], [8, 'maj7', 'bVI'], [10, '7', 'bVII']],
    '2:min': [[7, '7', 'dominante'], [1, '7', 'subst. trítono'], [5, 'maj7', 'subdominante']],
    '2:hdim': [[7, '7', 'dominante']],
    '2:dom': [[7, '7', 'dominante'], [7, 'm7', 'ii-V']],
    '4:min': [[9, 'm7', 'vi'], [5, 'maj7', 'subdominante'], [2, 'm7', 'ii']],
    '4:dom': [[9, 'm7', 'resolve em vi']],
    '5:maj': [[7, '7', 'dominante'], [0, 'maj7', 'tônica'], [2, 'm7', 'ii'], [5, 'm7', 'iv menor']],
    '5:min': [[0, 'maj7', 'cadência plagal'], [7, '7', 'dominante']],
    '5:dom': [[0, 'maj7', 'tônica'], [7, '7', 'dominante']],
    '7:dom': [[0, 'maj7', 'resolve na tônica'], [9, 'm7', 'cadência de engano'], [8, 'maj7', 'engano bVI']],
    '7:maj': [[0, 'maj7', 'tônica'], [9, 'm7', 'vi'], [5, 'maj7', 'IV']],
    '9:min': [[2, 'm7', 'ii'], [5, 'maj7', 'IV'], [7, '7', 'dominante']],
    '9:dom': [[2, 'm7', 'resolve em ii'], [2, '7', 'dominante de V']],
    '11:hdim': [[4, '7', 'III7'], [0, 'maj7', 'tônica']],
    '1:dom': [[0, 'maj7', 'resolve na tônica']],
    '8:maj': [[10, '7', 'bVII'], [7, '7', 'dominante'], [0, 'maj7', 'tônica']],
    '10:maj': [[0, 'maj7', 'tônica'], [5, 'maj7', 'IV']],
    '10:dom': [[0, 'maj7', 'tônica'], [0, 'm7', 'tônica menor']]
  };
  function cadKind(q) {
    var iv = QUALITY_BY_ID[q].iv, has = function (x) { return iv.indexOf(x) >= 0; };
    if (has(4)) return has(10) ? 'dom' : 'maj';
    if (has(3)) return has(6) ? (has(10) ? 'hdim' : 'dim') : 'min';
    return 'maj';
  }
  function cadNextList(c) {
    var d = ((c.pc - cadCtr()) % 12 + 12) % 12, kind = cadKind(c.q), list = CAD_NEXT[d + ':' + kind], seen = {}, out = [];
    var rel = !!list;
    if (!list) list = [[5, kind === 'min' ? 'm7' : '7', 'quinta abaixo'], [0, 'maj7', 'volta à tônica']];
    var menor = cadMode() === 'min';
    list.forEach(function (r, i) {
      /* no tom menor a tônica é menor: nada de I7M nas sugestões */
      if (menor && r[1] === 'maj7' && ((rel && r[0] === 0) || (!rel && i === 1))) r = [r[0], 'm7', r[2]];
      var root = !rel && i === 1 ? cadCtr() : rel ? (cadCtr() + r[0]) % 12 : (c.pc + 5) % 12, k = root + r[1];
      if (seen[k]) return; seen[k] = 1; out.push({ pc: root, q: r[1], why: r[2] });
    });
    return out;
  }
  /* ---- além do diatônico: dominantes secundários, menor harmônica, menor melódica e empréstimo modal ---- */
  var CAD_DEG_MAJ = { 0: 'maj7', 2: 'm7', 4: 'm7', 5: 'maj7', 7: '7', 9: 'm7', 11: 'm7b5' }, CAD_DEG_MIN = { 0: 'm7', 2: 'm7b5', 3: 'maj7', 5: 'm7', 7: '7', 8: 'maj7', 10: 'maj7' };
  /* modo da sequência: menor se os acordes sobre a tônica forem menores */
  function cadMode0() {
    var C = S.cad, mj = 0, mn = 0;
    C.chords.forEach(function (c) { if (((c.pc - C.key) % 12 + 12) % 12 === 0) { if (cadKind(c.q) === 'min') mn++; else mj++; } });
    /* sem a tônica na sequência, decide pelos acordes que cabem em cada modo */
    if (!mj && !mn) C.chords.forEach(function (c) { if (cmFit(c, C.key, 'maj')) mj++; if (cmFit(c, C.key, 'nat')) mn++; });
    return mn > mj ? 'min' : 'maj';
  }
  /* centro da música: o tom escolhido ou a relativa, pelo peso dos acordes. alt = o outro centro possível, quando os dois cabem */
  function cadGuess() {
    var C = S.cad, ch = C.chords, n = ch.length, base = { k: C.key, m: cadMode0(), alt: null };
    var mj = base.m === 'maj' ? C.key : cmMod(C.key + 3), mn = cmMod(mj + 9), has = function (pc, k) { return ch.some(function (c) { return c.pc === pc && cadKind(c.q) === k; }); };
    if (n < 2 || !(base.m === 'maj' ? has(mn, 'min') : has(mj, 'maj'))) return base;
    function pts(k, m) {
      var kd = m === 'min' ? 'min' : 'maj', is = function (c) { return c.pc === k && cadKind(c.q) === kd; }, s = (is(ch[0]) ? 2 : 0) + (is(ch[n - 1]) ? 1.5 : 0) + (k === C.key ? 1 : 0);
      ch.forEach(function (c, i) {
        var p = i ? ch[i - 1] : C.loop ? ch[n - 1] : null; if (!p || !is(c)) return;
        var d = cmMod(p.pc - k), pk = cadKind(p.q);
        if (d === 7) s += m === 'min' ? (pk === 'min' ? 1 : 4) : (pk === 'dom' ? 3 : pk === 'maj' ? 2 : 0);
        else if (d === 11 && pk !== 'maj') s += 2; else if (m === 'min' && d === 10) s += 1; else if (m === 'maj' && d === 5) s += 1;
      });
      return s;
    }
    var a = pts(mj, 'maj'), b = pts(mn, 'min'), min = base.m === 'min' ? b >= a : b > a;
    /* sem dominante que decida, os dois centros usam as mesmas notas: a pessoa escolhe de ouvido */
    var firme = has(cmMod(mj + 7), 'dom') || has(cmMod(mn + 7), 'dom') || has(cmMod(mn + 7), 'maj');
    var r = { k: min ? mn : mj, m: min ? 'min' : 'maj' }; r.alt = !firme && has(mj, 'maj') && has(mn, 'min') ? (min ? { k: mj, m: 'maj' } : { k: mn, m: 'min' }) : null;
    return r;
  }
  function cadTnOk(v) { return Array.isArray(v) && v[0] >= 0 && v[0] < 12 && (v[1] === 'maj' || v[1] === 'min') ? [v[0] | 0, v[1]] : null; }
  var CAD_HM = { js: '', h: null };
  function cadHome() {
    var C = S.cad, js = [C.key, C.loop, C.tn, C.chords.map(function (c) { return c.pc + c.q + (c.tk || ''); })].join('|');
    if (CAD_HM.js === js) return CAD_HM.h;
    var t0 = C.chords[0] && C.chords[0].tk, h;
    if (t0 && C.chords.every(function (c) { return c.tk && c.tk[0] === t0[0] && c.tk[1] === t0[1]; })) h = { k: t0[0], m: t0[1], fix: true };
    else { h = cadGuess(); if (C.tn) h = { k: C.tn[0], m: C.tn[1], alt: h.alt && [h, h.alt].filter(function (x) { return x.k === C.tn[0] && x.m === C.tn[1]; }).length ? [h, h.alt].filter(function (x) { return x.k !== C.tn[0]; }).map(function (x) { return { k: x.k, m: x.m }; })[0] : null }; }
    CAD_HM = { js: js, h: h }; return h;
  }
  function cadCtr() { return cadHome().k; }
  function cadMode() { return cadHome().m; }
  /* para onde o acorde costuma resolver (dominante, diminuto ou meio-diminuto); null se não pede resolução */
  function cadResolve(c) {
    if (c.res) return c.res;
    var k = cadKind(c.q), tp, tq = null;
    if (k === 'dom' && /tr[ií]tono/.test(c.why || '')) tp = (c.pc + 11) % 12;
    else if (k === 'dom') tp = (c.pc + 5) % 12;
    else if (k === 'hdim' && QUALITY_BY_ID[c.q].iv.indexOf(10) >= 0) { tp = (c.pc + 5) % 12; tq = '7'; }
    else if (c.q === 'dim7' || c.q === 'dim') tp = (c.pc + 1) % 12;
    else return null;
    var tbl = cadMode() === 'min' ? CAD_DEG_MIN : CAD_DEG_MAJ;
    return { pc: tp, q: tq || tbl[((tp - cadCtr()) % 12 + 12) % 12] || 'maj7' };
  }
  function cadWhy(n) { var r = /resolve/.test(n.why) || n.rn === 'IV7' ? null : cadResolve(n); return n.why + (r ? ', resolve em ' + cadSym(r) : ''); }
  /* o acorde que entra combina com o que vem DEPOIS dele? null quando não há o que julgar */
  function cadFit(n, nx) {
    if (!nx || n.rn === 'IV7') return null;
    var r = cadResolve(n); if (!r) return null;
    var d = ((nx.pc - r.pc) % 12 + 12) % 12, k = cadKind(n.q), rm = cadKind(r.q) === 'min', nk = cadKind(nx.q);
    if (k === 'dom' && nk !== 'hdim' && (n.pc - nx.pc + 12) % 12 === 1) return { ok: true, txt: 'Desce meio tom até o ' + cadSym(nx) };
    if (d === 0 && (k !== 'hdim' || nk === 'dom')) return { ok: true, txt: 'Puxa para o ' + cadSym(nx) };
    if (k === 'dom' && ((d === 9 && nk === 'min' && !rm) || (d === 8 && nk === 'maj' && rm))) return { ok: true, txt: 'Engana: cai no ' + cadSym(nx) };
    return { ok: false, txt: 'Pede ' + cadSym(r) + ' depois' };
  }
  /* todas as notas do acorde estão no tom? no menor, o V e o diminuto da sensível também contam */
  function cadInKey(n) {
    var sc = cadMode() === 'min' ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11], d = ((n.pc - cadCtr()) % 12 + 12) % 12;
    if (cadMode() === 'min' && (d === 7 || d === 11)) sc = sc.concat(11);
    return QUALITY_BY_ID[n.q].iv.every(function (x) { return sc.indexOf((d + x) % 12) >= 0; });
  }
  function cadNextGroups(c) {
    var K = cadCtr(), mode = cadMode(), seen = {}, groups = [];
    function it(rel, q, why, rn, rr, rq) { var n = { pc: (K + rel) % 12, q: q, why: why }; if (rn) n.rn = rn; if (rr !== undefined) n.res = { pc: (K + rr) % 12, q: rq }; return n; }
    function add(cap, arr) {
      var out = [];
      arr.forEach(function (n) {
        var key = n.pc + ':' + n.q; if (seen[key] || !QUALITY_BY_ID[n.q] || (n.pc === c.pc && n.q === c.q)) return;
        seen[key] = 1; out.push(n);
      });
      if (out.length) groups.push({ cap: cap, items: out });
    }
    var nl = cadNextList(c);
    add('Diatônico', nl.filter(cadInKey));
    add('Fora do tom', nl.filter(function (n) { return !cadInKey(n); }));
    add('Dominantes secundários', mode === 'min'
      ? [it(2, '7', 'dominante do V', 'V7/V'), it(0, '7', 'dominante do iv', 'V7/iv'), it(10, '7', 'dominante do bIII', 'V7/bIII'), it(3, '7', 'dominante do bVI', 'V7/bVI')]
      : [it(2, '7', 'dominante do V', 'V7/V'), it(9, '7', 'dominante do ii', 'V7/ii'), it(4, '7', 'dominante do vi', 'V7/vi'), it(0, '7', 'dominante do IV', 'V7/IV')]);
    add('Menor harmônica', mode === 'min'
      ? [it(11, 'dim7', 'sensível', 'vii°7'), it(7, '7b9', 'dominante com 9ª menor', 'V7(b9)'), it(0, 'mMaj7', 'tônica com 7ª maior', 'i(7M)')]
      : [it(7, '7b9', 'dominante com 9ª menor', 'V7(b9)'), it(11, 'dim7', 'sensível', 'vii°7')]);
    add('Menor melódica', [it(5, '7', 'cor de blues e jazz', 'IV7'), it(9, 'm7b5', 'cor suave de jazz', 'viø'), it(0, 'mMaj7', 'tônica com 7ª maior', 'i(7M)')]);
    add('Empréstimo modal', mode === 'min'
      ? [it(1, 'maj7', 'napolitano', 'bII', 7, '7'), it(0, 'maj7', 'terça de Picardy, fecha em maior', 'I'), it(5, 'maj7', 'IV maior (dórico)', 'IV'), it(10, '7', 'bVII dominante', 'bVII7')]
      : [it(5, 'm7', 'vem do tom menor', 'iv'), it(10, '7', 'porta dos fundos, resolve na tônica', 'bVII7', 0, 'maj7'), it(8, 'maj7', 'vem do tom menor', 'bVI'), it(3, 'maj7', 'vem do tom menor', 'bIII'), it(2, 'm7b5', 'vem do tom menor', 'iiø'), it(1, 'maj7', 'napolitano', 'bII', 7, '7')]);
    return groups;
  }
  var cadSugTab = 'Diatônico'; try { cadSugTab = localStorage.getItem('fretta_cadsugtab') || cadSugTab; } catch (e) { /* ok */ }
  var CAD_SG_D = { 'Diatônico': 'Usam só notas do tom.', 'Fora do tom': 'Saem do tom, mas funcionam aqui.', 'Dominantes secundários': 'Criam tensão e puxam para um acorde do tom.', 'Menor harmônica': 'A tensão da escala menor harmônica.', 'Menor melódica': 'Cores da menor melódica, comuns no jazz.', 'Empréstimo modal': 'Vêm do mesmo tom no outro modo (maior ou menor).' };
  var CAD_SG_N = { 'Dominantes secundários': 'Dominantes', 'Empréstimo modal': 'Empréstimos' };
  function cadSugUI() {
    var C = S.cad, cur = C.chords[C.sel], box = $('cad-sug'); if (!cur) { box.hidden = true; return; }
    var rc = cadResolve(cur);
    $('sg-t').innerHTML = 'Depois de <b>' + cadSym(cur) + '</b> (<span class="rf">' + cadRoman(cur) + '</span>)' + (rc ? ', que resolve em <b>' + cadSym(rc) + '</b> (<span class="rf">' + cadRoman(rc) + '</span>),' : '') + ' costuma vir';
    var l = $('sg-l'); l.textContent = '';
    var gs = cadNextGroups(cur);
    function chip(n) {
      var b = document.createElement('button'), ft = cadFit(n, C.chords[C.sel + 1]), why = ft ? n.why.replace(/,? ?resolve.*$/, '') + '. ' + ft.txt : cadWhy(n); b.type = 'button'; b.className = 'b' + (ft && ft.ok ? ' cabe' : ''); b.title = why;
      b.innerHTML = cadSym(n) + '<em>' + (n.rn || cadRoman(n)) + '</em>';
      b.setAttribute('aria-label', 'Inserir ' + cadSym(n) + ', ' + why); b.style.setProperty('--ch', cadHue(n));
      b.addEventListener('click', function () {
        cadSet(function () { var nb = cadBarBeats(); C.chords.splice(C.sel + 1, 0, { pc: n.pc, q: n.q, b: Math.min(cur.b, nb) }); C.sel++; });
        cadPreview(C.chords[C.sel]);
      });
      return b;
    }
    var tabs = $('sg-tabs'), dsc = $('sg-d'), cur2 = null;
    gs.forEach(function (g) { if (g.cap === cadSugTab) cur2 = g; });
    if (!cur2) cur2 = gs[0];
    var sx = tabs.scrollLeft; tabs.textContent = '';
    gs.forEach(function (g) {
      var t = document.createElement('button'); t.type = 'button'; t.className = 'sg-tab'; t.setAttribute('role', 'tab');
      t.setAttribute('aria-selected', String(g === cur2)); t.title = CAD_SG_D[g.cap] || '';
      t.innerHTML = (CAD_SG_N[g.cap] || g.cap) + '<i>' + g.items.length + '</i>';
      t.addEventListener('click', function () { cadSugTab = g.cap; try { localStorage.setItem('fretta_cadsugtab', g.cap); } catch (e) { /* ok */ } cadSugUI(); });
      tabs.appendChild(t);
    });
    tabs.hidden = gs.length < 2;
    /* mantém a rolagem e deixa a aba escolhida inteira à vista */
    tabs.scrollLeft = sx; requestAnimationFrame(function () { var on = tabs.querySelector('[aria-selected="true"]'); if (!on) return; var a = on.getBoundingClientRect(), r = tabs.getBoundingClientRect(); if (a.right > r.right) tabs.scrollLeft += a.right - r.right + 8; else if (a.left < r.left) tabs.scrollLeft -= r.left - a.left + 8; });
    dsc.textContent = CAD_SG_D[cur2.cap] || ''; dsc.hidden = !dsc.textContent;
    cur2.items.forEach(function (n) { l.appendChild(chip(n)); });
    box.hidden = false;
  }
  /* função harmônica do acorde no tom: tônica, subdominante, dominante (ou nenhuma) */
  var CAD_FH = { T: 150, S: 250, D: 50, X: 300 };
  function cadFunc(c) { return funcGrau(((c.pc - cadCtr()) % 12 + 12) % 12, c.q, cadMode() === 'min'); }
  /* d: semitons da fundamental até a tônica do tom */
  function funcGrau(d, q, menor) {
    if (cadKind(q) === 'dom' && d !== 0 && d !== 5 && d !== 10) return 'D';
    if (d === 7 || d === 11 || d === 1) return 'D';
    if (d === 0 || d === 9 || d === 4 || (d === 3 && menor)) return 'T';
    if (d === 5 || d === 2 || d === 8 || d === 10) return 'S';
    return 'X';
  }
  var cadFn = false; try { cadFn = localStorage.getItem('fretta_cadfn') === '1'; } catch (e) { /* ok */ }
  function cadHue(c) { return cadFn ? CAD_FH[cadFunc(c)] : QUALITY_BY_ID[c.q].h; }
  /* grafia pelo tom: em Mi maior o sexto grau é Dó sustenido, não Ré bemol */
  function cadKeySym(k, m) { var s = ROOT_BY_PC[k].sym; return m === 'min' ? ({ Db: 'C#', Ab: 'G#' }[s] || s) : s; }
  function cadRt(c) { return degRoot(cadKeySym(cadCtr(), cadMode()), c.pc, c.q).sym; }
  function cadSym(c) { return cadRt(c) + QUALITY_BY_ID[c.q].sfx + (c.bass >= 0 ? '/' + cadBassName(c) : ''); }
  /* nota do acorde sai com o nome que tem nele (D/F#); nota de fora segue o tom */
  function cadBassName(c) {
    var q = QUALITY_BY_ID[c.q], d = (c.bass - c.pc + 12) % 12, x = q.iv.filter(function (v) { return v % 12 === d; })[0];
    return x !== undefined ? spell(cadRt(c), x, labelOf(q, x)) : degRoot(cadKeySym(cadCtr(), cadMode()), c.bass, 'maj').sym;
  }
  function cadLow(c) { return c.bass >= 0 ? c.bass : c.pc; }
  /* notas do acorde com o baixo na frente */
  function cadPcs(c) {
    var q = QUALITY_BY_ID[c.q], r = cadRt(c), out = q.iv.map(function (x) { return x ? spell(r, x, labelOf(q, x)) : r; });
    if (c.bass >= 0) { var b = cadBassName(c), i = out.indexOf(b); if (i >= 0) out.splice(i, 1); out.unshift(b); }
    return out;
  }
  /* baixo na região grave e o resto do acorde logo acima, em ordem crescente */
  function cadVoice(c) {
    var iv = QUALITY_BY_ID[c.q].iv, out = [40 + (((cadLow(c) - 4) % 12) + 12) % 12];
    iv.forEach(function (x) { var pc = (c.pc + x) % 12; out.push(55 + (((pc - 55) % 12) + 12) % 12); });
    var up = out.slice(1).sort(function (a, b) { return a - b; });
    return [out[0]].concat(up);
  }
  function cadPlan() {
    var C = S.cad, sub = CAD_M[C.meter].sub, nb = cadBarBeats(), st = [], p = 0;
    C.chords.forEach(function (c) { st.push(p); p += c.b * sub; });
    return { sub: sub, nb: nb, bar: nb * sub, starts: st, total: p, beatSec: 60 / C.bpm };
  }
  /* trecho em repetição: compassos [a, b] (base 0), ou nulo */
  function cadLp(P) { var lp = S.cad.lp; if (!lp) return null; var ps = lp[0] * P.bar + (lp[2] || 0) * P.sub, pe = Math.min(P.total, lp[1] * P.bar + (lp[3] ? lp[3] * P.sub : P.bar)); return pe > ps ? [ps, pe] : null; }
  /* antes e depois: a última troca (cadAB) e se ela está tocando. A comparação passa duas vezes pelo mesmo trecho; na primeira, o acorde trocado volta a ser o antigo */
  var cadAB = null, cadAbOn = false;
  function cadRng(P) { return cadAbOn ? cadAB.r : cadLp(P); }
  function cadFim(P, j) { return cadAbOn ? j >= 2 * (cadAB.r[1] - cadAB.r[0]) : j >= P.total && !S.cad.loop && !cadLp(P); }
  function cadAbOld(j, k) { return cadAbOn && k === cadAB.i && j < cadAB.r[1] - cadAB.r[0]; }
  function cadPosAt(P, j) { var lp = cadRng(P); return lp ? lp[0] + (j % (lp[1] - lp[0])) : j % P.total; }
  function cadIdxAt(plan, pos) { var k = 0; for (var i = 0; i < plan.starts.length; i++) if (plan.starts[i] <= pos) k = i; return k; }
  /* divide cada acorde nos compassos que ele ocupa */
  function cadSegs() {
    var C = S.cad, nb = cadBarBeats(), bars = [], beat = 0;
    C.chords.forEach(function (c, i) {
      var left = c.b, first = true;
      while (left > 0) {
        var bi = Math.floor(beat / nb), off = beat % nb, len = Math.min(left, nb - off);
        (bars[bi] = bars[bi] || []).push({ i: i, off: off, len: len, tie: !first, more: left - len > 0 });
        beat += len; left -= len; first = false;
      }
    });
    return bars;
  }
  function cadDurText(n) { return n + (n === 1 ? ' tempo' : ' tempos'); }
  function cadBarsText(n, nb) { var b = n / nb; return Number.isInteger(b) ? b + (b === 1 ? ' compasso' : ' compassos') : cadDurText(n); }
  function cadCifra() {
    var segs = cadSegs();
    return '| ' + segs.map(function (bar) { return bar.map(function (s) { return s.tie ? '%' : cadSym(S.cad.chords[s.i]); }).join(' '); }).join(' | ') + ' |';
  }
  /* ---------- análise harmônica: um motor só para o mapa de escalas e para o suggestScale ----------
     Cada acorde recebe o tom do momento (k, m), o papel (rel) e a escala. rel:
     tom = do tom · dom = dominante do tom menor · prep = prepara o próximo · emp = emprestado
     sub = desce meio tom · bvii = volta pelo bVII · blues · dim = diminuto de passagem · fora */
  function cmMod(n) { return ((n % 12) + 12) % 12; }
  function cmPcs(id, root) { return SCALE_BY_ID[id].semis.map(function (v) { return cmMod(root + v); }); }
  function cmHas(id, c) { var p = cmPcs(id, c.pc); return QUALITY_BY_ID[c.q].iv.every(function (v) { return p.indexOf(cmMod(c.pc + v)) >= 0; }); }
  /* a alterada troca a 5ª justa pelas alteradas: cabe no dominante mesmo sem a 5ª */
  function cmOk(id, c) { return !!SCALE_BY_ID[id] && (cmHas(id, c) || (id === 'alt' && ['7', '7b9', '7#9', '7b13', '7b9b13', '7#9b13', '7#5', '7b5'].indexOf(c.q) >= 0)); }
  function cmSet(id, root) { return cmPcs(id, root).slice().sort(function (a, b) { return a - b; }).join(','); }
  /* o acorde inteiro cabe na escala id a partir de k? */
  function cmFit(c, k, id) { var p = cmPcs(id, k); return QUALITY_BY_ID[c.q].iv.every(function (v) { return p.indexOf(cmMod(c.pc + v)) >= 0; }); }
  function cmDia(c, k, m) { var d = cmMod(c.pc - k); return cmFit(c, k, m === 'min' ? 'nat' : 'maj') || (m === 'min' && (d === 7 || d === 11) && cmFit(c, k, 'harm')); }
  var CM_MODE = null;
  /* a escala do centro (k, id) vista a partir da tônica do acorde: Dó maior no Ré é o dórico */
  function cmModeOn(pc, k, id) {
    if (!CM_MODE) { CM_MODE = {}; SCALES.forEach(function (s) { var x = s.semis.join(); if (s.semis.length === 7 && !CM_MODE[x]) CM_MODE[x] = s.id; }); }
    return CM_MODE[cmPcs(id, k).map(function (v) { return cmMod(v - pc); }).sort(function (a, b) { return a - b; }).join()];
  }
  function cmList(q) { return ((CHORD_SCALES[q] || CHORD_SCALES[CM_FALL[q]] || {}).list || []).map(function (x) { return x.s; }); }
  function cmStable(c) { var k = cadKind(c.q); return (k === 'maj' || k === 'min') && !/sus|aug|#5/.test(c.q); }
  /* próximo acorde diferente; só dá a volta quando a repetição está ligada */
  function cmNext(ch, i, loop) {
    for (var j = 1; j < ch.length; j++) { if (i + j >= ch.length && !loop) return null; var n = ch[(i + j) % ch.length]; if (n.pc !== ch[i].pc) return n; }
    return null;
  }
  /* tom do momento de cada acorde: muda só com cadência para fora do tom, e volta quando a música volta */
  function cmKeys(ch, home) {
    if (home.fix) return ch.map(function () { return home; });
    var loc = [], cur = home;
    ch.forEach(function (c, i) {
      var n = ch[i + 1], p = ch[i - 1], j;
      if (cur !== home && !cmDia(c, cur.k, cur.m) && cmDia(c, home.k, home.m)) cur = home;
      var dom = cadKind(c.q) === 'dom' || (cadKind(c.q) === 'maj' && n && n.pc === home.k && cmMod(c.pc - home.k) === 7);
      if (n && dom && cmMod(n.pc - c.pc) === 5 && cmStable(n)) {
        var T = { k: n.pc, m: cadKind(n.q) === 'min' ? 'min' : 'maj' }, ii = p && cmMod(c.pc - p.pc) === 5 && ['min', 'hdim'].indexOf(cadKind(p.q)) >= 0, go = null;
        if (T.k === home.k) go = home;
        else if (T.k !== cur.k) {
          var run = 0, fora = 0;
          for (j = i + 2; j < ch.length && cmDia(ch[j], T.k, T.m); j++) { run++; if (!cmDia(ch[j], home.k, home.m)) fora++; }
          var fim = i + 2 >= ch.length;
          if (!cmDia(n, cur.k, cur.m) && !cmDia(n, home.k, home.m)) { if (ii || fim || run) go = T; }
          else if (run >= 2 && fora) go = T;
        }
        if (go) { cur = go; if (ii && cmDia(p, go.k, go.m)) loc[i - 1] = go; }
      }
      loc[i] = cur;
    });
    return loc.map(function (l, i) { return ch[i].tk ? { k: ch[i].tk[0], m: ch[i].tk[1] } : l; });
  }
  var CM_C = { js: '', r: [] };
  function cmAna() {
    var C = S.cad, js = JSON.stringify([C.key, C.loop, C.tn, C.chords.map(function (c) { return [c.pc, c.q, c.sc, c.tk, c.bass]; })]);
    /* mesma análise, mas os acordes podem ser objetos novos (desfazer, abrir de novo) */
    if (CM_C.js === js) { CM_C.r.forEach(function (o, i) { o.c = C.chords[i]; }); return CM_C.r; }
    var ch = C.chords, home = cadHome(), loc = cmKeys(ch, home);
    var r = ch.map(function (c, i) {
      var k = loc[i].k, m = loc[i].m, o = cmRole(ch, i, loc, C.loop), away = k !== home.k || m !== home.m;
      if (!cmOk(o.id, c)) {
        var l = cmList(c.q).concat(['mix', 'mixb6', 'lyddom', 'phrdom', 'alt', 'hw', 'lydaug', 'dor', 'mel', 'nat', 'loc', 'maj', 'lyd', 'wh']);
        o.id = l.filter(function (s) { return SCALE_BY_ID[s].harm && cmHas(s, c); })[0] || l.filter(function (s) { return cmHas(s, c); })[0] || o.id;
      }
      if (o.cen && cmSet(o.cen.id, o.cen.pc) !== cmSet(o.id, c.pc)) { o.cen = null; if (o.rel === 'tom' || o.rel === 'emp') o.rel = 'fora'; }
      o.c = c; o.i = i; o.k = k; o.m = m; o.away = away; o.auto = o.id;
      if (c.sc && cmOk(c.sc, c)) { o.man = c.sc !== o.id; if (o.man) { o.id = c.sc; o.cen = null; } }
      return o;
    });
    CM_C = { js: js, r: r }; return r;
  }
  function cmRole(ch, i, loc, loop) {
    var c = ch[i], k = loc[i].k, m = loc[i].m, d = cmMod(c.pc - k), kd = cadKind(c.q), n = cmNext(ch, i, loop), nk = n ? cadKind(n.q) : '';
    var down = n && cmMod(n.pc - c.pc) === 5, semi = n && cmMod(c.pc - n.pc) === 1, up = n && cmMod(n.pc - c.pc) === 1, nmin = nk === 'min' || nk === 'hdim';
    var base = m === 'min' ? 'nat' : 'maj', dia = cmDia(c, k, m), to = n ? cadSym(n) : '';
    function R(id, rel, why, pc, cid) { return { id: id, rel: rel, why: why, cen: cid ? { pc: pc, id: cid } : null }; }
    var tri = c.q === 'maj' && ((m === 'min' && d === 7) || (!dia && !cmFit(c, k, 'nat') && !cmFit(c, k, 'mix')));
    var i7 = m === 'maj' && ch.some(function (x, j) { return x.pc === k && cadKind(x.q) === 'dom' && !(ch[j + 1] && ch[j + 1].pc === cmMod(k + 5) && cadKind(ch[j + 1].q) !== 'dom'); });
    /* tom menor: o V e o diminuto da sensível vêm da menor harmônica */
    if (m === 'min' && (d === 7 || d === 11) && !cmFit(c, k, 'nat') && (cmFit(c, k, 'harm') || (kd === 'dom' && d === 7)))
      return R(d === 7 ? 'phrdom' : cmModeOn(c.pc, k, 'harm'), 'dom', (d === 7 ? 'dominante do tom' : 'diminuto do tom') + (n && cmMod(n.pc - k) === 0 ? ', puxa para ' + to : ''), k, 'harm');
    if ((kd === 'dom' || c.q === 'aug' || tri) && down && !(i7 && (d === 0 || d === 5) && nk === 'dom')) {
      if (cadKind(c.q) === 'dom' && dia && !nmin) return R(cmModeOn(c.pc, k, base), 'tom', d === 7 ? 'dominante do tom, puxa para ' + to : 'prepara ' + to, k, base);
      if (nmin || (m === 'min' && d === 2)) return R(c.q === '13' ? 'mix' : c.q === '9' ? 'mixb6' : 'phrdom', 'prep', 'prepara ' + to, n.pc, 'harm');
      return R(c.q === 'aug' ? 'mixb6' : 'mix', 'prep', 'prepara ' + to, n.pc, 'maj');
    }
    if (dia) return R(cmModeOn(c.pc, k, base), 'tom', d === 0 ? 'é a tônica, o centro do tom' : 'acorde do tom', k, base);
    if (kd === 'dom') {
      if (semi) return R('lyddom', 'sub', 'desce meio tom até ' + to);
      if (d === 10 && n && n.pc === k) return R('lyddom', 'bvii', 'volta para ' + to + ' sem passar pelo quinto grau');
      if (i7 && (d === 0 || d === 5)) return R('mix', 'blues', d === 0 ? 'primeiro grau do blues' : 'quarto grau do blues');
      if (m === 'min' && cmFit(c, k, 'dor')) return R(cmModeOn(c.pc, k, 'dor'), 'emp', '', k, 'dor');
      if (d === 4 || d === 9 || d === 11) return R('phrdom', 'fora', 'dominante que não resolveu onde se espera');
      return R(d === 0 || d === 7 ? 'mix' : 'lyddom', 'fora', 'dominante de cor, sem resolver');
    }
    if (tri && (d === 4 || d === 9 || d === 11)) return R('phrdom', 'fora', 'dominante que não resolveu onde se espera');
    if (kd === 'dim') return up ? R('superloc', 'dim', 'sobe meio tom até ' + to, n.pc, 'harm') : R('wh', 'dim', 'diminuto de passagem');
    if (c.q === 'aug' || c.q === 'maj7#5') return R('lydaug', 'fora', 'acorde de cor, com a quinta aumentada');
    if (c.q === 'mMaj7') return R('mel', d === 0 ? 'tom' : 'fora', d === 0 ? 'tônica menor com sétima maior' : 'menor com sétima maior', c.pc, 'mel');
    /* ii de uma preparação: Gm7 C7 F */
    var n2 = n && ch[ch.indexOf(n) + 1];
    if (down && nk === 'dom' && n2 && cmMod(n2.pc - n.pc) === 5 && (kd === 'min' || kd === 'hdim')) return R(kd === 'min' ? 'dor' : 'loc', 'prep', 'prepara ' + to + ', que puxa para ' + cadSym(n2));
    /* empréstimo: vizinhos emprestados dividem a mesma escala; vale a que muda menos notas */
    function emp(j) { var x = ch[j]; return x && loc[j].k === k && loc[j].m === m && !cmDia(x, k, m) && ['dom', 'dim'].indexOf(cadKind(x.q)) < 0 && x.q !== 'mMaj7'; }
    var a = i, b = i, src = m === 'min' ? ['dor', 'phr', 'maj', 'mix'] : ['mix', 'lyd', 'dor', 'nat', 'phr'], f;
    while (emp(a - 1)) a--; while (emp(b + 1)) b++;
    f = src.filter(function (s) { return ch.slice(a, b + 1).every(function (x) { return cmFit(x, k, s); }); })[0] || src.filter(function (s) { return cmFit(c, k, s); })[0];
    if (f) return R(cmModeOn(c.pc, k, f), 'emp', '', k, f);
    return R({ min: 'dor', hdim: 'loc', maj: 'lyd' }[kd] || 'lyd', 'fora', 'acorde de fora do tom');
  }
  /* ---------- nomes ---------- */
  var CM_NM = { maj: 'maior', nat: 'menor natural', harm: 'menor harmônica', mel: 'menor melódica' };
  function cmCenSym(o) { var p = o.cen.pc; if (p === o.k) return cadKeySym(p, o.m); return p === o.c.pc ? cadRt(o.c) : cadKeySym(p, /harm|nat|mel/.test(o.cen.id) ? 'min' : 'maj'); }
  function cmCenName(o) { return ptName(cmCenSym(o)) + ' ' + (CM_NM[o.cen.id] || SCALE_BY_ID[o.cen.id].pt); }
  function cmName(o) { return ptName(cadRt(o.c)) + ' ' + SCALE_BY_ID[o.id].pt; }
  function cmKeyName(k, m) { return ptName(cadKeySym(k, m)) + (m === 'min' ? ' menor' : ' maior'); }
  /* título: a escala do centro quando ela vale para o trecho; senão, a do próprio acorde */
  function cmTitle(o) { return o.cen && (o.rel === 'tom' || o.rel === 'emp') ? cmCenName(o) : cmName(o); }
  var CM_DICA = {
    lyddom: ['mixolídio com a quarta aumentada', 6, '#4'], mixb6: ['mixolídio com a sexta menor', 8, 'b6'], locn2: ['lócrio com a segunda maior', 2, '2'],
    lydaug: ['lídio com a quinta aumentada', 8, '#5'], wh: ['alterna tom e semitom'], hw: ['alterna semitom e tom'], wt: ['só tons inteiros'], alt: ['todas as tensões alteradas do dominante']
  };
  function cmDica(o) { var x = CM_DICA[o.id]; return x ? x[0] + (x[1] ? ' (' + ptName(spell(cadRt(o.c), x[1], x[2])) + ')' : '') : ''; }
  function cmWhy(o) {
    if (o.man) return 'escala escolhida por você';
    if (o.rel === 'emp' && o.c.pc === o.k) return o.m === 'min' && o.cen.id === 'dor' ? 'tônica com a sexta maior, som dórico' : 'a tônica no modo ' + ({ nat: 'menor', maj: 'maior' }[o.cen.id] || SCALE_BY_ID[o.cen.id].pt);
    if (o.rel === 'emp') return 'acorde emprestado de ' + ptName(cadKeySym(o.k, o.m)) + ' ' + ({ nat: 'menor', maj: 'maior' }[o.cen.id] || SCALE_BY_ID[o.cen.id].pt);
    return (o.away && o.rel === 'tom' ? 'o tom agora é ' + cmKeyName(o.k, o.m) + '; ' : '') + o.why;
  }
  /* a escala de origem só ajuda quando a tônica dela está na música */
  function cmFrom(o) { return o.cen && o.cen.pc !== o.c.pc && o.rel !== 'tom' && o.rel !== 'emp' ? cmCenName(o) + ' começando no ' + ptName(cadRt(o.c)) : ''; }
  function cmCap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  /* versão simples: pentatônica formada só por notas da escala do acorde (no blues, a escala de blues do tom) */
  function cmPent(o) {
    var full = cmPcs(o.id, o.c.pc), t = [];
    if (o.rel === 'blues' && !o.man) return { pc: o.k, id: 'blues' };
    if (o.cen) t.push({ pc: o.cen.pc, id: /maj|lyd|mix/.test(o.cen.id) ? 'pmaj' : 'pmin' });
    ['pdom', 'pmaj', 'pmin', 'pm6'].forEach(function (s) { if (cmHas(s, o.c) || s !== 'pdom') t.push({ pc: o.c.pc, id: s }); });
    return t.filter(function (x) { return cmPcs(x.id, x.pc).every(function (v) { return full.indexOf(v) >= 0; }); })[0] || null;
  }
  function cmAlts(o) {
    var c = o.c, jz = { nat: 'dor', loc: 'locn2', phr: 'dor' }[o.auto], l = [];
    if (jz && ['m7', 'm9', 'min', 'm7b5'].indexOf(c.q) >= 0) l.push(jz);
    cmList(c.q).forEach(function (s) { if (l.indexOf(s) < 0) l.push(s); });
    return l.filter(function (s) { return s !== o.auto && !SCALE_BY_ID[s].base && SCALE_BY_ID[s].semis.length >= 6 && !SCALE_BY_ID[s].blue && cmOk(s, c); }).slice(0, 4)
      .map(function (s) { return [s, cmCap(SCALE_BY_ID[s].pt) + (s === jz ? ' (som de jazz)' : '')]; });
  }
  /* depois de cada edição: escolha manual que não cabe mais volta para a automática, com aviso */
  function cmCheck() {
    var m = cmState(); m.msg = '';
    S.cad.chords.forEach(function (c) {
      if (!c.sc || cmOk(c.sc, c)) return;
      m.msg = cmCap(SCALE_BY_ID[c.sc] ? SCALE_BY_ID[c.sc].pt : 'a escala') + ' não cabe em ' + cadSym(c) + '. Voltou para a escala automática.'; delete c.sc;
    });
  }
  function cadCp(c, b) { var o = { pc: c.pc | 0, q: c.q, b: (b || c.b) | 0 }; if (c.bass >= 0 && c.bass < 12 && c.bass !== c.pc) o.bass = c.bass | 0; if (SCALE_BY_ID[c.sc]) o.sc = c.sc; if (Array.isArray(c.tk) && c.tk[0] >= 0 && c.tk[0] < 12 && (c.tk[1] === 'min' || c.tk[1] === 'maj')) o.tk = [c.tk[0] | 0, c.tk[1]]; return o; }
  /* ---------- mapa de escalas ---------- */
  function cmState() {
    if (!S.cm) {
      var open = true, simp = false;
      try { open = localStorage.getItem('fretta_cmap2') === '1'; simp = localStorage.getItem('fretta_cmsimp') === '1'; } catch (e) { /* ok */ }
      S.cm = { open: open, simp: simp, move: 'root', more: false, fmt: '3', pos: null, lab: 'iv', play: -1, last: '', msg: '', all: false };
    }
    return S.cm;
  }
  function cmPhone() { return window.matchMedia('(max-width: 959px)').matches; }
  /* 3 notas por corda (2 nas pentatônicas) ou caixa de 4 casas, começando na casa start da 6ª corda */
  function cmShape(pcs, start, fmt, per) {
    var O = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }, out = [], last = -1;
    for (var s = 6; s >= 1; s--) {
      var row = [], f;
      if (fmt === 'box') { for (f = start; f <= start + 3; f++) if (pcs.indexOf(cmMod(O[s] + f)) >= 0) out.push({ s: s, f: f, d: f - start + 1 }); continue; }
      f = s === 6 ? start : 0;
      if (s !== 6) while (O[s] + f <= last) f++;
      while (row.length < per && f < 30) { if (pcs.indexOf(cmMod(O[s] + f)) >= 0) { row.push(f); last = O[s] + f; } f++; }
      var mid = row.length === 3 ? (row[1] - row[0] === 1 ? 2 : (row[2] - row[1] === 1 ? 3 : 2)) : 0;
      var fg = row.length === 3 ? [1, mid, 4] : [1, row[1] - row[0] >= 3 ? 4 : 3];
      row.forEach(function (v, i) { out.push({ s: s, f: v, d: fg[i] }); });
    }
    return out;
  }
  function cmStart(pc) { return cmMod(pc - 4) || 12; }          /* casa da nota na 6ª corda (1 a 12) */
  function cmStarts(pcs) { return pcs.map(function (p) { return cmStart(p); }).sort(function (a, b) { return a - b; }); }
  /* o que vai para o braço: escala completa ou a versão simples */
  function cmInfo(i) {
    var all = cmAna(), o = all[i], m = cmState(), p = m.simp ? cmPent(o) : null;
    var pcs = p ? cmPcs(p.id, p.pc) : cmPcs(o.id, o.c.pc), start = cmStart(p ? p.pc : o.c.pc);
    if (m.move === 'stay' && i > 0) {
      var first = cmStart(S.cad.chords[0].pc);
      start = cmStarts(pcs).sort(function (a, b) { return Math.abs(a - first) - Math.abs(b - first); })[0];
    }
    var pn = p ? (p.pc === o.c.pc ? cadRt(o.c) : p.pc === o.k ? cadKeySym(o.k, o.m) : cmCenSym(o)) : '';
    return { o: o, c: o.c, i: i, pcs: pcs, start: start, per: p ? 2 : 3, p: p, title: p ? ptName(pn) + ' ' + SCALE_BY_ID[p.id].pt : cmTitle(o) };
  }
  function cmDeg(x, semi) { var sc = SCALE_BY_ID[x.o.id], k = sc.semis.indexOf(semi); return k >= 0 ? sc.degs[k] : LABELS[semi]; }
  function cmEl(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; if (tag === 'button') e.type = 'button'; return e; }
  function cmSeg(id, label, items, cur, fn) {
    var g = cmEl('span', 'cm-seg'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label);
    items.forEach(function (it) { var b = cmEl('button', '', it[1]); b.dataset.ck = id + ':' + it[0]; b.setAttribute('aria-pressed', String(it[0] === cur)); b.addEventListener('click', function () { fn(it[0]); cmRedo(); }); g.appendChild(b); });
    return g;
  }
  function cmNeck(x, next) {
    var m = cmState(), c = x.c, st = m.pos !== null ? m.pos : x.start, shape = cmShape(x.pcs, st, m.fmt, x.per), ph = cmPhone(), rt = cadRt(c);
    var fs = shape.map(function (p) { return p.f; }), A = 1, Z = 20;
    /* no celular, só as casas em uso */
    if (ph) { A = Math.max(1, Math.min.apply(null, fs)); Z = Math.max.apply(null, fs); if (Z - A < 5) Z = A + 5; }
    var n = Z - A + 1, W = ph ? 360 : 1000, X0 = ph ? 22 : 40, dy = ph ? 30 : 24, T = ph ? 16 : 46, fw = (W - X0 - 8) / n, r = ph ? 12.5 : 10.5, ft = ph ? 12.5 : 11;
    var Y = function (s) { return T + (s - 1) * dy; }, X = function (f) { return X0 + (f - A) * fw + fw / 2; }, B = Y(6), h = '', f, s;
    if (fs.indexOf(0) >= 0) X0 += ph ? 22 : 0;
    fw = (W - X0 - 8) / n;
    [3, 5, 7, 9, 12, 15, 17, 19].forEach(function (d) { if (d >= A && d <= Z) h += d === 12 ? '<circle class="cm-dot" cx="' + X(12) + '" cy="' + (Y(2) + dy / 2) + '" r="4"/><circle class="cm-dot" cx="' + X(12) + '" cy="' + (Y(4) + dy / 2) + '" r="4"/>' : '<circle class="cm-dot" cx="' + X(d) + '" cy="' + (Y(3) + dy / 2) + '" r="4"/>'; });
    for (s = 1; s <= 6; s++) h += '<line class="cm-str" x1="' + X0 + '" x2="' + (W - 8) + '" y1="' + Y(s) + '" y2="' + Y(s) + '"/><text class="cm-t" x="' + (ph ? 2 : 12) + '" y="' + (Y(s) + 4) + '">' + 'EBGDAE'.charAt(s - 1) + '</text>';
    for (f = 0; f <= n; f++) h += '<line class="cm-fr" x1="' + (X0 + f * fw) + '" x2="' + (X0 + f * fw) + '" y1="' + T + '" y2="' + B + '"/>';
    for (f = A; f <= Z; f++) h += '<text class="cm-t" x="' + X(f) + '" y="' + (B + (ph ? 28 : 24)) + '" text-anchor="middle">' + f + '</text>';
    var O = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }, civ = QUALITY_BY_ID[c.q].iv;
    var third = civ.filter(function (v) { return v === 3 || v === 4; }).pop(), sev = civ.indexOf(11) >= 0 ? 11 : civ.indexOf(10) >= 0 ? 10 : (c.q === 'dim7' ? 9 : -1), fifth = [7, 6, 8].filter(function (v) { return civ.indexOf(v) >= 0; })[0];
    shape.forEach(function (p) {
      if (p.f > Z) return;
      var semi = cmMod(O[p.s] + p.f - c.pc), dg = semi === 0 ? 'r' : semi === third ? '3' : semi === fifth ? '5' : semi === sev ? '7' : '', cx = p.f === 0 ? X0 - (ph ? 13 : 10) : X(p.f), low = p.s === 6 && semi === 0;
      var lab = m.lab === 'fg' ? p.d : semi === 0 && m.lab === 'iv' ? 'R' : m.lab === 'iv' ? cmDeg(x, semi) : semi === 0 ? rt : spell(rt, semi, cmDeg(x, semi));
      h += '<g class="cm-n' + (dg ? ' dg-' + dg : '') + (low ? ' low' : '') + '"><circle cx="' + cx + '" cy="' + Y(p.s) + '" r="' + (low ? r + 1.5 : r) + '"/><text style="font-size:' + ft + 'px" x="' + cx + '" y="' + (Y(p.s) + 4) + '" text-anchor="middle">' + lab + '</text></g>';
    });
    if (!ph && next) {
      if (next.start !== st) {
        var a = X(st), b = X(next.start);
        h += '<path class="cm-arw" d="M' + a + ' 27 C' + a + ' 8 ' + b + ' 8 ' + b + ' 25"/><path class="cm-arh" d="M' + (b - 6) + ' 20 L' + b + ' 28 L' + (b + 6) + ' 20"/>';
      }
    }
    var box = cmEl('div', 'cm-neck');
    box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + (B + (ph ? 34 : 30)) + '" role="img" aria-label="Digitação de ' + x.title + ' a partir da casa ' + st + '">' + h + '</svg>';
    return box;
  }
  function cmRows(x) {
    var m = cmState(), o = x.o, c = x.c, box = cmEl('div', 'cm-opts'), rt = cadRt(c), sc = SCALE_BY_ID[o.id];
    function row(t, el) { var d = cmEl('div', 'cm-row2'); d.appendChild(cmEl('span', 'cm-l', t)); d.appendChild(typeof el === 'string' ? cmEl('span', 'cm-v', el) : el); box.appendChild(d); }
    var pai = sc.parent && sc.mode > 1 ? ptName(cadKeySym(cmMod(c.pc - SCALE_BY_ID[sc.parent].semis[sc.mode - 1]), sc.parent === 'maj' ? 'maj' : 'min')) + ' ' + CM_NM[sc.parent] : '';
    row('Escala completa', cmName(o) + ': ' + sc.semis.map(function (v, j) { return ptName(spell(rt, v, sc.degs[j])); }).join(', '));
    if (pai) row('Mesmas notas de', pai);
    var al = cmAlts(o);
    if (al.length) row('Trocar escala', cmSeg('sc', 'Trocar escala', [['', 'Automática']].concat(al), o.man ? o.id : '', function (v) { m.pos = null; cadSet(function () { if (v) c.sc = v; else delete c.sc; }); }));
    row('No braço', cmSeg('lab', 'No braço', [['iv', 'Graus'], ['nt', 'Notas'], ['fg', 'Dedos']], m.lab, function (v) { m.lab = v; }));
    row('Mão', cmSeg('mv', 'Mão', [['root', 'Tônica na 6ª corda'], ['stay', 'Ficar na região']], m.move, function (v) { m.move = v; m.pos = null; }));
    row('Digitação', cmSeg('fmt', 'Digitação', [['3', x.per + ' por corda'], ['box', '4 casas']], m.fmt, function (v) { m.fmt = v; }));
    row('Começa na casa', cmSeg('pos', 'Começa na casa', cmStarts(x.pcs).map(function (f) { return [f, String(f)]; }), m.pos !== null ? m.pos : x.start, function (v) { m.pos = v; }));
    /* tom do trecho: corrige a leitura sem transpor os acordes */
    var w = cmEl('span', 'cm-tk'), sel = cmEl('select'), at = document.createElement('option'), all = cmAna();
    sel.setAttribute('aria-label', 'Tom do trecho'); sel.dataset.ck = 'tk'; at.value = ''; var fx = m.all ? S.cad.tn : c.tk; at.textContent = fx ? 'Automático' : 'Automático (' + cmKeyName(o.k, o.m) + ')'; sel.appendChild(at);
    ['maj', 'min'].forEach(function (md) { for (var k = 0; k < 12; k++) { var op = document.createElement('option'); op.value = k + ':' + md; op.textContent = cmKeyName(k, md); sel.appendChild(op); } });
    sel.value = fx ? fx[0] + ':' + fx[1] : '';
    sel.addEventListener('change', function () {
      var v = sel.value.split(':'), a = o.i, b = o.i;
      if (m.all) { cadSet(function () { S.cad.tn = v[1] ? [+v[0], v[1]] : null; S.cad.chords.forEach(function (x) { delete x.tk; }); }); cmRedo(); return; }
      while (a > 0 && all[a - 1].k === o.k && all[a - 1].m === o.m) a--; while (b < all.length - 1 && all[b + 1].k === o.k && all[b + 1].m === o.m) b++;
      cadSet(function () { for (var j = a; j <= b; j++) { if (v[1]) S.cad.chords[j].tk = [+v[0], v[1]]; else delete S.cad.chords[j].tk; } }); cmRedo();
    });
    w.appendChild(sel); w.appendChild(cmSeg('all', 'Onde vale o tom', [[false, 'Este trecho'], [true, 'Música toda']], m.all, function (v) { m.all = v; }));
    row('Tom do trecho', w);
    return box;
  }
  /* gaveta do celular */
  var CMS = null;
  function cmSheetClose() { if (!CMS) return; var b = CMS; CMS = null; b.remove(); document.removeEventListener('keydown', cmSheetKey, true); var t = $('cad-map').querySelector('.cm-more'); if (t) t.focus({ preventScroll: true }); }
  function cmSheetKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cmSheetClose(); return; }
    if (e.key === 'Tab' && CMS) { var l = CMS.querySelectorAll('button, select'), a = l[0], z = l[l.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  }
  function cmSheetFill() {
    if (!CMS) return; var x = cmInfo(Math.min(S.cad.sel, S.cad.chords.length - 1)), bd = CMS.querySelector('.cm-shb'), y = bd.scrollTop;
    CMS.querySelector('.cm-sht').textContent = cadSym(x.c) + ', ' + x.title; bd.textContent = ''; bd.appendChild(cmRows(x)); bd.scrollTop = y;
  }
  function cmSheet() {
    CMS = cmEl('div', 'cm-shw'); var s = cmEl('div', 'cm-sh'), hd = cmEl('div', 'cm-shh'), t = cmEl('b', 'cm-sht'), xb = cmEl('button', 'cm-shx', '×'), ok = cmEl('button', 'cm-shok', 'Pronto');
    s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.setAttribute('aria-label', 'Mais opções da escala'); xb.setAttribute('aria-label', 'Fechar');
    hd.appendChild(t); hd.appendChild(xb); s.appendChild(hd); s.appendChild(cmEl('div', 'cm-shb')); s.appendChild(ok); CMS.appendChild(s); document.body.appendChild(CMS);
    xb.addEventListener('click', cmSheetClose); ok.addEventListener('click', cmSheetClose);
    CMS.addEventListener('click', function (e) { if (e.target === CMS) cmSheetClose(); });
    document.addEventListener('keydown', cmSheetKey, true); cmSheetFill(); xb.focus({ preventScroll: true });
  }
  /* redesenha o mapa e a gaveta sem perder o foco */
  function cmRedo() {
    var a = document.activeElement, ck = a && a.dataset ? a.dataset.ck : null, inS = !!(CMS && CMS.contains(a));
    cadMap(); cmSheetFill();
    if (ck) { var e = [].filter.call((inS && CMS ? CMS : $('cad-map')).querySelectorAll('[data-ck]'), function (b) { return b.dataset.ck === ck; })[0]; if (e) e.focus({ preventScroll: true }); }
  }
  var CM_HUE = { tom: 255, dom: 75, prep: 75, emp: 305, sub: 75, bvii: 75, blues: 255, dim: 75, fora: 20 };
  function cadMap() {
    var box = $('cad-map'); if (!box) return;
    var m = cmState(), ch = S.cad.chords, tg = $('cm-tog');
    if (tg) { tg.setAttribute('aria-pressed', String(m.open)); tg.setAttribute('aria-expanded', String(m.open)); }
    box.hidden = !m.open || !ch.length; if (box.hidden) return;
    var i = m.play >= 0 && ch[m.play] ? m.play : Math.max(0, Math.min(S.cad.sel, ch.length - 1)), all = cmAna(), o = all[i];
    /* mudou o acorde, a escala ou o tom: a posição escolhida à mão não vale mais */
    var kk = [i, o.c.pc, o.c.q, o.id, m.simp].join(); if (m.last !== kk) { m.pos = null; m.last = kk; }
    var otl = box.querySelector('.cm-tl'), sx = otl ? otl.scrollLeft : 0;
    var x = cmInfo(i), nx = i + 1 < ch.length ? i + 1 : S.cad.loop && ch.length > 1 ? 0 : -1, next = nx >= 0 ? cmInfo(nx) : null;
    box.textContent = '';
    /* linha do tempo: acordes vizinhos com a mesma escala formam uma faixa só */
    var groups = [];
    all.forEach(function (a, k) {
      var key = [cmTitle(a), a.rel === 'emp', a.away, a.k].join('|'), g = groups[groups.length - 1];
      if (g && g.key === key) { g.n.push(k); g.b += a.c.b; } else groups.push({ key: key, n: [k], b: a.c.b });
    });
    var tl = cmEl('div', 'cm-tl');
    groups.forEach(function (g) {
      var a = all[g.n[0]], on = g.n.indexOf(i) >= 0, b = cmEl('div', 'cm-band' + (on ? ' on' : ''));
      b.style.flexGrow = g.b; b.style.minWidth = Math.max(124, g.n.length * 58 + 12) + 'px'; b.style.setProperty('--ch', a.away && a.rel === 'tom' ? 165 : CM_HUE[a.rel]);
      var tag = a.man ? 'sua escolha' : a.rel === 'emp' ? 'emprestado' : a.away && a.rel === 'tom' ? 'novo tom' : a.rel === 'tom' ? 'do tom' : a.rel === 'dom' ? 'dominante' : a.rel === 'prep' || a.rel === 'sub' || a.rel === 'bvii' ? 'preparação' : a.rel === 'dim' ? 'passagem' : a.rel === 'blues' ? 'blues' : 'cor de fora';
      b.appendChild(cmEl('b', '', cmTitle(a))); b.appendChild(cmEl('small', '', tag));
      var cs = cmEl('span', 'cm-cs');
      g.n.forEach(function (k) {
        var q = cmEl('button', '', cadSym(ch[k])); q.dataset.ck = 'c:' + k; q.setAttribute('aria-pressed', String(k === i)); q.setAttribute('aria-label', cadSym(ch[k]) + ', ' + cmTitle(all[k]));
        q.addEventListener('click', function () { S.cad.sel = k; cadRender(); cadUI(); var e = box.querySelector('[data-ck="c:' + k + '"]'); if (e) e.focus({ preventScroll: true }); });
        cs.appendChild(q);
      });
      b.appendChild(cs); tl.appendChild(b);
    });
    box.appendChild(tl); tl.scrollLeft = sx;
    var cur = tl.querySelector('[aria-pressed="true"]');
    if (cur) { var ra = cur.getBoundingClientRect(), rb = tl.getBoundingClientRect(); if (ra.left < rb.left + 8) tl.scrollLeft -= rb.left - ra.left + 24; else if (ra.right > rb.right - 8) tl.scrollLeft += ra.right - rb.right + 24; }

    var hd = cmEl('div', 'cm-hd'), tx = cmEl('div', 'cm-tx'), tq = QUALITY_BY_ID[x.c.q].iv.filter(function (v) { return v === 3 || v === 4; }).pop(), rt = cadRt(x.c);
    var rep = tq === undefined ? 'Repouse no ' + ptName(rt) + ', a tônica do acorde.' : 'Repouse no ' + ptName(spell(rt, tq, tq === 3 ? 'b3' : '3')) + ', a terça do acorde.', dica = x.p ? '' : cmDica(o), from = x.p ? '' : cmFrom(o);
    tx.appendChild(cmEl('h3', 'cm-ti', x.title));
    tx.appendChild(cmEl('p', 'cm-say', cadSym(x.c) + ': ' + cmWhy(o) + '. ' + (from ? cmCap(from) + '. ' : dica ? cmCap(dica) + '. ' : '') + rep));
    hd.appendChild(tx);
    var pe = cmPent(o), act = cmEl('div', 'cm-act');
    act.appendChild(cmSeg('sm', 'Tamanho da escala', [[false, 'Completa'], [true, 'Simples']], m.simp, function (v) { m.simp = v; m.pos = null; try { localStorage.setItem('fretta_cmsimp', v ? '1' : '0'); } catch (e) { /* ok */ } }));
    var mb = cmEl('button', 'cm-more', m.more && !cmPhone() ? 'Fechar opções' : 'Mais opções'); mb.dataset.ck = 'more'; mb.setAttribute('aria-expanded', String(m.more && !cmPhone())); if (cmPhone()) mb.setAttribute('aria-haspopup', 'dialog');
    mb.addEventListener('click', function () { if (cmPhone()) { if (m.play < 0) S.cad.sel = i; cmSheet(); return; } m.more = !m.more; cmRedo(); });
    act.appendChild(mb); hd.appendChild(act); box.appendChild(hd);
    /* trecho ambíguo: as mesmas notas servem a dois centros */
    var hm = cadHome();
    if (hm.alt) {
      var mjr = hm.m === 'maj' ? hm : hm.alt, mnr = hm.m === 'maj' ? hm.alt : hm, ct = cmEl('div', 'cm-ctr');
      ct.appendChild(cmEl('span', '', 'Estes acordes servem a dois tons. Qual soa como repouso?'));
      ct.appendChild(cmSeg('ctr', 'Centro da música', [['maj', cmKeyName(mjr.k, 'maj')], ['min', cmKeyName(mnr.k, 'min')]], hm.m, function (v) {
        cadSet(function () { var g = cadGuess(), w = v === 'maj' ? mjr : mnr; S.cad.tn = g.k === w.k && g.m === w.m ? null : [w.k, w.m]; });
      }));
      box.appendChild(ct);
    }
    if (m.simp && !pe) box.appendChild(cmEl('p', 'cm-msg', 'Nenhuma pentatônica cabe bem neste acorde: siga com a escala completa.'));
    if (m.msg) { var ms = cmEl('p', 'cm-msg', m.msg); ms.setAttribute('role', 'status'); box.appendChild(ms); }
    box.appendChild(cmNeck(x, next));
    var ft = cmEl('div', 'cm-ft'), key = cmEl('span', 'cm-key');
    [['r', 'tônica'], ['3', 'terça'], ['5', 'quinta'], ['7', 'sétima'], ['x', 'passagem']].forEach(function (k) {
      if ((k[0] === '7' && !/7/.test(x.c.q) && ['9', '13', 'm9', 'maj9'].indexOf(x.c.q) < 0) || (k[0] === '3' && tq === undefined)) return;
      key.appendChild(cmEl('i', 'dg-' + k[0], k[1]));
    });
    ft.appendChild(key); if (next) ft.appendChild(cmEl('span', 'cm-nx', 'Depois: ' + cadSym(next.c) + (next.start === x.start ? ', na mesma casa' : ', casa ' + next.start))); box.appendChild(ft);
    if (m.more && !cmPhone()) box.appendChild(cmRows(x));
  }
  function cmPlay(k) { var m = cmState(); if (m.play === k) return; m.play = k; if (m.open) cmRedo(); }
  function cadRender() {
    var C = S.cad, nb = cadBarBeats(), board = $('cad-board'), had = board.contains(document.activeElement);
    if (C.sel >= C.chords.length) C.sel = C.chords.length - 1;
    if (C.sel < 0) C.sel = 0;
    board.textContent = '';
    var segs = cadSegs(), used = 0;
    ['lp', 'lz'].forEach(function (x) { var L = C[x]; if (!L) return; if (L[0] >= segs.length || L[2] >= nb || L[3] >= nb) C[x] = null; else if (L[1] >= segs.length) { L[1] = segs.length - 1; L[3] = 0; } });
    cadLpUI(segs.length);
    segs.forEach(function (bar, bi) {
      var cb = document.createElement('div'); cb.className = 'cb'; cb.style.setProperty('--n', nb); cb.dataset.bar = bi;
      var lpIn = C.lp && bi >= C.lp[0] && bi <= C.lp[1]; if (lpIn) cb.classList.add('lp');
      var bn = document.createElement('button'); bn.type = 'button'; bn.className = 'bn'; bn.dataset.bar = bi; bn.textContent = bi + 1;
      bn.setAttribute('aria-label', 'Compasso ' + (bi + 1) + (lpIn ? ', em repetição' : ', repetir só este trecho')); bn.setAttribute('aria-pressed', String(!!lpIn)); cb.appendChild(bn);
      var tk = document.createElement('span'); tk.className = 'tks'; tk.setAttribute('aria-hidden', 'true');
      for (var k = 0; k < nb; k++) tk.appendChild(document.createElement('i'));
      cb.appendChild(tk);
      var end = 0;
      bar.forEach(function (s) {
        var c = C.chords[s.i], q = QUALITY_BY_ID[c.q], b = document.createElement('button');
        b.type = 'button'; b.className = 'cs' + (s.tie ? ' tie' : '') + (s.more ? ' more' : '') + (s.i === C.sel ? ' sel' : '');
        b.dataset.i = s.i; b.style.setProperty('--ch', cadHue(c)); b.style.gridColumn = (s.off + 1) + ' / span ' + s.len;
        b.setAttribute('aria-pressed', String(s.i === C.sel));
        b.setAttribute('aria-label', cadSym(c) + (s.tie ? '' : ', grau ' + cadRoman(c)) + ', ' + cadDurText(c.b) + ', compasso ' + (bi + 1) + (s.tie ? ' (continuação)' : ''));
        var st = document.createElement('strong'); st.textContent = s.tie ? '%' : cadSym(c); b.appendChild(st);
        var sm = document.createElement('small'); sm.textContent = s.tie ? 'continua' : cadDurText(c.b); b.appendChild(sm);
        if (!s.tie) { var rn = document.createElement('em'); rn.className = 'rn'; rn.setAttribute('aria-hidden', 'true'); rn.textContent = cadRoman(c); b.appendChild(rn); }
        if (!s.more) { var rz = document.createElement('i'); rz.className = 'rz'; rz.setAttribute('aria-hidden', 'true'); rz.dataset.i = s.i; b.appendChild(rz); }
        cb.appendChild(b); end = s.off + s.len;
      });
      if (end < nb) {
        var pd = document.createElement('button'); pd.type = 'button'; pd.className = 'pad'; pd.style.gridColumn = (end + 1) + ' / span ' + (nb - end);
        pd.setAttribute('aria-label', 'Adicionar acorde'); pd.dataset.add = '1'; pd.innerHTML = '<span aria-hidden="true">+</span>'; cb.appendChild(pd);
      }
      cb.appendChild(lpEl()); board.appendChild(cb); used = bi + 1;
    });
    lpFaixa([].map.call(board.querySelectorAll('.lpf'), function (el, i) { var mk = [], x; for (x = 0; x <= nb; x++) mk.push(x); return { el: el, k: i * nb, n: nb, mk: mk }; }), {
      raiz: '#cad-board', nome: cadLpNome, fim: cadRender,
      get: function () { var L = C.lp || C.lz; return L ? { on: !!C.lp, lo: L[0] * nb + (L[2] || 0), hi: L[1] * nb + (L[3] || nb) } : null; },
      set: function (lo, hi, on) { var b = Math.floor((hi - 1) / nb), L = [Math.floor(lo / nb), b, lo % nb, (hi - b * nb) % nb]; C.lp = on ? L : null; C.lz = L; }
    });
    var tail = (C.chords.reduce(function (a, c) { return a + c.b; }, 0)) % nb === 0;
    if (tail) {
      var ad = document.createElement('button'); ad.type = 'button'; ad.className = 'cb add'; ad.dataset.add = '1';
      ad.setAttribute('aria-label', 'Adicionar acorde'); ad.innerHTML = '<span aria-hidden="true">+</span><em>Novo acorde</em>'; board.appendChild(ad);
    }
    var ph = document.createElement('span'); ph.className = 'ph'; ph.hidden = true; ph.id = 'cad-ph'; ph.setAttribute('aria-hidden', 'true');
    board.appendChild(ph);
    if (had) { var f = board.querySelector('.cs[data-i="' + C.sel + '"]'); if (f) f.focus({ preventScroll: true }); }
    cadEditor(); cadAbChk();
    if (typeof ctbSync === 'function') ctbSync();
    $('cad-cifra').textContent = cadCifra();
    var tot = C.chords.reduce(function (a, c) { return a + c.b; }, 0);
    $('cad-total').textContent = Math.ceil(tot / nb) + (Math.ceil(tot / nb) === 1 ? ' compasso' : ' compassos') + ' · ' + C.chords.length + (C.chords.length === 1 ? ' acorde' : ' acordes');
    cadSave();
    cadMap();
  }
  function cadLpUI(n) {
    var b = $('cad-lp'), C = S.cad, nb = cadBarBeats(); if (!b) return;
    b.hidden = !n; b.setAttribute('aria-pressed', String(!!C.lp)); b.querySelector('span').textContent = 'Loop';
    b.title = C.lp ? 'Loop ' + cadLpNome(C.lp[0] * nb + (C.lp[2] || 0), C.lp[1] * nb + (C.lp[3] || nb)) + '. Clique para tocar tudo' : 'Loop: repetir só o trecho marcado na faixa em cima dos compassos'; b.setAttribute('aria-label', b.title);
  }
  function cadLpNome(lo, hi) {
    var nb = cadBarBeats(), a = Math.floor(lo / nb), b = Math.floor((hi - 1) / nb), i = lo % nb + 1, f = hi - b * nb;
    if (i === 1 && f === nb) return a === b ? 'no compasso ' + (a + 1) : 'do compasso ' + (a + 1) + ' ao ' + (b + 1);
    return a === b ? 'no compasso ' + (a + 1) + ', ' + (i === f ? 'tempo ' + i : 'tempos ' + i + ' a ' + f) : 'do compasso ' + (a + 1) + ', tempo ' + i + ', ao ' + (b + 1) + ', tempo ' + f;
  }
  /* sem trecho marcado, o compasso do acorde escolhido */
  function cadLpBtn() { var C = S.cad, P = cadPlan(), b; if (C.lp) { C.lz = C.lp; C.lp = null; } else if (C.lz) C.lp = C.lz; else { b = Math.floor((P.starts[C.sel] || 0) / P.bar); C.lp = C.lz = [b, b, 0, 0]; } cadRender(); }
  function cadLpToggle(bi) {
    var C = S.cad;
    if (!C.lp) C.lp = [bi, bi, 0, 0];
    else if (bi < C.lp[0]) { C.lp[0] = bi; C.lp[2] = 0; }
    else if (bi > C.lp[1]) { C.lp[1] = bi; C.lp[3] = 0; }
    else C.lp = null;
    if (C.lp) C.lz = C.lp;
    cadRender();
  }
  function cadEditor() {
    var C = S.cad, c = C.chords[C.sel], nb = cadBarBeats();
    mark('g-cadr', c.pc); rootNames('g-cadr', function (pc) { return degRoot(cadKeySym(cadCtr(), cadMode()), pc, c.q); }); mark('g-cadq', c.q); cadTabs(c.q);
    $('cad-sel').textContent = 'Acorde ' + (C.sel + 1) + ' de ' + C.chords.length;
    $('cad-selname').textContent = cadSym(c);
    $('panel-cad').style.setProperty('--ch', cadHue(c));
    $('cad-selnotes').textContent = cadPcs(c).join(' · ');
  }
  function cadUI() {
    var C = S.cad;
    cadSugUI();
    mark('g-cadkey', C.key); rootNames('g-cadkey', function (pc) { return mkRoot(cadKeySym(pc, cadMode0())); }); $('g-cadkey').dataset.modo = cadMode0(); mark('g-cadmeter', C.meter); mark('g-cadsty', C.sty);
    markTgl('g-cadopt', { loop: C.loop, count: C.count, click: C.click });
    if (cadDrM !== C.meter) cadDrBuild();
    midiUI();
    mark('g-caddr', C.dr); mark('g-cadbass', C.bass); if ($('bs-cad')) $('bs-cad').hidden = C.bass === 'off'; mark('g-cadsw', C.sw); mark('g-cadhu', C.hu); [].forEach.call($('g-cadsw').querySelectorAll('button'), function (b) { b.disabled = CAD_M[C.meter].sub !== 1; }); mark('g-caddv', C.dv); markTgl('g-caddf', { fill: C.fill }); $('cad-drx').classList.toggle('off', C.dr === 'off');
    $('cad-bpm').textContent = C.bpm; $('cad-range').value = C.bpm; $('cad-range').style.setProperty('--p', ((C.bpm - 40) / 160 * 100) + '%');
    $('cad-tn').textContent = tempoName(C.bpm) + (C.meter === '6/8' ? ' · pulso = semínima pontuada' : '');
    var ib = document.querySelectorAll('.ibtn');
    for (var q = 0; q < ib.length; q++) ib[q].setAttribute('aria-pressed', String(ib[q].dataset.id === Au.inst));
    if (typeof cboRender === 'function' && $('cbo-b')) cboRender();
    gSync();
  }
  /* histórico: guarda o estado da progressão antes de cada edição feita por cadSet */
  var CU = { u: [], r: [], max: 80 };
  function cadSnap(noSel) { var C = S.cad, o = { key: C.key, meter: C.meter, bpm: C.bpm, sty: C.sty, dr: C.dr, dv: C.dv, fill: C.fill, bass: C.bass, sw: C.sw, hu: C.hu, tn: C.tn, chords: C.chords }; if (!noSel) o.sel = C.sel; return JSON.stringify(o); }
  function cadHistUI() {
    var u = $('cad-undo'), r = $('cad-redo'); if (!u || !r) return;
    u.disabled = !CU.u.length; r.disabled = !CU.r.length;
  }
  function cadSet(fn) {
    var m = S.cad.meter, before = cadSnap(), b0 = cadSnap(true); fn(); cmCheck();
    if (S.cad.meter !== m) cadDurQuick();
    if (cadSnap(true) !== b0) { CU.u.push(before); if (CU.u.length > CU.max) CU.u.shift(); CU.r.length = 0; }
    cadRender(); cadUI(); cadSave(); cadHistUI();
  }
  function cadRestore(js) {
    var o = JSON.parse(js), C = S.cad, m = C.meter;
    Object.keys(o).forEach(function (k) { C[k] = o[k]; });
    C.sel = Math.max(0, Math.min(C.chords.length - 1, C.sel | 0)); cadDrFix(); cmState().msg = '';
    if (C.meter !== m) cadDurQuick();
    if (typeof ctbClose === 'function') ctbClose();
    cadRender(); cadUI(); cadSave(); cadHistUI();
  }
  function cadUndo() { if (!CU.u.length) return; CU.r.push(cadSnap()); cadRestore(CU.u.pop()); cadPreview(S.cad.chords[S.cad.sel]); }
  function cadRedo() { if (!CU.r.length) return; CU.u.push(cadSnap()); cadRestore(CU.r.pop()); cadPreview(S.cad.chords[S.cad.sel]); }
  document.addEventListener('keydown', function (e) {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    var k = (e.key || '').toLowerCase(), tg = e.target, bd = $('cad-board');
    if (k !== 'z' && k !== 'y') return;
    if (!bd || !bd.offsetParent) return;
    if (tg && tg.closest && tg.closest('input, textarea, select, [contenteditable="true"]')) return;
    e.preventDefault();
    if (k === 'y' || e.shiftKey) cadRedo(); else cadUndo();
  });
  function cadHalt() { if (Cad.isOn()) Cad.stop(); }
  function cadNote(m, t, vel, dur, len) { vel *= cadHv; if (cadSiteOn()) pluckSite(m, t, vel, dur); if (cadMidiOn()) midiNote(m, t, vel, len || dur); }
  /* bateria das Cadências: usa os mesmos sons gravados da aba Bateria; enquanto não carregam (ou se falharem), vale o som sintetizado */
  var CAD_SMP = { k: ['kick', 'k'], s: ['snare', 's'], r: ['sidestick', 'x'], h: ['hat-closed', 'h'], a: ['hat-open', 'a'], t1: ['tom-high', 't'], t2: ['tom-high', 't'], t3: ['tom-low', 'u'], c: ['crash', 'c'] };
  function cadKey(m, soft) { return S.dr.kit === 'es' && DRSTU[m[1]] ? '@' + DRSTU[m[1]] : m[0] + (soft ? '-s' : '-h'); }
  function cadWarm() {
    if (S.cad.bass !== 'off') sampWarm(S.dr.bi);
    var G = CAD_DR.filter(function (g) { return g.id === S.cad.dr; })[0]; if (!G) return;
    Object.keys(G.r).concat(['c', 's', 't2', 't3']).forEach(function (k) { var m = CAD_SMP[k]; if (m) [false, true].forEach(function (sf) { drFetch(cadKey(m, sf)); }); });
  }
  function cadHit(key, t, v) {
    v *= cadHv;
    if (cadSiteOn()) {
      var m = CAD_SMP[key], soft = v < 0.5, sk = m && cadKey(m, soft), buf = sk && DRB[sk];
      if (buf) {
        if (key === 'h') drChoke(t);
        var src = AC.c.createBufferSource(), g = AC.c.createGain();
        src.buffer = buf; g.gain.value = (sk.charAt(0) === '@' ? v : soft ? 0.95 : v) * DRTRIM[m[1]] * 0.96;
        if (S.dr.hl) src.playbackRate.value = 1 + (Math.random() - 0.5) * 2 * DRRV[S.dr.hl | 0];
        src.connect(g); g.connect(auDrums()); drRoomSend(g, DROOMK[key]); src.start(t);
        if (key === 'a') DV.dOpen = { g: g, src: src };
      } else { if (sk) drFetch(sk); DRUM[key](t, v); }
    }
    if (cadMidiOn()) {
      var n = MIDI.map[key];
      if (n >= 0 && n < 128) { midiRaw(t, [0x90 | MIDI.dch, n, Math.max(1, Math.min(127, Math.round(v * 118)))]); midiRaw(t + 0.1, [0x80 | MIDI.dch, n, 0]); }
    }
  }
  function midiNow(b, after) { MIDI.q.push({ at: performance.now() + (after || 0), b: b }); }
  function outUI() {
    if (typeof sampPaint === 'function') sampPaint();
    var lab = MIDI.out === 'site' ? 'Site' : MIDI.out === 'fm1' ? 'FM-1' : 'Site e FM-1';
    var v = $('cad-outv'); if (v) v.textContent = lab;
    var d = $('out-dot'); if (d) { d.hidden = MIDI.out === 'site'; d.classList.toggle('warn', !MIDI.dev); }
    var b = $('btn-out'); if (b) b.setAttribute('aria-label', 'Configurações de som. Saída: ' + lab + (MIDI.out !== 'site' ? (MIDI.dev ? ', conectado' : ', sem aparelho') : ''));
  }
  function midiUI() {
    if (!$('cad-midi')) return;
    outUI();
    mark('g-cadout', MIDI.out);
    if (!MIDI.acc && !MIDI.pend && MIDI.out !== 'site' && !$('cm-st').textContent) midiStatus();
    $('cad-midi').hidden = MIDI.out === 'site';
    $('cm-conn').hidden = !!MIDI.acc;
    $('cm-chc').value = String(MIDI.ch); $('cm-chd').value = String(MIDI.dch); $('cm-chb').value = String(MIDI.bch); $('cm-chp').value = String(MIDI.pch); $('cm-chm').value = String(MIDI.mch); latUI();
    $('cm-test').disabled = !MIDI.dev;
    var ins = $('cm-grid').querySelectorAll('input');
    for (var i = 0; i < ins.length; i++) if (document.activeElement !== ins[i]) ins[i].value = MIDI.map[ins[i].dataset.k];
  }
  buildSeg('g-cadout', [{ id: 'site', text: 'Site' }, { id: 'fm1', text: 'FM-1' }, { id: 'both', text: 'Os dois' }], function (id) {
    midiPanic(); MIDI.out = id; midiSave();
    midiStatus(); midiUI();
    if (id !== 'site') midiEnsure();
  });
  function latUI() { var r = $('cm-lat'); if (!r) return; r.value = String(MIDI.lat); $('cm-latv').textContent = (MIDI.lat > 0 ? '+' : '') + MIDI.lat + ' ms'; }
  $('cm-lat').addEventListener('input', function () { MIDI.lat = +this.value; latUI(); });
  $('cm-lat').addEventListener('change', function () { midiSave(); });
  [['cm-chc', 'ch'], ['cm-chd', 'dch'], ['cm-chb', 'bch'], ['cm-chp', 'pch'], ['cm-chm', 'mch']].forEach(function (x) {
    var sel = $(x[0]);
    for (var c = 0; c < 16; c++) { var op = document.createElement('option'); op.value = String(c); op.textContent = String(c + 1); sel.appendChild(op); }
    sel.addEventListener('change', function () { midiPanic(); MIDI[x[1]] = +sel.value; midiSave(); });
  });
  $('cm-port').addEventListener('change', function () {
    if (!MIDI.acc) return;
    var o = MIDI.acc.outputs.get($('cm-port').value);
    midiPanic(); MIDI.dev = o && o.state !== 'disconnected' ? o : null; MIDI.port = o ? o.name || '' : ''; midiSave(); midiStatus(); midiUI();
  });
  $('cm-conn').addEventListener('click', function () { midiEnsure(); });
  $('cm-test').addEventListener('click', function () {
    midiEnsure(function () {
      if (!MIDI.dev) { midiStatus(); return; }
      [48, 55, 60, 64].forEach(function (m, k) { midiNow([0x90 | MIDI.ch, m, 96], k * 30); midiNow([0x80 | MIDI.ch, m, 0], 1300 + k * 30); });
    });
  });
  MIDI_NAMES.forEach(function (n) {
    var lb = document.createElement('label'), bt = document.createElement('button'), inp = document.createElement('input');
    bt.type = 'button'; bt.className = 'b'; bt.textContent = n[1];
    inp.type = 'number'; inp.min = 0; inp.max = 127; inp.dataset.k = n[0]; inp.setAttribute('aria-label', 'Nota MIDI: ' + n[1]);
    bt.addEventListener('click', function () {
      midiEnsure(function () { if (!MIDI.dev) { midiStatus(); return; } midiNow([0x90 | MIDI.dch, MIDI.map[n[0]], 110]); midiNow([0x80 | MIDI.dch, MIDI.map[n[0]], 0], 180); });
    });
    inp.addEventListener('change', function () {
      var v = Math.round(+inp.value); if (!(v >= 0 && v < 128)) v = MIDI.map[n[0]]; MIDI.map[n[0]] = v; MIDI.mapSet = true; inp.value = v; midiSave();
    });
    lb.appendChild(bt); lb.appendChild(inp); $('cm-grid').appendChild(lb);
  });
  [['GM: SLOOP Dub no FM-1 e a maioria dos sintetizadores (padrão)', MIDI_GM], ['Teclas brancas, a partir do Dó', MIDI_WK]].forEach(function (pr) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'b'; b.textContent = pr[0];
    b.addEventListener('click', function () { MIDI.map = JSON.parse(JSON.stringify(pr[1])); MIDI.mapSet = true; midiSave(); midiUI(); });
    $('cm-pre').appendChild(b);
  });
  /* engrenagem: abre e fecha o painel de saída do som */
  (function () {
    var btn = $('btn-out'), pop = $('out-pop'), chip = $('cad-outchip');
    function place() {
      var wr = btn.parentNode.getBoundingClientRect(), vw = document.documentElement.clientWidth, w = pop.offsetWidth;
      var left = Math.max(12, Math.min(wr.right - w, vw - w - 12));
      pop.style.left = (left - wr.left) + 'px';
    }
    function open(on) {
      pop.hidden = !on; btn.setAttribute('aria-expanded', String(on));
      if (chip) chip.setAttribute('aria-expanded', String(on));
      if (on) { place(); midiUI(); }
    }
    btn.addEventListener('click', function () { open(pop.hidden); });
    if (chip) chip.addEventListener('click', function () { open(true); pop.scrollIntoView({ block: 'nearest' }); });
    /* fecha ao tocar fora ou com Esc */
    document.addEventListener('pointerdown', function (e) {
      if (pop.hidden || !e.target.closest) return;
      if (e.target.closest('.outw, #cad-outchip')) return;
      open(false);
    }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { open(false); btn.focus(); } });
    window.addEventListener('resize', function () { if (!pop.hidden) place(); });
  })();
  /* ---- som ---- */
  function cadStrum(vo, t, vel, dir, dur, len) {
    var sus = chInst(Au.inst).sus, sp = sus ? 0.006 : 0.024, ord = dir > 0 ? vo : vo.slice().reverse();
    ord.forEach(function (m, k) {
      var j = (Math.random() - 0.5) * 0.007, v = Math.min(1, vel * cadHv * (0.86 + Math.random() * 0.14) * (k === 0 && dir > 0 ? 1 : 0.92));
      if (cadSiteOn()) pluckSite(m, t + k * sp + j, v, dur);
      if (cadMidiOn()) midiNote(m, t + k * 0.012 + j, v, len || dur);
    });
  }
  /* linha de baixo: raiz no início de cada acorde e de cada compasso; "Raiz e quinta" põe a quinta no meio do compasso */
  /* região real do baixo: tônicas do Mi solto (28) ao Ré sustenido (39) */
  function cadBassMidi(c) { return 28 + (((cadLow(c) - 28) % 12) + 12) % 12; }
  function cadBassFifth(c) { var iv = QUALITY_BY_ID[c.q].iv; return iv.indexOf(7) >= 0 ? 7 : (iv.indexOf(6) >= 0 ? 6 : (iv.indexOf(8) >= 0 ? 8 : 7)); }
  function cadBassNote(m, t, vel, len) {
    vel *= cadHv;
    if (cadSiteOn()) { var oldI = Au.inst; Au.inst = S.dr.bi; try { pluckSite(m, t, vel, Math.min(len + 0.4, 3)); } finally { Au.inst = oldI; } }
    if (cadMidiOn()) midiNote(m, t, vel, len, MIDI.bch);
  }
  function cadBass(C, P, c, pos, rel, t) {
    if (C.bass === 'off') return;
    var barPos = pos % P.bar, rootHit = rel === 0 || barPos === 0, fi = P.nb >= 4 ? 2 : P.nb - 1, fifthHit = false;
    if (C.bass === 'rf' && !rootHit) fifthHit = barPos === fi * P.sub;
    if (!rootHit && !fifthHit) return;
    var left = (c.b * P.sub - rel) / P.sub * P.beatSec, ends = Math.min(left, (P.bar - barPos) / P.sub * P.beatSec);
    if (C.bass === 'rf' && rootHit && fi * P.sub > barPos) ends = Math.min(ends, (fi * P.sub - barPos) / P.sub * P.beatSec);
    cadBassNote(fifthHit ? cadBassMidi({ pc: c.pc }) + cadBassFifth(c) : cadBassMidi(c), t, fifthHit ? 0.66 : 0.82, Math.max(0.12, ends * 0.92));
  }
  function cadBassPreview() {
    try {
      ctxOk(); var C = S.cad, c = C.chords[C.sel], t = AC.c.currentTime + 0.03, r = cadBassMidi(c);
      cadBassNote(r, t, 0.82, 0.5); if (C.bass === 'rf') cadBassNote(cadBassMidi({ pc: c.pc }) + cadBassFifth(c), t + 0.55, 0.66, 0.5);
    } catch (e) { /* sem áudio */ }
  }
  var cadEnd = 0;
  var cadFrom = 0; /* posição inicial (passos) quando toca a partir do acorde selecionado */
  var Cad = mkClock({
    dur: function () { var p = cadPlan(); return p.beatSec / p.sub; },
    tick: function (i, t) {
      var C = S.cad, P = cadPlan(), ci = C.count && !cadAbOn ? P.bar : 0, jj = i - ci, j = jj + cadFrom;
      if (jj < 0) { var q0 = jj + P.bar; if (q0 % P.sub === 0) metClick(t, q0 === 0 ? 2 : 1, 'click', 0.9); return; }
      if (cadFim(P, j)) {
        if (!cadEnd) { if (C.dr !== 'off') cadDrEnd(t); var tok = cadEnd = Date.now(); setTimeout(function () { if (cadEnd === tok && Cad.isOn()) Cad.stop(); }, Math.max(0, (t - AC.c.currentTime)) * 1000 + 1300); }
        return;
      }
      var lpr = cadRng(P), pos = cadPosAt(P, j), k = cadIdxAt(P, pos), c = cadAbOld(j, k) ? { pc: cadAB.old.pc, q: cadAB.old.q, bass: cadAB.old.bass, b: C.chords[k].b } : C.chords[k], vo = cadVoice(c), st = P.starts[k], rel = pos - st, secs = c.b * P.beatSec;
      var tc = t, hh = CAD_JIT[C.hu | 0]; if (hh) t += Math.random() * hh; cadHv = hh ? 1 - Math.random() * CAD_VAR[C.hu | 0] : 1;
      if (lpr && pos === lpr[0] && rel > 0) { st = pos; rel = 0; secs = Math.max(1, (P.starts[k] + c.b * P.sub - pos) / P.sub) * P.beatSec; }
      if (C.click && pos % P.sub === 0) metClick(tc, pos % P.bar === 0 ? 2 : 1, 'click', 0.7);
      if (C.dr !== 'off' && pos % P.sub === 0) cadDrums(P, pos, t);
      var beatStart = rel % P.sub === 0, bi = rel / P.sub;
      cadBass(C, P, c, pos, rel, t);
      if (C.sty === 'hold') {
        if (rel === 0) cadStrum(vo, t, 0.95, 1, Math.min(secs * 0.98 + 0.5, 3.4), secs * 0.97);
      } else if (C.sty === 'beat') {
        if (rel === 0) cadStrum(vo, t, 0.95, 1, Math.min(P.beatSec * 1.6, 2.2), P.beatSec * 0.92);
        else if (beatStart) cadStrum(vo.slice(-3), t, 0.62, bi % 2 ? -1 : 1, Math.min(P.beatSec * 1.2, 1.6), P.beatSec * 0.85);
      } else if (beatStart) {
        var up = vo.slice(1), pat = [vo[0], up[0], up[1], up[2] !== undefined ? up[2] : up[0] + 12, up[1], up[0]], half = P.beatSec / 2;
        cadNote(pat[(bi * 2) % pat.length], t, bi === 0 ? 0.95 : 0.7, 1.6, half * 1.4);
        cadNote(pat[(bi * 2 + 1) % pat.length], t + half + cadSwShift(2, 4, P.beatSec), 0.62, 1.4, half * 1.4);
      }
    },
    vis: function (i) {
      var C = S.cad, P = cadPlan(), ci = C.count && !cadAbOn ? P.bar : 0, jj = i - ci, j = jj + cadFrom, board = $('cad-board'), ph = $('cad-ph');
      [].forEach.call(board.querySelectorAll('.cs.on'), function (e) { e.classList.remove('on'); });
      [].forEach.call(board.querySelectorAll('.tks i.on'), function (e) { e.classList.remove('on'); });
      [].forEach.call(board.querySelectorAll('.cb.cur'), function (e) { e.classList.remove('cur'); });
      if (jj < 0) { ph.hidden = true; $('cad-now').textContent = 'Contagem'; return; }
      if (cadFim(P, j)) return;
      var pos = cadPosAt(P, j), k = cadIdxAt(P, pos), nb = P.nb, beat = Math.floor(pos / P.sub), bar = Math.floor(beat / nb), bt = beat % nb;
      var velho = cadAbOld(j, k); C.cur = k; cmPlay(velho ? -1 : k);
      if (cadAbOn) { cadAB.ph = j < cadAB.r[1] - cadAB.r[0] ? 0 : 1; cadAbFace(); }
      [].forEach.call(board.querySelectorAll('.cs[data-i="' + k + '"]'), function (e) { e.classList.add('on'); });
      var cb = board.querySelector('.cb[data-bar="' + bar + '"]');
      if (cb) cb.classList.add('cur');
      if (cb) { var d = cb.querySelectorAll('.tks i')[bt]; if (d) d.classList.add('on'); ph.hidden = false; if (ph.parentNode !== cb) cb.appendChild(ph); ph.style.left = 'calc(6px + (100% - 12px) * ' + ((pos % P.bar) / P.bar) + ')'; }
      $('cad-now').textContent = (cadAbOn ? (cadAB.ph ? 'Depois · ' : 'Antes · ') : '') + cadSym(velho ? cadAB.old : C.chords[k]) + ' · compasso ' + (bar + 1) + ', tempo ' + (bt + 1);
    },
    begin: function () {
      cadEnd = 0; var b = $('cad-play'); playLbl(b, true); b.classList.add('on'); $('cad-board').classList.add('live');
    },
    end: function () {
      cadEnd = 0; midiPanic(); var b = $('cad-play'); playLbl(b, false); b.classList.remove('on'); $('cad-board').classList.remove('live');
      [].forEach.call($('cad-board').querySelectorAll('.on, .cur'), function (e) { e.classList.remove('on'); e.classList.remove('cur'); });
      $('cad-ph').hidden = true; $('cad-now').textContent = ''; S.cad.cur = -1; cmPlay(-1);
      if (cadAbOn) { cadAbOn = false; cadAB.ph = 1; cadAbFace(); cadAbUI(); }
    }
  });
  function cadToggle(fromSel) {
    if (Cad.isOn()) { Cad.stop(); return; }
    try { ctxOk(); cadWarm(); } catch (e) { /* sem áudio */ }
    var P0 = cadPlan(); cadFrom = fromSel === true && !cadLp(P0) ? (P0.starts[S.cad.sel] || 0) : 0;
    hearStop(); if (Met.isOn()) Met.stop(); if (Rit.isOn()) Rit.stop(); if (typeof Dru !== 'undefined' && Dru && Dru.isOn()) Dru.stop(); if (BT) BT.stop(); stopProg(); if (MIDI.out !== 'site' && !MIDI.acc) midiEnsure(); midiPanic(); Cad.start();
  }
  /* a troca vale enquanto a sequência for a mesma; mudar duração, andamento ou som não a apaga */
  function cadAbSig(dur) { var C = S.cad; return C.chords.map(function (c) { return c.pc + ':' + c.q + (c.bass >= 0 ? '/' + c.bass : '') + (dur ? ':' + c.b : ''); }).join(' ') + (dur ? ' ' + C.meter : ''); }
  function cadAbChk() {
    if (!cadAB) return;
    var ok = cadAbSig() === cadAB.sig;
    if (cadAbOn) { if (!ok || cadAbSig(true) !== cadAB.tocando) Cad.stop(); else cadAbFace(); }
    if (!ok) { cadAB = null; cadAbUI(); }
  }
  /* o cartão na sequência e a faixa mostram qual dos dois está soando */
  function cadAbFace() {
    var A = cadAB, el = $('cad-board').querySelector('.cs[data-i="' + A.i + '"]:not(.tie)'), c = cadAbOn && !A.ph ? A.old : S.cad.chords[A.i];
    if (el && c) { el.querySelector('strong').textContent = cadSym(c); el.style.setProperty('--ch', cadHue(c)); var rn = el.querySelector('.rn'); if (rn) rn.textContent = cadRoman(c); }
    $('ab-de').classList.toggle('on', cadAbOn && !A.ph); $('ab-para').classList.toggle('on', cadAbOn && !!A.ph);
  }
  function cadAbUI() {
    var A = cadAB, box = $('cad-ab'), b = $('ab-play');
    box.hidden = !A; box.parentNode.classList.toggle('tem-ab', !!A); if (!A) return;
    $('ab-de').textContent = cadSym(A.old); $('ab-para').textContent = cadSym(S.cad.chords[A.i]);
    b.innerHTML = (cadAbOn ? STOP_SVG : PLAY_SVG) + '<span>' + (cadAbOn ? 'Parar' : 'Antes e depois') + '</span>';
    b.setAttribute('aria-label', cadAbOn ? 'Parar' : 'Ouvir antes e depois');
  }
  /* no celular baixo, a gaveta cobriria a faixa: rola só o que falta */
  function cadAbVer() {
    var sh = document.querySelector('.cad-sheet'); if (!sh || !cadAB || window.innerWidth > 720) return;
    var d = $('cad-ab').getBoundingClientRect().bottom + 10 - sh.getBoundingClientRect().top;
    if (d > 0) window.scrollBy({ top: d, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function cadAbPlay() {
    var was = cadAbOn, P, lp, st;
    if (Cad.isOn()) Cad.stop();
    if (was || !cadAB) return;
    /* com um trecho em repetição que pega o acorde trocado, compara só o trecho */
    P = cadPlan(); lp = cadLp(P); st = P.starts[cadAB.i];
    cadAB.r = lp && st < lp[1] && st + S.cad.chords[cadAB.i].b * P.sub > lp[0] ? lp : [0, P.total];
    cadAB.ph = 0; cadAB.tocando = cadAbSig(true); cadAbOn = true;
    cadToggle(false); cadAbUI();
  }
  /* se a troca foi a última mudança, é o desfazer de sempre; se houve outra depois (duração, ritmo), volta só o acorde */
  function cadAbUndo() {
    var A = cadAB; if (!A) return;
    if (CU.u.length && CU.u[CU.u.length - 1] === A.topo) { cadUndo(); return; }
    cadSwapAt(A.i, A.old); cadAB = null; cadAbUI(); cadPreview(S.cad.chords[A.i]);
  }
  $('ab-play').addEventListener('click', cadAbPlay);
  $('ab-undo').addEventListener('click', cadAbUndo);
  function cadPreview(c) {
    try { ctxOk(); if (Cad.isOn()) return; pararTudo(); midiPanic(); cadStrum(cadVoice(c), AC.c.currentTime + 0.03, 0.95, 1, 1.8, 1.2); } catch (e) { /* sem áudio */ }
  }
  /* controles */
  $('cm-tog').addEventListener('click', function () { var m = cmState(); m.open = !m.open; try { localStorage.setItem('fretta_cmap2', m.open ? '1' : '0'); } catch (e) { /* ok */ } cadMap(); });
  if (window.matchMedia) { var cmMq = window.matchMedia('(max-width: 959px)'), cmMv = function () { cmSheetClose(); cadMap(); }; if (cmMq.addEventListener) cmMq.addEventListener('change', cmMv); else cmMq.addListener(cmMv); }
  buildSeg('g-cadkey', rootItems, function (id) {
    var C = S.cad, d = ((+id - C.key) % 12 + 12) % 12;
    cadSet(function () { C.chords.forEach(function (c) { c.pc = (c.pc + d) % 12; if (c.bass >= 0) c.bass = (c.bass + d) % 12; if (c.tk) c.tk = [(c.tk[0] + d) % 12, c.tk[1]]; }); if (C.tn) C.tn = [(C.tn[0] + d) % 12, C.tn[1]]; C.key = +id; });
  });
  var cadPre = $('g-cadpre');
  CAD_P.forEach(function (p) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'b'; b.dataset.id = p.id;
    b.innerHTML = '<b></b><small></small>'; b.firstChild.textContent = p.n; b.lastChild.textContent = p.s;
    b.addEventListener('click', function () { cadHalt(); cadSet(function () { cadLoadPreset(p); }); cadPreview(S.cad.chords[0]); });
    cadPre.appendChild(b);
  });
  (function () {
    var car = document.createElement('div'); car.className = 'cad-car';
    cadPre.parentNode.insertBefore(car, cadPre); car.appendChild(cadPre);
    function mk(dir, d) {
      var n = document.createElement('button'); n.type = 'button'; n.className = 'nav ' + dir;
      n.setAttribute('aria-label', dir === 'prev' ? 'Cadências anteriores' : 'Próximas cadências');
      n.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
      n.addEventListener('click', function () { cadPre.scrollBy({ left: (dir === 'prev' ? -1 : 1) * Math.max(180, cadPre.clientWidth * 0.8) }); });
      car.appendChild(n); return n;
    }
    var pv = mk('prev', 'M15 6l-6 6 6 6'), nx = mk('next', 'M9 6l6 6-6 6');
    function upd() { pv.hidden = cadPre.scrollLeft < 4; nx.hidden = cadPre.scrollLeft + cadPre.clientWidth >= cadPre.scrollWidth - 4; }
    cadPre.addEventListener('scroll', upd, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(upd).observe(cadPre); else window.addEventListener('resize', upd);
    upd();
  })();
  buildSeg('g-cadmeter', Object.keys(CAD_M).map(function (k) { return { id: k, text: k }; }), function (id) {
    cadHalt();
    cadSet(function () {
      var C = S.cad, ob = cadBarBeats(), r = CAD_M[id].n / ob;
      C.meter = id; cadDrFix();
      if (r !== 1) C.chords.forEach(function (c) { c.b = Math.max(1, Math.round(c.b * r)); });
    });
  });
  var CAD_IC = {"hold": "<svg viewBox=\"0 0 20 20\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3.500 10h13\" stroke-width=\"3\"/></svg>", "beat": "<svg viewBox=\"0 0 20 20\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 6v8M10 6v8M15 6v8\"/></svg>", "arp": "<svg viewBox=\"0 0 20 20\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 15l3-5 3 3 3-6 3 4\"/></svg>", "rep": "<svg viewBox=\"0 0 20 20\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 8V7.5A2.5 2.5 0 0 1 7.500 5H14M12 3l2.500 2L12 7M15 12v.5a2.500 2.500 0 0 1-2.500 2.500H6M8 17l-2.500-2L8 13\"/></svg>", "con": "<svg viewBox=\"0 0 20 20\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"10\" cy=\"11\" r=\"5.500\"/><path d=\"M10 8.500V11l1.800 1.200M8 3h4\"/></svg>", "clk": "<svg viewBox=\"0 0 20 20\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 17 5.500 4.500h9L13 17Z\"/><path d=\"M10 14 12.500 7.500M8.500 10.500h3\"/></svg>", "vir": "<svg viewBox=\"0 0 20 20\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 15l4-5 3 3 5-7M12.500 6H16v3.500\"/></svg>", "swr": "<svg viewBox=\"0 0 20 20\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 10h12\"/></svg>", "sw1": "<svg viewBox=\"0 0 20 20\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 12c3 0 3-4 6-4s3 4 6 4\"/></svg>", "sw2": "<svg viewBox=\"0 0 20 20\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 14c3 0 2-8 6-8s3 8 6 8\"/></svg>", "hu0": "<svg viewBox=\"0 0 20 20\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 10h12\"/></svg>", "hu1": "<svg viewBox=\"0 0 20 20\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 10.500c2-1 3 1 6 0s4-1 6 0\"/></svg>", "hu2": "<svg viewBox=\"0 0 20 20\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 11c1.500-3 2.500 3 4.500-1s2.500 3 4-1 2 2 3.500 0\"/></svg>"};
  function cadIcons(gid, map) {
    [].forEach.call($(gid).querySelectorAll('button'), function (b) {
      var k = map[b.dataset.id]; if (!k) return;
      b.classList.add('ib'); b.insertAdjacentHTML('afterbegin', CAD_IC[k]);
    });
  }
  buildSeg('g-cadsty', CAD_STY, function (id) { cadSet(function () { S.cad.sty = id; }); });
  buildSeg('g-cadsw', [{ id: 0, text: 'Reto' }, { id: 1, text: 'Leve' }, { id: 2, text: 'Forte' }], function (id) { cadSet(function () { S.cad.sw = +id; }); });
  buildSeg('g-cadhu', [{ id: 0, text: 'Não' }, { id: 1, text: 'Leve' }, { id: 2, text: 'Forte' }], function (id) { cadSet(function () { S.cad.hu = +id; }); });
  buildSeg('g-cadopt', [{ id: 'loop', text: 'Repetir' }, { id: 'count', text: 'Contagem' }, { id: 'click', text: 'Clique' }], function (id) { cadSet(function () { S.cad[id] = !S.cad[id]; }); }, 'tgl');
  buildSeg('g-cadbass', [{ id: 'off', text: 'Sem' }, { id: 'root', text: 'Raiz' }, { id: 'rf', text: 'Raiz e quinta' }], function (id) { cadSet(function () { S.cad.bass = id; }); if (id !== 'off' && !Cad.isOn()) cadBassPreview(); });
  buildSeg('g-caddv', CAD_DV, function (id) { cadSet(function () { S.cad.dv = +id; }); cadDrPreview(); });
  buildSeg('g-caddf', [{ id: 'fill', text: 'Nos finais de frase' }], function () { cadSet(function () { S.cad.fill = !S.cad.fill; }); }, 'tgl');
  cadIcons('g-cadsty', { hold: 'hold', beat: 'beat', arp: 'arp' }); cadIcons('g-cadsw', { 0: 'swr', 1: 'sw1', 2: 'sw2' }); cadIcons('g-cadhu', { 0: 'hu0', 1: 'hu1', 2: 'hu2' });
  cadIcons('g-cadopt', { loop: 'rep', count: 'con', click: 'clk' }); cadIcons('g-caddf', { fill: 'vir' });
  /* combo de instrumento */
  var CAD_I = [
    { id: 'guitar', t: 'Guitarra', d: 'Elétrica, com amplificador', k: 'decai', ic: INST_ICON.guitar },
    { id: 'nylon', t: 'Violão de nylon', d: 'Corda de nylon, timbre redondo', k: 'decai', ic: INST_ICON.guitar },
    { id: 'piano', t: 'Piano', d: 'Martelo e cordas', k: 'decai', ic: INST_ICON.piano },
    { id: 'rhodes', t: 'Piano elétrico', d: 'Timbre de sino, cauda longa', k: 'sustenta', ic: INST_ICON.piano },
    { id: 'organ', t: 'Órgão', d: 'Segura até o fim do acorde', k: 'sustenta', ic: INST_ICON.organ },
    { id: 'pad', t: 'Cordas', d: 'Naipe de cordas, suave e contínuo', k: 'sustenta', ic: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 6c1.6-2 3.100-2 4.500 0s3 2 4.500 0 3-2 4.500 0M1.5 10.500c1.600-2 3.100-2 4.500 0s3 2 4.500 0 3-2 4.500 0"/></svg>' },
    { id: 'flute', t: 'Flauta', d: 'Sopro suave, sustentada', k: 'sustenta', ic: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 10.500l11.500-5M3 12l11.500-5"/><circle cx="6.500" cy="9.300" r=".6" fill="currentColor"/><circle cx="9" cy="8.200" r=".6" fill="currentColor"/></svg>' },
    { id: 'synth', t: 'Synth suave', d: 'Quente e redondo', k: 'sustenta', ic: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.500 11V5l4.300 6V5l4.300 6V5l4.400 6"/></svg>' },
    { id: 'choir', t: 'Coral', d: 'Vozes reais em “ah”', k: 'sustenta', ic: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="5" cy="5" r="1.900"/><circle cx="11" cy="5" r="1.900"/><path d="M1.500 13c0-2.400 1.500-3.800 3.500-3.800S8.500 10.600 8.500 13M9.300 9.600c.5-.3 1.100-.4 1.700-.4 2 0 3.500 1.400 3.500 3.800"/></svg>' },
    { id: 'bell', t: 'Sino', d: 'Batida de sino, fundo de vidro', k: 'sustenta', ic: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 11.500c1.200-1 1.400-2.300 1.400-4.200a3.600 3.600 0 0 1 7.200 0c0 1.900.2 3.200 1.400 4.200zM6.800 13.800h2.400"/></svg>' }
  ];
  var CHEV = '<svg class="cv" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.500 4.500L6 8l3.500-3.500"/></svg>';
  var cboB = $('cbo-b'), cboL = $('cbo-l'), cboHi = 0;
  function cboIdx(id) { for (var i = 0; i < CAD_I.length; i++) if (CAD_I[i].id === id) return i; return 0; }
  function cboRender() {
    var cur = CAD_I[cboIdx(Au.inst)];
    if (cboB.dataset.cur !== cur.id) { cboB.dataset.cur = cur.id; cboB.innerHTML = cur.ic + '<span class="t">' + cur.t + '</span>' + CHEV; }
    [].forEach.call(cboL.children, function (li, i) { li.setAttribute('aria-selected', String(CAD_I[i].id === Au.inst)); li.classList.toggle('hi', i === cboHi); });
  }
  CAD_I.forEach(function (it, i) {
    var li = document.createElement('li'); li.setAttribute('role', 'option'); li.dataset.id = it.id;
    li.innerHTML = it.ic + '<span>' + it.t + '<small>' + it.d + '</small></span><em class="' + (it.k === 'sustenta' ? 's' : '') + '">' + it.k + '</em>';
    li.addEventListener('mousedown', function (e) { e.preventDefault(); });
    li.addEventListener('click', function () { cboPick(i); });
    cboL.appendChild(li);
  });
  function cboOpen(on) {
    cboL.hidden = !on; cboB.setAttribute('aria-expanded', String(on));
    if (on) { cboHi = cboIdx(Au.inst); cboRender(); }
  }
  function cboPick(i) {
    var id = CAD_I[i].id; instPick(id);
    cboOpen(false); cadUI(); cadPreview(S.cad.chords[S.cad.sel]); cboB.focus();
  }
  gtrUI($('gtx-cfg'));
  (function () { var h = document.createElement('div'); h.id = 'gtx-cad'; $('g-cadinst').parentNode.insertBefore(h, $('g-cadinst').nextSibling); gtrUI(h, function () { return Au.inst === 'guitar'; }, false, true); })();
  cboB.addEventListener('click', function () { cboOpen(cboL.hidden); });
  cboB.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (cboL.hidden) cboOpen(true); else { cboHi = (cboHi + (e.key === 'ArrowDown' ? 1 : CAD_I.length - 1)) % CAD_I.length; cboRender(); } }
    else if ((e.key === 'Enter' || e.key === ' ') && !cboL.hidden) { e.preventDefault(); cboPick(cboHi); }
    else if (e.key === 'Escape' && !cboL.hidden) { e.preventDefault(); cboOpen(false); }
  });
  document.addEventListener('click', function (e) { if (!cboL.hidden && !$('g-cadinst').contains(e.target)) cboOpen(false); });
  cboB.addEventListener('blur', function () { setTimeout(function () { if (!cboL.hidden && document.activeElement !== cboB) cboOpen(false); }, 120); });
  /* ---- Minhas progressões: biblioteca guardada no navegador, com exportar e abrir arquivo ---- */
  (function () {
    var KEY = 'fretta_cad_lib', btn = $('cad-lib'), pop = $('lib-pop'), list = $('lib-list'), nm = $('lib-name'), st = $('lib-st'), delId = null, delT = 0;
    function load() { try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
    function store(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); return true; } catch (e) { say('Não foi possível guardar neste navegador.', true); return false; } }
    function say(t, err) { st.textContent = t || ''; st.classList.toggle('err', !!err); }
    function clean(d) {
      if (!d || !CAD_M[d.meter] || !Array.isArray(d.chords) || !d.chords.length || d.chords.length > 64) return null;
      for (var i = 0; i < d.chords.length; i++) { var c = d.chords[i]; if (!c || !QUALITY_BY_ID[c.q] || !(c.pc >= 0 && c.pc < 12) || !(c.b >= 1 && c.b <= 64)) return null; }
      return {
        key: (d.key >= 0 && d.key < 12) ? d.key | 0 : 0, meter: d.meter, bpm: Math.max(40, Math.min(200, +d.bpm || 88)),
        sty: ['hold', 'beat', 'arp'].indexOf(d.sty) >= 0 ? d.sty : S.cad.sty, loop: d.loop !== false, count: !!d.count, click: !!d.click,
        dr: typeof d.dr === 'string' ? d.dr : 'off', dv: (d.dv === 0 || d.dv === 2) ? d.dv : 1, fill: d.fill !== false,
        bass: ['off', 'root', 'rf'].indexOf(d.bass) >= 0 ? d.bass : 'off', sw: d.sw === 1 || d.sw === 2 ? d.sw : 0, hu: d.hu === 1 || d.hu === 2 ? d.hu : 0,
        tn: cadTnOk(d.tn), chords: d.chords.map(function (c) { return cadCp(c); })
      };
    }
    function cur() { var C = S.cad; return { key: C.key, meter: C.meter, bpm: C.bpm, sty: C.sty, loop: C.loop, count: C.count, click: C.click, dr: C.dr, dv: C.dv, fill: C.fill, bass: C.bass, sw: C.sw, hu: C.hu, tn: C.tn, chords: C.chords.map(function (c) { return cadCp(c); }) }; }
    function render() {
      var a = load(); list.textContent = '';
      if (!a.length) { var e = document.createElement('li'); e.className = 'lib-empty'; e.textContent = 'Nenhuma progressão guardada. Dê um nome e toque em Salvar.'; list.appendChild(e); return; }
      a.forEach(function (it) {
        var li = document.createElement('li'), ln = document.createElement('span'), b1 = document.createElement('button'), b2 = document.createElement('button');
        ln.className = 'ln'; var t = document.createElement('b'); t.textContent = it.name; var m = document.createElement('small');
        m.textContent = it.d.chords.length + (it.d.chords.length === 1 ? ' acorde' : ' acordes') + ' · tom de ' + cadKeySym(it.d.key, it.d.chords.some(function (c) { return c.pc === it.d.key && cadKind(c.q) === 'min'; }) ? 'min' : 'maj') + ' · ' + Math.round(it.d.bpm) + ' BPM';
        ln.appendChild(t); ln.appendChild(m);
        b1.type = 'button'; b1.className = 'b tgl'; b1.textContent = 'Abrir'; b1.setAttribute('aria-label', 'Abrir ' + it.name);
        b2.type = 'button'; b2.className = 'b tgl'; b2.textContent = delId === it.id ? 'Confirmar' : 'Apagar'; b2.setAttribute('aria-label', 'Apagar ' + it.name);
        b1.addEventListener('click', function () {
          var d = clean(it.d); if (!d) { say('Esta progressão está danificada.', true); return; }
          cadHalt(); cadSet(function () { var C = S.cad; Object.keys(d).forEach(function (k) { C[k] = d[k]; }); C.sel = 0; cadDrFix(); });
          cadPreview(S.cad.chords[0]); say('“' + it.name + '” aberta. Desfazer volta ao que estava antes.');
        });
        b2.addEventListener('click', function () {
          if (delId !== it.id) { delId = it.id; clearTimeout(delT); delT = setTimeout(function () { delId = null; render(); }, 3000); render(); return; }
          clearTimeout(delT); delId = null; store(load().filter(function (x) { return x.id !== it.id; })); render(); say('Apagada.');
        });
        li.appendChild(ln); li.appendChild(b1); li.appendChild(b2); list.appendChild(li);
      });
    }
    function place() {
      pop.style.right = '0px'; var r = pop.getBoundingClientRect(), over = 12 - r.left;
      if (over > 0) pop.style.right = -over + 'px';
    }
    var casa = pop.parentNode, mqL = matchMedia('(max-width: 720px)'), scr = document.createElement('div');
    scr.className = 'lib-scr'; scr.addEventListener('click', function () { open(false); });
    function open(v) {
      var dk = v && mqL.matches;
      pop.classList.toggle('deck', dk);
      if (dk) { document.body.appendChild(scr); document.body.appendChild(pop); } else { scr.remove(); if (pop.parentNode !== casa) casa.appendChild(pop); }
      pop.hidden = !v; btn.setAttribute('aria-expanded', String(v));
      if (v) { say(''); render(); if (dk) pop.style.right = ''; else { place(); nm.focus(); } }
    }
    if (window.frettaSwipe) frettaSwipe(pop, { scrim: scr, mq: '(max-width: 720px)', close: function () { open(false); } });
    mqL.addEventListener('change', function () { if (!pop.hidden) open(false); });
    btn.addEventListener('click', function () { open(pop.hidden); });
    document.addEventListener('pointerdown', function (e) { if (!pop.hidden && !pop.classList.contains('deck') && e.target.closest && !e.target.closest('.libw')) open(false); }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { open(false); btn.focus(); } });
    window.addEventListener('resize', function () { if (!pop.hidden && !pop.classList.contains('deck')) place(); });
    function saveNow() {
      var name = nm.value.trim(); if (!name) { say('Escreva um nome para a progressão.', true); nm.focus(); return; }
      var a = load(), hit = null; a.forEach(function (x) { if (x.name.toLowerCase() === name.toLowerCase()) hit = x; });
      if (hit) { hit.d = cur(); hit.t = Date.now(); } else a.unshift({ id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: name, t: Date.now(), d: cur() });
      if (store(a)) { render(); say(hit ? 'Atualizada: ' + name + '.' : 'Guardada: ' + name + '.'); nm.value = ''; }
    }
    $('lib-save').addEventListener('click', saveNow);
    nm.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); saveNow(); } });
    $('lib-exp').addEventListener('click', function () {
      var a = load(); if (!a.length) { say('Salve ao menos uma progressão para exportar.', true); return; }
      try {
        var bl = new Blob([JSON.stringify({ fretta: 1, items: a }, null, 1)], { type: 'application/json' }), u = URL.createObjectURL(bl), l = document.createElement('a');
        l.href = u; l.download = 'fretta-progressoes.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
        say('Arquivo gerado: fretta-progressoes.json. Se nada baixar, abra o Fretta no Chrome, fora do claude.ai.');
      } catch (e) { say('Não foi possível gerar o arquivo nesta página.', true); }
    });
    $('lib-imp').addEventListener('click', function () { $('lib-file').click(); });
    $('lib-file').addEventListener('change', function () {
      var f = this.files && this.files[0], inp = this; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var o = JSON.parse(String(rd.result)), arr = Array.isArray(o) ? o : (o && o.items), n = 0, a = load();
          if (!Array.isArray(arr)) throw new Error('x');
          arr.forEach(function (it) { var d = clean(it && it.d); if (d && typeof it.name === 'string' && it.name.trim()) { a.unshift({ id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: it.name.trim().slice(0, 40), t: Date.now(), d: d }); n++; } });
          if (!n) { say('O arquivo não tem progressões válidas.', true); } else if (store(a.slice(0, 200))) { render(); say(n + (n === 1 ? ' progressão aberta do arquivo.' : ' progressões abertas do arquivo.')); }
        } catch (e) { say('Não consegui ler esse arquivo.', true); }
        inp.value = '';
      };
      rd.onerror = function () { say('Não consegui ler esse arquivo.', true); inp.value = ''; };
      rd.readAsText(f);
    });
    $('cad-lp').addEventListener('click', cadLpBtn);
    $('cad-board').addEventListener('click', function (e) { var n = e.target.closest && e.target.closest('.bn'); if (n) cadLpToggle(+n.dataset.bar); });
    $('cad-undo').addEventListener('click', function () { cadUndo(); });
    $('cad-redo').addEventListener('click', function () { cadRedo(); });
    cadHistUI();
  })();
  function cadBpm(v) { S.cad.bpm = Math.max(40, Math.min(200, Math.round(v))); cadUI(); cadSave(); }
  $('cad-bm').addEventListener('click', function () { cadBpm(S.cad.bpm - 1); });
  $('cad-bp').addEventListener('click', function () { cadBpm(S.cad.bpm + 1); });
  $('cad-range').addEventListener('input', function (e) { cadBpm(+e.target.value); });
  buildSeg('g-cadr', rootItems, function (id) { cadSet(function () { var c = S.cad.chords[S.cad.sel]; if (c.pc !== +id) delete c.bass; c.pc = +id; }); cadPreview(S.cad.chords[S.cad.sel]); });
  var cadTabs = qTabs($('g-cadq'), 'qtab-cad-', function (q, seg) {
    seg.appendChild(mkBtn({ id: q.id, text: q.sfx || 'Maior', aria: q.label }, '', function (id) { cadSet(function () { var c = S.cad.chords[S.cad.sel]; if (c.q !== id) delete c.bass; c.q = id; }); cadPreview(S.cad.chords[S.cad.sel]); }));
  });
  /* ---------- edição no próprio acorde: barra ao passar o mouse + arrastar para mudar de posição ---------- */
  var cdb = $('cad-board'), ctbI = -1, ctbT = 0;
  var cdr = { on: false, i: -1, k: -1, id: 0, x0: 0, y0: 0, tm: 0, type: 'mouse', ghost: null, line: null, just: false };
  var CTBI = {
    dm: '<path d="M3.5 8h9"/>', dp: '<path d="M8 3.5v9M3.5 8h9"/>',
    swap: '<path d="M3 5.5h9M9.500 3 12 5.500 9.500 8M13 10.500H4M6.500 8 4 10.500 6.500 13"/>',
    sug: '<path d="M6.200 10.800c-.2-1.300-1.700-2.100-1.700-4a3.500 3.500 0 0 1 7 0c0 1.900-1.500 2.700-1.700 4zM6.600 13.200h2.800"/>',
    add: '<path d="M8 3.500v9M3.500 8h9"/>', left: '<path d="M13 8H3M6.500 4.500 3 8l3.500 3.500"/>', right: '<path d="M3 8h10M9.500 4.500 13 8l-3.500 3.500"/>',
    clear: '<path d="M4 4l8 8M12 4l-8 8"/>',
    dup: '<rect x="5.5" y="5.5" width="7" height="7" rx="1.8"/><path d="M10.5 3.5H5A1.5 1.5 0 0 0 3.5 5v5.5"/>',
    del: '<path d="M3 5h10M6.5 5V3.5h3V5M4.5 5l.6 7.5h5.8L11.5 5"/>',
    more: '<circle cx="3.6" cy="8" r="1.1" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r="1.1" fill="currentColor" stroke="none"/><circle cx="12.4" cy="8" r="1.1" fill="currentColor" stroke="none"/>'
  };
  function ctbBtn(a, label, extra) { return '<button type="button" class="tb-b' + (extra || '') + '" data-a="' + a + '" aria-label="' + label + '" title="' + label + '"><svg viewBox="0 0 16 16" aria-hidden="true">' + CTBI[a] + '</svg></button>'; }
  function ctbItem(a, label, extra) { return '<button type="button" class="tm-i' + (extra || '') + '" data-a="' + a + '"><svg viewBox="0 0 16 16" aria-hidden="true">' + CTBI[a] + '</svg>' + label + '</button>'; }
  var ctb = document.createElement('div');
  ctb.className = 'cad-tb'; ctb.id = 'cad-tb'; ctb.hidden = true; ctb.setAttribute('role', 'toolbar'); ctb.setAttribute('aria-label', 'Editar acorde');
  ctb.innerHTML = ctbBtn('dm', 'Um tempo a menos') + '<output class="tb-d" id="ctb-dur"></output>' + ctbBtn('dp', 'Um tempo a mais') + '<button type="button" class="tb-swap" data-a="swap" aria-haspopup="menu" aria-label="Trocar acorde" title="Trocar por um substituto"><svg viewBox="0 0 16 16" aria-hidden="true">' + CTBI.swap + '</svg><span>Trocar</span></button>' + ctbBtn('dup', 'Duplicar acorde') + ctbBtn('del', 'Remover acorde', ' dng') + '<button type="button" class="tb-sug" data-a="sug" title="Sugestões de acorde" aria-label="Sugestões de acorde"><svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 13.5c-.2-1.6-2-2.6-2-5a4.5 4.5 0 0 1 9 0c0 2.400-1.800 3.400-2 5zM8 16.500h4"/></svg></button>' + ctbBtn('more', 'Mais opções') +
    '<div class="tb-menu" id="ctb-menu" hidden><span class="tm-h">Duração</span><div class="tm-r" id="ctb-durs"></div>' + ctbItem('sug', 'Sugestões de acorde', ' tm-sug') + ctbItem('add', 'Adicionar acorde depois') + ctbItem('left', 'Mover para a esquerda') + ctbItem('right', 'Mover para a direita') + ctbItem('clear', 'Limpar tudo') + '</div>';
  ctb.querySelector('[data-a="more"]').setAttribute('aria-haspopup', 'true');
  function ctq(id) { return ctb.querySelector('#' + id); }
  function ctbMenu(on) { ctq('ctb-menu').hidden = !on; ctb.querySelector('[data-a="more"]').setAttribute('aria-expanded', String(on)); }
  function ctbClose() { clearTimeout(ctbT); ctb.hidden = true; ctbI = -1; ctbMenu(false); }
  function ctbSync() { if (ctb.hidden) return; if (ctbI < 0 || ctbI >= S.cad.chords.length) ctbClose(); else ctbShow(ctbI); }
  /* o pop-up fica fixo no viewport: o board com rolagem corta o que sai dele. Acima do acorde; abaixo, se não couber */
  function ctbPlace(seg) {
    var r = seg.getBoundingClientRect(), w = ctb.offsetWidth, h = ctb.offsetHeight, up = r.top - h - 2;
    ctb.style.position = 'fixed';
    ctb.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left - 4)) + 'px';
    ctb.style.top = (up < 8 ? r.bottom + 8 : up) + 'px';
  }
  window.addEventListener('scroll', function () {
    if (ctb.hidden || ctbI < 0) return;
    var seg = cdb.querySelector('.cs[data-i="' + ctbI + '"]');
    if (seg) ctbPlace(seg);
  }, { passive: true });
  function ctbShow(i) {
    if (cdr.on) return;
    var C = S.cad, c = C.chords[i], seg = cdb.querySelector('.cs[data-i="' + i + '"]');
    if (!c || !seg) { ctbClose(); return; }
    clearTimeout(ctbT);
    if (ctbI !== i) ctbMenu(false);
    ctbI = i;
    ctq('ctb-dur').textContent = cadDurText(c.b);
    function dis(a, v) { ctb.querySelector('[data-a="' + a + '"]').disabled = v; }
    dis('dm', c.b <= 1); dis('dp', c.b >= 32); dis('del', C.chords.length <= 1); dis('left', i === 0); dis('right', i === C.chords.length - 1);
    [].forEach.call(ctq('ctb-durs').children, function (b) { b.classList.toggle('cur', +b.dataset.d === c.b); });
    ctb.hidden = false;
    if (ctb.parentNode !== document.body) document.body.appendChild(ctb);
    ctbPlace(seg);
  }
  cdb.addEventListener('mouseover', function (e) {
    if (cdr.on || !e.target.closest) return;
    var sg = e.target.closest('.cs');
    if (sg) ctbShow(+sg.dataset.i); else if (e.target.closest('.cad-tb')) clearTimeout(ctbT);
  });
  cdb.addEventListener('mouseout', function (e) {
    if (!e.target.closest) return;
    var from = e.target.closest('.cs, .cad-tb'); if (!from) return;
    var to = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest('.cs, .cad-tb') : null;
    if (to === from) return;
    clearTimeout(ctbT); ctbT = setTimeout(function () { if (ctq('ctb-menu').hidden) ctbClose(); }, 320);
  });
  /* a barra fica no body (fora do cdb): precisa dos próprios ouvintes, senão fecha ao passar o mouse nela */
  ctb.addEventListener('mouseover', function () { clearTimeout(ctbT); });
  ctb.addEventListener('mouseout', function (e) {
    var to = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest('.cs, .cad-tb') : null;
    if (to) return;
    clearTimeout(ctbT); ctbT = setTimeout(function () { if (ctq('ctb-menu').hidden) ctbClose(); }, 320);
  });
  cdb.addEventListener('focusin', function (e) { var sg = e.target.closest && e.target.closest('.cs'); if (sg && sg.matches(':focus-visible')) ctbShow(+sg.dataset.i); });
  document.addEventListener('pointerdown', function (e) {
    if (ctb.hidden || !e.target.closest) return;
    if (e.target.closest('.cad-tb, .cs')) return;
    ctbClose();
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (cdr.on) { dragClear(); return; }
    if (!ctb.hidden) { if (!ctq('ctb-menu').hidden) ctbMenu(false); else ctbClose(); }
  });
  ctb.addEventListener('click', function (e) {
    var bt = e.target.closest('button'); if (!bt || bt.disabled) return;
    var C = S.cad, i = ctbI; if (i < 0 || i >= C.chords.length) return;
    var a = bt.dataset.a;
    C.sel = i;
    if (a === 'sug' || a === 'swap') { var br = bt.getBoundingClientRect(); ctbClose(); cadRender(); cadUI(); cadSugAt(i, br.left, br.bottom + 8, true, a === 'swap'); return; }
    if (bt.dataset.d) { var v = +bt.dataset.d; cadSet(function () { C.chords[i].b = v; }); ctbMenu(false); }
    else if (a === 'more') { ctbMenu(ctq('ctb-menu').hidden); return; }
    else if (a === 'dm') cadSet(function () { C.chords[i].b = Math.max(1, C.chords[i].b - 1); });
    else if (a === 'dp') cadSet(function () { C.chords[i].b = Math.min(32, C.chords[i].b + 1); });
    else if (a === 'dup') { cadSet(function () { var c = C.chords[i]; C.chords.splice(i + 1, 0, cadCp(c)); C.sel = i + 1; }); ctbMenu(false); }
    else if (a === 'del') { cadSet(function () { if (C.chords.length > 1) C.chords.splice(i, 1); C.sel = Math.min(i, C.chords.length - 1); }); }
    else if (a === 'add') { ctbMenu(false); cadAdd(); }
    else if (a === 'left' || a === 'right') {
      var d = a === 'left' ? -1 : 1, nn = i + d;
      if (nn >= 0 && nn < C.chords.length) cadSet(function () { var t = C.chords[i]; C.chords[i] = C.chords[nn]; C.chords[nn] = t; C.sel = nn; });
      ctbMenu(false);
    }
    else if (a === 'clear') { ctbClose(); cadClearConfirm(); return; }
    ctbShow(S.cad.sel);
  });
  /* esticar/encurtar o acorde arrastando a borda direita */
  (function () {
    var rs = null, tip = null;
    function beatW() { var t = cdb.querySelectorAll('.cb .tks i'); return t.length > 1 ? (t[1].getBoundingClientRect().left - t[0].getBoundingClientRect().left) : 60; }
    cdb.addEventListener('pointerdown', function (e) {
      var h = e.target.closest && e.target.closest('.rz'); if (!h || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault(); e.stopImmediatePropagation();
      var i = +h.dataset.i, c = S.cad.chords[i]; if (!c) return;
      cadHalt(); ctbClose();
      rs = { i: i, b0: c.b, x0: e.clientX, w: beatW(), id: e.pointerId, b: c.b };
      document.body.classList.add('rz-drag'); try { cdb.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
      tip = document.createElement('div'); tip.className = 'rz-tip'; document.body.appendChild(tip);
      mv(e);
    }, true);
    function mv(e) {
      if (!rs) return;
      var nb = Math.max(1, Math.min(32, rs.b0 + Math.round((e.clientX - rs.x0) / rs.w)));
      if (nb !== rs.b) { rs.b = nb; S.cad.chords[rs.i].b = nb; S.cad.sel = rs.i; cadRender(); }   /* prévia ao vivo: o cartão cresce/encolhe enquanto arrasta */
      tip.textContent = cadDurText(rs.b); tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px';
    }
    function end(e, ok) {
      if (!rs) return; var r = rs; rs = null; tip.remove(); tip = null; document.body.classList.remove('rz-drag');
      try { cdb.releasePointerCapture(r.id); } catch (x) { /* ok */ }
      var C = S.cad; C.chords[r.i].b = r.b0;            /* volta ao valor original para o desfazer guardar o antes certo */
      if (ok && r.b !== r.b0) cadSet(function () { C.chords[r.i].b = r.b; C.sel = r.i; }); else cadRender();
    }
    cdb.addEventListener('pointermove', mv);
    cdb.addEventListener('pointerup', function (e) { end(e, true); });
    cdb.addEventListener('pointercancel', function (e) { end(e, false); });
    cdb.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.rz')) { e.stopPropagation(); e.preventDefault(); } }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && rs) end(e, false); });
  })();
  /* arrastar: mouse arrasta direto; no toque é preciso segurar um instante */
  function dragClear() {
    clearTimeout(cdr.tm); cdr.tm = 0;
    document.removeEventListener('pointermove', dragMove); document.removeEventListener('pointerup', dragUp); document.removeEventListener('pointercancel', dragUp);
    if (cdr.ghost) { cdr.ghost.remove(); cdr.ghost = null; }
    if (cdr.line) { cdr.line.remove(); cdr.line = null; }
    cdb.classList.remove('dragging');
    [].forEach.call(cdb.querySelectorAll('.cs.dg'), function (n) { n.classList.remove('dg'); });
    cdr.on = false; cdr.k = -1;
  }
  function dragBegin() {
    var c = S.cad.chords[cdr.i]; if (!c) { dragClear(); return; }
    cdr.on = true; ctbClose();
    cdb.classList.add('dragging');
    [].forEach.call(cdb.querySelectorAll('.cs[data-i="' + cdr.i + '"]'), function (n) { n.classList.add('dg'); });
    var g = document.createElement('div'); g.className = 'cad-ghost'; g.textContent = cadSym(c); g.style.setProperty('--ch', cadHue(c));
    g.style.transform = 'translate(' + (cdr.x0 + 12) + 'px,' + (cdr.y0 + 12) + 'px) rotate(-2deg)';
    document.body.appendChild(g); cdr.ghost = g;
    var l = document.createElement('div'); l.className = 'cad-drop'; l.hidden = true; cdb.appendChild(l); cdr.line = l;
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (er) { /* ok */ }
  }
  function dragMove(e) {
    if (e.pointerId !== cdr.id) return;
    if (!cdr.on) {
      if (Math.hypot(e.clientX - cdr.x0, e.clientY - cdr.y0) < 6) return;
      if (cdr.type !== 'mouse') { dragClear(); return; }
      dragBegin(); if (!cdr.on) return;
    }
    e.preventDefault();
    cdr.ghost.style.transform = 'translate(' + (e.clientX + 12) + 'px,' + (e.clientY + 12) + 'px) rotate(-2deg)';
    var el = document.elementFromPoint(e.clientX, e.clientY), t = el && el.closest ? el.closest('.cs, [data-add]') : null;
    var n = S.cad.chords.length, k = -1, at = null, side = 'l';
    if (t && cdb.contains(t)) {
      if (t.classList.contains('cs')) {
        var j = +t.dataset.i, r = t.getBoundingClientRect(), after = t.classList.contains('tie') || e.clientX > r.left + r.width / 2;
        var segs = cdb.querySelectorAll('.cs[data-i="' + j + '"]');
        k = after ? j + 1 : j; at = after ? segs[segs.length - 1] : segs[0]; side = after ? 'r' : 'l';
      } else { k = n; at = t; }
    }
    if (k === cdr.i || k === cdr.i + 1) k = -1;
    cdr.k = k;
    var ln = cdr.line;
    if (k < 0 || !at) { ln.hidden = true; return; }
    var br = cdb.getBoundingClientRect(), ar = at.getBoundingClientRect();
    ln.hidden = false;
    ln.style.left = ((side === 'r' ? ar.right + 2 : ar.left - 2) - br.left) + 'px';
    ln.style.top = (ar.top - br.top) + 'px'; ln.style.height = ar.height + 'px';
  }
  function dragUp(e) {
    if (e.pointerId !== cdr.id) return;
    var was = cdr.on, k = cdr.k, i = cdr.i, still = Math.hypot(e.clientX - cdr.x0, e.clientY - cdr.y0) < 10;
    dragClear();
    if (!was) return;
    cdr.just = true; setTimeout(function () { cdr.just = false; }, 60);
    if (e.type === 'pointerup' && cdr.type !== 'mouse' && still) { var mx = e.clientX, my = e.clientY; S.cad.sel = i; cadRender(); cadUI(); setTimeout(function () { cadSugAt(i, mx, my, true); }, 90); return; }
    if (e.type === 'pointercancel' || k < 0) return;
    var kk = k > i ? k - 1 : k;
    cadSet(function () { var C = S.cad, c = C.chords.splice(i, 1)[0]; C.chords.splice(kk, 0, c); C.sel = kk; });
    [].forEach.call(cdb.querySelectorAll('.cs[data-i="' + kk + '"]'), function (n) { n.classList.add('land'); });
    cadPreview(S.cad.chords[kk]);
  }
  cdb.addEventListener('pointerdown', function (e) {
    if (cdr.on || !e.target.closest) return;
    var sg = e.target.closest('.cs'); if (!sg || (e.pointerType === 'mouse' && e.button !== 0)) return;
    cdr.i = +sg.dataset.i; cdr.id = e.pointerId; cdr.x0 = e.clientX; cdr.y0 = e.clientY; cdr.type = e.pointerType || 'mouse';
    clearTimeout(cdr.tm);
    if (cdr.type !== 'mouse') cdr.tm = setTimeout(dragBegin, 380);
    document.addEventListener('pointermove', dragMove, { passive: false }); document.addEventListener('pointerup', dragUp); document.addEventListener('pointercancel', dragUp);
  });
  cdb.addEventListener('touchmove', function (e) { if (cdr.on) e.preventDefault(); }, { passive: false });
  cdb.addEventListener('contextmenu', function (e) { if (cdr.type !== 'mouse' && e.target.closest && e.target.closest('.cs')) e.preventDefault(); });
  /* atalhos de duração: valores em tempos do compasso atual */
  function cadDurQuick() {
    var nb = cadBarBeats(), host = ctq('ctb-durs'), vals = [];
    [1, nb / 2, nb, nb * 2, nb * 4].forEach(function (v) { if (Number.isInteger(v) && vals.indexOf(v) < 0) vals.push(v); });
    host.textContent = '';
    vals.forEach(function (v) {
      var b = document.createElement('button'); b.type = 'button'; b.dataset.d = v;
      b.textContent = v === 1 ? '1 tempo' : v === nb / 2 ? '½ compasso' : cadBarsText(v, nb);
      host.appendChild(b);
    });
  }
  function cadAdd() {
    cadSet(function () {
      var C = S.cad, cur = C.chords[C.sel], nb = cadBarBeats(), n = cadCp(cur, nb);
      C.chords.splice(C.sel + 1, 0, n); C.sel++;
    });
    cadPreview(S.cad.chords[S.cad.sel]);
  }
  /* menu de contexto (botão direito): o que combina depois deste acorde e por quem trocá-lo */
  var CTX = { el: null, i: 0 };
  function cadSubs(c) {
    var k = cadKind(c.q), out = [];
    function add(pc, q, why) { pc = (pc % 12 + 12) % 12; if (pc === c.pc && q === c.q) return; out.push({ pc: pc, q: q, why: why }); }
    if (k === 'dom') { add(c.pc + 6, '7', 'substituto de trítono'); add(c.pc + 7, 'm7', 'preparação ii-V'); add(c.pc, '7b9', 'com tensão'); add(c.pc, '13', 'com cor'); }
    else if (k === 'min') { add(c.pc + 3, 'maj7', 'relativa maior'); add(c.pc, 'm9', 'com 9ª'); }
    else if (k === 'hdim') { add(c.pc + 3, 'm7', 'três notas em comum'); add(c.pc, 'dim7', 'diminuto'); }
    else { add(c.pc + 9, 'm7', 'relativa menor'); add(c.pc + 4, 'm7', 'mediante'); add(c.pc, '6', 'com sexta'); add(c.pc, 'maj9' in QUALITY_BY_ID ? 'maj9' : 'add9', 'com 9ª'); }
    return out.filter(function (n) { return QUALITY_BY_ID[n.q]; }).slice(0, 4);
  }
  /* substitutos de um acorde já conferidos contra o que vem depois: primeiro os que encaixam, por último os que pedem outro acorde */
  function cadNx(i) { var C = S.cad, L = C.chords; return L[i + 1] || (C.loop && L.length > 1 ? L[0] : null); }
  function cadSubsFit(i) {
    var L = S.cad.chords, nx = cadNx(i);
    return cadSubs(L[i]).map(function (n, j) { var f = cadFit(n, nx); return { n: n, fit: f, o: (!f ? 1 : f.ok ? 0 : 2) * 10 + j }; }).sort(function (a, b) { return a.o - b.o; });
  }
  function cadSetBass(c, b) { if (b >= 0 && b !== c.pc) c.bass = b; else delete c.bass; }
  /* troca o acorde e mantém a duração */
  function cadSwapAt(i, n) {
    var c = S.cad.chords[i], old = { pc: c.pc, q: c.q, bass: c.bass }; if (n.pc === old.pc && n.q === old.q && n.bass === old.bass) return;
    cadSet(function () { var x = S.cad.chords[i]; x.pc = n.pc; x.q = n.q; cadSetBass(x, n.bass); });
    cadAB = { i: i, old: old, sig: cadAbSig(), topo: CU.u[CU.u.length - 1], ph: 1 }; cadAbUI();
  }
  function ctxClose() { if (CTX.el) { CTX.el.remove(); CTX.el = null; } }
  function ctxOpen(x, y, i, base, onPick) {
    ctxClose();
    var m = document.createElement('div'); m.className = 'cad-ctx'; m.setAttribute('role', 'menu'); m.setAttribute('aria-label', onPick.add ? 'Acordes que combinam' : 'Trocar ' + cadSym(base));
    /* cabeçalho: de onde se parte e onde o novo acorde entra (a vaga se preenche ao passar sobre uma opção) */
    var top = document.createElement('div'); top.className = 'cx-top';
    function tile(cls, c, leg) {
      var t = document.createElement('div'); t.className = 'cx-t ' + cls;
      function put(x, l) { if (x) { var f = /^V7\//.test(x.rn || '') ? 'D' : cadFunc(x); t.style.setProperty('--fh', CAD_FH[f]); } t.classList.toggle('vz', !x); t.innerHTML = '<b>' + (x ? cadSym(x) : '+') + '</b><small>' + l + '</small>'; }
      put(c, leg); t.put = put; return t;
    }
    var nx = cadNx(i), de = tile('de', base, cadRoman(base)), vaga = tile('vaga', null, 'entra aqui'), dep = tile('dep' + (nx ? '' : ' fim'), nx, nx ? cadRoman(nx) + (S.cad.chords[i + 1] ? '' : ' · volta') : 'fim');
    if (!nx) dep.querySelector('b').textContent = '‖';
    var tit = document.createElement('p'); tit.innerHTML = onPick.add ? 'Depois de <b>' + cadSym(base) + '</b>' : 'Trocar <b>' + cadSym(base) + '</b> por'; top.appendChild(tit);
    var fx0 = document.createElement('button'); fx0.type = 'button'; fx0.className = 'cx-x'; fx0.setAttribute('aria-label', 'Fechar sugestões'); fx0.textContent = '×'; fx0.addEventListener('click', ctxClose); top.appendChild(fx0);
    var fila = document.createElement('div'); fila.className = 'cx-fila'; fila.setAttribute('aria-hidden', 'true');
    (onPick.add ? [de, vaga, dep] : [de, dep]).forEach(function (t, k) { if (k) fila.appendChild(document.createElement('s')); fila.appendChild(t); });
    top.appendChild(fila);
    var key = document.createElement('div'); key.className = 'cx-key'; key.setAttribute('aria-hidden', 'true');
    [['Tônica', 150], ['Subdominante', 250], ['Dominante', 50]].forEach(function (x) { var k = document.createElement('span'); k.textContent = x[0]; k.style.setProperty('--fh', x[1]); key.appendChild(k); });
    top.appendChild(key); m.appendChild(top);
    function prever(n, troca) {
      de.put(troca && n ? n : base, troca && n ? 'no lugar de ' + cadSym(base) : cadRoman(base)); de.classList.toggle('nv', !!(troca && n));
      vaga.put(!troca ? n : null, !troca && n ? (n.rn || cadRoman(n)) : 'entra aqui');
      var ft = n && cadFit(n, nx), seta = fila.querySelector('s:last-of-type');
      seta.className = ft ? (ft.ok ? 'ok' : 'no') : '';
    }
    function sec(t, list, fn) {
      if (!list.length) return;
      var pg = document.createElement('div'); pg.className = 'cx-pg'; pags.appendChild(pg);
      var tb = document.createElement('button'); tb.type = 'button'; tb.textContent = CAD_SG_N[t] || t; tb.setAttribute('aria-pressed', String(!tabs.children.length)); tabs.appendChild(tb);
      tb.addEventListener('click', function () { pags.scrollTo({ left: pg.offsetLeft, behavior: 'smooth' }); });
      var h = document.createElement('div'); h.className = 'cx-h';
      var d = t === 'Do próprio tom' ? CAD_SG_D['Diatônico'] : t === 'Trocar por' ? 'Entram no lugar de ' + cadSym(base) + '.' : CAD_SG_D[t];
      if (d) { var sm = document.createElement('small'); sm.textContent = d; h.appendChild(sm); }
      pg.appendChild(h);
      var fits = function (n) { var f = cadFit(n, nx); return f && f.ok ? 1 : 0; };
      if (t !== 'Trocar por') list = list.slice().sort(function (a, b) { return fits(b) - fits(a); });   /* as trocas já vêm em ordem de cadSubsFit */
      if (list.some(fits)) { tb.classList.add('tem'); tb.title = 'Tem acorde que resolve no próximo'; }
      list.forEach(function (n) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'cx-i'; b.setAttribute('role', 'menuitem');
        /* cor pela função harmônica; a descrição não repete o grau que já está no selo */
        var rn = n.rn || cadRoman(n), f = /^V7\//.test(rn) ? 'D' : cadFunc(n), ft = cadFit(n, nx), rs = n.rn === 'IV7' ? null : cadResolve(n), why = ft ? '' : rs ? 'Puxa para ' + cadSym(rs) : n.why, head = why.split(', ')[0];
        if (head === rn || /^[b#]?[ivIV]+7?$/.test(head)) why = { T: 'tônica', S: 'subdominante', D: 'dominante', X: 'cor de fora do tom' }[f] + why.slice(head.length);
        b.style.setProperty('--fh', CAD_FH[f]);
        b.innerHTML = '<b>' + cadSym(n) + '</b><i>' + rn + '</i><em>' + (/^[b#]?[ivIV]+(?![a-zA-Z])/.test(why) ? why : why.charAt(0).toUpperCase() + why.slice(1)) + (ft ? '<span class="cx-fit ' + (ft.ok ? 'ok' : 'no') + '">' + ft.txt + '</span>' : '') + '</em>';
        b.addEventListener('click', function () { ctxClose(); fn(n); }); pg.appendChild(b);
        ['pointerenter', 'focus'].forEach(function (ev) { b.addEventListener(ev, function () { prever(n, t === 'Trocar por'); }); });
      });
    }
    var tabs = document.createElement('div'); tabs.className = 'cx-tabs'; top.appendChild(tabs);
    var pags = document.createElement('div'); pags.className = 'cx-pags'; m.appendChild(pags);
    if (onPick.add) cadNextGroups(base).forEach(function (g) { sec(g.cap === 'Diatônico' ? 'Do próprio tom' : g.cap, g.items, function (n) { onPick.add(n); }); });
    if (onPick.rep) sec('Trocar por', cadSubsFit(i).map(function (x) { var n = x.n; if (!cadInKey(n)) n.why += ' (fora do tom)'; return n; }), function (n) { onPick.rep(n); });
    document.body.appendChild(m); CTX.el = m;
    /* no computador, a fileira de categorias vira uma caixa de seleção (nada fica cortado) */
    var sel = null;
    if (tabs.children.length < 2) tabs.hidden = true;
    else if (window.matchMedia('(min-width: 960px) and (hover: hover)').matches) {
      sel = document.createElement('select'); sel.className = 'cx-sel'; sel.setAttribute('aria-label', 'Tipo de acorde');
      [].forEach.call(tabs.children, function (b, j) { var o = document.createElement('option'); o.value = j; o.textContent = b.textContent + (b.classList.contains('tem') ? '  •  resolve no próximo' : ''); sel.appendChild(o); });
      sel.addEventListener('change', function () { pags.scrollLeft = pags.children[+sel.value].offsetLeft; });
      tabs.hidden = true; top.appendChild(sel);
    }
    var cur = -1;
    function pagina() {
      var k = Math.round(pags.scrollLeft / (pags.clientWidth || 1)); if (k === cur || !pags.children[k]) return; cur = k;
      [].forEach.call(tabs.children, function (b, j) { b.setAttribute('aria-pressed', String(j === k)); });
      pags.style.height = pags.children[k].offsetHeight + 'px';
      if (sel) sel.value = k;
      var on = tabs.children[k]; tabs.scrollLeft = on.offsetLeft - (tabs.clientWidth - on.offsetWidth) / 2;
    }
    pags.addEventListener('scroll', pagina, { passive: true }); pagina();
    var r = m.getBoundingClientRect();
    m.style.left = Math.max(8, Math.min(x, innerWidth - r.width - 8)) + 'px'; m.style.top = Math.max(8, Math.min(y, innerHeight - r.height - 8)) + 'px';
    var f = m.querySelector('.cx-i'); if (f) f.focus({ preventScroll: true });
  }
  document.addEventListener('pointerdown', function (e) { if (CTX.el && !e.target.closest('.cad-ctx')) ctxClose(); }, true);
  document.addEventListener('scroll', function (e) { if (CTX.el && e.target && e.target.nodeType === 1 && CTX.el.contains(e.target)) return; ctxClose(); }, true); window.addEventListener('resize', ctxClose);
  document.addEventListener('keydown', function (e) {
    if (!CTX.el) return;
    var pg = CTX.el.querySelector('.cx-pags'), at = pg && pg.children[Math.round(pg.scrollLeft / (pg.clientWidth || 1))], its = [].slice.call((at || CTX.el).querySelectorAll('.cx-i')), k = its.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); ctxClose(); }
    else if (e.target.tagName === 'SELECT') { e.stopPropagation(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); its[(k + 1) % its.length].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); its[(k - 1 + its.length) % its.length].focus(); }
    else if (e.code === 'Space') { e.stopPropagation(); }
  }, true);
  function cadSugAt(i, x, y, onChord, soTroca) {
    var C = S.cad, nb = cadBarBeats(), base = C.chords[i], at = i; if (!base) return;
    function ins(n) { cadSet(function () { C.chords.splice(at + 1, 0, { pc: n.pc, q: n.q, b: Math.min(base.b, nb) }); C.sel = at + 1; }); cadPreview(C.chords[C.sel]); }
    function rp(n) { cadSwapAt(at, n); cadPreview(C.chords[at]); cadAbVer(); }
    ctxOpen(x, y, i, base, soTroca ? { rep: rp } : onChord ? { add: ins, rep: rp } : { add: ins });
  }
  /* segurar o "Novo acorde" no toque abre o mesmo menu; o toque curto continua adicionando */
  (function () {
    var bd = $('cad-board'), tm = 0, x0 = 0, y0 = 0, held = false, touch = false;
    function off() { clearTimeout(tm); }
    bd.addEventListener('pointerdown', function (e) {
      touch = e.pointerType !== 'mouse'; held = false; off();
      if (!touch || !e.target.closest('[data-add]')) return;
      x0 = e.clientX; y0 = e.clientY;
      tm = setTimeout(function () { held = true; try { if (navigator.vibrate) navigator.vibrate(12); } catch (er) { /* ok */ } cadSugAt(S.cad.chords.length - 1, x0, y0, false); }, 450);
    });
    bd.addEventListener('pointermove', function (e) { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 8) off(); });
    bd.addEventListener('pointerup', off); bd.addEventListener('pointercancel', off);
    bd.addEventListener('click', function (e) { if (held && e.target.closest('[data-add]')) { held = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    bd.addEventListener('contextmenu', function (e) { if (touch && e.target.closest('[data-add]')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  })();
  $('cad-board').addEventListener('contextmenu', function (e) {
    var C = S.cad, cs = e.target.closest('.cs'), ad = e.target.closest('[data-add]');
    if (!cs && !ad) return;
    e.preventDefault();
    if (cdr.type !== 'mouse' && cs) return;
    var i = cs ? +cs.dataset.i : C.chords.length - 1;
    if (cs) { C.sel = i; cadRender(); cadUI(); }
    cadSugAt(i, e.clientX, e.clientY, !!cs);
  });
  function cadFnUI() { var b = $('cad-fn'); b.setAttribute('aria-pressed', String(cadFn)); $('fn-key').hidden = !cadFn; }
  $('cad-fn').addEventListener('click', function () { cadFn = !cadFn; try { localStorage.setItem('fretta_cadfn', cadFn ? '1' : '0'); } catch (e) { /* ok */ } cadFnUI(); cadRender(); });
  cadFnUI();
  /* ferramentas ao lado do Tocar */
  (function () {
    var head = document.querySelector('.cad-head'), play = $('cad-play'), tools = document.createElement('div');
    tools.className = 'cad-tools'; tools.setAttribute('role', 'toolbar'); tools.setAttribute('aria-label', 'Ferramentas da sequência');
    function sep() { var e = document.createElement('span'); e.className = 'sep'; e.setAttribute('aria-hidden', 'true'); return e; }
    var hist = document.querySelector('.cad-hist');
    ['cad-undo', 'cad-redo'].forEach(function (id) { $(id).classList.add('ico'); });
    var clr = document.createElement('button'); clr.type = 'button'; clr.className = 'b tgl ib ico'; clr.id = 'cad-clear'; clr.title = 'Limpar a sequência'; clr.setAttribute('aria-label', 'Limpar a sequência');
    clr.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h12M8 6V4h4v2M6 6l.7 10h6.600L14 6M8.500 9.500v4M11.500 9.500v4"/></svg><span>Limpar a sequência</span>';
    tools.appendChild(hist); tools.appendChild(clr); tools.appendChild(sep());
    tools.appendChild($('cad-fn')); tools.appendChild($('cad-lp')); tools.appendChild(document.querySelector('.libw'));
    head.insertBefore(tools, play);
    /* no computador o "Copiar cifra" fica na linha da cifra; no celular essa linha não existe, então ele volta para a barra */
    var cp = $('cad-copy'), mqc = window.matchMedia('(max-width: 720px)');
    cp.setAttribute('aria-label', 'Copiar cifra'); cp.title = 'Copiar cifra';
    function lugar() {
      cp.classList.toggle('ico', mqc.matches);
      if (mqc.matches) tools.insertBefore(cp, clr); else document.querySelector('.cad-cif').appendChild(cp);
    }
    if (mqc.addEventListener) mqc.addEventListener('change', lugar); else mqc.addListener(lugar);
    lugar();
  })();
  /* limpar a sequência: pede confirmação; fica um acorde só (a tônica) e dá para desfazer */
  function cadClearConfirm() {
    var C = S.cad;
    if (C.chords.length <= 1 && C.chords[0] && C.chords[0].q === 'maj' && C.chords[0].pc === C.key) return;
    drBox('Limpar a sequência?', C.chords.length + (C.chords.length === 1 ? ' acorde será removido' : ' acordes serão removidos') + '. Dá para desfazer com Ctrl+Z.', function () {}, function (row) {
      var c = hx('button', 'b', 'Cancelar'); c.type = 'button'; c.addEventListener('click', drBoxClose);
      var d = hx('button', 'b dr-danger', 'Limpar'); d.type = 'button';
      d.addEventListener('click', function () { drBoxClose(); cadHalt(); ctbClose(); cadSet(function () { C.tn = null; C.chords = [{ pc: C.key, q: 'maj', b: cadBarBeats() }]; C.sel = 0; }); });
      row.appendChild(c); row.appendChild(d);
    });
  }
  $('cad-clear').addEventListener('click', cadClearConfirm);
  $('cad-copy').addEventListener('click', function () {
    var b = $('cad-copy'), txt = cadCifra();
    function done(ok) { var sp = b.querySelector('span'); sp.textContent = ok ? 'Copiado' : 'Não foi possível copiar'; setTimeout(function () { sp.textContent = 'Copiar cifra'; }, 1400); }
    try { navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); }); } catch (e) { done(false); }
  });
  /* cifra editável: clique no texto, escreva e confirme com Enter (Esc cancela) */
  (function () {
    var code = $('cad-cifra'); if (!code) return;
    code.tabIndex = 0; code.setAttribute('role', 'button'); code.title = 'Clique para editar a cifra'; code.classList.add('edt');
    function parseCifra(txt) {
      var nb = cadBarBeats(), bars = String(txt).split('|').map(function (b) { return b.trim(); }).filter(Boolean), out = [], bad = null;
      if (bars.length === 1 && bars[0].indexOf(' ') < 0 && txt.indexOf('|') < 0) bars = [bars[0]];
      if (bars.length <= 1 && String(txt).indexOf('|') < 0) bars = String(txt).split(/[\s,;]+(?![^()]*\))/).filter(Boolean);   // sem barras: um acorde por compasso
      bars.forEach(function (bar) {
        if (bad) return;
        var tk = bar.split(/[\s,;]+(?![^()]*\))/).filter(Boolean), n = tk.length, base = Math.floor(nb / n), extra = nb - base * n;
        if (!n) return;
        if (base < 1) { bad = 'Muitos acordes em um compasso: ' + bar; return; }
        tk.forEach(function (t, i) {
          var d = base + (i < extra ? 1 : 0);
          if (t === '%') { if (!out.length) { bad = '"%" precisa de um acorde antes'; return; } out[out.length - 1].b += d; return; }
          var c = window.FrettaAPI && FrettaAPI.parseChord(t); if (!c) { if (!bad) bad = 'Acorde não reconhecido: ' + t; return; }
          var n = { pc: c.pc, q: c.q, b: d }; if (c.bass >= 0) n.bass = c.bass; out.push(n);
        });
      });
      if (!bad && !out.length) bad = 'Escreva ao menos um acorde';
      if (!bad && out.length > 64) bad = 'No máximo 64 acordes';
      return { list: out, err: bad };
    }
    function edit() {
      if (code.querySelector('input')) return;
      var cur = cadCifra(), inp = document.createElement('input'), msg = document.createElement('small'), wrap = document.createElement('span');
      inp.type = 'text'; inp.value = cur; inp.spellcheck = false; inp.autocomplete = 'off'; inp.className = 'cif-in'; inp.setAttribute('aria-label', 'Editar a cifra. Separe os compassos com barra vertical.');
      msg.className = 'cif-err'; msg.setAttribute('role', 'alert'); msg.hidden = true; wrap.className = 'cif-ed'; wrap.appendChild(inp); wrap.appendChild(msg);
      code.textContent = ''; code.appendChild(wrap); inp.focus(); inp.select();
      var done = false;
      function back() { done = true; code.textContent = cadCifra(); code.focus({ preventScroll: true }); }
      function apply() {
        var r = parseCifra(inp.value);
        if (r.err) { inp.setAttribute('aria-invalid', 'true'); msg.textContent = r.err; msg.hidden = false; return false; }
        done = true; cadHalt(); if (typeof ctbClose === 'function') ctbClose();
        cadSet(function () { var C = S.cad; r.list.forEach(function (c, j) { var a = C.chords[j]; if (a && a.pc === c.pc && a.q === c.q) { if (a.sc) c.sc = a.sc; if (a.tk) c.tk = a.tk; } }); C.chords = r.list; C.sel = Math.min(C.sel, C.chords.length - 1); });
        code.textContent = cadCifra(); code.focus({ preventScroll: true }); return true;
      }
      inp.addEventListener('input', function () { inp.removeAttribute('aria-invalid'); msg.hidden = true; });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); apply(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); back(); } });
      inp.addEventListener('blur', function () { if (done) return; if (inp.value.trim() === cur.trim() || !apply()) { if (!done) { /* mantém aberto com erro */ if (inp.value.trim() === cur.trim()) back(); } } });
    }
    code.addEventListener('click', edit);
    code.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target === code) { e.preventDefault(); edit(); } });
  })();
  $('cad-play').addEventListener('click', function () { cadToggle(false); });
  $('cad-board').addEventListener('click', function (e) {
    if (cdr.just) { cdr.just = false; return; }
    var a = e.target.closest('[data-add]'); if (a) { cadAdd(); return; }
    var s = e.target.closest('.cs'); if (!s) return;
    var i = +s.dataset.i; S.cad.sel = i; cadRender(); cadUI();
    var f = $('cad-board').querySelector('.cs[data-i="' + i + '"]'); if (f) f.focus({ preventScroll: true });
    cadPreview(S.cad.chords[i]);
    ctbShow(i);
  });
  $('cad-board').addEventListener('keydown', function (e) {
    var s = e.target.closest && e.target.closest('.cs'); if (!s) return;
    var C = S.cad, i = +s.dataset.i;
    if (e.altKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      var mv = i + (e.key === 'ArrowRight' ? 1 : -1); e.preventDefault();
      if (mv >= 0 && mv < C.chords.length) {
        cadSet(function () { var t = C.chords[i]; C.chords[i] = C.chords[mv]; C.chords[mv] = t; C.sel = mv; });
        var fm = $('cad-board').querySelector('.cs[data-i="' + mv + '"]'); if (fm) fm.focus({ preventScroll: true });
      }
      return;
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      var n = Math.max(0, Math.min(C.chords.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1))); e.preventDefault();
      C.sel = n; cadRender(); cadUI(); var f = $('cad-board').querySelector('.cs[data-i="' + n + '"]'); if (f) f.focus({ preventScroll: true });
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && C.chords.length > 1) {
      e.preventDefault(); C.sel = i; cadSet(function () { C.chords.splice(i, 1); C.sel = Math.min(i, C.chords.length - 1); });
      var f2 = $('cad-board').querySelector('.cs[data-i="' + C.sel + '"]'); if (f2) f2.focus({ preventScroll: true });
    }
  });
  cadDurQuick(); playLbl($('cad-play'), false);
  cadRender(); cadUI();

  /* ---------- harmonia por trás: acorde da escala e “escala sobre o acorde” ---------- */
  var hear = { mode: null, loop: false, ctx: null, timers: [] };
  var hearCtx = null;
  var ICON = {
    chord: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle class="f" cx="8" cy="3.5" r="1.5"/><circle class="f" cx="8" cy="8" r="1.5"/><circle class="f" cx="8" cy="12.5" r="1.5"/></svg>',
    scale: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 13h3v-3h3V7h3V4h3"/></svg>',
    both: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h3V6h3V4h3V2.5h3"/><circle class="f" cx="4" cy="12" r="1.3"/><circle class="f" cx="8" cy="12" r="1.3"/><circle class="f" cx="12" cy="12" r="1.3"/></svg>'
  };
  function stackedChord(semis) {
    var s = semis.slice().sort(function (a, b) { return a - b; });
    function has(x) { return s.indexOf(x) >= 0; }
    if (s.length === 7) return [s[0], s[2], s[4], s[6]];
    var third = has(4) ? 4 : has(3) ? 3 : 4;
    var fifth = has(7) ? 7 : (third === 4 && has(8)) ? 8 : has(6) ? 6 : 7;
    var sev = has(10) ? 10 : has(11) ? 11 : null;
    return sev === null ? [0, third, fifth] : [0, third, fifth, sev];
  }
  function hearFor(sc, rootPc, iv) {
    var semis = sc.semis.slice().sort(function (a, b) { return a - b; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
    iv = iv || stackedChord(semis);
    var q = QUALITIES.filter(function (x) { return x.iv.join() === iv.join(); })[0];
    return { rootPc: rootPc, semis: semis, iv: iv, name: q ? chRoot(rootPc, q.id).sym + q.sfx : null };
  }
  function hearClear() { hear.timers.forEach(clearTimeout); hear.timers = []; }
  function hearStop() {
    seqPara(); ouvEsp = null;
    var was = hear.mode; hearClear(); hear.mode = null;
    if (was) pararTudo();
    hearUI();
  }
  function hearUI() {
    csSom();
    [].forEach.call(document.querySelectorAll('.htim'), function (b) { b.hidden = Au.inst !== 'guitar'; });
    var bs = document.querySelectorAll('.hbtn');
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', String(bs[i].dataset.id === hear.mode));
    var ib = document.querySelectorAll('.ibtn');
    for (var q = 0; q < ib.length; q++) ib[q].setAttribute('aria-pressed', String(ib[q].dataset.id === Au.inst));
    var ls = document.querySelectorAll('.hloop');
    for (var j = 0; j < ls.length; j++) ls[j].setAttribute('aria-pressed', String(hear.loop));
    var ms = document.querySelectorAll('.mplay');
    for (var k = 0; k < ms.length; k++) ms[k].setAttribute('aria-pressed', String(hear.mode === 'both' && hear.ctx && hear.ctx.rootPc + ':' + hear.ctx.semis.join() === ms[k].dataset.key));
  }
  function hearPulse(pcs) {
    Object.keys(pos).forEach(function (k) {
      var p = pos[k]; if (p.cls === 'pos' || pcs.indexOf(pcAt(p.s, p.f)) < 0) return;
      p.g.classList.remove('hit'); void p.g.getBoundingClientRect(); p.g.classList.add('hit');
    });
  }
  function hearPlay(kind, ctx) {
    ctx = ctx || hearCtx; if (!ctx) return;
    hearClear(); pararTudo(); hear.mode = kind; hear.ctx = ctx;
    try { ctxOk(); } catch (e) { hear.mode = null; hearUI(); return; }
    hearUI();
    var t0 = AC.c.currentTime + 0.06, rm = 48 + ctx.rootPc;
    var chord = ctx.iv.map(function (s) { return rm + s; });
    var up = ctx.semis.map(function (s) { return rm + 12 + s; }); up.push(rm + 24);
    var seq = up.concat(up.slice(0, -1).reverse());
    var step = 0.5, lead = kind === 'both' ? 1.1 : 0, total;
    function at(delay, pcs) { hear.timers.push(setTimeout(function () { hearPulse(pcs); }, delay * 1000)); }
    if (kind === 'chord') {
      chord.forEach(function (m, i) { pluck(m, t0 + i * 0.07, 0.9, 3.2); });
      pluck(rm - 12, t0, 1, 3.2);
      at(0, ctx.iv.map(function (s) { return (ctx.rootPc + s) % 12; }));
      total = 3.2;
    } else {
      total = lead + seq.length * step + 0.6;
      if (kind === 'both') {
        chord.forEach(function (m) { padNote(m, t0, total, 1, 'sawtooth'); });
        padNote(rm - 12, t0, total, 1.5, 'sine');
        at(0, ctx.iv.map(function (s) { return (ctx.rootPc + s) % 12; }));
      }
      seq.forEach(function (m, i) { pluck(m, t0 + lead + i * step, 1, 0.9); at(lead + i * step, [m % 12]); });
    }
    hear.timers.push(setTimeout(function () { if (hear.loop && kind !== 'chord') hearPlay(kind, ctx); else hearStop(); }, total * 1000));
  }

  /* Acorde × escala: quatro jeitos de ouvir e um play só */
  var CS_MODOS = [
    { id: 'base', text: 'Base para solar', icone: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8a5 4 0 0 1 5-4h3.500M9.500 2l2 2-2 2M13 8a5 4 0 0 1-5 4H4.500M6.500 14l-2-2 2-2"/></svg>', dica: 'A base toca em loop e você sola por cima.' },
    { id: 'chord', text: 'Só o acorde', icone: ICON.chord, dica: 'O acorde soando, para fixar a cor dele no ouvido.' },
    { id: 'scale', text: 'Só a escala', icone: ICON.scale, dica: 'A escala sobe e desce sozinha.' },
    { id: 'both', text: 'Escala no acorde', icone: ICON.both, dica: 'A escala sobe e desce por cima do acorde: ouça onde tensiona e onde resolve.' }
  ];
  var OUVIR = [
    { p: 'cs', st: 'k', study: 'k-study', modos: CS_MODOS },
    { p: 'a', st: 'a', study: 'a-study', modos: [CS_MODOS[0],
      { id: 'arp', text: 'Só o arpejo', icone: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.500 12L5 4l3 7 3-7 3.500 8"/></svg>', dica: 'O arpejo sobe e desce pela posição escolhida, e cada nota acende no braço.' },
      CS_MODOS[1]] },
    { p: 'i', st: 'i', study: 'i-study', modos: [
      { id: 'inv', text: 'Em sequência', icone: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 5h10M9.500 2.500L12 5 9.500 7.500M14 11H4M6.500 8.500L4 11l2.500 2.500"/></svg>', dica: 'As inversões tocam uma depois da outra, subindo o braço nas cordas escolhidas.' },
      { id: 'chord', text: 'Só esta', icone: ICON.chord, dica: 'A inversão do desenho soando, para fixar a cor dela no ouvido.' }] }
  ];
  OUVIR.push({ p: 's', st: 's', study: 's-study', modos: CS_MODOS });
  var EST_DE = { arp: 'arpejo', inv: 'inversoes' };
  /* nem toda escala tem base gravada para solar: sem ela, começa pela escala sozinha */
  function ouvModo(o) { var m = S[o.st].modo || o.modos[0].id; return o.p === 's' && m === 'base' && $('mode-bar').hidden ? 'scale' : m; }
  /* play à espera do timbre: o segundo toque cancela, e parar o som ou sair da aba também */
  var ouvEsp = null;
  function ouvSom(o, id, fn) {
    var e = ouvEsp = { p: o.p };
    sampThen(id, function () { if (ouvEsp !== e) return; ouvEsp = null; fn(); csSom(); });
  }
  function ouvTocando(o) {
    if (ouvEsp) return ouvEsp.p === o.p;
    var m = ouvModo(o);
    if (m === 'base') return !!window.PlanBase && (o.p === 's' ? !!PlanBase.playing() : PlanBase.playing() === 'cs');
    if (EST_DE[m]) return !!EST && EST.on === EST_DE[m];
    if (m === 'chord' && o.p !== 's') return !!ipPlay || hear.mode === 'chord';
    return hear.mode === m;
  }
  function csSom() {
    if (!OUVIR) return;
    OUVIR.forEach(function (o) {
      var play = $(o.p + '-play'), box = $(o.p + '-modos'), lp = $(o.p + '-loop'); if (!play || !S[o.st] || !box.children.length) return;
      var m = ouvModo(o), on = ouvTocando(o);
      [].forEach.call(box.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.m === m)); });
      $(o.p + '-dica').textContent = o.modos.filter(function (x) { return x.id === m; })[0].dica;
      $(o.study).hidden = m !== o.modos[0].id;
      if (o.p === 's') { box.children[0].hidden = $('mode-bar').hidden; $('hear-note').hidden = m !== 'chord' && m !== 'both'; }
      $(o.p + '-som').value = Au.inst; $(o.p + '-aj').hidden = Au.inst !== 'guitar';
      if (lp) { lp.hidden = m !== 'scale' && m !== 'both'; lp.setAttribute('aria-checked', String(hear.loop)); }
      var ld = !!ouvEsp && on;
      play.classList.toggle('on', on); play.classList.toggle('ld', ld); play.setAttribute('aria-busy', String(ld)); play.setAttribute('aria-label', ld ? 'Carregando o som. Toque para cancelar' : on ? 'Parar' : 'Tocar');
      play.innerHTML = on ? '<svg viewBox="0 0 10 10" aria-hidden="true"><rect x="1.8" y="1.8" width="6.4" height="6.4" rx="1.2"/></svg>' : '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2.4 1.2v7.6l6.4-3.8z"/></svg>';
    });
  }
  function csParaSom() {
    if (window.PlanBase && (PlanBase.playing() === 'cs' || S.tab === 'scales' && PlanBase.playing())) PlanBase.stop();
    if (EST) estPara(); hearStop(); pararTudo();
  }
  OUVIR.forEach(function (o) {
    o.modos.forEach(function (it) {
      var b = document.createElement('button'); b.type = 'button'; b.dataset.m = it.id; b.className = 'k-' + ({ base: 'bas', scale: 'esc', both: 'esc', arp: 'arp', inv: 'arp', chord: 'aco' }[it.id] || 'aco'); b.innerHTML = it.icone + '<span></span>'; b.querySelector('span').textContent = it.text;
      b.addEventListener('click', function () { if (ouvModo(o) !== it.id) csParaSom(); S[o.st].modo = it.id; csSom(); });
      $(o.p + '-modos').appendChild(b);
    });
    CH_INSTS.forEach(function (it) { var x = document.createElement('option'); x.value = it.id; x.textContent = it.text; $(o.p + '-som').appendChild(x); });
    $(o.p + '-som').addEventListener('change', function () { var v = this.value; csParaSom(); instPick(v); csSom(); });
    if ($(o.p + '-loop')) $(o.p + '-loop').addEventListener('click', function () { hear.loop = !hear.loop; hearUI(); });
    $(o.p + '-aj').addEventListener('click', function () {
      csParaSom();
      drBox('Guitarra', 'Vale para o app todo', function (bx) { bx.classList.add('wide'); gtrUI(bx, null, true); }, function (row) { var d = drOkBtn(); d.addEventListener('click', drBoxClose); row.appendChild(d); });
    });
    $(o.p + '-play').addEventListener('click', function () {
      var m = ouvModo(o);
      if (m === 'base') { var bb = $(o.study).querySelector('button.pl-base'); if (bb) bb.click(); }
      else if (ouvTocando(o)) csParaSom();
      else if (EST_DE[m]) estToca({ what: EST_DE[m] });
      else if (m === 'chord' && chordVoice && o.p !== 's') ouvSom(o, Au.inst || 'guitar', function () { playVoice(chordVoice, Au.inst || 'guitar', true); });
      else { if (m === 'both') sampWarm('pad'); ouvSom(o, Au.inst, function () { hearPlay(m); }); }
      csSom();
    });
  });

  /* ---------- estudo: tocar o arpejo da posição e as inversões em sequência ----------
     Um só motor para os botões e para o playStudy. O tempo vem do relógio do áudio; os timers só acompanham. */
  var EST = { on: null, vez: 0, timer: 0, meu: false, k: 0, f: null, volta: null };
  function estLuz(keys) {
    Object.keys(pos).forEach(function (k) { pos[k].g.classList.toggle('som', keys.indexOf(k) >= 0); });
    if (keys.length) estVe(keys);
  }
  /* no celular o braço rola de lado: traz as casas para a área visível */
  function estVe(keys) {
    var ns = document.querySelector('.neck-scroll'), r = ns.getBoundingClientRect(), a = Infinity, z = -Infinity; if (ns.scrollWidth <= ns.clientWidth + 1) return;
    keys.forEach(function (k) { var x = pos[k].g.getBoundingClientRect(); a = Math.min(a, x.left); z = Math.max(z, x.right); });
    if (a < r.left + 8 || z > r.right - 8) ns.scrollTo({ left: ns.scrollLeft + (a + z) / 2 - (r.left + r.right) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function estPinta(b) {
    var on = EST.on === b.dataset.est; b.setAttribute('aria-pressed', String(on));
    b.innerHTML = icn(on ? 'stop' : 'play') + '<span>' + (on ? 'Parar' : b.dataset.est === 'arpejo' ? 'Ouvir o arpejo' : 'Ouvir as inversões') + '</span>';
  }
  function estUI() { [].forEach.call(document.querySelectorAll('.est-play'), estPinta); csSom(); }
  function estBtn(what) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'est-play'; b.dataset.est = what;
    b.addEventListener('click', function () {
      if (EST.on === what) estPara(); else estToca({ what: what });
      /* abrir a posição 1 redesenha o painel: o foco do teclado continua no botão */
      if (!b.isConnected) { var n = document.querySelector('.est-play[data-est="' + what + '"]'); if (n) n.focus({ preventScroll: true }); }
    });
    estPinta(b); return b;
  }
  /* desenha com o motor ligado, sem que o render() o interrompa */
  function estRender() { EST.meu = true; try { render(true); } finally { EST.meu = false; } }
  /* volta à inversão da pessoa, a não ser que ela tenha escolhido outra no meio */
  function estVolta() {
    var I = S.i, v = EST.volta; EST.volta = null; if (!v || I.q !== v.q || I.inv !== EST.k) return;
    var mudou = I.root !== v.root || I.set !== v.set;
    if (I.focus === EST.f) { I.inv = v.inv; I.focus = mudou ? null : v.focus; } else if (mudou) I.inv = v.inv;
  }
  /* de = quem chamou: 'render' (a tela já vai ser desenhada), 'som' (outro som vai entrar), 'fim' (acabou sozinho) */
  function estPara(de) {
    if (!EST || !EST.on) return;
    var w = EST.on; EST.on = null; EST.vez++; clearTimeout(EST.timer); estLuz([]);
    if (de === 'som') EST.volta = null; else estVolta();
    if (de !== 'som' && !(de === 'fim' && w === 'arpejo')) pararTudo();
    estUI();
    if (w === 'inversoes' && de !== 'render' && de !== 'som' && S.tab === 'inv') estRender();
  }
  /* ev = [[segundo do áudio, função], ...] em ordem */
  function estRoda(ev) {
    var d = ev[0][0] - AC.c.currentTime;
    if (d <= 0.012) { ev.shift()[1](); if (!ev.length || !EST.on) return; d = ev[0][0] - AC.c.currentTime; }
    EST.timer = setTimeout(function () { estRoda(ev); }, Math.max(0, Math.min(d * 1000, 120)));
  }
  /* uma forma por inversão: a sequência que sobe o braço; onde não couber, a que anda menos */
  function estFormas() {
    var I = S.i, q = QUALITY_BY_ID[I.q], n = q.iv.length, pc = chRoot(I.root, I.q).pc, set = STR_SETS[n][I.set], best = null;
    var L = q.iv.map(function (x, k) { return inversionShapes(pc, I.q, k, set).map(function (sh, i) { return { i: i, sh: sh, b: OPENM2[sh.notes[0].s] + sh.notes[0].f }; }); });
    (function anda(seq, custo) {
      if (best && custo >= best.c) return;
      if (seq.length === n) { best = { c: custo, s: seq }; return; }
      L[seq.length].forEach(function (x) { var d = seq.length ? x.b - seq[seq.length - 1].b : x.b / 1000; anda(seq.concat([x]), custo + (d > 0 ? d : 100 - d)); });
    })([], 0);
    return best.s;
  }
  function estToca(o) {
    var A = S.a, I = S.i, b = 60 / (o.bpm || 80), vez, formas, notas;
    estPara(); seqPara(); if (window.PlanBase) PlanBase.stop();
    function mostra(k) { EST.k = I.inv = k; EST.f = I.focus = formas[k].i; estRender(); }
    if (o.what === 'arpejo') {
      if (!A.div || S.reg) { A.div = true; A.pos = 0; S.reg = 0; render(true); }
      notas = Object.keys(pos).filter(function (k) { return /\b(sel|ext)\b/.test(pos[k].cls); }).map(function (k) { return { k: k, s: pos[k].s, m: OPENM2[pos[k].s] + pos[k].f }; })
        .sort(function (x, y) { return x.m - y.m || x.s - y.s; }).filter(function (x, i, a) { return !i || a[i - 1].m !== x.m; });
      if (o.direction === 'desce') notas.reverse(); else if (o.direction !== 'sobe') notas = notas.concat(notas.slice(0, -1).reverse());
    } else { formas = estFormas(); EST.volta = { root: I.root, q: I.q, set: I.set, inv: I.inv, focus: I.focus }; }
    EST.on = o.what; vez = ++EST.vez;
    if (formas) mostra(0);
    estUI(); estVe(notas ? notas.map(function (x) { return x.k; }) : formas[0].sh.notes.map(function (n) { return n.s + '-' + n.f; }));
    sampThen(Au.inst, function () {
      if (EST.vez !== vez) return;
      var ev = [], t0, fim;
      try { ctxOk(); } catch (e) { estPara(); return; }
      t0 = AC.c.currentTime + 0.1;
      if (notas) notas.forEach(function (x, i) {
        pluck(x.m, t0 + i * b, 0.9, Math.max(b, 0.5), x.s);
        ev.push([t0 + i * b, function () { estLuz([x.k]); }]);
      });
      /* cada render da aba corta o som: primeiro a tela, um instante antes do tempo, e só então o acorde */
      else formas.forEach(function (x, i) {
        var t = t0 + i * b;
        ev.push([i ? t - 0.06 : 0, function () { if (i) { estLuz([]); mostra(i); } strum(x.sh.notes.map(function (n) { return [n.s, n.f]; }), Math.max(t, AC.c.currentTime + 0.01), 0.9, true); }]);
        ev.push([t, function () { estLuz(x.sh.notes.map(function (n) { return n.s + '-' + n.f; })); }]);
      });
      fim = t0 + ((notas || formas).length - 1) * b + Math.max(b, notas ? 0.5 : 0.9);
      ev.push([fim, function () { estPara('fim'); }]);
      estRoda(ev);
    });
  }
  $('i-study').appendChild(estBtn('inversoes')); $('i-study').querySelector('.est-play').tabIndex = -1;

  /* =====================================================================
     METRÔNOMO
     ===================================================================== */
  S.m = { bpm: 115, meter: '4', sub: 1, snd: 'click', acc: true, accs: { 0: true }, train: false, every: 4, add: 5 };
  var METERS = { '2': { beats: 2 }, '3': { beats: 3 }, '4': { beats: 4 }, '5': { beats: 5 }, '6': { beats: 2, sub: 3 } };
  function tempoName(b) { return b < 60 ? 'Largo' : b < 66 ? 'Larghetto' : b < 76 ? 'Adagio' : b < 108 ? 'Andante' : b < 120 ? 'Moderato' : b < 156 ? 'Allegro' : b < 176 ? 'Vivace' : 'Presto'; }
  function setBpm(v) {
    v = Math.max(30, Math.min(240, Math.round(v))); S.m.bpm = v;
    ['m', 'r', 'q', 'd'].forEach(function (p) { var o = $(p + '-bpm'), r = $(p + '-range'); if (o) o.textContent = v; if (r) r.value = v; });
    $('m-name').textContent = tempoName(v);
    qWeight();
    /* fica para a próxima visita; no loop que acelera, vale o andamento de antes do treino */
    try { localStorage.setItem('fretta_bpm', (typeof Dru !== 'undefined' && Dru && Dru.isOn() && DQ && DQ.b0) || v); } catch (e) { /* ok */ }
  }
  /* BPM editável: clique no número, digite e Enter */
  ['m', 'r', 'q', 'd'].forEach(function (pf) {
    var o = $(pf + '-bpm'); if (!o) return;
    o.classList.add('edit'); o.tabIndex = 0; o.setAttribute('role', 'spinbutton'); o.setAttribute('aria-label', 'Editar BPM');
    function begin() { o.contentEditable = 'true'; o.classList.add('on'); var r = document.createRange(); r.selectNodeContents(o); var sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(r); }
    function end(ok) {
      var v = parseInt(o.textContent.replace(/\D/g, ''), 10);
      o.contentEditable = 'false'; o.classList.remove('on');
      if (ok && v) setBpm(v); else o.textContent = S.m.bpm;
    }
    o.addEventListener('click', function () { if (o.contentEditable !== 'true') begin(); });
    o.addEventListener('focus', function () { if (o.contentEditable !== 'true') begin(); });
    o.addEventListener('keydown', function (e) {
      if (o.contentEditable !== 'true') return;
      e.stopPropagation();
      if (e.key === 'Enter') { e.preventDefault(); end(true); o.blur(); }
      else if (e.key === 'Escape') { e.preventDefault(); end(false); o.blur(); }
      else if (e.key.length === 1 && !/\d/.test(e.key) && !e.ctrlKey && !e.metaKey) e.preventDefault();
      else if (/\d/.test(e.key) && o.textContent.length >= 3 && window.getSelection().isCollapsed) e.preventDefault();
    });
    o.addEventListener('blur', function () { if (o.contentEditable === 'true') end(true); });
  });
  function markTgl(id, st) {
    var bs = $(id).querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', String(!!st[bs[i].dataset.id]));
  }
  var metBar = 0, metList = [];
  function metDots() {
    var m = METERS[S.m.meter], sub = m.sub || S.m.sub, host = $('m-dots'); host.textContent = '';
    for (var b = 0; b < m.beats; b++) {
      var d = document.createElement('div'); d.className = 'bt' + (S.m.acc && S.m.accs[b] ? ' one' : '');
      d.tabIndex = 0; d.setAttribute('role', 'button'); d.dataset.b = b; d.setAttribute('aria-pressed', String(!!(S.m.acc && S.m.accs[b])));
      d.setAttribute('aria-label', 'Tempo ' + (b + 1) + ': acentuar'); d.title = 'Clique para acentuar ou tirar o acento do tempo ' + (b + 1);
      for (var s = 0; s < sub; s++) d.appendChild(document.createElement('i'));
      host.appendChild(d);
    }
    metList = Array.prototype.slice.call(host.querySelectorAll('i'));
  }
  function metAccToggle(b) {
    if (!S.m.acc) { S.m.acc = true; S.m.accs = {}; }
    S.m.accs[b] = !S.m.accs[b];
    if (!Object.keys(S.m.accs).some(function (k) { return S.m.accs[k]; })) S.m.acc = false;
    metSync();
  }
  $('m-dots').addEventListener('click', function (e) { var t = e.target.closest('.bt'); if (t) metAccToggle(+t.dataset.b); });
  $('m-dots').addEventListener('keydown', function (e) { var t = e.target.closest && e.target.closest('.bt'); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); metAccToggle(+t.dataset.b); } });
  function metSync() {
    var m = METERS[S.m.meter], comp = !!m.sub;
    mark('g-mmeter', S.m.meter); mark('g-msub', comp ? m.sub : S.m.sub); mark('g-msnd', S.m.snd);
    markTgl('g-mopt', { acc: S.m.acc, train: S.m.train });
    mark('g-mevery', S.m.every); mark('g-madd', S.m.add);
    var sb = $('g-msub').querySelectorAll('button');
    for (var i = 0; i < sb.length; i++) sb[i].disabled = comp && +sb[i].dataset.id !== m.sub;
    $('m-subnote').textContent = comp ? 'No 6/8 o pulso é a semínima pontuada e cada pulso se divide em três colcheias.' : '';
    $('row-mtrain').hidden = !S.m.train;
    metDots();
  }
  var Met = mkClock({
    dur: function () { var m = METERS[S.m.meter]; return 60 / S.m.bpm / (m.sub || S.m.sub); },
    tick: function (i, t) {
      var m = METERS[S.m.meter], sub = m.sub || S.m.sub, per = m.beats * sub, k = i % per;
      if (i === 0) metBar = 0;
      if (k === 0 && i > 0) { metBar++; if (S.m.train && metBar % S.m.every === 0 && S.m.bpm < 240) S.m.bpm = Math.min(240, S.m.bpm + S.m.add); }
      var s = k % sub, b = (k - s) / sub;
      metClick(t, s ? 0 : (S.m.acc && S.m.accs[b] ? 2 : 1), S.m.snd);
    },
    vis: function (i) {
      var m = METERS[S.m.meter], sub = m.sub || S.m.sub, k = i % (m.beats * sub);
      for (var j = 0; j < metList.length; j++) metList[j].classList.toggle('on', j === k);
      if (+$('m-bpm').textContent !== S.m.bpm) setBpm(S.m.bpm);
      if (k % sub === 0) { qDir = -qDir; qSwing(qDir, 60 / S.m.bpm); }
    },
    begin: function () { var b = $('m-play'); playLbl(b, true); b.classList.add('on'); qDir = -1; qSwing(-1, 0); void $('m-pend').getBoundingClientRect(); qUI(); },
    end: function () { var b = $('m-play'); playLbl(b, false); b.classList.remove('on'); metList.forEach(function (d) { d.classList.remove('on'); }); qSwing(0, 0.5); qUI(); }
  });
  function metToggle() { if (Met.isOn()) Met.stop(); else { hearStop(); if (Rit.isOn()) Rit.stop(); if (Dru && Dru.isOn()) Dru.stop(); Met.start(); } }
  function metRestart() { if (Met.isOn()) { Met.stop(); Met.start(); } }
  buildSeg('g-mmeter', [{ id: '2', text: '2/4' }, { id: '3', text: '3/4' }, { id: '4', text: '4/4' }, { id: '5', text: '5/4' }, { id: '6', text: '6/8' }], function (id) { S.m.meter = id; S.m.accs = { 0: true }; S.m.acc = true; metSync(); metRestart(); });
  buildSeg('g-msub', [{ id: 1, text: 'Só os tempos' }, { id: 2, text: 'Colcheias' }, { id: 3, text: 'Tercinas' }, { id: 4, text: 'Semicolcheias' }], function (id) { S.m.sub = +id; metSync(); metRestart(); });
  buildSeg('g-msnd', [{ id: 'click', text: 'Clique' }, { id: 'wood', text: 'Madeira' }, { id: 'beep', text: 'Bipe' }], function (id) { S.m.snd = id; metSync(); if (!Met.isOn()) { try { ctxOk(); metClick(AC.c.currentTime + 0.02, 2, id); } catch (e) { /* ok */ } } });
  buildSeg('g-mopt', [{ id: 'acc', text: 'Acentos' }, { id: 'train', text: 'Treino de velocidade' }], function (id) { S.m[id] = !S.m[id]; if (id === 'acc' && S.m.acc && !Object.keys(S.m.accs).some(function (k) { return S.m.accs[k]; })) S.m.accs = { 0: true }; metSync(); }, 'tgl');
  buildSeg('g-mevery', [{ id: 2, text: '2 compassos' }, { id: 4, text: '4 compassos' }, { id: 8, text: '8 compassos' }], function (id) { S.m.every = +id; metSync(); });
  buildSeg('g-madd', [{ id: 2, text: '+2 BPM' }, { id: 5, text: '+5 BPM' }, { id: 10, text: '+10 BPM' }], function (id) { S.m.add = +id; metSync(); });
  $('m-play').addEventListener('click', metToggle);
  $('m-minus').addEventListener('click', function () { setBpm(S.m.bpm - 1); });
  $('m-plus').addEventListener('click', function () { setBpm(S.m.bpm + 1); });
  $('m-range').addEventListener('input', function (e) { setBpm(+e.target.value); });
  /* metrônomo rápido (bolinha no topo) */
  var PLAY_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true" class="pi"><path d="M4.5 2.8v10.4a.5.5 0 0 0 .77.42l8-5.2a.5.5 0 0 0 0-.84l-8-5.2a.5.5 0 0 0-.77.42z" fill="currentColor"/></svg>';
  var STOP_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true" class="pi"><rect x="3.5" y="3.5" width="9" height="9" rx="1.8" fill="currentColor"/></svg>';
  function playLbl(b, on) { b.innerHTML = (on ? STOP_SVG : PLAY_SVG) + '<span>' + (on ? 'Parar' : 'Tocar') + '</span>'; }
  var qDir = 1, qOn = false;
  function qWeight() { var y = 22 + (S.m.bpm - 30) / 210 * 78; $('m-wt').setAttribute('transform', 'translate(0,' + y.toFixed(1) + ')'); }
  function qSwing(dir, dur) {
    var pe = $('m-pend'); pe.style.transition = dur ? 'transform ' + dur + 's cubic-bezier(.45,0,.55,1)' : 'none';
    pe.style.transform = 'rotate(' + dir * 24 + 'deg)';
  }
  function qUI() {
    var on = Met.isOn(), b = $('q-play'); playLbl(b, on); b.classList.toggle('on', on);
    document.querySelector('.mini').classList.toggle('on', on);
  }
  (function () {
    var btn = $('btn-mini'), pop = $('mini-pop'), box = document.querySelector('.mini');
    var pinned = false, pin = $('q-pin');
    function setPin(v) { pinned = v; pin.setAttribute('aria-pressed', String(v)); pin.setAttribute('aria-label', v ? 'Desafixar' : 'Fixar na tela'); pin.setAttribute('data-tip', v ? 'Desafixar: o metrônomo fecha ao clicar fora' : 'Fixar na tela: o metrônomo continua aberto ao clicar fora'); }
    function open(v) {
      pop.hidden = !v; btn.setAttribute('aria-expanded', String(v));
      if (v) { qWeight(); if (!Met.isOn()) qSwing(0, 0); }
      else { setPin(false); pop.classList.remove('moved', 'drag'); pop.style.left = pop.style.top = ''; }
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); open(pop.hidden); });
    document.addEventListener('click', function (e) { if (!pop.hidden && !pinned && !box.contains(e.target)) open(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden && (!pinned || pop.contains(document.activeElement))) { open(false); btn.focus(); } });
    pin.addEventListener('click', function () { setPin(!pinned); });
    $('q-x').addEventListener('click', function () { open(false); btn.focus(); });
    var grip = $('q-grip'), dx = 0, dy = 0;
    pop.addEventListener('pointerdown', function (e) {
      if (e.button || e.target.closest('button, input, output, select, a, [contenteditable]')) return;
      var r = pop.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top;
      pop.classList.add('moved', 'drag'); pop.style.left = r.left + 'px'; pop.style.top = r.top + 'px';
      pop.setPointerCapture(e.pointerId); setPin(true); e.preventDefault();
    });
    pop.addEventListener('pointermove', function (e) {
      if (!pop.classList.contains('drag')) return;
      var x = Math.max(6, Math.min(window.innerWidth - pop.offsetWidth - 6, e.clientX - dx));
      var y = Math.max(6, Math.min(window.innerHeight - pop.offsetHeight - 6, e.clientY - dy));
      pop.style.left = x + 'px'; pop.style.top = y + 'px';
    });
    function endDrag() { pop.classList.remove('drag'); }
    pop.addEventListener('pointerup', endDrag); pop.addEventListener('pointercancel', endDrag);
    $('q-play').addEventListener('click', metToggle);
    $('q-more').addEventListener('click', function () { if (!pinned) open(false); setTab('met'); });
    $('q-minus').addEventListener('click', function () { setBpm(S.m.bpm - 1); });
    $('q-plus').addEventListener('click', function () { setBpm(S.m.bpm + 1); });
    $('q-range').addEventListener('input', function (e) { setBpm(+e.target.value); });
  })();
  playLbl($('m-play'), false); playLbl($('q-play'), false); playLbl($('cad-play'), false);
  var taps = [];
  $('m-tap').addEventListener('click', function () {
    var n = performance.now();
    if (taps.length && n - taps[taps.length - 1] > 2000) taps = [];
    taps.push(n); if (taps.length > 6) taps.shift();
    if (taps.length >= 2) setBpm(60000 / ((taps[taps.length - 1] - taps[0]) / (taps.length - 1)));
  });

  /* =====================================================================
     RITMOS: células rítmicas com partitura, vários compassos e mistura
     Grade: 12 pulsos por semínima. Compasso composto (6/8): pulso de 18.
     ===================================================================== */
  S.r = { cell: 'e', snd: 'perc', chord: 'C', click: true, meter: '4', mix: false, pool: 'c', mixCell: null };
  var RTOK = {
    'q': { d: 12, f: 0, u: 12 }, 'q.': { d: 18, f: 0, dot: 1, u: 6 }, 'e': { d: 6, f: 1, u: 6 }, 'e.': { d: 9, f: 1, dot: 1, u: 6 }, 's': { d: 3, f: 2, u: 3 },
    'rq': { d: 12, f: 0, rest: 1, u: 12 }, 'rs': { d: 3, f: 2, rest: 1, u: 3 }, 'te': { d: 4, f: 1, tup: 1, u: 4 }, 'tq': { d: 8, f: 0, tup: 1, u: 6 }, 'tw': { d: 4, f: 1, tup: 1, u: 6, sw: 1 }, 're': { d: 6, f: 1, rest: 1, u: 6 }
  };
  var RM = {
    '2': { beats: 2, bt: 12, top: 2, bot: 4, name: '2/4', head: '2/4: dois tempos', txt: 'Dois tempos por compasso, cada um valendo uma semínima. A sensação é de forte e fraco, como um passo de marcha. Aparece em marchas e polcas.' },
    '3': { beats: 3, bt: 12, top: 3, bot: 4, name: '3/4', head: '3/4: três tempos', txt: 'Três tempos por compasso, com acento no primeiro (forte, fraco, fraco). É o compasso da valsa.' },
    '4': { beats: 4, bt: 12, top: 4, bot: 4, name: '4/4', head: '4/4: quatro tempos', txt: 'Quatro tempos por compasso. É o mais comum no pop e no rock: acento forte no 1 e um acento secundário no 3.' },
    '5': { beats: 5, bt: 12, top: 5, bot: 4, name: '5/4', head: '5/4: cinco tempos (irregular)', txt: 'Cinco tempos por compasso, normalmente sentidos em grupos de 3 + 2 ou 2 + 3. Como os grupos são desiguais, o compasso é chamado de irregular. “Take Five”, de Dave Brubeck, é um exemplo famoso.' },
    '6': { beats: 2, bt: 18, top: 6, bot: 8, name: '6/8', head: '6/8: dois pulsos de três colcheias (composto)', txt: 'Seis colcheias por compasso, agrupadas em dois pulsos de três. Cada pulso vale uma semínima pontuada, então o compasso é chamado de composto: a divisão natural do pulso é em três, não em dois. O balanço ternário vem daí.' }
  };
  var RGEN = 'Como ler: o número de cima diz quantos tempos há em cada compasso; o de baixo diz qual figura vale um tempo (4 = semínima, 8 = colcheia). Simples: o tempo se divide em dois. Composto: o pulso se divide em três.';
  var SIMPLE = ['2', '3', '4', '5'];
  var RCELLS = [
    { id: 'q', g: 'Básicas', name: 'Semínimas', toks: ['q'], m: SIMPLE, tip: 'Uma nota por tempo. É a base da contagem: 1, 2, 3, 4.' },
    { id: 'e', g: 'Básicas', name: 'Colcheias', toks: ['e', 'e'], m: SIMPLE, tip: 'Duas notas por tempo: uma no tempo e outra no “&”.' },
    { id: 's', g: 'Básicas', name: 'Semicolcheias', toks: ['s', 's', 's', 's'], m: SIMPLE, tip: 'Quatro notas por tempo, contadas “1 e & a”.' },
    { id: 't', g: 'Básicas', name: 'Tercina', toks: ['te', 'te', 'te'], m: SIMPLE, tip: 'Três notas iguais no espaço de um tempo. O “3” sobre as notas indica a divisão por três.' },
    { id: 'ess', g: 'Combinações', name: 'Colcheia e duas semicolcheias', toks: ['e', 's', 's'], m: SIMPLE, tip: 'A primeira nota ocupa metade do tempo; as duas seguintes dividem a outra metade.' },
    { id: 'sse', g: 'Combinações', name: 'Duas semicolcheias e colcheia', toks: ['s', 's', 'e'], m: SIMPLE, tip: 'O inverso da anterior: duas notas rápidas e uma mais longa no “&”.' },
    { id: 'ses', g: 'Combinações', name: 'Semicolcheia, colcheia, semicolcheia', toks: ['s', 'e', 's'], m: SIMPLE, tip: 'A colcheia fica no meio do tempo, entre duas semicolcheias: uma síncope curta.' },
    { id: 'dot', g: 'Combinações', name: 'Colcheia pontuada e semicolcheia', toks: ['e.', 's'], m: SIMPLE, tip: 'O ponto aumenta a colcheia em metade do valor; a semicolcheia chega logo antes do próximo tempo.' },
    { id: 'sed', g: 'Combinações', name: 'Semicolcheia e colcheia pontuada', toks: ['s', 'e.'], m: SIMPLE, tip: 'A semicolcheia abre o tempo e a colcheia pontuada ocupa o resto. É o inverso da colcheia pontuada com semicolcheia.' },
    { id: 'er', g: 'Combinações', name: 'Colcheia e pausa', toks: ['e', 're'], m: SIMPLE, tip: 'Nota no tempo e silêncio no “&”. Conte “1 &” e toque só no 1.' },
    { id: 'ssr', g: 'Combinações', name: 'Duas semicolcheias e pausa', toks: ['s', 's', 're'], m: SIMPLE, tip: 'Duas notas rápidas no começo e silêncio no “&”. Conte “1 e (&)”.' },
    { id: 'rss', g: 'Combinações', name: 'Pausa de colcheia e duas semicolcheias', toks: ['re', 's', 's'], m: SIMPLE, tip: 'Silêncio no tempo e duas notas rápidas no “&”: toque “& a”.' },
    { id: 'srs', g: 'Combinações', name: 'Semicolcheia, pausa, semicolcheia', toks: ['s', 're', 's'], m: SIMPLE, tip: 'Notas no 1 e no “a”, com silêncio no meio. Conte “1 (e &) a”.' },
    { id: 'rq', g: 'Combinações', name: 'Pausa de semínima', toks: ['rq'], m: SIMPLE, tip: 'Um tempo inteiro de silêncio. Conte sem tocar e entre de novo no tempo seguinte.' },
    { id: 'rsss', g: 'Deslocamentos', name: 'Pausa de semicolcheia e três notas', toks: ['rs', 's', 's', 's'], m: SIMPLE, tip: 'O tempo começa em silêncio e as notas entram em “e & a”. Muito usado no funk.' },
    { id: 'srss', g: 'Deslocamentos', name: 'Furo na segunda semicolcheia', toks: ['s', 'rs', 's', 's'], m: SIMPLE, tip: 'Quatro semicolcheias com a segunda em silêncio: “1 (e) & a”.' },
    { id: 'ssrs', g: 'Deslocamentos', name: 'Furo na terceira semicolcheia', toks: ['s', 's', 'rs', 's'], m: SIMPLE, tip: 'Quatro semicolcheias com a terceira em silêncio: “1 e (&) a”.' },
    { id: 'rses', g: 'Deslocamentos', name: 'Pausa de semicolcheia, colcheia, semicolcheia', toks: ['rs', 'e', 's'], m: SIMPLE, tip: 'A colcheia cai no meio do tempo, entre o silêncio inicial e a última semicolcheia.' },
    { id: 'off', g: 'Deslocamentos', name: 'Contratempo', toks: ['re', 'e'], m: SIMPLE, tip: 'Pausa no tempo e nota no “&”. Conte “1 &” e toque só no “&”.' },
    { id: 'syn', g: 'Deslocamentos', name: 'Síncope', toks: ['e', 'q', 'e'], m: SIMPLE, tip: 'A nota longa começa no “&” e atravessa o tempo seguinte, deslocando o acento. Ocupa dois tempos; se sobrar tempo no compasso, ele é completado com semínimas.' },
    { id: 'dq', g: 'Deslocamentos', name: 'Semínima pontuada e colcheia', toks: ['q.', 'e'], m: SIMPLE, tip: 'Uma nota de um tempo e meio, seguida de uma curta no “&”. Ocupa dois tempos; se sobrar tempo, completa com semínimas.' },
    { id: 'sw', g: 'Deslocamentos', name: 'Swing (tercina com as duas primeiras ligadas)', toks: ['tq', 'tw'], m: SIMPLE, tip: 'A segunda nota chega no último terço do tempo. É o balanço usado no swing e no shuffle.' },
    { id: 'tre', g: 'Deslocamentos', name: 'Tresillo (3 + 3 + 2)', toks: ['q.', 'q.', 'q'], m: ['4'], tip: 'Divide oito colcheias em grupos de 3, 3 e 2. Muito usado na música latina e no pop.' },
    { id: 'c3', g: 'Compasso composto', name: 'Três colcheias por pulso', toks: ['e', 'e', 'e'], m: ['6'], tip: 'Cada pulso se divide em três colcheias. Conte 1 2 3 4 5 6, com acento no 1 e no 4.' },
    { id: 'cd', g: 'Compasso composto', name: 'Semínima pontuada por pulso', toks: ['q.'], m: ['6'], tip: 'Uma nota por pulso: o balanço básico do 6/8, contado “1 (2 3) 4 (5 6)”.' },
    { id: 'cqe', g: 'Compasso composto', name: 'Semínima e colcheia', toks: ['q', 'e'], m: ['6'], tip: 'Uma nota longa seguida de uma curta no último terço do pulso: “1 (2) 3”.' },
    { id: 'ceq', g: 'Compasso composto', name: 'Colcheia e semínima', toks: ['e', 'q'], m: ['6'], tip: 'Uma nota curta e depois uma longa que termina junto com o pulso.' },
    { id: 'cee', g: 'Compasso composto', name: 'Duas colcheias e pausa', toks: ['e', 'e', 're'], m: ['6'], tip: 'Duas colcheias no começo do pulso e silêncio na terceira.' },
    { id: 'cre', g: 'Compasso composto', name: 'Pausa e duas colcheias', toks: ['re', 'e', 'e'], m: ['6'], tip: 'O pulso começa em silêncio e as duas colcheias finais entram em “2 3”.' },
    { id: 'cqr', g: 'Compasso composto', name: 'Semínima e pausa', toks: ['q', 're'], m: ['6'], tip: 'Uma nota longa e silêncio no último terço do pulso.' },
    { id: 'cs', g: 'Compasso composto', name: 'Seis semicolcheias por pulso', toks: ['s', 's', 's', 's', 's', 's'], m: ['6'], tip: 'Cada colcheia é dividida em duas semicolcheias.' }
  ];
  var RC_BY = {};
  /* Estilos: padrões de compasso inteiro, escritos em semicolcheias (3 pulsos da grade cada).
     x = ataque, - = continua soando, . = silêncio. São referências de estudo simplificadas. */
  var STY = [
    { cap: 'Pop e folk', m: '4', items: [
      { id: 'pop1', name: 'Baixo, baixo-cima, cima-baixo-cima', pat: 'x---x-x---x-x-x-', tip: 'A batida mais usada no violão pop e folk: para baixo no 1 e no 2, depois a sequência “cima, baixo, cima” no 3 e no 4. Conte 1, 2 &, (3) &, 4 &.' },
      { id: 'pop2', name: 'Só para baixo', pat: 'x---x---x---x---', tip: 'Uma batida para baixo por tempo. Serve para firmar o andamento antes de variar.' },
      { id: 'pop3', name: 'Colcheias corridas', pat: 'x-x-x-x-x-x-x-x-', tip: 'Baixo e cima alternados sem parar: oito colcheias por compasso.' },
      { id: 'pop4', name: 'Com pausa no 3', pat: 'x---x-x-....x-x-', tip: 'A mão segue o movimento, mas o 3 fica em silêncio. Cria espaço e dá respiro à música.' }
    ] },
    { cap: 'Rock', m: '4', items: [
      { id: 'rk1', name: 'Pegada básica', pat: 'x---x-x-x---x-x-', tip: 'Baixo no 1, 2 e 3, com a batida para cima depois do 2 e do 4. Boa para rock e pop-rock.' },
      { id: 'rk2', name: 'Semínimas e colcheias', pat: 'x---x---x-x-x-x-', tip: 'Dois tempos firmes no começo e quatro colcheias para fechar o compasso, com mais movimento.' },
      { id: 'rk3', name: 'Palhetada contínua', pat: 'x-x-x-x-x-x-x-x-', tip: 'Colcheias o tempo todo, como no punk e no rock rápido.' }
    ] },
    { cap: 'Reggae e ska', m: '4', items: [
      { id: 'rg1', name: 'Reggae (contratempos)', pat: '..x...x...x...x.', tip: 'Só o “&” de cada tempo, curto e seco. O tempo forte fica em silêncio.' },
      { id: 'rg2', name: 'One drop', pat: '......x.......x.', tip: 'Só o “&” do 2 e o “&” do 4. A sensação de vazio no 1 e no 3 é a marca do estilo.' },
      { id: 'rg3', name: 'Ska (colcheias nos contratempos)', pat: '..x-..x-..x-..x-', tip: 'Como o reggae, mas mais rápido e com a nota um pouco mais longa.' }
    ] },
    { cap: 'Funk', m: '4', items: [
      { id: 'fk1', name: 'Semicolcheias corridas', pat: 'xxxxxxxxxxxxxxxx', tip: 'Dezesseis notas por compasso, para baixo e para cima sem parar. Na prática, a mão esquerda abafa e acentua.' },
      { id: 'fk2', name: 'Semicolcheias com furos', pat: 'x.xx.xx.x.xx.xx.', tip: 'A mão continua em semicolcheias, mas algumas notas ficam em silêncio. É aí que nasce o groove.' }
    ] },
    { cap: 'Bossa nova', m: '4', items: [
      { id: 'bn1', name: 'Clave da bossa nova (3-2)', pat: 'x--x--x---x--x--', tip: 'O desenho de cinco ataques que serve de guia para a bossa nova. No violão, o polegar marca o baixo e os dedos fazem a síncope.' },
      { id: 'bn2', name: 'Clave invertida (2-3)', pat: '..x--x--x--x--x-', tip: 'A mesma clave começando pelo grupo de dois. Muda onde cai o acento.' }
    ] },
    { cap: 'Baião e habanera', m: '4', items: [
      { id: 'bi1', name: 'Baião', pat: 'x--xx-x-x--xx-x-', tip: 'A figura de colcheia pontuada, semicolcheia e duas colcheias, repetida duas vezes. É a marca do baião e do forró.' },
      { id: 'bi2', name: 'Baião com fim mais cheio', pat: 'x--xx-x-x--xx-xx', tip: 'Igual ao anterior, com uma semicolcheia extra no fim para puxar o compasso seguinte.' }
    ] },
    { cap: 'Baião e cinquillo', m: '2', items: [
      { id: 'bi3', name: 'Baião (2/4)', pat: 'x--xx-x-', tip: 'Colcheia pontuada, semicolcheia e duas colcheias, em um compasso de dois tempos.' },
      { id: 'bi4', name: 'Cinquillo', pat: 'x-xx-xx-', tip: 'Cinco ataques em dois tempos: colcheia, semicolcheia, colcheia, semicolcheia, colcheia. Base da música cubana.' }
    ] },
    { cap: 'Marcha e polca', m: '2', items: [
      { id: 'mp1', name: 'Marcha', pat: 'x---x---', tip: 'Uma batida por tempo, forte e fraco: o passo da marcha.' },
      { id: 'mp2', name: 'Polca', pat: 'x---x-x-', tip: 'Uma semínima e duas colcheias, o balanço da polca.' },
      { id: 'mp3', name: 'Colcheias corridas', pat: 'x-x-x-x-', tip: 'Quatro colcheias em dois tempos, base de muitas marchinhas.' }
    ] },
    { cap: 'Samba Lelê', m: '4', items: [
      { id: 'sl1', name: 'Primeira parte', pat: 'x-xxx-xxx---x---', tip: 'Célula de sala de aula inspirada na cantiga: colcheia e duas semicolcheias nos dois primeiros tempos, depois duas semínimas.' },
      { id: 'sl2', name: 'Refrão (versão simples)', pat: 'x-x-x-x-x-xxx---', tip: 'Quatro colcheias, depois colcheia com duas semicolcheias e uma semínima para fechar.' },
      { id: 'sl3', name: 'Refrão (versão cheia)', pat: 'x-xxx-xxx-xxx---', tip: 'A célula de colcheia e duas semicolcheias nos três primeiros tempos e uma semínima no quarto.' }
    ] },
    { cap: 'Valsa', m: '3', items: [
      { id: 'vs1', name: 'Valsa simples', pat: 'x---x---x---', tip: 'Uma batida por tempo, com o acento no 1: forte, fraco, fraco.' },
      { id: 'vs2', name: 'Baixo e colcheias', pat: 'x---x-x-x-x-', tip: 'Baixo no 1 e quatro colcheias nos tempos 2 e 3, para ter mais movimento.' },
      { id: 'vs3', name: 'Seis colcheias', pat: 'x-x-x-x-x-x-', tip: 'Colcheias corridas por todo o compasso, no estilo seresta.' }
    ] },
    { cap: 'Balada 6/8', m: '6', items: [
      { id: 'bl1', name: 'Baixo e três colcheias', pat: 'x-----x-x-x-', tip: 'Uma nota longa no 1 e três colcheias no segundo pulso. Base de muitas baladas.' },
      { id: 'bl2', name: 'Seis colcheias', pat: 'x-x-x-x-x-x-', tip: 'Colcheias corridas, com acento no 1 e no 4.' },
      { id: 'bl3', name: 'Três colcheias e nota longa', pat: 'x-x-x-x-----', tip: 'O inverso do primeiro: três colcheias no primeiro pulso e uma nota longa no segundo.' }
    ] }
  ];
  function patToks(pat, bt) {
    var per = bt / 3, ev = [], i, c;
    for (i = 0; i < pat.length; i++) {
      c = pat.charAt(i);
      if (c === 'x') ev.push({ n: 1, l: 1 });
      else if (c === '-' && ev.length) ev[ev.length - 1].l++;
      else if (c === '.' || c === '-') { if (ev.length && !ev[ev.length - 1].n) ev[ev.length - 1].l++; else ev.push({ n: 0, l: 1 }); }
    }
    var out = [], p = 0, NT = { 1: 's', 2: 'e', 3: 'e.', 4: 'q', 6: 'q.' }, RT = { 4: 'rq', 2: 're', 1: 'rs' };
    function rest(n) {
      while (n > 0) {
        var rem = per - (p % per), sz = [4, 2, 1].filter(function (z) { return z <= rem && z <= n && p % z === 0; })[0];
        out.push(RT[sz]); p += sz; n -= sz;
      }
    }
    ev.forEach(function (e) {
      if (!e.n) { rest(e.l); return; }
      var sz = [6, 4, 3, 2, 1].filter(function (z) { return z <= e.l; })[0];
      out.push(NT[sz]); p += sz; rest(e.l - sz);
    });
    return out;
  }
  STY.forEach(function (g) {
    g.items.forEach(function (it) {
      var bt = RM[g.m].bt;
      it.toks = patToks(it.pat, bt); it.m = [g.m]; it.sty = 1;
      it.len = 0; it.toks.forEach(function (t) { it.len += RTOK[t].d; });
      RC_BY[it.id] = it;
    });
  });
  RCELLS.forEach(function (c) { c.len = 0; c.toks.forEach(function (t) { c.len += RTOK[t].d; }); RC_BY[c.id] = c; });
  /* monta um compasso a partir de uma lista de figuras */
  function mkBar(meter, toks, id, name, tip) {
    var m = RM[meter], bar = m.beats * m.bt, notes = [], onset = {}, t = 0;
    toks.forEach(function (tk) { var d = RTOK[tk], n = { t: t, d: d.d, f: d.f, dot: !!d.dot, tup: !!d.tup, rest: !!d.rest, sw: !!d.sw, u: d.u }; notes.push(n); onset[t] = n; t += d.d; });
    return { id: id, name: name, tip: tip, meter: meter, bar: bar, bt: m.bt, notes: notes, onset: onset };
  }
  function cellBar(c, meter) {
    var m = RM[meter], bar = m.beats * m.bt, toks = [], cyc = Math.floor(bar / c.len), rest = bar - cyc * c.len, fill = m.bt === 18 ? 'q.' : 'q';
    for (var i = 0; i < cyc; i++) toks = toks.concat(c.toks);
    while (rest > 0) { toks.push(fill); rest -= RTOK[fill].d; }
    return mkBar(meter, toks, c.id, c.name, c.tip);
  }
  var RPOOL = { b: ['Básicas'], c: ['Básicas', 'Combinações'], a: ['Básicas', 'Combinações', 'Deslocamentos'] };
  function mixBar() {
    var meter = S.r.meter, m = RM[meter], pool;
    if (m.bt === 18) pool = RCELLS.filter(function (c) { return c.m[0] === '6'; });
    else pool = RCELLS.filter(function (c) { return c.len === 12 && c.m === SIMPLE && RPOOL[S.r.pool].indexOf(c.g) >= 0; });
    var toks = [], names = [];
    for (var i = 0; i < m.beats; i++) { var c = pool[Math.floor(Math.random() * pool.length)]; toks = toks.concat(c.toks); names.push(c.name); }
    return mkBar(meter, toks, 'mix', 'Compasso misturado', 'Cada ' + (m.bt === 18 ? 'pulso' : 'tempo') + ' sorteia uma célula: ' + names.join(' · ') + '. Use “Sortear outro” para trocar.');
  }
  function ritCur() {
    if (S.r.mix) { if (!S.r.mixCell || S.r.mixCell.meter !== S.r.meter) S.r.mixCell = mixBar(); return S.r.mixCell; }
    var c = RC_BY[S.r.cell];
    if (c.m.indexOf(S.r.meter) < 0) { c = RCELLS.filter(function (x) { return x.m.indexOf(S.r.meter) >= 0; })[0]; S.r.cell = c.id; }
    return cellBar(c, S.r.meter);
  }
  var OPEN = { C: [[5, 3], [4, 2], [3, 0], [2, 1], [1, 0]], G: [[6, 3], [5, 2], [4, 0], [3, 0], [2, 0], [1, 3]], Am: [[5, 0], [4, 2], [3, 2], [2, 1], [1, 0]], E7: [[6, 0], [5, 2], [4, 0], [3, 1], [2, 0], [1, 0]] };
  function strum(sh, t, vel, down) {
    var arr = sh.slice().sort(function (a, b) { return b[0] - a[0]; });
    if (!down) arr = arr.slice(-3).reverse();
    arr.forEach(function (n, i) { pluck(OPENM2[n[0]] + n[1], t + i * (down ? 0.014 : 0.01), vel * (down ? 1 : 0.7), down ? 1.5 : 0.9, n[0]); });
  }

  var RG = { x0: 142, W: 760, Y: 76, TOP: 36 }, ritG = {}, ritHL = null, ritPH = null, ritNow = null;
  function drawRit(c) {
    ritNow = c;
    var sv = $('r-svg'); sv.textContent = ''; ritG = {}; ritHL = null;
    var m = RM[c.meter], comp = m.bt === 18;
    var W = RG.W, x0 = RG.x0, x1 = W - 34, px = (x1 - x0) / c.bar, Y = RG.Y, TOP = Y - RG.TOP - 4;
    RG.px = px;
    function E(n, a, p) { return el(n, a, p || sv); }
    for (var b = 0; b < m.beats; b++) E('line', { 'class': 'bg', x1: x0 + b * m.bt * px, x2: x0 + b * m.bt * px, y1: 22, y2: 128 });
    E('line', { x1: 56, x2: x1 + 12, y1: Y, y2: Y, stroke: 'var(--ink)', 'stroke-width': 1.4 });
    E('rect', { x: 66, y: Y - 15, width: 4.5, height: 30, fill: 'var(--ink)' });
    E('rect', { x: 76, y: Y - 15, width: 4.5, height: 30, fill: 'var(--ink)' });
    var ts = E('text', { x: 108, y: Y - 3, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 600, fill: 'var(--ink)' }); ts.textContent = m.top;
    var ts2 = E('text', { x: 108, y: Y + 21, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 600, fill: 'var(--ink)' }); ts2.textContent = m.bot;
    E('line', { x1: x1 + 12, x2: x1 + 12, y1: Y - 16, y2: Y + 16, stroke: 'var(--ink)', 'stroke-width': 1.6 });
    var notes = c.notes;
    notes.forEach(function (n) {
      var x = x0 + n.t * px + 9, g = E('g', { 'class': 'rn' });
      if (n.rest) {
        if (n.f === 0) E('path', { 'class': 'rs', d: 'M ' + (x - 3) + ' ' + (Y - 14) + ' L ' + (x + 3) + ' ' + (Y - 6) + ' L ' + (x - 3) + ' ' + (Y + 2) + ' L ' + (x + 3) + ' ' + (Y + 10) + ' c -5 0 -6 5 -1 7', fill: 'none' }, g);
        else {
          E('path', { 'class': 'rs', d: 'M ' + (x + 3) + ' ' + (Y - 12) + ' L ' + (x - 3) + ' ' + (Y + (n.f === 2 ? 17 : 14)), fill: 'none' }, g);
          E('circle', { 'class': 'rd', cx: x - 4, cy: Y - 8, r: 3.2 }, g);
          if (n.f === 2) E('circle', { 'class': 'rd', cx: x - 5.4, cy: Y - 1, r: 3.2 }, g);
        }
      } else {
        E('ellipse', { 'class': 'hd', cx: x, cy: Y, rx: 7.4, ry: 5.3, transform: 'rotate(-20 ' + x + ' ' + Y + ')' }, g);
        E('line', { 'class': 'sm', x1: x + 6.8, x2: x + 6.8, y1: Y - 2, y2: TOP }, g);
        if (n.dot) E('circle', { 'class': 'hd', cx: x + 15, cy: Y - 7, r: 2.2 }, g);
      }
      n.x = x; ritG[n.t] = g;
    });
    var groups = [], cur = null;
    notes.forEach(function (n) {
      if (!n.rest && n.f >= 1) {
        var bi = Math.floor(n.t / m.bt);
        if (cur && cur.bi === bi && cur.last.t + cur.last.d === n.t) { cur.n.push(n); cur.last = n; } else { cur = { bi: bi, n: [n], last: n }; groups.push(cur); }
      } else cur = null;
    });
    groups.forEach(function (gr) {
      var a = gr.n;
      if (a.length === 1) {
        var sx = a[0].x + 6.8;
        for (var l = 0; l < a[0].f; l++) E('path', { 'class': 'fl', d: 'M ' + sx + ' ' + (TOP + l * 8) + ' c 1 10 11 13 9 27', fill: 'none' });
        return;
      }
      var xa = a[0].x + 6.8, xb = a[a.length - 1].x + 6.8;
      E('rect', { 'class': 'bm', x: xa - 0.9, y: TOP, width: xb - xa + 1.8, height: 5.5 });
      var i = 0;
      while (i < a.length) {
        if (a[i].f < 2) { i++; continue; }
        var j = i; while (j + 1 < a.length && a[j + 1].f >= 2) j++;
        if (j > i) E('rect', { 'class': 'bm', x: a[i].x + 5.9, y: TOP + 9, width: a[j].x - a[i].x + 1.8, height: 4.5 });
        else { var left = i > 0, sxs = a[i].x + 6.8; E('rect', { 'class': 'bm', x: left ? sxs - 12 : sxs - 0.9, y: TOP + 9, width: 12.9, height: 4.5 }); }
        i = j + 1;
      }
    });
    var tcur = null, tgs = [];
    notes.forEach(function (n) {
      if (n.tup) { var bi = Math.floor(n.t / 12); if (tcur && tcur.bi === bi) tcur.last = n; else { tcur = { bi: bi, first: n, last: n }; tgs.push(tcur); } } else tcur = null;
    });
    tgs.forEach(function (tg) {
      var xa = tg.first.x - 8, xb = tg.last.x + 9, ym = TOP - 14, xm = (xa + xb) / 2;
      E('path', { 'class': 'tb', d: 'M ' + xa + ' ' + (ym + 6) + ' V ' + ym + ' H ' + (xm - 9) + ' M ' + (xm + 9) + ' ' + ym + ' H ' + xb + ' V ' + (ym + 6), fill: 'none' });
      var tx = E('text', { 'class': 'tn', x: xm, y: ym + 5, 'text-anchor': 'middle' }); tx.textContent = '3';
    });
    /* contagem */
    var seen = {};
    notes.forEach(function (n) {
      var lab = null;
      if (comp) { if (n.t % 6 === 0) { lab = String(n.t / 6 + 1); seen[n.t / 6 + 1] = true; } }
      else {
        var w = n.t % 12, bt = Math.floor(n.t / 12) + 1;
        if (w === 0) { lab = String(bt); seen[bt] = true; } else if (n.sw) lab = '&'; else if (n.tup) lab = null; else if (w === 6) lab = '&'; else if (w === 3) lab = 'e'; else if (w === 9) lab = 'a';
      }
      if (lab !== null) { var tx = E('text', { 'class': 'lb' + (n.rest ? ' mu' : ''), x: n.x, y: 118, 'text-anchor': 'middle' }); tx.textContent = lab; }
    });
    for (var bb = 0; bb < m.beats; bb++) {
      var num = comp ? bb * 3 + 1 : bb + 1;
      if (!seen[num]) { var mt = E('text', { 'class': 'lb mu', x: x0 + bb * m.bt * px + 9, y: 118, 'text-anchor': 'middle' }); mt.textContent = String(num); }
    }
    ritPH = E('line', { 'class': 'ph', x1: 0, x2: 0, y1: 22, y2: 128 });
    $('r-name').textContent = c.name; $('r-tip').textContent = c.tip;
  }
  function ritVis(k) {
    if (!ritPH) return;
    if (k < 0) { if (ritHL) { ritHL.classList.remove('cur'); ritHL = null; } ritPH.style.opacity = 0; return; }
    var x = RG.x0 + k * RG.px + 9;
    ritPH.setAttribute('x1', x); ritPH.setAttribute('x2', x); ritPH.style.opacity = 0.55;
    var g = ritG[k];
    if (g) { if (ritHL) ritHL.classList.remove('cur'); g.classList.add('cur'); ritHL = g; }
  }
  var Rit = mkClock({
    dur: function () { return 60 / S.m.bpm / RM[S.r.meter].bt; },
    tick: function (i, t) {
      var c = ritNow, bt = c.bt, k = i % c.bar;
      if (S.r.click && k % bt === 0) metClick(t, k === 0 ? 2 : 1, S.m.snd, 0.55);
      var n = c.onset[k]; if (!n || n.rest) return;
      var onBeat = k % bt === 0;
      if (S.r.snd === 'perc') woodHit(t, onBeat ? 1 : 0.75);
      else if (S.r.snd === 'metro') metClick(t, onBeat ? 2 : 1, S.m.snd, 1.1);
      else strum(OPEN[S.r.chord], t, onBeat ? 1 : 0.8, Math.floor((k % bt) / n.u) % 2 === 0);
    },
    vis: function (i) { ritVis(i % ritNow.bar); },
    begin: function () { var b = $('r-play'); b.textContent = 'Parar'; b.classList.add('on'); },
    end: function () { var b = $('r-play'); b.textContent = 'Tocar'; b.classList.remove('on'); ritVis(-1); }
  });
  function ritToggle() { if (Rit.isOn()) Rit.stop(); else { hearStop(); if (Met.isOn()) Met.stop(); if (Dru && Dru.isOn()) Dru.stop(); Rit.start(); } }
  var rTabsSync = null;
  S.r.ctab = 'Básicas'; S.r.stab = 'Pop e folk';
  var rStySync = null;
  function ritChips() {
    var host = $('g-rcell'), list = RCELLS.filter(function (c) { return c.m.indexOf(S.r.meter) >= 0; });
    rTabsSync = mkTabs('g-rcell', groupBy(list, function (c) { return c.g; }).map(function (g) { return { cap: g.cap, items: g.items.map(function (c) { return { id: c.id, text: c.name }; }) }; }), S.r, 'ctab', function () { return S.r.cell; }, function (id) {
      S.r.cell = id; S.r.mix = false; ritRedraw();
    });
    if (host.querySelectorAll('.qtab').length < 2) host.querySelector('.qtabs').style.display = 'none';
    rTabsSync();
    var sg = STY.filter(function (g) { return g.m === S.r.meter; });
    $('row-rsty').hidden = !sg.length; rStySync = null;
    if (sg.length) {
      if (!sg.some(function (g) { return g.cap === S.r.stab; })) S.r.stab = sg[0].cap;
      rStySync = mkTabs('g-rsty', sg.map(function (g) { return { cap: g.cap, items: g.items.map(function (c) { return { id: c.id, text: c.name }; }) }; }), S.r, 'stab', function () { return S.r.cell; }, function (id) {
        S.r.cell = id; S.r.mix = false; ritRedraw();
      });
      if (sg.length < 2) $('g-rsty').querySelector('.qtabs').style.display = 'none';
      rStySync();
    }
  }
  function ritRedraw() { var was = Rit.isOn(); if (was) Rit.stop(); drawRit(ritCur()); ritSync(); if (was) Rit.start(); }
  function ritSync() {
    mark('g-rsnd', S.r.snd); mark('g-rchord', S.r.chord); mark('g-rmeter', S.r.meter); mark('g-rpool', S.r.pool); mark('g-rclk', S.m.snd); mark('g-msnd', S.m.snd);
    markTgl('g-ropt', { click: S.r.click, mix: S.r.mix });
    $('row-rchord').hidden = S.r.snd !== 'chord'; $('row-rmix').hidden = !S.r.mix;
    if (rTabsSync) rTabsSync();
    if (rStySync) rStySync();
    var all = document.querySelectorAll('#g-rcell .qpanel button, #g-rsty .qpanel button');
    for (var i = 0; i < all.length; i++) all[i].setAttribute('aria-pressed', String(!S.r.mix && all[i].dataset.id === S.r.cell));
    var m = RM[S.r.meter], ex = $('r-mexp'); ex.textContent = '';
    ex.appendChild(hx('b', '', m.head)); ex.appendChild(hx('p', '', m.txt)); ex.appendChild(hx('p', 'mu', RGEN));
  }
  buildSeg('g-rmeter', [{ id: '2', text: '2/4' }, { id: '3', text: '3/4' }, { id: '4', text: '4/4' }, { id: '5', text: '5/4' }, { id: '6', text: '6/8' }], function (id) {
    S.r.meter = id; S.r.mixCell = null;
    var ok = RC_BY[S.r.cell] && RC_BY[S.r.cell].m.indexOf(id) >= 0;
    if (!ok) S.r.cell = id === '6' ? 'c3' : 'e';
    ritChips(); ritRedraw();
  });
  buildSeg('g-rsnd', [{ id: 'perc', text: 'Percussão' }, { id: 'chord', text: 'Violão (acorde)' }, { id: 'metro', text: 'Metrônomo' }], function (id) { S.r.snd = id; ritSync(); });
  buildSeg('g-rchord', [{ id: 'C', text: 'Dó' }, { id: 'G', text: 'Sol' }, { id: 'Am', text: 'Lá menor' }, { id: 'E7', text: 'Mi com sétima' }], function (id) { S.r.chord = id; ritSync(); });
  buildSeg('g-rclk', [{ id: 'click', text: 'Clique' }, { id: 'wood', text: 'Madeira' }, { id: 'beep', text: 'Bipe' }], function (id) { S.m.snd = id; ritSync(); if (!Rit.isOn()) { try { ctxOk(); metClick(AC.c.currentTime + 0.02, 2, id); } catch (e) { /* ok */ } } });
  buildSeg('g-ropt', [{ id: 'click', text: 'Clique nos tempos' }, { id: 'mix', text: 'Misturar células' }], function (id) {
    S.r[id] = !S.r[id]; if (id === 'mix' && S.r.mix) S.r.mixCell = null; ritRedraw();
  }, 'tgl');
  buildSeg('g-rpool', [{ id: 'b', text: 'Só básicas' }, { id: 'c', text: 'Básicas e combinações' }, { id: 'a', text: 'Todas de um tempo' }], function (id) { S.r.pool = id; S.r.mixCell = null; ritRedraw(); });
  var shufN = 0;
  $('r-shuffle').addEventListener('click', function () { S.r.mixCell = null; ritRedraw(); shufN++; var sv = this.querySelector('svg'); sv.style.transform = 'rotate(' + (shufN * 360) + 'deg)'; });
  $('r-play').addEventListener('click', ritToggle);
  $('r-minus').addEventListener('click', function () { setBpm(S.m.bpm - 1); });
  $('r-plus').addEventListener('click', function () { setBpm(S.m.bpm + 1); });
  $('r-range').addEventListener('input', function (e) { setBpm(+e.target.value); });
  /* ---------- ganchos da Bateria: o que os módulos bateria/* chamam aqui em cima (ver LIG em bateria/dados.js) ---------- */
  ligar('setBpm', function () { return setBpm; });
  ligar('groupBy', function () { return groupBy; });
  ligar('DFAV', function () { return DFAV; }, function (v) { DFAV = v; });
  ligar('cadKeySym', function () { return cadKeySym; });
  ligar('cadBassMidi', function () { return cadBassMidi; });
  ligar('hearStop', function () { return hearStop; });
  ligar('Met', function () { return Met; });
  ligar('Rit', function () { return Rit; });
  ligar('Tun', function () { return Tun; });
  ligar('IC', function () { return IC; });
  ligar('spkBtn', function () { return spkBtn; });
  ligar('scBack', function () { return scBack; }, function (v) { scBack = v; });
  ligar('setTab', function () { return setTab; });
  ligar('bassForms', function () { return bassForms; });
  ligar('ukeShapes', function () { return ukeShapes; });
  ligar('ukeSvg', function () { return ukeSvg; });
  ligar('ukeStrum', function () { return ukeStrum; });
  ligar('pianoSvg', function () { return pianoSvg; });
  ligar('pianoPlay', function () { return pianoPlay; });
  ligar('VFORMS', function () { return VFORMS; });
  ligar('chordSvg', function () { return chordSvg; });
  ligar('dictStrum', function () { return dictStrum; });
  ligar('bassInfo', function () { return bassInfo; });
  ligar('dictRefresh', function () { return dictRefresh; });
  ligar('markTgl', function () { return markTgl; });
  ligar('dStar', function () { return dStar; });
  ligar('mkTabs', function () { return mkTabs; });
  ligar('DUSR', function () { return DUSR; }, function (v) { DUSR = v; });
  ligar('DFAV_KEY', function () { return DFAV_KEY; });
  ligar('DUSR_KEY', function () { return DUSR_KEY; });

  /* tela acesa enquanto algo está tocando (o celular não apaga no meio do estudo) */
  (function () {
    if (!navigator.wakeLock) return;
    var trava = null, pedindo = false;
    function tocando() { try { return Met.isOn() || Rit.isOn() || Cad.isOn() || Dru.isOn() || !!hear.mode || !!EST.on || !!(BT && BT.isOn && BT.isOn()); } catch (e) { return false; } }
    function tela() {
      var quer = !document.hidden && tocando();
      if (quer && !trava && !pedindo) { pedindo = true; navigator.wakeLock.request('screen').then(function (l) { trava = l; pedindo = false; l.addEventListener('release', function () { if (trava === l) trava = null; }); }, function () { pedindo = false; }); }
      else if (!quer && trava) { var l = trava; trava = null; l.release().catch(function () {}); }
    }
    setInterval(tela, 1000); document.addEventListener('visibilitychange', tela);
  })();
  var DUSR_KEY = 'fretta.dru.user', DFAV_KEY = 'fretta.dru.fav', dStar = null;
  var DUSR = drLoadList(DUSR_KEY).filter(function (p) { return p && typeof p.id === 'string' && typeof p.n === 'string' && typeof p.m === 'string' && p.raw; });
  DUSR.forEach(function (p) { DPRE.push(p); DPRE_BY[p.id] = p; });
  var DFAV = drLoadList(DFAV_KEY).filter(function (x) { return typeof x === 'string' && (DPRE_BY[x] !== undefined); });
  S.dr = { pre: 'rock8', gtab: 'Rock', m: '44', bars: 1, kit: 'es', rc: 0.4, rb: 0.4, sw: 50, hum: true, hl: 1, ring: 'n', bi: 'bass', room: 'room', rv: 0.5, click: false, all: false, rows: {}, vol: {}, mute: {}, solo: {}, chords: {}, bass: {}, bj: {}, sub: {}, cv: {}, bv: {}, cx: {}, bx: {}, ar: {}, ab: {}, lv: '', vp: 'near', ci: 'piano', c2: '', pt: [], od: [], fl: {}, gr: '223', rp: null, hs: '', hmy: true, vis: {}, ba: {} };
  drApply(DPRE_BY.rock8);
  try {
    var dsv = JSON.parse(localStorage.getItem('fretta_dru') || 'null');
    if (dsv && DM[dsv.m] && Number.isInteger(dsv.bars) && dsv.bars >= 1 && dsv.bars <= DR_MAXB && dsv.rows && typeof dsv.rows === 'object') {
      var dn = DM[dsv.m].n * dsv.bars;
      var dok = DRL.every(function (L) { var r = dsv.rows[L.id]; return r === undefined || (typeof r === 'string' && r.length === dn && /^[.xXo]+$/.test(r)); });
      if (dok) {
        S.dr.m = dsv.m; S.dr.bars = dsv.bars; S.dr.rows = dsv.rows; S.dr.kit = dsv.kit === 'br' || dsv.kit === 'es' ? dsv.kit : (dsv.kv ? 'st' : 'es'); S.dr.sw = swN(dsv.sw);
        S.dr.hl = [0, 1, 2, 3].indexOf(dsv.hl) >= 0 ? dsv.hl : (dsv.hum === false ? 0 : 1); S.dr.hum = S.dr.hl > 0; S.dr.ring = ['s', 'n', 'l'].indexOf(dsv.ring) >= 0 ? dsv.ring : 'n'; S.dr.bi = BS_BY[dsv.bi] ? dsv.bi : BS_OLD[dsv.bi] || 'bass'; S.dr.rv = typeof dsv.rv === 'number' && dsv.rv >= 0 && dsv.rv <= 1 ? dsv.rv : 0.5; S.dr.room = { n: 'n', p: 'room', g: 'hall', room: 'room', hall: 'hall', plate: 'plate', spring: 'spring' }[dsv.room] || 'room'; S.dr.click = !!dsv.click; S.dr.cnt = !!dsv.cnt; S.dr.all = !!dsv.all; S.dr.rc = typeof dsv.rc === 'number' && dsv.rc >= 0 && dsv.rc <= 1 ? dsv.rc : 0.4; S.dr.rb = typeof dsv.rb === 'number' && dsv.rb >= 0 && dsv.rb <= 1 ? dsv.rb : 0.4;
        S.dr.pre = DPRE_BY[dsv.pre] ? dsv.pre : '';
        /* 0.26.1: a bossa de fábrica guardada no navegador recebe a clave corrigida */
        if ((S.dr.pre === 'bossa' || S.dr.pre === 'bossas') && S.dr.rows.x === 'x.....x.....x.......x...x.......') S.dr.rows.x = 'x.....x.....x.......x.....x.....';
        S.dr.gtab = DPRE_BY[dsv.pre] ? DPRE_BY[dsv.pre].g : (DPRE.map(function (x) { return x.g; }).indexOf(dsv.gtab) >= 0 ? dsv.gtab : 'Rock');
        S.dr.chords = {}; S.dr.bass = {};
        if (dsv.chords && typeof dsv.chords === 'object') Object.keys(dsv.chords).forEach(function (k) { var v = dsv.chords[k]; if (/^\d+$/.test(k) && +k < dn && drChordOk(v)) S.dr.chords[k] = v; });
        if (dsv.bass && typeof dsv.bass === 'object') Object.keys(dsv.bass).forEach(function (k) { var v = dsv.bass[k]; if (/^\d+$/.test(k) && +k < dn && drBassOk(v)) S.dr.bass[k] = v; });
        S.dr.cv = {}; S.dr.bv = {};
        ['cv', 'bv'].forEach(function (f) { var o = dsv[f], src = f === 'cv' ? S.dr.chords : S.dr.bass; if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { if (/^\d+$/.test(k) && +k < dn && src[k] && (o[k] === 'l' || o[k] === 'f' || (f === 'cv' ? o[k] === 'g' : dVok(o[k])))) S.dr[f][k] = o[k]; }); });
        S.dr.hs = DHM[dsv.hs] ? dsv.hs : ''; S.dr.hmy = dsv.hmy !== false; S.dr.pt = dsv.pt; S.dr.od = dsv.od; S.dr.fl = dsv.fl; S.dr.gr = dsv.gr; drStruct();
        S.dr.cx = {}; S.dr.bx = {}; S.dr.lv = typeof dsv.lv === 'string' ? dsv.lv : ''; if (!dLv()) S.dr.lv = ''; S.dr.vp = dsv.vp === 'root' ? 'root' : 'near';
        ['cx', 'bx'].forEach(function (f) { var o = dsv[f]; if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { if (/^\d+$/.test(k) && +k < dn && dXOk(f, o[k], +k, DM[dsv.m].sp, (f === 'cx' ? S.dr.chords : S.dr.bass)[k])) S.dr[f][k] = o[k]; }); });
        S.dr.sub = {};
        if (dsv.sub && typeof dsv.sub === 'object') Object.keys(dsv.sub).forEach(function (id) {
          var o = dsv.sub[id]; if (!o || typeof o !== 'object' || !DRL.some(function (L) { return L.id === id; })) return;
          Object.keys(o).forEach(function (k) { var v = o[k]; if (/^\d+$/.test(k) && +k < dn && +k % DM[dsv.m].sp === 0 && typeof v === 'string' && /^[.xXo]{2,12}$/.test(v) && /[xXo]/.test(v)) (S.dr.sub[id] = S.dr.sub[id] || {})[k] = v; });
        });
        if (CH_DR.some(function (I) { return I.id === dsv.ci; })) S.dr.ci = dsv.ci;
        S.dr.c2 = CH_DR.some(function (I) { return I.id === dsv.c2; }) && dsv.c2 !== S.dr.ci ? dsv.c2 : '';
        DRL.forEach(function (L) {
          if (dsv.vol && typeof dsv.vol[L.id] === 'number' && dsv.vol[L.id] >= 0 && dsv.vol[L.id] <= 1) S.dr.vol[L.id] = dsv.vol[L.id];
          if (dsv.mute && dsv.mute[L.id] === true) S.dr.mute[L.id] = true;
        });
        S.dr.vis = {}; if (dsv.vis && typeof dsv.vis === 'object') DRL.forEach(function (L) { var v = dsv.vis[L.id]; if (v === 0 || v === 1) S.dr.vis[L.id] = v; });
        S.dr.pd = dsv.pd === true; if (['pad', 'organ', 'flute', 'syn', 'synth', 'choir', 'bell'].indexOf(dsv.pi) >= 0) S.dr.pi = dsv.pi;
        S.dr.pm = {}; if (dsv.pm && typeof dsv.pm === 'object') Object.keys(dsv.pm).forEach(function (k) { if (/^\d+$/.test(k) && +k < dn && dsv.pm[k]) S.dr.pm[k] = 1; });
        if (['h', 'p', 'a', 'd', 'u'].indexOf(dsv.pq) >= 0) S.dr.pq = dsv.pq;
        S.dr.px = {}; if (dsv.px && typeof dsv.px === 'object') DRL.forEach(function (L) { var x = pxOk(dsv.px[L.id]); if (x) S.dr.px[L.id] = x; }); S.dr.dd = ddOk(dsv.dd);
        S.dr.sy = {}; if (dsv.sy && typeof dsv.sy === 'object') Object.keys(dsv.sy).forEach(function (k) { var x = k.split(':'), o; if (SY_D[x[0]] && (BS_BY[x[1]] || CH_DR.some(function (I) { return I.id === x[1]; }))) { o = syOk(x[1], dsv.sy[k]); if (o) S.dr.sy[k] = o; } });
        ['ar', 'ab'].forEach(function (f) { var o = dsv[f]; S.dr[f] = {}; if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { if (/^\d+$/.test(k) && +k < dn && /^[adu]$/.test(o[k]) && (f === 'ar' ? S.dr.chords : S.dr.bass)[k]) S.dr[f][k] = o[k]; }); });
        S.dr.ba = {}; if (dsv.ba && typeof dsv.ba === 'object') Object.keys(dsv.ba).forEach(function (k) { if (/^\d+$/.test(k) && +k < dn && DBT[dsv.ba[k]] && S.dr.bass[k]) S.dr.ba[k] = dsv.ba[k]; });
        S.dr.bj = {}; if (dsv.bj && typeof dsv.bj === 'object') Object.keys(dsv.bj).forEach(function (k) { var v = +dsv.bj[k]; if (S.dr.ba[k] && v >= 1 && v <= 3) S.dr.bj[k] = v; });
        S.dr.pc = {}; if (dsv.pc && typeof dsv.pc === 'object') Object.keys(dsv.pc).forEach(function (k) { if (/^\d+$/.test(k) && +k < dn && QUALITY_BY_ID[dsv.pc[k]]) S.dr.pc[k] = dsv.pc[k]; });
        S.dr.adv = dsv.adv === true || (dsv.adv === undefined && dsv.pd === true);
        S.dr.tk = dsv.tk && dsv.tk.T >= 0 && dsv.tk.T < 12 && /^(maj|min)$/.test(dsv.tk.mode) && typeof dsv.tk.js === 'string' ? { T: dsv.tk.T | 0, mode: dsv.tk.mode, js: dsv.tk.js } : null;
        S.dr.mo = dsv.mo === true; if (['rhodes', 'piano', 'flute', 'guitar', 'nylon', 'organ', 'syn', 'synth', 'choir', 'bell'].indexOf(dsv.mi) >= 0) S.dr.mi = dsv.mi;
        S.dr.ml = {}; if (dsv.ml && typeof dsv.ml === 'object') Object.keys(dsv.ml).forEach(function (k) { var e = dsv.ml[k]; if (/^\d+$/.test(k) && +k < dn && e && e.m >= 24 && e.m <= 108 && e.l >= 0 && e.l <= 64) { S.dr.ml[k] = { m: e.m | 0, l: e.l | 0 }; if (e.o && e.l > 0) S.dr.ml[k].o = 1; if (dVok(e.v)) S.dr.ml[k].v = e.v; if (TabMel.corda(e.c, e.m | 0)) S.dr.ml[k].c = e.c; } });
        ['mx', 'ch', 'bs', 'pd', 'ml', 'dm'].forEach(function (id) {
          if (dsv.vol && typeof dsv.vol[id] === 'number' && dsv.vol[id] >= 0 && dsv.vol[id] <= 1) S.dr.vol[id] = dsv.vol[id];
          if (id !== 'mx' && dsv.mute && dsv.mute[id] === true) S.dr.mute[id] = true;
        });
      }
    }
  } catch (e) { /* ok */ }
  drH.last = drSnap();
  S.dr.pd = !!S.dr.pd; S.dr.pi = PAD_INSTS.indexOf(S.dr.pi) >= 0 ? S.dr.pi : 'pad'; S.dr.pm = S.dr.pm && typeof S.dr.pm === 'object' ? S.dr.pm : {};
  S.dr.pq = ['h', 'p', 'a', 'd', 'u'].indexOf(S.dr.pq) >= 0 ? S.dr.pq : 'h'; if (!S.dr.pc || typeof S.dr.pc !== 'object') S.dr.pc = {}; if (!S.dr.ar) S.dr.ar = {}; if (!S.dr.ab) S.dr.ab = {};
  S.dr.mo = !!S.dr.mo; S.dr.mi = ML_INSTS.indexOf(S.dr.mi) >= 0 ? S.dr.mi : 'rhodes';
  if (!S.dr.ml || typeof S.dr.ml !== 'object') S.dr.ml = {};
  /* até a 0.35.4 havia o modo avançado: quem o deixou desligado continua com a grade simples */
  if (S.dr.adv === false) { S.dr.pd = S.dr.mo = false; } S.dr.adv = true;
  (function () { var h = document.createElement('div'), g = $('g-cadbass'); h.id = 'bs-cad'; g.parentNode.insertBefore(h, g.nextSibling); bassUI(h, function () { if (!Cad.isOn()) cadBassPreview(); }); h.hidden = S.cad.bass === 'off'; })();
  (function () {
    var b = $('d-wandbtn'); if (b) b.addEventListener('click', drScaleBox);
    bkEl = hx('button', 'b bk-dru', 'Voltar à bateria'); bkEl.type = 'button'; bkEl.hidden = true;
    bkEl.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3L5 8l5 5"/></svg>');
    bkEl.addEventListener('click', function () { scBack = null; setTab('dru'); });
  })();
  (function () {
    var dc = $('idf-dic');
    if (dc) dc.addEventListener('click', function () { if (idfHome) { drBoxClose(); dictRefresh(); } });
  })();
  /* API pública mínima para controle externo (console, ponte MCP). Só a Bateria por enquanto; não altera o visual. */
  window.FrettaAPI = (function () {
    var norm = function (t) { return String(t == null ? '' : t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ''); };
    var ALIAS = { rock: 'rock8', jazz: 'swing', balada: 'bal1', pop: 'popd', baiao: 'baiao', bossanova: 'bossa', funkrock: 'rkgh', hardcore: 'dbeat', heavymetal: 'metal', heavy: 'metal', hiphop: 'boom', dance: 'disco', dembow: 'dembow', chorinho: 'choro', funkcarioca: 'funkrj', forro: 'xote', maracatu: 'maraca', vaneira: 'vanera', vanerao: 'vanera', vaneirao: 'vanera', drumandbass: 'dnb', reta: 'rock8' };
    function find(q) {
      var k = norm(q); if (!k) return null;
      if (DPRE_BY[q]) return DPRE_BY[q];
      if (ALIAS[k] && DPRE_BY[ALIAS[k]]) return DPRE_BY[ALIAS[k]];
      var a = DPRE.filter(function (x) { return norm(x.id) === k || norm(x.n) === k; })[0];
      return a || DPRE.filter(function (x) { return norm(x.n).indexOf(k) === 0; })[0] || DPRE.filter(function (x) { return norm(x.n).indexOf(k) >= 0; })[0] || null;
    }
    var QMAP = { '': 'maj', maj: 'maj', M: 'maj', m: 'min', min: 'min', '-': 'min', '7': '7', maj7: 'maj7', M7: 'maj7', '7M': 'maj7', '\u0394': 'maj7', '\u03947': 'maj7', m7: 'm7', min7: 'm7', '-7': 'm7', m7b5: 'm7b5', 'm7(b5)': 'm7b5', '\u00f8': 'm7b5', '\u00f87': 'm7b5', dim: 'dim', o: 'dim', dim7: 'dim7', o7: 'dim7', aug: 'aug', '+': 'aug', sus4: 'sus4', sus: 'sus4', sus2: 'sus2', '6': '6', M6: '6', maj6: '6', m6: 'm6', mmaj7: 'mMaj7', mM7: 'mMaj7', 'm(7M)': 'mMaj7', '7sus4': '7sus4', '9': '9', maj9: 'maj9', M9: 'maj9', '7M(9)': 'maj9', m9: 'm9', '7b9': '7b9', '7(b9)': '7b9', '7#9': '7#9', '7(#9)': '7#9', '13': '13', add9: 'add9', '7#5': '7#5', '7(#5)': '7#5', '7b5': '7b5', '7(b5)': '7b5', '6/9': '69', '69': '69', '6(9)': '69', 'm(add9)': 'madd9', madd9: 'madd9', m11: 'm11', 'm7(11)': 'm11', 'm7/11': 'm11', '7M(#11)': 'maj7#11', 'maj7#11': 'maj7#11', 'maj7(#11)': 'maj7#11', 'M7#11': 'maj7#11', 'M7(#11)': 'maj7#11', '7sus4(9)': '7sus49', '9sus4': '7sus49', '5': '5', '7#11': '7#11', '7(#11)': '7#11', '7b13': '7b13', '7(b13)': '7b13', 'maj7#5': 'maj7#5', '7M(#5)': 'maj7#5', 'M7#5': 'maj7#5', 'M7(#5)': 'maj7#5', '7/9': '9', '7(9)': '9', '7M/9': 'maj9', 'maj7/9': 'maj9', 'M7/9': 'maj9', 'M7(9)': 'maj9', 'maj7(9)': 'maj9', 'm7/9': 'm9', 'm7(9)': 'm9', '/9': 'add9', '(9)': 'add9', '13(b9)': '13b9', '7M(13)': 'maj13', 'maj7(13)': 'maj13', M13: 'maj13', 'M7(13)': 'maj13', '7(b9,b13)': '7b9b13', '7(b13,b9)': '7b9b13', '7(#9,b13)': '7#9b13', '7(b13,#9)': '7#9b13', '7alt': '7#9b13', alt: '7#9b13', '9(#11)': '9#11', '13(#11)': '13#11', 'm6/9': 'm69', 'm6(9)': 'm69', 'm7(b5,9)': 'm9b5', 'm7b5(9)': 'm9b5', 'm9(b5)': 'm9b5', 'm9b5': 'm9b5' };
    var BASEPC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    function notaPc(l, ac) { return (BASEPC[l.toUpperCase()] + (ac === '#' || ac === '\u266f' ? 1 : ac ? -1 : 0) + 12) % 12; }
    function parseChord(t) {
      var tx = String(t == null ? '' : t).trim(), m = /^([A-Ga-g])([#b\u266f\u266d]?)(.*)$/.exec(tx); if (!m) return null;
      var sf = m[3].trim(), bass = null, bm, iq = function (x) { var y = /^M(?!aj|in)/i.test(x) && x[0] === 'M' ? x : x.toLowerCase(), v = QMAP.hasOwnProperty(x) ? QMAP[x] : QMAP.hasOwnProperty(y) ? QMAP[y] : QUALITY_BY_ID[x] ? x : null; /* M sozinho é maior: não vira m */ return v && QUALITY_BY_ID[v] ? v : null; };
      /* barra: nota no baixo (G/B). Extensão com barra (7/9) só vale se o tipo existe; o que sobra é recusado, para não tocar outro acorde */
      var bar = sf.lastIndexOf('/');
      if (bar >= 0 && !iq(sf)) {
        var rab = sf.slice(bar + 1).trim(); bm = /^([A-Ga-g])([#b\u266f\u266d]?)$/.exec(rab);
        if (!bm) return null; bass = notaPc(bm[1], bm[2]);
        sf = sf.slice(0, bar).trim();
      }
      var pc = notaPc(m[1], m[2]), q = iq(sf); if (!q) return null;
      var c = { pc: pc, q: q }; if (bass !== null && bass !== pc) c.bass = bass; return c;
    }
    /* nome falado do acorde: "Sol com sétima", "Ré menor com sétima" */
    function spoken(c) { var q = QUALITY_BY_ID[c.q]; return ptName(cadRt(c)) + (q && q.pt ? ' ' + q.pt : '') + (c.bass >= 0 ? ' com baixo em ' + ptName(cadBassName(c)) : ''); }
    function chordsState() {
      var C = S.cad;
      return { chords: C.chords.map(function (c) { return cadSym(c) + ':' + c.b; }), spoken: C.chords.map(spoken), meter: C.meter, bpm: C.bpm, style: C.sty, drums: C.dr, bass: C.bass, loop: C.loop, playing: !!Cad.isOn() };
    }
    /* espelha a progressão nas linhas de Acordes e Baixo da Bateria (batidas do compasso da Bateria; as batidas de bateria não mudam) */
    function batFromCad(list, bassCad) {
      var D = S.dr, sp = DM[D.m].sp, bt = DM[D.m].bt, pos = 0, total = 0, need, tot, k, lost = 0;
      list.forEach(function (c) { total += c.b; });
      need = Math.max(1, Math.min(DR_MAXB, Math.ceil(total / bt)));
      if (need > D.bars) drResize(need);
      D = S.dr; tot = drTot();
      D.chords = {}; D.cv = {}; D.bass = {}; D.bv = {}; D.cx = {}; D.bx = {}; D.ar = {}; D.ab = {}; D.ba = {}; D.bj = {};
      list.forEach(function (c) {
        k = Math.round(pos * sp); pos += c.b;
        if (k >= tot) { lost++; return; }
        D.chords[k] = drVal(c.pc, c.q, c.bass);
        if (bassCad === 'root') D.bass[k] = 'R'; else if (bassCad === 'rf') D.bass[k] = 'R5';
      });
      drFull();
      return lost;
    }
    /* catálogo da API (o "swagger" do Fretta): nome, argumentos em JSON Schema e retorno; é a base das ferramentas MCP */
    function describe(name) {
      var obj = function (props, req) { return { type: 'object', properties: props, required: req || [] }; };
      var none = obj({});
      var chordList = { oneOf: [{ type: 'string', description: "cifras separadas por espaço, ex.: 'Dm7 G7 Cmaj7'" }, { type: 'array', items: { oneOf: [{ type: 'string', description: "'Dm7' ou 'Dm7:2' (2 tempos)" }, obj({ chord: { type: 'string' }, beats: { type: 'integer', minimum: 1, maximum: 64 } }, ['chord'])] } }], description: 'de 1 a 64 acordes; cada um dura 1 compasso, salvo se informar os tempos' };
      var T = [
        { name: 'styles', description: 'Lista os padrões de bateria.', inputSchema: none, returns: '[{id, name, group, bpm, meter}]' },
        { name: 'setStyle', description: 'Escolhe o padrão da Bateria (id ou nome, com ou sem acento). Se estiver parada, ajusta o andamento do padrão.', inputSchema: obj({ style: { type: 'string', description: "id ou nome, ex.: 'bossa', 'Samba'", examples: DPRE.slice(0, 5).map(function (x) { return x.id; }) } }, ['style']), returns: '{ok, style, name, bpm, playing, meter, bars}' },
        { name: 'setBpm', description: 'Andamento da Bateria.', inputSchema: obj({ bpm: { type: 'number', minimum: 30, maximum: 240 } }, ['bpm']), returns: 'estado da Bateria' },
        { name: 'play', description: 'Abre a aba Bateria e toca.', inputSchema: none, returns: 'estado da Bateria' },
        { name: 'stop', description: 'Para a Bateria.', inputSchema: none, returns: 'estado da Bateria' },
        { name: 'state', description: 'Estado atual da Bateria.', inputSchema: none, returns: '{style, name, bpm, playing, meter, bars}' },
        { name: 'setChords', description: 'Define a progressão nas Cadências e espelha acordes e baixo na Bateria. Acorde com barra guarda o baixo: G/B, D/F#, C/D.', inputSchema: obj({ chords: chordList, options: obj({ bpm: { type: 'number', minimum: 40, maximum: 200 }, meter: { type: 'string', enum: Object.keys(CAD_M) }, key: { type: 'integer', minimum: 0, maximum: 11, description: 'tônica (0 = C)' }, style: { type: 'string', enum: ['hold', 'beat', 'arp'] }, bass: { type: 'string', enum: ['off', 'root', 'rf'] }, drums: { type: 'string', description: "'off' ou um id de chordDrums()" }, loop: { type: 'boolean' } }) }, ['chords']), returns: '{ok, chords, meter, bpm, style, drums, bass, loop, playing, aviso?} ou {ok:false, error}' },
        { name: 'setChordsBpm', description: 'Andamento das Cadências.', inputSchema: obj({ bpm: { type: 'number', minimum: 40, maximum: 200 } }, ['bpm']), returns: 'estado das Cadências' },
        { name: 'playChords', description: 'Abre a aba Cadências e toca.', inputSchema: none, returns: 'estado das Cadências' },
        { name: 'stopChords', description: 'Para as Cadências.', inputSchema: none, returns: 'estado das Cadências' },
        { name: 'chordsState', description: 'Estado atual das Cadências.', inputSchema: none, returns: '{chords, spoken, meter, bpm, style, drums, bass, loop, playing}' },
        { name: 'chordDrums', description: 'Bateria de acompanhamento disponível no compasso atual das Cadências.', inputSchema: none, returns: '[{id, name}]' },
        { name: 'batChords', description: 'Acordes e baixo espelhados na grade da Bateria.', inputSchema: none, returns: '{bars, meter, chords, bass}' },
        { name: 'suggestNext', description: 'Acordes que costumam vir depois de um acorde da sequência, em grupos (diatônico, dominantes secundários, menor harmônica, menor melódica, empréstimo modal), com a resolução de cada um.', inputSchema: obj({ index: { type: 'integer', minimum: 0, description: 'posição do acorde (padrão: o selecionado)' } }), returns: '[{group, chords:[{chord, spoken, degree, why, resolvesTo?, resolvesToSpoken?}]}]' },
        { name: 'suggestSwap', description: 'Por quais acordes trocar um acorde das Cadências (rearmonizar): substituto de trítono, relativa, acorde com tensão. fits diz se a troca combina com o acorde seguinte: true encaixa, false pede outro acorde depois, null não há o que julgar. Prefira as true.', inputSchema: obj({ index: { type: 'integer', minimum: 0, description: 'posição do acorde, começando em 0 (padrão: o selecionado)' } }), returns: '{ok, index, chord, spoken, next, options:[{chord, spoken, why, inKey, fits, note?}]}' },
        { name: 'swapChord', description: 'Troca um acorde da progressão das Cadências e mantém a duração. A linha de acordes da Bateria acompanha quando tem o mesmo acorde naquele ponto. Veja opções com suggestSwap.', inputSchema: obj({ index: { type: 'integer', minimum: 0, description: 'posição do acorde, começando em 0' }, chord: { type: 'string', description: "acorde novo, ex.: 'Db7' ou 'G/B' (baixo depois da barra)" } }, ['index', 'chord']), returns: '{ok, from, to, mirrored, chords, spoken, ...} (mirrored: a Bateria também mudou)' },
        { name: 'drumPieces', description: 'Peças da bateria: id e nome de cada uma e quantas batidas tem na grade. Consulte antes de usar uma peça que você não conhece. O que não está na lista não existe no kit.', inputSchema: none, returns: '{ok, pieces:[{id, name, hits}]}' },
        { name: 'openPanel', description: 'Abre uma janela da Bateria na tela da pessoa: melodia (piano roll), baixo, harmonia (criar acordes), escalas (a varinha: escalas para a harmonia), faixas, mixer ou som (timbre de uma faixa, com track). fechar fecha a que estiver aberta. Não toca nem muda a música.', inputSchema: obj({ panel: { type: 'string', enum: ['melodia', 'baixo', 'harmonia', 'escalas', 'faixas', 'mixer', 'som', 'fechar'] }, bar: { type: 'integer', minimum: 1, description: 'compasso, para melodia e baixo (padrão: o que está na tela)' }, track: { type: 'string', enum: ['melodia', 'baixo', 'pad', 'acordes'], description: 'faixa, para som' } }, ['panel']), returns: '{ok, panel}' },
        { name: 'openTab', description: 'Leva a pessoa para uma seção do app e já mostra o assunto: home (Início), plan (Plano), chords (Acordes), scales (Escalas), prog (Progressões), inv (Inversões), arp (Arpejos), cs (Acorde × escala: que escala vai sobre o acorde), dic (Dicionário), met (Metrônomo), rit (Ritmos), dru (Bateria), cad (Cadências), ear (Intervalos), fun (Harmonia, treino de ouvido), nt (Partitura), idf (Montador de acorde), cap (Capotraste), tun (Afinador) ou train (só abre o menu de treino). Não toca nem muda a música; como na troca de aba pela tela, o que estiver tocando em outra seção para.', inputSchema: obj({ tab: { type: 'string', enum: ['home', 'plan', 'chords', 'scales', 'prog', 'inv', 'arp', 'cs', 'dic', 'met', 'rit', 'dru', 'cad', 'ear', 'fun', 'nt', 'idf', 'cap', 'tun', 'train'] }, root: { oneOf: [{ type: 'integer', minimum: 0, maximum: 11 }, { type: 'string' }], description: "tônica: 'D', 'Bb', 'Ré' ou 0 a 11 (0 = Dó). Em chords, scales, prog, inv, arp, cs e dic. Em prog é o tom" }, chord: { type: 'string', description: "cifra com a tônica, ex.: 'G7', 'Dm7'. Em chords, inv, arp, cs e dic. Em chords e dic o baixo depois da barra vale ('G/B', 'D/C'): a tela mostra as formas com essa nota no grave. Em inv, 'G/B' abre na 1ª inversão; se o baixo não é do acorde ('D/C'), vem um aviso. Em arp o baixo é ignorado, com aviso" }, scale: { type: 'string', description: "id ou nome da escala, ex.: 'dor', 'mix', 'pmin'. Em scales e cs (em cs, só as que combinam com o acorde)" } }, ['tab']), returns: '{ok, tab, root, chord, spoken, scale, name, aviso} (o que ficou na tela; só os campos que a seção tem)' },
        { name: 'playStudy', description: 'Toca no braço, com a nota ou a forma acesa: o arpejo de um acorde (na posição da tela) ou as inversões dele em sequência (fundamental, 1ª, 2ª e, nas tétrades, 3ª). Abre a tela no acorde. parar silencia na hora. Não muda Bateria, Cadências nem melodia.', inputSchema: obj({ what: { type: 'string', enum: ['arpejo', 'inversoes', 'parar'] }, chord: { type: 'string', description: "cifra, ex.: 'Am7' (padrão: o acorde da tela)" }, direction: { type: 'string', enum: ['sobe', 'desce', 'sobe-desce'], description: 'só no arpejo (padrão: sobe-desce)' }, position: { type: 'integer', minimum: 1, description: 'posição do arpejo no braço (padrão: a da tela)' }, strings: { type: 'integer', minimum: 1, maximum: 4, description: 'grupo de cordas das inversões, pela corda do baixo: 1 = 6ª, 2 = 5ª, 3 = 4ª, 4 = 3ª (só tríades). Padrão: o da tela' }, bpm: { type: 'number', minimum: 40, maximum: 200, description: 'uma nota ou um acorde por tempo (padrão: 80)' } }, ['what']), returns: '{ok, playing, what, chord, spoken, bpm, position, direction, strings, inversions, aviso} (position e direction no arpejo; strings e inversions nas inversões; aviso quando o baixo da cifra não é usado)' },
        { name: 'pinScale', description: 'Fixa uma escala na tela, numa janela com o braço que a pessoa pode arrastar, ou tira com on: false. Use os ids e as tônicas de suggestScale. Até 6 ao mesmo tempo, só no computador. Sem argumentos, lista as fixadas.', inputSchema: obj({ root: { oneOf: [{ type: 'integer', minimum: 0, maximum: 11 }, { type: 'string' }], description: "tônica: 'D', 'Bb', 'Ré' ou 0 a 11 (0 = Dó)" }, scale: { type: 'string', description: "id da escala, ex.: 'dor', 'mix', 'maj', 'alt'" }, position: { type: 'integer', minimum: 0, description: '0 = braço todo (padrão); 1 em diante = posição no braço' }, on: { type: 'boolean', description: 'false tira da tela' } }), returns: '{ok, pinned:[{root, scale, name, position}]}' },
        { name: 'suggestScale', description: 'Qual escala tocar sobre cada acorde da progressão, escolhida pelo papel do acorde (ii de um ii-V, V que resolve em menor, IV, tônica...). Traz as notas, as notas-guia (3ª e 7ª), as tensões, as notas a evitar, o porquê e escalas alternativas. O tom vem do setChords (key, padrão 0 = Dó); informe key para analisar em outro tom.', inputSchema: obj({ index: { type: 'integer', minimum: 0, description: 'posição do acorde (padrão: todos os acordes da progressão)' }, key: { type: 'integer', minimum: 0, maximum: 11, description: 'tônica do tom, 0 = Dó, 2 = Ré, 7 = Sol... (padrão: a do setChords)' } }), returns: '{ok, key, mode, chords:[{index, chord, spoken, degree, recommended:{id, name, root, notes, why, how, guideTones, tensions, avoid}, alternatives:[{id, name, notes, how}]}]}' },
        { name: 'setSound', description: 'Ambiente e toque do conjunto, não o timbre das faixas (para isso, shapeSound). Todos os campos são opcionais: reverb (seca, room, plate, hall, spring), nível do reverb de 0 a 100, timbre do baixo, humanização (desligado, leve, media, solta), quanto os pratos soam (curto, normal, longo) e suingue de 50 a 75.', inputSchema: obj({ reverb: { type: 'string', enum: ['seca', 'room', 'plate', 'hall', 'spring'] }, reverbLevel: { type: 'number', minimum: 0, maximum: 100, description: 'quantidade de reverb (50 = padrão)' }, bassTimbre: { type: 'string', enum: BS_INSTS.map(function (I) { return I.short.toLowerCase(); }), description: 'redondo (grave e macio), firme (mais corpo), rasgado (brilhante) ou acústico (contrabaixo)' }, humanize: { type: 'string', enum: ['desligado', 'leve', 'media', 'solta'] }, ring: { type: 'string', enum: ['curto', 'normal', 'longo'], description: 'quanto pratos e chimbal aberto soam' }, swing: { type: 'number', minimum: 50, maximum: 75, description: 'onde cai a segunda colcheia, em % do tempo: 50 reto, 67 tercina, 75 forte' } }), returns: '{ok, reverb, reverbLevel, bassTimbre, humanize, ring, swing}' },
        { name: 'setDivision', description: 'Divisão rítmica de um tempo de uma peça: semínima (1), colcheias (2), tercina (3), semicolcheias (4), quintina (5) ou sextina (6). Opcionalmente já define a força de cada nota com pattern (. pausa, x normal, X acento, o fantasma).', inputSchema: obj({ piece: { type: 'string', enum: DRL.filter(function (L) { return !L.fx; }).map(function (L) { return L.id; }), description: 'peça (ver gridState): k bumbo, s caixa, h chimbal, rd condução, c prato de ataque...' }, bar: { type: 'integer', minimum: 1, description: 'compasso (padrão 1)' }, beat: { type: 'integer', minimum: 1, description: 'tempo dentro do compasso (1 = primeiro)' }, figure: { oneOf: [{ type: 'integer', minimum: 1, maximum: 6 }, { type: 'string', enum: DFIG.map(function (f) { return f.l.toLowerCase(); }) }] }, pattern: { type: 'string', description: "uma letra por nota da figura, ex.: 'xxXxxo' numa sextina" } }, ['piece', 'beat', 'figure']), returns: '{ok, piece, name, bar, beat, figure, pattern}' },
        { name: 'setRow', description: 'Padrão inteiro de uma peça da Bateria: . pausa, x normal, X acento, o fantasma. Informe as casas de um compasso (repete nos demais) ou de todos. Também ajusta volume, mudo, solo e o som da peça: afinação, duração, brilho, lado e delay.', inputSchema: obj({ piece: { type: 'string', description: 'id ou nome da peça (ver drumPieces)' }, pattern: { type: 'string', description: "ex.: 'x.x.x.x.' em casas de colcheia" }, volume: { type: 'number', minimum: 0, maximum: 100 }, mute: { type: 'boolean' }, solo: { type: 'boolean' }, tune: { type: 'integer', minimum: -12, maximum: 12, description: 'semitons; 0 = original' }, decay: { type: 'integer', minimum: 0, maximum: 100, description: 'duração; 100 = inteira' }, tone: { type: 'integer', minimum: 0, maximum: 100, description: 'brilho; 100 = aberto' }, pan: { type: 'integer', minimum: -100, maximum: 100, description: 'lado; negativo = esquerda' }, delay: { type: 'integer', minimum: 0, maximum: 100 } }, ['piece']), returns: '{ok, piece, pattern, volume, mute, solo, sound}' },
        { name: 'setBatChord', description: "Acorde numa casa da linha de acordes da Bateria (chord vazio apaga). Com ghost: true o acorde fica só como guia: o baixo o segue, mas ele não toca. touch faz corte seco ou pausa; figure divide o tempo em tercina ou sextina.", inputSchema: obj({ bar: { type: 'integer', minimum: 1 }, step: { type: 'integer', minimum: 1, description: 'casa dentro do compasso (1 = primeira)' }, chord: { type: 'string', description: "ex.: 'Dm7'; vazio apaga" }, ghost: { type: 'boolean', description: 'só guia do baixo, sem tocar' }, touch: { type: 'string', enum: ['toca', 'corte', 'pausa'], description: 'corte abafa logo; pausa silencia até a próxima nota e dispensa chord' }, figure: { type: 'string', enum: ['tercina', 'sextina'], description: 'divide o tempo inteiro; use na casa que abre o tempo' }, pattern: { type: 'string', description: "uma letra por parte da figura: x toca, c corte, l liga, . pausa, ex.: 'x.c'" }, force: { type: 'string', enum: ['leve', 'normal', 'forte'] }, arpeggio: { type: 'string', enum: ['sobe', 'desce', 'sobe-desce', 'nenhum'], description: 'toca as notas uma a uma nesta casa; sozinho, altera o que já está nela' } }, ['step']), returns: 'gridState' },
        { name: 'setBatBass', description: "Notas do baixo numa casa da Bateria, relativas ao acorde vigente: R tônica, 3, 5, 7 e 8 oitava, juntas (ex.: 'R5'). Vazio apaga. touch faz corte seco ou pausa; figure divide o tempo em tercina ou sextina.", inputSchema: obj({ bar: { type: 'integer', minimum: 1 }, step: { type: 'integer', minimum: 1 }, notes: { type: 'string', description: "ex.: 'R', 'R5', '3'; vazio apaga" }, touch: { type: 'string', enum: ['toca', 'corte', 'pausa'], description: 'corte abafa logo; pausa silencia até a próxima nota e dispensa notes' }, figure: { type: 'string', enum: ['tercina', 'sextina'], description: 'divide o tempo inteiro; use na casa que abre o tempo' }, pattern: { type: 'string', description: "uma nota por parte da figura, ex.: 'R 5 8'; c no fim faz corte (Rc), l liga, . pausa" }, force: { type: 'string', enum: ['leve', 'normal', 'forte'] }, velocity: { type: 'integer', minimum: 10, maximum: 100, description: 'intensidade em %; 75 é o normal e vale no lugar de force' }, arpeggio: { type: 'string', enum: ['sobe', 'desce', 'sobe-desce', 'nenhum'], description: 'toca as notas uma a uma nesta casa; sozinho, altera o que já está nela' }, technique: { type: 'string', enum: ['normal', 'hammer-on', 'pull-off', 'slide', 'vibrato', 'abafada'], description: 'hammer-on, pull-off e slide saem da nota anterior sem tocar a corda de novo' } }, ['step']), returns: 'gridState' },
        { name: 'createDrums', description: 'Gera uma batida nova na grade da Bateria, no compasso atual, para a parte aberta (ou só no loop, se estiver ligado). Acordes, baixo e melodia não mudam. Com adjust, mexe na batida que já existe em vez de gerar outra.', inputSchema: obj({ feel: { type: 'string', enum: ['leve', 'reta', 'suingada', 'cheia'] }, only: { type: 'string', enum: ['bumbo', 'caixa', 'pratos'], description: 'gera só essa peça' }, adjust: { type: 'string', enum: ['variar', 'simplificar', 'fantasma'] } }), returns: '{ok, feel, bars, rows}' },
        { name: 'shapeSound', description: 'Sintetizador: edita o timbre da melodia, do baixo, do pad ou dos acordes. Presets, oscilador (wave, wave2, octave), filtro (brightness é o corte, resonance), envelope (attack, release), LFO, drive, glide, chorus, phaser, tremolo, slice e delay. Tudo vale no Synth; nos instrumentos gravados, só brightness, attack, release (piano e violão sem attack) e os efeitos. preset troca a faixa para o Synth. reset volta ao original. Para ver como está, use soundState.', inputSchema: obj({ track: { type: 'string', enum: ['melodia', 'baixo', 'pad', 'acordes'] }, preset: { type: 'string', enum: Object.keys(SY_P) }, wave: { type: 'string', enum: ['senoidal', 'triangular', 'serra', 'quadrada'] }, brightness: { type: 'integer', minimum: 0, maximum: 100 }, resonance: { type: 'integer', minimum: 0, maximum: 100 }, attack: { type: 'integer', minimum: 0, maximum: 2000, description: 'ms' }, release: { type: 'integer', minimum: 0, maximum: 4000, description: 'ms' }, width: { type: 'integer', minimum: 0, maximum: 100 }, octave: { type: 'integer', minimum: -2, maximum: 2 }, wave2: { type: 'string', enum: ['senoidal', 'triangular', 'serra', 'quadrada'], description: 'segunda onda, somada à primeira' }, wave2Level: { type: 'integer', minimum: 0, maximum: 100, description: '0 desliga' }, wave2Interval: { type: 'integer', enum: [-12, 0, 12], description: 'semitons em relação à primeira' }, glide: { type: 'integer', minimum: 0, maximum: 1000, description: 'ms; só melodia e baixo' }, drive: { type: 'integer', minimum: 0, maximum: 100 }, lfoTarget: { type: 'string', enum: ['nada', 'altura', 'brilho', 'volume'], description: 'altura = vibrato, volume = tremolo' }, lfoWave: { type: 'string', enum: ['senoidal', 'triangular', 'serra', 'quadrada'] }, lfoRate: { type: 'number', minimum: 0.1, maximum: 12, description: 'Hz, quando não segue o andamento' }, lfoSync: { type: 'string', enum: ['livre', '1/1', '1/2', '1/4', '1/8', '1/8T', '1/16'], description: 'segue o andamento da música' }, lfoDepth: { type: 'integer', minimum: 0, maximum: 100 }, delay: { type: 'integer', minimum: 0, maximum: 100, description: 'volume do eco, em qualquer timbre; 0 desliga' }, delayRepeats: { type: 'integer', minimum: 0, maximum: 100 }, delaySync: { type: 'string', enum: ['1/2', '1/4.', '1/4', '1/8.', '1/8', '1/8T', '1/16'], description: 'o ponto é figura pontuada' }, delayTime: { type: 'integer', minimum: 40, maximum: 1200, description: 'ms, quando não segue o andamento' }, delayPingPong: { type: 'boolean', description: 'alterna esquerda e direita' }, reset: { type: 'boolean' } }, ['track']), returns: '{ok, track, timbre, sound}' },
        { name: 'createChords', description: 'Gera uma progressão na grade da Bateria, por tom e clima, e substitui os acordes da parte. Baixo e pad acompanham; a melodia escrita não muda. Sem key e mode, usa o último tom escolhido.', inputSchema: obj({ mood: { type: 'string', enum: ['pop', 'rock', 'balada', 'soul', 'jazz', 'bossa', 'blues', 'sombrio'] }, key: { type: 'string', description: "tônica: 'C', 'F#', 'Bb'" }, mode: { type: 'string', enum: ['maior', 'menor'] }, changes: { type: 'number', enum: [0.5, 1, 2], description: 'trocas por compasso; 0.5 = uma a cada dois' }, rich: { type: 'boolean', description: 'true usa sétimas e nonas' }, part: { type: 'string', description: 'A, B...; sem ela, a parte aberta' } }), returns: '{ok, key, mode, mood, chords}' },
        { name: 'setBassLine', description: 'Baixo guiado: gera uma linha de baixo a partir dos acordes da grade, ou ajusta a que existe. Os graus seguem o acorde: se ele mudar, o baixo acompanha. bar limita a um compasso; sem bar vale para todos.', inputSchema: obj({ style: { type: 'string', enum: ['caminhando', 'reto', 'bossa', 'funk', 'bumbo'], description: 'bumbo toca onde o bumbo da grade toca' }, variation: { type: 'string', enum: ['chegada', 'variar', 'tonicas', 'curtas', 'acentuar', 'igualar', 'limpar'], description: 'chegada põe meio tom antes de cada troca de acorde' }, bar: { type: 'integer', minimum: 1 } }), returns: '{ok, bass}' },
        { name: 'setLevada', description: 'Levada (ritmo) dos acordes da Bateria e montagem. A levada repete os acordes marcados na grade; marque só as trocas. As opções dependem do compasso (4/4: A cada tempo, Pop e balada, Colcheias, Bossa nova, Reggae, Contratempo, Funk, Charleston, Semicolcheias, Salsa); options no retorno lista as do compasso atual. voicing proxima usa posições vizinhas e inversões; fundamental parte da tônica.', inputSchema: obj({ levada: { type: 'string', description: "nome da levada ou 'Segurar' para tirar" }, voicing: { type: 'string', enum: ['proxima', 'fundamental'] } }), returns: '{ok, levada, voicing, options}' },
        { name: 'setParts', description: "Partes da música (A, B, C…): ir para uma parte, criar uma nova (copiando a aberta ou vazia) ou excluir.", inputSchema: obj({ action: { type: 'string', enum: ['goto', 'new', 'delete'] }, part: { type: 'string', description: "nome da parte, ex.: 'B' (para goto e delete)" }, copy: { type: 'boolean', description: 'new: copiar a parte aberta (padrão) ou começar vazia' } }, ['action']), returns: '{ok, current, parts, order, fills}' },
        { name: 'setOrder', description: "Ordem em que as partes tocam. Ex.: 'A A B A' ou [{part:'A', times:2}, {part:'B'}].", inputSchema: obj({ order: { oneOf: [{ type: 'string' }, { type: 'array', items: obj({ part: { type: 'string' }, times: { type: 'integer', minimum: 1, maximum: 8 } }, ['part']) }] } }, ['order']), returns: '{ok, parts, order, fills}' },
        { name: 'setFill', description: "Virada no fim de um compasso, por cima da batida. type: Caixa, Caixa e tons, Tons descendo, Mãos e bumbo, ou nenhuma para tirar.", inputSchema: obj({ bar: { type: 'integer', minimum: 1 }, type: { type: 'string' }, beats: { type: 'integer', minimum: 1, description: 'tempos (ou grupos) que a virada ocupa no fim do compasso' }, when: { type: 'string', enum: ['sempre', 'ultima'], description: 'com repetição: sempre ou só na última vez' }, crash: { type: 'boolean', description: 'prato no compasso seguinte' } }, ['bar']), returns: '{ok, parts, order, fills}' },
        { name: 'setLoop', description: 'Loop: repetir só um trecho, em compassos (from, to) e, se quiser, em tempos (fromBeat no primeiro compasso, toBeat no último), com opção de subir o andamento a cada volta.', inputSchema: obj({ on: { type: 'boolean' }, from: { type: 'integer', minimum: 1 }, to: { type: 'integer', minimum: 1 }, fromBeat: { type: 'integer', minimum: 1 }, toBeat: { type: 'integer', minimum: 1 }, speedUp: { type: 'boolean' }, step: { type: 'integer', minimum: 1, maximum: 10, description: 'BPM a mais por volta' }, upTo: { type: 'integer', minimum: 40, maximum: 240 } }), returns: '{ok, loop}' },
        { name: 'setMeter', description: 'Compasso da música toda (apaga a grade e começa de um estilo pronto daquele compasso). 7/8 aceita os grupos, ex.: 223.', inputSchema: obj({ meter: { type: 'string', enum: ['24', '34', '44', '54', '68', '78', '98', '128', '44t'] }, groups: { type: 'string', description: '7/8: 223, 232 ou 322' }, keepGrid: { type: 'boolean', description: 'true: grade vazia, sem estilo pronto' } }, ['meter']), returns: '{ok, style, bpm, meter, bars}' },
        { name: 'setMix', description: 'Mixer: volume (0 a 100, 80 é o normal), mudo e solo de um canal: geral, acordes, baixo, pad, melodia, bateria (todas as peças juntas) ou uma peça da bateria.', inputSchema: obj({ channel: { type: 'string' }, volume: { type: 'number', minimum: 0, maximum: 100 }, mute: { type: 'boolean' }, solo: { type: 'boolean' } }, ['channel']), returns: '{ok, channel, volume, mute, solo}' },
        { name: 'setPad', description: "Linha de pad: notas longas que seguem os acordes da linha de cima. mute/unmute e variants apontam um ponto ({bar, step}) dentro do acorde; variants troca só a qualidade do acorde do pad (ex.: add9, sus4, 6).", inputSchema: obj({ on: { type: 'boolean' }, timbre: { type: 'string', enum: ['Cordas', 'Synth', 'Synth suave', 'Coral', 'Sino', 'Órgão', 'Flauta'] }, touch: { type: 'string', enum: ['segurar', 'pulso', 'arpejo', 'arpejo-desce', 'sobe-desce'] }, mute: { type: 'array', items: obj({ bar: { type: 'integer' }, step: { type: 'integer' } }, ['bar']) }, unmute: { type: 'array', items: obj({ bar: { type: 'integer' }, step: { type: 'integer' } }, ['bar']) }, variants: { type: 'array', items: obj({ bar: { type: 'integer' }, step: { type: 'integer' }, quality: { type: 'string', description: "id da qualidade (maj, min, 6, add9, sus2, sus4, 7, 9, m7…) ou 'igual'" } }, ['bar', 'quality']) } }), returns: '{ok, on, timbre, touch, muted, variants}' },
        { name: 'setMelody', description: "Escreve, gera ou varia a melodia (uma nota por vez). notes: [{bar, step, note: 'E5' ou número MIDI, length: casas (0 = até a próxima nota ou o fim do compasso; -1 apaga)}]. idea gera uma frase nova (calma, cantada, agitada, riff) ou um desenho dos acordes; variation transforma o que já existe (preencher completa só os vazios, embaralhar mantém o ritmo). bar limita idea/variation a um compasso.", inputSchema: obj({ on: { type: 'boolean' }, timbre: { type: 'string' }, notes: { type: 'array', items: obj({ bar: { type: 'integer', minimum: 1 }, step: { type: 'integer', minimum: 1 }, note: { oneOf: [{ type: 'string' }, { type: 'integer' }] }, length: { type: 'integer', minimum: -1, maximum: 64 }, velocity: { type: 'integer', minimum: 10, maximum: 100, description: 'intensidade em %; 75 é o normal' } }, ['bar', 'step', 'note']) }, clear: { oneOf: [{ type: 'integer' }, { type: 'string', enum: ['all'] }] }, idea: { type: 'string', enum: ['calma', 'cantada', 'agitada', 'riff', 'tonicas', 'arpejo', 'arpejo-desce', 'sobe-desce'] }, variation: { type: 'string', enum: ['preencher', 'embaralhar', 'oitava+', 'oitava-', 'dobrar', 'meio-tempo', 'variar', 'acentuar', 'igualar', 'limpar'] }, bar: { type: 'integer', minimum: 1 }, octave: { type: 'integer', minimum: 2, maximum: 5, description: 'oitava de partida das ideias (4 = a partir do Dó central)' } }), returns: '{ok, on, timbre, notes}' },
        { name: 'setOutput', description: 'Saída do som: site, fm1 (MIDI) ou both, e os canais MIDI (1 a 16) de notas, baixo, pad, melodia e bateria.', inputSchema: obj({ out: { type: 'string', enum: ['site', 'fm1', 'both'] }, notes: { type: 'integer', minimum: 1, maximum: 16 }, bass: { type: 'integer', minimum: 1, maximum: 16 }, pad: { type: 'integer', minimum: 1, maximum: 16 }, melody: { type: 'integer', minimum: 1, maximum: 16 }, drums: { type: 'integer', minimum: 1, maximum: 16 } }), returns: '{ok, connected, out, channels}' },
        { name: 'setInstruments', description: 'Instrumento dos acordes (e um segundo somado, ou nenhum) e timbre do baixo na Bateria.', inputSchema: obj({ chords: { type: 'string', description: 'Guitarra, Piano, Órgão, Cordas, Flauta, Piano elétrico, Violão de nylon, Synth, Synth suave, Coral, Sino' }, chords2: { type: 'string' }, bass: { type: 'string', description: 'Redondo, Firme, Rasgado, Acústico, Synth' } }), returns: '{ok, chords, chords2, bass}' },
        { name: 'playFrom', description: 'Toca a Bateria a partir de um compasso.', inputSchema: obj({ bar: { type: 'integer', minimum: 1 } }, ['bar']), returns: '{ok, from, style, bpm, playing}' },
        { name: 'gridState', description: 'Grade da Bateria: peças com batidas, subdivisões (tercina, sextina...), acordes (com ghost), baixo e o som atual. Use para ler antes de editar.', inputSchema: none, returns: '{bars, meter, stepsPerBar, stepsPerBeat, rows, subdivisions, chords, bass, sound, parts, order, fills, advanced, pad, melody, volumes, output, instruments}' },
        { name: 'soundState', description: 'Timbre atual de cada faixa (melodia, baixo, pad, acordes), os campos do shapeSound que cada uma aceita e a lista de presets do sintetizador. Use antes de ajustes relativos, como "mais brilho".', inputSchema: obj({ track: { type: 'string', enum: ['melodia', 'baixo', 'pad', 'acordes'], description: 'sem ela, todas' } }), returns: '{ok, tracks:[{track, on, timbre, sound, accepts}], presets:[{id, name, family}]}' },
        { name: 'undo', description: 'Desfaz a última mudança feita por estas ferramentas (até 30 passos): notas, batida, acordes, timbre, volumes e andamento.', inputSchema: obj({ force: { type: 'boolean', description: 'só depois de a pessoa confirmar que pode perder o que mudou à mão' } }), returns: '{ok, undone, left, ...estado da Bateria}' },
        { name: 'describe', description: 'Este catálogo. Com um nome, devolve só aquela função.', inputSchema: obj({ name: { type: 'string' } }), returns: 'lista de funções' },
        { name: 'help', description: 'Mostra o catálogo em tabela no console.', inputSchema: none, returns: 'nada (imprime)' }
      ];
      T.forEach(function (t) { var ks = Object.keys(t.inputSchema.properties); t.signature = t.name + '(' + ks.join(', ') + ')'; });
      return name ? T.filter(function (t) { return t.name === name; }) : T;
    }
    function suggestNext(i) {
      var C = S.cad, ix = i === undefined || i === null ? C.sel : +i, c = C.chords[ix];
      if (!c) return { ok: false, error: 'posição inválida: ' + i };
      return cadNextGroups(c).map(function (g) {
        return { group: g.cap, chords: g.items.map(function (n) { var r = cadResolve(n), o = { chord: cadSym(n), spoken: spoken(n), degree: n.rn || cadRoman(n), why: n.why }; if (r) { o.resolvesTo = cadSym(r); o.resolvesToSpoken = spoken(r); } return o; }) };
      });
    }
    /* qual escala tocar sobre cada acorde: a escolha vem do papel do acorde na sequência (ii de um ii–V, V que resolve em menor, IV, tônica...) */
    var PT_LBL = { '2': '2ª', '3': '3ª maior', 'b3': '3ª menor', '4': '4ª', '5': '5ª', 'b5': '5ª diminuta', '#5': '5ª aumentada', '6': '6ª', '7': '7ª maior', 'b7': '7ª menor', 'bb7': '7ª diminuta', 'b9': '9ª menor', '9': '9ª', '#9': '9ª aumentada', '11': '11ª', '#11': '11ª aumentada', 'b13': '13ª menor', '13': '13ª' };
    function scaleFor(c, ix) {
      /* a escolha vem do mesmo motor do mapa de escalas, para o app e o Claude dizerem a mesma coisa */
      var o = cmAna()[ix], q = c.q, info = CHORD_SCALES[q] || CHORD_SCALES[CM_FALL[q]] || { list: [] }, pick = o.id, from = cmFrom(o), dica = cmDica(o);
      var ctx = cmCap(cmWhy(o)) + '.' + (from ? ' ' + cmCap(from) + '.' : '') + (dica ? ' ' + cmCap(dica) + '.' : '') + (o.cen && (o.rel === 'tom' || o.rel === 'emp') ? ' Mesmas notas de ' + cmCenName(o) + '.' : '');
      var entry = info.list.filter(function (x) { return x.s === pick; })[0], sc = SCALE_BY_ID[pick], rootSym = cadRt(c);
      var an = analyzeChordScale(c.pc, q, pick, entry ? entry.rule : sc.semis.length === 7);
      var nm = function (r) { return ptName(spell(rootSym, r.semis, r.deg)); };
      var names = function (id) { return scaleNotes(SCALE_BY_ID[id], rootSym).map(function (n) { return ptName(n.name); }); };
      return {
        index: ix, chord: cadSym(c), spoken: spoken(c), degree: cadRoman(c),
        recommended: {
          id: pick, name: sc.name, root: ptName(rootSym), notes: names(pick), why: ctx, how: entry ? entry.use : '',
          guideTones: an.rows.filter(function (r) { return r.kind === 'chord' && /^(b?3|b*7|6)$/.test(r.label); }).map(function (r) { return { note: nm(r), label: r.label, role: PT_LBL[r.label] || r.label }; }),
          tensions: an.rows.filter(function (r) { return r.kind === 'tension'; }).map(function (r) { return { note: nm(r), label: r.label, role: PT_LBL[r.label] || r.label }; }),
          avoid: an.rows.filter(function (r) { return r.kind === 'avoid'; }).map(function (r) { return { note: nm(r), label: r.label, role: PT_LBL[r.label] || r.label, why: 'Fica meio tom acima da ' + r.avoidFrom + ' do acorde: passe por ela, sem parar.' }; })
        },
        alternatives: info.list.filter(function (x) { return x.s !== pick && SCALE_BY_ID[x.s] && (!SCALE_BY_ID[x.s].harm || cmOk(x.s, c)); }).slice(0, 4).map(function (x) { return { id: x.s, name: SCALE_BY_ID[x.s].name, notes: names(x.s), how: x.use }; })
      };
    }
    function suggestScale(index, keyArg) {
      var C = S.cad, k0 = C.key, tn0 = C.tn, only = index === undefined || index === null || index === '' ? null : +index, out = [], kk;
      if (only !== null && !C.chords[only]) return { ok: false, error: 'posição inválida: ' + index };
      if (keyArg !== undefined && keyArg !== null && keyArg !== '') { kk = +keyArg; if (!(kk >= 0 && kk < 12)) return { ok: false, error: 'key deve ir de 0 a 11 (0 = Dó)' }; if ((kk | 0) !== C.key) C.tn = null; C.key = kk | 0; }
      try {
        var hm = cadHome();
        C.chords.forEach(function (c, ix) { if (only === null || ix === only) out.push(scaleFor(c, ix)); });
        return { ok: true, key: ptName(cadKeySym(hm.k, hm.m)), mode: hm.m === 'min' ? 'menor' : 'maior', chords: out };
      } finally { C.key = k0; C.tn = tn0; }
    }
    function cadIx(v) { var i = v === undefined || v === null || v === '' ? S.cad.sel : +v; return i === (i | 0) && S.cad.chords[i] ? i : -1; }
    function suggestSwap(o) {
      var C = S.cad, i = cadIx(o && o.index), nx; if (i < 0) return { ok: false, error: 'posição inválida: vai de 0 a ' + (C.chords.length - 1) };
      nx = cadNx(i);
      return { ok: true, index: i, chord: cadSym(C.chords[i]), spoken: spoken(C.chords[i]), next: nx ? cadSym(nx) : null, options: cadSubsFit(i).map(function (x) {
        var r = { chord: cadSym(x.n), spoken: spoken(x.n), why: x.n.why, inKey: !!cadInKey(x.n), fits: x.fit ? x.fit.ok : null }; if (x.fit) r.note = x.fit.txt; return r;
      }) };
    }
    function swapChord(o) {
      o = o || {}; var C = S.cad, D = S.dr, i = o.index == null ? -1 : cadIx(o.index), n = parseChord(o.chord), old, k, pos = 0, j, mir = false;
      if (i < 0) return { ok: false, error: 'posição inválida: vai de 0 a ' + (C.chords.length - 1) };
      if (!n) return { ok: false, error: 'acorde não reconhecido: ' + o.chord };
      old = { pc: C.chords[i].pc, q: C.chords[i].q, bass: C.chords[i].bass }; for (j = 0; j < i; j++) pos += C.chords[j].b;
      cadSwapAt(i, n);
      /* na Bateria muda só este acorde, se for o mesmo: baixo, levada e o que foi escrito à mão ficam */
      k = Math.round(pos * DM[D.m].sp); if (D.chords[k] === drVal(old.pc, old.q, old.bass)) { D.chords[k] = drVal(n.pc, n.q, n.bass); mir = true; drFull(); }
      return Object.assign({ ok: true, from: cadSym(old), to: cadSym(C.chords[i]), mirrored: mir }, chordsState());
    }
    function openPanel(o) {
      o = o || {}; var D = S.dr, p = nrm(o.panel || ''), tk = { melodia: 'ml', baixo: 'bs', pad: 'pd', acordes: 'ch' }[nrm(o.track || '')], b = D.page || 0;
      if (['melodia', 'baixo', 'harmonia', 'escalas', 'faixas', 'mixer', 'som', 'fechar'].indexOf(p) < 0) return { ok: false, error: 'panel: melodia, baixo, harmonia, escalas, faixas, mixer, som ou fechar' };
      if (o.bar != null) { b = +o.bar - 1; if (!(b >= 0 && b < D.bars && b === (b | 0))) return { ok: false, error: 'bar vai de 1 a ' + D.bars }; }
      if (p === 'som' && !tk) return { ok: false, error: 'track: melodia, baixo, pad ou acordes' };
      if (p === 'som' && D[SN[tk][1]] === 'guitar') return { ok: false, error: 'a guitarra tem controles próprios, fora desta janela' };
      drBoxClose(); if (p === 'fechar') return { ok: true, panel: null };
      if (S.tab !== 'dru') setTab('dru');
      if (p === 'melodia') drRollBox(b); else if (p === 'baixo') drBsBox(b); else if (p === 'harmonia') drHcBox(); else if (p === 'escalas') drScaleBox(); else if (p === 'faixas') drTrkBox(); else if (p === 'mixer') drMixOpen(); else sndBox(tk);
      return dBx ? { ok: true, panel: p } : { ok: false, error: 'a janela não abriu' };
    }
    /* seções que mostram um acorde ou uma escala: st = estado da tela, q = tipos de acorde que ela tem, zera = o que volta ao começo ao trocar de tônica (r) ou de tipo (t), como nos botões */
    var OT = {
      home: {}, plan: {}, train: {}, prog: { st: 'p', r: { step: 0 } },
      chords: { st: 'c', q: Object.keys(QUALITY_BY_ID), r: {}, t: {} },
      dic: { st: 'd', q: Object.keys(QUALITY_BY_ID), r: {}, t: {} },
      inv: { st: 'i', q: ['maj', 'min', 'dim', 'aug', 'maj7', '7', 'm7', 'm7b5', 'dim7'], r: { focus: null }, t: { inv: 0, set: 0, focus: null } },
      arp: { st: 'a', q: ARP_Q, r: { ov: -1, pos: 0 }, t: { ov: -1, pos: 0 } },
      cs: { st: 'k', q: [].concat.apply([], CS_GROUPS.map(function (g) { return g.ids; })), r: { pos: 0 }, t: { si: 0, pos: 0 } },
      scales: { st: 's', r: { anchor: null, auto: true } },
      met: {}, rit: {}, dru: {}, cad: {}, ear: {}, fun: {}, nt: {}, idf: {}, cap: {}, tun: {}
    };
    function otScale(v) {
      if (Object.prototype.hasOwnProperty.call(SCALE_BY_ID, v)) return v;
      var k = norm(v), a = k && SCALES.filter(function (x) { return norm(x.name) === k || norm(x.pt) === k; })[0]; return a ? a.id : null;
    }
    /* posição do baixo da cifra entre as notas do acorde: é o número da inversão; -1 quando ele é de fora */
    function invDoBaixo(c) { return QUALITY_BY_ID[c.q].iv.map(function (x) { return (c.pc + x) % 12; }).indexOf(c.bass); }
    /* quando a seção não usa o baixo da cifra, a resposta avisa */
    function avisoBaixo(t, c) {
      if (!c || !(c.bass >= 0)) return null;
      var tudo = cadSym(c), sem = cadSym({ pc: c.pc, q: c.q });
      if (t === 'arp') return 'O arpejo não muda com o baixo: em ' + tudo + ' o baixo foi ignorado.';
      if (t === 'inv' && invDoBaixo(c) < 0) return tudo + ' não é inversão: ' + ptName(cadBassName(c)) + ' não faz parte de ' + sem + '. Abriu na posição fundamental.';
      if (t === 'dic' && S.d.inst === 'uk') return 'No ukulele o baixo não aparece: mostrando ' + sem + '.';
      return null;
    }
    /* soVe: só confere o pedido, sem mexer na tela */
    function openTab(o, soVe) {
      o = o || {}; var t = o.tab, T = Object.prototype.hasOwnProperty.call(OT, t) ? OT[t] : null, X, c = null, r = -1, sc = null, list, ix, out, bt, e;
      function erro(x) { return { ok: false, error: x }; }
      if (!T) return erro('tab: ' + Object.keys(OT).join(', '));
      X = S[T.st];
      e = ['root', 'chord', 'scale'].filter(function (k) { return o[k] != null && !(k === 'root' ? T.st : k === 'chord' ? T.q : t === 'scales' || t === 'cs'); })[0];
      if (e) return erro(e + ' não vale em ' + t);
      /* confere tudo antes de mexer: pedido errado não muda a tela */
      if (o.root != null) { r = pinPc(o.root); if (r < 0) return erro('root: nota (D, Bb, Ré) ou 0 a 11'); }
      if (o.chord != null) {
        c = parseChord(o.chord); if (!c) return erro('acorde não reconhecido: ' + o.chord);
        if (r >= 0 && r !== c.pc) return erro('root e chord com tônicas diferentes: use só chord');
        if (T.q.indexOf(c.q) < 0) return erro('esse tipo de acorde não existe em ' + t + '. Tipos: ' + T.q.join(', '));
        r = c.pc;
      }
      if (o.scale != null) {
        sc = otScale(o.scale); if (!sc) return erro('escala não encontrada: ' + o.scale + '. Ids: ' + SCALES.map(function (x) { return x.id; }).join(', '));
        if (t === 'cs') { list = CHORD_SCALES[c ? c.q : X.q].list.map(function (x) { return x.s; }); ix = list.indexOf(sc); if (ix < 0) return erro('essa escala não está entre as que combinam com o acorde: ' + list.join(', ')); }
      }
      if (soVe === true) return { ok: true };
      estPara();
      /* o que estiver por cima esconderia a seção */
      drBoxClose(); if (window.FrettaNeckFull) FrettaNeckFull.leave(); if (!$('dpanel').hidden) $('dclose').click();
      bt = document.querySelector('.mscrim'); if (t !== 'train' && bt && !bt.hidden) bt.click();
      if (t === 'train') {
        /* no celular o menu de treino fica dentro do Mais */
        bt = $('tab-train'); if (!bt.getClientRects().length) bt = document.querySelector('.mdock [aria-haspopup]');
        if (bt.getAttribute('aria-expanded') !== 'true') bt.click();
        bt = document.querySelector('.msheet:not([hidden]) .msh'); if (bt) bt.scrollIntoView({ block: 'start' });
        return { ok: true, tab: t };
      }
      if (r >= 0) { X.root = r; Object.assign(X, T.r); }
      if (c) { X.q = c.q; Object.assign(X, T.t); }
      if ((t === 'chords' || t === 'dic') && (r >= 0 || c)) { bassPut(X, X.root, X.q, c ? c.bass : null); if (t === 'chords') X.bs = 'auto'; }
      var aviso = avisoBaixo(t, c);
      if (t === 'inv' && c && c.bass >= 0 && !aviso) X.inv = invDoBaixo(c);
      if (sc && t === 'cs') { X.si = ix; X.pos = 0; }
      if (sc && t === 'scales') { X.id = sc; X.derFrom = null; X.deg = 0; X.pos = 0; X.anchor = null; X.auto = true; if (/^(Pentatônicas e blues|Japonesas)$/.test(SCALE_BY_ID[sc].group) || SCALE_BY_ID[sc].blue) X.div = true; }
      $('tab-' + t).click(); window.scrollTo({ top: 0, behavior: 'auto' });
      out = { ok: true, tab: t }; if (!T.st) return out;
      e = { pc: X.root, q: X.q }; out.root = ptName(ROOTS[X.root].sym);
      if (c && c.bass >= 0 && (t === 'dic' && X.inst !== 'uk' || t === 'inv' && !aviso)) e.bass = c.bass;
      if (aviso) out.aviso = aviso;
      if (t === 'chords') Object.assign(out, chordNow); else if (T.q) { out.chord = cadSym(e); out.spoken = spoken(e); }
      if (t === 'cs') sc = CHORD_SCALES[X.q].list[X.si].s; else if (t === 'scales') sc = X.id;
      if (sc) { out.scale = sc; out.name = SCALE_BY_ID[sc].name; }
      return out;
    }
    /* toca o arpejo da posição ou as inversões em sequência; confere tudo antes de mexer na tela */
    function playStudy(o) {
      o = o || {}; var w = norm(o.what), t = w === 'arpejo' ? 'arp' : w === 'inversoes' ? 'inv' : null, dir = { '': 'sobe-desce', sobe: 'sobe', desce: 'desce', sobedesce: 'sobe-desce' }[norm(o.direction)], bpm = o.bpm == null ? 80 : Number(o.bpm), X, c, q, n, v, e, ab;
      function erro(x) { return { ok: false, error: x }; }
      if (w === 'parar') { estPara(); return { ok: true, playing: false }; }
      if (!t) return erro('what: arpejo, inversoes ou parar');
      e = (t === 'arp' ? ['strings'] : ['direction', 'position']).filter(function (k) { return o[k] != null; })[0]; if (e) return erro(e + ' não vale em ' + w);
      if (!dir) return erro('direction: sobe, desce ou sobe-desce');
      if (!(bpm >= 40 && bpm <= 200)) return erro('bpm vai de 40 a 200');
      e = openTab({ tab: t, chord: o.chord }, true); if (!e.ok) return e;
      X = S[OT[t].st]; c = o.chord == null ? null : parseChord(o.chord); q = c ? c.q : X.q;
      var aviso = avisoBaixo(t, c);
      n = t === 'inv' ? STR_SETS[QUALITY_BY_ID[q].iv.length].length : arpWins(c ? c.pc : X.root, q, c ? null : (OVERLAYS[q] || [])[X.ov] || null, X.mod).length;
      v = t === 'inv' ? o.strings : o.position;
      if (v != null && !(v >= 1 && v <= n && +v === (v | 0))) return erro((t === 'inv' ? 'strings' : 'position') + ' vai de 1 a ' + n);
      /* o que não muda fica como a pessoa deixou: posição, grupo de cordas e inversão */
      ab = { tab: t }; if (c && (c.q !== X.q || X.ov >= 0)) ab.chord = o.chord; else if (c && c.pc !== X.root) ab.root = c.pc;
      e = openTab(ab);
      if (v != null) { if (t === 'inv') { X.set = v - 1; X.focus = null; } else { X.div = true; S.reg = 0; X.pos = v - 1; } render(true); }
      estToca({ what: w, direction: dir, bpm: bpm });
      e = { ok: true, playing: true, what: w, chord: e.chord, spoken: e.spoken, bpm: bpm };
      if (aviso) e.aviso = aviso;
      if (t === 'inv') { e.strings = X.set + 1; e.inversions = QUALITY_BY_ID[q].iv.length; } else { e.position = X.pos + 1; e.direction = dir; }
      return e;
    }
    function pinPc(v) {
      if (typeof v === 'number' || /^\d+$/.test(String(v))) return +v >= 0 && +v < 12 ? +v | 0 : -1;
      var m = /^(do|re|mi|fa|sol|la|si|[a-g])\s*(#|b|sustenido|bemol)?$/.exec(String(v).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace('\u266f', '#').replace('\u266d', 'b'));
      if (!m) return -1;
      var p = { 'do': 0, re: 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11, c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }[m[1]];
      return (p + (!m[2] ? 0 : m[2] === '#' || m[2] === 'sustenido' ? 1 : 11)) % 12;
    }
    function pinScale(o) {
      o = o || {}; var r, id = o.scale, w, n;
      function lista() { return { ok: true, pinned: PINS.filter(function (p) { return !p.st.k; }).map(function (p) { return { root: p.st.r, scale: p.st.id, name: pinName(p.st), position: p.st.p + 1 }; }) }; }
      function erro(t) { return Object.assign(lista(), { ok: false, error: t }); }
      if (!PIN_MQ.matches) return { ok: false, error: 'fixar escala só funciona no computador, com a janela larga' };
      if (o.root == null && id == null) return lista();
      r = pinPc(o.root); if (r < 0) return erro('root: nota (D, Bb, Ré) ou 0 a 11');
      if (!Object.prototype.hasOwnProperty.call(SCALE_BY_ID, id)) return erro('escala não encontrada: ' + id + '. Use o id que vem em suggestScale');
      function acha() { return PINS.filter(function (p) { return !p.st.k && p.st.r === r && p.st.id === id; })[0]; }
      w = acha();
      if (o.on === false) { if (!w) return erro('essa escala não está fixada'); pinClose(w); return lista(); }
      if (o.position != null) { n = pinPos(w ? w.st : { r: r, id: id, f: '' }).length; if (!(o.position >= 0 && o.position <= n && o.position === (o.position | 0))) return erro('position vai de 0 a ' + n); }
      /* pinAdd fecharia a mais antiga: aqui a pessoa decide */
      if (!w && lista().pinned.length >= 6) return erro('já há 6 escalas fixadas: tire uma antes, com on: false');
      pinAdd(r, id); w = acha();
      if (o.position != null) { w.st.p = o.position - 1; pinDraw(w); pinSave(); }
      return lista();
    }
    function soundState() { var D = S.dr; return { reverb: D.room === 'n' ? 'seca' : D.room, reverbLevel: Math.round(D.rv * 100), bassTimbre: bsInst(D.bi).short, humanize: ['desligado', 'leve', 'media', 'solta'][D.hl | 0], ring: { s: 'curto', n: 'normal', l: 'longo' }[D.ring], swing: DM[D.m].sp === 4 ? D.sw : null }; }
    function drPtTell() { var D = S.dr, f = {}; Object.keys(D.fl).forEach(function (b) { var x = D.fl[b]; f[+b + 1] = { type: DFL_T.filter(function (T) { return T.id === x.t; })[0].n, beats: x.z || DM[D.m].bt, when: x.q === 'u' ? 'última vez' : 'sempre', crash: x.c }; }); return { parts: D.pt.map(function (p) { return { name: p.n, bars: p.b }; }), order: D.od.map(function (x) { return { part: D.pt[x[0]].n, times: x[1] }; }), fills: f }; }
    function state() { var pr = DPRE_BY[drCurPre()]; return { style: drCurPre(), name: pr ? pr.n : '', bpm: S.m.bpm, playing: !!Dru.isOn(), meter: S.dr.m, bars: S.dr.bars, sound: soundState() }; }
    function setSound(o) {
      o = o || {}; var D = S.dr, bad = [], v, m, k;
      if (o.reverb != null) { m = { seca: 'n', off: 'n', none: 'n', nenhum: 'n', room: 'room', sala: 'room', plate: 'plate', placa: 'plate', hall: 'hall', salao: 'hall', spring: 'spring', mola: 'spring' }[norm(o.reverb)]; if (m) D.room = m; else bad.push('reverb'); }
      if (o.reverbLevel != null) { v = Number(o.reverbLevel); if (v >= 0 && v <= 100) D.rv = v / 100; else bad.push('reverbLevel'); }
      if (o.bassTimbre != null) { k = norm(o.bassTimbre); m = BS_BY[BS_AKA[k]] || BS_INSTS.filter(function (I) { return norm(I.id) === k || norm(I.short) === k || norm(I.text).indexOf(k) >= 0; })[0]; if (m && k) D.bi = m.id; else bad.push('bassTimbre'); }
      if (o.humanize != null) { v = typeof o.humanize === 'number' ? o.humanize : { desligado: 0, off: 0, leve: 1, media: 2, solta: 3 }[norm(o.humanize)]; if ([0, 1, 2, 3].indexOf(v) >= 0) { D.hl = v; D.hum = v > 0; } else bad.push('humanize'); }
      if (o.ring != null) { m = { curto: 's', short: 's', normal: 'n', longo: 'l', long: 'l' }[norm(o.ring)]; if (m) D.ring = m; else bad.push('ring'); }
      if (o.swing != null) { v = Number(o.swing); if (v >= 50 && v <= 75 && DM[D.m].sp === 4) D.sw = Math.round(v); else bad.push('swing (50 a 75, só em compassos com quatro casas por tempo)'); }
      if (bad.length) return { ok: false, error: 'valor inválido em: ' + bad.join(', ') };
      try { sampWarm(D.bi); } catch (e) { /* ok */ }
      drSync(); drSave(); return Object.assign({ ok: true }, soundState());
    }
    function drumPieces() { return { ok: true, pieces: DRL.filter(function (L) { return !L.fx; }).map(function (L) { return { id: L.id, name: L.n, hits: (drRow(L.id).match(/[xXo]/g) || []).length }; }) }; }
    function semPeca(p) { return { ok: false, error: 'peça não encontrada: ' + p + '. Existem: ' + DRL.filter(function (L) { return !L.fx; }).map(function (L) { return L.id + ' (' + L.n + ')'; }).join(', ') }; }
    function dLine(piece) { var k = norm(piece); return DRL.filter(function (L) { return !L.fx && (norm(L.id) === k || norm(L.n) === k); })[0] || null; }
    function dStep(bar, step, perBeat) {
      var D = S.dr, M = DM[D.m], b = bar == null ? 1 : +bar, st = step == null ? 1 : +step, per = perBeat ? M.n / M.sp : M.n;
      if (!(b >= 1 && b <= D.bars && b === (b | 0))) return { error: 'bar deve ir de 1 a ' + D.bars };
      if (!(st >= 1 && st <= per && st === (st | 0))) return { error: (perBeat ? 'beat' : 'step') + ' deve ir de 1 a ' + per };
      return { k: (b - 1) * M.n + (perBeat ? (st - 1) * M.sp : st - 1) };
    }
    function setDivision(o) {
      o = o || {}; var D = S.dr, M = DM[D.m], L = dLine(o.piece), c = dStep(o.bar, o.beat, true), f, n, pat = o.pattern, k, r, i, st, p, seg;
      if (!L) return semPeca(o.piece);
      if (c.error) return { ok: false, error: c.error };
      f = typeof o.figure === 'number' ? DFIG.filter(function (x) { return x.n === o.figure; })[0] : DFIG.filter(function (x) { return norm(x.l) === norm(o.figure) || norm(drFigL(x)) === norm(o.figure) || String(x.n) === String(o.figure); })[0];
      if (!f) return { ok: false, error: 'figura inválida; use ' + DFIG.map(function (x) { return x.n + ' (' + drFigL(x).toLowerCase() + ')'; }).join(', ') };
      n = f.n; k = c.k;
      if (pat != null && (typeof pat !== 'string' || pat.length !== n || !/^[.xXo]+$/.test(pat) || !/[xXo]/.test(pat))) return { ok: false, error: 'pattern deve ter ' + n + ' caracteres entre . x X o e ao menos uma batida' };
      drSubFig(L.id, k, n, true);
      if (pat) {
        r = drRow(L.id).split('');
        if (drSubGet(L.id, k)) { drSubSet(L.id, k, pat); r[k] = /[xXo]/.test(pat.charAt(0)) ? pat.charAt(0) : 'x'; }
        else { st = M.sp / n; for (i = 0; i < n; i++) r[k + i * st] = pat.charAt(i); }
        D.rows[L.id] = r.join(''); drSubRefresh(L.id, k);
      }
      D.pre = ''; drFull();
      p = drSubGet(L.id, k); seg = p || drRow(L.id).substr(k, M.sp);
      return { ok: true, piece: L.id, name: L.n, bar: +(o.bar || 1), beat: +o.beat, figure: drFigL(f), pattern: seg };
    }
    function setRow(o) {
      o = o || {}; var D = S.dr, M = DM[D.m], tot = M.n * D.bars, L = dLine(o.piece), pat = o.pattern, v;
      if (!L) return semPeca(o.piece);
      if (pat != null) {
        if (typeof pat !== 'string' || !/^[.xXo]+$/.test(pat)) return { ok: false, error: 'pattern usa só . x X o' };
        if (pat.length === M.n && D.bars > 1) pat = new Array(D.bars + 1).join(pat);
        if (pat.length !== tot) return { ok: false, error: 'pattern deve ter ' + M.n + ' ou ' + tot + ' caracteres (' + M.n + ' casas por compasso, ' + D.bars + ' compasso(s))' };
        D.rows[L.id] = pat; delete D.sub[L.id];
      }
      if (o.volume != null) { v = Number(o.volume); if (!(v >= 0 && v <= 100)) return { ok: false, error: 'volume vai de 0 a 100' }; D.vol[L.id] = v / 100; }
      if (typeof o.mute === 'boolean') D.mute[L.id] = o.mute;
      if (typeof o.solo === 'boolean') D.solo[L.id] = o.solo;
      var X = Object.assign({}, pxGet(L.id)), PM = { tune: 'af', decay: 'du', tone: 'br', pan: 'la', delay: 'dl' }, ruim = '';
      Object.keys(PM).forEach(function (k) { if (o[k] == null) return; var n = Number(o[k]), q = PXL[PM[k]]; if (!(n >= q[0] && n <= q[1])) ruim = k + ' vai de ' + q[0] + ' a ' + q[1]; else X[PM[k]] = Math.round(n); }); if (ruim) return { ok: false, error: ruim };
      D.px = D.px || {}; X = pxOk(X); if (X) D.px[L.id] = X; else delete D.px[L.id];
      if (pat == null) drSave(); else D.pre = ''; drFull(); X = pxGet(L.id); return { sound: { tune: X.af, decay: X.du, tone: X.br, pan: X.la, delay: X.dl }, ok: true, piece: L.id, name: L.n, pattern: drRow(L.id), volume: Math.round(drVol(L.id) * 100), mute: !!D.mute[L.id], solo: !!D.solo[L.id] };
    }
    function forceCode(f) { var x = norm(f); return x === 'leve' || x === 'l' ? 'l' : (x === 'forte' || x === 'f' ? 'f' : ''); }
    function setLevada(o) {
      o = o || {}; var D = S.dr, q = norm(o.levada), L, v;
      if (o.levada != null) {
        L = !q || q === 'segurar' || q === 'nenhuma' ? { id: '' } : DLV[D.m].filter(function (x) { return norm(x.id) === q || norm(x.n) === q; })[0];
        if (!L) return { ok: false, error: 'levada neste compasso: segurar, ' + DLV[D.m].map(function (x) { return x.n; }).join(', ') };
      }
      if (o.voicing != null) { v = { proxima: 'near', near: 'near', fundamental: 'root', root: 'root' }[norm(o.voicing)]; if (!v) return { ok: false, error: 'voicing usa proxima ou fundamental' }; }
      if (L) D.lv = L.id; if (v) D.vp = v;
      drSave(); drChordPaint(); drChInstLbl(); return Object.assign({ ok: true }, lvState());
    }
    function lvState() { var L = dLv(); return { levada: L ? L.n : 'Segurar', voicing: S.dr.vp === 'near' ? 'proxima' : 'fundamental', options: ['Segurar'].concat(DLV[S.dr.m].map(function (x) { return x.n; })) }; }
    function dBusy(k, w) { var sp = DM[S.dr.m].sp, k0 = k - k % sp, x = S.dr[w === 'c' ? 'cx' : 'bx'][k0]; return k !== k0 && dFig(x) ? 'esta casa faz parte de uma figura; edite a casa que abre o tempo' : ''; }
    /* toque pedido: pausa, corte ou figura (tercina, sextina...) */
    function dAsk(o, k, w) {
      var sp = DM[S.dr.m].sp, ns = dFigNs(sp), f, a, tc = norm(o.touch), base;
      if (o.touch != null && ['toca', 'corte', 'pausa'].indexOf(tc) < 0) return { error: 'touch usa toca, corte ou pausa' };
      if (tc === 'pausa') return { x: '-' };
      if (o.figure == null) return { x: tc === 'corte' ? 'c' : '' };
      f = ns.filter(function (n) { return String(n) === String(o.figure) || norm(DFIG[n - 1].l) === norm(o.figure) || norm(drFigL(DFIG[n - 1])) === norm(o.figure); })[0];
      if (!f) return { error: 'figure neste compasso: ' + ns.map(function (n) { return n + ' (' + drFigL(DFIG[n - 1]).toLowerCase() + ')'; }).join(', ') };
      if (k % sp) return { error: 'a figura ocupa um tempo inteiro: use a casa que abre o tempo' };
      base = w === 'c' ? 'x' : String(o.notes || 'R').toUpperCase().replace(/[^R3578]/g, '').charAt(0) || 'R';
      if (o.pattern == null) { a = []; while (a.length < f) a.push(base); }
      else a = w === 'c' ? String(o.pattern).split('') : String(o.pattern).trim().split(/[\s,]+/).map(function (y) { return y.replace(/r/g, 'R').replace(/C$/, 'c').replace(/L/, 'l'); });
      a = dLig(a).join(w === 'c' ? '' : ',');
      return dFig(a) && dFig(a).length === f && dXOk(w === 'c' ? 'cx' : 'bx', a, k, sp, 1) ? { x: a, fig: 1 } : { error: 'pattern deve ter ' + f + ' partes: ' + (w === 'c' ? 'x toca, c corte, l liga, . pausa' : "nota (R 3 5 7 8), nota com c para corte, l liga, . pausa, ex.: 'R 5 8'") + '; a primeira não pode ser l' };
    }
    function dFigClear(k, w) { var D = S.dr, i; for (i = 1; i < DM[D.m].sp; i++) (w === 'c' ? ['chords', 'cv', 'cx'] : ['bass', 'bv', 'bx']).forEach(function (m) { delete D[m][k + i]; }); }
    function dTell(x) { var a = dFig(x); return a ? { touch: 'figura', figure: drFigL(DFIG[a.length - 1]).toLowerCase(), pattern: x.replace(/,/g, ' ') } : { touch: x === 'c' ? 'corte' : x === '-' ? 'pausa' : 'toca' }; }
    /* arpejo por casa: '' tira, 'a' sobe, 'd' desce, 'u' sobe e desce; null = valor inválido */
    function arpCode(v) { var x = nrm(v).replace(/[^a-z]/g, ''); return { sobe: 'a', desce: 'd', sobedesce: 'u', sobeedesce: 'u', nao: '', nenhum: '' }.hasOwnProperty(x) ? { sobe: 'a', desce: 'd', sobedesce: 'u', sobeedesce: 'u', nao: '', nenhum: '' }[x] : null; }
    function arpPut(map, k, a) { if (a) map[k] = a; else delete map[k]; }
    function arpName(a) { return { a: 'sobe', d: 'desce', u: 'sobe-desce' }[a]; }
    function setBatChord(o) {
      o = o || {}; var D = S.dr, c = dStep(o.bar, o.step, false), q, v, ap = null;
      if (c.error) return { ok: false, error: c.error };
      if (o.arpeggio != null) {
        ap = arpCode(o.arpeggio); if (ap === null) return { ok: false, error: 'arpeggio usa sobe, desce, sobe-desce ou nenhum' };
        /* só o arpejo num acorde que já está na casa */
        if (o.chord == null && o.touch == null && o.figure == null) {
          if (D.chords[c.k] === undefined) return { ok: false, error: 'não há acorde nesta casa; informe chord' };
          arpPut(D.ar, c.k, ap); D.pre = ''; drFull(); return Object.assign({ ok: true }, gridState());
        }
      }
      var bz = dBusy(c.k, 'c'), as = dAsk(o, c.k, 'c'); if (bz || as.error) return { ok: false, error: bz || as.error };
      if (as.x === '-' || o.chord == null || o.chord === '') { delete D.chords[c.k]; delete D.cv[c.k]; delete D.cx[c.k]; delete D.ar[c.k]; if (as.x === '-') D.cx[c.k] = '-'; }
      else {
        q = parseChord(String(o.chord)); v = q && drVal(q.pc, q.q, q.bass);
        if (!q || !drChordOk(v)) return { ok: false, error: 'acorde não reconhecido: ' + o.chord };
        if (as.fig) dFigClear(c.k, 'c'); if (as.x && o.ghost !== true) D.cx[c.k] = as.x; else delete D.cx[c.k];
        D.chords[c.k] = v; var fc = o.ghost === true ? 'g' : forceCode(o.force);
        if (fc) D.cv[c.k] = fc; else delete D.cv[c.k];
        if (ap !== null) arpPut(D.ar, c.k, ap);
      }
      D.pre = ''; drFull(); return Object.assign({ ok: true }, gridState());
    }
    /* som atual de uma faixa, com os mesmos nomes de campo do shapeSound */
    function tkSom(tk) {
      var D = S.dr, id = D[SN[tk][1]], out = { track: SN[tk][0], on: tk === 'ml' ? !!D.mo : tk === 'pd' ? !!D.pd : true, timbre: tk === 'bs' ? bsInst(id).short : chInst(id).text }, P;
      if (id === 'guitar') { out.sound = null; out.accepts = ['preset']; return out; }
      P = Object.assign({}, SY_DL, syGet(tk, id)); if (P.w) P = Object.assign({}, SY_X, P);
      out.sound = { brightness: P.c, attack: P.a, release: P.r, delay: P.dl ? { level: P.dl, repeats: P.df, time: P.db ? DL_FIG[P.db][0] : Math.round(dlMs(P.dt)) + ' ms', pingPong: !!P.dp } : null, chorus: P.ch, phaser: P.ph, tremolo: P.tr, slice: P.sl };
      if (P.w) Object.assign(out.sound, { preset: P.p || null, wave: nrm(SY_W[P.w]), resonance: P.q, width: P.u, octave: P.oc, wave2: P.m2 ? { wave: nrm(SY_W[P.w2]), level: P.m2, interval: P.t2 } : null, glide: P.gl, drive: P.dr, lfo: P.lt ? { target: { p: 'altura', f: 'brilho', v: 'volume' }[P.lt], wave: nrm(SY_W[P.lw]), rate: P.lb ? SY_FIG[P.lb][0] : +syLr(P.lr).toFixed(2), depth: P.ld } : null });
      out.accepts = P.w ? 'todos os campos' + (tk === 'ml' || tk === 'bs' ? '' : ', menos glide') : ['brightness'].concat(SY_EXT[id] ? [] : ['attack'], ['release', 'delay', 'chorus', 'phaser', 'tremolo', 'slice', 'preset']);
      return out;
    }
    function tkSons(o) {
      var t = o && o.track != null ? { melodia: 'ml', baixo: 'bs', pad: 'pd', acordes: 'ch' }[nrm(o.track)] : null;
      if (o && o.track != null && !t) return { ok: false, error: 'track: melodia, baixo, pad ou acordes' };
      return { ok: true, tracks: (t ? [t] : ['ml', 'bs', 'pd', 'ch']).map(tkSom), presets: Object.keys(SY_P).map(function (k) { return { id: k, name: SY_P[k].b, family: SY_P[k].g }; }) };
    }
    /* desfazer da ponte: guarda tudo o que as ferramentas mexem, inclusive timbre, mixer e andamento */
    var AH = [], LE = { pinScale: 1, openPanel: 1, openTab: 1, playStudy: 1, drumPieces: 1, suggestSwap: 1, styles: 1, state: 1, play: 1, stop: 1, playFrom: 1, playChords: 1, stopChords: 1, chordsState: 1, chordDrums: 1, batChords: 1, suggestNext: 1, suggestScale: 1, soundState: 1, gridState: 1, describe: 1, undo: 1, setOutput: 1 };
    function foto() { return JSON.stringify({ dr: S.dr, bpm: S.m.bpm, cad: cadSnap() }); }
    function guarda(nome) { if (LE[nome]) return; AH.push({ n: nome, f: foto() }); if (AH.length > 30) AH.shift(); }
    function fecha(nome) { if (!LE[nome] && AH.length) AH[AH.length - 1].d = drSnap(); }
    function undo(q) {
      var h = AH[AH.length - 1], agora = foto();
      if (h && h.d && h.d !== drSnap() && !(q && q.force)) return { ok: false, error: 'a pessoa mudou algo na tela depois do último pedido, e desfazer apagaria isso. Pergunte a ela; se confirmar, chame de novo com force: true' };
      while ((h = AH.pop()) && h.f === agora) { /* pedido que não mudou nada */ }
      if (!h) return { ok: false, error: 'nada para desfazer' };
      var o = JSON.parse(h.f), was = Dru.isOn(), pg = S.dr.page; if (was) Dru.stop();
      Object.keys(S.dr).forEach(function (k) { if (!(k in o.dr)) delete S.dr[k]; }); Object.assign(S.dr, o.dr); S.dr.page = Math.min(pg || 0, S.dr.bars - 1);
      if (S.m.bpm !== o.bpm) setBpm(o.bpm); if (cadSnap() !== o.cad) cadRestore(o.cad);
      refresh(); if (was) Dru.start();
      return Object.assign({ ok: true, undone: h.n, left: AH.length }, state());
    }
    function shapeSound(o) {
      o = o || {}; var tk = { melodia: 'ml', baixo: 'bs', pad: 'pd', acordes: 'ch' }[nrm(o.track)], D = S.dr, f, id, P, M = { brightness: 'c', chorus: 'ch', phaser: 'ph', tremolo: 'tr', slice: 'sl', resonance: 'q', attack: 'a', release: 'r', width: 'u', octave: 'oc', wave2Level: 'm2', wave2Interval: 't2', glide: 'gl', drive: 'dr', lfoDepth: 'ld', delay: 'dl', delayRepeats: 'df' }, bad = []; if (!tk) return { ok: false, error: 'track: melodia, baixo, pad ou acordes' };
      f = SN[tk][1]; if (o.preset != null) { if (!SY_P[nrm(o.preset)]) return { ok: false, error: 'preset: ' + Object.keys(SY_P).join(', ') }; D[f] = tk === 'bs' ? 'synb' : 'syn'; if (D.c2 === D.ci) D.c2 = ''; }
      id = D[f]; if (id === 'guitar') return { ok: false, error: 'a guitarra tem controles próprios' }; D.sy = D.sy || {};
      P = Object.assign({}, o.reset ? syIni(tk, id) : syGet(tk, id)); if (o.preset != null) P = syPre(nrm(o.preset));
      P = Object.assign({}, SY_DL, P.w ? SY_X : null, P);
      Object.keys(M).forEach(function (k) { if (o[k] == null) return; if (P[M[k]] === undefined || (k === 'attack' && SY_EXT[id])) { bad.push(k); return; } P[M[k]] = Math.round(+o[k]); if (!(M[k] in SY_DL)) P.p = ''; });
      if (typeof o.delayPingPong === 'boolean') P.dp = o.delayPingPong ? 1 : 0; if (o.delaySync != null) { var df = { '1/2': 1, '1/4.': 2, '1/4': 3, '1/8.': 4, '1/8': 5, '1/8t': 6, '1/16': 7 }[nrm(o.delaySync)]; if (df) P.db = df; else bad.push('delaySync'); } if (o.delayTime != null) { if (+o.delayTime >= 40 && +o.delayTime <= 1200) { P.db = 0; P.dt = Math.round(100 * Math.log(o.delayTime / 40) / Math.log(30)); } else bad.push('delayTime'); }
      if (o.wave != null) { var w = { senoidal: 'sine', triangular: 'triangle', serra: 'sawtooth', quadrada: 'square' }[nrm(o.wave)]; if (!w || !P.w) bad.push('wave'); else { P.w = w; P.p = ''; } }
      var OW = { senoidal: 'sine', triangular: 'triangle', serra: 'sawtooth', quadrada: 'square' };
      function esc(k, c, T) { if (o[k] == null) return; var v = T[nrm(o[k])]; if (v === undefined || !P.w) bad.push(k); else { P[c] = v; P.p = ''; } }
      esc('wave2', 'w2', OW); if (o.wave2 != null && o.wave2Level == null && P.w && !P.m2) P.m2 = 60; esc('lfoWave', 'lw', OW); esc('lfoTarget', 'lt', { nada: '', altura: 'p', brilho: 'f', volume: 'v' }); if (P.lt && !P.ld && o.lfoDepth == null) P.ld = 35;
      esc('lfoSync', 'lb', { livre: 0, '1/1': 1, '1/2': 2, '1/4': 3, '1/8': 4, '1/8t': 5, '1/16': 6 }); if (o.lfoRate != null) { if (!P.w || !(+o.lfoRate > 0)) bad.push('lfoRate'); else { P.lr = Math.round(Math.max(0, Math.min(100, 100 * Math.log(o.lfoRate / 0.1) / Math.log(120)))); if (o.lfoSync == null) P.lb = 0; P.p = ''; } }
      P = syOk(id, P); if (o.reset && Object.keys(o).length === 2) delete D.sy[tk + ':' + id]; else D.sy[tk + ':' + id] = P; sampWarm(id); drSave(); drMlLbl(); drPadLbl(); drChInstLbl(); var lb = document.querySelector('.dr-bl .v'); if (lb) lb.textContent = bsInst(D.bi).short;
      var r = tkSom(tk); r.ok = true; if (bad.length) r.aviso = 'não vale neste timbre: ' + bad.join(', '); return r;
    }
    function createDrums(o) {
      o = o || {}; var st = o.feel == null ? dGen.st : nrm(o.feel), so = { bumbo: 'k', caixa: 's', pratos: 'h' }[nrm(o.only || '')] || '', aj = { variar: 'variar', simplificar: 'simples', fantasma: 'fantasma' }[nrm(o.adjust || '')] || '', bs = dgBars();
      if (!DG[st]) return { ok: false, error: 'feel: ' + Object.keys(DG).join(', ') }; if (o.only != null && !so) return { ok: false, error: 'only: bumbo, caixa ou pratos' }; if (o.adjust != null && !aj) return { ok: false, error: 'adjust: variar, simplificar ou fantasma' };
      dgFaz(st, so, aj); return { ok: true, feel: st, bars: [bs[0] + 1, bs[bs.length - 1] + 1], rows: Object.assign({}, S.dr.rows) };
    }
    function createChords(o) {
      o = o || {}; var st = o.mood == null ? dHc.st : nrm(o.mood), P = o.part == null ? drPartNow() : partBy(o.part), m = /^([a-gA-G])([#b]?)$/.exec(String(o.key == null ? '' : o.key).trim());
      if (!HC[st]) return { ok: false, error: 'mood: ' + Object.keys(HC).join(', ') }; if (!P) return { ok: false, error: 'parte não encontrada: ' + o.part };
      if (o.key != null && !m) return { ok: false, error: 'key: C, F#, Bb...' };
      if (o.mode != null && ['maior', 'menor'].indexOf(nrm(o.mode)) < 0) return { ok: false, error: 'mode: maior ou menor' };
      if (o.changes != null && [0.5, 1, 2].indexOf(+o.changes) < 0) return { ok: false, error: 'changes: 0.5, 1 ou 2 por compasso' };
      dHc.st = st; if (m) dHc.T = (NOTE_PC[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12; if (o.mode != null) dHc.mode = nrm(o.mode) === 'menor' ? 'min' : 'maj'; if (o.changes != null) dHc.rit = +o.changes; if (typeof o.rich === 'boolean') dHc.rico = o.rich; hcSave();
      var c = hcCasas(P.a, P.z, dHc.rit); hcPoe(P.a, P.z, c, hcGera(st, dHc.mode, c.length, dHc.rico, {}, null)); S.dr.pre = ''; drFull();
      return { ok: true, key: cadKeySym(dHc.T, dHc.mode), mode: dHc.mode === 'maj' ? 'maior' : 'menor', mood: st, chords: gridState().chords };
    }
    function setBassLine(o) {
      o = o || {}; var D = S.dr, n = DM[D.m].n, ID = { caminhando: 'caminha', walking: 'caminha', reto: 'reto', bossa: 'bossa', funk: 'funk', bumbo: 'bumbo' }, VR = { chegada: 'chega', variar: 'vary', tonicas: 'root', curtas: 'curta', limpar: 'clr', acentuar: 'acento', igualar: 'igual' }, id = null, vr = null, bs = [], i;
      if (o.style != null) { id = ID[nrm(o.style)]; if (!id) return { ok: false, error: 'style: caminhando, reto, bossa, funk ou bumbo' }; }
      if (o.variation != null) { vr = VR[nrm(o.variation)]; if (!vr) return { ok: false, error: 'variation: chegada, variar, tonicas, curtas, acentuar, igualar ou limpar' }; }
      if (!id && !vr) return { ok: false, error: 'informe style ou variation' };
      if (o.bar != null) { i = barOk(o.bar); if (i < 0) return { ok: false, error: 'bar: de 1 a ' + D.bars }; bs = [i]; } else for (i = 0; i < D.bars; i++) bs.push(i);
      bs.forEach(function (b) { if (id) bsSet(b, bsGen(id, b, n)); if (vr) bsSet(b, BS_OPS[vr](bsGet(b), b, n)); });
      D.pre = ''; drFull(); return { ok: true, bass: gridState().bass };
    }
    function setBatBass(o) {
      o = o || {}; var D = S.dr, c = dStep(o.bar, o.step, false), nt, ap = null;
      if (c.error) return { ok: false, error: c.error };
      if (o.arpeggio != null) {
        ap = arpCode(o.arpeggio); if (ap === null) return { ok: false, error: 'arpeggio usa sobe, desce, sobe-desce ou nenhum' };
        if (o.notes == null && o.touch == null && o.figure == null) {
          if (D.bass[c.k] === undefined) return { ok: false, error: 'não há nota de baixo nesta casa; informe notes' };
          arpPut(D.ab, c.k, ap); D.pre = ''; drFull(); return Object.assign({ ok: true }, gridState());
        }
      }
      var bz = dBusy(c.k, 'b'), as = dAsk(o, c.k, 'b'); if (bz || as.error) return { ok: false, error: bz || as.error };
      if (as.x === '-' || ((o.notes == null || o.notes === '') && !as.fig)) { delete D.bass[c.k]; delete D.bv[c.k]; delete D.bx[c.k]; delete D.ab[c.k]; if (as.x === '-') D.bx[c.k] = '-'; }
      else {
        nt = as.fig ? dFig(as.x).filter(dSnd)[0].charAt(0) : drBsX(String(o.notes).toUpperCase()) ? String(o.notes).toUpperCase() : DBS.filter(function (x) { return String(o.notes).toUpperCase().indexOf(x) >= 0; }).join('');
        if (!nt || !drBassOk(nt)) return { ok: false, error: "notes usa R (tônica), 3, 5, 7 e 8 (oitava), ex.: 'R', 'R5'; ou, sozinhas, A (meio tom abaixo do próximo acorde) e V (meio tom acima)" };
        if (as.fig) dFigClear(c.k, 'b'); if (as.x) D.bx[c.k] = as.x; else delete D.bx[c.k];
        D.bass[c.k] = nt; var fb = o.velocity == null ? forceCode(o.force) : Math.max(10, Math.min(100, Math.round(+o.velocity) || 75)); if (fb === 75) fb = ''; if (fb) D.bv[c.k] = fb; else delete D.bv[c.k];
        if (ap !== null) arpPut(D.ab, c.k, ap);
        if (o.technique != null) { var tq = { normal: '', nenhuma: '', 'hammer-on': 'h', hammer: 'h', 'pull-off': 'p', pull: 'p', slide: 's', vibrato: 'v', abafada: 'm' }[nrm(o.technique)]; if (tq === undefined) return { ok: false, error: 'technique: normal, hammer-on, pull-off, slide, vibrato ou abafada' }; if (tq) dBa()[c.k] = tq; else delete dBa()[c.k]; }
      }
      D.pre = ''; drFull(); return Object.assign({ ok: true }, gridState());
    }
    function gridState() {
      var D = S.dr, M = DM[D.m], rows = {}, ch = {}, bs = {};
      var arps = function (map, out) { Object.keys(map || {}).forEach(function (k) { if (out[k]) out[k].arpeggio = arpName(map[k]); }); };
      DRL.forEach(function (L) { if (!L.fx && /[xXo]/.test(drRow(L.id))) rows[L.id] = { name: L.n, pattern: drRow(L.id) }; });
      Object.keys(D.chords).forEach(function (k) { var y = drChordSym(D.chords[k]); ch[k] = Object.assign({ chord: y.r + y.s, ghost: D.cv[k] === 'g', force: D.cv[k] === 'l' ? 'leve' : (D.cv[k] === 'f' ? 'forte' : 'normal') }, dTell(D.cx[k])); });
      [[D.cx, ch], [D.bx, bs]].forEach(function (w) { Object.keys(w[0]).forEach(function (k) { if (w[0][k] === '-') w[1][k] = { touch: 'pausa' }; }); });
      Object.keys(D.bass).forEach(function (k) { bs[k] = Object.assign({ notes: D.bass[k], force: { l: 'leve', f: 'forte' }[dVc(D.bv[k])] || 'normal', velocity: dVp(D.bv[k]) }, dTell(D.bx[k])); });
      arps(D.ar, ch); arps(D.ab, bs);
      return { bars: D.bars, meter: D.m, stepsPerBar: M.n, stepsPerBeat: M.sp, rows: rows, subdivisions: JSON.parse(JSON.stringify(D.sub)), chords: ch, bass: bs, levada: lvState(), sound: soundState(), parts: drPtTell().parts, order: drPtTell().order, fills: drPtTell().fills, advanced: advTell().advanced, pad: advTell().pad, melody: advTell().melody, volumes: advTell().volumes, output: advTell().output, instruments: advTell().instruments };
    }
    /* ---------- controles novos para o MCP (0.35.2) ---------- */
    function nrm(x) { return String(x == null ? '' : x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
    function instBy(list, q) { var n = nrm(q); if (n === 'sintetizador') n = 'synth suave'; if (!n) return null; return list.filter(function (I) { return nrm(I.text) === n || (I.short && nrm(I.short) === n); })[0] || list.filter(function (I) { return nrm(I.id) === n; })[0] || list.filter(function (I) { return nrm(I.text).indexOf(n) === 0; })[0] || null; }
    function partBy(q) { var n = nrm(q); return drParts().filter(function (p) { return nrm(p.n) === n; })[0] || null; }
    function barOk(b) { b = Math.round(+b); return b >= 1 && b <= S.dr.bars ? b - 1 : -1; }
    var NOTE_PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
    function noteMidi(v) {
      if (typeof v === 'number') return v >= 24 && v <= 108 ? Math.round(v) : -1;
      var m = /^([a-gA-G])([#b]?)(-?\d)$/.exec(String(v || '').trim()); if (!m) return -1;
      var x = NOTE_PC[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; return x >= 24 && x <= 108 ? x : -1;
    }
    function advTell() {
      var D = S.dr, n = DM[D.m].n, ml = D.ml || {}, PQN = { h: 'segurar', p: 'pulso', a: 'arpejo', d: 'arpejo-desce', u: 'sobe-desce' };
      var notes = Object.keys(ml).map(Number).sort(function (a, b) { return a - b; }).map(function (k) { return { bar: Math.floor(k / n) + 1, step: k % n + 1, note: mlName(ml[k].m), length: ml[k].l, velocity: dVp(ml[k].v) }; });
      var var_ = {}; Object.keys(D.pc || {}).forEach(function (k) { var_[(Math.floor(k / n) + 1) + '.' + (k % n + 1)] = D.pc[k]; });
      var mt = Object.keys(D.pm || {}).map(function (k) { return (Math.floor(k / n) + 1) + '.' + (k % n + 1); });
      var vol = {}; ['mx', 'ch', 'bs', 'pd', 'ml', 'dm'].forEach(function (id) { vol[{ mx: 'geral', ch: 'acordes', bs: 'baixo', pd: 'pad', ml: 'melodia', dm: 'bateria' }[id]] = Math.round(drVol(id) * 100); });
      return { advanced: !!(D.pd || D.mo), pad: { on: !!D.pd, timbre: chInst(D.pi).text, touch: PQN[D.pq], muted: mt, variants: var_ }, melody: { on: !!D.mo, timbre: chInst(D.mi).text, notes: notes }, volumes: vol,
        output: { out: MIDI.out, channels: { notes: MIDI.ch + 1, bass: MIDI.bch + 1, pad: MIDI.pch + 1, melody: MIDI.mch + 1, drums: MIDI.dch + 1 } },
        instruments: { chords: chInst(D.ci).text, chords2: D.c2 ? chInst(D.c2).text : '', bass: bsInst(D.bi).short } };
    }
    function refresh() { drFull(); drMixBuild(); drSave(); if (typeof drAdvPaint === 'function') drAdvPaint(); }
    function setParts(o) {
      o = o || {}; var D = S.dr, a = nrm(o.action || 'goto');
      if (a === 'goto' || a === 'ir') { var p = partBy(o.part); if (!p) return { ok: false, error: 'parte não encontrada: ' + o.part }; drGoto(p.a); }
      else if (a === 'new' || a === 'nova') {
        var P = drPartNow(), copia = o.copy !== false, len = P.z - P.a;
        if (D.pt.length >= DPT_N.length) return { ok: false, error: 'limite de ' + DPT_N.length + ' partes' };
        if (copia && D.bars + len > DR_MAXB) return { ok: false, error: 'passaria do limite de ' + DR_MAXB + ' compassos' };
        drEdit(function (D) {
          if (D.pt.length < 2) { D.pt = [{ n: 'A', b: D.bars, s: D.pre, hs: D.hs }]; D.od = [[0, 1]]; }
          var n = DPT_N.filter(function (x) { return !D.pt.some(function (q) { return q.n === x; }); })[0], ls = copia ? drSeqBars(P.a, P.z) : [-1];
          D.pt.push({ n: n, b: ls.length, s: copia ? D.pt[P.i].s || '' : '', hs: copia ? D.pt[P.i].hs || '' : '' }); D.od.push([D.pt.length - 1, 1]);
          D.page = D.bars; drCompose(drSeqBars(0, D.bars).concat(ls)); D.pre = '';
        });
      } else if (a === 'delete' || a === 'excluir') { var q = partBy(o.part); if (!q) return { ok: false, error: 'parte não encontrada: ' + o.part }; if (D.pt.length < 2) return { ok: false, error: 'só há uma parte' }; drPartDel(q.i); }
      else return { ok: false, error: "action: goto, new ou delete" };
      drSave(); return Object.assign({ ok: true, current: drMulti() ? drPartNow().n : 'A' }, drPtTell());
    }
    function setOrder(o) {
      o = o || {}; var D = S.dr, list = o.order;
      if (!drMulti()) return { ok: false, error: 'crie uma segunda parte antes (setParts action new)' };
      if (typeof list === 'string') list = list.trim().split(/[\s,]+/);
      if (!Array.isArray(list) || !list.length) return { ok: false, error: "order: ex.: 'A A B A' ou [{part:'A', times:2}]" };
      var od = [];
      for (var i = 0; i < list.length; i++) {
        var it = typeof list[i] === 'string' ? { part: list[i], times: 1 } : list[i] || {}, p = partBy(it.part); if (!p) return { ok: false, error: 'parte não encontrada: ' + it.part };
        var t = Math.max(1, Math.min(DPT_REP, Math.round(+it.times || 1)));
        if (od.length && od[od.length - 1][0] === p.i && typeof list[i] === 'string') od[od.length - 1][1] = Math.min(DPT_REP, od[od.length - 1][1] + 1); else od.push([p.i, t]);
      }
      if (od.length > DPT_ORD) return { ok: false, error: 'no máximo ' + DPT_ORD + ' itens na ordem' };
      drEdit(function (D) { D.od = od; }); drStUI(); drSave();
      return Object.assign({ ok: true }, drPtTell());
    }
    function setFill(o) {
      o = o || {}; var D = S.dr, b = barOk(o.bar); if (b < 0) return { ok: false, error: 'compasso de 1 a ' + D.bars };
      var tp = nrm(o.type);
      if (tp === 'none' || tp === 'nenhuma' || tp === 'sem' || o.remove === true) { delete D.fl[b]; D.pre = ''; drFull(); drSave(); return Object.assign({ ok: true }, drPtTell()); }
      var T = DFL_T.filter(function (x) { return nrm(x.id) === tp || nrm(x.n) === tp; })[0] || (tp ? null : DFL_T[1]); if (!T) return { ok: false, error: 'type: ' + DFL_T.map(function (x) { return x.n; }).join(', ') + ' ou nenhuma' };
      var mx = drGs().length, z = o.beats == null ? drFlHalf() : Math.max(1, Math.min(mx, Math.round(+o.beats)));
      D.fl[b] = { t: T.id, z: z, q: nrm(o.when).indexOf('ult') === 0 ? 'u' : '', c: o.crash !== false }; D.pre = ''; drFull(); drSave();
      return Object.assign({ ok: true }, drPtTell());
    }
    function setLoop(o) {
      o = o || {}; var D = S.dr, R = rpObj(), gs = drGs(), sm = function (t) { return gs.slice(0, t).reduce(function (x, y) { return x + y; }, 0); }, n = DM[D.m].n, lo, hi;
      if (o.on === false) { R.on = false; drStUI(); drPager(); drSave(); return { ok: true, loop: { on: false } }; }
      var a = o.from == null ? (D.page || 0) : barOk(o.from), b = o.to == null ? a : barOk(o.to);
      if (a < 0 || b < 0) return { ok: false, error: 'compassos de 1 a ' + D.bars };
      if (b < a) { var x = a; a = b; b = x; }
      if (drPartOf(a).i !== drPartOf(b).i) return { ok: false, error: 'o loop fica dentro de uma parte só' };
      lo = a * n + (o.fromBeat ? sm(Math.max(1, Math.min(gs.length, Math.round(+o.fromBeat))) - 1) : 0); hi = b * n + (o.toBeat ? sm(Math.max(1, Math.min(gs.length, Math.round(+o.toBeat)))) : n);
      if (!(lo < hi)) return { ok: false, error: 'o fim do loop vem antes do começo' };
      rpSet(R, lo, hi); R.on = true;
      if (o.speedUp != null) R.up = !!o.speedUp; if (o.step != null) R.by = Math.max(1, Math.min(10, Math.round(+o.step))); if (o.upTo != null) R.mx = Math.max(40, Math.min(240, Math.round(+o.upTo)));
      if (R.mx <= S.m.bpm) R.mx = Math.min(240, S.m.bpm + 20);
      drStUI(); drPager(); drSave();
      return { ok: true, loop: { on: true, from: a + 1, to: b + 1, where: drLpNome(lo, hi), speedUp: !!R.up, step: R.by, upTo: R.mx } };
    }
    function setMeter(o) {
      o = o || {}; var id = String(o.meter || '').replace('/', '').replace(/\s*tern.*$/i, 't'); if (id === '44tern') id = '44t';
      if (!DM[id]) return { ok: false, error: "meter: 24, 34, 44, 54, 68, 78, 98, 128 ou 44t (4/4 ternário)" };
      var gr = o.groups && /^[23]+$/.test(String(o.groups)) ? String(o.groups) : undefined;
      drMeterSet(id, gr, o.keepGrid !== true); drSave();
      return Object.assign({ ok: true }, state());
    }
    var MIX_ID = { geral: 'mx', master: 'mx', mx: 'mx', acordes: 'ch', chords: 'ch', ch: 'ch', baixo: 'bs', bass: 'bs', bs: 'bs', pad: 'pd', pd: 'pd', melodia: 'ml', melody: 'ml', ml: 'ml', bateria: 'dm', drums: 'dm', dm: 'dm' };
    function setMix(o) {
      o = o || {}; var D = S.dr, n = nrm(o.channel), id = MIX_ID[n], L = id ? null : dLine(o.channel); if (!id && L) id = L.id;
      if (!id) return { ok: false, error: 'canal: geral, acordes, baixo, pad, melodia, bateria ou uma peça da bateria' };
      if (o.volume != null) { var v = Math.max(0, Math.min(100, Math.round(+o.volume))); if (!isFinite(v)) return { ok: false, error: 'volume de 0 a 100' }; D.vol[id] = v / 100; }
      if (id !== 'mx' && typeof o.mute === 'boolean') D.mute[id] = o.mute;
      if (id !== 'mx' && typeof o.solo === 'boolean') D.solo[id] = o.solo;
      drMixBuild(); drMixLbl(); drSave();
      return { ok: true, channel: id, volume: Math.round(drVol(id) * 100), mute: !!D.mute[id], solo: !!D.solo[id] };
    }
    function stepOf(x) { var D = S.dr, n = DM[D.m].n, b = barOk(x && x.bar), st = Math.round(+(x && (x.step || x.beat) || 1)) - 1; return b < 0 || st < 0 || st >= n ? -1 : b * n + st; }
    var PQ_IN = { segurar: 'h', hold: 'h', pulso: 'p', pulse: 'p', arpejo: 'a', 'arpejo-sobe': 'a', up: 'a', 'arpejo-desce': 'd', down: 'd', 'sobe-desce': 'u', updown: 'u' };
    function setPad(o) {
      o = o || {}; var D = S.dr;
      if (typeof o.on === 'boolean') { D.pd = o.on; }
      if (o.timbre != null) { var I = instBy(PAD_INSTS.map(chInst), o.timbre); if (!I) return { ok: false, error: 'timbre: ' + PAD_INSTS.map(function (x) { return chInst(x).text; }).join(', ') }; D.pi = I.id; }
      if (o.touch != null) { var q = PQ_IN[nrm(o.touch)]; if (!q) return { ok: false, error: 'touch: segurar, pulso, arpejo, arpejo-desce ou sobe-desce' }; D.pq = q; }
      var bad = [];
      (o.mute || []).concat(o.unmute || []).forEach(function (x, i) {
        var k = stepOf(x), cs = k < 0 ? -1 : dChordStart(k); if (cs < 0) { bad.push(x); return; }
        if (i < (o.mute || []).length) D.pm[cs] = 1; else delete D.pm[cs];
      });
      (o.variants || []).forEach(function (x) {
        var k = stepOf(x), cs = k < 0 ? -1 : dChordStart(k); if (cs < 0) { bad.push(x); return; }
        var q = x.quality; if (!q || q === 'igual' || q === D.chords[cs].split(':')[1]) delete D.pc[cs]; else if (QUALITY_BY_ID[q]) D.pc[cs] = q; else bad.push(x);
      });
      if (D.pd) sampWarm(D.pi);
      refresh();
      var r = Object.assign({ ok: true }, advTell().pad); if (bad.length) r.aviso = 'itens sem acorde na linha de cima ou qualidade inválida: ' + JSON.stringify(bad); return r;
    }
    var ML_IDEA = { calma: 'calma', cantada: 'cantada', agitada: 'agitada', riff: 'riff', tonicas: 'root', root: 'root', arpejo: 'arp', 'arpejo-sobe': 'arp', 'arpejo-desce': 'arpd', 'sobe-desce': 'arpu' };
    var ML_VAR = { preencher: 'fill', embaralhar: 'shuf', 'oitava+': 'up', 'oitava-': 'down', dobrar: 'dbl', 'meio-tempo': 'half', meio: 'half', variar: 'vary', limpar: 'clr', acentuar: 'acento', igualar: 'igual' };
    function setMelody(o) {
      o = o || {}; var D = S.dr, n = DM[D.m].n, ml = dMl(), bad = [];
      if (typeof o.on === 'boolean') { D.mo = o.on; }
      if (o.timbre != null) { var I = instBy(ML_INSTS.map(chInst), o.timbre); if (!I) return { ok: false, error: 'timbre: ' + ML_INSTS.map(function (x) { return chInst(x).text; }).join(', ') }; D.mi = I.id; }
      if (o.clear === 'all' || o.clear === 'tudo') D.ml = ml = {};
      else if (o.clear != null) { var cb = barOk(o.clear); if (cb < 0) return { ok: false, error: 'clear: número do compasso ou all' }; mlBarSet(cb, {}); }
      (o.notes || []).forEach(function (x) {
        var k = stepOf(x), m = noteMidi(x && x.note); if (k < 0 || m < 0) { bad.push(x); return; }
        if (x.length === -1) { delete ml[k]; return; }
        ml[k] = { m: m, l: Math.max(0, Math.min(64, Math.round(+(x.length == null ? 1 : x.length)))) };
        if (x.velocity != null && Math.round(+x.velocity) !== 75 && isFinite(+x.velocity)) ml[k].v = Math.max(10, Math.min(100, Math.round(+x.velocity)));
      });
      var bars = o.bar != null ? [barOk(o.bar)] : (function () { var a = []; for (var i = 0; i < D.bars; i++) a.push(i); return a; })();
      if (bars[0] < 0) return { ok: false, error: 'bar: de 1 a ' + D.bars };
      var lo = typeof o.octave === 'number' ? Math.max(36, Math.min(72, (Math.round(o.octave) + 1) * 12)) : 60;
      if (o.idea != null) { var id = ML_IDEA[nrm(o.idea)]; if (!id) return { ok: false, error: 'idea: calma, cantada, agitada, riff, tonicas, arpejo, arpejo-desce ou sobe-desce' }; bars.forEach(function (b) { mlBarSet(b, ML_OPS[id](mlBarGet(b), b, n, lo)); }); }
      if (o.variation != null) { var vr = ML_VAR[nrm(o.variation)]; if (!vr) return { ok: false, error: 'variation: preencher, embaralhar, oitava+, oitava-, dobrar, meio-tempo, variar, acentuar, igualar ou limpar' }; bars.forEach(function (b) { mlBarSet(b, ML_OPS[vr](mlBarGet(b), b, n, lo)); }); }
      if (D.mo) sampWarm(D.mi);
      refresh();
      var r = Object.assign({ ok: true }, advTell().melody); if (bad.length) r.aviso = 'notas ignoradas (compasso, casa ou nota inválida): ' + JSON.stringify(bad); return r;
    }
    function setOutput(o) {
      o = o || {}; var out = { site: 'site', fm1: 'fm1', midi: 'fm1', both: 'both', 'os dois': 'both', ambos: 'both' }[nrm(o.out)];
      if (o.out != null && !out) return { ok: false, error: 'out: site, fm1 ou both' };
      var map = { notes: 'ch', bass: 'bch', pad: 'pch', melody: 'mch', drums: 'dch' }, bad = [];
      Object.keys(map).forEach(function (k) { if (o[k] == null) return; var c = Math.round(+o[k]); if (c >= 1 && c <= 16) MIDI[map[k]] = c - 1; else bad.push(k); });
      if (bad.length) return { ok: false, error: 'canais de 1 a 16: ' + bad.join(', ') };
      if (out && out !== MIDI.out) { midiPanic(); MIDI.out = out; }
      midiSave(); try { midiStatus(); midiUI(); } catch (e) { /* painel fechado */ }
      if (MIDI.out !== 'site') midiEnsure();
      return Object.assign({ ok: true, connected: !!MIDI.dev }, advTell().output);
    }
    function setInstruments(o) {
      o = o || {}; var D = S.dr;
      if (o.chords != null) { var a = instBy(CH_DR, o.chords); if (!a) return { ok: false, error: 'chords: ' + CH_DR.map(function (x) { return x.text; }).join(', ') }; D.ci = a.id; if (D.c2 === a.id) D.c2 = ''; sampWarm(a.id); }
      if (o.chords2 != null) { if (o.chords2 === '' || nrm(o.chords2) === 'nenhum') D.c2 = ''; else { var b = instBy(CH_DR, o.chords2); if (!b) return { ok: false, error: 'chords2: um instrumento ou nenhum' }; D.c2 = b.id === D.ci ? '' : b.id; sampWarm(b.id); } }
      if (o.bass != null) { var c = instBy(BS_INSTS, o.bass); if (!c) return { ok: false, error: 'bass: ' + BS_INSTS.map(function (x) { return x.short; }).join(', ') }; D.bi = c.id; sampWarm(c.id); }
      drChInstLbl(); var lb = document.querySelector('.dr-bl .v'); if (lb) lb.textContent = bsInst(D.bi).short; drSave();
      return Object.assign({ ok: true }, advTell().instruments);
    }
    function playFrom(o) {
      o = o || {}; var b = barOk(o.bar); if (b < 0) return { ok: false, error: 'compasso de 1 a ' + S.dr.bars };
      if (S.tab !== 'dru') setTab('dru'); if (Dru.isOn()) Dru.stop();
      S.dr.page = b; drPage(); druToggle();
      return Object.assign({ ok: true, from: b + 1 }, state());
    }
    return {
      guarda: guarda, fecha: fecha, undo: undo, soundState: tkSons,
      setParts: setParts, setOrder: setOrder, setFill: setFill, setLoop: setLoop, setMeter: setMeter, setMix: setMix, shapeSound: shapeSound, createDrums: createDrums, createChords: createChords, setPad: setPad, setMelody: setMelody, setOutput: setOutput, setInstruments: setInstruments, playFrom: playFrom,
      styles: function () { return DPRE.map(function (x) { return { id: x.id, name: x.n, group: x.g, bpm: x.bpm, meter: x.m }; }); },
      setStyle: function (q) { var pr = find(q); if (!pr) return { ok: false, error: 'estilo não encontrado: ' + q }; drPick(pr.id, true); return Object.assign({ ok: true }, state()); },
      setBpm: function (v) { v = Number(v); if (!isFinite(v)) return { ok: false, error: 'bpm inválido' }; setBpm(v); return Object.assign({ ok: true }, state()); },
      play: function () { if (S.tab !== 'dru') setTab('dru'); if (!Dru.isOn()) druToggle(); return Object.assign({ ok: true }, state()); },
      stop: function () { if (Dru.isOn()) Dru.stop(); return Object.assign({ ok: true }, state()); },
      state: state,
      /* ---- Cadências: acordes ---- */
      setChords: function (list, o) {
        o = o || {};
        var items = Array.isArray(list) ? list : String(list == null ? '' : list).split(/[\s,|]+(?![^()]*\))/).filter(Boolean);
        var nb0 = CAD_M[o.meter && CAD_M[o.meter] ? o.meter : S.cad.meter].n, out = [], bad = [];
        items.forEach(function (it) {
          var sym = typeof it === 'object' && it ? (it.chord || it.sym) : String(it), bt = typeof it === 'object' && it ? it.beats : null;
          if (typeof it === 'string' && it.indexOf(':') > 0) { var pr = it.split(':'); sym = pr[0]; bt = +pr[1]; }
          var c = parseChord(sym); if (!c) { bad.push(String(sym)); return; }
          c.b = Math.max(1, Math.min(64, Math.round(bt || nb0))); out.push(c);
        });
        if (bad.length) return { ok: false, error: 'acorde(s) não reconhecido(s): ' + bad.join(', ') };
        if (!out.length || out.length > 64) return { ok: false, error: 'informe de 1 a 64 acordes' };
        if (Cad.isOn()) Cad.stop();
        cadSet(function () {
          var C = S.cad;
          if (o.meter && CAD_M[o.meter]) C.meter = o.meter;
          if (o.key >= 0 && o.key < 12) C.key = o.key | 0;
          if (isFinite(o.bpm)) C.bpm = Math.max(40, Math.min(200, Math.round(o.bpm)));
          if (['hold', 'beat', 'arp'].indexOf(o.style) >= 0) C.sty = o.style;
          if (['off', 'root', 'rf'].indexOf(o.bass) >= 0) C.bass = o.bass;
          if (typeof o.loop === 'boolean') C.loop = o.loop;
          C.tn = null; C.chords = out; C.sel = 0;
          if (typeof o.drums === 'string') C.dr = o.drums;
          cadDrFix();
        });
        var lost = batFromCad(out, S.cad.bass), res = Object.assign({ ok: true }, chordsState());
        if (lost) res.aviso = 'A Bateria tem limite de ' + DR_MAXB + ' compassos: ' + lost + ' acorde(s) do fim não foram espelhados nela (a Cadência toca todos).';
        return res;
      },
      setChordsBpm: function (v) { v = Number(v); if (!isFinite(v)) return { ok: false, error: 'bpm inválido' }; cadSet(function () { S.cad.bpm = Math.max(40, Math.min(200, Math.round(v))); }); return Object.assign({ ok: true }, chordsState()); },
      playChords: function () { if (S.tab !== 'cad') setTab('cad'); if (!Cad.isOn()) cadToggle(false); return Object.assign({ ok: true }, chordsState()); },
      stopChords: function () { if (Cad.isOn()) Cad.stop(); return Object.assign({ ok: true }, chordsState()); },
      chordsState: chordsState,
      parseChord: parseChord,
      suggestNext: suggestNext,
      suggestScale: suggestScale,
      pinScale: pinScale,
      openPanel: openPanel, openTab: function (o) { return openTab(o); }, playStudy: playStudy,
      drumPieces: drumPieces,
      suggestSwap: suggestSwap, swapChord: swapChord,
      describe: describe,
      help: function () { var rows = describe().map(function (t) { return { funcao: t.signature, descricao: t.description, retorno: t.returns }; }); if (console.table) console.table(rows); return rows.length + ' funções. FrettaAPI.describe() traz os argumentos em JSON Schema.'; },
      setSound: setSound, setDivision: setDivision, setRow: setRow, setBatChord: setBatChord, setBatBass: setBatBass, setBassLine: setBassLine, setLevada: setLevada, gridState: gridState,
      batChords: function () { return { bars: S.dr.bars, meter: S.dr.m, chords: Object.assign({}, S.dr.chords), bass: Object.assign({}, S.dr.bass), chordTouch: Object.assign({}, S.dr.cx), bassTouch: Object.assign({}, S.dr.bx) }; },
      chordDrums: function () { return CAD_DR.filter(function (g) { return g.m === S.cad.meter; }).map(function (g) { return { id: g.id, name: g.n }; }); }
    };
  })();
  /* ponte MCP (opcional): ?mcp liga a página a um servidor local (ws://127.0.0.1:8787); ?mcp=off desliga.
     Com login (botão Claude no topo), a mesma ponte passa pelo servidor na nuvem: o token vira um bilhete de uso único a cada conexão.
     ?nuvem=local usa o servidor da nuvem rodando nesta máquina (remoto/); ?nuvem=off volta ao normal.
     O servidor manda {id, name, args}; a página chama FrettaAPI[name] e devolve {id, ok, result|error}. */
  (function () {
    var KEY = 'fretta_mcp', CK = 'fretta_mcp_codigo', code = '', url = null, ws = null, tries = 0, timer = null, pill = null, state = 'off';
    var TK = 'fretta_mcp_token', NK = 'fretta_mcp_nuvem', NUVEM = 'https://fretta-mcp.mystrader.workers.dev', token = '', vez = 0, janela = null, ouvintes = [], uso = null;
    try {
      var sp = new URLSearchParams(location.search), q = sp.get('mcp'), cq = sp.get('codigo');
      if (cq) { localStorage.setItem(CK, cq.trim()); sp.delete('codigo'); history.replaceState(null, '', location.pathname + '?' + sp + location.hash); }   /* o código não fica no endereço */
      if (q === 'off') { localStorage.removeItem(KEY); localStorage.removeItem(CK); localStorage.removeItem(TK); }
      else if (q !== null) localStorage.setItem(KEY, q === '' || q === 'on' ? 'ws://127.0.0.1:8787' : q);
      var nq = sp.get('nuvem'), na = localStorage.getItem(NK) === 'local';
      if (nq !== null && (nq === 'local') !== na) { if (nq === 'local') localStorage.setItem(NK, 'local'); else localStorage.removeItem(NK); localStorage.removeItem(TK); }   /* o token de um servidor nunca vai para o outro */
      if (localStorage.getItem(NK) === 'local') NUVEM = 'http://127.0.0.1:8788';
      token = localStorage.getItem(TK) || '';
      url = localStorage.getItem(KEY); code = localStorage.getItem(CK) || '';
    } catch (e) { }
    if (url !== 'nuvem' && !/^wss?:\/\/(127\.0\.0\.1|localhost|\[::1\])(:\d+)?(\/|$)/.test(url || '')) url = null;   /* fora a nuvem do Fretta, só aceita servidor na própria máquina */
    if (url === 'nuvem' && !token) url = null;
    function ui(st) {
      state = st;
      if (url === 'nuvem' || (!pill && (st === 'off' || st === 'login'))) { if (pill) pill.hidden = true; return avisa(); }   /* na nuvem, quem mostra o estado é o botão Claude do topo */
      if (!pill) { pill = document.createElement('div'); pill.className = 'mcp-pill'; pill.setAttribute('role', 'status'); document.body.appendChild(pill); }
      pill.hidden = st === 'off' || st === 'login';
      pill.dataset.s = st; pill.textContent = st === 'on' ? 'MCP conectado' : st === 'code' ? 'MCP: falta o código de pareamento' : 'MCP aguardando servidor';
      avisa();
    }
    function avisa() { ouvintes.forEach(function (f) { f(state); }); }
    /* nome do aparelho, para escolher onde o som sai quando há mais de um Fretta aberto */
    function aparelho() {
      var u = navigator.userAgent, id = '', k = 'fretta_mcp_aparelho', tq = navigator.maxTouchPoints > 1;
      try { id = localStorage.getItem(k) || ''; if (!id) { id = Math.random().toString(36).slice(2, 10); localStorage.setItem(k, id); } } catch (e) { }
      return { id: id, nome: /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) || (/Macintosh/.test(u) && tq) ? 'iPad' : /Android/.test(u) ? (/Mobile/.test(u) ? 'Celular Android' : 'Tablet Android') : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : /Linux/.test(u) ? 'Linux' : 'Navegador' };
    }
    function args(name, a) {
      var d = window.FrettaAPI.describe(name)[0]; if (!d) throw new Error('função desconhecida: ' + name);
      a = a || {}; return Object.keys(d.inputSchema.properties).map(function (k) { return a[k]; });
    }
    /* `vez` numera as conexões: o que chegar de uma tentativa antiga (depois de sair ou trocar) é ignorado */
    function para() { vez++; uso = null; clearTimeout(timer); if (ws) { var w = ws; ws = null; try { w.close(); } catch (e) { } } }
    function pede(rota) { return fetch(NUVEM + rota, { method: 'POST', headers: { Authorization: 'Bearer ' + token }, cache: 'no-store', keepalive: true }); }
    function open() {
      para(); var v = vez;
      if (url !== 'nuvem') return liga(url, v);
      pede('/bilhete').then(function (r) {
        if (v !== vez) return;
        if (r.status === 401) { esquece(); return ui('login'); }
        if (!r.ok) throw new Error(r.status);
        return r.json().then(function (j) { if (v === vez) liga(NUVEM.replace(/^http/, 'ws') + '/ponte?b=' + encodeURIComponent(j.bilhete), v); });
      }).catch(function () { if (v === vez) { ui('wait'); retry(); } });
    }
    function esquece() { token = ''; url = null; try { localStorage.removeItem(TK); if (localStorage.getItem(KEY) === 'nuvem') localStorage.removeItem(KEY); } catch (e) { } }
    function liga(end, v) {
      var ws1;
      try { ws1 = ws = new WebSocket(end); } catch (e) { return retry(); }
      ws1.onopen = function () { ws1.send(JSON.stringify({ hello: 'fretta', code: url === 'nuvem' ? undefined : code, aparelho: aparelho(), version: (window.FrettaAPI.describe().length) })); };
      ws1.onmessage = function (ev) {
        if (v !== vez) return;
        var m; try { m = JSON.parse(ev.data); } catch (e) { return; }
        if (m && m.uso) { uso = m.uso; return avisa(); }
        if (m && m.hello === 'ok') { tries = 0; return ui('on'); }
        if (!m || m.id == null || typeof m.name !== 'string') return;
        var out;
        try {
          if (m.name === 'help' || !window.FrettaAPI.describe(m.name).length) throw new Error('função desconhecida: ' + m.name);
          var av = args(m.name, m.args), SOLTOS = { setStyle: 1, setBpm: 1, setChords: 1, setChordsBpm: 1, suggestNext: 1, suggestScale: 1, describe: 1 };
          /* o normal é a função receber um objeto só; estas recebem os valores soltos, na ordem do catálogo */
          if (!SOLTOS[m.name] && av.length) { var ob = {}, pk = Object.keys(window.FrettaAPI.describe(m.name)[0].inputSchema.properties); pk.forEach(function (k, i) { if (av[i] !== undefined) ob[k] = av[i]; }); av = [ob]; }
          window.FrettaAPI.guarda(m.name);
          out = { id: m.id, ok: true, result: window.FrettaAPI[m.name].apply(null, av) };
          window.FrettaAPI.fecha(m.name);
        } catch (e) { out = { id: m.id, ok: false, error: String(e && e.message || e) }; }
        try { ws1.send(JSON.stringify(out)); } catch (e) { }
      };
      ws1.onclose = function (ev) { if (v !== vez) return; ws = null; if (ev.code === 4001 && url !== 'nuvem') return ui('code'); ui('wait'); retry(); };   /* código errado: não insiste */
      ws1.onerror = function () { try { ws1.close(); } catch (e) { } };
    }
    function retry() { tries++; timer = setTimeout(open, url === 'nuvem' ? Math.min(60000, 800 * Math.pow(2, tries)) : Math.min(8000, 800 * tries)); }
    function jaVolta() { if (url === 'nuvem' && state === 'wait' && !document.hidden) { tries = 0; open(); } }   /* voltou a rede ou a aba: não espera o prazo */
    window.addEventListener('online', jaVolta); document.addEventListener('visibilitychange', jaVolta);
    function entrou(t) { token = t; url = 'nuvem'; tries = 0; ui('wait'); open(); }
    /* só vale mensagem do servidor do Fretta, vinda da janela que este botão abriu */
    window.addEventListener('message', function (ev) {
      var d = ev.data;
      if (ev.origin !== NUVEM || !janela || ev.source !== janela || !d || d.fretta !== 'login' || typeof d.token !== 'string') return;
      janela = null;
      try { localStorage.setItem(KEY, 'nuvem'); localStorage.setItem(TK, d.token); } catch (e) { }
      entrou(d.token);
    });
    /* entrar ou sair em uma aba vale para as outras */
    window.addEventListener('storage', function (ev) {
      if (ev.key !== TK && ev.key !== null) return;
      if (ev.key === TK && ev.newValue) return entrou(ev.newValue);
      if (url === 'nuvem') { para(); token = ''; url = null; ui('off'); }
    });
    window.FrettaAPI.bridge = {
      state: function () { return state; },
      nuvem: function () { return url === 'nuvem'; },
      endereco: NUVEM + '/mcp',
      uso: function () { return uso; },   /* {aqui, nome, outros}: onde o som sai */
      usarAqui: function () { if (ws && state === 'on') try { ws.send('{"usar":true}'); } catch (e) { } },
      entrar: function () { janela = window.open(NUVEM + '/entrar', 'fretta-login', 'popup,width=480,height=680'); return !!janela; },
      sair: function () { para(); if (token) pede('/sair').catch(function () { }); esquece(); ui('off'); },
      aoMudar: function (f) { ouvintes.push(f); f(state); }
    };
    if (url) { ui('wait'); open(); }
  })();
  (function () { var sel = $('d-psel'); if (!sel) return; function fill() { sel.textContent = ''; var ph = document.createElement('option'); ph.value = ''; ph.textContent = 'Padrão…'; ph.disabled = true; sel.appendChild(ph); groupBy(DPRE, function (p) { return p.g; }).forEach(function (g) { var og = document.createElement('optgroup'); og.label = g.cap; g.items.forEach(function (p) { var o = document.createElement('option'); o.value = p.id; o.textContent = p.n; og.appendChild(o); }); sel.appendChild(og); }); sel.value = S.dr.pre; } fill(); sel.addEventListener('change', function () { if (!sel.value) return; drPick(sel.value); sel.value = drCurPre(); }); window.drPselSync = function () { sel.value = drCurPre(); }; window.drPselFill = fill; })();
  drPresetsBuild();
  (function () {
    var sel = $('d-psel'); if (!sel) return;
    var star = hx('button', 'dr-star', '');
    star.type = 'button';
    star.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.8l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6z"/></svg>';
    star.addEventListener('click', drStarClick);
    sel.parentNode.insertBefore(star, sel);
    dStar = star; drSync();
  })();
  buildSeg('g-dkit', [{ id: 'st', text: 'Baquetas' }, { id: 'br', text: 'Vassourinhas' }, { id: 'es', text: 'Estúdio' }], function (id) { S.dr.kit = id; drWarm(false); drSync(); drSrc(); drSave(); if (!Dru.isOn()) drAudition(DRL.filter(function (L) { return L.id === 's'; })[0]); });
  $('g-dsw').addEventListener('input', function () { S.dr.sw = +this.value; swUI(); });
  $('g-dsw').addEventListener('change', drSave);
  buildSeg('g-dmeter', [{ id: '24', text: '2/4' }, { id: '34', text: '3/4' }, { id: '44', text: '4/4' }, { id: '44t', text: '4/4 ternário' }, { id: '68', text: '6/8' }, { id: '54', text: '5/4' }, { id: '78', text: '7/8' }, { id: '98', text: '9/8' }, { id: '128', text: '12/8' }], function (id) {
    if (S.dr.m === id) return;
    drMeterSet(id, S.dr.gr, false);
  });
  buildSeg('g-dring', [{ id: 's', text: 'Curto' }, { id: 'n', text: 'Normal' }, { id: 'l', text: 'Longo' }], function (id) { S.dr.ring = id; drSync(); drSave(); if (!Dru.isOn()) drAudition(DRL.filter(function (L) { return L.id === 'c'; })[0]); });
  (function () {
    var r = $('g-drv'), o = $('g-drvv'); if (!r) return;
    r.addEventListener('input', function () { S.dr.rv = +r.value / 100; o.textContent = r.value + '%'; });
    r.addEventListener('change', function () { drSave(); if (!Dru.isOn()) drAudition(DRL.filter(function (L) { return L.id === 's'; })[0]); });
  })();
  ['c', 'b'].forEach(function (k) {
    var rg = $('g-dr' + k), ou = $('g-dr' + k + 'v'); if (!rg) return;
    rg.addEventListener('input', function () { var v = +rg.value / 100; if (k === 'c' && (S.dr.ci === 'guitar' || S.dr.c2 === 'guitar')) { Au.grv.v = v; if (v && Au.grv.t === 'n') Au.grv.t = 'plate'; gRvSet(); } if (k === 'b' || S.dr.ci !== 'guitar') S.dr[k === 'c' ? 'rc' : 'rb'] = v; ou.textContent = rg.value + '%'; drMusRv(); });
    rg.addEventListener('change', function () { drSave(); if (k === 'c') { try { localStorage.setItem('fretta.gtr', JSON.stringify({ g: Au.gtr, a: Au.amps, r: Au.grv })); } catch (e) { /* ok */ } gSync(); } });
  });
  buildSeg('g-droom', [{ id: 'n', text: 'Seca' }, { id: 'room', text: 'Room' }, { id: 'plate', text: 'Plate' }, { id: 'hall', text: 'Hall' }, { id: 'spring', text: 'Spring' }], function (id) { S.dr.room = id; drSync(); drSave(); if (!Dru.isOn()) drAudition(DRL.filter(function (L) { return L.id === 's'; })[0]); });
  buildSeg('g-dhum', [{ id: 0, text: 'Desligado' }, { id: 1, text: 'Leve' }, { id: 2, text: 'Média' }, { id: 3, text: 'Solta' }], function (id) { S.dr.hl = +id; S.dr.hum = S.dr.hl > 0; drSync(); drSave(); });
  buildSeg('g-dopt', [{ id: 'click', text: 'Clique nos tempos' }, { id: 'all', text: 'Todas as peças' }, { id: 'hmy', text: 'Acordes e baixo do estilo' }], function (id) {
    S.dr[id] = !S.dr[id]; if (id === 'hmy' && !drMulti() && DPRE_BY[S.dr.pre] && !DPRE_BY[S.dr.pre].raw ) drEdit(function (D) { drApply(DPRE_BY[D.pre]); }); if (id === 'all') drBuild(); drSync(); drSave();
  }, 'tgl');
  selMirror(DSELS);
  $('d-clear').addEventListener('click', drClearBox);
  (function () {
    var u = $('d-undo'), r = $('d-redo'), c = $('d-cnt'); if (!u || !r || !c) return;
    u.addEventListener('click', function () { drHistGo(drH.u, drH.r); });
    r.addEventListener('click', function () { drHistGo(drH.r, drH.u); });
    c.setAttribute('aria-pressed', String(!!S.dr.cnt));
    c.addEventListener('click', function () { S.dr.cnt = !S.dr.cnt; c.setAttribute('aria-pressed', String(S.dr.cnt)); drSave(); });
    document.addEventListener('keydown', function (e) {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      var k = (e.key || '').toLowerCase(), g = $('d-grid');
      if ((k !== 'z' && k !== 'y') || !g || !g.offsetParent || document.querySelector('.dr-box')) return;
      if (e.target && e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
      e.preventDefault();
      if (k === 'y' || e.shiftKey) drHistGo(drH.r, drH.u); else drHistGo(drH.u, drH.r);
    });
    drHistUI();
  })();
  $('d-reset').addEventListener('click', function () {
    var p = DPRE_BY[S.dr.pre]; if (!p) return;
    var was = Dru.isOn(); if (was) Dru.stop(); drApply(p); drFull(); if (was) Dru.start();
  });
  $('d-play').addEventListener('click', druToggle);
  $('d-midi').addEventListener('click', drMidi); midIn.type = 'file'; midIn.accept = '.mid,.midi,audio/midi'; midIn.hidden = true; document.body.appendChild(midIn);
  midIn.addEventListener('change', function () {
    var f = midIn.files[0]; midIn.value = ''; if (!f) return;
    f.arrayBuffer().then(function (buf) {
      var o;
      try { o = midRead(new Uint8Array(buf)); }
      catch (e) { drBox('Arquivo não lido', 'Este não é um .mid que o Fretta entenda. Use um arquivo exportado por aqui.', function () {}, function (row) { var ok = hx('button', 'b prim', 'Fechar'); ok.type = 'button'; ok.addEventListener('click', drBoxClose); row.appendChild(ok); }); return; }
      drMidiAsk(o);
    });
  });
  $('d-midin').addEventListener('click', function () { midIn.click(); });
  $('d-minus').addEventListener('click', function () { setBpm(S.m.bpm - 1); });
  $('d-plus').addEventListener('click', function () { setBpm(S.m.bpm + 1); });
  $('d-range').addEventListener('input', function (e) { setBpm(+e.target.value); });
  drMixBuild(); drBuild(); drSync(); dgBtn(); drStPlace(); drStUI(); $('d-pbtn').addEventListener('click', drMenu);

  /* =====================================================================
     INTERVALOS: treino de ouvido
     Músicas de referência: listas de ensino de percepção (ver fontes)
     ===================================================================== */
  var INTV = {
    1: ['2m', 'segunda menor'], 2: ['2M', 'segunda maior'], 3: ['3m', 'terça menor'], 4: ['3M', 'terça maior'], 5: ['4J', 'quarta justa'], 6: ['TT', 'trítono'],
    7: ['5J', 'quinta justa'], 8: ['6m', 'sexta menor'], 9: ['6M', 'sexta maior'], 10: ['7m', 'sétima menor'], 11: ['7M', 'sétima maior'], 12: ['8J', 'oitava justa']
  };
  var SONGS = {
    up: { 1: ['Tema de Tubarão (Jaws)', 'White Christmas'], 2: ['Happy Birthday', 'Silent Night'], 3: ['Smoke on the Water', 'Seven Nation Army'], 4: ['When the Saints Go Marching In', 'Kumbaya'], 5: ['Here Comes the Bride', 'Amazing Grace'], 6: ['Tema de Os Simpsons', 'Maria (West Side Story)'], 7: ['Twinkle Twinkle Little Star', 'Star Wars (tema principal)'], 8: ['The Entertainer', 'In My Life'], 9: ['My Bonnie Lies Over the Ocean', 'Vinheta da NBC'], 10: ['Tema de Star Trek'], 11: ['Take on Me', 'Don’t Know Why'], 12: ['Somewhere Over the Rainbow', 'Singin’ in the Rain'] },
    dn: { 1: ['Für Elise', 'Joy to the World'], 2: ['Mary Had a Little Lamb', 'Yesterday'], 3: ['Hey Jude', 'Frosty the Snowman'], 4: ['Swing Low, Sweet Chariot', 'Summertime'], 5: ['I’ve Been Working on the Railroad', 'O Come All Ye Faithful'], 6: ['Enter Sandman'], 7: ['Os Flintstones (tema)', 'Minuet in G'], 8: ['The Entertainer (notas 2 e 3)'], 9: ['Sweet Caroline', 'Take the A Train'], 10: ['Watermelon Man'], 11: ['I Love You (Cole Porter)', 'Take on Me'], 12: ['There’s No Business Like Show Business (notas 2 e 3)'] }
  };
  var LEVELS = { 1: [3, 4, 5, 7, 12], 2: [1, 2, 3, 4, 5, 7, 9, 10, 12], 3: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] };
  var NOTE_PT = ['Dó', 'Dó♯', 'Ré', 'Ré♯', 'Mi', 'Fá', 'Fá♯', 'Sol', 'Sol♯', 'Lá', 'Lá♯', 'Si'];
  S.e = { level: 1, dir: 'asc', base: 'fixed', q: null, answered: false, pick: null, ok: 0, n: 0, streak: 0, best: 0 };
  function earSound(a, b, harm) {
    pararTudo(); ctxOk();
    var t = AC.c.currentTime + 0.05;
    if (harm) { pluck(a, t, 1, 2.2); pluck(b, t, 1, 2.2); } else { pluck(a, t, 1, 1.3); pluck(b, t + 0.95, 1, 1.7); }
  }
  function earPlayQ() { var q = S.e.q; if (q) earSound(q.a, q.b, q.dir === 'harm'); }
  function earNew() {
    var E = S.e, pool = LEVELS[E.level], n, tries = 0;
    do { n = pool[Math.floor(Math.random() * pool.length)]; tries++; } while (E.q && n === E.q.n && pool.length > 1 && tries < 8);
    var dir = E.dir === 'mix' ? (Math.random() < 0.5 ? 'asc' : 'desc') : E.dir;
    var a = E.base === 'fixed' ? 60 : 55 + Math.floor(Math.random() * 13);
    E.q = { n: n, dir: dir, a: a, b: dir === 'desc' ? a - n : a + n };
    E.answered = false; E.pick = null;
    earUI(); renderEar(); earPlayQ();
  }
  function earAnswer(n) {
    var E = S.e; if (!E.q || E.answered) return;
    E.answered = true; E.pick = n; E.n++;
    if (n === E.q.n) { E.ok++; E.streak++; E.best = Math.max(E.best, E.streak); } else E.streak = 0;
    earUI(); renderEar();
  }
  function earBuildAns() {
    var host = $('e-ans'); host.textContent = '';
    LEVELS[S.e.level].forEach(function (n) {
      var b = hx('button', 'b'); b.type = 'button'; b.dataset.n = n;
      b.appendChild(hx('span', 'ab', INTV[n][0])); b.appendChild(hx('span', 'an', INTV[n][1]));
      b.addEventListener('click', function () { earAnswer(n); });
      host.appendChild(b);
    });
  }
  function earUI() {
    var E = S.e, q = E.q;
    $('e-play').textContent = q ? 'Novo intervalo' : 'Começar';
    $('e-again').disabled = !q;
    $('e-score').textContent = E.n ? 'Acertos ' + E.ok + ' de ' + E.n + '  ·  Sequência ' + E.streak + '  ·  Melhor ' + E.best : 'Toque o intervalo e escolha a resposta.';
    var bs = $('e-ans').querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) {
      var n = +bs[i].dataset.n, st = '';
      if (E.answered) st = n === q.n ? 'ok' : n === E.pick ? 'bad' : '';
      bs[i].className = 'b' + (st ? ' ' + st : ''); bs[i].disabled = !q || E.answered;
    }
    var fb = $('e-fb'); fb.textContent = '';
    if (!q || !E.answered) { fb.hidden = true; return; }
    fb.hidden = false;
    var ok = E.pick === q.n, lo = Math.min(q.a, q.b), hi = Math.max(q.a, q.b), first = q.dir === 'desc' ? hi : lo, second = q.dir === 'desc' ? lo : hi;
    var head = hx('p', 'fbh ' + (ok ? 'ok' : 'bad'), ok ? 'Certo!' : 'Quase. Era ' + INTV[q.n][1] + '.');
    fb.appendChild(head);
    var line = hx('p', 'fbl');
    line.appendChild(hx('b', '', INTV[q.n][1][0].toUpperCase() + INTV[q.n][1].slice(1)));
    line.appendChild(document.createTextNode(' · ' + q.n + (q.n === 1 ? ' semitom' : ' semitons') + ' · ' + NOTE_PT[first % 12] + (q.dir === 'harm' ? ' + ' : ' → ') + NOTE_PT[second % 12]));
    fb.appendChild(line);
    if (!ok) fb.appendChild(hx('p', 'fbl mu', 'Você marcou ' + INTV[E.pick][1] + '. Ouça as duas para comparar.'));
    var ref = hx('p', 'fbl mu');
    var up = SONGS.up[q.n].join(', '), dn = SONGS.dn[q.n].join(', ');
    ref.textContent = q.dir === 'desc' ? 'Para lembrar, descendo: ' + dn : q.dir === 'harm' ? 'Para lembrar, subindo: ' + up : 'Para lembrar, subindo: ' + up;
    fb.appendChild(ref);
    var row = hx('div', 'seg');
    var bA = hx('button', 'b', 'Ouvir a resposta'); bA.type = 'button'; bA.addEventListener('click', earPlayQ);
    row.appendChild(bA);
    if (!ok) {
      var bP = hx('button', 'b', 'Ouvir o que você marcou'); bP.type = 'button';
      bP.addEventListener('click', function () { earSound(q.a, q.dir === 'desc' ? q.a - E.pick : q.a + E.pick, q.dir === 'harm'); });
      row.appendChild(bP);
    }
    var bN = hx('button', 'b prim', 'Próximo'); bN.type = 'button'; bN.addEventListener('click', earNew); row.appendChild(bN);
    fb.appendChild(row);
  }
  /* posições no braço: o par de notas mais próximo entre si */
  function earSpots(m1, m2) {
    var A = [], B = [];
    for (var s = 1; s <= 6; s++) for (var f = 0; f <= MAX_FRET; f++) { var m = OPENM2[s] + f; if (m === m1) A.push({ s: s, f: f }); if (m === m2) B.push({ s: s, f: f }); }
    var best = null, cost = 1e9;
    A.forEach(function (a) { B.forEach(function (b) { var c = Math.abs(a.f - b.f) + 0.8 * Math.abs(a.s - b.s) + (a.s === b.s ? 1 : 0) * 0.3; if (c < cost) { cost = c; best = [a, b]; } }); });
    return best;
  }
  function renderEar() {
    gTint.textContent = ''; gBars.textContent = '';
    Object.keys(pos).forEach(function (k) { setPos(k, 'pos', ''); });
    $('btn-open').hidden = true; $('posline').hidden = true;
    var q = S.e.q, h = $('hint');
    if (!q || !S.e.answered) { h.textContent = 'As duas notas aparecem aqui depois da sua resposta.'; return; }
    h.textContent = 'Primeira nota em cor cheia, segunda nota em tom claro.';
    var sp = earSpots(q.a, q.b); if (!sp) return;
    var first = sp[0], second = sp[1], lo = Math.min(q.a, q.b), dz = Math.abs(q.a - q.b) % 12, ls = ROOT_BY_PC[((lo % 12) + 12) % 12].sym, hs = spell(ls, dz, DEG_LB[dz]);
    setPos(first.s + '-' + first.f, 'pos sel', q.a === lo ? ls : hs);
    setPos(second.s + '-' + second.f, 'pos tone isroot', q.b === lo ? ls : hs);
  }
  buildSeg('g-elevel', [{ id: 1, text: 'Iniciante' }, { id: 2, text: 'Intermediário' }, { id: 3, text: 'Completo' }], function (id) { S.e.level = +id; S.e.q = null; S.e.answered = false; mark('g-elevel', id); earBuildAns(); earUI(); renderEar(); });
  buildSeg('g-edir', [{ id: 'asc', text: 'Subindo' }, { id: 'desc', text: 'Descendo' }, { id: 'harm', text: 'Juntas' }, { id: 'mix', text: 'Subindo ou descendo' }], function (id) { S.e.dir = id; mark('g-edir', id); });
  buildSeg('g-ebase', [{ id: 'fixed', text: 'Sempre Dó' }, { id: 'rand', text: 'Varia' }], function (id) { S.e.base = id; mark('g-ebase', id); });
  $('e-play').addEventListener('click', earNew);
  $('e-again').addEventListener('click', earPlayQ);
  earBuildAns(); mark('g-elevel', S.e.level); mark('g-edir', S.e.dir); mark('g-ebase', S.e.base); earUI();

  /* =====================================================================
     HARMONIA: treino de ouvido de função harmônica e cadências
     Nível 1: função de I, IV e V. Nível 2: seis acordes do campo harmônico.
     Nível 3: tipo de cadência. Nível 4: progressões curtas.
     ===================================================================== */
  var F_SH = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  var F_FL = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  var F_FLAT = { 1: 1, 3: 1, 5: 1, 6: 1, 8: 1, 10: 1 };
  var F_IV = { maj: [0, 4, 7], min: [0, 3, 7], '7': [0, 4, 7, 10] };
  var F_CH = { I: { d: 0, q: 'maj' }, ii: { d: 2, q: 'min' }, iii: { d: 4, q: 'min' }, IV: { d: 5, q: 'maj' }, V: { d: 7, q: 'maj' }, V7: { d: 7, q: '7' }, vi: { d: 9, q: 'min' } };
  var F_FUN = {
    T: { n: 'Tônica', a: 'repouso', t: 'é a casa. Soa estável e resolvida, como o fim de uma frase.' },
    S: { n: 'Subdominante', a: 'sai de casa', t: 'sai de casa. Soa aberta e leve, com vontade de seguir adiante, sem a tensão do dominante.' },
    D: { n: 'Dominante', a: 'tensão', t: 'é a tensão. Soa instável e pede para resolver na tônica.' }
  };
  var F_ICON = {
    T: '<path d="M3.5 9.5 10 4l6.5 5.5M5.5 8.5V16h9V8.5"/>',
    S: '<path d="M4 10h10M10.5 6.5 14 10l-3.5 3.5"/>',
    D: '<path d="M11 3 5.5 11H10l-1 6 5.5-8H10z"/>'
  };
  function fSvg(k, sz) { var sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('viewBox', '0 0 20 20'); sv.setAttribute('width', sz); sv.setAttribute('height', sz); sv.setAttribute('aria-hidden', 'true'); sv.setAttribute('class', 'fi f' + k); sv.innerHTML = F_ICON[k]; return sv; }
  function fDots(seq) { var d = hx('span', 'fdots'); seq.forEach(function (c) { d.appendChild(hx('i', 'f' + F_DEG[c])); }); return d; }
  var F_DEG = { I: 'T', iii: 'T', vi: 'T', ii: 'S', IV: 'S', V: 'D', V7: 'D' };
  var F_DEGNOTE = {
    I: 'O I é a tônica principal, o centro do tom.',
    iii: 'O iii é uma tônica vizinha: repousa, mas com cor mais suave que o I.',
    vi: 'O vi é a tônica relativa: repousa, com um tom mais triste que o I.',
    ii: 'O ii é subdominante: prepara o V e costuma vir antes dele.',
    IV: 'O IV é o subdominante principal, o “amém” quando resolve no I.',
    V: 'O V é o dominante: o acorde que mais pede o I.'
  };
  var F_CADS = {
    perf: { n: 'Perfeita', a: 'V7 → I', seq: ['V7', 'I'], t: 'A mais conclusiva: a tensão do dominante resolve na tônica. É o ponto final.' },
    plag: { n: 'Plagal', a: 'IV → I', seq: ['IV', 'I'], t: 'O “amém”: resolve com suavidade, sem a tensão do V. Um ponto final mais calmo.' },
    eng: { n: 'De engano', a: 'V7 → vi', seq: ['V7', 'vi'], t: 'Você espera a tônica e cai no vi. A frase parece terminar, mas continua.' },
    meia: { n: 'Meia cadência', a: 'termina no V', seq: ['I', 'V'], alt: ['IV', 'V'], t: 'Termina no V e fica no ar, como uma vírgula ou uma pergunta.' }
  };
  var F_PROGS = {
    p1: { n: 'I–IV–V–I', a: 'Clássica', seq: ['I', 'IV', 'V', 'I'], t: 'Sai de casa (IV), cria tensão (V) e volta (I). A base do rock e do blues.' },
    p2: { n: 'I–V–vi–IV', a: 'Pop', seq: ['I', 'V', 'vi', 'IV'], t: 'Quatro acordes que aparecem em centenas de músicas pop. Termina aberta, pronta para repetir.' },
    p3: { n: 'ii–V–I', a: 'Jazz', seq: ['ii', 'V7', 'I'], t: 'Subdominante, dominante, tônica. A cadência mais importante do jazz.' },
    p4: { n: 'I–vi–IV–V', a: 'Anos 50', seq: ['I', 'vi', 'IV', 'V'], t: 'Descida suave do I ao vi, depois IV e V. Termina no V e pede para voltar ao começo.' },
    p5: { n: 'vi–IV–I–V', a: 'Começa no vi', seq: ['vi', 'IV', 'I', 'V'], t: 'A mesma ideia do pop, mas começando pelo vi. Soa mais melancólica até chegar no I.' }
  };
  var F_GUIDE = {
    1: 'Primeiro você ouve o acorde de referência, a casa. Depois, o acorde escondido. Ele repousa, sai de casa ou pede para voltar?',
    2: 'Agora são seis acordes, mas só três funções: I, iii e vi repousam; ii e IV saem de casa; V pede para voltar.',
    3: 'Ouça como a frase termina: ponto final, “amém”, surpresa ou vírgula.',
    4: 'Ouça o caminho inteiro. Acompanhe o baixo, que desenha a progressão.'
  };
  S.f = { level: 1, key: 'fixed', ref: 'tonic', q: null, answered: false, pick: null, ok: 0, n: 0, streak: 0, best: 0 };
  function fName(pc, tonic) { return (F_FLAT[tonic] ? F_FL : F_SH)[((pc % 12) + 12) % 12]; }
  function fChordName(ch, tonic) {
    var c = F_CH[ch]; return fName(tonic + c.d, tonic) + (c.q === 'min' ? 'm' : c.q === '7' ? '7' : '');
  }
  function fVoice(pcs, prev) {
    var best = null, bc = 1e9, n = pcs.length, pa = 0, r, st, i;
    if (prev) { for (i = 0; i < prev.length; i++) pa += prev[i]; pa /= prev.length; }
    for (r = 0; r < n; r++) {
      var rot = pcs.slice(r).concat(pcs.slice(0, r));
      for (st = 54; st <= 64; st++) {
        var m = [], last = st - 1, avg = 0;
        for (i = 0; i < n; i++) { var x = last + 1; x += (((rot[i] - x) % 12) + 12) % 12; m.push(x); last = x; avg += x; }
        avg /= n;
        var cost = prev ? Math.abs(avg - pa) + 0.15 * Math.abs(m[0] - prev[0]) : Math.abs(avg - 64);
        if (m[n - 1] > 79) cost += 20;
        if (cost < bc) { bc = cost; best = m; }
      }
    }
    return best;
  }
  function fChord(ch, tonic, t, dur, prev) {
    var c = F_CH[ch], root = (tonic + c.d) % 12;
    var up = fVoice(F_IV[c.q].map(function (i) { return (root + i) % 12; }), prev);
    pluck(40 + (((root - 40) % 12) + 12) % 12, t, 0.9, dur);
    up.forEach(function (m, i) { pluck(m, t + 0.012 * (i + 1), 0.75, dur); });
    return up;
  }
  function fSeqPlay(seq, tonic, ref) {
    pararTudo(); ctxOk();
    var t = AC.c.currentTime + 0.05, prev = null;
    if (ref === 'cad') {
      ['I', 'IV', 'V', 'I'].forEach(function (c) { prev = fChord(c, tonic, t, 0.9, prev); t += 0.8; });
      t += 0.7;
    } else { prev = fChord('I', tonic, t, 1.3, null); t += 1.5; }
    var step = seq.length > 1 ? 0.95 : 0;
    seq.forEach(function (c, i) {
      var last = i === seq.length - 1;
      prev = fChord(c, tonic, t, last ? 2.2 : 1.1, prev); t += last ? 0 : step;
    });
  }
  function fQSeq(q) { return q.seq; }
  function fPlayQ() { var q = S.f.q; if (q) fSeqPlay(fQSeq(q), q.tonic, S.f.ref); }
  function fPick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function fNew() {
    var E = S.f, q, tries = 0, tonic = E.key === 'fixed' ? 0 : Math.floor(Math.random() * 12);
    do {
      if (E.level === 1) { var c1 = fPick(['I', 'IV', 'V']); q = { id: F_DEG[c1], seq: [c1] }; }
      else if (E.level === 2) { var c2 = fPick(['I', 'ii', 'iii', 'IV', 'V', 'vi']); q = { id: F_DEG[c2], seq: [c2] }; }
      else if (E.level === 3) { var k = fPick(Object.keys(F_CADS)), cd = F_CADS[k]; q = { id: k, seq: (cd.alt && Math.random() < 0.5) ? cd.alt : cd.seq }; }
      else { var p = fPick(Object.keys(F_PROGS)); q = { id: p, seq: F_PROGS[p].seq }; }
      tries++;
    } while (E.q && q.id === E.q.id && q.seq.join() === E.q.seq.join() && tries < 8);
    q.tonic = tonic; E.q = q; E.answered = false; E.pick = null;
    fUI(); fPlayQ();
  }
  function fAnswer(id) {
    var E = S.f; if (!E.q || E.answered) return;
    E.answered = true; E.pick = id; E.n++;
    if (id === E.q.id) { E.ok++; E.streak++; E.best = Math.max(E.best, E.streak); } else E.streak = 0;
    fUI();
  }
  function fOpts() {
    var L = S.f.level, out = [];
    if (L <= 2) ['T', 'S', 'D'].forEach(function (k) { out.push({ id: k, ab: F_FUN[k].n, an: F_FUN[k].a }); });
    else if (L === 3) Object.keys(F_CADS).forEach(function (k) { out.push({ id: k, ab: F_CADS[k].n, an: F_CADS[k].a }); });
    else Object.keys(F_PROGS).forEach(function (k) { out.push({ id: k, ab: F_PROGS[k].n, an: F_PROGS[k].a }); });
    return out;
  }
  function fLabel(id) {
    var L = S.f.level; return L <= 2 ? F_FUN[id].n : L === 3 ? F_CADS[id].n : F_PROGS[id].n;
  }
  function fBuildAns() {
    var host = $('f-ans'); host.textContent = '';
    host.className = 'eans' + (S.f.level >= 3 ? ' wide' : '');
    fOpts().forEach(function (o) {
      var b = hx('button', 'b'); b.type = 'button'; b.dataset.id = o.id;
      if (S.f.level <= 2) { b.classList.add('f' + o.id); b.appendChild(fSvg(o.id, 22)); }
      b.appendChild(hx('span', 'ab', o.ab)); b.appendChild(hx('span', 'an', o.an));
      if (S.f.level >= 3) b.appendChild(fDots(S.f.level === 3 ? F_CADS[o.id].seq : F_PROGS[o.id].seq));
      b.addEventListener('click', function () { fAnswer(o.id); });
      host.appendChild(b);
    });
    $('f-guide').textContent = F_GUIDE[S.f.level]; $('f-perg').textContent = ['', 'O que este acorde faz?', 'Que acorde é este?', 'Que cadência é esta?', 'Que progressão é esta?'][S.f.level];
    var lg = $('f-leg'); lg.textContent = '';
    ['T', 'S', 'D'].forEach(function (k) { var e = hx('span', 'fk f' + k); e.appendChild(fSvg(k, 14)); e.appendChild(document.createTextNode(F_FUN[k].n)); lg.appendChild(e); });
  }
  function fSeqOf(id) {
    var L = S.f.level;
    if (L <= 2) return [id === 'T' ? 'I' : id === 'S' ? 'IV' : 'V'];
    if (L === 3) return F_CADS[id].seq;
    return F_PROGS[id].seq;
  }
  function fUI() {
    var E = S.f, q = E.q;
    $('f-play').textContent = q ? 'Próximo' : 'Começar';
    $('f-again').disabled = !q;
    $('f-score').textContent = E.n ? 'Acertos ' + E.ok + ' de ' + E.n + '  ·  Sequência ' + E.streak + '  ·  Melhor ' + E.best : 'Ouça e escolha a resposta.';
    var bs = $('f-ans').querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) {
      var id = bs[i].dataset.id, st = '';
      if (E.answered) st = id === q.id ? 'ok' : id === E.pick ? 'bad' : '';
      bs[i].className = 'b' + (st ? ' ' + st : ''); bs[i].disabled = !q || E.answered;
    }
    var fb = $('f-fb'); fb.textContent = '';
    if (!q || !E.answered) { fb.hidden = true; return; }
    fb.hidden = false;
    var ok = E.pick === q.id, L = E.level;
    fb.appendChild(hx('p', 'fbh ' + (ok ? 'ok' : 'bad'), ok ? 'Certo!' : 'Quase. Era ' + (L === 4 ? fLabel(q.id) : fLabel(q.id).toLowerCase()) + '.'));
    var line = hx('p', 'fbl');
    line.appendChild(hx('b', '', fLabel(q.id)));
    line.appendChild(document.createTextNode(' · em ' + fName(q.tonic, q.tonic) + ' maior'));
    fb.appendChild(line);
    var chs = hx('div', 'fchips');
    q.seq.forEach(function (c) {
      var ch = hx('span', 'fch f' + F_DEG[c]); ch.appendChild(fSvg(F_DEG[c], 14));
      var nm = hx('b', '', fChordName(c, q.tonic)); ch.appendChild(nm); ch.appendChild(hx('em', '', c));
      chs.appendChild(ch);
    });
    fb.appendChild(chs);
    if (L <= 2) {
      var f = F_FUN[q.id]; fb.appendChild(hx('p', 'fbl', f.n + ': ' + f.t));
      fb.appendChild(hx('p', 'fbl mu', F_DEGNOTE[q.seq[0]]));
    } else fb.appendChild(hx('p', 'fbl', (L === 3 ? F_CADS : F_PROGS)[q.id].t));
    if (!ok) fb.appendChild(hx('p', 'fbl mu', 'Você marcou ' + (L === 4 ? fLabel(E.pick) : fLabel(E.pick).toLowerCase()) + '. Ouça as duas para comparar.'));
    var row = hx('div', 'seg');
    var bA = hx('button', 'b', 'Ouvir a resposta'); bA.type = 'button'; bA.addEventListener('click', fPlayQ); row.appendChild(bA);
    if (!ok) {
      var bP = hx('button', 'b', 'Ouvir o que você marcou'); bP.type = 'button';
      bP.addEventListener('click', function () { fSeqPlay(fSeqOf(E.pick), q.tonic, E.ref); });
      row.appendChild(bP);
    }
    var bN = hx('button', 'b prim', 'Próximo'); bN.type = 'button'; bN.addEventListener('click', fNew); row.appendChild(bN);
    fb.appendChild(row);
  }
  buildSeg('g-flevel', [{ id: 1, text: '1 · Função' }, { id: 2, text: '2 · Seis acordes' }, { id: 3, text: '3 · Cadências' }, { id: 4, text: '4 · Progressões' }], function (id) { S.f.level = +id; S.f.q = null; S.f.answered = false; mark('g-flevel', id); $('panel-fun').dataset.lv = id; fBuildAns(); fUI(); });
  buildSeg('g-fkey', [{ id: 'fixed', text: 'Sempre Dó' }, { id: 'rand', text: 'Varia' }], function (id) { S.f.key = id; mark('g-fkey', id); });
  buildSeg('g-fref', [{ id: 'tonic', text: 'Acorde de repouso' }, { id: 'cad', text: 'Cadência I–IV–V–I' }], function (id) { S.f.ref = id; mark('g-fref', id); });
  $('f-play').addEventListener('click', fNew);
  $('f-again').addEventListener('click', fPlayQ);
  $('panel-fun').dataset.lv = S.f.level; fBuildAns(); mark('g-flevel', S.f.level); mark('g-fkey', S.f.key); mark('g-fref', S.f.ref); fUI();

  /* =====================================================================
     PARTITURA: leitura de notas nas claves de Sol e de Fá
     Posição diatônica d = oitava * 7 + letra (Dó = 0). Mi4 = 30.
     ===================================================================== */
  var NT_PT = ['Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si'], NT_EN = ['C', 'D', 'E', 'F', 'G', 'A', 'B'], NT_SEMI = [0, 2, 4, 5, 7, 9, 11];
  var NT_CLEF = { g: { bottom: 30, mid: 34, name: 'Sol', lines: 'Mi Sol Si Ré Fá', spaces: 'Fá Lá Dó Mi', r1: [30, 38], r2: [26, 42] }, f: { bottom: 18, mid: 22, name: 'Fá', lines: 'Sol Si Ré Fá Lá', spaces: 'Lá Dó Mi Sol', r1: [18, 26], r2: [16, 28] } };
  S.n = { clef: 'g', range: 1, names: 'pt', sound: true, neck: true, cheat: false, q: null, answered: false, pick: null, ok: 0, n: 0, streak: 0, best: 0 };
  function ntMidi(d) { return 12 * (Math.floor(d / 7) + 1) + NT_SEMI[d % 7]; }
  function ntName(d) { return (S.n.names === 'pt' ? NT_PT : NT_EN)[d % 7] + Math.floor(d / 7); }
  function ntSpot(d, clef) { var p = d - NT_CLEF[clef].bottom; return p < 0 ? 'linha suplementar abaixo' : p > 8 ? 'linha suplementar acima' : p % 2 === 0 ? (p / 2 + 1) + 'ª linha' : ((p + 1) / 2) + 'º espaço'; }
  var NY = { bottom: 148, h: 8, x: 318 };
  function ntY(d, clef) { return NY.bottom - (d - NT_CLEF[clef].bottom) * NY.h; }
  function drawStaff(clef, d) {
    var sv = $('n-svg'); sv.textContent = '';
    function E(n, a) { return el(n, a, sv); }
    for (var i = 0; i < 5; i++) E('line', { x1: 24, x2: 496, y1: NY.bottom - i * 16, y2: NY.bottom - i * 16, stroke: 'var(--ink)', 'stroke-width': 1.3 });
    E('line', { x1: 24, x2: 24, y1: NY.bottom - 64, y2: NY.bottom, stroke: 'var(--ink)', 'stroke-width': 1.6 });
    E('line', { x1: 496, x2: 496, y1: NY.bottom - 64, y2: NY.bottom, stroke: 'var(--ink)', 'stroke-width': 1.6 });
    if (clef === 'g') {
      var gy = NY.bottom - 16;
      E('path', { 'class': 'clef', transform: 'translate(86 ' + gy + ')', d: 'M -5 40 C -3 46 6 44 5 36 C 4 26 2 -10 1 -26 C 0 -40 4 -56 10 -58 C 16 -58 14 -44 6 -34 C -6 -20 -10 -4 -8 6 C -6 18 8 24 14 14 C 18 6 12 -6 2 -4 C -6 -2 -6 12 2 14 C 8 15 10 8 6 5' });
    } else {
      var fy = NY.bottom - 48;
      var g = E('g', { transform: 'translate(70 ' + fy + ')' });
      el('circle', { 'class': 'clefd', cx: 0, cy: 0, r: 5.4 }, g);
      el('path', { 'class': 'clef', d: 'M -5 -1 C -2 -11 16 -11 16 4 C 16 18 4 26 -12 34' }, g);
      el('circle', { 'class': 'clefd', cx: 26, cy: -8, r: 2.7 }, g); el('circle', { 'class': 'clefd', cx: 26, cy: 8, r: 2.7 }, g);
    }
    if (d === null || d === undefined) return;
    var C = NT_CLEF[clef], y = ntY(d, clef), x = NY.x, p = d - C.bottom;
    if (p < 0) for (var k = -2; k >= p; k -= 2) E('line', { x1: x - 22, x2: x + 22, y1: NY.bottom - k * NY.h, y2: NY.bottom - k * NY.h, stroke: 'var(--ink)', 'stroke-width': 1.5 });
    if (p > 8) for (var k2 = 10; k2 <= p; k2 += 2) E('line', { x1: x - 22, x2: x + 22, y1: NY.bottom - k2 * NY.h, y2: NY.bottom - k2 * NY.h, stroke: 'var(--ink)', 'stroke-width': 1.5 });
    var up = d < C.mid;
    E('line', { 'class': 'ntstem', x1: up ? x + 7.6 : x - 7.6, x2: up ? x + 7.6 : x - 7.6, y1: y, y2: up ? y - 54 : y + 54 });
    E('ellipse', { 'class': 'nthead', cx: x, cy: y, rx: 9, ry: 6.4, transform: 'rotate(-20 ' + x + ' ' + y + ')' });
  }
  function ntPool() {
    var cl = S.n.clef === 'm' ? (Math.random() < 0.5 ? 'g' : 'f') : S.n.clef, r = NT_CLEF[cl]['r' + S.n.range], pool = [];
    for (var d = r[0]; d <= r[1]; d++) pool.push(d);
    return { clef: cl, pool: pool };
  }
  function ntPlay() {
    var q = S.n.q; if (!q || !S.n.sound) return;
    var m = ntMidi(q.d) - (q.clef === 'g' ? 12 : 0);
    pararTudo(); ctxOk(); pluck(m, AC.c.currentTime + 0.03, 1, 1.6);
  }
  function ntNew() {
    var N = S.n, o = ntPool(), d, tries = 0;
    do { d = o.pool[Math.floor(Math.random() * o.pool.length)]; tries++; } while (N.q && d === N.q.d && o.clef === N.q.clef && tries < 8);
    N.q = { d: d, clef: o.clef }; N.answered = false; N.pick = null;
    drawStaff(o.clef, d); ntUI(); renderNt(); ntPlay();
  }
  function ntAnswer(l) {
    var N = S.n; if (!N.q || N.answered) return;
    N.answered = true; N.pick = l; N.n++;
    if (l === N.q.d % 7) { N.ok++; N.streak++; N.best = Math.max(N.best, N.streak); } else N.streak = 0;
    ntUI(); renderNt();
  }
  function ntBuildAns() {
    var host = $('n-ans'); host.textContent = '';
    (S.n.names === 'pt' ? NT_PT : NT_EN).forEach(function (nm, l) {
      var b = hx('button', 'b', nm); b.type = 'button'; b.dataset.l = l;
      b.addEventListener('click', function () { ntAnswer(l); });
      host.appendChild(b);
    });
  }
  function ntUI() {
    var N = S.n, q = N.q;
    $('n-play').textContent = q ? 'Nova nota' : 'Começar';
    $('n-again').disabled = !q || !N.sound;
    $('n-score').textContent = N.n ? 'Acertos ' + N.ok + ' de ' + N.n + '  ·  Sequência ' + N.streak + '  ·  Melhor ' + N.best : 'Veja a nota na pauta e escolha o nome.';
    var bs = $('n-ans').querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) {
      var l = +bs[i].dataset.l, st = '';
      if (N.answered) st = l === q.d % 7 ? 'ok' : l === N.pick ? 'bad' : '';
      bs[i].className = 'b' + (st ? ' ' + st : ''); bs[i].disabled = !q || N.answered;
    }
    var fb = $('n-fb'); fb.textContent = '';
    if (!q || !N.answered) fb.hidden = true;
    else {
      fb.hidden = false;
      var ok = N.pick === q.d % 7, nm = (N.names === 'pt' ? NT_PT : NT_EN);
      fb.appendChild(hx('p', 'fbh ' + (ok ? 'ok' : 'bad'), ok ? 'Certo!' : 'Era ' + nm[q.d % 7] + '.'));
      fb.appendChild(hx('p', 'fbl', ntName(q.d) + ' · ' + ntSpot(q.d, q.clef) + ' na clave de ' + NT_CLEF[q.clef].name));
      if (!ok) fb.appendChild(hx('p', 'fbl mu', 'Você marcou ' + nm[N.pick] + '.'));
      var row = hx('div', 'seg'), bA = hx('button', 'b', 'Ouvir a nota'); bA.type = 'button'; bA.addEventListener('click', ntPlay);
      var bN = hx('button', 'b prim', 'Próxima'); bN.type = 'button'; bN.addEventListener('click', ntNew);
      if (N.sound) row.appendChild(bA); row.appendChild(bN); fb.appendChild(row);
    }
    var ch = $('n-cheat'); ch.hidden = !N.cheat; ch.textContent = '';
    if (N.cheat) ['g', 'f'].forEach(function (c) {
      if (N.clef !== 'm' && N.clef !== c) return;
      var C = NT_CLEF[c]; ch.appendChild(hx('b', '', 'Clave de ' + C.name));
      ch.appendChild(hx('p', '', 'Linhas, de baixo para cima: ' + C.lines)); ch.appendChild(hx('p', '', 'Espaços, de baixo para cima: ' + C.spaces));
    });
    mark('g-nclef', N.clef); mark('g-nrange', N.range); mark('g-nnames', N.names);
    markTgl('g-nopt', { sound: N.sound, neck: N.neck, cheat: N.cheat });
  }
  function renderNt() {
    gTint.textContent = ''; gBars.textContent = '';
    Object.keys(pos).forEach(function (k) { setPos(k, 'pos', ''); });
    $('btn-open').hidden = true; $('posline').hidden = true;
    var N = S.n, h = $('hint');
    if (!N.q || !N.answered || !N.neck) { h.textContent = N.neck ? 'Depois da resposta, a nota aparece no braço.' : ''; return; }
    var m = ntMidi(N.q.d) - (N.q.clef === 'g' ? 12 : 0), any = false;
    for (var s = 1; s <= 6; s++) for (var f = 0; f <= MAX_FRET; f++) if (OPENM2[s] + f === m) { setPos(s + '-' + f, 'pos sel', ROOT_BY_PC[m % 12].sym); any = true; }
    h.textContent = any ? (N.q.clef === 'g' ? 'No violão a clave de Sol soa uma oitava abaixo do escrito. As posições mostradas são as que soam.' : 'Posições da nota no braço.') : 'Essa nota está fora do alcance do violão.';
  }
  buildSeg('g-nclef', [{ id: 'g', text: 'Clave de Sol' }, { id: 'f', text: 'Clave de Fá' }, { id: 'm', text: 'As duas' }], function (id) { S.n.clef = id; S.n.q = null; S.n.answered = false; drawStaff(id === 'm' ? 'g' : id, null); ntUI(); renderNt(); });
  buildSeg('g-nrange', [{ id: 1, text: 'Dentro da pauta' }, { id: 2, text: 'Com linhas suplementares' }], function (id) { S.n.range = +id; S.n.q = null; S.n.answered = false; drawStaff(S.n.clef === 'm' ? 'g' : S.n.clef, null); ntUI(); renderNt(); });
  buildSeg('g-nnames', [{ id: 'pt', text: 'Dó Ré Mi' }, { id: 'en', text: 'C D E' }], function (id) { S.n.names = id; ntBuildAns(); ntUI(); });
  buildSeg('g-nopt', [{ id: 'sound', text: 'Tocar a nota' }, { id: 'neck', text: 'Mostrar no braço' }, { id: 'cheat', text: 'Mostrar a cola' }], function (id) { S.n[id] = !S.n[id]; ntUI(); renderNt(); }, 'tgl');
  $('n-play').addEventListener('click', ntNew); $('n-again').addEventListener('click', ntPlay);
  ntBuildAns(); drawStaff('g', null); ntUI();
  document.addEventListener('keydown', function (e) {
    if (S.tab !== 'nt' || e.target.closest('input,select,textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
    var i = NT_EN.indexOf(e.key.toUpperCase()); if (i >= 0 && e.key.length === 1) ntAnswer(i);
  });

  /* inicialização das abas novas */
  setBpm((function () { try { return +localStorage.getItem('fretta_bpm') || S.m.bpm; } catch (e) { return S.m.bpm; } })()); metSync(); ritChips(); drawRit(ritCur()); ritSync(); hearUI();
  document.addEventListener('keydown', function (e) {
    if (e.code !== 'Space' || (e.target.closest('input,select,textarea,button,[contenteditable="true"]') && !(S.tab === 'dru' && e.target.closest('.dr-bk')))) return;
    if (S.tab === 'met') { e.preventDefault(); metToggle(); } else if (S.tab === 'rit') { e.preventDefault(); ritToggle(); } else if (S.tab === 'dru') { e.preventDefault(); druToggle(); }
  });
  /* Cadências: espaço toca a partir do acorde selecionado (ou para) */
  document.addEventListener('keydown', function (e) {
    if (e.code !== 'Space' || S.tab !== 'cad' || e.repeat || e.target.closest('input,select,textarea,[contenteditable="true"],.cbo-l,#cbo-b')) return;
    var btn = e.target.closest('button'); if (btn && !btn.closest('#cad-board')) return;
    e.preventDefault(); cadToggle(true);
  });
  document.addEventListener('keyup', function (e) {
    if (e.code === 'Space' && S.tab === 'cad' && e.target.closest && e.target.closest('#cad-board')) e.preventDefault();
  });

  if (window.ResizeObserver) new ResizeObserver(fit).observe(svg);
  /* braço fixo ao rolar */
  (function () {
    var stage = document.querySelector('.stage'), ph = $('stage-ph'), pb = $('btn-stick'), on = true, stuck = false;
    function can() { return on && ((window.innerWidth >= 1081 && window.innerHeight >= 760) || (window.innerWidth <= 720 && window.innerHeight >= 520)) && getComputedStyle(stage).display !== 'none'; }
    function place() { var r = ph.getBoundingClientRect(), mob = window.innerWidth <= 720; stage.style.left = (mob ? 0 : r.left) + 'px'; stage.style.width = (mob ? document.documentElement.clientWidth : r.width) + 'px'; }
    /* no braço fixo, o centro do braço (os trastes do meio) fica no centro do bloco */
    function centerNeck() { var ns = document.querySelector('.stage.stuck .neck-scroll'); if (ns) ns.scrollLeft = Math.max(0, (ns.scrollWidth - ns.clientWidth) / 2); }
    function set(v) {
      if (v === stuck) return;
      if (v) { ph.style.height = stage.offsetHeight + 'px'; ph.style.marginTop = '0'; stage.classList.add('stuck'); place(); centerNeck(); if (window.innerWidth <= 720) ph.style.height = stage.offsetHeight + 'px'; }
      else { stage.classList.remove('stuck'); stage.style.left = stage.style.width = ''; ph.style.height = '0'; ph.style.marginTop = ''; }
      stuck = v; if (typeof fit === 'function') fit();
    }
    var sp = document.createElement('div'); sp.id = 'stage-sp'; sp.setAttribute('aria-hidden', 'true'); document.body.appendChild(sp);
    /* páginas curtas ganham folga no fim, para o braço poder fixar como nas outras */
    function room() {
      if (!can()) { sp.style.height = '0px'; return; }
      var base = document.documentElement.scrollHeight - sp.offsetHeight, max = base - window.innerHeight;
      var top = (stuck ? ph : stage).getBoundingClientRect().top + window.scrollY;
      sp.style.height = Math.max(0, Math.ceil(top + 48 - max)) + 'px';
    }
    function upd() {
      if (document.body.classList.contains('neck-full')) return;
      room();
      if (!can()) { set(false); return; }
      var top = (stuck ? ph : stage).getBoundingClientRect().top;
      if (!stuck && top < -6) set(true); else if (stuck && top > -1) set(false);
      else if (stuck) place();
    }
    window.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    pb.addEventListener('click', function () { on = !on; pb.setAttribute('aria-pressed', String(on)); pb.setAttribute('aria-label', on ? 'Soltar o braço ao rolar' : 'Fixar o braço no topo ao rolar'); pb.setAttribute('data-tip', on ? 'Braço fixo no topo ao rolar. Clique para soltar.' : 'Braço solto. Clique para fixar no topo ao rolar.'); upd(); });
    document.querySelector('.tabs').addEventListener('click', function () { setTimeout(upd, 0); });
    upd();
  })();
  /* reprodução exposta ao menu do celular: tocar o acorde ao pressionar, pausar e retomar */
  window.FrettaTx = {
    chordDown: function () { if (!chordVoice || !document.getElementById('panel-chords') || document.getElementById('panel-chords').hidden) return false; playVoice(chordVoice, Au.inst || 'guitar'); return true; },
    chordUp: function () { try { if (chInst(Au.inst || 'guitar').sus) pararTudo(); } catch (e) { /* ok */ } },
    cadPause: function () { if (!Cad.isOn()) return; var k = S.cad.cur; Cad.stop(); if (k >= 0 && S.cad.chords[k]) { S.cad.sel = k; cadRender(); cadUI(); } },
    cadResume: function () { cadToggle(true); },
    progPause: function () { stopProg(); render(); },
    progStop: function () { stopProg(); S.p.step = 0; render(); }
  };
  /* atalhos de teclado */
  (function () {
    var TABS = { 1: 'chords', 2: 'scales', 3: 'prog', 4: 'inv', 5: 'arp', 6: 'cs', 7: 'dic', 8: 'met', 9: 'rit' };
    var LET = { m: 'btn-mini', t: 'btn-theme', f: 'btn-stick', d: 'fab' };
    Object.keys(TABS).forEach(function (k) {
      var b = $('tab-' + TABS[k]); if (!b) return;
      b.setAttribute('data-tip', b.textContent.replace(/\s+/g, ' ').trim()); b.setAttribute('data-key', k);
    });
    [['fab', 'D'], ['btn-mini', 'M'], ['btn-theme', 'T'], ['btn-stick', 'F'], ['q-x', 'Esc'], ['m-play', 'Espaço'], ['r-play', 'Espaço']].forEach(function (a) {
      var b = $(a[0]); if (b) b.setAttribute('data-key', a[1]);
    });
    $('fab').setAttribute('data-tip', 'Dicionário de acordes');
    if ($('m-play')) $('m-play').setAttribute('data-tip', 'Tocar ou parar');
    if ($('r-play')) $('r-play').setAttribute('data-tip', 'Tocar ou parar');
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.target.closest('input,select,textarea,[contenteditable="true"]')) return;
      var k = e.key.toLowerCase(), b = null;
      if (TABS[k]) b = $('tab-' + TABS[k]);
      else if (LET[k] && S.tab !== 'nt') b = $(LET[k]);
      if (b && (b.getClientRects().length || b.closest('#tmenu'))) { e.preventDefault(); b.click(); }
    });
  })();
  /* tooltip dos ícones */
  (function () {
    var t = document.createElement('div'); t.id = 'tip'; t.setAttribute('role', 'tooltip'); document.body.appendChild(t);
    var timer = 0, cur = null;
    function show(el) {
      cur = el; t.textContent = el.getAttribute('data-tip');
      var k = el.getAttribute('data-key'); if (k) { var kb = document.createElement('kbd'); kb.textContent = k; t.appendChild(kb); }
      t.style.left = '0px'; t.style.top = '0px';
      var r = el.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight;
      var x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
      var y = r.bottom + 8; if (y + h > innerHeight - 8) y = r.top - h - 8;
      t.style.left = x + 'px'; t.style.top = y + 'px'; t.classList.add('on');
    }
    function hide() { clearTimeout(timer); cur = null; t.classList.remove('on'); }
    document.addEventListener('mouseover', function (e) {
      var el = e.target.closest ? e.target.closest('[data-tip]') : null;
      if (el === cur) return; hide(); if (el) timer = setTimeout(function () { show(el); }, 350);
    });
    document.addEventListener('focusin', function (e) { var el = e.target.closest && e.target.closest('[data-tip]'); if (el && el.matches(':focus-visible')) show(el); });
    ['focusout', 'pointerdown', 'scroll', 'keydown'].forEach(function (ev) { document.addEventListener(ev, hide, true); });
    document.addEventListener('click', function (e) { var el = e.target.closest && e.target.closest('[data-tip]'); if (el) { hide(); } });
    document.addEventListener('mouseover', function () {}, false);
  })();
  window.addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  applyFont();
  render();
})();

/* Tocar junto: desativado até as faixas ficarem prontas. O clique só avisa o que vem; o tocador (#bt) fica fechado e fora do teclado.
   Para religar: tirar o inert do #bt e trocar este aviso por abrir e fechar a linha (.shut) */
(function () {
  var tg = document.getElementById('bt-tg'), av = document.getElementById('bt-av'); if (!tg || !av) return;
  tg.addEventListener('click', function () {
    var abre = tg.getAttribute('aria-expanded') !== 'true'; tg.setAttribute('aria-expanded', String(abre));
    av.textContent = abre ? 'Aqui vão entrar backing tracks, com faixas escolhidas para treinar cada escala.' : '';
  });
})();

/* Tocar junto: preenchimento das barras */
(function () {
  var r = [document.getElementById('bt-seek'), document.getElementById('bt-vol')];
  function paint() { r.forEach(function (x) { if (!x) return; var mx = +x.max || 1, p = Math.max(0, Math.min(100, (+x.value / mx) * 100)); x.style.setProperty('--p', p + '%'); }); }
  r.forEach(function (x) { if (x) x.addEventListener('input', paint); });
  setInterval(paint, 250); paint();
})();

/* Lembra a última seção vista (cookie + localStorage como reserva) */
(function () {
  var KEY = 'fretta_tab';
  function get() {
    try { var m = document.cookie.match(/(?:^|;\s*)fretta_tab=([a-z]+)/); if (m) return m[1]; } catch (e) { /* cookie bloqueado */ }
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function put(v) {
    try { document.cookie = KEY + '=' + v + '; max-age=31536000; path=/; SameSite=Lax'; } catch (e) { /* ok */ }
    try { localStorage.setItem(KEY, v); } catch (e) { /* ok */ }
  }
  var IDS = ['chords', 'scales', 'prog', 'inv', 'arp', 'cs', 'dic', 'met', 'rit', 'dru', 'ear', 'nt', 'tun', 'cap', 'idf', 'cad', 'fun'];
  var tabs = IDS.map(function (i) { return document.getElementById('tab-' + i); }).filter(Boolean);
  if (!tabs.length) return;
  var saved = get(), first = true;
  var cur = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0];
  var target = saved && IDS.indexOf(saved) >= 0 && document.getElementById('tab-' + saved);
  if (target && target !== cur) { target.click(); }
  var obs = new MutationObserver(function () {
    var on = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0];
    if (on) put(on.id.replace('tab-', ''));
  });
  tabs.forEach(function (t) { obs.observe(t, { attributes: true, attributeFilter: ['aria-selected'] }); });
})();

/* botão: voltar ao topo */
(function () {
  var b = document.getElementById('totop'); if (!b) return;
  function chk() { b.classList.toggle('on', (window.pageYOffset || document.documentElement.scrollTop) > 700); }
  window.addEventListener('scroll', chk, { passive: true }); chk();
  b.addEventListener('click', function () {
    var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: rm ? 'auto' : 'smooth' });
    var t = document.querySelector('.tabs [aria-selected="true"]'); if (t) setTimeout(function () { try { t.focus({ preventScroll: true }); } catch (e) { /* ok */ } }, rm ? 0 : 450);
  });
})();

/* destaque automático de cifras (m7, 7M, sus4, Cm7, G7...) nos textos explicativos */
(function () {
  var SEL = '.hintline, .hint, .dvn, .fsub, .ku, .why, .reason li, .steps li, .tip p, .callout, .gcard, .scard, .accb p, .accb li, .accp p, .pbody p, .pbody li, .rinfo p, .mexp p, .note, .cp-lg, #bt-hint, #shape-hint, .minfo, .dfe';
  var SUF = 'm7M|m\\(7M\\)|maj7|maj9|m7b5|m7\\(b5\\)|m7\\(b13\\)|m7\\(9\\)|m6|m7|m9|m11|m13|sus2|sus4|dim7|7M|add9|subV7';
  var TAIL = '(?:\\((?:[#b]?\\d+(?:M)?(?:,\\s*)?)+\\))?';
  var RX = new RegExp(
    '(?<![\\p{L}\\d#])(?:' +
      '[A-G][b#]?(?:' + SUF + '|7|9|6|dim|aug|m(?![\\p{L}]))' + TAIL + '(?:/[A-G][b#]?)?' +
      '|[A-G][b#]?/[A-G][b#]?' +
      '|(?:' + SUF + ')' + TAIL +
      '|(?:7|9|11|13)\\((?:[#b]\\d+(?:,\\s*)?)+\\)' +
      '|[679](?=,\\s*(?:[679](?![\\d])|(?:'+SUF+')))' +
    ')(?![\\p{L}\\d])', 'gu');
  var SKIP = /^(BUTTON|INPUT|TEXTAREA|SVG|SCRIPT|STYLE|SELECT|OPTION|B|CODE)$/i;
  var busy = false, queued = false;
  function ok(n) {
    for (var e = n.parentNode; e && e.nodeType === 1; e = e.parentNode) {
      if (SKIP.test(e.tagName) && !e.matches(SEL)) return false;
      if (e.classList.contains('cfx') || e.isContentEditable) return false;
      if (e.matches(SEL)) return true;
    }
    return false;
  }
  function run() {
    queued = false; busy = true;
    try {
      document.querySelectorAll(SEL).forEach(function (c) {
        var w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), list = [], n;
        while ((n = w.nextNode())) { if (n.nodeValue.length > 1 && ok(n)) list.push(n); }
        list.forEach(function (t) {
          var txt = t.nodeValue, last = 0, m, frag = null; RX.lastIndex = 0;
          while ((m = RX.exec(txt))) {
            if (m[0] === 'Em' && /^\s+\p{L}/u.test(txt.slice(m.index + 2))) continue;
            frag = frag || document.createDocumentFragment();
            if (m.index > last) frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
            var b = document.createElement('b'); b.className = 'cfx'; b.textContent = m[0]; frag.appendChild(b); last = m.index + m[0].length;
          }
          if (frag) { if (last < txt.length) frag.appendChild(document.createTextNode(txt.slice(last))); t.parentNode.replaceChild(frag, t); }
        });
      });
    } catch (e) { /* ok */ }
    busy = false;
  }
  function sched() { if (busy || queued) return; queued = true; requestAnimationFrame(run); }
  new MutationObserver(function () { sched(); }).observe(document.body, { childList: true, characterData: true, subtree: true });
  sched();
})();

/* Progressões e Cadências: o tom se escolhe no círculo de quintas. O botão "Tom" abre (janela no computador, painel de baixo no celular).
   A fileira de 12 tons (#g-proot, #g-cadkey) continua sendo a fonte do tom (fica oculta); o círculo só lê a tela e clica nela. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', Q = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5], NM = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  var PT = ['Dó', 'Ré bemol', 'Ré', 'Mi bemol', 'Mi', 'Fá', 'Fá sustenido', 'Sol', 'Lá bemol', 'Lá', 'Si bemol', 'Si'];
  var PC = { C: 0, 'B#': 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, Fb: 4, 'E#': 5, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11, Cb: 11 };
  var COR = { fnT: '#0d7a68', fnS: '#955000', fnD: '#b0304c', fora: '#6a4bb0' };
  function curto(n) { return n.replace('m7(b5)', 'ø').replace('m7b5', 'ø'); }
  /* por que o acorde está ali: uma frase e, quando ele puxa outro, o alvo (desenhado com uma linha tracejada) */
  var CASA = { maj: { 0: ['maj', 'É a casa: o acorde de repouso do tom.'], 2: ['min', 'É o ii: afasta da casa e prepara o V.'], 4: ['min', 'É o iii: divide notas com a tônica e ainda soa como repouso.'], 5: ['maj', 'É o IV: afasta da casa, sem tensão forte.'], 7: ['maj', 'É o V: cria tensão e pede a volta para {T}.'], 9: ['min', 'É o relativo menor: repouso com cor mais triste.'], 11: ['dim', 'É o vii: quase um V7 sem a tônica. Pede a volta para {T}.'] },
    min: { 0: ['min', 'É a casa: o repouso do tom menor.'], 2: ['dim', 'É o ii meio-diminuto: prepara o V.'], 3: ['maj', 'É o relativo maior: repouso com cor mais clara.'], 5: ['min', 'É o iv: afasta da casa.'], 7: ['min', 'É o v: tensão leve, volta sem pressa.'], 8: ['maj', 'É o VI: afasta da casa com cor aberta.'], 10: ['maj', 'É o VII: empurra para o relativo maior.'] } };
  function doBlues(t, min, L) { function tem(e) { return L.some(function (a) { return a.pc === (t + e) % 12 && !a.an && /^[A-G][#b]?(7(?!M)|9|13)/.test(a.nome); }); } return !min && tem(0) && tem(5); }
  /* o próximo acorde diferente deste (acorde repetido não conta) */
  function seguinte(L, k) { for (var j = 1; j < L.length; j++) { var x = L[(k + j) % L.length]; if (x.nome !== L[k].nome) return { c: x, volta: k + j >= L.length }; } return null; }
  function porque(c, t, min, L) {
    var d = (c.pc - t + 12) % 12, sfx = c.nome.replace(/^[A-G](?:#|b|♯|♭)?/, '').split('/')[0];
    var tipo = /^(°|º|dim)/.test(sfx) ? 'dim' : /ø|m7\(?b5/.test(sfx) ? 'dim' : /^m(?!aj)/.test(sfx) ? 'min' : 'maj';
    var setima = tipo === 'maj' && /^(7(?!M)|9|11|13)/.test(sfx), setimaM = tipo === 'maj' && /^(7M|maj|M7)/.test(sfx);
    var mapa = CASA[min ? 'min' : 'maj'], grau = mapa[d], T = NM[t] + (min ? 'm' : '');
    function nome(e) { var pc = (t + e) % 12, x = L.filter(function (a) { return a.pc === pc && (a.an ? 'min' : 'maj') === (mapa[e][0] === 'min' ? 'min' : 'maj'); })[0]; return x ? curto(x.nome) : NM[pc] + (mapa[e][0] === 'min' ? 'm' : mapa[e][0] === 'dim' ? 'ø' : ''); }
    function alvo(e) { var pc = (t + e) % 12, an = mapa[e] && mapa[e][0] !== 'maj' ? 1 : 0, x = L.filter(function (a) { return a.pc === pc; })[0]; return x ? { an: x.an, i: x.i } : { an: an, i: Q.indexOf(an ? (pc + 3) % 12 : pc) }; }
    function r(txt, e, semFim) { return { t: txt.replace('{T}', T), alvo: e === undefined ? null : alvo(e), pc: e === undefined || semFim ? null : (t + e) % 12 }; }
    /* no blues os três acordes são de sétima e nenhum deles pede resolução */
    if (setima && doBlues(t, min, L)) {
      if (d === 0) return r('É a casa do blues: aqui o I já vem com sétima e soa como repouso.');
      if (d === 5) return r('É o IV7 do blues: afasta da casa. A sétima é cor, não tensão.');
      if (d === 7) return r('É o V7 do blues: a tensão do fim da volta. Pode ir direto para {T} ou passar antes pelo IV7.');
    }
    /* de fora do campo, mas faz par com o dominante que vem depois: ii–V */
    if (c.an && !(grau && grau[0] === tipo)) {
      var par = null; L.forEach(function (a, k) { var s = a.nome === c.nome && seguinte(L, k); if (s && !s.c.an && s.c.pc === (c.pc + 5) % 12 && /^[A-G][#b]?(7(?!M)|9|13)/.test(s.c.nome)) par = s.c; });
      if (par) { var m2 = (d + 10) % 12; return r('Forma um ii–V com ' + curto(par.nome) + (mapa[m2] && mapa[m2][0] !== 'dim' ? ': os dois juntos preparam ' + nome(m2) + '.' : '.'), (d + 5) % 12, true); }
    }
    /* dentro do campo, com a sétima que o grau pede */
    if (grau && grau[0] === tipo && !(setima && d !== 7 && !(min && d === 10)) && !(setimaM && d === 7)) return r(grau[1], !min && (d === 7 || d === 11) ? 0 : undefined);
    if (min && d === 7 && tipo === 'maj') return r('É o V maior (menor harmônica): a terça sobe meio tom e puxa forte para {T}.', 0);
    if (min && d === 11 && tipo === 'dim') return r('Diminuto da sensível: sobe meio tom e resolve em {T}.', 0);
    if (!min && d === 10 && setima) return r('bVII7, a volta pela porta dos fundos: vem do tom menor e resolve em {T}.', 0);
    var e = (d + 5) % 12;
    if (tipo === 'maj' && !setimaM && e !== 0 && mapa[e] && mapa[e][0] !== 'dim') return r('Dominante secundário: é o V de ' + nome(e) + '. Prepara a chegada nele.', e);
    e = (d + 11) % 12;
    if (setima && (e === 0 || e === 2 || e === 7)) return r('Substituição de trítono: fica do lado oposto do dominante e desce meio tom para ' + nome(e) + '.', e);
    var emp = min ? { '0maj': 1, '5maj': 1, '9min': 1, '2min': 1 } : { '0min': 1, '2dim': 1, '3maj': 1, '5min': 1, '7min': 1, '8maj': 1, '10maj': 1 };
    if (emp[d + tipo]) return r('Empréstimo de ' + NM[t] + (min ? ' maior' : 'm') + ', o tom ' + (min ? 'maior' : 'menor') + ' de mesmo nome: muda a cor sem sair de casa.');
    if (tipo === 'dim') { e = (d + 1) % 12; return mapa[e] ? r('Diminuto de passagem: sobe meio tom até ' + nome(e) + '.', e) : r('Diminuto de passagem: liga dois acordes por meio tom.'); }
    if (!min && d === 1 && tipo === 'maj') return r('Acorde napolitano (bII): cor de fora, costuma vir antes do V.');
    return r('De fora do campo de {T}: cor tirada de outro tom. Ouça para onde ele leva.');
  }
  /* o que a sequência faz depois: resolve no acorde esperado ou surpreende */
  function depois(esc, alvoPc, L) {
    var vem = null, sim = null, nao = null;
    L.forEach(function (a, k) {
      var s = a.nome === esc.nome && seguinte(L, k); if (!s) return;
      var v = { ok: s.c.pc === alvoPc, nome: curto(s.c.nome), volta: s.volta };
      if (v.ok) sim = sim && !sim.volta ? sim : v; else nao = nao || v;
    });
    if (sim && nao) return { ok: true, t: 'Ora resolve em ' + sim.nome + ', ora vai para ' + nao.nome + '.' };
    vem = sim || nao; if (!vem) return null;
    if (vem.ok) return { ok: true, t: vem.volta ? 'Resolve quando a sequência volta ao começo, em ' + vem.nome + '.' : 'Resolveu: em seguida vem ' + vem.nome + '.' };
    return { ok: false, t: 'Surpresa: em seguida vem ' + vem.nome + (vem.volta ? ', no começo da sequência.' : '.') };
  }
  function circulo(o) {
  var seg = document.getElementById(o.seg), fonte = document.getElementById(o.fonte), bar = document.getElementById(o.tela);
  if (!seg || !fonte || !bar) return;
  var bt = document.createElement('button'), novoSel = false, sel = '', expl = null, pop = null, veu = null, svgHost = null, tit = null;
  bt.type = 'button'; bt.className = 'cq-bt'; bt.id = o.id; bt.setAttribute('aria-haspopup', 'dialog'); bt.setAttribute('aria-expanded', 'false'); seg.parentNode.appendChild(bt);
  function aceso() { return seg.querySelector('[aria-pressed="true"]'); }
  function tom() { var b = aceso(); return b ? +b.dataset.id : 0; }
  function letra() { var b = aceso(); return b ? b.textContent : 'C'; }
  /* lê um acorde da tela: anel (maior fora, menor dentro) e posição no círculo */
  function le(nome) {
    var m = /^([A-G](?:#|b|♯|♭)?)(.*)$/.exec(nome); if (!m) return null;
    var pc = PC[m[1].replace('♯', '#').replace('♭', 'b')]; if (pc === undefined) return null;
    var menor = /^(m(?!aj)|°|º|ø|dim)/.test(m[2]);
    return { nome: nome, pc: pc, an: menor ? 1 : 0, i: Q.indexOf(menor ? (pc + 3) % 12 : pc) };
  }
  function acordes() { return o.acordes(le, tom()); }
  function menor() { return o.menor(acordes()); }
  function nomeTom(t, min) { return (min && { 1: 'Dó sustenido', 8: 'Sol sustenido' }[t] || PT[t]) + (min ? ' menor' : ' maior'); }
  function el(n, a, p, t) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; p.appendChild(e); return e; }
  function xy(r, g) { var a = (g - 90) * Math.PI / 180; return [160 + r * Math.cos(a), 160 + r * Math.sin(a)]; }
  function fatia(r0, r1, i) { var a = i * 30 - 15, b = i * 30 + 15; return 'M' + xy(r1, a) + 'A' + r1 + ' ' + r1 + ' 0 0 1 ' + xy(r1, b) + 'L' + xy(r0, b) + 'A' + r0 + ' ' + r0 + ' 0 0 0 ' + xy(r0, a) + 'Z'; }
  function botao() {
    var t = tom(), min = menor();
    bt.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ['#0d7a68', '#d08a1c', '#c0405c'].map(function (c, i) { return '<circle cx="12" cy="12" r="9" stroke="' + c + '" stroke-dasharray="16 40.55" stroke-dashoffset="' + (-18.85 * i) + '"/>'; }).join('') + '</svg><b></b><span></span>';
    bt.children[1].textContent = letra() + (min ? 'm' : ''); bt.children[2].textContent = nomeTom(t, min); bt.setAttribute('aria-label', 'Tom: ' + bt.children[2].textContent + '. Abrir o círculo de quintas');
  }
  function desenha() {
    if (!pop) return;
    var foco = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-f');
    var t = tom(), L = acordes(), min = menor(), ti = Q.indexOf(min ? (t + 3) % 12 : t);
    svgHost.textContent = ''; tit.textContent = 'Tom de ' + nomeTom(t, min);
    var s = el('svg', { viewBox: '0 0 320 320', role: 'group', 'aria-label': 'Círculo de quintas' }, svgHost), R = [[104, 156], [62, 102]];
    [0, 1].forEach(function (an) {
      Q.forEach(function (pc, i) {
        var campo = [0, 1, 11].indexOf((i - ti + 12) % 12) >= 0, on = null, toca = false;
        L.forEach(function (c) { if (c.i === i && c.an === an) { if (!on || c.toca) on = c; if (c.toca) toca = true; } });
        var novo = min ? (pc + 9) % 12 : pc, rot = an ? ({ 1: 'C#', 8: 'G#' }[(pc + 9) % 12] || NM[(pc + 9) % 12]) + 'm' : NM[pc], c = xy((R[an][0] + R[an][1]) / 2, i * 30);
        var f = el('path', { d: fatia(R[an][0], R[an][1], i), 'class': 'f' + (campo ? ' campo' : '') + (on ? ' on' : '') + (toca ? ' tocando' : ''), role: 'button', tabindex: '0', 'data-f': an + '-' + i, 'aria-label': (on ? on.nome + ', na progressão. ' : '') + 'Mudar para ' + nomeTom(novo, min) }, s);
        if (on) { f.style.fill = on.cor; f.setAttribute('aria-label', on.nome + ': ver por que está aqui'); f.setAttribute('aria-pressed', String(sel === an + ':' + i)); if (sel === an + ':' + i) f.classList.add('sel'); }
        el('text', { x: c[0], y: c[1], 'class': (an ? 'in' : '') + (campo ? ' campo' : '') + (on ? ' on' : '') + (toca ? ' toca' : '') }, s, on ? curto(on.nome) : rot);
        function vai() { if (on) { sel = sel === an + ':' + i ? '' : an + ':' + i; novoSel = true; desenha(); lugar(); return; } var b = seg.querySelector('[data-id="' + novo + '"]'); if (b) { sel = ''; b.click(); } }
        f.addEventListener('click', vai);
        f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); vai(); } });
      });
    });
    /* explicação do acorde escolhido */
    var esc = L.filter(function (c) { return c.an + ':' + c.i === sel; }).sort(function (a, b) { return (b.toca ? 1 : 0) - (a.toca ? 1 : 0); })[0];
    expl.textContent = ''; expl.classList.toggle('vazia', !esc);
    if (!esc) { sel = ''; expl.textContent = 'Toque num acorde aceso para saber por que ele está aí.'; }
    else {
      var pq = porque(esc, t, min, L), nm = document.createElement('b'), tx = document.createElement('span'); nm.textContent = curto(esc.nome); tx.textContent = pq.t; expl.appendChild(nm); expl.appendChild(tx); expl.style.setProperty('--c', esc.cor);
      var dp = pq.pc === null ? null : depois(esc, pq.pc, L);
      if (dp) { var v = document.createElement('small'); v.className = dp.ok ? 'sim' : 'nao'; v.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + (dp.ok ? 'M3 8.500l3.200 3L13 4.500' : 'M3 12c5 0 6-8 10-8m0 0h-3.500m3.500 0v3.500') + '"/></svg><span></span>'; v.lastChild.textContent = dp.t; expl.appendChild(v); }
      if (pq.alvo && (pq.alvo.i !== esc.i || pq.alvo.an !== esc.an)) {
        var de, ate, d;
        if (!esc.an && !pq.alvo.an) {
          /* os dois no anel de fora: a linha contorna o círculo, pelo caminho mais curto, sem cobrir nome nenhum */
          var g0 = esc.i * 30, volta = ((pq.alvo.i * 30 - g0 + 540) % 360) - 180, n = Math.max(2, Math.round(Math.abs(volta) / 5)), k;
          de = xy(153, g0); ate = xy(153, g0 + volta); d = 'M' + de;
          for (k = 0; k <= n; k++) d += 'L' + xy(167, g0 + volta * k / n);
          d += 'L' + ate;
        } else {
          de = xy(esc.an ? 66 : 108, esc.i * 30); ate = xy(pq.alvo.an ? 66 : 108, pq.alvo.i * 30);
          d = 'M' + de + 'Q160,160 ' + ate;
        }
        el('path', { d: d, 'class': 'rota' }, s); el('circle', { cx: ate[0], cy: ate[1], r: 4.5, 'class': 'ponta' }, s); el('circle', { cx: de[0], cy: de[1], r: 2.5, 'class': 'ponta' }, s);
      }
    }
    /* anima só o que a pessoa acabou de pedir (tocando a música, a tela se redesenha sem piscar) */
    s.classList.toggle('novo', novoSel); expl.classList.remove('novo'); if (novoSel) { void expl.offsetWidth; expl.classList.add('novo'); } novoSel = false;
    var vistos = {}, ordem = 0;
    if (o.numeros) L.forEach(function (c) {
      var ch = c.an + ':' + c.i; if (vistos[ch] || ordem > 7) return; vistos[ch] = 1; ordem++;
      var q = xy(c.an ? 63 : 157, c.i * 30 + (c.an ? -9 : 9));
      el('circle', { cx: q[0], cy: q[1], r: 9.5, 'class': 'num', style: 'stroke:' + c.cor }, s); el('text', { x: q[0], y: q[1] + .5, 'class': 'nt' }, s, ordem);
    });
    el('text', { x: 160, y: 148, 'class': 'cl' }, s, 'tom'); el('text', { x: 160, y: 173, 'class': 'ct' }, s, letra() + (min ? 'm' : ''));
    if (foco) { var v = s.querySelector('[data-f="' + foco + '"]'); if (v) v.focus({ preventScroll: true }); }
  }
  function lugar() {
    if (!pop) return;
    if (window.innerWidth <= 720) { pop.style.left = pop.style.top = ''; return; }
    var r = bt.getBoundingClientRect(), h = pop.offsetHeight, y = r.bottom + 8;
    /* sem espaço embaixo (o Tom das Cadências fica no fim da tela): abre para cima, ou encosta na borda */
    if (y + h > window.innerHeight) y = r.top - h - 8 >= 8 ? r.top - h - 8 : Math.max(8, window.innerHeight - h - 8);
    pop.style.left = Math.max(8, Math.min(r.left, window.innerWidth - pop.offsetWidth - 24)) + window.scrollX + 'px'; pop.style.top = (y + window.scrollY) + 'px';
  }
  function fora(e) { if (pop && !pop.contains(e.target) && !bt.contains(e.target)) fecha(false); }
  function tecla(e) { if (e.key === 'Escape' && pop) { e.preventDefault(); e.stopPropagation(); fecha(true); } }
  function fecha(volta) {
    if (!pop) return; pop.remove(); novoSel = false; if (veu) veu.remove(); pop = veu = null; sel = ''; bt.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', fora, true); document.removeEventListener('keydown', tecla, true); window.removeEventListener('resize', lugar);
    if (volta) bt.focus({ preventScroll: true });
  }
  function abre() {
    if (window.innerWidth <= 720) { veu = document.createElement('div'); veu.className = 'cq-veu'; document.body.appendChild(veu); }
    pop = document.createElement('div'); pop.className = 'cq-pop'; pop.id = o.id + '-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Escolher o tom no círculo de quintas');
    pop.innerHTML = '<div class="cq-h"><h3></h3><button type="button" class="cq-x" aria-label="Fechar">×</button></div><div class="cq-s"></div><p class="cq-l"><span>↻ sobe em quintas</span><span>↺ sobe em quartas</span></p><p class="cq-exp" aria-live="polite"></p><p class="cq-l cq-leg"></p>'; o.legenda.forEach(function (x) { var it = document.createElement('span'); if (x[0]) { var d = document.createElement('i'); d.style.background = x[0]; it.appendChild(d); } it.appendChild(document.createTextNode(x[1])); pop.lastChild.appendChild(it); }); expl = pop.querySelector('.cq-exp');
    tit = pop.querySelector('h3'); svgHost = pop.querySelector('.cq-s'); document.body.appendChild(pop);
    pop.querySelector('.cq-x').addEventListener('click', function () { fecha(true); });
    bt.setAttribute('aria-expanded', 'true'); desenha(); lugar();
    document.addEventListener('pointerdown', fora, true); document.addEventListener('keydown', tecla, true); window.addEventListener('resize', lugar);
    pop.tabIndex = -1; pop.focus({ preventScroll: true });
  }
  bt.addEventListener('click', function () { if (pop) fecha(false); else abre(); });
  function muda() { botao(); desenha(); }
  var espera = 0;
  function logo() { if (!espera) espera = requestAnimationFrame(function () { espera = 0; muda(); }); }
  new MutationObserver(logo).observe(fonte, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-pressed', 'class'] });
  new MutationObserver(logo).observe(seg, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-pressed', 'data-modo'] });
  new MutationObserver(function () { if (bar.hidden) fecha(false); }).observe(bar, { attributes: true, attributeFilter: ['hidden'] });
  botao();
  }
  circulo({
    id: 'cq-bt', seg: 'g-proot', fonte: 'p-cards', tela: 'p-bar', numeros: true,
    legenda: [['var(--cq-campo)', 'campo do tom'], ['', '1, 2, 3: ordem em que entram']],
    acordes: function (le) {
      var out = [];
      [].forEach.call(document.querySelectorAll('#p-cards button'), function (b) {
        var c = le(b.querySelector('.cn').textContent.trim()); if (!c) return;
        c.cor = COR[b.className] || '#14325c'; c.toca = b.getAttribute('aria-pressed') === 'true'; c.tonica = /^i(?![iv])/.test(b.querySelector('.rn').textContent.trim()); out.push(c);
      });
      return out;
    },
    menor: function (L) { return L.some(function (c) { return c.tonica; }); }
  });
  circulo({
    id: 'cq-cad', seg: 'g-cadkey', fonte: 'cad-board', tela: 'panel-cad', numeros: false,
    legenda: [['#0d7a68', 'repouso'], ['#955000', 'afasta'], ['#b0304c', 'tensão'], ['#6a4bb0', 'de fora'], ['var(--cq-campo)', 'campo do tom']],
    acordes: function (le, tom) {
      var out = [], min = document.getElementById('g-cadkey').dataset.modo === 'min';
      [].forEach.call(document.querySelectorAll('#cad-board .cs'), function (b) {
        var st = b.querySelector('strong'), c = st && le(st.textContent.trim().split('/')[0]); if (!c) return;
        var d = (c.pc - tom + 12) % 12, dentro = ((c.i - Q.indexOf(min ? (tom + 3) % 12 : tom) + 13) % 12) <= 2 || (min && d === 7 && !c.an);
        var f = (min ? [0, 3, 8] : [0, 4, 9]).indexOf(d) >= 0 ? 'fnT' : (min ? [2, 5] : [2, 5]).indexOf(d) >= 0 ? 'fnS' : 'fnD';
        c.cor = COR[dentro ? f : 'fora']; c.toca = b.classList.contains('on'); out.push(c);
      });
      return out;
    },
    menor: function () { return document.getElementById('g-cadkey').dataset.modo === 'min'; }
  });
})();

/* Progressões: tocar sem rolar a página. Espelha o botão de "Ouvir e praticar" (#p-play), que segue mandando. */
(function () {
  'use strict';
  var de = document.getElementById('p-play'), b = document.getElementById('p-toca'); if (!de || !b) return;
  function pinta() { var on = de.classList.contains('on'); b.innerHTML = on ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h3v12H8zM13.500 6h3v12h-3z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 5.500v13l10-6.500z"/></svg>'; b.setAttribute('aria-label', on ? 'Pausar a progressão' : 'Tocar a progressão'); }
  b.addEventListener('click', function () { de.click(); });
  new MutationObserver(pinta).observe(de, { attributes: true, attributeFilter: ['class'] }); pinta();
  /* com este play à vista, o player flutuante só cobriria o braço; ele volta quando a pessoa rola a página */
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { document.body.classList.toggle('p-toca-vista', es[es.length - 1].isIntersecting); }).observe(b);
})();
