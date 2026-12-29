/* Voz: transforma uma gravação cantada em notas. Só contas, sem tocar na tela; roda também no Node (tools/teste-voz.mjs). */
(function (raiz) {
  var PASSO = 0.01, JANELA = 2048, QMIN = 0.75;
  var MMIN = 36, MMAX = 90;                     /* o yin lê de 68 a 1.400 Hz: notas 37 a 89 */
  var VOL_MIN = 0.003, VOL_REL = 0.1;           /* silêncio: abaixo do maior entre os dois (o segundo, sobre o percentil 90) */
  var C_LONGE = 2, C_SEM = 0.6, C_SIL = 0.9, C_TROCA = 6;
  var VALE = 0.5, VALE_LADO = 12, VALE_MIN = 6; /* nota repetida, em leituras */
  var DUR_MIN = 0.08;

  /** Uma leitura a cada 10 ms: [{ t, m, v }]. t = centro da janela, em segundos; m = altura MIDI com decimais, ou null; v = volume. */
  function trilha(x, sr, yin) {
    var out = [], jan = new Float32Array(JANELA), meia = JANELA >> 1, lado = Math.round(sr * 0.01), k, i, c, a, b, s, r;
    for (k = 0; (c = Math.round(k * PASSO * sr)) < x.length; k++) {
      /* nas pontas, completa a janela com silêncio */
      for (i = 0; i < JANELA; i++) { a = c - meia + i; jan[i] = a >= 0 && a < x.length ? x[a] : 0; }
      a = Math.max(0, c - lado); b = Math.min(x.length, c + lado); s = 0;
      for (i = a; i < b; i++) s += x[i] * x[i];
      r = yin(jan, sr);
      out.push({ t: c / sr, m: r.hz > 0 && r.q > QMIN ? 69 + 12 * Math.log(r.hz / 440) / Math.LN2 : null, v: Math.sqrt(s / (b - a)) });
    }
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

  raiz.Voz = { trilha: trilha, notas: notas };
})(typeof window !== 'undefined' ? window : globalThis);
