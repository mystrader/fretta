/* tela Início: continuar de onde parou, braço que toca e o mapa do que existe. Os dados vêm de Plan.inicio(); o som, de InicioBraco (app.js) */
(function () {
  var $ = function (id) { return document.getElementById(id); }, P = window.Plan, B = window.InicioBraco, LV = { 0: 'Meu plano', 1: 'Iniciante', 2: 'Intermediário', 3: 'Avançado' },
    FALA = { 1: 'Estou começando', 2: 'Já troco de acorde sem parar', 3: 'Quero improvisar' }, LISTA = '<path d="M4 5.500h12M4 10h12M4 14.500h8"/>', MAIS = '<path d="M4 6h8M4 10h6M4 14h4"/><path d="M15 5v6M12 8h6"/>',
    PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.500v11l9.500-5.500z"/></svg>', STOP = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="3" width="10" height="10" rx="1.500"/></svg>';
  if (!P || !P.inicio || !B) return;
  var mapa = null, cel = {}, tocando = false, tms = [], mq = matchMedia('(max-width: 720px)'), NOME = 'Ludwig';
  function h(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  /* título com o nome da pessoa destacado (cor em .hm-nome) */
  function tit(partes) { var e = h('h2', 'hm-tt'); partes.forEach(function (x) { e.appendChild(x === NOME ? h('span', 'hm-nome', x) : document.createTextNode(x)); }); return e; }
  function botao(txt, cls, fn, ic) {
    var b = h('button', cls); b.type = 'button';
    if (ic) b.innerHTML = '<svg class="bi" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">' + ic + '</svg>'; else b.appendChild(P.seta());
    b.appendChild(h('span', '', txt)); b.addEventListener('click', fn); return b;
  }
  function lvEl(lv) { var e = h('span', 'hm-lv', LV[lv]); e.dataset.lv = lv; return e; }

  /* ---- topo: continuar, ou por onde começar ---- */
  function topo(o) {
    var t = $('hm-txt'), n = $('hm-niv'), a = o.agora; t.textContent = ''; n.textContent = ''; n.hidden = !!a; $('hm-hero').classList.toggle('novo', !a);
    if (a) {
      t.appendChild(tit([NOME, ', continue de onde parou']));
      var l = h('p', 'hm-pl'); l.appendChild(lvEl(a.lv)); l.appendChild(h('b', '', a.t)); t.appendChild(l);
      var e = h('p', 'hm-et', 'Etapa ' + (a.i + 1) + ' de ' + a.n + ': '); e.appendChild(h('b', '', a.etapa)); t.appendChild(e); t.appendChild(h('p', 'hm-de', a.d));
      var m = h('div', 'hm-me'); m.setAttribute('role', 'img'); m.setAttribute('aria-label', a.feito.filter(Boolean).length + ' de ' + a.n + ' etapas feitas');
      a.feito.forEach(function (f, k) { m.appendChild(h('i', f ? 'f' : k === a.i ? 'a' : '')); }); t.appendChild(m);
      var ac = h('div', 'hm-ac'); ac.appendChild(botao('Continuar, ' + a.min + ' min', 'b prim', P.continuar)); ac.appendChild(botao('Ver o plano', 'b', P.roteiro, LISTA)); t.appendChild(ac);
      return;
    }
    t.appendChild(o.feitas ? tit(['Qual é o próximo plano, ', NOME, '?']) : h('h2', 'hm-tt', 'Por onde você quer começar?'));
    t.appendChild(h('p', 'hm-de', o.niveis.length ? 'Escolha o que mais parece com você. Cada etapa dura poucos minutos e abre a ferramenta certa.' : 'Você concluiu todos os planos. Dá para refazer qualquer um ou montar o seu.'));
    var ac2 = h('div', 'hm-ac'); ac2.appendChild(botao(o.temMeu ? 'Editar meu plano' : 'Montar meu plano', 'b', P.montar, MAIS)); ac2.appendChild(botao('Ver todos os planos', 'b', P.lista, LISTA)); t.appendChild(ac2);
    n.hidden = !o.niveis.length;
    o.niveis.forEach(function (x) {
      var b = h('button', 'hm-nv'); b.type = 'button'; b.dataset.lv = x.lv; var d = h('span', 'tx'); d.appendChild(h('small', '', LV[x.lv])); d.appendChild(h('b', '', FALA[x.lv])); d.appendChild(h('span', '', x.t)); d.appendChild(h('span', '', x.n + ' etapas, ' + x.min + ' min'));
      b.appendChild(d); b.appendChild(P.seta()); b.addEventListener('click', function () { P.abre(x.id); }); n.appendChild(b);
    });
  }
  function dias(o) {
    var d = $('hm-dias'); d.textContent = ''; d.hidden = !o.estudou; if (!o.estudou) return;
    d.appendChild(P.dias());
    var f = o.falta; if (f) { var p = h('p', '', 'Mais ' + f[0] + (f[0] === 1 ? ' dia' : ' dias') + ' e você ganha a conquista '); p.appendChild(h('b', '', f[1])); p.appendChild(document.createTextNode('.')); d.appendChild(p); }
    d.appendChild(botao('Ver conquistas', 'b', function () { P.lista(); var g = $('pl-g'); if (g) g.scrollIntoView({ block: 'center' }); }, '<path d="M6 4h8v4a4 4 0 0 1-8 0zM6 5.500H3.800v1.200A2.300 2.300 0 0 0 6 9M14 5.500h2.200v1.200A2.300 2.300 0 0 1 14 9M10 12v3M7 16h6"/>'));
  }

  /* ---- braço ---- */
  function braco(o) {
    var a = o.agora && o.agora.assunto; mapa = B.notas(a);
    $('hm-bt').textContent = (a ? (mapa.forma ? 'O acorde desta etapa: ' : 'A escala desta etapa: ') : 'Experimente: ') + mapa.nome;
    $('hm-dica').textContent = (mq.matches ? 'Toque' : 'Clique') + ' em qualquer casa para ouvir a nota.';
    var N = $('hm-neck'), de = 0, ate = 15, fs = mapa.l.map(function (x) { return x.f; }), lo = Math.min.apply(null, fs), hi = Math.max.apply(null, fs), m = {}, prim = null;
    /* no celular, só a região do desenho */
    if (mq.matches) { de = Math.max(0, Math.min(lo, 10)); ate = Math.max(de + 5, hi); if (hi - lo < 4 && de > 0) de--; }
    mapa.l.forEach(function (x) { m[x.s + '-' + x.f] = x; }); cel = {}; N.textContent = ''; N.style.setProperty('--n', ate - de + 1); N.dataset.de = de;
    for (var s = 1; s <= 6; s++) for (var f = de; f <= ate; f++) (function (s, f) {
      var x = m[s + '-' + f], b = h('button', 'hm-k' + (f === 0 ? ' z' : '')); b.type = 'button'; b.tabIndex = -1; b.dataset.s = s; b.dataset.f = f; b.style.setProperty('--w', (.8 + s * .28) + 'px');
      b.setAttribute('aria-label', B.nome(s, f) + ', corda ' + s + (f ? ', casa ' + f : ' solta')); var i = h('i', x ? 'dg-' + x.g : 'v', x ? x.lb.replace('b', '♭').replace('#', '♯') : ''); b.appendChild(i);
      if (x && (!prim || x.s > +prim.dataset.s)) prim = b; cel[s + '-' + f] = b; N.appendChild(b);
    })(s, f);
    for (var c = de; c <= ate; c++) { var k = h('span', 'hm-n', c && ([3, 5, 7, 9, 12, 15].indexOf(c) >= 0 || mq.matches) ? c : ''); k.setAttribute('aria-hidden', 'true'); N.appendChild(k); }
    if (prim) prim.tabIndex = 0;
    var L = $('hm-leg'), tem = {}; L.textContent = ''; mapa.l.forEach(function (x) { tem[x.g] = 1; });
    [['r', 'Tônica'], ['3', '3ª'], ['5', '5ª'], ['7', '7ª'], ['x', 'Outras']].forEach(function (x) { if (!tem[x[0]]) return; var e = h('span'); e.appendChild(h('i', 'dg-' + x[0])); e.appendChild(document.createTextNode(x[1])); L.appendChild(e); });
  }
  function acende(ks) { Object.keys(cel).forEach(function (k) { cel[k].classList.toggle('som', ks.indexOf(k) >= 0); }); }
  function rot() { var b = $('hm-play'); b.innerHTML = tocando ? STOP : PLAY; b.appendChild(h('span', '', tocando ? 'Parar' : mapa && mapa.forma ? 'Ouvir o acorde' : 'Ouvir a escala')); }
  function para(mudo) { tms.forEach(clearTimeout); tms = []; if (tocando && !mudo) B.para(); tocando = false; acende([]); rot(); }
  function toca(l, fim) {
    B.toca(l, function (atraso) {
      l.forEach(function (x, i) { var junto = mapa.forma && l.length > 1; tms.push(setTimeout(function () { acende(junto ? l.slice(0, i + 1).map(function (y) { return y[1] + '-' + y[2]; }) : [x[1] + '-' + x[2]]); }, (x[0] + atraso) * 1000)); });
      tms.push(setTimeout(function () { para(true); }, (l[l.length - 1][0] + atraso + fim) * 1000));
    });
  }
  $('hm-play').addEventListener('click', function () {
    if (tocando) { para(); return; } para(true); tocando = true; rot();
    var l = mapa.l.slice().sort(function (a, b) { return B.midi(a.s, a.f) - B.midi(b.s, b.f); }); toca(l.map(function (x, i) { return [i * (mapa.forma ? .09 : .32), x.s, x.f]; }), mapa.forma ? 1.6 : .6);
  });
  $('hm-neck').addEventListener('click', function (e) { var b = e.target.closest('.hm-k'); if (!b) return; para(); foca(b); toca([[0, +b.dataset.s, +b.dataset.f]], .7); });
  function foca(b) { var v = $('hm-neck').querySelector('.hm-k[tabindex="0"]'); if (v) v.tabIndex = -1; b.tabIndex = 0; }
  $('hm-neck').addEventListener('keydown', function (e) {
    var d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key], b = e.target.closest('.hm-k'); if (!d || !b) return;
    var n = cel[(+b.dataset.s + d[0]) + '-' + (+b.dataset.f + d[1])]; e.preventDefault(); e.stopPropagation(); if (n) { foca(n); n.focus(); }
  });

  /* ---- cartões: levam para a aba de mesmo nome, com o ícone dela ---- */
  [].forEach.call(document.querySelectorAll('#panel-home [data-ir]'), function (b) {
    var t = $('tab-' + b.dataset.ir), sv = t && t.querySelector('svg'); if (b.classList.contains('hm-l') && sv) { var w = h('i', 'hm-ic'); w.appendChild(sv.cloneNode(true)); b.insertBefore(w, b.firstChild); }
    b.addEventListener('click', function () { t.click(); window.scrollTo({ top: 0, behavior: 'auto' }); });
  });
  $('hm-clb').addEventListener('click', function () { $('cl-btn').click(); });
  $('tab-home').addEventListener('click', function () { window.FrettaAba('home'); });

  function pinta() { var o = P.inicio(); para(true); topo(o); dias(o); braco(o); rot(); $('hm-cl').hidden = $('cl-btn').hidden; }
  window.Inicio = { onTab: function (t) { if (t === 'home') pinta(); else if (tocando) para(); } };
  mq.addEventListener('change', function () { if (!$('panel-home').hidden) pinta(); });
  if (!$('panel-home').hidden) pinta();
})();
