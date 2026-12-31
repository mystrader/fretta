/* Inversões: frase, régua na ordem do braço, lista, cordas, interruptores, desenho e ouvir. */
import { abre, conferir, fecha } from './app-simulado.mjs';
for (const [nome, o] of [['computador', { viewport: { width: 1440, height: 900 } }], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) for (const escuro of [false, true]) {
  const p = await abre(o), q = `${nome} ${escuro ? 'escuro' : 'claro'}`;
  const r = await p.evaluate(async (escuro) => {
    const $ = (i) => document.getElementById(i), t = (s) => [...document.querySelectorAll(s)], ve = (e) => !!e && e.getClientRects().length > 0, r = {}; if (escuro) $('btn-theme').click();
    FrettaAPI.openTab({ tab: 'inv', chord: 'C' }); await __espera(500);
    r.frase = $('i-tq').textContent + '/' + $('i-tk').textContent; r.regua = [...$('i-rule').children].map((b) => b.textContent).join();
    r.negrito = [...$('i-rule').querySelectorAll('b')].map((x) => x.parentNode).every((b) => +getComputedStyle(b.querySelector('b')).fontWeight >= 600 && +getComputedStyle(b).fontWeight <= 400);
    const inv = () => $('g-iinv').querySelector('[aria-pressed="true"]').dataset.id, sel = () => [...$('i-rule').children].findIndex((b) => b.getAttribute('aria-pressed') === 'true');
    const e = document.querySelector('.nnav.ant'), d = document.querySelector('.nnav.prx'); let g = 0; while (!e.disabled && g++ < 20) e.click(); const v = [sel()]; while (!d.disabled && g++ < 40) { d.click(); v.push(sel()); } r.setas = v.every((x, i) => x === i) && v.length === $('i-rule').children.length;
    $('g-iinv').children[1].click(); r.lista = inv() === '1' && /1ª inversão, baixo em Mi/i.test($('c-pt').textContent) && $('i-shape').textContent.includes('C/E');
    r.todasDaInv = t('#i-rule [aria-pressed="true"]').length; $('i-rule').querySelector('[aria-pressed="true"]').click(); r.uma = t('#i-rule [aria-pressed="true"]').length; 
    const n0 = t('#neck .pos.tone').length, a0 = $('i-all').getAttribute('aria-checked'); $('i-all').click(); r.all = t('#neck .pos.tone').length !== n0 && $('i-all').getAttribute('aria-checked') !== a0; $('i-all').click();
    const x0 = t('#neck .pos.sel .t').map((x) => x.textContent).join(); $('i-dedos').click(); r.dedos = t('#neck .pos.sel .t').map((x) => x.textContent).join() !== x0; $('i-dedos').click();
    $('i-tk').click(); r.cordas = $('g-iset').children.length; r.corta = t('#g-iset button').some((b) => b.scrollWidth > b.clientWidth + 1); $('g-iset').children[2].click(); r.cordaOk = $('i-tk').textContent === '4, 3 e 2' && !ve($('i-pk'));
    $('i-tq').click(); r.tipos = ve($('g-iq')); $('i-tq').click();
    r.toca = []; for (const m of ['inv', 'chord']) { $('i-modos').querySelector(`[data-m="${m}"]`).click(); $('i-play').click(); await __espera(900); const on = $('i-play').classList.contains('on'); $('i-play').click(); await __espera(250); r.toca.push(on && !$('i-play').classList.contains('on')); }
    const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), lum = (c) => { cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0); };
    const cont = (x, y) => { x = lum(x); y = lum(y); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    r.v = []; for (const c of ['C', 'Am', 'G7', 'F#m7(b5)', 'EbM7']) { const x = FrettaAPI.openTab({ tab: 'inv', chord: c }); t('.cs-mais').forEach((d) => { d.open = true; }); await __espera(400); r.v.push([c, x.ok, +Math.min(...t('#neck .pos.sel').map((g) => cont(getComputedStyle(g.querySelector('.t')).fill, getComputedStyle(g.querySelector('.dot')).fill)), ...t('#g-iinv b').map((b) => cont(getComputedStyle(b).color, getComputedStyle(b).backgroundColor))).toFixed(2), document.documentElement.scrollWidth - innerWidth, t('#panel-inv button, #panel-inv p, #panel-inv h3, #i-bar button').filter((e) => ve(e) && e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.slice(0, 20)).join('|')]); }
    r.fantasmas = t('#neck .pos:not(.sel):not(.tone) .dot').filter((e) => +getComputedStyle(e).opacity > .01).length; r.desenho = ve(document.querySelector('#i-shape .dcard')); r.cartao = ve(document.querySelector('.stage .chord'));
    const c = t('#panel-inv .cs-box').map((x) => Math.round(x.getBoundingClientRect().height)); r.iguais = innerWidth < 900 || c[0] === c[1];
    FrettaAPI.openTab({ tab: 'chords' }); r.fora = ve($('i-bar')) || ve($('i-under')) || ve($('i-rule'));
    return r;
  }, escuro);
  console.log(q, JSON.stringify(r));
  conferir(`${q}: frase, régua com peso e setas`, r.frase === 'C/6, 5 e 4' && r.negrito && r.setas);
  conferir(`${q}: lista, foco, outras, dedos e cordas`, r.lista && r.uma === 1 && r.all && r.dedos && r.cordas === 4 && !r.corta && r.cordaOk && r.tipos);
  conferir(`${q}: os dois modos tocam e param`, r.toca.every(Boolean));
  conferir(`${q}: contraste, cortes, blocos iguais, só nesta aba`, r.v.every((x) => x[1] && x[2] >= 4.5 && x[3] <= 0 && !x[4]) && !r.fantasmas && r.desenho && !r.cartao && r.iguais && !r.fora, JSON.stringify(r.v));
}
await fecha();
