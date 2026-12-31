/* Montador, Capotraste e Afinador: funções, contraste e largura. */
import { abre, conferir, fecha } from './app-simulado.mjs';
for (const [nome, o] of [['computador', { viewport: { width: 1440, height: 900 } }], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) for (const escuro of [false, true]) {
  const p = await abre(o), q = `${nome} ${escuro ? 'escuro' : 'claro'}`;
  const r = await p.evaluate(async (escuro) => {
    const $ = (i) => document.getElementById(i), t = (s) => [...document.querySelectorAll(s)], ve = (e) => !!e && e.getClientRects().length > 0, r = { vaza: [], corte: [], baixo: [] }; if (escuro) $('btn-theme').click();
    const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), lum = (c, f) => { cv.fillStyle = escuro ? '#1b1d21' : '#f4f5f8'; cv.fillRect(0, 0, 1, 1); if (f) { cv.fillStyle = f; cv.fillRect(0, 0, 1, 1); } cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }).reduce((s, x, i) => s + x * [.2126, .7152, .0722][i], 0); };
    const cont = (e) => { const c = getComputedStyle(e); let f = e; while (f && /^rgba.*, 0\)|transparent/.test(getComputedStyle(f).backgroundColor)) f = f.parentElement; const b = f ? getComputedStyle(f).backgroundColor : null, x = lum(c.color, b), y = lum(b || '#0000'); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    const olha = (k, txt) => { const L = document.documentElement.clientWidth; t(`#panel-${k} *`).filter((e) => ve(e) && e.getBoundingClientRect().right > L + 1).forEach((e) => r.vaza.push(k + ':' + (e.id || e.className))); if (document.documentElement.scrollWidth > L) r.vaza.push(k); t(`#panel-${k} button, #panel-${k} .cp-tile`).filter((e) => ve(e) && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2)).forEach((e) => r.corte.push(k + ':' + e.textContent.slice(0, 16))); t(txt).filter((e) => ve(e) && cont(e) < 4.5).forEach((e) => r.baixo.push(k + ':' + e.textContent.slice(0, 16) + cont(e).toFixed(2))); };
    /* Montador */
    FrettaAPI.openTab({ tab: 'idf' }); await __espera(300); r.vazio = $('idf-play').disabled && t('#idf-alt button').length === 4; t('#idf-alt button')[2].click(); r.g7 = $('idf-name').textContent === 'G7' && t('#idf-nts span').map((s) => s.className + s.textContent).join() === 'dg-rRG,dg-33B,dg-55D,dg-7b7F'; await __espera(250); olha('idf', '#idf-nts span, #idf-sub, .idf-btns button');
    t('#idf-svg .hit')[6 + 5 * 5 + 0].dispatchEvent(new MouseEvent('click', { bubbles: true })); r.mudou = $('idf-name').textContent !== 'G7'; $('idf-p').click(); $('idf-p').click(); r.casa = $('idf-st').textContent === '3' && /fora/.test($('idf-hid').textContent); window.Idf.set([-1, 3, 2, 3, 3, 0]); r.c9 = $('idf-name').textContent === 'C9' && [...$('idf-nts').children].some((s) => s.className === 'dg-3' && /E$/.test(s.textContent)); $('idf-play').click(); $('idf-clr').click(); r.limpou = $('idf-play').disabled && $('idf-dic').hidden;
    window.Idf.set([-1, 2, 0, 0, 0, 3]); $('idf-dic').click(); r.dic = document.body.dataset.tab === 'dic';
    /* Capotraste */
    FrettaAPI.openTab({ tab: 'cap' }); await __espera(300); const cifra = (v) => { $('cp-limpa').click(); $('cp-in').value = v + ' '; $('cp-in').dispatchEvent(new Event('input')); }, casa = (k) => document.querySelector(`#g-cpf [data-id="${k}"]`); cifra('Bb Gm Eb F7 zz'); casa(3).click(); await __espera(250);
    r.conta = t('#g-cpf .cp-n').map((e) => e.textContent).join(''); r.formas = t('.cp-tile .n').map((e) => e.textContent).join() === 'G,Em,C,D7,zz' && /soa Bb/.test(t('.cp-tile')[0].textContent) && !!document.querySelector('.cp-best'); olha('cap', '#g-cpf .cp-n, .cp-tile .n, .cp-tile .soa, #cp-res b, .cp-best');
    r.braco = t('#g-cpf button').every((b) => Math.abs(parseFloat(getComputedStyle(b, '::before').width) - b.clientWidth) < 4 || b.dataset.id === '0'); casa(0).click(); const ir = document.querySelector('#cp-res button'); ir.click(); r.ir = casa(3).getAttribute('aria-pressed') === 'true';
    $('cp-p').click(); $('cp-p').click(); r.tom = $('cp-ts').textContent === '+2' && /soa C/.test(t('.cp-tile')[0].textContent); $('cp-m').click(); $('cp-m').click(); t('.cp-tile')[1].click(); r.lupa = !!document.querySelector('.cp-lb'); document.querySelector('.cp-lb-x').click(); cifra(''); r.semCifra = /Digite/.test($('cp-res').textContent) && !t('.cp-tile').length; cifra('G Em C D');
    /* Afinador */
    FrettaAPI.openTab({ tab: 'tun' }); await __espera(300); r.cordas = t('#g-tstr button').length === 6; document.querySelector('#g-tun [data-id="uke"], #g-tun button:last-child').click(); r.uke = t('#g-tstr button').length === 4; t('#g-tun button')[0].click(); t('#g-tmode button')[1].click(); r.modo = t('#g-tmode button')[1].getAttribute('aria-pressed') === 'true'; t('#g-tmode button')[0].click(); t('#g-tstr button')[1].click(); r.mic = /Ligar/.test($('tn-go').textContent) && !!$('tn-go').querySelector('svg'); $('tn-go').click(); await __espera(600); r.ligou = /microfone/.test($('tn-go').textContent) && !!$('tn-go').querySelector('svg'); olha('tun', '#g-tstr button, .tun-msg, .tun-fl, .tun-sh, .tun-hz');
    return r;
  }, escuro);
  console.log(q, JSON.stringify(r));
  conferir(`${q}: Montador`, r.vazio && r.g7 && r.mudou && r.casa && r.c9 && r.limpou && r.dic);
  conferir(`${q}: Capotraste`, r.formas && r.braco && r.ir && r.tom && r.lupa && r.semCifra);
  conferir(`${q}: Afinador`, r.cordas && r.uke && r.modo && r.mic && r.ligou);
  conferir(`${q}: largura, cortes e contraste`, !r.vaza.length && !r.corte.length && !r.baixo.length);
}
await fecha();
