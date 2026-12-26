(function () {
  var $ = function (id) { return document.getElementById(id); };
  var mob = function () { return window.innerWidth <= 720; };
  var CH = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="%d"/></svg>';
  /* 1) braço em tela cheia */
  (function () {
    var stage = document.querySelector('.stage'), ph = $('stage-ph'); if (!stage || !ph) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'neck-fs'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'Braço em tela cheia');
    b.innerHTML = '<svg class="i-e" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 8V4h4M16 8V4h-4M4 12v4h4M16 12v4h-4"/></svg><svg class="i-x" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg>';
    stage.appendChild(b);
    var full = false, was = false, api = false, raf = 0;
    function pos() {
      raf = 0; if (full || !mob()) return;
      if (stage.classList.contains('stuck')) { stage.style.setProperty('--fsb', '6px'); return; }
      var n = $('neck'); if (!n) return; var r = n.getBoundingClientRect(), s = stage.getBoundingClientRect();
      stage.style.setProperty('--fsb', Math.max(6, r.top - s.top + 8) + 'px');
    }
    function sched() { if (!raf) raf = requestAnimationFrame(pos); }
    addEventListener('scroll', sched, { passive: true }); addEventListener('resize', sched);
    if (window.ResizeObserver) new ResizeObserver(sched).observe(stage);
    new MutationObserver(sched).observe(stage, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(sched).observe(document.body, { attributes: true, attributeFilter: ['data-tab'] });
    sched();
    function enter() {
      if (full) return; was = stage.classList.contains('stuck');
      if (!was) { ph.style.height = stage.offsetHeight + 'px'; stage.classList.add('stuck'); }
      full = true; document.body.classList.add('neck-full'); b.setAttribute('aria-pressed', 'true'); b.setAttribute('aria-label', 'Sair da tela cheia');
      var el = document.documentElement;
      if (el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).then(function () { api = true; try { screen.orientation.lock('landscape').catch(function () { /* ok */ }); } catch (e) { /* ok */ } }).catch(function () { /* ok */ });
    }
    function leave() {
      if (!full) return; full = false; document.body.classList.remove('neck-full'); b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'Braço em tela cheia');
      if (!was) { stage.classList.remove('stuck'); stage.style.left = stage.style.width = ''; ph.style.height = '0'; }
      if (api) { api = false; try { if (document.fullscreenElement) document.exitFullscreen().catch(function () { /* ok */ }); screen.orientation.unlock(); } catch (e) { /* ok */ } }
      window.dispatchEvent(new Event('scroll')); sched();
    }
    b.addEventListener('click', function () { if (full) leave(); else enter(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && full) leave(); });
    document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && api && full) { api = false; leave(); } });
    window.FrettaNeckFull = { enter: enter, leave: leave, on: function () { return full; } };
  })();

  /* 2) linhas roláveis: máscara nas bordas e setas nas abas */
  (function () {
    var ARW = { p: '<i><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5"/></svg></i>', n: '<i><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg></i>' };
    function hs(el, arrows) {
      if (el._hs) return; el._hs = 1;
      function upd() {
        var max = el.scrollWidth - el.clientWidth, x = el.scrollLeft, L = x > 4, R = x < max - 4;
        el.classList.toggle('hsm', !arrows && max > 4); el.classList.toggle('hs-l', L); el.classList.toggle('hs-r', R);
        el.style.setProperty('--fl', L ? '28px' : '0px'); el.style.setProperty('--fr', R ? '28px' : '0px');
      }
      if (arrows) ['p', 'n'].forEach(function (k) {
        var a = document.createElement('span'); a.className = 'hs-a ' + k; a.setAttribute('aria-hidden', 'true'); a.innerHTML = ARW[k];
        a.firstChild.addEventListener('click', function (e) { e.stopPropagation(); el.scrollBy({ left: (k === 'p' ? -1 : 1) * el.clientWidth * 0.7, behavior: 'smooth' }); });
        if (k === 'p') el.insertBefore(a, el.firstChild); else el.appendChild(a);
      });
      el.addEventListener('scroll', upd, { passive: true });
      if (window.ResizeObserver) new ResizeObserver(upd).observe(el);
      new MutationObserver(upd).observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
      if (arrows) el.addEventListener('click', function (e) { var t = e.target.closest('.qtab, [role="tab"]'); if (t && el.contains(t)) setTimeout(function () { try { t.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } catch (x) { /* ok */ } }, 40); });
      upd();
    }
    function scan() {
      document.querySelectorAll('.qtabs').forEach(function (e) { hs(e, true); });
      document.querySelectorAll('.seg, .kview, .cad-pre, #panel-cad .cad-tools').forEach(function (e) { hs(e, false); });
    }
    var tm = 0; scan();
    new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(scan, 120); }).observe(document.body, { childList: true, subtree: true });
  })();

  /* 3) o menu de baixo some ao rolar para baixo e volta ao rolar para cima */
  (function () {
    var dock = document.querySelector('.mdock'); if (!dock) return;
    var tab = document.createElement('button'); tab.type = 'button'; tab.className = 'mdock-tab'; tab.setAttribute('aria-label', 'Mostrar o menu'); document.body.appendChild(tab);
    var last = window.pageYOffset, off = false;
    function set(v) { if (v === off) return; off = v; document.body.classList.toggle('dock-off', v); dock.inert = v; }
    function chk() {
      var y = window.pageYOffset, d = y - last;
      if (!mob() || document.body.dataset.tab === 'dru' || document.body.classList.contains('neck-full') || document.querySelector('.msheet:not([hidden])')) { set(false); last = y; return; }   // na Bateria o Tocar mora aqui: não esconde
      var bottom = y + window.innerHeight >= document.documentElement.scrollHeight - 6;
      if (y < 120 || bottom) set(false); else if (Math.abs(d) > 8) set(d > 0);
      if (Math.abs(d) > 8) last = y;
    }
    addEventListener('scroll', chk, { passive: true });
    tab.addEventListener('click', function () { set(false); });
    new MutationObserver(function () { set(false); last = window.pageYOffset; }).observe(document.body, { attributes: true, attributeFilter: ['data-tab'] });
    addEventListener('resize', function () { if (!mob()) set(false); });
  })();

  /* 4) cadências: ver a cadência inteira de uma vez */
  (function () {
    var P = $('panel-cad'), tools = P && P.querySelector('.cad-tools'); if (!tools) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'b ico'; b.id = 'cad-all'; b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="3" y="3" width="6" height="6" rx="1.6"/><rect x="11" y="3" width="6" height="6" rx="1.6"/><rect x="3" y="11" width="6" height="6" rx="1.6"/><rect x="11" y="11" width="6" height="6" rx="1.6"/></svg>';
    tools.insertBefore(b, tools.firstChild);
    function set(v, keep) {
      P.classList.toggle('cad-all', v); b.setAttribute('aria-pressed', String(v));
      var t = v ? 'Ver em sequência' : 'Ver a cadência inteira'; b.setAttribute('aria-label', t); b.title = t;
      if (!keep) try { localStorage.setItem('fretta.cadall', v ? '1' : '0'); } catch (e) { /* ok */ }
    }
    b.addEventListener('click', function () { set(!P.classList.contains('cad-all')); });
    try { set(localStorage.getItem('fretta.cadall') === '1', true); } catch (e) { set(false, true); }
  })();
  /* 5) ferramentas do cabeçalho agrupadas: um botão abre a linha de ajustes */
  (function () {
    var t = document.querySelector('.tools'); if (!t) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'tools-tg'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Ajustes: tema, metrônomo, som e fonte');
    b.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6h9M16 6h1M3 14h1M8 14h9"/><circle cx="14" cy="6" r="2"/><circle cx="6" cy="14" r="2"/></svg>';
    t.appendChild(b);
    function set(v) { t.classList.toggle('tg-open', v); b.setAttribute('aria-expanded', String(v)); }
    b.addEventListener('click', function () { set(!t.classList.contains('tg-open')); });
    new MutationObserver(function () { set(false); }).observe(document.body, { attributes: true, attributeFilter: ['data-tab'] });
  })();
})();
