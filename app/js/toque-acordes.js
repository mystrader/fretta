(function () {
  var $ = function (id) { return document.getElementById(id); };
  /* 1) tocar o acorde ao pressionar: um toque soa; em timbres sustentados, soltar para */
  var nm = $('c-name'), tn = $('c-tones');
  if (nm && window.FrettaTx) {
    [nm, tn].forEach(function (el) {
      if (!el) return; el.setAttribute('data-tap', '');
      var down = false;
      el.addEventListener('pointerdown', function (e) { if (e.button > 0) return; if (FrettaTx.chordDown()) { down = true; nm.classList.add('press'); tn.classList.add('press'); } });
      function up() { if (!down) return; down = false; nm.classList.remove('press'); tn.classList.remove('press'); FrettaTx.chordUp(); }
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', up);
    });
    nm.setAttribute('role', 'button'); nm.setAttribute('tabindex', '0'); nm.setAttribute('aria-label', 'Ouvir o acorde');
    nm.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); if (FrettaTx.chordDown()) nm.classList.add('press'); } });
    nm.addEventListener('keyup', function (e) { if (e.key === 'Enter' || e.key === ' ') { nm.classList.remove('press'); FrettaTx.chordUp(); } });
    var h = document.createElement('p'); h.className = 'tap-hint'; h.textContent = 'Toque no acorde para ouvir.';
    var go = document.querySelector('.chord .cbtns'); if (go) go.parentNode.insertBefore(h, go);
  }
  /* 2) botão central do menu: tocar, pausar e parar, ligado ao botão real de cada tela */
  var TX = { home: { b: 'hm-play' }, cad: { b: 'cad-play' }, prog: { b: 'p-play' }, met: { b: 'm-play' }, rit: { b: 'r-play' }, dru: { b: 'd-play' } };
  var S = '<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>'
    + '<svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>'
    + '<svg class="i-stop" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.4"/></svg>';
  var dock = document.querySelector('.mdock');
  var box = document.createElement('div'); box.className = 'mfw idle';
  var main = document.createElement('button'); main.type = 'button'; main.className = 'mfab'; main.innerHTML = S; main.setAttribute('aria-label', 'Tocar');
  var lab = document.createElement('span'); lab.className = 'mfl'; lab.textContent = 'Tocar';
  var stop = document.createElement('button'); stop.type = 'button'; stop.className = 'mfab-x'; stop.setAttribute('aria-label', 'Parar'); stop.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.4"/></svg>';
  box.appendChild(main); box.appendChild(lab); box.appendChild(stop);
  if (dock) dock.insertBefore(box, dock.children[2] || null);
  var paused = false, mo = null, held = false;
  function tab() { return document.body.getAttribute('data-tab'); }
  function cfg() { return TX[tab()]; }
  function btn() { var c = cfg(); return c ? $(c.b) : null; }
  function isPlaying(b) { return !!b && (b.classList.contains('on') || /^(parar|pausar)/i.test(b.textContent.trim())); }
  function sync() {
    var c = cfg(), b = btn(), chords = tab() === 'chords', ok = chords || (!!c && !!b), pl = false;
    if (c && b) { pl = isPlaying(b); if (pl) paused = false; }
    box.classList.toggle('idle', !ok); box.classList.toggle('on', pl);
    box.classList.toggle('xon', !!(c && c.pause && (pl || paused)));
    main.classList.toggle('is-playing', pl); main.classList.toggle('pausable', !!(c && c.pause));
    var t = pl ? (c.pause ? 'Pausar' : 'Parar') : 'Tocar';
    main.setAttribute('aria-label', chords ? 'Ouvir o acorde' : t); main.setAttribute('aria-disabled', String(!ok)); lab.textContent = t;
  }
  function chordOff() { if (!held) return; held = false; FrettaTx.chordUp(); }
  main.addEventListener('pointerdown', function (e) { if (e.button > 0 || tab() !== 'chords' || !window.FrettaTx) return; held = !!FrettaTx.chordDown(); });
  main.addEventListener('pointerup', chordOff); main.addEventListener('pointercancel', chordOff); main.addEventListener('pointerleave', chordOff);
  main.addEventListener('click', function (e) {
    if (tab() === 'chords') { if (e.detail === 0 && window.FrettaTx && FrettaTx.chordDown()) setTimeout(FrettaTx.chordUp, 350); return; }
    var c = cfg(), b = btn(); if (!c || !b) return;
    if (isPlaying(b)) {
      if (!c.pause) { b.click(); return; }
      paused = true; if (tab() === 'cad') FrettaTx.cadPause(); else FrettaTx.progPause();
    } else if (paused && tab() === 'cad') { paused = false; FrettaTx.cadResume(); }
    else { paused = false; b.click(); }
    sync();
  });
  stop.addEventListener('click', function () {
    var c = cfg(), b = btn(); if (!c || !b) return;
    if (tab() === 'prog') { FrettaTx.progStop(); paused = false; }
    else if (isPlaying(b)) b.click(); else paused = false;
    sync();
  });
  function bind() {
    if (mo) mo.disconnect(); var b = btn(); sync(); if (!b) return;
    mo = new MutationObserver(sync); mo.observe(b, { attributes: true, attributeFilter: ['class', 'aria-label'], childList: true, characterData: true, subtree: true });
  }
  var lastTab = tab(); new MutationObserver(function () { if (tab() === lastTab) return; lastTab = tab(); paused = false; bind(); }).observe(document.body, { attributes: true, attributeFilter: ['data-tab'] });
  bind();
})();
