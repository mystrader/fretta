/* Dicionário: escolhas, cores por grau, instrumentos, favoritos, janela de achar e largura. */
import { abre, conferir, fecha } from './app-simulado.mjs';
for (const [nome, o] of [['computador', { viewport: { width: 1440, height: 900 } }], ['notebook', { viewport: { width: 1000, height: 800 } }], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) for (const escuro of [false, true]) {
  const p = await abre(o), q = `${nome} ${escuro ? 'escuro' : 'claro'}`;
  const r = await p.evaluate(async (escuro) => {
    const $ = (i) => document.getElementById(i), M = ':is(#dict-main, #dic-sheet) ', t = (s) => [...document.querySelectorAll(M + s)], ve = (e) => e.getClientRects().length > 0, r = { v: [] }; if (escuro) $('btn-theme').click();
    const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), lum = (c) => { cv.fillStyle = escuro ? '#1b1d21' : '#fff'; cv.fillRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }).reduce((s, x, i) => s + x * [.2126, .7152, .0722][i], 0); }, cont = (a, b) => { a = lum(a); b = lum(b); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
    FrettaAPI.openTab({ tab: 'dic', chord: 'C' }); await __espera(350); const L = document.documentElement.clientWidth;
    const tipos = t('.dq .dc'); r.n = tipos.length;
    for (const b of tipos) { b.click(); await new Promise((f) => setTimeout(f, 12)); const c = t('.dnp').map((e) => cont(getComputedStyle(e.querySelector('b')).color, getComputedStyle(e).backgroundColor)).concat(t('.dcard .dt').map((e) => cont(getComputedStyle(e).fill, getComputedStyle(e.previousElementSibling).fill))); if (!t('.dcard').length || !t('.dcard .d[class*="dg-"]').length || Math.min(...c) < 4.5 || document.documentElement.scrollWidth > L) r.v.push([b.textContent, +Math.min(...c).toFixed(2), t('.dcard').length]); }
    await __espera(350); const roxo = t('.dc[aria-pressed="true"]').filter((e) => !e.matches('.dfx')); r.azul = new Set(roxo.map((e) => getComputedStyle(e).backgroundColor)).size === 1;
    FrettaAPI.openTab({ tab: 'dic', chord: 'C7M' }); r.graus = t('.dnp').map((e) => e.className.split(' ').pop()).join() === 'dg-r,dg-3,dg-5,dg-7'; r.formas = t('.dvt .dc').map((b) => { b.click(); return t('.dcard').length > 0 && b.getAttribute('aria-pressed'); }).join() === 'true,true,true'; t('.dvt .dc')[0].click();
    t('.dbs .dc')[1].click(); r.baixo = /\/E/.test(document.querySelector('#dict-main .dnm').textContent); t('.dbs .dc')[0].click(); r.inst = t('.dib').map((b) => { b.click(); return t('.dcard').length > 0; }).every(Boolean); t('.dib')[0].click();
    const f = document.querySelector('#dict-main .dfs'); f.click(); r.fav = f.getAttribute('aria-pressed') === 'true' && t('.dfx.fv').length === 1; f.click(); const h = document.querySelector('#dict-main .dhead').getBoundingClientRect(), g = document.querySelector('#dict-main .dgrid').getBoundingClientRect(); r.lado = innerWidth < 1180 || Math.abs(h.top - g.top) < 40;
    document.querySelector('.dfind').click(); await __espera(250); r.achar = !!document.querySelector('.idfbox #panel-idf'); window.Idf.set([-1, 0, 2, 2, 1, 0]); $('idf-dic').click(); r.usou = document.querySelector('#dict-main .dn2').textContent === 'm' && $('idf-dic').textContent === 'Ver no Dicionário'; t('.dcard')[0].click();
    r.vaza = t('*').filter((e) => ve(e) && !e.closest('.qtabs') && e.getBoundingClientRect().right > L + 1 && document.querySelector('#dict-main').contains(e)).length;
    return r;
  }, escuro);
  conferir(`${q}: Dicionário`, r.n > 35 && !r.v.length && r.azul && r.graus && r.formas && r.baixo && r.inst && r.fav && r.lado && r.achar && r.usou && !r.vaza, JSON.stringify(r));
}
await fecha();
