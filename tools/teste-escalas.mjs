/* Escalas: frase, régua de posições, vista do braço, fórmula, som, acordes da escala, dissonâncias e modos. */
import { abre, conferir, fecha } from './app-simulado.mjs';
for (const [nome, o] of [['computador', { viewport: { width: 1440, height: 900 } }], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) for (const escuro of [false, true]) {
  const p = await abre(o), q = `${nome} ${escuro ? 'escuro' : 'claro'}`;
  const r = await p.evaluate(async (escuro) => {
    const $ = (i) => document.getElementById(i), t = (s) => [...document.querySelectorAll(s)], ve = (e) => !!e && e.getClientRects().length > 0, r = {}; if (escuro) $('btn-theme').click();
    const muda = (i, v) => { $(i).value = v; $(i).dispatchEvent(new Event('change')); }, on = (i) => $(i).getAttribute('aria-checked') === 'true', n = (s) => t('#neck ' + s).length, sel = () => t('#s-regua button').findIndex((b) => b.getAttribute('aria-pressed') === 'true');
    FrettaAPI.openTab({ tab: 'scales', scale: 'dorb2', root: 'C' }); await __espera(500);
    r.frase = $('s-tq').textContent; r.pos = t('#s-regua button').length; const e = document.querySelector('.nnav.ant'), d = document.querySelector('.nnav.prx'); let g = 0; while (!e.disabled && g++ < 20) e.click(); const v = [sel()]; while (!d.disabled && g++ < 40) { d.click(); v.push(sel()); } r.setas = v.join() === '0,1,2,3,4,5,6';
    r.sw = {}; for (const [i, s] of [['s-overlay', '.pos.sel'], ['s-bghost', '.pos.bg'], ['s-others', '.pos.faint'], ['s-avoid', '.pos.avoid']]) { if (i === 's-avoid') { t('#f-cards button')[0].click(); } const a = n(s), x = on(i); $(i).click(); r.sw[i] = n(s) !== a && on(i) !== x; $(i).click(); }
    muda('s-ver', '0'); r.todo = $('s-regua').hidden && $('s-fw').hidden && n('.pos.tone') + n('.pos.sel') > 40; muda('s-ver', '2'); r.reg = n('.pos.tone') + n('.pos.sel') < 30; muda('s-ver', 'pos'); r.volta = sel() >= 0;
    muda('s-fing', 'box'); r.box = /Forma/.test($('s-regua').textContent); muda('s-fing', '3nps');
    t('#f-cards button')[3].click(); r.grau = /F7/.test($('s-shape').textContent) && /F7/.test($('s-nts').textContent); const s0 = $('s-shape').innerHTML; const nx = t('#s-shape .kshape-b')[1]; if (nx) { nx.click(); r.opcao = $('s-shape').innerHTML !== s0; } else r.opcao = true;
    $('g-stack').children[0].click(); r.tri = t('#s-nts span').length === 3; $('g-stack').children[1].click();
    const tn = document.querySelector('#neck .pos.sel.dg-r'); tn.dispatchEvent(new MouseEvent('click', { bubbles: true })); r.diss = ve($('tpanel')) && $('tp-diss').children.length > 5; $('tp-diss').children[3].click(); r.troca = /F/.test($('s-nts').textContent); $('tpx').click(); r.fechou = $('tpanel').hidden;
    r.som = $('c-ipick').parentNode.id === 's-tocar' && !$('c-ipick').hidden;
    r.modos = t('#s-modos button').map((b) => { b.click(); return b.getAttribute('aria-pressed') + ($('s-dica').textContent ? '' : '!'); }).join(); r.rep = ve($('s-loop')); $('s-loop').click(); r.loop = on('s-loop'); $('s-loop').click();
    for (const m of ['chord', 'scale', 'both', 'base']) { document.querySelector(`#s-modos [data-m="${m}"]`).click(); $('s-play').click(); const na = $('s-play').classList.contains('on'), t0 = Date.now(); while ($('s-play').classList.contains('ld') && Date.now() - t0 < 6000) await __espera(20); await __espera(120); const a = $('s-play').classList.contains('on') && !$('s-play').classList.contains('ld'); $('s-play').click(); await __espera(120); r['toca_' + m] = na && a && !$('s-play').classList.contains('on'); }
    const base = $('f-base').textContent; $('f-base').click(); const l1 = $('s-tq').textContent; $('f-base').click(); r.base = /menor natural/.test(base) && l1 !== 'Dórico b2' && $('s-tq').textContent === 'Dórico b2';
    r.mlist = t('#m-list .mrow').length; t('#m-list .mrow')[2].click(); r.modo = $('s-tq').textContent === 'Lídio aumentado';
    const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), px = (c, f) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = escuro ? '#1b1d21' : '#f4f5f8'; cv.fillRect(0, 0, 1, 1); if (f) { cv.fillStyle = f; cv.fillRect(0, 0, 1, 1); } cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }).reduce((s, x, i) => s + x * [.2126, .7152, .0722][i], 0); };
    const cont = (c, f) => { const x = px(c, f), y = px(f); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    r.ruim = []; r.min = 99; const ids = t('#g-scale [data-id]').map((b) => b.dataset.id); r.n = ids.length;
    for (const id of ids) { document.querySelector(`#g-scale [data-id="${id}"]`).click(); await __espera(420);
      const c = Math.min(...t('#neck .pos:is(.sel,.tone,.blue)').map((x) => cont(getComputedStyle(x.querySelector('.t')).fill, getComputedStyle(x.querySelector('.dot')).fill)), ...t('.s-form .ivc:not(.oct) .nt, #s-nts span').map((x) => { const b = x.closest('.ivc') || x; return cont(getComputedStyle(x).color, getComputedStyle(b).backgroundColor); })); r.min = Math.min(r.min, +c.toFixed(2));
      const corte = t('#s-tq, #f-cards button, #s-regua button, .s-form .ivbar, .cs-modos button').filter((x) => ve(x) && x.scrollWidth > x.clientWidth + 1).map((x) => (x.id || x.textContent)), ac = ve($('s-shape')) && ve($('s-ac'));
      if (c < 4.5 || corte.length || document.documentElement.scrollWidth > innerWidth || /undefined|NaN/.test($('panel-scales').textContent + $('s-bar').textContent)) r.ruim.push([id, +c.toFixed(2), corte]); if (!ac) (r.semAc ||= []).push(id); }
    await __espera(300); r.fantasmas = t('#neck .pos').filter((x) => x.getAttribute('class') === 'pos' && +getComputedStyle(x.querySelector('.dot')).opacity > .01).length;
    FrettaAPI.openTab({ tab: 'chords' }); r.fora = ve($('s-bar')) || ve($('s-under')) || ve($('s-regua')) || $('c-ipick').parentNode.id !== 'c-tocar';
    return r;
  }, escuro);
  console.log(q, JSON.stringify(r));
  conferir(`${q}: frase, régua e setas`, r.frase === 'Dórico b2' && r.pos === 7 && r.setas);
  conferir(`${q}: vista do braço`, Object.values(r.sw).every(Boolean) && r.todo && r.reg && r.volta && r.box, JSON.stringify(r.sw));
  conferir(`${q}: acordes da escala, forma e dissonâncias`, r.grau && r.opcao && r.tri && r.diss && r.troca && r.fechou && r.som);
  conferir(`${q}: quatro jeitos de ouvir`, r.modos === 'true,true,true,true' && r.rep && r.loop && r.toca_chord && r.toca_scale && r.toca_both && r.toca_base);
  conferir(`${q}: escala de base e modos`, r.base && r.mlist === 7 && r.modo);
  conferir(`${q}: todas as escalas, contraste e cortes`, r.n > 35 && !r.ruim.length && !r.fantasmas && !r.fora, JSON.stringify([r.min, r.ruim]));
}
/* internet lenta: o play avisa que está carregando, o segundo toque cancela e sair da aba também */
for (const caso of ['cancela', 'troca de aba', 'espera']) {
  const p = await abre({ viewport: { width: 1280, height: 860 } });
  await p.route('**/sounds/**', async (x) => { await new Promise((k) => setTimeout(k, 1200)); x.continue().catch(() => {}); });
  const r = await p.evaluate(async (caso) => {
    const b = document.getElementById('s-play'); FrettaAPI.openTab({ tab: 'scales', scale: 'dorb2', root: 'C' }); await __espera(300); document.querySelector('#s-modos [data-m="scale"]').click();
    const n = __sons.length; b.click(); await __espera(200); const r = { avisa: b.classList.contains('ld') && b.getAttribute('aria-busy') === 'true' && /Carregando/.test(b.getAttribute('aria-label')) && __sons.length === n };
    if (caso === 'cancela') b.click(); if (caso === 'troca de aba') FrettaAPI.openTab({ tab: 'chords' });
    if (caso !== 'espera') r.solta = !b.classList.contains('on') && !b.classList.contains('ld');
    await __espera(3500); r.certo = caso === 'espera' ? __sons.length > n && b.classList.contains('on') && !b.classList.contains('ld') : __sons.length === n && !b.classList.contains('on'); return r;
  }, caso);
  conferir(`internet lenta: ${caso}`, Object.values(r).every(Boolean), JSON.stringify(r)); await p.close();
}
/* régua: nenhum nome cortado, em qualquer escala, e o nome inteiro continua na dica */
{
  const p = await abre({ viewport: { width: 1280, height: 860 } });
  const mede = () => p.evaluate(async () => {
    const ruim = [], ids = [...document.querySelectorAll('#g-scale [data-id]')].map((b) => b.dataset.id);
    for (const root of ['C', 'E', 'F', 'A']) for (const id of ids) { FrettaAPI.openTab({ tab: 'scales', scale: id, root }); for (const b of document.querySelectorAll('#s-regua button')) if (b.scrollWidth > b.clientWidth + 1) ruim.push(root + ' ' + id + ': ' + b.textContent); }
    FrettaAPI.openTab({ tab: 'scales', scale: 'loc', root: 'C' }); const q = [...document.querySelectorAll('#s-regua button')][3]; return { ruim, curto: q.textContent, cheio: /Menor natural \(Eólio\)/.test(q.title + q.getAttribute('aria-label')) };
  });
  const r = await mede(); conferir('régua em 1280: nomes inteiros', !r.ruim.length && r.cheio, JSON.stringify(r).slice(0, 900));
  await p.setViewportSize({ width: 1100, height: 860 }); await p.waitForTimeout(300);
  conferir('régua ao estreitar a janela', await p.evaluate(() => [...document.querySelectorAll('#s-regua button')].every((b) => b.scrollWidth <= b.clientWidth + 1)));
  await p.close();
}
await fecha();
