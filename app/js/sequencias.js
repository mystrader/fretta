/* Escala em sequência: um motor de células e a tablatura que toca junto com o braço (telas Escalas e Arpejos, só no computador).
   Célula = deslocamentos na lista de notas da posição (0 é a mais grave). O motor toca a célula, anda o passo e repete. */
(function () {
  'use strict';
  var FAM = [['dedo', 'Dedos', 'M4 9V5.500M6.700 8V3M9.400 8V3.500M12 9V5M4 9c0 3 1.500 4.500 4 4.500S12 12 12 9'], ['ordem', 'Em ordem', 'M2 12h3l6-8h3'], ['salto', 'Saltos', 'M2 12l3-6 2 4 3-6 2 4 2-4'], ['onda', 'Ondas', 'M1.500 8c2-6 4-6 6.500 0s4.500 6 6.500 0'], ['arp', 'Arpejos', 'M3 13V9M7 13V6M11 13V3'], ['par', 'Double stops', 'M2.500 12a1.900 1.900 0 1 0 3.800 0a1.900 1.900 0 1 0-3.800 0M2.500 6.500a1.900 1.900 0 1 0 3.800 0a1.900 1.900 0 1 0-3.800 0M9.700 9.500a1.900 1.900 0 1 0 3.800 0a1.900 1.900 0 1 0-3.800 0M9.700 4a1.900 1.900 0 1 0 3.800 0a1.900 1.900 0 1 0-3.800 0'], ['meu', 'Minha célula', 'M8 3v10M3 8h10']];
  var NIV = ['', 'Iniciante', 'Intermediário', 'Avançado'];
  /* f: família; v: nível; o: deslocamentos; p: passo; r: notas por tempo; q: para que serve; so7: só em escala de 7 notas; n5: nome quando a escala não tem 7.
     d (família Dedos): [dedo, corda acima da corda da vez]; um dedo por casa */
  var CEL = [
    { id: 'd12', f: 'dedo', v: 1, n: '1-2', d: [[1, 0], [2, 0], [1, 0], [2, 0]], r: 2, q: 'Firma o indicador e o médio, a base de quase tudo.' },
    { id: 'd1234', f: 'dedo', v: 1, n: '1-2-3-4', d: [[1, 0], [2, 0], [3, 0], [4, 0]], r: 2, q: 'Aquece e sincroniza as duas mãos, um dedo por casa.' },
    { id: 'd13', f: 'dedo', v: 1, n: '1-3', d: [[1, 0], [3, 0], [1, 0], [3, 0]], r: 2, q: 'Abre a mão com um par muito usado na pentatônica.' },
    { id: 'd1324', f: 'dedo', v: 2, n: '1-3-2-4', d: [[1, 0], [3, 0], [2, 0], [4, 0]], r: 4, q: 'Separa os dedos vizinhos, que tendem a andar juntos.' },
    { id: 'd1243', f: 'dedo', v: 2, n: '1-2-4-3', d: [[1, 0], [2, 0], [4, 0], [3, 0]], r: 4, q: 'Põe o mindinho para trabalhar antes do anelar.' },
    { id: 'd34', f: 'dedo', v: 2, n: '3-4', d: [[3, 0], [4, 0], [3, 0], [4, 0]], r: 4, q: 'Trabalha o anelar e o mindinho. Vá devagar e pare se doer.' },
    { id: 'd1423', f: 'dedo', v: 3, n: '1-4-2-3', d: [[1, 0], [4, 0], [2, 0], [3, 0]], r: 4, q: 'Alterna a mão aberta e os dedos juntos.' },
    { id: 'd2413', f: 'dedo', v: 3, n: '2-4-1-3', d: [[2, 0], [4, 0], [1, 0], [3, 0]], r: 4, q: 'Tira o indicador do começo e cobra independência.' },
    { id: 'aranha', f: 'dedo', v: 3, n: 'Aranha', d: [[1, 0], [2, 1], [3, 0], [4, 1]], r: 4, q: 'Troca de corda a cada nota: treina os dedos e a palheta juntos.' },
    { id: 'reta', f: 'ordem', v: 1, n: 'Reta', o: [0], p: 1, r: 2, q: 'Fixa o desenho da escala na mão e no ouvido.' },
    { id: 'g3', f: 'ordem', v: 1, n: 'Grupos de 3', o: [0, 1, 2], p: 1, r: 3, q: 'Dá balanço de tercina e ensina a voltar sem perder o lugar.' },
    { id: 'g4', f: 'ordem', v: 1, n: 'Grupos de 4', o: [0, 1, 2, 3], p: 1, r: 4, q: 'O clássico para ganhar velocidade com clareza.' },
    { id: 'volta', f: 'ordem', v: 2, n: 'Volta à primeira', o: [0, 1, 2, 0], p: 1, r: 4, q: 'Fecha cada grupo onde começou: bom para criar frases.' },
    { id: 'salta', f: 'ordem', v: 2, n: 'Salta e volta', o: [0, 2, 1, 0], p: 1, r: 4, q: 'Mistura salto e descida, como uma frase cantada.' },
    { id: 'g5', f: 'ordem', v: 3, n: 'Grupos de 5', o: [0, 1, 2, 3, 4], p: 1, r: 5, q: 'Treina a quintina: cinco notas iguais por tempo.' },
    { id: 'ter', f: 'salto', v: 1, n: 'Terças', n5: 'Pula uma', o: [0, 2], p: 1, r: 2, q: 'Tira a escala da linha reta e já soa como melodia.' },
    { id: 'qua', f: 'salto', v: 2, n: 'Quartas', n5: 'Pula duas', o: [0, 3], p: 1, r: 2, q: 'Som aberto, de fusion. Quando cair na mesma casa, role o dedo.' },
    { id: 'sex', f: 'salto', v: 2, n: 'Sextas', o: [0, 5], p: 1, r: 2, so7: 1, q: 'Salto largo e doce, comum em country e soul.' },
    { id: 'c124', f: 'salto', v: 2, n: '1-2-4', o: [0, 1, 3], p: 1, r: 3, q: 'Anda e salta no mesmo grupo.' },
    { id: 'c134', f: 'salto', v: 2, n: '1-3-4', o: [0, 2, 3], p: 1, r: 3, q: 'Salta primeiro e completa por grau.' },
    { id: 'c1345', f: 'salto', v: 3, n: '1-3-4-5', o: [0, 2, 3, 4], p: 1, r: 4, q: 'Atravessa mais cordas a cada grupo.' },
    { id: 'c1245', f: 'salto', v: 3, n: '1-2-4-5', o: [0, 1, 3, 4], p: 2, r: 4, q: 'Dois pares com um salto no meio: percorre a posição depressa.' },
    { id: 'c1465', f: 'salto', v: 3, n: '1-4-6-5', o: [0, 3, 5, 4], p: 2, r: 4, q: 'Sobe em saltos largos e volta um grau: foge do óbvio.' },
    { id: 'on3', f: 'onda', v: 1, n: 'Onda de 3', o: [0, -1, -2, -3, -2, -1], p: -2, r: 3, q: 'Vai e volta curto, para mudar de direção sem travar.' },
    { id: 'on4', f: 'onda', v: 2, n: 'Onda de 4', o: [0, -1, -2, -3, -4, -3, -2, -1], p: -2, r: 4, q: 'Curva mais longa, cruzando cordas nos dois sentidos.' },
    { id: 'on6', f: 'onda', v: 2, n: 'Onda de 6', o: [0, -1, -2, -3, -4, -5, -6, -5, -4, -3, -2, -1], p: -2, r: 3, q: 'Fôlego: a mão vai longe antes de voltar.' },
    { id: 'bor', f: 'onda', v: 2, n: 'Bordado', o: [0, 1, -1, 0], p: -2, r: 4, q: 'Enfeita uma nota por cima e por baixo.' },
    { id: 'mer', f: 'onda', v: 2, n: 'Mergulho', o: [0, -2, -1, 0], p: -1, r: 4, q: 'Cai de uma vez e volta por grau.' },
    { id: 'qui', f: 'onda', v: 3, n: 'Em volta da nota', o: [0, 2, 1, -1, 0], p: -1, r: 5, q: 'Cerca a nota antes de chegar nela.' },
    { id: 'rol', f: 'onda', v: 3, n: 'Rolada', o: [0, 1, 0, -1, 0, -1], p: -2, r: 6, q: 'Sextina com cara de blues-rock. Experimente com ligados.' },
    { id: 'tri', f: 'arp', v: 1, n: 'Tríades', o: [0, 2, 4], p: 1, r: 3, so7: 1, q: 'Mostra o acorde que nasce em cada nota da escala.' },
    { id: 'tet', f: 'arp', v: 2, n: 'Tétrades', o: [0, 2, 4, 6], p: 1, r: 4, so7: 1, q: 'O mesmo com a sétima, muito usado em solo de jazz.' },
    { id: 'c1235', f: 'arp', v: 2, n: '1-2-3-5', o: [0, 1, 2, 4], p: 1, r: 4, so7: 1, q: 'A tríade com a segunda no caminho: vira frase na hora.' },
    { id: 'micro', f: 'arp', v: 3, n: 'Microarpejos', o: [6, 4, 2, 0, 1, 3, 5, 7], p: 1, r: 4, so7: 1, mic: 1, q: 'Liga as tétrades do campo harmônico em quartas, com palheta econômica: som de fusion.' },
    { id: 'pr', f: 'par', v: 1, n: 'Em ordem', o: [0], p: 1, r: 2, so7: 1, ic: [[0, 2], [1, 3], [2, 4]], q: 'Harmoniza a escala: cada nota ganha uma companheira, e a melodia já soa cheia.' },
    { id: 'pg', f: 'par', v: 2, n: 'Grupos de 3', o: [0, 1, 2], p: 1, r: 3, so7: 1, ic: [[0, 2], [1, 3], [2, 4], [1, 3]], q: 'Repete cada mudança de casa até os dois dedos andarem juntos.' },
    { id: 'pj', f: 'par', v: 2, n: 'Separa e junta', o: [0], p: 1, r: 3, so7: 1, sep: 1, ic: [[0], [3], [0, 3]], q: 'Confere a afinação e a limpeza de cada nota antes de soar a dupla.' },
    { id: 'pp', f: 'par', v: 3, n: 'Pelas cordas', o: [0], p: 1, r: 2, so7: 1, pos: 1, ic: [[0, 2], [2, 4], [4, 6]], q: 'Leva as duplas da 6ª à 1ª corda sem correr o braço: é assim que elas entram num solo.' },
    { id: 'pt', f: 'par', v: 3, n: 'Terça e sexta', o: [0], p: 1, r: 2, so7: 1, ts: 1, ic: [[2, 4], [0, 4], [3, 5], [1, 5]], q: 'Harmoniza a mesma melodia de dois jeitos. As três notas juntas formam uma tríade.' }
  ];
  /* double stops: as cordas de cada estudo, da grave para a aguda. Terças, quartas e quintas em cordas vizinhas; sextas e oitavas com uma corda no meio; e as três da Terça e sexta.
     O número é a distância na escala: 2 graus acima é a terça, 3 a quarta, 4 a quinta, 5 a sexta e 7 a oitava */
  var VIZ = [[6, 5], [5, 4], [4, 3], [3, 2], [2, 1]], PULA = [[6, 4], [5, 3], [4, 2], [3, 1]];
  var CORDAS2 = { 2: VIZ, 3: VIZ, 4: VIZ, 5: PULA, 7: PULA, ts: [[6, 5, 4], [5, 4, 3], [4, 3, 2], [3, 2, 1]] };
  /* g: [número, nome, para que serve]. O nome da dupla depende do intervalo escolhido: 5 semitons são terça aumentada nas terças e quarta justa nas quartas */
  var TIPS = { 2: ['3ª', 'Terças', 'melodia cheia e doce'], 3: ['4ª', 'Quartas', 'som firme e moderno, de rock e fusion'], 4: ['5ª', 'Quintas', 'base pesada, o power chord em duas notas'], 5: ['6ª', 'Sextas', 'som aberto, de country e soul'], 7: ['8ª', 'Oitavas', 'melodia reforçada, de jazz, soul e funk'] };
  var NOMEIV = { 2: { 2: '3d', 3: '3m', 4: '3M', 5: '3A' }, 3: { 3: '4dd', 4: '4d', 5: '4J', 6: '4A', 7: '4AA' }, 4: { 5: '5dd', 6: '5d', 7: '5J', 8: '5A', 9: '5AA' }, 5: { 7: '6d', 8: '6m', 9: '6M', 10: '6A' }, 7: { 12: '8J' } };
  var LEGIV = [[3, 'Terça'], [4, 'Quarta'], [5, 'Quinta'], [6, 'Sexta'], [8, 'Oitava']], QUAL = { m: 'menor', M: 'maior', J: 'justa', A: 'aumentada', d: 'diminuta', AA: 'duas vezes aumentada', dd: 'duas vezes diminuta' };
  /* na pentatônica, de duas em duas notas: quatro quartas justas e uma terça maior */
  function nomeIv(iv, g, penta) { return penta && iv === 4 ? '3M' : NOMEIV[g][iv]; }
  /* menor violeta, maior âmbar, justa azul, aumentada e diminuta rosa */
  function corIv(nm) { return { m: 'ivm', M: 'ivM', J: 'ivJ' }[nm.slice(1)] || 'ivT'; }
  /* só as pentatônicas sem semitom (maior, menor e blues): nelas, de duas em duas notas dá sempre quarta justa ou terça maior */
  function dasQuartas(pcs) { return pcs.length === 5 && pcs.every(function (x, i) { var d = (pcs[(i + 2) % 5] - x + 12) % 12; return d === 5 || d === 4; }); }
  /* tela Arpejos. t: a ordem das três vozes da forma (0 é a mais grave); alt: uma forma sobe e a seguinte desce; o: só para o desenho do ícone */
  var FAM_ARP = [['inv', 'Micro arpejos', 'M2 12l2.500-4 2.500 4M6 9l2.500-4L11 9M9.500 6L12 2l2.500 4'], ['duo', 'Em 2 cordas', 'M1 11h1M5.400 11h2.200M11 11h4M1 5h9.300M13.700 5h1.300M2 11a1.700 1.700 0 1 0 3.400 0a1.700 1.700 0 1 0-3.400 0M7.6 11a1.700 1.700 0 1 0 3.400 0a1.700 1.700 0 1 0-3.400 0M10.3 5a1.700 1.700 0 1 0 3.400 0a1.700 1.700 0 1 0-3.400 0'], ['cad', 'II-V-I', 'M1.500 5.500h3.500v7H1.500zM6.250 2.500h3.500v10h-3.500zM11 8.500h3.500v4H11z']];
  var CEL_ARP = [
    { id: 'i123', f: 'inv', v: 1, n: 'Em ordem', t: [0, 1, 2], o: [0, 1, 2], r: 3, q: 'Mostra onde o mesmo acorde está em cada região do braço.' },
    { id: 'i1232', f: 'inv', v: 2, n: 'Ida e volta', t: [0, 1, 2, 1], o: [0, 1, 2, 1], r: 4, q: 'Firma cada forma na mão antes de mudar de casa.' },
    { id: 'i132', f: 'inv', v: 2, n: 'Pula a do meio', t: [0, 2, 1], o: [0, 2, 1], r: 3, q: 'Salta uma corda em cada forma: treina a precisão da palheta.' },
    { id: 'izig', f: 'inv', v: 3, n: 'Zigue-zague', t: [0, 1, 2], o: [0, 1, 2, 2.6, 1.6, .6], alt: 1, r: 3, q: 'Liga uma inversão à outra na mesma corda, sem voltar ao começo da forma.' },
    { id: 'd123', f: 'duo', v: 1, n: 'Em ordem', t: [0, 1, 2], o: [0, 1, 2], r: 3, q: 'Leva o acorde pelo braço em só duas cordas, com a mão pronta para ligar.' },
    { id: 'd1232', f: 'duo', v: 2, n: 'Ida e volta', t: [0, 1, 2, 1], o: [0, 1, 2, 1], r: 4, q: 'Firma a troca de corda dentro da forma antes de mudar de casa.' },
    { id: 'dzig', f: 'duo', v: 2, n: 'Zigue-zague', t: [0, 1, 2], o: [0, 1, 2, 2.6, 1.6, .6], alt: 1, r: 3, q: 'Emenda uma inversão na outra e treina a mudança de casa.' },
    { id: 'dpar', f: 'duo', v: 3, n: 'Pelas cordas', t: [0, 1, 2], o: [0, 1, 2, 3, 4, 5], pares: 1, r: 3, q: 'Atravessa o braço da 6ª à 1ª corda com um desenho só: três oitavas do mesmo acorde.' },
    { id: 'cl', f: 'cad', v: 1, n: 'Em linha', o: [0], p: 1, r: 2, q: 'Faz ouvir a harmonia mudar numa linha só, sem nada soando embaixo.' },
    { id: 'cp', f: 'cad', v: 2, n: 'Pula uma', o: [0, 2], p: 1, r: 2, q: 'Tira o arpejo da ordem e já soa como frase.' },
    { id: 'c3', f: 'cad', v: 2, n: 'Grupos de 3', o: [0, 1, 2], p: 1, r: 3, q: 'Dá balanço de tercina e treina a troca de acorde sem parar a mão.' },
    { id: 'cs', f: 'cad', v: 3, n: 'Salta e desce', o: [0, 3, 2, 1], p: 2, r: 4, q: 'Salto largo e volta por dentro do acorde, com som de solo de jazz.' }
  ];
  var RIT = [[2, 'Colcheia reta'], ['s', 'Colcheia swing'], [3, 'Tercina'], [4, 'Semicolcheia'], [5, 'Quintina'], [6, 'Sextina']];

  /* double stops: todas as alturas da escala no braço, em ordem; dupla(): duas alturas em duas cordas, ou null se não couber na mão */
  function alturas(pcs, casas) { var A = [], m; for (m = SOLTA[6]; m <= SOLTA[1] + casas; m++) if (pcs.indexOf(m % 12) >= 0) A.push(m); return A; }
  function dupla(a, b, c1, c2, casas) {
    var f = a - SOLTA[c1], g = b - SOLTA[c2]; if (!(f >= 0 && g >= 0 && f <= casas && g <= casas) || Math.abs(f - g) > 4) return null;
    return { n: { s: c1, f: f }, j: { s: c2, f: g }, iv: b - a, lo: Math.min(f, g), hi: Math.max(f, g) };
  }
  /* quantas notas da escala separam as duas: na pentatônica, a quarta fica a duas */
  function passo(pcs, g) { return pcs.length === 5 ? 2 : g; }
  function nomeia(d, g, pcs) { if (d) d.nm = nomeIv(d.iv, g, pcs.length === 5); return d; }
  /* num par de cordas, da pestana para o corpo. g: graus acima (veja CORDAS2) */
  function duplasPar(pcs, casas, par, g) { var A = alturas(pcs, casas), k = passo(pcs, g), fora = false, l = A.map(function (m, i) {
      var b = A[i + k], d = b && nomeia(dupla(m, b, par[0], par[1], casas), g, pcs), x = m - SOLTA[par[0]], y = b - SOLTA[par[1]]; if (b && !d && x >= 0 && x <= casas && Math.abs(x - y) > 4) fora = true; return d;
    }).filter(Boolean); l.fora = fora; return l; }
  /* a mesma nota de cima com a terça e depois com a sexta por baixo, em três cordas vizinhas. Devolve pares de duplas */
  function tercaSexta(pcs, casas, tr) {
    var A = alturas(pcs, casas); return A.map(function (m, i) { var t = i > 4 && dupla(A[i - 2], m, tr[1], tr[2], casas), x = t && dupla(A[i - 5], m, tr[0], tr[2], casas); return x && [nomeia(t, 2, pcs), nomeia(x, 5, pcs)]; }).filter(Boolean);
  }
  /* atravessando as cordas numa posição (p: notas, lo, hi): para cada altura, as cordas em que a mão menos sai dela. sai: quantas casas passa */
  function duplasPos(pcs, casas, p, g) {
    var A = alturas(pcs, casas), ms = p.notas.map(function (n) { return SOLTA[n.s] + n.f; }), a = Math.min.apply(null, ms), z = Math.max.apply(null, ms), meio = (p.lo + p.hi) / 2, k = passo(pcs, g), out = [];
    A.forEach(function (m, i) {
      var b = A[i + k], bom = null; if (m < a || !b || b > z) return;
      CORDAS2[g].forEach(function (c) { var d = dupla(m, b, c[0], c[1], casas); if (!d) return; d.sai = Math.max(0, p.lo - d.lo) + Math.max(0, d.hi - p.hi); d.c = d.sai + Math.abs((d.lo + d.hi) / 2 - meio) * .01; if (!bom || d.c < bom.c) bom = d; });
      if (bom) out.push(nomeia(bom, g, pcs));
    });
    return out;
  }
  /* no outro sentido, a célula é tocada de trás para a frente (1-3-4 subindo vira 4-3-1 descendo) */
  function lado(c, sobe) {
    if (c.p > 0 === sobe) return { o: c.o.slice(), p: c.p };
    var u = c.o[c.o.length - 1]; return { o: c.o.slice().reverse().map(function (x) { return x - u; }), p: -c.p };
  }
  /* índices das notas, em grupos: cada grupo é uma volta da célula */
  function trecho(c, n, sobe) {
    var L = lado(c, sobe), mn = Math.min.apply(null, L.o), mx = Math.max.apply(null, L.o), b = sobe ? -mn : n - 1 - mx, out = [];
    for (; b + mn >= 0 && b + mx < n; b += L.p) out.push(L.o.map(function (x) { return b + x; }));
    return out;
  }
  function gera(c, n, dir) {
    if (c.mic) { var gs = [], j, m = Math.ceil(n / 8); for (j = 0; j + 4 <= n; j += 4) gs.push([j, j + 1, j + 2, j + 3]); return dir === 'd' ? gs.slice(0, m) : dir === 'a' ? gs.slice(-m) : gs; }
    if (dir !== 'u') return trecho(c, n, dir === 'a');
    var a = trecho(c, n, true), d = trecho(c, n, false); if (c.o.length === 1 && d.length) d.shift(); return a.concat(d);
  }
  /* dedos: um por casa, corda por corda (6 a 1 subindo; 1 a 6 descendo, com a célula de trás para a frente) */
  function dedos(c, casa, dir) {
    var alt = Math.max.apply(null, c.d.map(function (x) { return x[1]; })), up = [], k;
    for (k = 6; k - alt >= 1; k--) up.push(c.d.map(function (x) { return { s: k - x[1], f: casa + x[0] - 1, ded: x[0] }; }));
    var dn = up.slice().reverse().map(function (g) { return g.slice().reverse(); });
    return dir === 'a' ? up : dir === 'd' ? dn : up.concat(dn);
  }
  /* microarpejos: quatro tétrades descem 7-5-3-1 com as fundamentais em quartas (cordas 1 a 6), sobe um grau, quatro sobem 1-3-5-7 (cordas 6 a 1).
     Cada tétrade usa três cordas: 2-1-1 descendo e 1-1-2 subindo. pal: 'b' palheta para baixo, 'c' para cima.
     Devolve as voltas que cabem inteiras no braço, da mais grave à mais aguda. g: grau da primeira fundamental; j: lugar dela na escala corrida */
  var SOLTA = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 };
  function micro(pcs, casas) {
    var A = [], m, j, out = []; for (m = 28; m <= 64 + casas; m++) if (pcs.indexOf(m % 12) >= 0) A.push(m);
    function volta(j) {
      var ns = [], k; function poe(i, s, pal) { ns.push({ s: s, f: A[i] - SOLTA[s], pal: pal }); }
      for (k = 0; k < 4; k++) { var d = j - 3 * k, s = 3 + k; poe(d + 6, s - 2, 'b'); poe(d + 4, s - 2, 'c'); poe(d + 2, s - 1, 'c'); poe(d, s, 'c'); }
      for (k = 0; k < 4; k++) { var u = j - 8 + 3 * k, t = 6 - k; poe(u, t, 'b'); poe(u + 2, t - 1, 'b'); poe(u + 4, t - 2, 'b'); poe(u + 6, t - 2, 'c'); }
      return ns;
    }
    for (j = 9; j + 7 < A.length; j++) {
      var ns = volta(j), fs = ns.map(function (n) { return n.f; }), lo = Math.min.apply(null, fs), hi = Math.max.apply(null, fs);
      if (lo >= 0 && hi <= casas) out.push({ j: j, g: pcs.indexOf(A[j] % 12), lo: lo, hi: hi, notas: ns });
    }
    return out;
  }
  /* as voltas em sequência pelo braço: cada uma começa dois graus acima da anterior, passando pela que sai do 1º grau */
  function escada(vs) { var a = vs.filter(function (v) { return v.g === 0; })[0] || vs[0]; return a ? vs.filter(function (v) { return (v.j - a.j) % 2 === 0; }) : []; }
  /* desenho estendido da pentatônica: a Reta toca as três notas de cada corda (corrida); as outras células usam cada altura uma vez */
  function lista(c, p) { return c.id === 'reta' && p.corrida || p.notas; }
  /* nota que existe em duas cordas (u): escolhe o caminho que menos troca de corda e, no empate, o que menos anda pelas casas */
  function cordas(ns) {
    var l = ns.filter(Boolean), ant = null, tab = l.map(function (N) {
      var at = (N.n.u ? [N.n, N.n.u] : [N.n]).map(function (n) {
        var b = { n: n, c: 0, de: 0 }; if (!ant) return b; b.c = Infinity;
        ant.forEach(function (a, i) { var c = a.c + Math.abs(a.n.s - n.s) + Math.abs(a.n.f - n.f) * .01; if (c < b.c) { b.c = c; b.de = i; } }); return b;
      }); return (ant = at);
    }), i, k = 0; if (!l.length) return ns;
    ant.forEach(function (a, j) { if (a.c < ant[k].c) k = j; });
    for (i = l.length - 1; i >= 0; i--) { l[i].n = tab[i][k].n; k = tab[i][k].de; }
    return ns;
  }
  /* ligados: a palheta toca a primeira nota de cada corda; a seguinte, na mesma corda, posição (p) e forma (v), sai só da mão esquerda.
     l: 'H' hammer-on (casa mais alta), 'P' pull-off (casa mais baixa) */
  function liga(ns) { ns.forEach(function (N, i) { var A = ns[i - 1]; if (N) N.l = A && A.n.s === N.n.s && A.n.f !== N.n.f && A.p === N.p && A.v === N.v ? N.n.f > A.n.f ? 'H' : 'P' : ''; }); return ns; }
  /* pelo braço: a mesma célula em cada posição, da mais grave à mais aguda. No vai e volta, uma sobe e a próxima desce.
     A posição nova entra sempre no começo de um tempo (null = pausa para a mão andar). Devolve as notas e onde cada posição começa. */
  function percurso(c, todas, dir, r) {
    var ns = [], ini = [], g = 0;
    todas.forEach(function (p) {
      var L = lista(c, p), gs = gera(c, L.length, dir === 'u' && !c.mic ? (ini.length % 2 ? 'd' : 'a') : dir); if (!gs.length) return;
      while (ns.length % r) ns.push(null);
      ini.push({ i: ns.length, p: p });
      gs.forEach(function (x) { x.forEach(function (y, k) { ns.push({ n: L[y], g: g, ini: k === 0, fim: k === x.length - 1, p: p }); }); g++; });
    });
    return { notas: ns, ini: ini };
  }
  /* micro arpejos: as formas de um grupo de três cordas, da pestana para o corpo. No vai e volta, a volta não repete as formas das pontas, para o loop não gaguejar.
     Cada nota leva a sua forma em v; o g conta as formas na ordem em que soam */
  function inversoes(c, formas, dir) {
    var ns = [], up = formas.map(function (v) { return [v, true]; }), dn = formas.slice().reverse().map(function (v) { return [v, false]; });
    (dir === 'a' ? up : dir === 'd' ? dn : up.concat(dn.slice(1, -1))).forEach(function (x, g) {
      var sobe = c.alt ? (g % 2 === 0) === (dir !== 'd') : x[1];
      poeForma(ns, c, x[0], sobe, g);
    });
    return ns;
  }
  function poeForma(ns, c, v, sobe, g) { c.t.forEach(function (y, k) { ns.push({ n: v.notas[sobe ? y : 2 - y], v: v, g: g, ini: k === 0, fim: k === c.t.length - 1 }); }); }
  /* em 2 cordas: as inversões de uma tríade num par vizinho, duas notas numa corda e uma na outra. iv: tônica, 3ª e 5ª em semitons; par: [grave, aguda].
     Cada inversão tem uma digitação só no par inteiro. Vale a que abre até cinco casas, de preferência com as duas notas na corda grave; se nenhuma cabe, a que abre seis */
  function duplas(raiz, iv, par, casas) {
    var a = par[0], b = par[1], d = SOLTA[b] - SOLTA[a], out = [];
    [0, 1, 2].forEach(function (inv) {
      var x = iv[inv], y = (iv[(inv + 1) % 3] - x + 12) % 12, z = (iv[(inv + 2) % 3] - x + 12) % 12, f, melhor = null;
      [[[a, 0], [a, y], [b, z - d]], [[a, 0], [b, y - d], [b, z - d]]].forEach(function (g, k) {
        var fs = g.map(function (n) { return n[1]; }), abre = Math.max.apply(null, fs) - Math.min.apply(null, fs), junto = k ? z - y : y;
        if (junto > 4 || abre > 5) return; if (!melhor || melhor.abre > 4 && abre < melhor.abre) melhor = { g: g, abre: abre };
      });
      if (melhor) for (f = (raiz + x - SOLTA[a] % 12 + 24) % 12; f <= casas; f += 12) if (melhor.g.every(function (n) { return f + n[1] >= 0 && f + n[1] <= casas; })) out.push({ inv: inv, abre: melhor.abre, notas: melhor.g.map(function (n) { return { s: n[0], f: f + n[1] }; }) });
    });
    return out.sort(function (p, q) { return p.notas[0].f - q.notas[0].f; });
  }
  /* a mesma forma nos pares 6 5, 4 3 e 2 1, uma oitava acima a cada par: anda 2 casas e depois 3. ds: as formas dos cinco pares.
     Perto do fim do braço a última pode ter só dois pares; com um só não há passagem, e ela fica de fora */
  function diagonais(ds) {
    return ds[0].map(function (v) {
      var out = [v]; [[2, 2], [4, 5]].forEach(function (x) { var w = ds[x[0]].filter(function (u) { return u.inv === v.inv && u.notas[0].f === v.notas[0].f + x[1]; })[0]; if (w) out.push(w); }); return out;
    }).filter(function (l) { return l.length > 1; });
  }
  /* no vai e volta, uma inversão sobe pelas cordas e a seguinte desce; o loop volta pelas do meio, sem salto */
  function pelasCordas(c, ds, dir) {
    var ns = [], g = 0, l = dir === 'd' ? ds.slice().reverse() : dir === 'a' ? ds : ds.length > 1 ? ds.concat(ds.slice(1, -1).reverse()) : ds.concat(ds);
    l.forEach(function (d, k) { var sobe = dir === 'a' || dir === 'u' && k % 2 === 0; (sobe ? d : d.slice().reverse()).forEach(function (v) { poeForma(ns, c, v, sobe, g++); }); });
    return ns;
  }
  /* II-V-I: as cinco regiões da mão num tom, uma por forma do CAGED. Servem também ao menor: as tônicas são as mesmas. Cinco casas seguidas têm todas as alturas, então nenhum arpejo fica com buraco */
  function regioes5(raiz) {
    var R = (raiz + 8) % 12; /* a tônica na 6ª corda */
    return [['E', 11], ['D', 1], ['C', 4], ['A', 6], ['G', 8]].map(function (x) { return { nome: 'Forma ' + x[0], lo: (R + x[1]) % 12 }; }).sort(function (a, b) { return a.lo - b.lo; }).map(function (x, i) { return { i: i, nome: x.nome, lo: x.lo, hi: x.lo + 4, cheio: true }; });
  }
  /* as notas de um arpejo dentro da região, uma por altura; a que existe em duas cordas leva a outra em u. m: altura; pc: de 0 a 11 */
  function naRegiao(pcs, lo) {
    var vis = {}, out = [], c, f, m, x;
    for (c = 6; c >= 1; c--) for (f = lo; f <= lo + 4; f++) { m = SOLTA[c] + f; if (pcs.indexOf(m % 12) < 0) continue; x = { s: c, f: f, m: m, pc: m % 12 }; if (!vis[m]) out.push(vis[m] = x); else vis[m].u = x; }
    return out.sort(function (a, b) { return a.m - b.m; });
  }
  /* um compasso: a célula anda pelo arpejo e, na ponta da região, vira sem repetir a nota */
  function compasso(c, n, i, d, tam) {
    var ix = [], b = i, viras = 0, seg = 0;
    while (ix.length < tam) {
      var cel = c.o.map(function (x) { return b + d * x; });
      if (cel.some(function (x) { return x < 0 || x >= n; })) { if (!ix.length || seg++) return null; d = -d; viras++; b = ix[ix.length - 1] + d; continue; }
      seg = 0; cel.forEach(function (x) { ix.push(x); }); b += d * c.p;
    }
    return { ix: ix.slice(0, tam), d: d, viras: viras };
  }
  /* a linha inteira. Cada compasso c tem L (notas do arpejo na região), t (tônica do acorde) e 3ª (tr); sobe: sentido pedido, só no começo de uma passada.
     Na troca de acorde a linha anda meio tom ou um tom, de preferência para a 3ª do acorde novo. Entre todos os caminhos, fica o de menor custo */
  function linha(c, comps, tam) {
    var ant = null, tab = comps.map(function (C) {
      var out = [], n = C.L.length;
      [1, -1].forEach(function (d) {
        if (C.sobe !== undefined && (d > 0) !== C.sobe) return;
        for (var i = 0; i < n; i++) {
          var x = compasso(c, n, i, d, tam); if (!x) continue;
          var a = C.L[x.ix[0]], z = C.L[x.ix[tam - 1]], e = { ix: x.ix, d: x.d, fim: z.m, de: -1, c: x.viras * .4 }, m = Infinity;
          if (C.sobe !== undefined) e.c += (d > 0 ? i : n - 1 - i) - (a.pc === C.t ? 1.5 : 0);
          if (C.pousa) e.c -= z.pc === C.t || z.pc === C.tr ? 1.5 : 0;
          if (ant) {
            ant.forEach(function (A, k) { var g = Math.abs(A.fim - a.m), v = A.c + (C.sobe !== undefined ? g * .3 : g > 2 ? 50 + g : g ? g - 1 : 8) + (C.sobe === undefined && A.d !== d ? .6 : 0); if (v < m) { m = v; e.de = k; } });
            e.c += m - (C.sobe === undefined && a.pc === C.tr ? .7 : 0);
          }
          out.push(e);
        }
      });
      return (ant = out);
    }), k = 0, i, res = [];
    if (!ant || !ant.length) return []; ant.forEach(function (a, j) { if (a.c < ant[k].c) k = j; });
    for (i = tab.length - 1; i >= 0; i--) { res[i] = tab[i][k].ix.map(function (x) { return comps[i].L[x]; }); k = tab[i][k].de; }
    return res;
  }
  /* ciclo: os 12 tons em quartas (passo 5) ou quintas (passo 7), a partir do desenho em que a mão está.
     Na mesma região, cada tom usa o desenho mais perto do ponto de partida; andando, o próximo na direção em que a mão vai, e no fim do braço ela volta.
     lista(raiz) devolve os desenhos do tom, com lo, hi e cheio (não cortado pelo fim do braço) */
  function ciclo(raiz, pos, passo, anda, lista) {
    var meio = function (x) { return (x.lo + x.hi) / 2; }, bons = function (r) { var l = lista(r), b = l.filter(function (x) { return x.cheio; }); return b.length ? b : l; };
    var a = lista(raiz).filter(function (x) { return x.i === pos; })[0], out = [], onde, vai = 1, k; if (!a) return out;
    function perto(l) { return l.reduce(function (m, x) { return !m || Math.abs(meio(x) - onde) < Math.abs(meio(m) - onde) ? x : m; }, null); }
    out.push(junta(a, raiz)); onde = meio(a);
    for (k = 1; k < 12; k++) (function (r) {
      var l = bons(r), x; if (!l.length) return;
      if (anda) { var frente = function () { return perto(l.filter(function (y) { return (meio(y) - onde) * vai > 0; })); }; x = frente(); if (!x) { vai = -vai; x = frente() || perto(l); } onde = meio(x); } else x = perto(l);
      out.push(junta(x, r));
    })((raiz + k * passo) % 12);
    return out;
  }
  function junta(x, r) { return { i: x.i, nome: x.nome, lo: x.lo, hi: x.hi, notas: x.notas, corrida: x.corrida, raiz: r }; }
  function embaralha(rnd) { rnd = rnd || Math.random; var a = [1, 2, 3, 4], i, j, t; do for (i = 3; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } while (CEL.some(function (c) { return c.d && c.d.map(function (x) { return x[0]; }).join() === a.join(); })); return a; }
  function graus(c) { if (c.d) return c.d.map(function (x) { return x[0]; }); var m = Math.min.apply(null, c.o); return c.o.map(function (x) { return x - m + 1; }); }
  /* exercício novo: começa no 1, sem repetir a nota, com saltos que a mão alcança e saída perto da próxima volta */
  function sorteia(rnd) {
    rnd = rnd || Math.random; var tam = [3, 4, 4, 5, 6][Math.floor(rnd() * 5)], o, k, x, ok, t = 0;
    do {
      o = [0]; for (k = 1; k < tam; k++) { do x = Math.floor(rnd() * 6); while (x === o[k - 1] || Math.abs(x - o[k - 1]) > 3); o.push(x); }
      var reto = o.every(function (v, i) { return v === i; }), dif = o.filter(function (v, i) { return o.indexOf(v) === i; }).length;
      ok = !reto && o[tam - 1] !== (Math.max.apply(null, o) >= 4 ? 2 : 1) && o[tam - 1] !== 1 && dif >= 3 && Math.abs(o[tam - 1] - 1) <= 3;
    } while (!ok && ++t < 200);
    return { o: o, p: Math.max.apply(null, o) >= 4 && rnd() < .4 ? 2 : 1, r: tam };
  }
  /* o acorde de uma volta: a maior tríade ou tétrade em terças que cabe nas notas, com no máximo uma de passagem.
     pcs: alturas de 0 a 11 na ordem em que soam; a mais grave tem preferência como fundamental. Devolve { r, q, x: notas de passagem } ou null */
  var TET = { maj7: [0, 4, 7, 11], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9], mMaj7: [0, 3, 7, 11], 'maj7#5': [0, 4, 8, 11], '7#5': [0, 4, 8, 10] }, TRI = { maj: [0, 4, 7], min: [0, 3, 7], dim: [0, 3, 6], aug: [0, 4, 8] };
  function acorde(pcs, grave) {
    var u = pcs.filter(function (x, i) { return pcs.indexOf(x) === i; }), ord = [grave].concat(u.filter(function (x) { return x !== grave; })), t, i, q, T;
    for (t = 0; t < 2; t++) { T = t ? TRI : TET; for (i = 0; i < ord.length; i++) for (q in T) if (u.length - T[q].length <= 1 && T[q].every(function (v) { return u.indexOf((ord[i] + v) % 12) >= 0; })) return { r: ord[i], q: q, x: u.length - T[q].length }; }
    return null;
  }
  window.SeqMotor = { CORDAS2: CORDAS2, dasQuartas: dasQuartas, duplasPar: duplasPar, tercaSexta: tercaSexta, duplasPos: duplasPos, regioes5: regioes5, naRegiao: naRegiao, linha: linha, inversoes: inversoes, duplas: duplas, diagonais: diagonais, pelasCordas: pelasCordas, CEL_ARP: CEL_ARP, liga: liga, cordas: cordas, micro: micro, escada: escada, acorde: acorde, CEL: CEL, gera: gera, percurso: percurso, ciclo: ciclo, trecho: trecho, graus: graus, sorteia: sorteia, dedos: dedos, embaralha: embaralha };

  /* ponte: o que o app.js empresta (som, relógio, braço) */
  /* P.arp: a mesma tela na aba Arpejos, com os estudos de lá e a fonte de notas em C.grupos (as formas de cada grupo de cordas) */
  window.SeqTela = function (P) {
    var ARP = !!P.arp, FAMS = ARP ? FAM_ARP : FAM, CELS = ARP ? CEL_ARP : CEL, GUARDA = ARP ? 'fretta.seq.arp' : 'fretta.seq';
    var $ = function (i) { return document.getElementById(i); }, cx = $(ARP ? 'a-seq' : 's-seq'), NS = 'http://www.w3.org/2000/svg', calmo = window.matchMedia('(prefers-reduced-motion: reduce)');
    var E = { fam: 'salto', id: 'ter', dir: 'd', d1: '', r: 2, bpm: 72, casa: 5, sd: null, clk: true, lig: false, perc: false, sw: false, cic: 0, tip: 2, ag: 1, meu: { o: [0, 2, 1, 3], p: 1, r: 4 }, salvos: [] }, C = null, notas = [], grupos = [], lin = [], T = null, chave = '', anel = null, topo, inis = [], serie = null, cifs = {}, indo = false, voltas = {}, maoK = '';
    if (ARP) { E.fam = 'inv'; E.id = 'i123'; E.dir = 'a'; E.r = 3; E.cor = 3; E.par = 4; E.reg = 3; E.so = false; }
    try { var g = JSON.parse(localStorage.getItem(GUARDA) || 'null'); if (g) { ['fam', 'id', 'dir', 'd1', 'r', 'bpm', 'clk', 'lig', 'casa', 'perc', 'sw', 'cic', 'tip', 'ag', 'cor', 'par', 'reg', 'so'].forEach(function (k) { if (typeof g[k] === typeof E[k]) E[k] = g[k]; }); E.bpm = Math.max(40, Math.min(220, E.bpm | 0)); if (val(g.meu)) E.meu = g.meu; if (Array.isArray(g.salvos)) E.salvos = g.salvos.filter(val).slice(0, 12); } } catch (e) { /* ok */ }
    /* a tela abre sempre na escala: o exercício de dedos troca as notas do braço, então só entra quando a pessoa pede */
    if (E.fam === 'dedo') { E.fam = 'ordem'; E.id = 'reta'; E.r = 2; } E.casa = Math.max(1, Math.min(P.casas - 3, E.casa | 0));
    if (ARP) { E.perc = false; if (!(E.reg >= 0 && E.reg <= 4 && E.reg % 1 === 0)) E.reg = 3; if (!P.cordas[E.cor]) E.cor = 3; if (!P.pares[E.par]) E.par = 4; if (!FAMS.some(function (f) { return f[0] === E.fam; })) E.fam = 'inv'; }
    if (!RIT.some(function (x) { return x[0] === E.r; })) E.r = 4; if ('adu'.indexOf(E.dir) < 0) E.dir = 'd'; if ('adu'.indexOf(E.d1) < 0) E.d1 = ''; if (E.cic !== 5 && E.cic !== 7) E.cic = 0; if (!TIPS[E.tip]) E.tip = 2; if (!(E.ag >= 1 && E.ag <= 5 && E.ag % 1 === 0)) E.ag = 1;
    function val(c) { return !!c && Array.isArray(c.o) && c.o.length > 0 && c.o.length <= 8 && c.o.every(function (x) { return x === (x | 0) && x >= 0 && x <= 7; }) && c.p >= 1 && c.p <= 4 && c.r >= 2 && c.r <= 6; }
    function guarda() { try { localStorage.setItem(GUARDA, JSON.stringify(E)); } catch (e) { /* ok */ } }
    function h(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; if (t === 'button') e.type = 'button'; return e; }
    function el(n, a, p, t) { var e = document.createElementNS(NS, n), k; for (k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; p.appendChild(e); return e; }
    function ic(d) { return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + d + '"/></svg>'; }
    function bt(txt, d, fn, c) { var b = h('button', c); b.innerHTML = (d ? ic(d) : '') + '<span></span>'; b.lastChild.textContent = txt; b.addEventListener('click', fn); return b; }
    /* o ícone do exercício é o desenho do movimento */
    function traco(c) {
      if (c.ic) { var tp = Math.max.apply(null, [].concat.apply([], c.ic)), X = function (i) { return (2.500 + i * 17 / (c.ic.length - 1)).toFixed(1); }, Y = function (v) { return (12 - v / tp * 10).toFixed(1); }; return '<svg class="sq-tr" viewBox="0 0 22 14" aria-hidden="true">' + c.ic.map(function (d, i) { return (d.length > 1 ? '<path d="M' + X(i) + ' ' + Y(d[0]) + 'V' + Y(d[1]) + '"/>' : '') + d.map(function (v) { return '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="1.700"/>'; }).join(''); }).join('') + '</svg>'; }
      var v = c.d ? c.d.map(function (x) { return x[0] + x[1] * 2; }) : c.o.length > 1 ? c.o : [0, 1, 2, 3], a = Math.min.apply(null, v), z = Math.max.apply(null, v), pt = v.map(function (x, i) { return [(2 + i * 18 / (v.length - 1)).toFixed(1), (12 - (x - a) / (z - a || 1) * 10).toFixed(1)]; });
      return '<svg class="sq-tr" viewBox="0 0 22 14" aria-hidden="true"><path d="M' + pt.join('L') + '"/>' + (pt.length < 7 ? pt.map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="1.700"/>'; }).join('') : '') + '</svg>';
    }
    function sete() { return C.n === 7; }
    /* na pentatônica a família Double stops fica só com as quartas */
    function quartas() { return !ARP && !!C && C.n === 5 && dasQuartas(P.pcs(C.raiz)); }
    function tip() { return sete() ? E.tip : 3; }
    function vale(c) { return !c.so7 || sete() || c.f === 'par' && !c.ts && quartas(); }
    function nome(c) { return !sete() && c.n5 || c.n; }
    function cel() {
      if (E.fam === 'dedo' && E.id === 'sd' && E.sd) return { id: 'sd', f: 'dedo', v: 3, n: E.sd.join('-'), d: E.sd.map(function (x) { return [x, 0]; }), r: 4, q: 'Ordem sorteada: sem hábito para ajudar, cada dedo precisa pensar.' };
      if (E.fam === 'meu') return { id: 'meu', n: 'Minha célula', o: E.meu.o, p: E.meu.p };
      return CELS.filter(function (c) { return c.id === E.id && vale(c); })[0] || E.fam === 'par' && quartas() && CELS.filter(function (c) { return c.f === 'par'; })[0] || CELS.filter(function (c) { return ARP || c.id === 'reta'; })[0];
    }
    var ICO = { dado: 'M3 3h10v10H3zM6 6v.01M10 10v.01M8 8v.01M10 6v.01M6 10v.01', a: 'M8 13V3M4 7l4-4 4 4', d: 'M8 3v10M4 9l4 4 4-4', u: 'M5 13V3M2 6l3-3 3 3M11 3v10M8 10l3 3 3-3', lixo: 'M3 4.500h10M6.500 4.500V3h3v1.500M4.500 4.500l.6 8.500h5.800l.6-8.500', est: 'M8 2.500l1.700 3.500 3.800.5-2.800 2.700.7 3.800L8 11.200 4.600 13l.7-3.800L2.500 6.500l3.800-.5z', apaga: 'M6 4h7v8H6L2.500 8zM8 6.500l3 3M11 6.500l-3 3' };

    /* ---- moldura, montada uma vez ---- */
    cx.innerHTML = '<h2 class="sq-ti">Exercícios em tablatura</h2><div class="sq-l1"><div class="sq-fam" role="group" aria-label="Família"></div><div class="sq-dir" role="group" aria-label="Sentido"></div><button type="button" class="sq-perc" title="A mesma célula em todas as posições, subindo pelo braço">' + ic('M1.500 9.500h3.500v4H1.500zM6.250 6h3.500v4h-3.500zM11 2.500h3.500v4H11z') + '<span>Pelo braço</span></button><select class="sq-rit" aria-label="Ritmo" title="Ritmo"></select><div class="sq-bpm"><button type="button" aria-label="Diminuir o andamento">−</button><output></output><small>BPM</small><button type="button" aria-label="Aumentar o andamento">+</button></div><button type="button" class="sq-clk" role="switch" title="Metrônomo" aria-label="Metrônomo">' + ic('M5.500 2.500h5l2.500 11H3zM8 10l3.500-6') + '</button><button type="button" class="sq-play"></button></div><div class="sq-l2"><div class="sq-cels"></div></div><div class="sq-mont"></div><p class="sq-vazio"></p><div class="sq-pal"><div class="sq-rol" tabindex="0" role="group" aria-label="Tablatura"><div class="sq-tab"></div></div><div class="sq-cq" role="group" aria-label="Ciclo pelos 12 tons"><div class="sq-pq2" role="group" aria-label="Sentido do ciclo"></div><div class="sq-roda"><div class="sq-meio"><b></b><small></small></div></div></div></div><div class="sq-dica" aria-live="polite"><p></p><p class="sq-pq"></p></div><div class="sq-lg"></div>';
    var q = function (s) { return cx.querySelector(s); }, fam = q('.sq-fam'), dir = q('.sq-dir'), rit = q('.sq-rit'), cels = q('.sq-cels'), mont = q('.sq-mont'), rol = q('.sq-rol'), tab = q('.sq-tab'), play = q('.sq-play'), out = q('.sq-bpm output'), bb = cx.querySelectorAll('.sq-bpm button');
    /* um estudo só não é escolha: vira título. Com dois ou mais, voltam a ser botões */
    if (FAMS.length === 1) { var so = h('span', 'sq-so'); so.innerHTML = ic(FAMS[0][2]); so.appendChild(document.createTextNode(FAMS[0][1])); so.dataset.c = 'arp'; fam.appendChild(so); }
    else FAMS.forEach(function (f) { var b = bt(f[1], f[2], function () { if (E.fam === f[0]) return; if (ARP) serie = null; sentido(false); if (f[0] === 'dedo') { E.d0 = E.dir; E.dir = 'u'; } else if (E.fam === 'dedo' && E.d0) E.dir = E.d0; E.fam = f[0]; if (f[0] === 'meu') E.r = E.meu.r; else { var c = CELS.filter(function (x) { return x.f === f[0] && vale(x); })[0]; E.id = c.id; E.r = c.r; } muda(); }); b.dataset.f = b.dataset.c = f[0]; fam.appendChild(b); });
    /* o grupo de três cordas ou o par; o ícone é o braço visto de frente, com a 1ª corda em cima, como na tablatura */
    if (ARP) (function () {
      [[P.cordas, 'cor', '', 'Grupo de cordas'], [P.pares, 'par', ' sq-pares', 'Par de cordas']].forEach(function (X) {
        var w = h('div', 'sq-cor' + X[2]), g = h('div', 'sq-cg'); w.appendChild(h('span', 'sq-rt', 'Cordas')); g.setAttribute('role', 'group'); g.setAttribute('aria-label', X[3]);
        X[0].forEach(function (set, i) {
          var b = h('button', ''), s = ''; for (var k = 1; k <= 6; k++) s += '<path' + (set.indexOf(k) < 0 ? ' class="f"' : '') + ' d="M1.500 ' + (k * 2.4 - .4) + 'h13"/>';
          b.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true">' + s + '</svg><span>' + set.join(' ') + '</span>'; b.dataset.s = i; b.setAttribute('aria-label', 'Cordas ' + set.join(', ').replace(/, (\d)$/, ' e $1'));
          b.addEventListener('click', function () { if (E[X[1]] === i) return; E[X[1]] = i; muda(); }); g.appendChild(b);
        });
        w.appendChild(g); fam.parentNode.insertBefore(w, dir);
      });
      /* no II-V-I, a escolha é a região: cinco casas de onde a mão não sai */
      var w2 = h('div', 'sq-cor sq-regs'), g2 = h('div', 'sq-cg'); w2.appendChild(h('span', 'sq-rt', 'Casas')); g2.setAttribute('role', 'group'); g2.setAttribute('aria-label', 'Região do braço');
      for (var j = 0; j < 5; j++) (function (j) { var b = h('button', '', ''); b.dataset.s = j; b.addEventListener('click', function () { if (E.reg === j) return; E.reg = C.pos = j; serie = null; muda(); }); g2.appendChild(b); })(j);
      w2.appendChild(g2); fam.parentNode.insertBefore(w2, dir);
    })();
    [['a', 'Sobe'], ['d', 'Desce'], ['u', 'Vai e volta']].forEach(function (x) { var b = bt(x[1], ICO[x[0]], function () { E.dir = x[0]; muda(); }); b.dataset.d = x[0]; b.title = x[1]; dir.appendChild(b); });
    /* swing de jazz: vale só na colcheia. A primeira dura cerca de dois terços do tempo e, quanto mais rápido, mais reta fica */
    function suingue() { return E.sw && E.r === 2; }
    function longa() { return 2 / 3 - Math.max(0, E.bpm - 120) * .001; }
    /* série: a célula passa por várias posições (Pelo braço) ou por vários tons (Ciclo). A régua, as setas e a tônica levam a qualquer trecho */
    function emSerie() { return (E.perc || noCiclo()) && E.fam !== 'dedo' && !ehPar(); }
    function noCiclo() { return !!E.cic && (ARP ? ehCad() : E.fam !== 'dedo' && !ehPar()); }
    function ehPar() { return E.fam === 'par' && (sete() || quartas()); }
    /* as cordas da vez: a corda de cima (E.ag) fica ao trocar de intervalo */
    function conj(c) { var l = CORDAS2[c.ts ? 'ts' : tip()]; return l.filter(function (x) { return x[x.length - 1] === E.ag; })[0] || l[0]; }
    function ehCad() { return E.fam === 'cad'; }
    function ehDuo() { return E.fam === 'duo'; }
    /* micro arpejos: as formas do exercício da vez, na ordem em que as setas da cifra passam por elas */
    function formasVez(c) { return !ehDuo() ? C.grupos[E.cor] : c.pares ? [].concat.apply([], diagonais(C.duos)) : C.duos[E.par]; }
    function pintaReg() { if (ARP && C) [].forEach.call(q('.sq-regs .sq-cg').children, function (b, i) { var x = C.todas[i]; b.textContent = x.lo + '–' + x.hi; b.title = x.nome; b.setAttribute('aria-label', 'Casas ' + x.lo + ' a ' + x.hi + ', ' + x.nome); b.setAttribute('aria-pressed', String(i === E.reg)); }); }
    function vai(p) { if (ARP) E.reg = C.pos = p.i; indo = true; try { P.vai(p.i, p.raiz); } finally { indo = false; } }
    function aqui(p) { return noCiclo() ? p.raiz === C.raiz : p.i === C.pos; }
    function comeco() { if (!emSerie()) return 0; var x = inis.filter(function (y) { return aqui(y.p); })[0]; if (!x && ehMicro() && !noCiclo()) { var m = daMao(inis.map(function (y) { return y.p; })); x = inis.filter(function (y) { return y.p === m; })[0]; } return x ? x.i : 0; }
    function trechos() {
      if (ehMicro()) { if (!C.todas.length) return []; if (!noCiclo()) return serie || (serie = escada(regioes(C.raiz)).map(function (v, k) { return { i: v.des, nome: 'Região ' + (k + 1), lo: v.lo, hi: v.hi, notas: v.notas, raiz: C.raiz }; })); }
      if (!noCiclo()) return C.todas; if (serie) return serie; if (!C.todas.length) return (serie = []);
      if (!ehMicro()) return (serie = ciclo(C.raiz, C.pos, E.cic, E.perc, P.desenhos));
      var a = daMao(regioes(C.raiz)); serie = a ? ciclo(C.raiz, a.i, E.cic, E.perc, regioes) : []; serie.forEach(function (p) { p.i = regioes(p.raiz)[p.i].des; }); return serie;
    }
    /* microarpejos: as voltas de um tom, cada uma ligada ao desenho da escala mais perto (des), que é o que o braço mostra */
    function ehMicro() { return E.fam === 'arp' && E.id === 'micro' && sete(); }
    function meio(x) { return (x.lo + x.hi) / 2; }
    function perto(l, casa) { return l.reduce(function (m, x) { return !m || Math.abs(meio(x) - casa) < Math.abs(meio(m) - casa) ? x : m; }, null); }
    function regioes(raiz) { return voltas[raiz] || (voltas[raiz] = micro(P.pcs(raiz), P.casas).map(function (v, k) { var d = perto(P.desenhos(raiz), meio(v)); return { i: k, des: d ? d.i : 0, lo: v.lo, hi: v.hi, cheio: true, notas: v.notas, g: v.g, j: v.j }; })); }
    function daMao(l) { var d = C.todas.filter(function (x) { return x.i === C.pos; })[0]; return d ? perto(l, meio(d)) : null; }
    /* a regra dos microarpejos desce e sobe: ao entrar, o sentido vira vai e volta; ao sair, volta ao que estava */
    function sentido(novo) { var era = E.fam === 'arp' && E.id === 'micro'; if (novo && !era) { E.d1 = E.dir; E.dir = 'u'; } else if (!novo && era && E.d1) E.dir = E.d1; if (novo !== era && serie) { if (noCiclo()) vai(serie[0]); serie = null; } }
    q('.sq-perc').addEventListener('click', function () { E.perc = !E.perc; serie = null; if (E.perc && !E.cic && trechos().length) vai(trechos()[0]); muda(); });
    /* ao sair do ciclo, volta ao tom em que a pessoa estava */
    function mudaCiclo(v) { var casa = !v && serie && serie[0]; E.cic = v; serie = null; if (casa) vai(casa); muda(); }
    q('.sq-l2').insertBefore(bt('Ciclo', 'M13.500 8a5.500 5.500 0 1 1-1.800-4.050M12 1.500v2.700H9.300', function () { mudaCiclo(E.cic ? 0 : 5); }, 'sq-cic'), q('.sq-ger')); q('.sq-cic').title = 'O mesmo exercício pelos 12 tons';
    q('.sq-l2').insertBefore(bt('Ligados', 'M2.500 7.500c2-5 9-5 11 0M2 12a1.200 1.200 0 1 0 2.400 0a1.200 1.200 0 1 0-2.400 0M11.600 12a1.200 1.200 0 1 0 2.400 0a1.200 1.200 0 1 0-2.400 0', function () { E.lig = !E.lig; muda(); }, 'sq-lig'), q('.sq-cic'));
    if (ARP) { q('.sq-l2').insertBefore(bt('Sobreposto', 'M2 6l6-3.500L14 6L8 9.500zM2 10l6 3.500L14 10', function () { E.so = !E.so; muda(); }, 'sq-sob'), q('.sq-cic')); q('.sq-sob').title = 'Troca cada arpejo pelo que nasce na 3ª do acorde'; }
    /* o modo do II-V-I acompanha o acorde da tela; escolher aqui troca o acorde */
    if (ARP) (function () {
      var g = h('div', 'sq-cg sq-modo'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Tom do II-V-I');
      [['Maior', false], ['Menor', true]].forEach(function (x) { var b = h('button', '', x[0]); b.dataset.m = x[1]; b.addEventListener('click', function () { P.modo(x[1]); }); g.appendChild(b); });
      q('.sq-l2').insertBefore(g, q('.sq-sob'));
    })();
    function ligando() { return E.lig && !ehMicro() && !ehPar() && (!ARP || ehDuo()); }
    [[5, 'Quartas'], [7, 'Quintas']].forEach(function (x) { var b = h('button', '', x[1]); b.dataset.p = x[0]; b.addEventListener('click', function () { if (E.cic !== x[0]) { E.cic = x[0]; serie = null; muda(); } }); q('.sq-pq2').appendChild(b); });
    /* o círculo: Dó em cima, quintas no sentido do relógio */
    var tons = []; (function () { var k; for (k = 0; k < 12; k++) (function (k) { var b = h('button', ''), a = k * Math.PI / 6; b.style.left = 50 + 41 * Math.sin(a) + '%'; b.style.top = 50 - 41 * Math.cos(a) + '%'; b.addEventListener('click', function () { irPara(k * 7 % 12); }); q('.sq-roda').appendChild(b); tons.push(b); })(k); })();
    function irPara(r) { var p = trechos().filter(function (x) { return x.raiz === r; })[0]; if (!p) return; vai(p); segueDaqui(); }
    function segueDaqui() { pintaRoda(); if (T) { para(); toca(comeco()); } else if (topo) rol.scrollTo({ top: Math.floor(comeco() / topo.cols) * topo.H, behavior: calmo.matches ? 'auto' : 'smooth' }); }
    function pintaRoda() {
      pintaReg(); if (!noCiclo() || !C) return; var prox = (C.raiz + E.cic) % 12;
      tons.forEach(function (b, k) { var r = k * 7 % 12, e = r === C.raiz ? 'agora' : r === prox ? 'prox' : ''; b.textContent = P.tom(r); b.className = e; b.setAttribute('aria-label', P.tom(r) + (e === 'agora' ? ', tom atual' : e ? ', próximo tom' : '')); if (e === 'agora') b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      q('.sq-meio b').textContent = P.tom(C.raiz); q('.sq-meio small').textContent = 'depois ' + P.tom(prox); marca(q('.sq-pq2'), 'p', String(E.cic));
    }
    RIT.forEach(function (r) { var o = h('option', '', r[1]); o.value = r[0]; rit.appendChild(o); });
    rit.addEventListener('change', function () { E.sw = rit.value === 's'; E.r = E.sw ? 2 : +rit.value; if (E.fam === 'meu') E.meu.r = E.r; muda(); });
    function bpm(d) { E.bpm = Math.max(40, Math.min(220, E.bpm + d)); out.textContent = E.bpm; guarda(); }
    bb[0].addEventListener('click', function () { bpm(-4); }); bb[1].addEventListener('click', function () { bpm(4); });
    /* parado, ligar dá um clique: a pessoa ouve o que o botão faz */
    function dizClk() { q('.sq-clk').title = E.clk ? 'Metrônomo ligado: um clique por tempo enquanto toca' : 'Metrônomo desligado'; }
    q('.sq-clk').addEventListener('click', function () { E.clk = !E.clk; this.setAttribute('aria-checked', String(E.clk)); dizClk(); guarda(); if (E.clk && !T) P.clique(P.ctx().currentTime + .03, true); }); dizClk();
    play.addEventListener('click', function () { if (T) para(); else toca(comeco()); });
    q('.sq-l2').appendChild(bt('Gerar', ICO.dado, function () { sentido(false); if (E.fam === 'dedo') { E.sd = embaralha(); E.id = 'sd'; E.r = 4; muda(); return; } var s = sorteia(); E.fam = 'meu'; E.meu = s; E.r = s.r; muda(); }, 'sq-ger')); q('.sq-ger').title = 'Gerar um exercício novo';

    /* double stops: o intervalo e as cordas, no lugar de Ligados, Ciclo e Gerar */
    var sPar = null; if (!ARP) {
      sPar = h('div', 'sq-dup'); q('.sq-l2').insertBefore(sPar, q('.sq-lig'));
      [['tip', 'Intervalo'], ['ag', 'Cordas']].forEach(function (x) { sPar.appendChild(h('span', 'sq-rt' + (x[0] === 'tip' ? ' sq-rti' : ''), x[1])); var g = h('div', 'sq-cg'); g.dataset.g = x[0]; g.setAttribute('role', 'group'); g.setAttribute('aria-label', x[1]); sPar.appendChild(g); });
      /* cinco nomes não cabem na linha: o escolhido mostra o nome, os outros, o número */
      Object.keys(TIPS).forEach(function (k) { var x = TIPS[k], b = h('button', ''); b.appendChild(h('span', 'nu', x[0])); b.appendChild(h('span', 'no', x[1])); b.title = x[1] + ': ' + x[2]; b.setAttribute('aria-label', x[1]); b.addEventListener('click', function () { if (tip() !== +k) { E.tip = +k; muda(); } }); b.dataset.t = k; sPar.querySelector('[data-g=tip]').appendChild(b); });
    }
    function pintaPar(c) {
      sPar.hidden = !ehPar(); if (sPar.hidden) return; var gt = sPar.querySelector('[data-g=tip]'), gc = sPar.querySelector('[data-g=ag]'), at = conj(c);
      gt.hidden = gt.previousSibling.hidden = !!c.ts; gc.hidden = gc.previousSibling.hidden = !!c.pos; marca(gt, 't', String(tip())); [].forEach.call(gt.children, function (b) { b.hidden = !sete() && b.dataset.t !== '3'; }); gc.textContent = '';
      CORDAS2[c.ts ? 'ts' : tip()].forEach(function (set) {
        var b = h('button', '', set.join(' ')); b.setAttribute('aria-label', 'Cordas ' + set.join(', ').replace(/, (\d)$/, ' e $1')); b.setAttribute('aria-pressed', String(set === at)); b.addEventListener('click', function () { if (set !== at) { E.ag = set[set.length - 1]; muda(); } }); gc.appendChild(b);
      });
    }
    /* as notas de um estudo em duplas. n é a nota grave e j a aguda, que soa junto; iv é o intervalo entre elas */
    var noPar = false, sobra = 0, larga = false;
    function duplasVez(c) {
      var pcs = P.pcs(C.raiz), p = C.todas.filter(function (x) { return x.i === C.pos; })[0], l = c.ts ? tercaSexta(pcs, P.casas, conj(c)) : !c.pos ? duplasPar(pcs, P.casas, conj(c), tip()) : p ? duplasPos(pcs, P.casas, p, tip()) : [];
      sobra = c.pos ? l.reduce(function (m, d) { return Math.max(m, d.sai); }, 0) : 0; larga = !!l.fora; notas = [];
      gera(c, l.length, E.dir).forEach(function (g, i) {
        var ev = []; g.forEach(function (x) { var d = l[x]; if (c.sep) ev.push({ n: d.n }, { n: d.j }, d); else ev = ev.concat(d); });
        ev.forEach(function (d, k) { notas.push({ n: d.n, j: d.j, iv: d.iv, nm: d.nm, g: i, ini: k === 0, fim: k === ev.length - 1 }); });
      });
    }
    /* o braço mostra só as notas do estudo; no par de cordas, a posição escolhida não vale */
    function pintaTrilha(c) {
      noPar = ehPar() && notas.length > 0; document.body.classList.toggle('sq-duplas', noPar && !c.pos); if (!noPar) return;
      var ns = []; notas.forEach(function (N) { ns.push(N.n); if (N.j) ns.push(N.j); }); P.trilha(ns, c.pos ? '' : (c.ts ? 'Terças e sextas' : TIPS[tip()][1]) + ' nas cordas ' + conj(c).join(', ').replace(/, (\d)$/, ' e $1'));
    }
    function dicaPar(c) {
      var g = tip(), t = c.ts ? 'A melodia fica na corda ' + conj(c)[2] + '. Embaixo de cada nota soa primeiro a terça, depois a sexta.' : c.sep ? 'Toque a nota grave, depois a aguda, e então as duas juntas.' : c.pos ? 'As duplas atravessam as cordas dentro da posição.' : c.o.length > 1 ? 'Toque três duplas seguidas, ande uma nota da escala e repita.' : 'Toque as duas notas juntas e leve a mão pela escala.';
      if (sobra) t += ' Em algumas duplas a mão sai dela ' + (sobra === 1 ? 'uma casa' : 'até ' + sobra + ' casas') + '.';
      if (larga) t += ' Neste par, uma das duplas pede abertura de mais de quatro casas e fica de fora.';
      if (!c.sep && c.o.length > 1 && c.o.length % E.r && E.r % c.o.length) t += ' O acento muda de dupla a cada volta.';
      var tem = {}; notas.forEach(function (N) { if (N.nm) tem[N.nm] = 1; });
      if (c.ts || g === 5 || g === 7) t += ' Na ' + (g === 7 && !c.ts ? 'oitava' : 'sexta') + ' sobra uma corda no meio: abafe-a com o dedo que está na corda grave.';
      else if (g === 2) t += ' A forma muda conforme a terça é maior ou menor.';
      else {
        /* a distância entre as casas muda no par 3 2, por causa da afinação */
        var at = conj(c), d = at[0] === 3; t += g === 3 ? c.pos ? ' A quarta justa fica na mesma casa: deite o dedo nas duas cordas. Nas cordas 3 e 2, a aguda anda uma casa.' : d ? ' Neste par, a nota aguda da quarta justa fica uma casa à frente.' : ' A quarta justa fica na mesma casa: deite um dedo só nas duas cordas.' : c.pos ? ' Na quinta justa, a aguda fica duas casas à frente, ou três nas cordas 3 e 2.' : ' Na quinta justa, a nota aguda fica ' + (d ? 'três' : 'duas') + ' casas à frente.';
        if (!sete()) t += tem['3M'] ? ' Uma das duplas é terça maior: é o desenho da pentatônica.' : '';
        else if (tem['4A'] || tem['5d']) t += ' A ' + (g === 3 ? 'quarta aumentada' : 'quinta diminuta') + ' é o trítono: soa tensa e pede a dupla seguinte.';
      }
      return t;
    }

    /* as setas do braço levam a mão para outra casa */
    function pintaDedos() { P.dedos(E.casa, function (c) { E.casa = c; muda(); }); }
    var noDedo = false;
    function muda() { guarda(); var on = !!T; if (on) para(); if (noDedo && E.fam !== 'dedo') { noDedo = false; document.body.classList.remove('sq-dedos'); P.redesenha(); } if (noPar) { noPar = false; P.redesenha(); } else pinta(); if (on) toca(comeco()); }
    function marca(box, k, v) { [].forEach.call(box.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset[k] === v)); }); }
    function pinta() {
      var c = cel(); if (E.fam !== 'meu' && c.f !== E.fam) { if (!c.mic) sentido(false); E.fam = c.f; E.id = c.id; }
      cx.dataset.c = ARP ? 'arp' : E.fam; var bl = q('.sq-lig'); bl.setAttribute('aria-pressed', String(ligando())); bl.disabled = ehMicro(); bl.title = bl.disabled ? 'Este exercício treina a palheta' : 'Palheta só ao trocar de corda; o resto sai da mão esquerda';
      q('.sq-perc').hidden = E.fam === 'dedo' || ARP || ehPar(); q('.sq-cic').hidden = ARP ? !ehCad() : E.fam === 'dedo' || ehPar(); bl.hidden = ARP ? !ehDuo() : ehPar(); q('.sq-ger').hidden = ARP || ehPar(); if (!ARP) pintaPar(c); if (ARP) { marca(q('.sq-cg'), 's', String(E.cor)); marca(q('.sq-pares .sq-cg'), 's', String(E.par)); q('.sq-cor').hidden = ehCad() || ehDuo(); q('.sq-pares').hidden = !ehDuo() || !!c.pares; q('.sq-regs').hidden = q('.sq-sob').hidden = q('.sq-modo').hidden = !ehCad(); marca(q('.sq-modo'), 'm', String(!!C.menor)); q('.sq-sob').setAttribute('aria-pressed', String(E.so)); } q('.sq-cic').setAttribute('aria-pressed', String(!!E.cic)); q('.sq-cq').hidden = !noCiclo() || !C.todas.length; pintaRoda(); q('.sq-perc').setAttribute('aria-pressed', String(E.perc)); if (FAMS.length > 1) { [].forEach.call(fam.children, function (b) { b.hidden = b.dataset.f === 'arp' && !sete() || b.dataset.f === 'par' && !sete() && !quartas(); }); marca(fam, 'f', E.fam); } marca(dir, 'd', E.dir); rit.value = suingue() ? 's' : E.r; out.textContent = E.bpm; q('.sq-clk').setAttribute('aria-checked', String(E.clk));
      cels.textContent = '';
      if (E.fam === 'meu') {
        E.salvos.forEach(function (s, i) {
          var w = h('span', 'sq-sal'), b = h('button', '', graus(s).join('-')), x = h('button', 'sq-tira'); b.setAttribute('aria-pressed', String(igual(s, E.meu))); b.addEventListener('click', function () { E.meu = { o: s.o.slice(), p: s.p, r: s.r }; E.r = s.r; muda(); });
          x.innerHTML = ic(ICO.lixo); x.setAttribute('aria-label', 'Excluir ' + graus(s).join('-')); x.title = 'Excluir'; x.addEventListener('click', function () { E.salvos.splice(i, 1); guarda(); pinta(); }); w.appendChild(b); w.appendChild(x); cels.appendChild(w);
        });
        if (!E.salvos.length) cels.appendChild(h('span', 'sq-nada', 'Toque nos graus para montar, ou gere um exercício. Os que você guardar ficam aqui.'));
      } else [1, 2, 3].forEach(function (nv) {
        var its = CELS.filter(function (x) { return x.f === E.fam && x.v === nv && vale(x); }); if (nv === 3 && c.id === 'sd') its.push(c); if (!its.length) return;
        var w = h('div', 'sq-nv lv' + nv), t = h('span', 'sq-nvt'); w.setAttribute('role', 'group'); w.setAttribute('aria-label', NIV[nv]); t.innerHTML = '<i class="n' + nv + '" aria-hidden="true"><b></b><b></b><b></b></i>'; t.appendChild(document.createTextNode(NIV[nv])); w.appendChild(t);
        its.forEach(function (x) { var b = h('button', ''); b.innerHTML = traco(x) + '<span></span>'; b.lastChild.textContent = nome(x); b.setAttribute('aria-pressed', String(x.id === c.id)); b.dataset.i = x.id; b.addEventListener('click', function () { sentido(!!x.mic); E.id = x.id; E.r = x.id === 'reta' && C.corrida ? 3 : x.r; muda(); }); w.appendChild(b); });
        cels.appendChild(w);
      });
      monta(); calcula(c); if (C.corrida && !c.d || ehCad()) cordas(notas); if (ligando()) liga(notas); cifra(c); if (E.fam === 'dedo') { noDedo = true; document.body.classList.add('sq-dedos'); pintaDedos(); } if (!ARP) pintaTrilha(c); desenha(); dica(c); botao();
    }
    function igual(a, b) { return a.o.join() === b.o.join() && a.p === b.p && a.r === b.r; }
    /* montar a própria célula: os graus entram na ordem em que são tocados */
    function monta() {
      mont.hidden = E.fam !== 'meu'; mont.textContent = ''; if (mont.hidden) return; var M = E.meu;
      function troca(o, p) { E.meu = { o: o, p: p, r: M.r }; muda(); }
      var a = h('div', 'sq-gr'); a.appendChild(h('span', 'sq-rt', 'Graus'));
      for (var k = 0; k < 8; k++) (function (k) { var b = h('button', '', String(k + 1)); b.setAttribute('aria-label', 'Juntar o grau ' + (k + 1)); b.disabled = M.o.length >= 8; b.addEventListener('click', function () { troca(M.o.concat(k), M.p); }); a.appendChild(b); })(k);
      var v = h('div', 'sq-ce'); v.appendChild(h('span', 'sq-rt', 'Célula')); M.o.forEach(function (x, i) { var b = h('button', '', String(x + 1)); b.title = 'Tirar'; b.setAttribute('aria-label', 'Tirar o grau ' + (x + 1)); b.disabled = M.o.length < 2; b.addEventListener('click', function () { var o = M.o.slice(); o.splice(i, 1); troca(o, M.p); }); v.appendChild(b); });
      var p = h('div', 'sq-pa'); p.appendChild(h('span', 'sq-rt', 'Anda')); [1, 2, 3, 4].forEach(function (x) { var b = h('button', '', String(x)); b.setAttribute('aria-label', 'Andar ' + x + (x > 1 ? ' notas' : ' nota') + ' a cada volta'); b.setAttribute('aria-pressed', String(M.p === x)); b.addEventListener('click', function () { troca(M.o, x); }); p.appendChild(b); });
      var z = h('div', 'sq-ac'); z.appendChild(bt('Recomeçar', ICO.apaga, function () { troca([0], 1); }));
      var tem = E.salvos.some(function (s) { return igual(s, M); }), g = bt(tem ? 'Guardada' : 'Guardar', ICO.est, function () { if (tem || E.salvos.length >= 12) return; E.salvos.push({ o: M.o.slice(), p: M.p, r: M.r }); guarda(); pinta(); }, 'sq-fav' + (tem ? ' tem' : '')); g.disabled = tem || E.salvos.length >= 12; if (!tem && g.disabled) g.title = 'Limite de 12: exclua uma para guardar outra'; z.appendChild(g);
      [v, a, p, z].forEach(function (x) { mont.appendChild(x); });
    }
    /* a cifra de cada volta, em Arpejos e em Minha célula */
    function cifra(c) {
      cifs = {}; if (ARP) { notas.forEach(function (N) { if (N.ini) cifs[N.g] = N.v.cf || P.cifra(N.v); }); return; }
      if (c.f !== 'arp' && c.id !== 'meu') return; var g = {};
      notas.forEach(function (N) { if (N) { (g[N.g] = g[N.g] || []).push(N.n); g[N.g].raiz = N.p && N.p.raiz; } });
      Object.keys(g).forEach(function (k) { var a = P.acorde(g[k], acorde, g[k].raiz); if (a) { if (c.f !== 'arp') a.fn = ''; cifs[k] = a; } });
    }
    /* II-V-I: um compasso por acorde. No vai e volta, a cadência sobe e depois desce; no ciclo, um tom sobe e o próximo desce */
    function cadencia(c) {
      var tam = E.r * 4, comps = [], info = [], secs = noCiclo() ? trechos() : [C.todas[E.reg]];
      secs.forEach(function (p, k) {
        (E.dir !== 'u' ? [E.dir === 'a'] : noCiclo() ? [k % 2 === 0] : [true, false]).forEach(function (sobe) {
          if (noCiclo()) inis.push({ i: comps.length * tam, p: p });
          P.cadencia(noCiclo() ? p.raiz : C.raiz).forEach(function (x, j) {
            var a = E.so ? x.so : x, L = naRegiao(a.pcs, p.lo), cf = { r: x.r, q: x.q, n: x.n, fn: x.fn, rot: E.so ? 'arpejo ' + a.n : x.gr, info: x.info };
            comps.push({ L: L, t: x.r, tr: x.pcs[1], sobe: j ? undefined : sobe, pousa: j === 2 });
            info.push({ v: { notas: L.concat(L.filter(function (n) { return n.u; }).map(function (n) { return n.u; })), info: x.info, cf: cf }, p: noCiclo() ? p : undefined });
          });
        });
      });
      notas = []; linha(c, comps, tam).forEach(function (l, g) { l.forEach(function (n, k) { notas.push({ n: n, v: info[g].v, p: info[g].p, g: g, ini: k === 0, fim: k === tam - 1 }); }); });
    }
    function dicaCad() {
      var K = P.cadencia(C.raiz), d = notas.filter(function (N, i) { return N.v.cf.fn === 'T' && N.ini && i; })[0], a = notas[notas.indexOf(d) - 1], R = C.todas[E.reg], t;
      t = (C.exato ? '' : 'O estudo está em ' + P.tom(C.raiz) + (C.menor ? ' menor' : ' maior') + ', a partir da tônica do ' + C.tela + '. ') + 'Um compasso por acorde: ' + K[0].n + ', ' + K[1].n + ' e ' + K[2].n + ', sem sair das casas ' + R.lo + ' a ' + R.hi + '.';
      if (E.so) t += ' Em cada acorde, você toca o arpejo que nasce na 3ª dele: ' + K.map(function (x) { return x.so.n; }).join(', ').replace(/, ([^,]*)$/, ' e $1') + '. A tônica sai e entra a 9ª' + (C.menor ? ', menor em ' + K[0].n + ' e ' + K[1].n : '') + '.';
      if (C.menor) t += ' O ' + K[1].info[K[1].pcs[1]].nt + ', 3ª de ' + K[1].n + ', vem da menor harmônica: fica meio tom abaixo de ' + P.tom(C.raiz) + ' e puxa para ' + K[2].n + '.';
      if (d && !noCiclo()) { var x = a.v.info[a.n.pc], y = d.v.info[d.n.pc], k = d.n.m - a.n.m; if (k && Math.abs(k) < 3) t += ' Na troca, a linha anda para a nota vizinha: de ' + a.v.cf.n + ' para ' + d.v.cf.n + ', ' + x.nt + ' (' + x.lab + ') ' + (k < 0 ? 'desce ' : 'sobe ') + (Math.abs(k) === 1 ? 'meio tom' : 'um tom') + ' até ' + y.nt + ' (' + y.lab + ').'; }
      if (noCiclo()) t += ' A cada tom, a região mais perto, para a mão andar pouco.';
      return t + ' Clique na cifra para ver o acorde no braço.';
    }
    function calcula(c) { inis = []; if (ehPar()) { duplasVez(c); return; } if (ehCad()) { cadencia(c); return; } if (ARP) { notas = c.pares ? pelasCordas(c, diagonais(C.duos), E.dir) : inversoes(c, formasVez(c), E.dir); return; } if (c.mic && !emSerie()) { var v = C.notas.length ? daMao(regioes(C.raiz)) : null; grupos = v ? gera(c, v.notas.length, E.dir) : []; notas = []; grupos.forEach(function (g, i) { g.forEach(function (x, k) { notas.push({ n: v.notas[x], g: i, ini: k === 0, fim: k === g.length - 1 }); }); }); return; } if (!c.d && emSerie()) { var pc = percurso(c, trechos(), E.dir, E.r); notas = pc.notas; inis = pc.ini; return; } if (c.d) { grupos = dedos(c, E.casa, E.dir); notas = []; grupos.forEach(function (g, i) { g.forEach(function (n, k) { notas.push({ n: n, g: i, ini: k === 0, fim: k === g.length - 1 }); }); }); return; } var L = lista(c, C); grupos = L.length ? gera(c, L.length, E.dir) : []; notas = []; grupos.forEach(function (g, i) { g.forEach(function (x, k) { notas.push({ n: L[x], g: i, ini: k === 0, fim: k === g.length - 1 }); }); }); }
    function dicaInv(c) {
      var t = 'Cada faixa é ' + C.nome + ' numa inversão: as notas são as mesmas, muda a que fica no baixo. ' + (c.alt ? 'Uma forma sobe, a próxima desce.' : 'De uma forma para a outra, cada corda anda para a nota seguinte do acorde.'), L = c.t.length;
      if (L % E.r && E.r % L) t += ' O acento muda de nota a cada forma.';
      return t + (C.fora ? ' Aqui entram só a tônica, a 3ª e a 5ª; a 7ª do ' + C.fora + ' fica de fora.' : '') + ' Clique na cifra para ver a forma no braço.';
    }
    function dicaDuo(c) {
      var L = c.t.length, fs = formasVez(c), ds = c.pares ? diagonais(C.duos) : [], t = c.pares ? 'O mesmo desenho nos pares 6 5, 4 3 e 2 1, uma oitava acima a cada par: a mão anda 2 casas e depois 3. ' + (E.dir === 'u' ? 'Uma inversão sobe pelas cordas, a seguinte desce.' : 'Depois, a próxima inversão.') : 'Cada faixa é ' + C.nome + ' numa inversão, com duas notas numa corda e uma na outra. ' + (c.alt ? 'Uma forma sobe, a próxima desce.' : 'De uma forma para a outra, muda a nota do baixo.');
      if (ds.some(function (d) { return d.length < 3; })) t += ' Perto do fim do braço, a última forma só cabe em dois pares.';
      if (!c.pares && [0, 1, 2].some(function (i) { return !fs.some(function (v) { return v.inv === i; }); })) t += ' Neste par, uma das inversões passa da casa ' + P.casas + ' e fica de fora.';
      if (fs.some(function (v) { return v.abre > 4; })) t += ' Quando a forma passa de cinco casas, deslize a mão em vez de esticar os dedos.';
      if (L % E.r && E.r % L) t += ' O acento muda de nota a cada forma.';
      if (ligando()) t += ' Palhete ao trocar de corda e ao mudar de forma; as notas com arco saem da mão esquerda.';
      return t + (C.fora ? ' A 7ª do ' + C.fora + ' fica de fora.' : '') + ' Clique na cifra para ver a forma no braço.';
    }
    function dica(c) {
      var D = q('.sq-dica'); if (ARP) { poeDica(D, c, ehCad() ? dicaCad() : ehDuo() ? dicaDuo(c) : dicaInv(c)); return; }
      if (ehPar()) { poeDica(D, c.ts ? c : { f: c.f, q: c.q + ' ' + TIPS[tip()][1] + ': ' + TIPS[tip()][2] + '.' }, dicaPar(c)); return; }
      var g = graus(c), L = g.length, r = E.r, t; if (E.dir === 'd' && (c.d || c.p > 0)) g = g.slice().reverse();
      if (c.d) t = 'Um dedo por casa: ' + g.join('-') + (c.id === 'aranha' ? ', alternando duas cordas.' : ' em cada corda.') + ' Os números de baixo são os dedos.';
      else if (c.mic) t = (E.dir === 'a' ? 'Quatro tétrades sobem (1-3-5-7), com as fundamentais em quartas.' : 'Quatro tétrades descem (7-5-3-1), com as fundamentais em quartas.' + (E.dir === 'u' ? ' Sobe um grau e quatro voltam subindo (1-3-5-7).' : '')) + (E.perc && !noCiclo() ? ' Depois, o mesmo numa região mais alta.' : '');
      else { var p = Math.abs(c.p); t = L === 1 ? 'Uma nota depois da outra, no tempo.' : 'Cada faixa é uma volta: ' + g.join('-') + '. Depois ' + (E.dir === 'd' ? 'desça ' : E.dir === 'a' ? 'suba ' : 'ande ') + (p === 1 ? 'uma nota' : p + ' notas') + ' e repita.'; }
      if (c.mic ? 4 % r && r % 4 : L > 1 && L % r && r % L) t += ' O acento muda de nota a cada volta.';
      var cf = Object.keys(cifs); if (cf.length) t += (c.mic ? '' : cf.some(function (k) { return cifs[k].x; }) ? ' A cifra é o acorde que está dentro da volta; a nota que sobra é de passagem.' : ' A cifra no topo da faixa é o acorde da volta.') + ' Clique na cifra para ver o acorde no braço.'; else if (c.id === 'meu') t += ' Esta célula não fecha tríade nem tétrade.';
      if (noCiclo()) t += E.perc ? ' A cada tom, a mão anda para o próximo desenho do braço.' : ' A cada tom, o desenho mais perto, sem sair da região.';
      else if (emSerie() && !c.mic) t += E.dir === 'u' ? ' Uma posição sobe, a próxima desce.' : ' Terminou a posição, a mão passa para a próxima.';
      if (C.corrida && !c.d) t += c.id === 'reta' ? ' São três notas em cada corda: a última tem o mesmo som da primeira da corda seguinte.' : ' A nota que existe em duas cordas fica onde a mão já está.';
      if (ligando()) t += temLig() ? ' Palhete só ao trocar de corda; as notas com arco saem da mão esquerda.' : ' Aqui cada nota cai numa corda diferente da anterior: não há o que ligar.';
      if (suingue()) t += ' No swing, a segunda colcheia atrasa e leva o acento (>); o metrônomo marca o 2 e o 4.';
      poeDica(D, c, t);
    }
    function poeDica(D, c, t) {
      D.hidden = !notas.length; D.firstChild.textContent = t; D.lastChild.textContent = ''; if (c.q) { D.lastChild.appendChild(h('b', '', 'Para que serve')); D.lastChild.appendChild(document.createTextNode(c.q)); }
      legenda(c);
    }
    function temLig() { return notas.some(function (N) { return N && N.l; }); }
    /* o que querem dizer as letras e os sinais da tablatura */
    function legenda(c) {
      var L = q('.sq-lg'), fs = {}; L.textContent = ''; Object.keys(cifs).forEach(function (k) { if (cifs[k].fn) fs[cifs[k].fn] = 1; });
      [['T', 'Tônica: repouso'], ['S', 'Subdominante: afasta'], ['D', 'Dominante: tensão']].forEach(function (x) { if (!fs[x[0]]) return; var e = h('span', ''), i = h('i', 'fn' + x[0], x[0]); e.appendChild(i); e.appendChild(document.createTextNode(x[1])); L.appendChild(e); });
      [['H', 'Hammer-on: o dedo martela a casa'], ['P', 'Pull-off: o dedo puxa a corda ao sair']].forEach(function (x) { if (!notas.some(function (N) { return N && N.l === x[0]; })) return; var e = h('span', ''); e.appendChild(h('i', 'hp', x[0])); e.appendChild(document.createTextNode(x[1])); L.appendChild(e); });
      var ivs = {}; notas.forEach(function (N) { if (N && N.nm) ivs[N.nm] = 1; });
      LEGIV.forEach(function (x) { ['m', 'M', 'J', 'd', 'A', 'dd', 'AA'].forEach(function (k) { var nm = x[0] + k; if (!ivs[nm]) return; var e = h('span', ''); e.appendChild(h('i', 'iv ' + corIv(nm), nm)); e.appendChild(document.createTextNode(x[1] + ' ' + QUAL[k])); L.appendChild(e); }); });
      if (c.mic) [['b', 'Palheta para baixo'], ['c', 'Palheta para cima']].forEach(function (x) { var e = h('span', ''); e.innerHTML = '<svg viewBox="-7 -2 14 14" aria-hidden="true"><path class="sq-pa' + x[0] + '" d="' + PAL[x[0]] + '"/></svg>'; e.appendChild(document.createTextNode(x[1])); L.appendChild(e); });
      if (c.f === 'arp' && Object.keys(cifs).length && !Object.keys(fs).length) L.appendChild(h('span', '', 'Tônica, subdominante e dominante aparecem na escala maior e nas menores. Nos outros modos, a tablatura mostra só a cifra.'));
      L.hidden = !L.childNodes.length || !notas.length;
    }

    /* ---- a cifra abre o acorde no braço: o mouse mostra, o clique prende e traz as setas das outras formas ---- */
    var ac = null, espia = 0;
    function abreAc(g, cf, N, y, x, W, preso) {
      var l = ARP && !ehCad() ? formasVez(cel()) : P.formas(cf.r, cf.q), casa = 0, k = 0, i; if (!l.length) return;
      /* começa na forma mais perto das notas da volta */
      for (i = notas.indexOf(N); notas[i] && notas[i].g === N.g; i++) { casa += notas[i].n.f; k++; } casa /= k;
      var perto = l.reduce(function (m, v, j) { return Math.abs(v.meio - casa) < Math.abs(l[m].meio - casa) ? j : m; }, 0), dela = l.indexOf(N.v); if (dela >= 0) perto = dela;
      fechaAc(); ac = { g: g, cf: cf, l: l, i: perto, preso: preso }; g.classList.add('on'); mostraAc(); if (preso) barraAc(y, x, W);
    }
    function mostraAc() { P.forma(ac.cf, ac.l[ac.i], limpaAc); }
    function limpaAc() { clearTimeout(espia); if (T) T.g = -1; if (!ac) return; ac.g.classList.remove('on'); ac.g.setAttribute('aria-pressed', 'false'); if (ac.b) ac.b.remove(); ac = null; }
    function fechaAc(foco) { clearTimeout(espia); var g = ac && ac.g; P.forma(null); limpaAc(); if (foco && g) g.focus({ preventScroll: true }); }
    function barraAc(y, x, W) {
      var b = h('div', 'sq-acb'), n = ac.l.length, ant = h('button', 'ant'), prx = h('button', 'prx'), t = h('span', ''), sai = h('button', 'sai'); b.setAttribute('role', 'group'); b.setAttribute('aria-label', 'Formas de ' + ac.cf.n);
      ant.innerHTML = ic('M10 3.500L5.500 8l4.500 4.500'); prx.innerHTML = ic('M6 3.500L10.500 8L6 12.500'); sai.innerHTML = ic('M4.500 4.500l7 7M11.500 4.500l-7 7');
      ant.title = 'Forma anterior'; prx.title = 'Próxima forma'; sai.title = 'Fechar o acorde'; [ant, prx, sai].forEach(function (e) { e.setAttribute('aria-label', e.title); });
      t.innerHTML = '<b></b><small aria-live="polite"></small>'; t.firstChild.textContent = ac.cf.n;
      function conta() { t.firstChild.textContent = ac.l[ac.i].n || ac.cf.n; t.lastChild.textContent = ac.i + 1 + ' de ' + n; ant.disabled = !ac.i; prx.disabled = ac.i === n - 1; }
      function anda(d) { if (!ac || ac.i + d < 0 || ac.i + d >= n) return; ac.i += d; conta(); mostraAc(); soaAc(); var e = d < 0 ? ant : prx; (e.disabled ? d < 0 ? prx : ant : e).focus({ preventScroll: true }); }
      ant.addEventListener('click', function () { anda(-1); }); prx.addEventListener('click', function () { anda(1); }); sai.addEventListener('click', function () { fechaAc(true); });
      b.addEventListener('keydown', function (e) { var d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (d) { e.preventDefault(); e.stopPropagation(); anda(d); } });
      [ant, t, prx, sai].forEach(function (e) { b.appendChild(e); }); tab.appendChild(b); ac.b = b; ac.g.setAttribute('aria-pressed', 'true'); conta();
      b.style.top = y + 'px'; b.style.left = Math.max(0, Math.min(W - b.offsetWidth, x - b.offsetWidth / 2)) + 'px';
    }
    /* com o exercício tocando, o acorde aparece sem som */
    function soaAc() { if (!T && ac) P.toca(ac.l[ac.i].notas); }
    function cifraViva(g, cf, N, y, x, W) {
      function prende(tecla) { if (ac && ac.preso && ac.g === g) { fechaAc(true); return; } abreAc(g, cf, N, y, x, W, true); soaAc(); if (tecla && ac) (ac.b.querySelector('button:not(:disabled)')).focus({ preventScroll: true }); }
      g.addEventListener('click', function () { prende(false); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); prende(true); } });
      /* tocando ou com um acorde preso, passar o mouse não mexe no braço */
      g.addEventListener('pointerenter', function (e) { clearTimeout(espia); if (e.pointerType !== 'mouse' || T || ac && ac.preso) return; espia = setTimeout(function () { if (!T && g.isConnected) abreAc(g, cf, N, y, x, W, false); }, ac ? 0 : 110); });
      g.addEventListener('pointerleave', function () { clearTimeout(espia); if (ac && !ac.preso) espia = setTimeout(function () { fechaAc(); }, 90); });
    }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ac) fechaAc(ac.preso); });

    /* ---- tablatura ---- */
    var PAL = { b: 'M-4.500 9.500V1h9v8.500', c: 'M-4.500 .5L0 10L4.500 .5' }, regua = document.createElement('canvas').getContext('2d');
    function largura(t) { regua.font = '600 14.5px ' + getComputedStyle(cx).fontFamily; return regua.measureText(t).width; }
    function cor(n, p, v) { return n.ded ? { f: 'var(--dd' + n.ded + ')', s: 'transparent', t: 'var(--ddt)', nome: 'Dedo ' + n.ded } : P.nota(n, emSerie() || ehMicro(), p && p.raiz, v); }
    function desenha() {
      fechaAc(); P.cores(true); pintaTab(); P.cores(false);
    }
    function pintaTab() {
      tab.textContent = ''; lin = []; var tem = notas.length > 0, vz = q('.sq-vazio'); vz.hidden = tem; rol.hidden = !tem; play.disabled = !tem;
      if (!tem) { vz.textContent = ''; vz.appendChild(h('span', '', C.notas.length ? 'Esta célula é mais larga que a posição. Tire um grau ou troque a posição.' : 'Escolha uma posição do braço para ver a sequência em tablatura.')); if (!C.notas.length) vz.appendChild(bt('Ver em posições', 'M2 4h12v8H2zM6 4v8M10 4v8', P.posicoes)); return; }
      rol.style.overflowY = 'scroll'; var barra = rol.offsetWidth - rol.clientWidth; rol.style.overflowY = ''; /* a barra de rolagem ocupa lugar em alguns computadores: sem descontar, ela corta a última nota */
      var W = Math.max(600, cx.clientWidth - 48 - barra - (noCiclo() ? 214 : 0)), cab = 30, porC = E.r * 4, comp = Math.max(1, Math.min(4, Math.floor((W - cab) / (porC * 29)), ehCad() ? 3 : ARP || ehPar() ? Math.ceil(notas.length / porC) : 4)), cols = porC * comp, dx = Math.min(ARP || ehPar() ? 62 : Infinity, (W - cab) / cols), dy = (ARP || emSerie()) && Object.keys(cifs).length ? 23 : 25, comC = Object.keys(cifs).length > 0, lg = temLig() ? 13 : 0, tp = 30 + lg + (ehPar() ? 11 : 0) + (ARP || emSerie() ? 24 : 0) + (comC ? 12 : 0), yb = tp + dy * 5 + 29, H = yb + 24, r = Math.min(12, dx / 2 - 1.500), total = Math.ceil(notas.length / cols), l, k;
      for (l = 0; l < total; l++) {
        var s = el('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img', 'aria-label': 'Linha ' + (l + 1) + ' de ' + total }, tab), fx = el('g', {}, s), cur = el('rect', { 'class': 'sq-cur', x: 0, y: tp - 14, width: dx, height: dy * 5 + 45, rx: 9 }, s), nl = Math.min(cols, notas.length - l * cols), fimX = cab + Math.ceil(nl / porC) * porC * dx;
        for (k = 1; k <= 6; k++) { el('line', { 'class': 'sq-c', x1: cab, x2: fimX, y1: tp + (k - 1) * dy, y2: tp + (k - 1) * dy, 'stroke-width': .7 + k * .13 }, s); el('text', { 'class': 'sq-co', x: 2, y: tp + (k - 1) * dy }, s, 'EBGDAE'[k - 1]); }
        for (k = 0; k * porC * dx + cab <= fimX + 1; k++) el('line', { 'class': 'sq-b', x1: cab + k * porC * dx, x2: cab + k * porC * dx, y1: tp, y2: tp + dy * 5 }, s);
        /* ritmo: uma haste por nota e a barra que junta cada tempo; duas barras da semicolcheia em diante */
        for (k = 0; k < nl; k += E.r) { var a = l * cols + k, z = a; while (z + 1 < notas.length && z + 1 < a + E.r && notas[z + 1]) z++; barras(s, cab + (k + .5) * dx, dx, z - a + 1, yb); }
        for (k = 0; k < nl; k++) (function (i, x) {
          var N = notas[i], pt = i % E.r, I = inis.filter(function (z) { return z.i === i; })[0];
          if (I) { var xi = x - dx / 2, dir = xi > W - 92; if (k) el('line', { 'class': 'sq-pl', x1: xi, x2: xi, y1: 6, y2: tp + dy * 5 }, s); var tx = el('text', { 'class': 'sq-pn', x: dir ? xi - 8 : xi + (k ? 8 : 0), y: 13, 'text-anchor': dir ? 'end' : 'start' }, s); el('tspan', { 'class': 'f' }, tx, noCiclo() ? P.tom(I.p.raiz) : I.p.nome); if (xi < W - 185) el('tspan', { dx: 7 }, tx, 'casas ' + I.p.lo + ' a ' + I.p.hi); }
          if (!N) return;
          var y = tp + (N.n.s - 1) * dy, c = cor(N.n, N.p, N.v);
          if (N.ini && cifs[N.g]) { var u = i; while (!notas[u].fim && u - l * cols < cols - 1) u++; var cf = cifs[N.g], lc = largura(cf.n), lt = lc + (cf.fn ? 23 : 0), x0 = Math.max(0, Math.min(W - lt - 2, x + (u - i) * dx / 2 - lt / 2)); var gb = el('g', { 'class': 'sq-cb', tabindex: 0, role: 'button', 'aria-pressed': 'false', 'aria-label': 'Ver ' + cf.n + ' no braço' }, s); el('rect', { x: x0 - 8, y: tp - 41 - lg, width: lt + 16, height: 26, rx: 9 }, gb); el('text', { 'class': 'sq-cif', x: x0, y: tp - 28 - lg }, gb, cf.n); cifraViva(gb, cf, N, l * H + tp - 28 - lg, x0 + lt / 2, W);
            if (cf.rot) el('text', { 'class': 'sq-pn', x: Math.max(40, Math.min(W - 42, x0 + lt / 2)), y: 12, 'text-anchor': 'middle' }, s, cf.rot);
            if (cf.fn) { var gf = el('g', { 'class': 'sq-fn fn' + cf.fn }, gb); el('circle', { cx: x0 + lc + 14, cy: tp - 28.500 - lg, r: 8.500 }, gf); el('text', { x: x0 + lc + 14, y: tp - 28 - lg }, gf, cf.fn); el('title', {}, gf, { T: 'Tônica', S: 'Subdominante', D: 'Dominante' }[cf.fn]); } }
          if (N.ini && !N.fim || (k === 0 && !N.ini)) { var f = i; while (f < notas.length - 1 && !notas[f].fim && f - l * cols < cols - 1) f++; if (f > i) { var y0 = tp - (comC ? 42 : 17) - lg; el('rect', { 'class': 'sq-fx', x: x - dx / 2 + 2, y: y0, width: (f - i + 1) * dx - 4, height: tp + dy * 5 + 14 - y0, rx: 10 }, fx); } } /* a faixa é uma volta; o arco fica reservado para os ligados */
          /* ligado: um arco por nota, com H ou P. Na quebra de linha o arco se divide em dois */
          if (N.l) { var xa = k ? x - dx + 3 : x - dx * .5, xb = x - 3, ym = y - 13; el('path', { 'class': 'sq-arc', d: 'M' + xa + ' ' + (k ? ym : ym - 5) + 'Q' + (xa + xb) / 2 + ' ' + (ym - (k ? 11 : 6)) + ' ' + xb + ' ' + ym }, s); el('text', { 'class': 'sq-hp', x: (xa + xb) / 2, y: y - 25.500 }, s, N.l); }
          if (k === cols - 1 && notas[i + 1] && notas[i + 1].l) el('path', { 'class': 'sq-arc', d: 'M' + (x + 3) + ' ' + (y - 13) + 'Q' + (x + dx * .25) + ' ' + (y - 19) + ' ' + (x + dx * .5 - 1) + ' ' + (y - 18) }, s);
          /* double stop: as duas notas na mesma coluna, ligadas por um traço, e o intervalo em cima */
          if (N.j) { el('line', { 'class': 'sq-dj', x1: x, x2: x, y1: y, y2: tp + (N.j.s - 1) * dy }, s); el('text', { 'class': 'sq-iv ' + corIv(N.nm), x: x, y: tp - 26 }, s, N.nm); poeNota(N.j, tp + (N.j.s - 1) * dy, cor(N.j)); }
          poeNota(N.n, y, c);
          function poeNota(n, y, c) { var g = el('g', { 'class': 'sq-n' }, s); el('rect', { x: x - r - 1, y: y - 11.500, width: 2 * r + 2, height: 23, rx: 8.500, style: 'fill:' + c.f + ';stroke:' + c.s }, g); el('text', { x: x, y: y + .5, style: 'fill:' + c.t }, g, n.f);
          el('title', {}, g, c.nome + ', corda ' + n.s + ', casa ' + n.f + (N.n.pal ? ', palheta para ' + (N.n.pal === 'b' ? 'baixo' : 'cima') : '') + (N.l ? N.l === 'H' ? ', hammer-on' : ', pull-off' : '') + '. Clique para tocar daqui');
          g.addEventListener('click', function () { para(); toca(i); }); }
          if (N.n.pal) el('path', { 'class': 'sq-pa' + N.n.pal, d: PAL[N.n.pal], transform: 'translate(' + x + ' ' + (yb + 9) + ')' }, s);
          else if (pt && suingue()) el('path', { 'class': 'sq-ace', d: 'M' + (x - 5) + ' ' + (yb + 9) + 'l10 3.500l-10 3.500' }, s);
          else if (N.n.ded || !pt) el('text', { 'class': 'sq-ct' + (pt ? '' : ' f'), x: x, y: yb + 17 }, s, N.n.ded || Math.floor(i / E.r) % 4 + 1);
        })(l * cols + k, cab + (k + .5) * dx);
        lin.push({ s: s, cur: cur });
      }
      topo = { cols: cols, dx: dx, cab: cab, H: H }; altura(); rol.scrollTop = Math.floor(comeco() / cols) * H;
    }
    function barras(s, x, dx, n, yb) {
      var i, fim = x + (n - 1) * dx, um = n === 1; for (i = 0; i < n; i++) el('line', { 'class': 'sq-hs', x1: x + i * dx, x2: x + i * dx, y1: yb - 15, y2: yb }, s);
      for (i = 0; i < (E.r > 3 ? 2 : 1); i++) el('rect', { 'class': 'sq-br', x: x - .6, y: yb - 2.500 - i * 5.500, width: um ? 9 : fim - x + 1.200, height: 3 }, s);
    }
    /* braço e tablatura juntos: em tela baixa, a tablatura mostra uma linha por vez e acompanha a música */
    function altura() { if (!topo) return; var livre = window.innerHeight - 660, n = Math.max(1, Math.min(2, Math.floor(livre / topo.H))); rol.style.maxHeight = (lin.length > n ? topo.H * n + 6 : topo.H * lin.length + 4) + 'px'; }

    /* ---- som e cursor, no relógio do áudio ---- */
    function botao() { play.innerHTML = T ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 6h3.500v12H7zM13.500 6H17v12h-3.500z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 5.500v13l10-6.500z"/></svg>'; play.setAttribute('aria-label', T ? 'Parar a sequência' : 'Tocar a sequência'); }
    function toca(de) {
      if (!notas.length) return; fechaAc(); P.silencia(); var ac = P.ctx(), t0 = ac.currentTime + .12;
      T = { i: de, um: true, t: t0, fila: [], ult: -1, volta: 0, tm: 0, raf: 0 }; botao(); vista(); document.body.classList.add('sq-toca'); agenda(); T.tm = setInterval(agenda, 25); T.raf = requestAnimationFrame(segue);
    }
    function agenda() {
      if (!T) return; var ac = P.ctx();
      if (T.t < ac.currentTime - .3) T.t = ac.currentTime + .05; /* a aba dormiu: retoma sem despejar as notas atrasadas */
      while (T && T.t < ac.currentTime + .14) {
        var sw = suingue(), d = sw ? 60 / E.bpm * (T.i % 2 ? 1 - longa() : longa()) : 60 / E.bpm / E.r, fim = Math.ceil(notas.length / E.r) * E.r, i = T.i, N = notas[i], pt = i % E.r === 0;
        if (N) { var vel = (pt !== sw ? 1 : sw ? .7 : .78) * (N.j ? .85 : 1), dur = Math.max(.22, d * 1.150); P.som(N.n, T.t, vel, dur, !!N.l && !T.um); if (N.j) P.som(N.j, T.t, vel, dur, false); T.um = false; T.fila.push([T.t, i]); }
        if (E.clk && pt) { var b = Math.floor(i / E.r) % 4; if (!sw) P.clique(T.t, b === 0); else if (b % 2) P.clique(T.t, false); } /* no swing o metrônomo marca o 2 e o 4 */
        T.t += d; T.i = i + 1 >= fim ? 0 : i + 1;
      }
    }
    function segue() {
      if (!T) return; var now = P.ctx().currentTime, i = -1; while (T.fila.length && T.fila[0][0] <= now) i = T.fila.shift()[1];
      if (i >= 0) mostra(i); T.raf = requestAnimationFrame(segue);
    }
    function mostra(i) {
      var l = Math.floor(i / topo.cols), k = i % topo.cols;
      lin.forEach(function (L, j) { L.cur.classList.toggle('on', j === l); }); lin[l].cur.style.transform = 'translateX(' + (topo.cab + k * topo.dx) + 'px)';
      if (T.lin !== l) { T.lin = l; if (rol.scrollHeight > rol.clientHeight + 8) rol.scrollTo({ top: l * topo.H, behavior: calmo.matches ? 'auto' : 'smooth' }); }
      if (emSerie() && !(aqui(notas[i].p) && notas[i].p.i === C.pos)) { vai(notas[i].p); pintaRoda(); }
      /* em Arpejos, a forma que está soando acende inteira no braço; com uma cifra aberta, vale a que a pessoa abriu */
      if (ARP && !ac && T.g !== notas[i].g) { T.g = notas[i].g; P.forma(cifs[T.g], notas[i].v, function () { if (T) T.g = -1; }); }
      P.anel(notas[i].n, notas[i].j);
    }
    function para() { if (!T) return; clearInterval(T.tm); cancelAnimationFrame(T.raf); T = null; document.body.classList.remove('sq-toca'); lin.forEach(function (L) { L.cur.classList.remove('on'); }); P.anel(null); if (ARP && !ac) P.forma(null); P.cala(); botao(); }
    function vista() { var b = P.braco().getBoundingClientRect(), c = rol.getBoundingClientRect(); var sobra = c.bottom - window.innerHeight + 8, preso = !!P.braco().closest('.stuck'); /* .stuck: o braço se prende no topo ao rolar, então basta descer até a tablatura caber */
      if (b.top < 0 || sobra > 8) window.scrollBy({ top: preso ? sobra : Math.max(b.top - 10, sobra), behavior: calmo.matches ? 'auto' : 'smooth' }); }

    var rz = 0; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (C && !cx.hidden && cx.clientWidth) { var on = !!T; if (on) para(); desenha(); if (on) toca(comeco()); } }, 180); });
    new MutationObserver(function () { if (C && !cx.hidden) setTimeout(function () { desenha(); if (T) T.lin = -1; }, 260); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return {
      para: para, tocando: function () { return !!T; },
      /* chamado a cada desenho da tela; só refaz quando a escala, a posição ou as cores mudam */
      sync: function (ctx, mao) {
        if (!ctx) { fechaAc(); para(); cx.hidden = true; chave = ''; return; }
        var ch = JSON.stringify(ctx); cx.hidden = false;
        if (ARP) {
          /* escolher uma forma na régua do braço leva o II-V-I para a mesma região */
          var regua = false; if (mao && mao.k !== maoK && !indo && (!C || C.raiz === ctx.raiz)) { var alvo = perto(ctx.todas, mao.casa); regua = alvo.i !== E.reg; E.reg = alvo.i; } maoK = mao ? mao.k : '';
          ctx.pos = E.reg; if (ch === chave) { C.pos = E.reg; if (regua && ehCad()) { serie = null; muda(); } return; }
        }
        /* em série, trocar de posição (ou de tom, no ciclo) não refaz a tablatura: leva até o trecho */
        if (chave && C && emSerie() && (noCiclo() ? serie && ctx.modo === C.modo : ctx.base === C.base)) {
          var pos = ctx.pos !== C.pos, raiz = ctx.raiz !== C.raiz; C = ctx; chave = ch; if (indo || !pos && !raiz) return;
          if (!noCiclo()) { segueDaqui(); return; }
          if (raiz) { irPara(ctx.raiz); return; }
        }
        serie = null; voltas = {};
        chave = ch; var on = !!T; if (on) para(); C = ctx; pinta(); if (on && notas.length) toca(comeco());
      }
    };
  };
})();
