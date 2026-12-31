/* Voz: grava o microfone e transforma o canto em notas, sem tocar na tela. As contas rodam também no Node (tools/teste-voz.mjs). */
(function (raiz) {
  var PASSO = 0.01, JANELA = 2048, QMIN = 0.75;
  var MMIN = 36, MMAX = 90;                     /* o yin lê de 68 a 1.400 Hz: notas 37 a 89 */
  var VOL_MIN = 0.001, VOL_REL = 0.05;          /* silêncio: abaixo do maior entre os dois (o segundo, sobre o percentil 90) */
  var C_LONGE = 2, C_SEM = 0.3, C_SIL = 1.5, C_TROCA = 8;
  var VALE = 0.3, VALE_LADO = 12, VALE_MIN = 6; /* nota repetida, em leituras */
  var DUR_MIN = 0.15;
  var ADIANTO = 0.06;                           /* o detector só firma a altura depois do ataque: o início volta este tanto */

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
        if (d >= DUR_MIN - 1e-9) out.push({ t: tr[p].t - ADIANTO, d: d, m: best.est[a] });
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
  var WORKLET = 'js/voz-worklet.js?v=0.117.0';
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
  function abre(ctx, id) {
    fecha();
    var eu = ++pedido, md = raiz.navigator && raiz.navigator.mediaDevices;
    if (!md || !md.getUserMedia || !ctx || !ctx.audioWorklet || !raiz.AudioWorkletNode) return Promise.reject(new Error(SEM_SUPORTE));
    if (raiz.Tun) raiz.Tun.stop(); /* antes do 'auto': o afinador volta a sessão para 'playback' */
    sessao('auto');
    var st = null;
    var cfg = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
    if (id) cfg.deviceId = { exact: id };
    /* o microfone escolhido pode ter sido desconectado: aí vale o padrão do aparelho */
    return md.getUserMedia({ audio: cfg }).catch(function (e) {
      if (!id || !e || (e.name !== 'OverconstrainedError' && e.name !== 'NotFoundError')) throw e;
      delete cfg.deviceId; return md.getUserMedia({ audio: cfg });
    }).then(function (s) {
      st = s;
      return Promise.all([modulo(ctx), ctx.state === 'running' ? null : ctx.resume()]);
    }).then(function () {
      if (eu !== pedido) { solta(st); return null; }
      var fonte = ctx.createMediaStreamSource(st), no = new raiz.AudioWorkletNode(ctx, 'fretta-voz'), mudo = ctx.createGain();
      mudo.gain.value = 0; /* o grafo precisa de saída para rodar, mas o microfone não pode soar */
      fonte.connect(no); no.connect(mudo); mudo.connect(ctx.destination);
      nv.length = 0; uc = 0; mic = { ctx: ctx, st: st, fonte: fonte, no: no, mudo: mudo, blocos: null };
      no.port.onmessage = function (e) { if (mic && mic.no === no) { nivelBloco(e.data.x); if (mic.blocos) mic.blocos.push(e.data); } };
      var faixa = st.getAudioTracks()[0];
      return { label: faixa ? faixa.label : '' };
    }).catch(function (e) {
      if (st) solta(st);
      if (eu !== pedido) return null;
      sessao('playback');
      throw new Error(e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? BLOQUEADO : NAO_ABRIU);
    });
  }

  /* nível do microfone: as últimas 40 entregas (cerca de 100 ms), para a tela mostrar que o canto está chegando */
  var nv = [];
  /* as últimas 2.048 amostras, para ler a altura ao vivo enquanto a pessoa canta */
  var ULT = 2048, ult = new Float32Array(ULT), ui = 0, uc = 0;
  function guardaUlt(x) { for (var i = 0; i < x.length; i++) { ult[ui] = x[i]; ui = (ui + 1) % ULT; } uc = Math.min(ULT, uc + x.length); }
  /** Cópia das últimas 2.048 amostras, na ordem, ou null se ainda não chegaram. */
  function recente() { if (uc < ULT) return null; var o = new Float32Array(ULT); o.set(ult.subarray(ui)); o.set(ult.subarray(0, ui), ULT - ui); return o; }
  function nivelBloco(x) { guardaUlt(x); var s = 0, i; for (i = 0; i < x.length; i++) s += x[i] * x[i]; nv.push(Math.sqrt(s / x.length)); if (nv.length > 40) nv.shift(); }
  /** Nível sustentado (mediana), de 0 a 1: o estalo do clique não conta. Perto do microfone, a voz passa de 0,01. */
  function nivel() { return nv.length ? nv.slice().sort(function (a, b) { return a - b; })[nv.length >> 1] : 0; }
  /** Pico recente, de 0 a 1, para desenhar o medidor. */
  function pico() { return nv.reduce(function (a, b) { return Math.max(a, b); }, 0); }

  /** Microfones do aparelho: [{ id, nome }]. Os nomes só vêm depois que a página recebeu permissão. */
  function lista() {
    var md = raiz.navigator && raiz.navigator.mediaDevices;
    if (!md || !md.enumerateDevices) return Promise.resolve([]);
    return md.enumerateDevices().then(function (ds) {
      return ds.filter(function (d) { return d.kind === 'audioinput' && d.deviceId && d.deviceId !== 'default' && d.deviceId !== 'communications'; })
        .map(function (d, i) { return { id: d.deviceId, nome: d.label || 'Microfone ' + (i + 1) }; });
    }).catch(function () { return []; });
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

  /* ---------- atraso: do som agendado até ele voltar pelo microfone ---------- */
  var CHAVE = 'fretta_voz', CLIQUES = 8, BUSCA = 0.6, MIN_ACHADOS = 6, VARIA = 0.03, SAIDA_MUDOU = 0.04;
  /* intervalos desiguais: um atraso maior que a busca não cai no mesmo lugar da janela seguinte e não engana a medida */
  var ESPERA = [0, 0.72, 0.9, 0.78, 0.96, 0.7, 0.86, 0.74];
  var SEM_CLIQUE = 'Não ouvi os cliques. Aumente o volume ou encoste o fone no microfone e tente de novo.';
  var VARIOU = 'O atraso variou demais. Deixe o ambiente em silêncio, encoste o fone no microfone e tente de novo.';

  function guardado() { try { return JSON.parse(raiz.localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } }
  function valido(s) { return s > 0 && s < 1; }

  /* atraso de saída que o navegador informa, em segundos */
  function saida(ctx) {
    if (valido(ctx.outputLatency)) return ctx.outputLatency;
    var o = ctx.getOutputTimestamp ? ctx.getOutputTimestamp() : null;
    var d = o && o.performanceTime > 0 ? ctx.currentTime - (o.contextTime + (raiz.performance.now() - o.performanceTime) / 1000) : 0;
    return valido(d) ? d : 0;
  }
  function entrada() {
    var f = mic && mic.st.getAudioTracks()[0], c = f && f.getSettings ? f.getSettings() : {};
    return valido(c.latency) ? c.latency : 0;
  }

  /** Atraso a descontar, em segundos: { s, medido, refazer }. refazer = a saída mudou desde a medida (outro fone, por exemplo). */
  function atraso(ctx, label) {
    var a = (guardado().atraso || {})[label || 'padrão'], agora = saida(ctx);
    if (a && valido(a.s)) return { s: a.s, medido: true, refazer: Math.abs(agora - a.saida) > SAIDA_MUDOU };
    return { s: agora + entrada(), medido: false, refazer: false };
  }

  /* clique que sobe de 1 a 3,5 kHz em 12 ms: passa até por fone Bluetooth em modo de chamada e é fácil de achar no ruído */
  function clique(sr) {
    var n = Math.round(sr * 0.012), x = new Float32Array(n), i, u;
    for (i = 0; i < n; i++) { u = i / n; x[i] = Math.sin(2 * Math.PI * 0.012 * (1000 * u + 1250 * u * u)) * Math.sin(Math.PI * u) * Math.sin(Math.PI * u); }
    return x;
  }

  /* onde o clique c chega em x, procurando de "de" até BUSCA segundos depois. Devolve o atraso, ou null se ele não se destaca do resto */
  function acha(x, sr, c, de) {
    var n = Math.round(BUSCA * sr), k = new Float32Array(n), i, j, s, a, m = 0;
    for (i = 0; i < n; i++) {
      a = de + i; if (a < 0 || a + c.length > x.length) continue;
      for (s = 0, j = 0; j < c.length; j++) s += x[a + j] * c[j];
      k[i] = Math.abs(s); if (k[i] > m) m = k[i];
    }
    var fundo = k.slice().sort()[n >> 1];
    if (m < 1e-4 || m < 8 * fundo) return null;
    for (i = 0; k[i] < 0.6 * m; i++); /* o primeiro pico forte: o eco da sala vem depois */
    for (j = i; j < Math.min(n, i + sr * 0.001); j++) if (k[j] > k[i]) i = j;
    return i / sr;
  }

  /** "Acertar atraso": toca os cliques, acha cada um no microfone e guarda a mediana. Resolve com { s, label }, ou null se fecharam no meio. Rejeita com texto pronto. */
  function mede(ctx, id) {
    var label, fonte, eu, horas = [], c = clique(ctx.sampleRate);
    return abre(ctx, id).then(function (m) {
      if (!m) return null;
      label = m.label; eu = pedido; grava();
      /* todos os cliques num som só: cancelar é parar uma fonte */
      var t = 0, i;
      for (i = 0; i < CLIQUES; i++) { t += ESPERA[i]; horas.push(t); }
      var b = ctx.createBuffer(1, Math.ceil((t + 0.05) * ctx.sampleRate), ctx.sampleRate), d = b.getChannelData(0);
      horas.forEach(function (h) { d.set(c, Math.round(h * ctx.sampleRate)); });
      var g = ctx.createGain(); g.gain.value = 0.6;
      fonte = ctx.createBufferSource(); fonte.buffer = b; fonte.connect(g); g.connect(ctx.destination);
      var t0 = ctx.currentTime + 0.3; fonte.start(t0);
      horas = horas.map(function (h) { return h + t0; });
      return new Promise(function (ok) {
        (function espera() {
          if (eu !== pedido) { fonte.stop(); g.disconnect(); return ok(null); }
          if (ctx.currentTime < horas[CLIQUES - 1] + BUSCA + 0.1) return setTimeout(espera, 50);
          var s = saida(ctx), r = fecha(); /* a saída é lida com o microfone aberto, como na gravação */
          ok(r ? { r: r, saida: s } : { r: null });
        })();
      });
    }).then(function (g) {
      if (!g) return null;
      if (!g.r) throw new Error(SEM_CLIQUE);
      var v = horas.map(function (h) { return acha(g.r.amostras, g.r.sr, c, Math.round((h - g.r.t0) * g.r.sr)); })
        .filter(function (a) { return a !== null; }).sort(function (a, b) { return a - b; });
      if (v.length < MIN_ACHADOS) throw new Error(SEM_CLIQUE);
      /* um barulho isolado não estraga: bastam 6 cliques dentro de 30 ms */
      var i = 0; while (i + MIN_ACHADOS <= v.length && v[i + MIN_ACHADOS - 1] - v[i] > VARIA) i++;
      if (i + MIN_ACHADOS > v.length) throw new Error(VARIOU);
      var ini = v[i]; v = v.filter(function (a) { return a >= ini && a <= ini + VARIA; });
      var s = (v[(v.length - 1) >> 1] + v[v.length >> 1]) / 2, tudo = guardado();
      if (!tudo.atraso) tudo.atraso = {};
      tudo.atraso[label || 'padrão'] = { s: s, saida: g.saida };
      try { raiz.localStorage.setItem(CHAVE, JSON.stringify(tudo)); } catch (e) { /* sem armazenamento: vale só o retorno */ }
      return { s: s, label: label };
    });
  }

  raiz.Voz = { trilha: trilha, notas: notas, analisa: analisa, abre: abre, lista: lista, nivel: nivel, pico: pico, recente: recente, grava: grava, fecha: fecha, mede: mede, atraso: atraso, ADIANTO: ADIANTO };
})(typeof window !== 'undefined' ? window : globalThis);
