/* Escalas, família Double stops: terças e sextas contra a teoria (todas as escalas de 7 notas, 12 tons, todas as cordas) e a tela (duas notas na coluna, som, anéis, braço, trocas). */
import { abre, fecha } from './app-simulado.mjs';
import fs from 'fs'; import vm from 'vm';
let falhas = 0; const ok = (n, v, x) => { console.log((v ? 'ok       ' : 'FALHOU   ') + n + (v ? '' : ' ' + JSON.stringify(x))); if (!v) falhas++; };
const w = { matchMedia: () => ({}) }; vm.runInNewContext(fs.readFileSync('app/js/sequencias.js', 'utf8'), { window: w, document: {}, Math, Array });
const M = w.SeqMotor, mc = vm.runInNewContext(fs.readFileSync('app/js/modelo-caged.js', 'utf8') + ';({ e: scalePositions, c: typeof cagedBox === "function" ? cagedBox : null, S: SCALES })', { window: {}, Math, Array, Set, Object });
const SOLTA = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }, alt = (n) => SOLTA[n.s] + n.f, sete = mc.S.filter((s) => (s.base || s.semis).length === 7);
const ruins = [], poucas = [], desvio = [], furo = [], longe = [], buraco = []; let n = 0;
/* graus: a nota de cima é o 3º (ou o 6º) grau contado da de baixo */
const certo = (S, d, g) => { const a = S.indexOf(alt(d.n) % 12), b = S.indexOf(alt(d.j) % 12); n++; return a >= 0 && (a + g) % 7 === b && alt(d.j) > alt(d.n) && alt(d.j) - alt(d.n) < 12 && [d.n.f, d.j.f].every((f) => f >= 0 && f <= 15) && Math.abs(d.n.f - d.j.f) <= 4 && d.iv === alt(d.j) - alt(d.n); };
const seguidas = (S, l) => l.every((d, i) => !i || S[(S.indexOf(alt(l[i - 1].n) % 12) + 1) % 7] === alt(d.n) % 12);
for (const sc of sete) for (let r = 0; r < 12; r++) {
  const S = (sc.base || sc.semis).map((x) => (x + r) % 12);
  for (const g of [2, 5]) {
    for (const par of M.CORDAS2[g]) { const l = M.duplasPar(S, 15, par, g); if (!l.every((d) => certo(S, d, g) && d.n.s === par[0] && d.j.s === par[1])) ruins.push([sc.id, r, par]); if (l.length < 7) poucas.push([sc.id, r, par, l.length]); if (!seguidas(S, l)) buraco.push([sc.id, r, par]); }
    mc.e(S, 3).filter((p) => p.full).forEach((p) => { const l = M.duplasPos(S, 15, { notas: p.notes, lo: p.lo, hi: p.hi }, g); if (!l.length || !l.every((d) => certo(S, d, g) && Math.abs(d.n.s - d.j.s) === (g === 2 ? 1 : 2))) ruins.push([sc.id, r, 'pos', p.lo]); desvio.push(Math.max(...l.map((d) => d.sai))); if (l.some((d) => d.sai > 2)) longe.push(sc.id); if (!seguidas(S, l) || !l.some((d) => d.n.s === 6) || !l.some((d) => d.j.s === 1)) furo.push([sc.id, r, g, p.lo]); });
  }
  for (const tr of M.CORDAS2.ts) { const l = M.tercaSexta(S, 15, tr); if (l.length < 7) poucas.push([sc.id, r, tr, l.length]); if (!l.every(([t, x]) => certo(S, t, 2) && certo(S, x, 5) && alt(t.j) === alt(x.j) && t.j.s === tr[2] && t.n.s === tr[1] && x.n.s === tr[0])) ruins.push([sc.id, r, tr]); }
}
ok('terças e sextas certas em ' + sete.length + ' escalas e 12 tons (' + n + ' duplas)', !ruins.length, ruins.slice(0, 5));
ok('todo par de cordas passa pelos 7 graus', !poucas.length, poucas.slice(0, 8)); ok('no par, nenhum grau é pulado', !buraco.length, buraco.slice(0, 5));
ok('pelas cordas: vai da 6ª à 1ª sem pular grau', !furo.length, [furo.length, furo.slice(0, 5)]); ok('pelas cordas: a mão sai no máximo 2 casas da posição (3 só nas escalas com terça diminuta)', Math.max(...desvio) <= 3 && longe.every((x) => ['dblh', 'hungm', 'neom', 'persa', 'enig'].includes(x)), longe);
const C = [0, 2, 4, 5, 7, 9, 11], cas = (l) => l.map((d) => d.n.f + '/' + d.j.f).join(' ');
ok('Dó maior, terças nas cordas 2 1', cas(M.duplasPar(C, 15, [2, 1], 2)) === '1/0 3/1 5/3 6/5 8/7 10/8 12/10 13/12 15/13', cas(M.duplasPar(C, 15, [2, 1], 2)));
ok('Dó maior, sextas nas cordas 3 1', cas(M.duplasPar(C, 15, [3, 1], 5)).startsWith('0/0 2/1 4/3 5/5 7/7 9/8 10/10 12/12'), cas(M.duplasPar(C, 15, [3, 1], 5)));

const p = await abre({ viewport: { width: 1440, height: 900 } });
const r = await p.evaluate(async () => {
  const q = (s) => document.querySelector('#s-seq ' + s), qa = (s) => [...document.querySelectorAll('#s-seq ' + s)], cl = (s) => q(s).click(), r = {}, esp = (ms = 80) => __espera(ms), nums = () => qa('.sq-n text').map((e) => e.textContent).join(' '), foto = () => [...document.querySelectorAll('#neck .pos')].map((e) => e.getAttribute('class') + e.textContent).join('|');
  const vis = () => [...document.querySelectorAll('#neck .pos.tone, #neck .pos.sel')].map((e) => e.dataset.k), cordas = () => [...new Set(vis().map((k) => k[0]))].sort().join('');
  FrettaAPI.openTab({ tab: 'scales', root: 'C', scale: 'maj' }); await esp(600); cl('[data-f=ordem]'); await esp(); const antes = foto(), linhaPos = document.getElementById('posline').textContent;
  cl('[data-f=par]'); cl('[data-d=a]'); await esp();
  r.duasPorColuna = qa('.sq-dj').length === 9 && qa('.sq-n').length === 18 && qa('.sq-iv').map((e) => e.textContent).join(' ') === '3M 3m 3m 3M 3M 3m 3m 3M 3m'.slice(0, 26) ? true : qa('.sq-iv').map((e) => e.textContent).join(' ');
  r.controles = !q('.sq-dup').hidden && ['.sq-perc', '.sq-lig', '.sq-cic', '.sq-ger'].every((s) => q(s).hidden); r.bracoPar = cordas() === '12' && !document.getElementById('s-regua').offsetHeight && /Terças nas cordas 2 e 1/.test(document.getElementById('posline').textContent);
  const cor = (e) => getComputedStyle(e).fill, igual = () => qa('.sq-n').every((g) => { const m = /corda (\d), casa (\d+)/.exec(g.querySelector('title').textContent), d = document.querySelector('#neck .pos[data-k="' + m[1] + '-' + m[2] + '"]'); return g.querySelector('text').textContent === m[2] && d.textContent && cor(g.querySelector('rect')) === cor(d.querySelector('.dot')); }); await esp(500); r.cores = igual();
  __sons.length = 0; cl('.sq-play'); await esp(900); r.aneis = document.querySelectorAll('.sq-anel').length === 2; await esp(600); cl('.sq-play'); const t = {}; __sons.filter((x) => !x.clique).forEach((x) => { const k = x.t.toFixed(3); t[k] = (t[k] || 0) + 1; }); r.somJunto = Object.keys(t).length > 1 && Object.values(t).every((x) => x >= 2) || t; r.para = !document.querySelector('.sq-anel');
  cl('[data-t="5"]'); await esp(); r.sextas = cordas() === '13' && qa('.sq-iv').every((e) => /^6[mM]$/.test(e.textContent)) && qa('[data-g=ag] button').length === 4 && /abafe/.test(q('.sq-dica').textContent);
  qa('[data-g=ag] button')[0].click(); await esp(); r.outroPar = cordas() === '46'; cl('[data-t="2"]'); await esp(); r.cordaDeCimaFica = cordas() === '45'; qa('[data-g=ag] button')[4].click();
  cl('[data-i=pj]'); await esp(); r.separa = qa('.sq-dj').length === 9 && qa('.sq-n').length === 36 && q('.sq-rit').value === '3' && nums().startsWith('1 0 0 1'); __sons.length = 0; cl('.sq-play'); await esp(500); r.umAnel = document.querySelectorAll('.sq-anel').length >= 1; cl('.sq-play');
  cl('[data-i=pt]'); await esp(); r.tercaSexta = cordas() === '123' && q('[data-g=tip]').hidden && qa('.sq-iv').slice(0, 4).every((e, i) => e.textContent[0] === (i % 2 ? '6' : '3')); await esp(500); r.coresTs = igual();
  cl('[data-i=pp]'); await esp(500); r.pelasCordas = cordas() === '123456' && q('[data-g=ag]').hidden && document.getElementById('posline').textContent === linhaPos && document.getElementById('s-regua').offsetHeight > 0 && igual(); const n0 = nums(); document.querySelector('.nnav.prx').click(); await esp(300); r.posicaoMuda = nums() !== n0; document.querySelector('.nnav.ant').click(); await esp(300);
  cl('[data-i=pg]'); await esp(); r.grupos = qa('.sq-fx').length === 7 && qa('.sq-dj').length === 21; cl('[data-d=u]'); await esp(); r.volta = qa('.sq-dj').length === 42;
  document.getElementById('btn-theme').click(); await esp(600); r.tema = cordas() === '12' && igual(); document.getElementById('btn-theme').click(); await esp(500);
  cl('[data-f=ordem]'); await esp(); r.sai = foto() === antes && !document.body.classList.contains('sq-duplas') && !q('.sq-lig').hidden && document.getElementById('posline').textContent === linhaPos;
  cl('[data-f=par]'); await esp(); cl('[data-f=dedo]'); await esp(); r.dedos = document.querySelectorAll('#neck .pos.sel').length === 24 && !document.body.classList.contains('sq-duplas'); cl('[data-f=par]'); await esp(); r.dosDedos = cordas() === '12' && !document.body.classList.contains('sq-dedos');
  FrettaAPI.openTab({ tab: 'scales', root: 'A', scale: 'pmin' }); await esp(300); r.penta = q('[data-f=par]').hidden && q('[data-f=ordem]').getAttribute('aria-pressed') === 'true' && vis().length === 12;
  FrettaAPI.openTab({ tab: 'scales', root: 'A', scale: 'harm' }); await esp(300); cl('[data-f=par]'); await esp(); FrettaAPI.openTab({ tab: 'scales', root: 'E', scale: 'dor' }); await esp(300); r.trocaEscala = cordas() === '12' && qa('.sq-dj').length > 6; FrettaAPI.openTab({ tab: 'chords' }); await esp(300); r.aba = !document.body.classList.contains('sq-duplas');
  r.larg = document.documentElement.scrollWidth <= innerWidth; return r;
});
Object.keys(r).forEach((k) => ok('tela: ' + k, r[k] === true, r[k]));
for (const [w, h] of [[1920, 1080], [1440, 900], [1280, 800]]) {
  const m = await abre({ viewport: { width: w, height: h } });
  const v = await m.evaluate(async () => { const q = (s) => document.querySelector('#s-seq ' + s), y = (e) => { const b = e.getBoundingClientRect(); return b.top + b.height / 2; }; FrettaAPI.openTab({ tab: 'scales', root: 'C', scale: 'maj' }); await __espera(600); const l1 = Math.abs(y(q('.sq-fam')) - y(q('.sq-play'))) < 4; q('[data-f=par]').click(); await __espera(100); const nv = [...document.querySelectorAll('#s-seq .sq-nv')].map(y); const o = { l1, linha: Math.abs(y(q('.sq-fam')) - y(q('.sq-play'))) < 4, l2: innerWidth < 1440 || nv.every((a) => Math.abs(a - y(q('.sq-dup'))) < 4) }; q('.sq-play').click(); await __espera(1200); o.fim = Math.round(q('.sq-rol').getBoundingClientRect().bottom - innerHeight); return o; });
  ok('tela ' + w + ': controles em linha e ritmo à vista', v.l1 && v.linha && v.l2 && v.fim <= 0, v);
  if (process.env.FOTOS) { await m.screenshot({ path: process.env.FOTOS + '/par-' + w + '.png' }); }
}
if (falhas) process.exitCode = 1; await fecha();
