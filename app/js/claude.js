/* botão Claude do topo e o painel de conexão. O login e a conexão ficam na ponte (FrettaAPI.bridge); aqui é só a tela */
(function () {
  var $ = function (id) { return document.getElementById(id); }, br = window.FrettaAPI && window.FrettaAPI.bridge;
  var btn = $('cl-btn'), lb = $('cl-lb'), card = lb.querySelector('.cl-card'), x = $('cl-x'), st = $('cl-st'), msg = $('cl-msg'), ent = $('cl-in'), sai = $('cl-out'), end = $('cl-end'), aq = $('cl-aqui'), pds = [].slice.call(lb.querySelectorAll('.cl-pd')), t;
  if (!br || !br.aoMudar) { btn.hidden = true; return; }
  function diz(m) { msg.textContent = m; msg.hidden = !m; }
  function open() { clearTimeout(t); lb.hidden = false; card.scrollTop = 0; requestAnimationFrame(function () { lb.classList.add('on'); (ent.hidden ? x : ent).focus({ preventScroll: true }); }); btn.setAttribute('aria-expanded', 'true'); }
  function close() { if (lb.hidden) return; lb.classList.remove('on'); btn.setAttribute('aria-expanded', 'false'); t = setTimeout(function () { lb.hidden = true; }, 240); btn.focus({ preventScroll: true }); }
  $('cl-url').textContent = br.endereco;
  /* link oficial do Claude: abre a tela de conector personalizado já preenchida */
  $('cl-add').href = 'https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Fretta&connectorUrl=' + encodeURIComponent(br.endereco);
  br.aoMudar(function (s) {
    var nv = br.nuvem(), on = nv && s === 'on', venceu = s === 'login', u = on && br.uso(), fora = !!u && !u.aqui, onde = fora ? (u.nome === 'outra aba' ? 'em outra aba' : 'no aparelho ' + u.nome) : '';
    btn.dataset.s = fora ? 'fora' : on ? 'on' : (nv || venceu) ? 'wait' : 'off';
    btn.setAttribute('aria-label', fora ? 'Claude: tocando ' + onde : on ? 'Claude: conectado' : venceu ? 'Claude: login vencido' : nv ? 'Claude: conectando' : 'Claude: conectar');
    st.dataset.s = btn.dataset.s;
    st.textContent = fora ? 'Conectado, mas o som está saindo ' + onde + '.' : on ? (u && u.outros.length ? 'O som sai neste aparelho. O Fretta também está aberto em: ' + u.outros.join(', ') + '.' : 'Conectado. O que você pedir no Claude toca nesta aba.') : nv ? 'Conectando. Se demorar, confira a internet.'
      : venceu ? 'Seu login venceu. Conecte de novo.' : 'Conecte sua conta e use o Claude, no celular ou no computador, para tocar o Fretta aberto aqui. O login é com o Google.';
    ent.hidden = nv; sai.hidden = !nv; end.hidden = !on;
    if (!fora && document.activeElement === aq) x.focus();
    aq.hidden = !fora;
    pds.forEach(function (b) { b.disabled = !on; });
    if (nv) diz('');
  });
  btn.addEventListener('click', open); x.addEventListener('click', close);
  lb.addEventListener('pointerdown', function (e) { if (e.target === lb) close(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab') return;
    var f = [].filter.call(card.querySelectorAll('button:not(:disabled), a[href], summary'), function (b) { return b.offsetParent; }), a = f[0], z = f[f.length - 1];   /* o foco não sai do painel */
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  ent.addEventListener('click', function () { diz(br.entrar() ? '' : 'O navegador bloqueou a janela de login. Libere pop-ups para o Fretta e tente de novo.'); });
  aq.addEventListener('click', function () { br.usarAqui(); });
  sai.addEventListener('click', function () { br.sair(); ent.focus(); });
  function copia(txt, rot, sel) {
    var antes = rot.dataset.t || (rot.dataset.t = rot.textContent);
    function fim(ok) {
      if (!ok) return getSelection().selectAllChildren(sel);   /* sem permissão: deixa selecionado */
      rot.textContent = 'Copiado'; clearTimeout(rot._t); rot._t = setTimeout(function () { rot.textContent = antes; }, 1500);
    }
    try { navigator.clipboard.writeText(txt).then(function () { fim(true); }, function () { fim(false); }); } catch (e) { fim(false); }
  }
  $('cl-copy').addEventListener('click', function () { copia(br.endereco, this.querySelector('span'), $('cl-url')); });
  pds.forEach(function (b) { var sp = b.querySelector('span'), txt = sp.textContent; b.addEventListener('click', function () { copia(txt, sp, sp); }); });
  if (window.frettaSwipe) window.frettaSwipe(card, { scrim: lb, mq: '(max-width: 720px)', close: close });
})();
