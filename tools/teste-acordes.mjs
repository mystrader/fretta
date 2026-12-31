/* Acordes: frase, régua (formas e cordas do baixo), interruptores, desenho, escada e cores. */
import { abre, conferir, fecha } from './app-simulado.mjs';
for (const [nome, o] of [['computador', { viewport: { width: 1440, height: 900 } }], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) for (const escuro of [false, true]) {
  const p = await abre(o), q = `${nome} ${escuro ? 'escuro' : 'claro'}`;
  const r = await p.evaluate(async (escuro) => {
    const $ = (i) => document.getElementById(i), t = (s) => [...document.querySelectorAll(s)], ve = (e) => !!e && e.getClientRects().length > 0, r = {}; if (escuro) $('btn-theme').click();
    FrettaAPI.openTab({ tab: 'chords', chord: 'C7M' }); await __espera(500);
    const on = (i) => $(i).getAttribute('aria-checked') === 'true', sel = () => [...$('g-shape').children].map((b, i) => b.getAttribute('aria-pressed') === 'true' ? i : -1).filter((i) => i >= 0);
    r.frase = $('c-tq').textContent + '/' + $('c-tk').textContent; r.regua = [...$('g-shape').children].map((b) => b.textContent).join();
    const e = document.querySelector('.nnav.ant'), d = document.querySelector('.nnav.prx'); let g = 0; while (!e.disabled && g++ < 20) e.click(); const v = [sel()[0]]; while (!d.disabled && g++ < 40) { d.click(); v.push(sel()[0]); } r.setas = v.every((x, i) => x === i) && v.length === $('g-shape').children.length;
    if (!on('c-auto')) $('c-auto').click(); r.auto = on('c-auto') && sel().length === 1; $('c-auto').click(); r.fixou = !on('c-auto') && sel().length === 1;
    $('c-todas').click(); r.todas = on('c-todas') && sel().length === $('g-shape').children.length; $('c-todas').click(); r.voltou = sel().length === 1;
    const n0 = t('#neck .pos.tone').length; $('c-all').click(); r.all = t('#neck .pos.tone').length !== n0; $('c-all').click(); const h = t('#neck .pos.ghost').length; $('c-ghost').click(); r.ghost = t('#neck .pos.ghost').length !== h; $('c-ghost').click();
    $('c-tk').click(); $('g-cbass').querySelector('[data-id="1"]').click(); await __espera(100); r.baixo = $('c-tk').textContent === 'em E' && /corda/.test($('g-shape').textContent) && ve($('r-cbs')) && $('c-shape').textContent.includes('C7M/E'); $('g-cbass').querySelector('[data-id="o"]').click(); r.outra = ve($('r-cbn')); $('g-cbass').querySelector('[data-id="r"]').click(); r.tonica = $('c-tk').textContent === 'na tônica'; $('c-tk').click();
    const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), lum = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = escuro ? '#1b1d21' : '#f4f5f8'; cv.fillRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0); };
    const cont = (x, y) => { x = lum(x); y = lum(y); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    r.v = []; for (const c of ['C', 'F7b9', 'F13b9', 'Csus2', 'C5', 'Cm7(b5)', 'Gadd9', 'Eb9', 'D/C']) { const x = FrettaAPI.openTab({ tab: 'chords', chord: c }); await __espera(350); r.v.push([c, x.ok, +Math.min(...t('#neck .pos.sel').map((g) => cont(getComputedStyle(g.querySelector('.t')).fill, getComputedStyle(g.querySelector('.dot')).fill)), ...t('.mta li:not(.cabe) div').map((b) => cont(getComputedStyle(b).color, getComputedStyle(b).backgroundColor))).toFixed(2), document.documentElement.scrollWidth - innerWidth, t('#mta .mta-p, #mta .mta-p strong, #mta .mta-p span, #mta h2, #c-under button, #c-bar button').filter((e) => ve(e) && e.scrollWidth > e.clientWidth + 1 && e.clientWidth).map((e) => e.textContent.slice(0, 20)).join('|'), ve($('c-play')) && ve(document.querySelector('#c-shape .dcard'))]); }
    r.fantasmas = t('#neck .pos:not(.sel):not(.tone):not(.vazia) .dot').filter((e) => +getComputedStyle(e).opacity > .01).length; r.cartao = ve(document.querySelector('.stage .chord'));
    FrettaAPI.openTab({ tab: 'scales' }); r.fora = ve($('c-bar')) || ve($('c-under')) || ve($('g-shape')) || !document.querySelector('.chord .cbtns #c-ipick');
    return r;
  }, escuro);
  console.log(q, JSON.stringify(r));
  conferir(`${q}: frase, régua e setas`, r.frase === 'C7M/na tônica' && /Forma E/.test(r.regua) && r.setas);
  conferir(`${q}: automática, todas, fora da forma e origem`, r.auto && r.fixou && r.todas && r.voltou && r.all && r.ghost);
  conferir(`${q}: baixo na 3ª, outra nota e volta`, r.baixo && r.outra && r.tonica);
  conferir(`${q}: contraste, cortes e só nesta aba`, r.v.every((x) => x[1] && x[2] >= 4.5 && x[3] <= 0 && !x[4] && x[5]) && !r.fantasmas && !r.cartao && !r.fora, JSON.stringify(r.v));
}
await fecha();
