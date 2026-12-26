(function () {
  var P = document.getElementById('panel-cad'); if (!P) return;
  var $ = function (id) { return document.getElementById(id); };
  var rows = P.querySelectorAll(':scope > .row'), tom = rows[0], pre = rows[1], cmp = rows[2];
  var tp = P.querySelector('.cad-tp'), ed = P.querySelector('.cad-ed'), sug = $('cad-sug');
  if (!tom || !pre || !cmp || !tp || !ed || !sug) return;
  var wide = window.innerWidth > 720;
  function fold(title, sub, nodes, cls) {
    var d = document.createElement('details'); d.className = 'cad-fold ' + cls; if (wide) d.open = true;
    var s = document.createElement('summary'); s.appendChild(document.createTextNode(title));
    if (sub) { var sm = document.createElement('small'); sm.textContent = sub; s.firstChild.after(sm); }
    d.appendChild(s); var b = document.createElement('div'); b.className = 'fb'; nodes.forEach(function (n) { b.appendChild(n); }); d.appendChild(b); return d;
  }
  var set = document.createElement('div'); set.className = 'cad-set'; set.appendChild(tom); set.appendChild(cmp);
  var pd = fold('Começar de uma cadência pronta', '', [pre], 'cad-prd');
  var ctp = tp.querySelector('.ctp'); ctp.removeAttribute('aria-labelledby'); ctp.setAttribute('aria-label', 'Ritmo, bateria e som');
  var cd = fold('Ritmo, bateria e som', '', [ctp], 'cad-cfgd');
  tp.remove();
  ed.querySelector('.cad-edh').after(sug);
  var sheet = document.createElement('div'); sheet.className = 'cad-sheet';
  var grip = document.createElement('button'); grip.type = 'button'; grip.className = 'cad-grip'; grip.setAttribute('aria-expanded', 'false'); grip.setAttribute('aria-label', 'Mostrar mais ajustes do acorde');
  var body = document.createElement('div'); body.className = 'cad-sh-body';
  body.appendChild(ed); body.appendChild(set); body.appendChild(pd); body.appendChild(cd);
  var shx = document.createElement('button'); shx.type = 'button'; shx.className = 'cad-shx mx'; shx.setAttribute('aria-label', 'Fechar ajustes');
  shx.addEventListener('click', function () { set_(false); });
  sheet.appendChild(grip); sheet.appendChild(body); sheet.appendChild(shx);
  P.appendChild(sheet);

  /* gaveta: arrastar a alça para cima abre, para baixo recolhe; toque alterna */
  var PEEK = 196, y0 = 0, h0 = 0, t0 = 0, moved = false, drag = false, isOpen = false;
  function openH() { return Math.round(Math.min(window.innerHeight * 0.62, window.innerHeight - 190)); }
  function set_(open) {
    isOpen = open; sheet.classList.toggle('open', open); grip.setAttribute('aria-expanded', String(open));
    grip.setAttribute('aria-label', open ? 'Recolher ajustes' : 'Mostrar mais ajustes do acorde');
    sheet.style.setProperty('--sh', (open ? openH() : PEEK) + 'px'); if (!open) body.scrollTop = 0;
  }
  var edh = ed.querySelector('.cad-edh'), hot = [grip, edh];
  function dn(e) {
    if (e.button > 0 || window.innerWidth > 720) return;
    drag = true; moved = false; y0 = e.clientY; t0 = e.timeStamp; h0 = sheet.getBoundingClientRect().height;
    sheet.classList.add('drag'); try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
  }
  hot.forEach(function (el) { el.addEventListener('pointerdown', dn); });
  function mv(e) {
    if (!drag) return; var dy = y0 - e.clientY; if (Math.abs(dy) > 4) moved = true;
    var h = Math.max(PEEK, Math.min(openH(), h0 + dy)); sheet.style.setProperty('--sh', h + 'px');
  }
  hot.forEach(function (el) { el.addEventListener('pointermove', mv); });
  function end(e) {
    if (!drag) return; drag = false; sheet.classList.remove('drag');
    var dy = y0 - e.clientY, v = dy / Math.max(1, e.timeStamp - t0);
    if (!moved) { set_(!isOpen); return; }
    var h = h0 + dy; set_(v > 0.35 ? true : v < -0.35 ? false : h > (PEEK + openH()) / 2);
  }
  hot.forEach(function (el) { el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); });
  grip.addEventListener('keydown', function (e) { if (e.key === 'ArrowUp') { set_(true); e.preventDefault(); } else if (e.key === 'ArrowDown') { set_(false); e.preventDefault(); } });
  /* escolher um acorde na sequência recolhe a gaveta para a sequência continuar à vista */
  $('cad-board').addEventListener('click', function () { if (isOpen && window.innerWidth <= 720) set_(false); });
  set_(false);
  window.addEventListener('resize', function () { set_(isOpen && window.innerWidth <= 720); });
})();
