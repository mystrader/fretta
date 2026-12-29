/* Voz: grava o microfone e transforma o canto em notas, sem tocar na tela. As contas rodam também no Node (tools/teste-voz.mjs). */
(function (raiz) {
  var PASSO = 0.01, JANELA = 2048, QMIN = 0.75;
  var MMIN = 36, MMAX = 90;                     /* o yin lê de 68 a 1.400 Hz: notas 37 a 89 */
  var VOL_MIN = 0.003, VOL_REL = 0.1;           /* silêncio: abaixo do maior entre os dois (o segundo, sobre o percentil 90) */
  var C_LONGE = 2, C_SEM = 0.6, C_SIL = 0.9, C_TROCA = 6;
  var VALE = 0.5, VALE_LADO = 12, VALE_MIN = 6; /* nota repetida, em leituras */
  var DUR_MIN = 0.08;

  /* A leitura número k, ou null depois do fim */
  function leitor(x, sr, yin) {
    var jan = new Float32Array(JANELA), meia = JANELA >> 1, lado = Math.round(sr * 0.01);
    return function (k) {
      var c = Math.round(k * PASSO * sr), i, a, b, s = 0, r;
      if (c >= x.length) return null;
      /* nas pontas, completa a janela com silêncio */
      for (i = 0; i < JANELA; i++) { a = c - meia + i; jan[i] = a >= 0 && a < x.length ? x[a] : 0; }
      a = Math.max(0, c - lado); b = Math.min(x.length, c + lado);
      for (i = a; i < b; i++) s += x[i] * x[i];
      r = yin(jan, sr);
      return { t: c / sr, m: r.hz > 0 && r.q > QMIN ? 69 + 12 * Math.log(r.hz / 440) / Math.LN2 : null, v: Math.sqrt(s / (b - a)) };
    };
  }

  /** Uma leitura a cada 10 ms: [{ t, m, v }]. t = centro da janela, em segundos; m = altura MIDI com decimais, ou null; v = volume. */
  function trilha(x, sr, yin) {
    var le = leitor(x, sr, yin), out = [], r;
    while ((r = le(out.length))) out.push(r);
    return out;
  }

  /* Caminho mais barato por um estado por semitom e um de silêncio (o último). desvio = quanto a pessoa canta acima do tom, em semitons */
  function caminho(alt, desvio) {
    var S = MMAX - MMIN + 2, sil = S - 1, n = alt.length, custo = new Float64Array(S), veio = new Uint8Array(n * S), i, s, m, melhor, e;
    for (i = 0; i < n; i++) {
      m = alt[i]; melhor = 0;
      for (s = 1; s < S; s++) if (custo[s] < custo[melhor]) melhor = s;
      var troca = custo[melhor] + C_TROCA;
      for (s = 0; s < S; s++) {
        if (i && troca < custo[s]) { custo[s] = troca; veio[i * S + s] = melhor; } else veio[i * S + s] = s;
        if (s === sil) e = m === null ? 0 : C_SIL;
        else e = m === null ? C_SEM : Math.min(C_LONGE, Math.abs(m - desvio - MMIN - s));
        custo[s] += e;
      }
    }
    for (melhor = 0, s = 1; s < S; s++) if (custo[s] < custo[melhor]) melhor = s;
    var est = new Array(n), total = custo[melhor];
    for (i = n - 1, s = melhor; i >= 0; i--) { est[i] = s === sil ? null : MMIN + s; s = veio[i * S + s]; }
    return { custo: total, est: est };
  }

  /* Nota repetida: começos dentro de [a, b), cortando nos vales de volume */
  function cortes(tr, a, b) {
    var ini = [a], i, j, e, d;
    for (i = a + 1; i < b - 1; i++) {
      if (tr[i].v > tr[i - 1].v || tr[i].v > tr[i + 1].v) continue;
      e = d = 0;
      for (j = Math.max(a, i - VALE_LADO); j < i; j++) e = Math.max(e, tr[j].v);
      for (j = i + 1; j <= Math.min(b - 1, i + VALE_LADO); j++) d = Math.max(d, tr[j].v);
      if (tr[i].v < VALE * Math.min(e, d) && i - ini[ini.length - 1] >= VALE_MIN) ini.push(i);
    }
    return ini;
  }

  /** Notas cantadas: [{ t, d, m }], com início e duração em segundos e altura MIDI inteira. */
  function notas(tr) {
    if (!tr.length) return [];
    var vol = tr.map(function (r) { return r.v; }).sort(function (a, b) { return a - b; });
    var corte = Math.max(VOL_MIN, VOL_REL * vol[Math.floor((vol.length - 1) * 0.9)]);
    var alt = tr.map(function (r) { return r.v < corte ? null : r.m; }), best = null, k, c, i, a, out = [];
    for (k = -5; k <= 4; k++) { c = caminho(alt, k / 10); if (!best || c.custo < best.custo) best = c; }
    for (a = 0; a < tr.length; a = i) {
      for (i = a + 1; i < tr.length && best.est[i] === best.est[a]; i++);
      if (best.est[a] === null) continue;
      cortes(tr, a, i).forEach(function (p, q, ini) {
        var d = ((q + 1 < ini.length ? ini[q + 1] : i) - p) * PASSO;
        if (d >= DUR_MIN - 1e-9) out.push({ t: tr[p].t, d: d, m: best.est[a] });
      });
    }
    return out;
  }

  /** O mesmo que notas(trilha(...)), em pedaços, para a tela não travar. Resolve com [{ t, d, m }], t na hora do AudioContext. */
  function analisa(g, yin) {
    var le = leitor(g.amostras, g.sr, yin), out = [];
    return new Promise(function (ok, erro) {
      (function pedaco() {
        try {
          var fim = Date.now() + 30, r;
          while ((r = le(out.length))) { out.push(r); if (Date.now() >= fim) return setTimeout(pedaco, 0); }
          ok(notas(out).map(function (n) { return { t: n.t + g.t0, d: n.d, m: n.m }; }));
        } catch (e) { erro(e); }
      })();
    });
  }

  /* ---------- microfone ---------- */
  var WORKLET = 'js/voz-worklet.js?v=0.79.0';
  var SEM_SUPORTE = 'Este navegador não permite gravar pelo microfone.';
  var BLOQUEADO = 'Microfone bloqueado. Libere o acesso no cadeado da barra de endereço e tente de novo.';
  var NAO_ABRIU = 'Não foi possível abrir o microfone neste aparelho.';
  var mic = null, pedido = 0;

  /* iOS: 'auto' para gravar, 'playback' para voltar a tocar como música */
  function sessao(tipo) { try { if (navigator.audioSession) navigator.audioSession.type = tipo; } catch (e) { /* ok */ } }
  function solta(st) { st.getTracks().forEach(function (t) { t.stop(); }); }

  /* o módulo do worklet entra uma vez por AudioContext */
  function modulo(ctx) {
    if (!ctx.__voz) ctx.__voz = ctx.audioWorklet.addModule(WORKLET).catch(function (e) { ctx.__voz = null; throw e; });
    return ctx.__voz;
  }

  /** Abre o microfone no AudioContext do app. Rejeita com Error de texto pronto para a tela. Resolve com { label }, ou null se fecharam no meio. */
  function abre(ctx) {
    fecha();
    var eu = ++pedido, md = raiz.navigator && raiz.navigator.mediaDevices;
    if (!md || !md.getUserMedia || !ctx || !ctx.audioWorklet || !raiz.AudioWorkletNode) return Promise.reject(new Error(SEM_SUPORTE));
    if (raiz.Tun) raiz.Tun.stop(); /* antes do 'auto': o afinador volta a sessão para 'playback' */
    sessao('auto');
    var st = null;
    return md.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (s) {
      st = s;
      return Promise.all([modulo(ctx), ctx.state === 'running' ? null : ctx.resume()]);
    }).then(function () {
      if (eu !== pedido) { solta(st); return null; }
      var fonte = ctx.createMediaStreamSource(st), no = new raiz.AudioWorkletNode(ctx, 'fretta-voz'), mudo = ctx.createGain();
      mudo.gain.value = 0; /* o grafo precisa de saída para rodar, mas o microfone não pode soar */
      fonte.connect(no); no.connect(mudo); mudo.connect(ctx.destination);
      mic = { ctx: ctx, st: st, fonte: fonte, no: no, mudo: mudo, blocos: null };
      no.port.onmessage = function (e) { if (mic && mic.no === no && mic.blocos) mic.blocos.push(e.data); };
      var faixa = st.getAudioTracks()[0];
      return { label: faixa ? faixa.label : '' };
    }).catch(function (e) {
      if (st) solta(st);
      if (eu !== pedido) return null;
      sessao('playback');
      throw new Error(e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? BLOQUEADO : NAO_ABRIU);
    });
  }

  /** Começa a guardar o que o microfone ouve. */
  function grava() { if (mic) mic.blocos = []; }

  /** Fecha o microfone. Devolve { amostras, sr, t0 } do que foi gravado, ou null. t0 = hora da primeira amostra no AudioContext. */
  function fecha() {
    pedido++; /* um abre() ainda esperando a permissão desiste */
    var m = mic; mic = null;
    if (!m) return null;
    m.no.port.onmessage = null; m.no.port.postMessage('fim');
    m.fonte.disconnect(); m.no.disconnect(); m.mudo.disconnect();
    solta(m.st);
    sessao('playback');
    var b = m.blocos;
    if (!b || !b.length) return null;
    var q0 = b[0].q, ult = b[b.length - 1], x = new Float32Array(ult.q - q0 + ult.x.length);
    b.forEach(function (p) { x.set(p.x, p.q - q0); }); /* pelo quadro: um bloco perdido vira silêncio, sem adiantar o resto */
    return { amostras: x, sr: m.ctx.sampleRate, t0: q0 / m.ctx.sampleRate };
  }

  raiz.Voz = { trilha: trilha, notas: notas, analisa: analisa, abre: abre, grava: grava, fecha: fecha };
})(typeof window !== 'undefined' ? window : globalThis);
