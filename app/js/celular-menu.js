/* celular: menu embaixo + braço centralizado nas notas do acorde */
(function () {
  var mq = matchMedia('(max-width: 720px)');
  var MAIN = [['tab-chords', 'Acordes'], ['tab-scales', 'Escalas'], ['tab-cad', 'Cadências']];
  var dock = document.createElement('nav'); dock.className = 'mdock'; dock.setAttribute('aria-label', 'Módulos');
  var scrim = document.createElement('div'); scrim.className = 'mscrim'; scrim.hidden = true;
  var sheet = document.createElement('div'); sheet.className = 'msheet'; sheet.hidden = true; sheet.setAttribute('role', 'menu');
  var more;
  function ico(id) { var t = document.getElementById(id), v = t && t.querySelector('svg'); return v ? v.outerHTML : ''; }
  function tab(id) { return document.getElementById(id); }
  MAIN.forEach(function (m) {
    var b = document.createElement('button'); b.type = 'button'; b.dataset.t = m[0];
    b.innerHTML = ico(m[0]) + '<span>' + m[1] + '</span>';
    b.addEventListener('click', function () { close(); var t = tab(m[0]); if (t) t.click(); });
    dock.appendChild(b);
  });
  more = document.createElement('button'); more.type = 'button'; more.setAttribute('aria-haspopup', 'true'); more.setAttribute('aria-expanded', 'false');
  more.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg><span>Mais</span>';
  dock.appendChild(more);
  function close() { sheet.hidden = true; scrim.hidden = true; more.setAttribute('aria-expanded', 'false'); }
  function lab(t) { var s = ''; (function walk(n) { [].forEach.call(n.childNodes, function (c) { if (c.nodeType === 3) s += c.textContent; else if (c.nodeType === 1 && c.tagName !== 'SVG' && c.tagName !== 'SMALL' && !c.classList.contains('nw') && !c.classList.contains('upd')) walk(c); }); })(t.querySelector('span') || t); return s.trim(); }
  function item(t) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem');
    if (t.getAttribute('aria-selected') === 'true') b.className = 'on';
    b.innerHTML = (t.querySelector('svg') ? t.querySelector('svg').outerHTML : '') + '<span class="nh"></span>';
    var sp = b.lastChild; sp.textContent = lab(t);
    var nw = t.querySelector('em.nw, em.upd'); if (nw) sp.appendChild(nw.cloneNode(true));
    b.addEventListener('click', function () { close(); t.click(); });
    return b;
  }
  function open() {
    sheet.textContent = '';
    var mx = document.createElement('button'); mx.type = 'button'; mx.className = 'mx'; mx.setAttribute('aria-label', 'Fechar menu'); mx.addEventListener('click', close); sheet.appendChild(mx);
    var skip = function (t) { return MAIN.some(function (m) { return m[0] === t.id; }) || t.id === 'tab-train'; };
    [].forEach.call(document.querySelectorAll('.top .tabs > [role="tab"]'), function (t) { if (!skip(t)) sheet.appendChild(item(t)); });
    var tm = document.querySelectorAll('.top .tabs .tmenu [role="menuitem"]');
    if (tm.length) {
      var h = document.createElement('p'); h.className = 'msh'; h.textContent = 'Treino'; sheet.appendChild(h);
      [].forEach.call(tm, function (t) { if (!skip(t)) sheet.appendChild(item(t)); });
    }
    sheet.hidden = false; scrim.hidden = false; more.setAttribute('aria-expanded', 'true');
  }
  more.addEventListener('click', function () { sheet.hidden ? open() : close(); });
  scrim.addEventListener('click', close);
  addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  document.body.appendChild(scrim); document.body.appendChild(sheet); document.body.appendChild(dock);
  function sync() {
    var other = false;
    [].forEach.call(document.querySelectorAll('.top .tabs [role="tab"], .top .tabs [role="menuitem"]'), function (t) {
      var on = t.getAttribute('aria-selected') === 'true', m = MAIN.some(function (x) { return x[0] === t.id; });
      if (on && !m && t.id !== 'tab-train') other = true;
    });
    [].forEach.call(dock.querySelectorAll('button[data-t]'), function (b) { var t = tab(b.dataset.t); b.classList.toggle('on', !!t && t.getAttribute('aria-selected') === 'true'); });
    more.classList.toggle('on', other);
  }
  var tabsEl = document.querySelector('.top .tabs');
  if (tabsEl) new MutationObserver(sync).observe(tabsEl, { attributes: true, attributeFilter: ['aria-selected'], subtree: true });
  sync();

  /* braço: no celular, rola até as notas do acorde em vez de mostrar o braço inteiro */
  var sc = document.querySelector('.neck-scroll'), neck = document.getElementById('neck'), touched = 0, tm = 0;
  if (!sc || !neck) return;
  ['touchstart', 'pointerdown', 'wheel'].forEach(function (ev) { sc.addEventListener(ev, function () { touched = Date.now(); }, { passive: true }); });
  function center() {
    if (!mq.matches || Date.now() - touched < 4000 || !sc.clientWidth) return;
    var sel = neck.querySelectorAll('g.pos.sel'); if (!sel.length) return;
    var L = 1e9, R = -1e9, r0 = sc.getBoundingClientRect();
    [].forEach.call(sel, function (g) { var r = g.getBoundingClientRect(); L = Math.min(L, r.left); R = Math.max(R, r.right); });
    var mid = (L + R) / 2 - r0.left + sc.scrollLeft;
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    sc.scrollTo({ left: Math.max(0, mid - sc.clientWidth / 2), behavior: calm ? 'auto' : 'smooth' });
  }
  new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(center, 140); }).observe(neck, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(center, 200); });
})();
