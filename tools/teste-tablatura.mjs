/* Escalas, exercícios em tablatura: o motor contra a tabela do docs/TABLATURA-PLANO.md, e a tela (famílias, dedos, gerar, célula própria, som, celular). */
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

const p = await abre({ viewport: { width: 1440, height: 900 } });
const r = await p.evaluate(async () => {
  const q = (s) => document.querySelector('.sq ' + s), qa = (s) => [...document.querySelectorAll('.sq ' + s)], cl = (s) => q(s).click(), braco = () => [...document.querySelectorAll('#neck .pos .t')].map((e) => e.textContent).join(''), r = {};
  FrettaAPI.openTab({ tab: 'scales', root: 'C', scale: 'maj' }); await __espera(600); const antes = braco();
  r.abre = !!q('.sq-tab svg') && qa('.sq-fam button').filter((b) => !b.hidden).length === 6;
  const nums = () => qa('.sq-n text').map((e) => e.textContent).join(' '); r.tercas = nums().startsWith('13 10 12 13 10 12');
  cl('[data-f=dedo]'); await __espera(500); r.dedos = document.body.classList.contains('sq-dedos') && [...document.querySelectorAll('#neck .pos.sel')].length === 24 && new Set([...document.querySelectorAll('#neck .pos.sel .dot')].map((e) => getComputedStyle(e).fill)).size === 4 && nums().startsWith('5 6 5 6');
  document.querySelector('.nnav.prx').click(); await __espera(100); r.casa = nums().startsWith('6 7 6 7'); document.getElementById('btn-theme').click(); await __espera(500); r.tema = document.querySelectorAll('#neck .pos.sel').length === 24; document.getElementById('btn-theme').click();
  cl('.sq-ger'); await __espera(50); r.sorteio = q('.sq-nv [aria-pressed=true]').dataset.i === 'sd';
  cl('[data-f=ordem]'); await __espera(100); r.volta = braco() === antes && !document.body.classList.contains('sq-dedos');
  const cor = (e) => getComputedStyle(e).fill; await __espera(600); r.cores = qa('.sq-n').every((g) => { const m = /corda (\d), casa (\d+)/.exec(g.querySelector('title').textContent), d = document.querySelector('#neck .pos[data-k="' + m[1] + '-' + m[2] + '"]'); return cor(g.querySelector('rect')) === cor(d.querySelector('.dot')) && cor(g.querySelector('text')) === cor(d.querySelector('.t')); });
  cl('.sq-play'); await __espera(900); r.toca = !!q('.sq-cur.on') && !!document.querySelector('.sq-anel') && /Parar/.test(q('.sq-play').getAttribute('aria-label')); cl('.sq-play'); await __espera(50); r.para = !q('.sq-cur.on') && !document.querySelector('.sq-anel');
  cl('.sq-play'); await __espera(300); document.querySelector('.nnav.ant').click(); await __espera(500); r.posicao = !!q('.sq-cur.on') && nums().length > 0; FrettaAPI.openTab({ tab: 'chords' }); await __espera(200); r.aba = !document.querySelector('.sq-anel') && document.getElementById('s-seq').hidden;
  FrettaAPI.openTab({ tab: 'scales', root: 'A', scale: 'pmin' }); await __espera(400); r.penta = q('[data-f=arp]').hidden;
  cl('.sq-ger'); await __espera(50); r.gera = q('[data-f=meu]').getAttribute('aria-pressed') === 'true' && qa('.sq-ce button').length >= 3; cl('.sq-fav'); await __espera(50); r.guarda = qa('.sq-sal').length === 1 && q('.sq-fav').disabled; cl('.sq-tira'); r.tira = !qa('.sq-sal').length;
  cl('.sq-ac button'); cl('.sq-gr button:nth-of-type(8)'); await __espera(50); r.monta = q('.sq-ce').textContent === 'Célula18' && nums().length > 0; r.larg = document.documentElement.scrollWidth <= innerWidth; return r;
});
Object.keys(r).forEach((k) => ok('tela: ' + k, r[k]));
const m = await abre({ viewport: { width: 390, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }); ok('celular: não aparece', await m.evaluate(async () => { FrettaAPI.openTab({ tab: 'scales' }); await __espera(500); return !document.getElementById('s-seq').offsetHeight; }));
if (falhas) process.exitCode = 1; await fecha();
