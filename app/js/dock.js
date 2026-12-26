(function () {
  var $ = function (id) { return document.getElementById(id); };
  var TX = { cad: ['cad-play', 'Cadência'], prog: ['p-play', 'Progressão'], met: ['m-play', 'Metrônomo'], rit: ['r-play', 'Ritmo'], dru: ['d-play', 'Bateria'] };
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
  var STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.4"/></svg>';
  var el = document.createElement('div'); el.className = 'fdk'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Tocando agora');
  el.innerHTML = '<div class="fdk-what"><div class="fdk-t"></div><div class="fdk-chips"></div><div class="fdk-beats" aria-hidden="true"></div></div><div class="fdk-tip"></div><button type="button" class="fdk-play"></button><button type="button" class="fdk-x" aria-label="Fechar">×</button>';
  document.body.appendChild(el);
  var play = el.querySelector('.fdk-play'), tit = el.querySelector('.fdk-t'), chips = el.querySelector('.fdk-chips'), beats = el.querySelector('.fdk-beats'), tip = el.querySelector('.fdk-tip');
  var src = null, last = {}, wide = window.matchMedia('(min-width: 901px)');
  function txt(n) { return n ? n.textContent.trim() : ''; }
  function playing(b) { return !!b && (b.classList.contains('on') || /^(parar|pausar)/i.test(b.textContent.trim())); }
  function chip(sym, sub, now) { return { s: sym, r: sub, n: now }; }
  /* o que mostrar, lido da própria tela */
  function ler() {
    var d = { t: '', c: [], b: [], tip: [] };
    if (src.base) {
      var btn = document.querySelector('button.pl-base[data-base="' + src.base + '"]');
      if (btn) { d.c = [].map.call(btn.querySelectorAll('.bn'), function (x) { return chip(x.textContent, '', x.classList.contains('agora')); }); src.chips = d.c; src.sobre = btn.title; } else d.c = src.chips || [];
      var tb = document.body.getAttribute('data-tab'), bx = tb === 'cs' ? '#k-study' : tb === 'arp' ? '#a-study' : '#mode-bar', ttl = document.querySelector('#mode-bar .mbar-ttl'), cor = document.querySelector(bx + ' .mbar-key span'), ton = document.querySelector(bx + ' .mbar-passos b');
      if ((tb === 'cs' || tb === 'arp') && src.base === 'cs') { src.t = 'Base de ' + document.querySelector(bx).dataset.chord; src.tip = [['Descanse no ', txt(ton)], [txt(cor), '']]; }
      if (ttl && document.body.getAttribute('data-tab') === 'scales') { src.t = 'Base para o som ' + txt(ttl).replace(/^Para ouvir o som /, ''); src.tip = [['Descanse no ', txt(ton)], [txt(cor), '']]; }
      d.t = (src.t || 'Base de estudo') + ' \u00b7 ' + PlanBase.som(); d.tip = src.tip || [];
      return d;
    }
    var c = TX[src.tab]; d.t = c[1];
    if (src.tab === 'cad') {
      var cs = [].slice.call(document.querySelectorAll('#cad-board .cs')), a = document.querySelector('#cad-board .cs.on') || document.querySelector('#cad-board .cs.sel') || cs[0];
      if (a) {
        var i = +a.dataset.i, nx = cs.filter(function (x) { return +x.dataset.i === i + 1; })[0] || cs[0];
        d.c = [chip(txt(a.querySelector('strong')), 'agora · ' + txt(a.querySelector('.rn')), true), chip(txt(nx.querySelector('strong')), 'depois · ' + txt(nx.querySelector('.rn')), false)];
      }
      d.b = [].map.call(document.querySelectorAll('#cad-board .cb.cur .tks i'), function (x) { return x.classList.contains('on'); });
    } else if (src.tab === 'prog') {
      var ps = [].slice.call(document.querySelectorAll('#p-cards button')), k = 0; ps.forEach(function (x, j) { if (x.getAttribute('aria-pressed') === 'true') k = j; });
      if (ps.length) d.c = [ps[k], ps[(k + 1) % ps.length]].map(function (x, j) { return chip(txt(x.querySelector('.cn')), (j ? 'depois · ' : 'agora · ') + txt(x.querySelector('.rn span')), !j); });
    } else {
      var nome = txt($(src.tab === 'met' ? 'm-name' : src.tab === 'rit' ? 'r-name' : 'd-name')), bpm = txt($(src.tab === 'met' ? 'm-bpm' : src.tab === 'rit' ? 'r-bpm' : 'd-bpm'));
      d.c = [chip(bpm + ' BPM', nome, true)];
      if (src.tab === 'met') d.b = [].map.call(document.querySelectorAll('#m-dots .bt i'), function (x) { return x.classList.contains('on'); });
      if (src.tab === 'rit') d.tip = [[txt($('r-tip')), '']];
      if (src.tab === 'dru') d.tip = [[txt($('d-tip')), '']];
    }
    return d;
  }
  function put(node, key, val, fn) { if (last[key] === val) return; last[key] = val; fn(node); }
  function mk(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function fechar() { src = null; el.classList.remove('on'); document.body.classList.remove('fdk-on'); }
  function tick() {
    if (!wide.matches) { if (src) fechar(); return; }
    var tab = document.body.getAttribute('data-tab'), bk = window.PlanBase && PlanBase.playing(), c = TX[tab];
    if (bk) { if (!src || src.base !== bk) { src = { base: bk, tab: tab }; last = {}; } }
    else if (c && playing($(c[0]))) { if (!src || src.base || src.tab !== tab) { src = { tab: tab }; last = {}; } }
    if (src && src.tab !== tab) fechar();
    if (!src) return;
    var on = src.base ? bk === src.base : playing($(TX[src.tab][0])), d = ler();
    el.classList.add('on'); document.body.classList.add('fdk-on');
    var pb = $('pl-bar'); el.style.setProperty('--fdk-b', (pb && !pb.hidden && pb.offsetHeight && getComputedStyle(pb).position === 'fixed' ? innerHeight - pb.getBoundingClientRect().top + 10 : 16) + 'px');
    put(play, 'p', String(on), function (n) { n.innerHTML = on ? STOP : PLAY; n.setAttribute('aria-label', on ? (src.tab === 'prog' && !src.base ? 'Pausar' : 'Parar') : 'Tocar'); });
    put(tit, 't', d.t, function (n) { n.textContent = d.t; });
    put(chips, 'c', JSON.stringify(d.c), function (n) { n.textContent = ''; d.c.forEach(function (x) { var e = mk('span', 'fdk-c' + (x.n ? ' agora' : '')); var u = / BPM$/.test(x.s), nb = mk('b', '', u ? x.s.slice(0, -4) : x.s); if (u) nb.appendChild(mk('span', '', ' BPM')); e.appendChild(nb); if (x.r) e.appendChild(mk('small', '', x.r)); n.appendChild(e); }); });
    put(beats, 'b', d.b.join(), function (n) { n.textContent = ''; d.b.forEach(function (v) { n.appendChild(mk('i', v ? 'on' : '')); }); });
    put(tip, 'd', JSON.stringify(d.tip), function (n) { n.textContent = ''; d.tip.forEach(function (x, i) { if (!x[0]) return; var e = mk(i ? 'span' : 'div', '', ''); if (window.frettaKw && !x[1]) frettaKw(e, x[0]); else e.textContent = x[0]; if (x[1]) e.appendChild(mk('b', '', x[1])); n.appendChild(e); }); });
  }
  play.addEventListener('click', function () {
    if (!src) return;
    if (src.base) { var k = src.base.split(':'); if (PlanBase.playing() === src.base) PlanBase.stop(); else PlanBase.btn(k[0], +k[1] || 0).click(); }
    else $(TX[src.tab][0]).click();
    tick();
  });
  el.querySelector('.fdk-x').addEventListener('click', function () {
    if (src) { if (src.base) PlanBase.stop(); else { var b = $(TX[src.tab][0]); if (playing(b)) b.click(); } }
    fechar();
  });
  setInterval(tick, 80);
})();
