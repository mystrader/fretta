(function () {
  var lb = document.getElementById('usr-lb'), btn = document.getElementById('usr-btn'), x = document.getElementById('usr-x'), t;
  if (!lb || !btn) return;
  /* ondas suaves ao redor da bola, uma vez só: espera o app carregar e a aba ficar visível (no celular o PWA abre sob a splash) */
  function ping() { btn.classList.add('ping'); setTimeout(function () { btn.classList.remove('ping'); }, 3200); }
  /* só dispara depois que a splash (#boot) sumiu, senão a onda roda escondida atrás dela */
  function afterBoot(cb) { var n = 0, iv = setInterval(function () { if (!document.getElementById('boot') || ++n > 100) { clearInterval(iv); cb(); } }, 100); }
  function arm() { if (document.hidden) { document.addEventListener('visibilitychange', function f() { if (!document.hidden) { document.removeEventListener('visibilitychange', f); arm(); } }); return; } afterBoot(function () { setTimeout(ping, 500); }); }
  function open() { clearTimeout(t); lb.hidden = false; requestAnimationFrame(function () { lb.classList.add('on'); x.focus(); }); btn.setAttribute('aria-expanded', 'true'); }
  function close() { var c0 = document.getElementById('usr-conf'), r0 = document.getElementById('usr-reset'); if (c0) c0.hidden = true; if (r0) r0.hidden = false; lb.classList.remove('on'); btn.setAttribute('aria-expanded', 'false'); t = setTimeout(function () { lb.hidden = true; }, 200); btn.focus(); }
  /* apagar planos e progresso: dois passos, com aviso */
  var rs = document.getElementById('usr-reset'), cf = document.getElementById('usr-conf');
  if (rs && cf) {
    rs.addEventListener('click', function () { cf.hidden = false; rs.hidden = true; document.getElementById('usr-no').focus(); });
    document.getElementById('usr-no').addEventListener('click', function () { cf.hidden = true; rs.hidden = false; rs.focus(); });
    document.getElementById('usr-yes').addEventListener('click', function () { try { localStorage.removeItem('fretta.plan'); } catch (e) { /* ok */ } location.reload(); });
  }
  /* backup: tudo que o Fretta guarda, menos o que só vale neste aparelho (ponte MCP, placa de som, MIDI) */
  (function () {
    var $ = function (id) { return document.getElementById(id); }, msg = $('usr-msg'), conf = $('usr-iconf'), file = $('usr-file'), pend = null;
    function vale(k) { return /^(fretta|caged)/.test(k) && !/^(fretta_mcp|fretta_ao|fretta_midi|fretta_tab|fretta-bt)/.test(k); }
    function say(t) { msg.textContent = t; msg.hidden = !t; }
    $('usr-exp').addEventListener('click', function () {
      try {
        var d = {}; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (vale(k)) d[k] = localStorage.getItem(k); }
        if (!Object.keys(d).length) { say('Ainda não há nada para salvar.'); return; }
        var nome = 'fretta-backup-' + new Date().toISOString().slice(0, 10) + '.json', txt = JSON.stringify({ fretta_backup: 1, data: d });
        var f = window.File ? new File([txt], nome, { type: 'application/json' }) : null;
        if (f && matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function () {}); say(''); return; }
        var u = URL.createObjectURL(new Blob([txt], { type: 'application/json' })), a = document.createElement('a');
        a.href = u; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
        say('Backup salvo: ' + nome);
      } catch (e) { say('Não foi possível gerar o backup aqui.'); }
    });
    $('usr-imp').addEventListener('click', function () { say(''); file.click(); });
    file.addEventListener('change', function () {
      var f = file.files && file.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var o = JSON.parse(String(rd.result)), d = o && o.fretta_backup === 1 && o.data; if (!d) throw new Error('x');
          pend = Object.keys(d).filter(function (k) { return vale(k) && typeof d[k] === 'string'; }).map(function (k) { return [k, d[k]]; });
          if (!pend.length) throw new Error('x');
          $('usr-iq').textContent = 'O que está no arquivo substitui o que está neste navegador.'; conf.hidden = false; $('usr-ino').focus();
        } catch (e) { say('Esse arquivo não é um backup do Fretta.'); }
        file.value = '';
      };
      rd.readAsText(f);
    });
    $('usr-ino').addEventListener('click', function () { conf.hidden = true; pend = null; });
    $('usr-iyes').addEventListener('click', function () {
      try { pend.forEach(function (p) { localStorage.setItem(p[0], p[1]); }); location.reload(); } catch (e) { say('Não foi possível restaurar: sem espaço no navegador.'); }
    });
  })();
  /* Claude: o login e a conexão ficam na ponte (FrettaAPI.bridge); aqui é só a tela */
  (function () {
    var $ = function (id) { return document.getElementById(id); }, br = window.FrettaAPI && window.FrettaAPI.bridge, bx = $('usr-claude');
    if (!br || !br.aoMudar) { bx.hidden = true; return; }
    var txt = $('usr-cl-t'), ent = $('usr-cl-in'), sai = $('usr-cl-out'), msg = $('usr-cl-m');
    br.aoMudar(function (st) {
      var nv = br.nuvem();
      bx.dataset.s = nv ? st : 'off';
      ent.hidden = nv; sai.hidden = !nv;
      txt.textContent = !nv ? 'Peça no Claude para tocar uma batida ou montar uma cadência, e o Fretta aberto aqui toca. O login é com o Google.'
        : st === 'on' ? 'Pronto. O que você pedir no Claude toca nesta aba.' : 'Conectando. Se demorar, confira a internet.';
      msg.textContent = st === 'login' ? 'Seu login venceu. Conecte de novo.' : ''; msg.hidden = st !== 'login';
    });
    ent.addEventListener('click', function () { var ok = br.entrar(); msg.textContent = ok ? '' : 'O navegador bloqueou a janela de login. Libere pop-ups para o Fretta e tente de novo.'; msg.hidden = ok; });
    sai.addEventListener('click', function () { br.sair(); ent.focus(); });
  })();
  btn.addEventListener('click', open); x.addEventListener('click', close);
  lb.addEventListener('pointerdown', function (e) { if (e.target === lb) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) close(); });
})();
