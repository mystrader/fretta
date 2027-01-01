/* Escalas, exercícios em tablatura: o motor contra a tabela do docs/TABLATURA-PLANO.md, e a tela (famílias, dedos, pelo braço, gerar, célula própria, som, celular). */
import { abre, fecha } from './app-simulado.mjs';
import fs from 'fs'; import vm from 'vm';
let falhas = 0; const ok = (n, v, x) => { console.log((v ? 'ok       ' : 'FALHOU   ') + n + (v ? '' : ' ' + JSON.stringify(x))); if (!v) falhas++; };
const w = { matchMedia: () => ({}) }; vm.runInNewContext(fs.readFileSync('app/js/sequencias.js', 'utf8'), { window: w, document: {}, Math, Array });
const M = w.SeqMotor, c = (i) => M.CEL.find((x) => x.id === i), t = (i, d, n = 12) => M.gera(c(i), n, d).map((g) => g.join(' ')).join('|');
/* notas 0 a 11: posição 1 da pentatônica, da mais grave à mais aguda */
[['g3', 'a', '0 1 2|1 2 3|2 3 4'], ['g3', 'd', '11 10 9|10 9 8'], ['g5', 'd', '11 10 9 8 7|10 9 8 7 6'], ['volta', 'a', '0 1 2 0|1 2 3 1'], ['salta', 'a', '0 2 1 0|1 3 2 1'], ['ter', 'a', '0 2|1 3|2 4'], ['qua', 'a', '0 3|1 4'], ['c134', 'a', '0 2 3|1 3 4'], ['c134', 'd', '11 10 8|10 9 7'], ['c1345', 'a', '0 2 3 4|1 3 4 5'], ['c1345', 'd', '11 10 9 7|10 9 8 6'], ['c1245', 'a', '0 1 3 4|2 3 5 6'], ['c1245', 'd', '11 10 8 7|9 8 6 5'], ['c1465', 'a', '0 3 5 4|2 5 7 6'], ['c1465', 'd', '10 11 9 6|8 9 7 4'], ['mer', 'd', '11 9 10 11|10 8 9 10'], ['bor', 'd', '10 11 9 10|8 9 7 8'], ['qui', 'd', '9 11 10 8 9|8 10 9 7 8'], ['rol', 'd', '10 11 10 9 10 9|8 9 8 7 8 7'], ['on3', 'd', '11 10 9 8 9 10|9 8 7 6 7 8'], ['on4', 'd', '11 10 9 8 7 8 9 10|9 8 7 6 5 6 7 8'], ['on6', 'd', '11 10 9 8 7 6 5 6 7 8 9 10|9 8 7 6 5 4 3 4 5 6 7 8']].forEach(([i, d, e]) => ok(c(i).n + (d === 'a' ? ' subindo' : ' descendo'), t(i, d).startsWith(e), t(i, d).slice(0, 40)));
ok('nenhuma célula sai da posição', M.CEL.filter((x) => x.o).every((x) => ['a', 'd', 'u'].every((d) => [12, 15, 18].every((n) => { const g = M.gera(x, n, d).flat(); return g.length && g.every((k) => k >= 0 && k < n); }))));
let ruim = 0; for (let k = 0; k < 2000; k++) { const s = M.sorteia(); if (s.o.length < 3 || s.o.length > 6 || s.o.some((x, i) => x < 0 || x > 5 || (i && x === s.o[i - 1])) || s.o[s.o.length - 1] === s.p) ruim++; } ok('2.000 sorteios sem nota repetida', !ruim, ruim);
const dd = M.dedos(c('d1324'), 5, 'u'); ok('dedos: 6 cordas subindo e 6 descendo', dd.length === 12 && dd[0].map((n) => n.s + ':' + n.f).join() === '6:5,6:7,6:6,6:8' && dd[11].map((n) => n.f).join() === '8,6,7,5', dd[0]);
const ar = M.dedos(c('aranha'), 5, 'a'); ok('aranha alterna duas cordas', ar.length === 5 && ar[0].map((n) => n.s).join() === '6,5,6,5');

/* pelo braço: três posições de 6 notas (x = posição), célula de 2 em tercina */
const tres = [0, 1, 2].map((x) => ({ i: x, notas: [0, 1, 2, 3, 4, 5].map((y) => x * 10 + y) })), pb = (d, r) => M.percurso(c('ter'), tres, d, r), le = (x) => x.notas.map((n) => (n ? n.n : '-')).join(' ');
ok('pelo braço: sobe', le(pb('a', 2)) === '0 2 1 3 2 4 3 5 10 12 11 13 12 14 13 15 20 22 21 23 22 24 23 25', le(pb('a', 2)));
ok('pelo braço: vai e volta alterna o sentido', le(pb('u', 2)).startsWith('0 2 1 3 2 4 3 5 15 13 14 12') && le(pb('u', 2)).includes('12 10 20 22'), le(pb('u', 2)));
ok('pelo braço: cada posição entra no começo do tempo', pb('a', 3).ini.map((x) => x.i).join() === '0,9,18' && le(pb('a', 3)).startsWith('0 2 1 3 2 4 3 5 - 10'), le(pb('a', 3)));
ok('pelo braço: posição estreita demais é pulada', M.percurso(c('ter'), [{ i: 0, notas: [1, 2] }, tres[1]], 'u', 2).ini.map((x) => x.p.i).join() === '1');

const ac = (...x) => { const a = M.acorde(x, x[0]); return a ? a.r + ' ' + a.q + ' ' + a.x : ''; };
[['tríade', [0, 4, 7], '0 maj 0'], ['tétrade', [2, 5, 9, 0], '2 m7 0'], ['meio-diminuto', [11, 2, 5, 9], '11 m7b5 0'], ['1-2-3-5 é a tríade com passagem', [0, 2, 4, 7], '0 maj 1'], ['1-4-2-5-6-4 esconde Dm7', [0, 5, 2, 7, 9, 5], '2 m7 1'], ['aumentado fica na nota grave', [4, 8, 0], '4 aug 0'], ['escala reta não é acorde', [0, 2, 4, 5], ''], ['duas notas não são acorde', [0, 4], '']].forEach(([n, x, e]) => ok('acorde: ' + n, ac(...x) === e, ac(...x)));

/* ciclo: cada tom tem um desenho a cada 3 casas (lo = raiz * 5 % 12, e assim por diante) */
const des = (r) => [0, 1, 2, 3].map((k) => { const lo = (r * 5 % 3) + k * 3; return { i: k, lo, hi: lo + 4, cheio: lo + 4 <= 15, notas: [r] }; });
const cq = M.ciclo(0, 1, 5, false, des), ct = M.ciclo(0, 1, 7, false, des), ca = M.ciclo(0, 1, 5, true, des);
ok('ciclo: quartas passam pelos 12 tons', cq.map((x) => x.raiz).join() === '0,5,10,3,8,1,6,11,4,9,2,7', cq.map((x) => x.raiz)); ok('ciclo: quintas', ct.map((x) => x.raiz).join() === '0,7,2,9,4,11,6,1,8,3,10,5');
ok('ciclo: na mesma região a mão não se afasta do início', cq.every((x) => Math.abs(x.lo - cq[0].lo) <= 2), cq.map((x) => x.lo));
const ps = ca.slice(1).map((x, i) => x.lo - ca[i].lo); ok('ciclo: andando, sempre muda de casa, sem salto grande, e volta no fim do braço', ps.every((x) => x && Math.abs(x) <= 4) && ps.some((x) => x > 0) && ps.some((x) => x < 0), ca.map((x) => x.lo));

/* microarpejos: a regra do plano, em Dó maior, e os limites do braço nos 12 tons */
const ESC = { maj: [0, 2, 4, 5, 7, 9, 11], nat: [0, 2, 3, 5, 7, 8, 10], harm: [0, 2, 3, 5, 7, 8, 11], mel: [0, 2, 3, 5, 7, 9, 11] }, SOLTA = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }, alt = (n) => SOLTA[n.s] + n.f;
const mi = (e, r) => M.micro(ESC[e].map((x) => (x + r) % 12), 15), quatro = (v) => Array.from({ length: 8 }, (_, k) => v.notas.slice(k * 4, k * 4 + 4)), e0 = M.escada(mi('maj', 0));
const fund = (v) => quatro(v).map((g, k) => 'C D EF G A B'[alt(k < 4 ? g[3] : g[0]) % 12]).join('');
ok('microarpejos: fundamentais C G D A e B E A D; depois E B F C e D G C F', fund(e0[0]) === 'CGDABEAD' && fund(e0[1]) === 'EBFCDGCF', e0.map(fund));
ok('microarpejos: cada região é mais alta que a anterior', e0.length === 3 && e0.every((v, i) => !i || v.lo > e0[i - 1].lo && v.hi > e0[i - 1].hi), e0.map((v) => v.lo));
const todos = Object.keys(ESC).flatMap((e) => Array.from({ length: 12 }, (_, r) => [e, r, mi(e, r)]));
ok('microarpejos: 3 cordas por tétrade, 2-1-1 descendo e 1-1-2 subindo', todos.every(([, , vs]) => vs.every((v) => quatro(v).every((g, k) => { const c = g.map((n) => n.s - g[0].s).join(); return c === (k < 4 ? '0,0,1,2' : '0,-1,-2,-2'); }))));
ok('microarpejos: palheta baixo-cima-cima-cima descendo e baixo-baixo-baixo-cima subindo', todos.every(([, , vs]) => vs.every((v) => quatro(v).every((g, k) => g.map((n) => n.pal).join('') === (k < 4 ? 'bccc' : 'bbbc')))));
ok('microarpejos: nos 12 tons cabe no braço, dentro da escala e, menos em Ab, A e Bb, passa pelo 1º grau', todos.every(([e, r, vs]) => vs.length && (M.escada(vs).some((v) => v.g === 0) || r >= 8 && r <= 10) && vs.every((v) => v.notas.every((n) => n.f >= 0 && n.f <= 15 && ESC[e].includes((alt(n) - r + 24) % 12)))));
ok('microarpejos: desce, sobe, e os dois', M.gera(c('micro'), 32, 'd').flat().join() === [...Array(16).keys()].join() && M.gera(c('micro'), 32, 'a').flat()[0] === 16 && M.gera(c('micro'), 32, 'u').length === 8);

/* ligados: só na mesma corda, na mesma posição, com casa diferente */
const N = (s, f, p) => ({ n: { s, f }, p }), li = (...x) => M.liga(x).map((n) => (n ? n.l || '-' : '_')).join('');
ok('ligados: sobe com H, desce com P, troca de corda palheta', li(N(6, 5), N(6, 8), N(5, 5), N(5, 7), N(5, 5)) === '-H-HP', li(N(6, 5), N(6, 8), N(5, 5), N(5, 7), N(5, 5)));
ok('ligados: não ligam nota repetida, pausa nem troca de posição', li(N(6, 5), N(6, 5), null, N(6, 8), N(6, 10, 1)) === '--_--', li(N(6, 5), N(6, 5), null, N(6, 8), N(6, 10, 1)));
/* desenho estendido: três ou mais por corda, e a última igual à primeira da corda seguinte */
const mc = vm.runInNewContext(fs.readFileSync('app/js/modelo-caged.js', 'utf8') + ';({ e: scalePositions, S: SCALES })', { window: {}, Math, Array, Set, Object }), penta = [[0, 3, 5, 7, 10], [0, 2, 4, 7, 9]];
let nExt = 0; const extOk = penta.every((e) => Array.from({ length: 12 }, (_, r) => r).every((r) => mc.e(e.map((x) => (x + r) % 12), 2, true).filter((x) => x.full).every((x) => { nExt++; const k = [6, 5, 4, 3, 2, 1].map((s) => x.notes.filter((n) => n.s === s)); return k.every((c, i) => c.length >= 3 && c.length <= 4 && (!i || alt(k[i - 1][k[i - 1].length - 1]) === alt(c[0]))) && x.hi - x.lo <= 8; })));
ok('desenho estendido: 3 por corda, com a nota repetida na corda seguinte', extOk && nExt > 60, nExt);
ok('desenho normal da pentatônica não muda', mc.e([9, 0, 2, 4, 7], 2).every((x) => !x.full || x.notes.length === 12));
/* posição inteira não pula nota da escala, mesmo encostada na pestana */
const furos = []; mc.S.forEach((sc) => Array.from({ length: 12 }, (_, r) => { const S = (sc.base || sc.semis).map((x) => (x + r) % 12); mc.e(S, S.length >= 7 ? 3 : 2).filter((x) => x.full).forEach((x) => { const a = [...new Set(x.notes.map(alt))].sort((i, j) => i - j); a.slice(1).forEach((n, i) => { for (let m = a[i] + 1; m < n; m++) if (S.includes(m % 12)) furos.push([sc.id, r, m % 12]); }); }); }));
ok('posições: nenhuma inteira pula nota, em todas as escalas e tons', !furos.length, furos.slice(0, 5));
ok('Dó# pentatônica menor na pestana: a 6ª corda leva o Sol#', mc.e([1, 4, 6, 8, 11], 2).some((x) => x.notes.filter((n) => n.s === 6).map((n) => n.f).join() === '0,2,4'));
const ca2 = M.cordas([{ n: { s: 5, f: 7 } }, { n: { s: 6, f: 10, u: { s: 5, f: 5 } } }, { n: { s: 5, f: 7 } }]); ok('nota em duas cordas fica onde a mão está', ca2[1].n.s === 5, ca2);

const p = await abre({ viewport: { width: 1440, height: 900 } });
const r = await p.evaluate(async () => {
  const q = (s) => document.querySelector('.sq ' + s), qa = (s) => [...document.querySelectorAll('.sq ' + s)], cl = (s) => q(s).click(), braco = () => [...document.querySelectorAll('#neck .pos .t')].map((e) => e.textContent).join(''), r = {};
  FrettaAPI.openTab({ tab: 'scales', root: 'C', scale: 'maj' }); await __espera(600); const antes = braco();
  r.abre = !!q('.sq-tab svg') && qa('.sq-fam button').filter((b) => !b.hidden).length === 7;
  const nums = () => qa('.sq-n text').map((e) => e.textContent).join(' '); r.tercas = nums().startsWith('13 10 12 13 10 12');
  const cif = () => qa('.sq-cif').map((e) => e.textContent).join(' '); r.semCifra = !cif(); const d0 = q('.sq-dir [aria-pressed=true]').dataset.d;
  cl('[data-f=arp]'); cl('[data-d=a]'); await __espera(50); r.cifraTriades = cif().startsWith('C Dm Em F G Am Bdim C'); cl('[data-i=tet]'); await __espera(50); r.cifraTetrades = cif().startsWith('C7M Dm7 Em7 F7M G7 Am7 Bm7(b5)'); cl('[data-d=d]'); await __espera(50); r.cifraDesce = qa('.sq-cif').length > 6;
  FrettaAPI.openTab({ tab: 'scales', root: 'F', scale: 'maj' }); await __espera(300); cl('[data-d=a]'); r.cifraBemol = cif().includes('Bb7M') && !cif().includes('A#'); FrettaAPI.openTab({ tab: 'scales', root: 'C', scale: 'maj' }); await __espera(300);
  /* microarpejos: cifra, função e palheta; pelo braço; ciclo; e o sentido volta ao sair */
  const fun = () => qa('.sq-fn text').map((e) => e.textContent).join(''), pal = () => qa('.sq-tab .sq-pab, .sq-tab .sq-pac').map((e) => (e.classList.contains('sq-pab') ? 'b' : 'c')).join(''), sen = () => q('.sq-dir [aria-pressed=true]').dataset.d, reg = () => qa('.sq-pn').map((e) => e.textContent).join('|');
  cl('[data-i=micro]'); await __espera(100); r.micro = sen() === 'u' && qa('.sq-n').length === 32 && qa('.sq-cif').length === 8 && fun().length === 8 && pal() === 'bccc'.repeat(4) + 'bbbc'.repeat(4);
  r.faixas = qa('.sq-fx').length === 8 && !q('.sq-arc') && qa('.sq-cif').every((e) => { const c = e.getBoundingClientRect(); return qa('.sq-fx').some((f) => { const b = f.getBoundingClientRect(); return c.left >= b.left && c.right <= b.right && c.top >= b.top; }); });
  r.microCores = qa('.sq-n rect').every((e) => getComputedStyle(e).fill !== 'none');
  cl('.sq-perc'); await __espera(150); r.microBraco = cif().startsWith('C7M G7 Dm7 Am7 Bm7(b5) Em7 Am7 Dm7 Em7 Bm7(b5) F7M C7M') && fun().startsWith('TDSTDTTS') && qa('.sq-pn').length === 3 && /Região 1/.test(reg());
  const sv0 = q('.sq-tab svg'); for (let i = 0; i < 40; i++) document.querySelectorAll('.sq .sq-bpm button')[1].click(); cl('.sq-play'); await __espera(400); const lp = document.getElementById('posline').textContent; for (let i = 0; i < 60 && document.getElementById('posline').textContent === lp; i++) await __espera(100); r.microAnda = document.getElementById('posline').textContent !== lp && !!q('.sq-cur.on') && q('.sq-tab svg') === sv0; cl('.sq-play'); for (let i = 0; i < 37; i++) document.querySelectorAll('.sq .sq-bpm button')[0].click(); cl('.sq-perc');
  cl('.sq-cic'); await __espera(200); r.microCiclo = qa('.sq-pn .f').map((e) => e.textContent).join(' ') === 'C F Bb Eb Ab Db F# B E A D G' && qa('.sq-n').length === 384; [...document.querySelectorAll('.sq-roda button')].find((b) => b.textContent === 'A').click(); await __espera(200); r.microRoda = q('.sq-roda .agora').textContent === 'A';
  cl('[data-i=tet]'); await __espera(200); r.microSai = sen() === 'a' && !pal() && q('.sq-roda .agora').textContent === 'C' && qa('.sq-pn .f')[0].textContent === 'C' && !/Região/.test(reg()); cl('.sq-cic'); await __espera(100); r.tetradesFuncao = fun().length === qa('.sq-cif').length;
  FrettaAPI.openTab({ tab: 'scales', root: 'D', scale: 'dor' }); await __espera(300); r.modoSemFuncao = !fun() && qa('.sq-cif').length > 6 && /só a cifra/.test(q('.sq-lg').textContent); FrettaAPI.openTab({ tab: 'scales', root: 'A', scale: 'harm' }); await __espera(300); r.menorFuncao = fun().length > 6 && fun().includes('D'); 
  cl('[data-i=micro]'); FrettaAPI.openTab({ tab: 'scales', root: 'A', scale: 'pmin' }); await __espera(300); r.microPenta = sen() === 'a' && q('[data-f=arp]').hidden && qa('.sq-n').length > 0 && !pal(); FrettaAPI.openTab({ tab: 'scales', root: 'C', scale: 'maj' }); await __espera(300);
  cl('[data-f=salto]'); cl('[data-d=' + d0 + ']'); await __espera(50);
  cl('[data-f=dedo]'); await __espera(500); r.dedos = document.body.classList.contains('sq-dedos') && [...document.querySelectorAll('#neck .pos.sel')].length === 24 && new Set([...document.querySelectorAll('#neck .pos.sel .dot')].map((e) => getComputedStyle(e).fill)).size === 4 && nums().startsWith('5 6 5 6');
  document.querySelector('.nnav.prx').click(); await __espera(100); r.casa = nums().startsWith('6 7 6 7'); document.getElementById('btn-theme').click(); await __espera(500); r.tema = document.querySelectorAll('#neck .pos.sel').length === 24; document.getElementById('btn-theme').click();
  cl('.sq-ger'); await __espera(50); r.sorteio = q('.sq-nv [aria-pressed=true]').dataset.i === 'sd';
  cl('[data-f=ordem]'); await __espera(100); r.volta = braco() === antes && !document.body.classList.contains('sq-dedos');
  const cor = (e) => getComputedStyle(e).fill; await __espera(600); r.cores = qa('.sq-n').every((g) => { const m = /corda (\d), casa (\d+)/.exec(g.querySelector('title').textContent), d = document.querySelector('#neck .pos[data-k="' + m[1] + '-' + m[2] + '"]'); return cor(g.querySelector('rect')) === cor(d.querySelector('.dot')) && cor(g.querySelector('text')) === cor(d.querySelector('.t')); });
  cl('.sq-play'); await __espera(900); r.toca = !!q('.sq-cur.on') && !!document.querySelector('.sq-anel') && /Parar/.test(q('.sq-play').getAttribute('aria-label')); cl('.sq-play'); await __espera(50); r.para = !q('.sq-cur.on') && !document.querySelector('.sq-anel');
  cl('.sq-play'); await __espera(300); document.querySelector('.nnav.ant').click(); await __espera(500); r.posicao = !!q('.sq-cur.on') && nums().length > 0; FrettaAPI.openTab({ tab: 'chords' }); await __espera(200); r.aba = !document.querySelector('.sq-anel') && document.getElementById('s-seq').hidden;
  FrettaAPI.openTab({ tab: 'scales', root: 'A', scale: 'pmin' }); await __espera(400); r.penta = q('[data-f=arp]').hidden;
  const faixa = () => document.getElementById('posline').textContent, rot = () => qa('.sq-pn').map((e) => e.textContent).join('|');
  cl('[data-f=ordem]'); cl('[data-d=a]'); await __espera(50); cl('.sq-perc'); await __espera(100);
  r.percurso = qa('.sq-pn').length === 5 && /^1ª/.test(rot()) && /^1ª/.test(faixa()) && q('.sq-perc').getAttribute('aria-pressed') === 'true';
  r.percursoCasas = qa('.sq-n').length === 60 && qa('.sq-n rect').every((e) => getComputedStyle(e).fill !== 'none');
  const antesSvg = q('.sq-tab svg'); for (let i = 0; i < 40; i++) document.querySelectorAll('.sq .sq-bpm button')[1].click();
  cl('.sq-play'); await __espera(2900); r.percursoAnda = /^2ª/.test(faixa()) && !!q('.sq-cur.on') && q('.sq-tab svg') === antesSvg;
  document.querySelector('.nnav.prx').click(); await __espera(350); r.percursoSeta = /^3ª/.test(faixa()) && !!q('.sq-cur.on'); cl('.sq-play');
  cl('[data-f=dedo]'); await __espera(100); r.percursoDedos = q('.sq-perc').hidden && !qa('.sq-pn').length; cl('[data-f=ordem]'); await __espera(100);
  const fg = document.getElementById('s-fing'); fg.value = 'box'; fg.dispatchEvent(new Event('change')); await __espera(200); r.percursoCaged = /Forma [CAGED]/.test(rot()) && qa('.sq-n').length > 40; fg.value = '3nps'; fg.dispatchEvent(new Event('change')); await __espera(100);
  cl('.sq-perc'); await __espera(100); r.percursoDesliga = !qa('.sq-pn').length && qa('.sq-n').length === 12;
  /* ciclo pelos 12 tons, a partir do Dó maior */
  FrettaAPI.openTab({ tab: 'scales', root: 'C', scale: 'maj' }); await __espera(300); const agora = () => q('.sq-roda .agora')?.textContent, prox = () => q('.sq-roda .prox')?.textContent, ton = () => document.querySelector('#g-sroot [aria-pressed=true], #g-sroot [aria-checked=true]')?.textContent.trim();
  cl('[data-f=arp]'); cl('[data-d=a]'); await __espera(50); const casas0 = faixa(); r.cicloFechado = q('.sq-cq').hidden; cl('.sq-cic'); await __espera(150); const nomes = () => qa('.sq-pn .f').map((e) => e.textContent).join(' ');
  r.cicloQuartas = nomes() === 'C F Bb Eb Ab Db F# B E A D G' && agora() === 'C' && prox() === 'F'; r.cicloCifra = /C Dm Em F G Am.* Bb Cm Dm Eb F Gm Adim/.test(cif()) || cif().includes('Bbm');
  r.cicloRegiao = qa('.sq-pn').map((e) => +/casas (\d+)/.exec(e.textContent)?.[1]).filter((x) => x >= 0).every((x) => Math.abs(x - 8) <= 2);
  const s0 = q('.sq-tab svg'); [...document.querySelectorAll('.sq-roda button')].find((b) => b.textContent === 'A').click(); await __espera(200); r.cicloRoda = agora() === 'A' && prox() === 'D' && ton() === 'A' && q('.sq-tab svg') === s0;
  const grausTab = (nm) => { const m = new Set(); qa('.sq-n title').forEach((e) => m.add(e.textContent.split(',')[0])); return m.size; }; r.cicloGraus = FrettaAPI && grausTab() >= 7;
  [...document.querySelectorAll('#g-sroot button')].find((b) => b.textContent.trim() === 'C').click(); await __espera(250); r.cicloTonica = agora() === 'C' && q('.sq-tab svg') === s0 && faixa() === casas0;
  for (let i = 0; i < 40; i++) document.querySelectorAll('.sq .sq-bpm button')[1].click(); cl('.sq-play'); for (let i = 0; i < 90 && agora() === 'C'; i++) await __espera(100); await __espera(150); r.cicloToca = agora() === 'F' && ton() === 'F' && !!q('.sq-cur.on') && q('.sq-tab svg') === s0;
  document.querySelector('.nnav.prx').click(); await __espera(300); r.cicloOutraRegiao = agora() === 'F' && nomes().startsWith('F Bb Eb') && !!q('.sq-cur.on'); cl('.sq-play');
  document.querySelector('.sq-pq2 [data-p="7"]').click(); await __espera(100); r.cicloQuintas = nomes().startsWith('F C G D A') && prox() === 'C';
  cl('.sq-perc'); await __espera(100); const an = qa('.sq-pn').map((e) => +/casas (\d+)/.exec(e.textContent)?.[1]).filter((x) => x >= 0); r.cicloAnda = new Set(an).size > 5; cl('.sq-perc');
  [...document.querySelectorAll('.sq-roda button')].find((b) => b.textContent === 'D').click(); await __espera(150); cl('.sq-cic'); await __espera(150); r.cicloVolta = ton() === 'F' && q('.sq-cq').hidden && !qa('.sq-pn').length;
  FrettaAPI.openTab({ tab: 'scales', root: 'A', scale: 'pmin' }); await __espera(300); cl('[data-f=ordem]'); await __espera(50);
  const rt = (v) => { q('.sq-rit').value = v; q('.sq-rit').dispatchEvent(new Event('change')); }, porTempo = () => [qa('.sq-br').length, qa('.sq-hs').length];
  rt('4'); await __espera(50); r.barras = porTempo().join() === '6,12'; rt('2'); await __espera(50); r.barraColcheia = porTempo().join() === '6,12' && !q('.sq-ace');
  const ouve = async () => { __sons.length = 0; cl('.sq-play'); await __espera(1800); cl('.sq-play'); const t = [...new Set(__sons.filter((x) => !x.clique).map((x) => +x.t.toFixed(3)))].sort((x, y) => x - y), g = t.slice(1).map((x, i) => x - t[i]).filter((x) => x > .05); return { g, k: __sons.map((x) => x.clique).filter(Boolean) }; };
  for (let i = 0; i < 40; i++) document.querySelectorAll('.sq .sq-bpm button')[0].click(); for (let i = 0; i < 20; i++) document.querySelectorAll('.sq .sq-bpm button')[1].click();
  const reta = await ouve(); r.reta = reta.g.length > 3 && reta.g.every((x) => Math.abs(x - 30 / 140) < .01) && reta.k[0] === 1900;
  rt('s'); await __espera(50); const sw = await ouve(); r.swing = sw.g.length > 3 && sw.g.every((x, i) => Math.abs(x - 60 / 140 * (i % 2 ? 1 - .6467 : .6467)) < .01) && !sw.k.includes(1900) && sw.k.length > 0; r.swingTela = qa('.sq-ace').length === 6 && q('.sq-rit').value === 's'; rt('2');
  /* ligados e desenho estendido, na pentatônica de Lá */
  const arcos = () => qa('.sq-hp').map((e) => e.textContent).join(''), dig = async (v) => { fg.value = v; fg.dispatchEvent(new Event('change')); await __espera(250); }; rt('2'); cl('[data-i=reta]'); cl('[data-d=a]'); await __espera(50); r.semLigado = !arcos() && !q('.sq-arc');
  cl('.sq-lig'); await __espera(80); r.ligado = arcos() === 'HHHHHH' && qa('.sq-lg .hp').length === 1 && /ao trocar de corda/.test(q('.sq-dica').textContent); cl('[data-d=u]'); await __espera(80); r.ligadoVolta = arcos() === 'HHHHHH' + 'PPPPPP' && qa('.sq-lg .hp').length === 2; cl('[data-d=a]');
  r.opcoes = [...fg.options].map((o) => o.value).join() === '3nps,ext,box' && /^2 notas/.test(fg.options[0].textContent); await dig('ext'); cl('[data-i=reta]'); await __espera(80);
  r.estendida = nums() === '5 8 10 5 7 10 5 7 10 5 7 9 5 8 10 5 8 10' && arcos() === 'H'.repeat(12) && document.querySelectorAll('#neck .pos.tone, #neck .pos.sel').length === 18 && q('.sq-rit').value === '3';
  __sons.length = 0; cl('.sq-play'); await __espera(1200); cl('.sq-play'); r.estendidaToca = __sons.filter((x) => !x.clique).length > 3;
  cl('[data-i=g3]'); await __espera(80); r.estendidaCelula = nums().startsWith('5 8 10 8 10 7 5 7 10') || nums().startsWith('5 8 10 8 5 7 5 7 10') ? true : nums();
  cl('.sq-perc'); await __espera(150); r.estendidaBraco = qa('.sq-pn').length === 5 && qa('.sq-n rect').every((e) => getComputedStyle(e).fill !== 'none'); cl('.sq-cic'); await __espera(200); r.estendidaCiclo = qa('.sq-pn').length === 12 && arcos().length > 50; cl('.sq-cic'); cl('.sq-perc'); await __espera(100);
  FrettaAPI.openTab({ tab: 'scales', root: 'C', scale: 'maj' }); await __espera(300); r.opcoes7 = [...fg.options].map((o) => o.value).join() === '3nps,box' && /^3 notas/.test(fg.options[0].textContent) && fg.value === '3nps'; cl('[data-f=arp]'); cl('[data-i=micro]'); await __espera(100); r.microSemLigado = q('.sq-lig').disabled && !arcos() && !!pal();
  cl('[data-i=tet]'); await __espera(50); FrettaAPI.openTab({ tab: 'scales', root: 'A', scale: 'pmin' }); await __espera(300); r.estendidaVolta = fg.value === 'ext'; await dig('3nps'); cl('.sq-lig'); cl('[data-f=ordem]'); await __espera(80); r.desliga = !arcos() && qa('.sq-n').length > 0;
  cl('.sq-ger'); await __espera(50); r.gera = q('[data-f=meu]').getAttribute('aria-pressed') === 'true' && qa('.sq-ce button').length >= 3; cl('.sq-fav'); await __espera(50); r.guarda = qa('.sq-sal').length === 1 && q('.sq-fav').disabled; cl('.sq-tira'); r.tira = !qa('.sq-sal').length;
  cl('.sq-ac button'); cl('.sq-gr button:nth-of-type(8)'); await __espera(50); r.monta = q('.sq-ce').textContent === 'Célula18' && nums().length > 0; r.larg = document.documentElement.scrollWidth <= innerWidth; return r;
});
/* em tela de notebook: controles numa linha só e, tocando, o ritmo inteiro à vista */
for (const [w, h] of [[1440, 900], [1280, 800]]) {
  const n = await abre({ viewport: { width: w, height: h } });
  const v = await n.evaluate(async () => {
    const q = (s) => document.querySelector('.sq ' + s); FrettaAPI.openTab({ tab: 'scales', root: 'C', scale: 'maj' }); await __espera(600); q('[data-f=arp]').click(); q('.sq-perc').click(); q('.sq-lig').click(); q('.sq-rit').value = 's'; q('.sq-rit').dispatchEvent(new Event('change')); await __espera(100);
    const y = (e) => { const b = e.getBoundingClientRect(); return b.top + b.height / 2; }, linha = Math.abs(y(q('.sq-fam')) - y(q('.sq-play'))) < 4; q('.sq-play').click(); await __espera(1500);
    return { linha, fim: Math.round(q('.sq-rol').getBoundingClientRect().bottom - innerHeight), braco: document.getElementById('neck').getBoundingClientRect().bottom > 200 };
  });
  ok('tela ' + w + ': controles em uma linha e ritmo à vista', v.linha && v.fim <= 0 && v.braco, v);
}
Object.keys(r).forEach((k) => ok('tela: ' + k, r[k]));
/* a cifra abre o acorde no braço */
const k = await abre({ viewport: { width: 1440, height: 900 } });
const kr = await k.evaluate(async () => {
  const q = (s) => document.querySelector('.sq ' + s), qa = (s) => [...document.querySelectorAll('.sq ' + s)], r = {}, foto = () => [...document.querySelectorAll('#neck .pos')].map((e) => e.getAttribute('class') + e.textContent).join('|'), aceso = () => [...document.querySelectorAll('#neck .pos.ac')].map((e) => e.dataset.k).join(' ');
  const clica = (e) => e.dispatchEvent(new MouseEvent('click', { bubbles: true })), rato = (e, t) => e.dispatchEvent(new PointerEvent(t, { pointerType: 'mouse' })), tecla = (e, key) => e.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  FrettaAPI.openTab({ tab: 'scales', root: 'C', scale: 'maj' }); await __espera(600); q('[data-f=arp]').click(); q('[data-i=tet]').click(); await __espera(100); const antes = foto(), cb = qa('.sq-cb');
  rato(cb[1], 'pointerenter'); await __espera(200); r.mostra = !!aceso() && !q('.sq-acb') && !!document.querySelector('#neck .pos.fora'); rato(cb[1], 'pointerleave'); await __espera(200); r.solta = foto() === antes;
  __sons.length = 0; clica(cb[1]); await __espera(150); const f1 = aceso(); r.prende = !!f1 && cb[1].getAttribute('aria-pressed') === 'true' && q('.sq-acb b').textContent === cb[1].querySelector('.sq-cif').textContent; r.soa = __sons.length >= 3;
  rato(cb[3], 'pointerenter'); await __espera(200); r.presoFica = aceso() === f1; const n = +q('.sq-acb small').textContent.split(' de ')[1], vis = new Set(); while (!q('.sq-acb .ant').disabled) q('.sq-acb .ant').click(); for (let i = 0; i < n; i++) { vis.add(aceso()); q('.sq-acb .prx').click(); } r.setas = n > 1 && vis.size === n && q('.sq-acb .prx').disabled;
  tecla(document.activeElement, 'Escape'); r.esc = foto() === antes && !q('.sq-acb') && document.activeElement === cb[1];
  tecla(cb[2], 'Enter'); r.teclado = !!q('.sq-acb') && q('.sq-acb').contains(document.activeElement); const i0 = q('.sq-acb small').textContent; tecla(document.activeElement, 'ArrowRight'); tecla(document.activeElement, 'ArrowRight'); r.setaTecla = q('.sq-acb small').textContent !== i0 || q('.sq-acb .prx').disabled; q('.sq-acb .sai').click(); r.fecha = foto() === antes;
  clica(cb[2]); q('.sq-play').click(); await __espera(300); r.tocarFecha = !aceso() && !q('.sq-acb'); clica(qa('.sq-cb')[2]); r.tocandoAbre = !!aceso() && !!q('.sq-cur.on'); q('.sq-play').click(); clica(qa('.sq-cb')[2]);
  clica(qa('.sq-cb')[0]); document.querySelector('.nnav.prx').click(); await __espera(300); r.posicaoFecha = !aceso() && !q('.sq-acb'); clica(qa('.sq-cb')[0]); FrettaAPI.openTab({ tab: 'chords' }); await __espera(300); r.abaFecha = !document.querySelector('#neck .fora');
  /* toda cifra, em toda escala e tom, tem pelo menos duas formas, só com notas do acorde */
  const faltas = []; for (const sc of ['maj', 'nat', 'harm', 'mel']) for (const root of ['C', 'F#', 'Bb']) for (const i of ['tet', 'tri']) { FrettaAPI.openTab({ tab: 'scales', root, scale: sc }); await __espera(120); const b = q('[data-f=arp]'); if (b.hidden) continue; b.click(); const x = q('[data-i=' + i + ']'); if (x) x.click(); await __espera(30); for (const c of qa('.sq-cb').slice(0, 7)) { clica(c); const t = q('.sq-acb small'); if (!t || +t.textContent.split(' de ')[1] < 2) faltas.push([sc, root, c.textContent, t && t.textContent]); q('.sq-acb .sai')?.click(); } }
  r.formas = !faltas.length || JSON.stringify(faltas.slice(0, 6)); return r;
});
Object.keys(kr).forEach((x) => ok('cifra no braço: ' + x, kr[x] === true, kr[x]));
const m = await abre({ viewport: { width: 390, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }); ok('celular: não aparece', await m.evaluate(async () => { FrettaAPI.openTab({ tab: 'scales' }); await __espera(500); return !document.getElementById('s-seq').offsetHeight; }));
if (falhas) process.exitCode = 1; await fecha();
