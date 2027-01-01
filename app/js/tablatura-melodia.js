/* Onde tocar cada nota de uma melodia no braço: a mesma altura existe em várias cordas, e aqui se escolhe o caminho em que a mão anda menos.
   Usado pela vista Tablatura do editor da Melodia, na Bateria. */
(function () {
  'use strict';
  var SOLTA = [0, 64, 59, 55, 50, 45, 40], CASAS = 15, MAX = 22;
  /* cada opção é uma corda (s), uma casa (f) e onde está o dedo 1 (p). Corda solta não prende a mão: vale em qualquer posição */
  function opcoes(m, so) {
    var r = [], s, f, p; for (s = 1; s <= 6; s++) {
      f = m - SOLTA[s]; if (so ? s !== so : f < 0 || f > CASAS) continue;
      if (!f) { for (p = 1; p <= 12; p++) r.push({ s: s, f: 0, p: p, c: .3 + (p > 3 ? .6 : 0) }); continue; }
      for (p = Math.max(1, f - 4); p <= f; p++) r.push({ s: s, f: f, p: p, c: .03 * p + (f - p === 4 ? .35 : 0) });
    } return r;
  }
  /* a corda que a pessoa escolheu vai junto com a casa (corda * 100 + casa): se a altura mudar em outro lugar, a escolha deixa de bater e é ignorada */
  function cod(s, m) { var f = m - SOLTA[s]; return s >= 1 && s <= 6 && f >= 0 && f <= MAX ? s * 100 + f : 0; }
  function corda(c, m) { var s = c > 0 ? Math.floor(c / 100) : 0; return s && cod(s, m) === c ? s : 0; }
  /* ms: alturas em MIDI, na ordem em que soam; cs: a corda escolhida de cada uma (cod), ou nada. Devolve { s, f, fora } para cada uma.
     fora: 'g' abaixo do Mi grave (sem casa), 'a' acima da casa 15 (a casa é contada na 1ª corda) */
  function digita(ms, cs) {
    var out = [], tab = [], ant = null, i, k;
    ms.forEach(function (m, i) {
      var so = cs ? corda(cs[i], m) : 0;
      if (so) { /* escolhida: segue para o caminho com uma opção só */ } else if (m < SOLTA[6]) { out[i] = { s: 6, f: null, fora: 'g' }; return; } else if (m > SOLTA[1] + CASAS) { out[i] = { s: 1, f: m - SOLTA[1], fora: 'a' }; return; }
      var at = opcoes(m, so); at.forEach(function (o) {
        o.t = o.c; o.de = -1; if (!ant) return; var melhor = Infinity;
        ant.forEach(function (a, j) { var d = Math.abs(a.p - o.p), c = a.t + (d ? .6 + d * .5 : 0) + Math.abs(a.s - o.s) * .15; if (c < melhor) { melhor = c; o.de = j; } }); o.t = melhor + o.c;
      }); tab.push({ i: i, at: at }); ant = at;
    });
    if (!ant) return out; k = 0; ant.forEach(function (o, j) { if (o.t < ant[k].t) k = j; });
    for (i = tab.length - 1; i >= 0; i--) { var o = tab[i].at[k]; out[tab[i].i] = { s: o.s, f: o.f, fora: '' }; k = o.de; }
    return out;
  }
  window.TabMel = { digita: digita, cod: cod, corda: corda, MAX: MAX, SOLTA: SOLTA, CASAS: CASAS };
})();
