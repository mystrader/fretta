/* Progressões: frase, trilha dos acordes, interruptores, formas, baixo, som e textos. */
import { abre, conferir, fecha } from './app-simulado.mjs';
for (const [nome, o] of [['computador', { viewport: { width: 1440, height: 900 } }], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) for (const escuro of [false, true]) {
  const p = await abre(o), q = `${nome} ${escuro ? 'escuro' : 'claro'}`;
  const r = await p.evaluate(async (escuro) => {
    const $ = (i) => document.getElementById(i), t = (s) => [...document.querySelectorAll(s)], ve = (e) => !!e && e.getClientRects().length > 0, r = {}; if (escuro) $('btn-theme').click();
    FrettaAPI.openTab({ tab: 'prog' }); await __espera(400);
    const passo = () => t('#p-cards button').findIndex((b) => b.getAttribute('aria-pressed') === 'true'), notas = () => t('#neck .pos.sel').map((g) => g.dataset.k || g.getAttribute('transform') || g.textContent).join(), muda = (i, v) => { $(i).value = v; $(i).dispatchEvent(new Event('change')); };
    r.n = t('#p-cards button').length; t('#p-cards button')[1].click(); r.passo = passo() === 1; document.querySelector('.nnav.prx').click(); r.seta = passo() === 2; document.querySelector('.nnav.ant').click(); r.volta = passo() === 1;
    r.anel = t('#neck .pos.anchor').length; $('p-guiasw').click(); r.semAnel = t('#neck .pos.anchor').length; $('p-guiasw').click(); r.de = t('#neck .pos.tone').length; $('p-lig').click(); r.semDe = t('#neck .pos.tone').length; $('p-lig').click();
    r.formas = $('p-vs').options.length; const vs = {}; for (const v of ['drop2', 'drop3']) { muda('p-vs', v); vs[v] = $('p-shape').innerHTML; } r.vs = vs.drop2 !== vs.drop3; muda('p-vs', 'auto');
    const bx = []; for (const v of ['6', '5', '0']) { muda('p-bass', v); bx.push($('p-shape').innerHTML); } r.baixo = bx[0] !== bx[1];
    muda('p-vel', '1100'); muda('p-pad', 'organ'); r.pad = localStorage.getItem('fretta_ppad') === 'organ'; muda('p-pad', '');
    r.ritmos = t('#g-prhythm button').map((b) => { b.click(); return b.getAttribute('aria-pressed'); }).join(); t('#g-prhythm button')[0].click();
    for (const i of ['p-sound', 'p-click']) { const a = $(i).getAttribute('aria-checked'); $(i).click(); r[i] = $(i).getAttribute('aria-checked') !== a; $(i).click(); }
    const p0 = passo(); $('p-play').click(); r.toca = $('p-play').classList.contains('on'); await __espera(1500); r.andou = passo() !== p0; $('p-play').click(); r.parou = !$('p-play').classList.contains('on');
    const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), lum = (c, f) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = f || (escuro ? '#1b1d21' : '#f4f5f8'); cv.fillRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }).reduce((s, x, i) => s + x * [.2126, .7152, .0722][i], 0); };
    const cont = (e) => { const c = getComputedStyle(e); let f = e; while (f && /^rgba.*, 0\)|transparent/.test(getComputedStyle(f).backgroundColor)) f = f.parentElement; const x = lum(c.color), y = lum(f ? getComputedStyle(f).backgroundColor : '#0000'); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    r.v = []; for (const id of t('#g-pid [data-id]').map((b) => b.dataset.id)) { $('p-tq').click(); r.abriu = !$('p-pq').hidden; const b = document.querySelector(`#g-pid [data-id="${id}"]`); b.click(); await __espera(260);
      r.v.push([id, $('p-tq').textContent === b.textContent && $('p-pq').hidden, +Math.min(...t('#p-cards .rn, #p-cards .cn, #p-guia .np').map(cont)).toFixed(2), t('#p-cards button, #p-tq, #panel-prog .gcard').filter((e) => e.scrollWidth > e.clientWidth + 1).length, document.documentElement.scrollWidth - innerWidth, /undefined|NaN/.test($('panel-prog').textContent), $('p-como').children.length > 1 && $('p-guia').textContent.length > 20 && $('p-songs').children.length > 0]); }
    await __espera(600); r.fantasmas = t('#neck .pos:not(.sel):not(.tone):not(.vazia) .dot').filter((e) => +getComputedStyle(e).opacity > .01).length; r.cartao = ve(document.querySelector('.stage .chord')) || ve($('pbar'));
    FrettaAPI.openTab({ tab: 'chords' }); r.fora = ve($('p-bar')) || ve($('p-trilha')) || ve($('p-under'));
    return r;
  }, escuro);
  console.log(q, JSON.stringify(r));
  conferir(`${q}: trilha e setas`, r.n === 3 && r.passo && r.seta && r.volta);
  conferir(`${q}: notas-guia, de onde veio, forma e baixo`, r.anel === 2 && !r.semAnel && r.de > 0 && !r.semDe && r.formas === 3 && r.vs && r.baixo);
  conferir(`${q}: ritmo, velocidade, fundo, som e metrônomo`, r.pad && r.ritmos === 'true,true,true,true' && r['p-sound'] && r['p-click'] && r.toca && r.andou && r.parou);
  conferir(`${q}: todas as progressões, contraste e cortes`, r.v.every((x) => x[1] && x[2] >= 4.5 && !x[3] && x[4] <= 0 && !x[5] && x[6]) && !r.fantasmas && !r.cartao && !r.fora, JSON.stringify(r.v.filter((x) => !(x[1] && x[2] >= 4.5 && !x[3] && x[4] <= 0 && !x[5] && x[6]))));
}
await fecha();
