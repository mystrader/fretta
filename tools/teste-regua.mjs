/* Régua de formas: em todo acorde e tônica, sem sobreposição, com o nome inteiro e perto da forma. */
import { abre, conferir, fecha } from './app-simulado.mjs';
for (const [nome, o] of [['computador', { viewport: { width: 1440, height: 900 } }], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) {
  const p = await abre(o);
  const r = await p.evaluate(async () => {
    const $ = (i) => document.getElementById(i), ruim = []; let vistos = 0, menor = 999;
    const ver = (h, q) => { const b = [...$(h).children].map((e) => ({ e, c: e.getBoundingClientRect() })), ca = $(h).getBoundingClientRect(); vistos++;
      b.forEach((x, i) => { menor = Math.min(menor, x.c.width); if (x.e.scrollWidth > x.e.clientWidth || x.c.right > ca.right + 1 || x.c.left < ca.left - 1 || (i && Math.abs(x.c.left - b[i - 1].c.right - 4) > 1.5)) ruim.push(q + ':' + x.e.textContent + ':' + Math.round(x.c.width)); }); };
    FrettaAPI.openTab({ tab: 'cs', chord: 'C7M' }); await __espera(300);
    const tipos = [...new Set([...$('g-kq').querySelectorAll('[data-id]')].map((b) => b.dataset.id))].filter((id) => $('g-kq').querySelector(`.qpanel [data-id="${id}"]`));
    for (const t of tipos) { $('g-kq').querySelector(`.qpanel [data-id="${t}"]`).click(); for (const k of [...$('g-kroot').children]) { k.click(); ver('cs-rule', 'cs ' + t + ' ' + k.textContent); } }
    FrettaAPI.openTab({ tab: 'arp', chord: 'C7M' }); await __espera(300);
    for (const m of ['caged', 'root']) for (const t of [...$('g-aq').children].map((b) => b.dataset.id)) { $('g-aq').querySelector(`[data-id="${t}"]`).click(); $('a-mod').value = m; $('a-mod').dispatchEvent(new Event('change')); for (const k of [...$('g-aroot').children]) { k.click(); ver('g-apos', m + ' ' + t + ' ' + k.textContent); } }
    FrettaAPI.openTab({ tab: 'inv', chord: 'C' }); await __espera(300);
    for (const t of ['maj', 'min', 'dim', 'aug', 'maj7', '7', 'm7', 'm7b5', 'dim7']) { $('g-iq').querySelector(`.qpanel [data-id="${t}"], [data-id="${t}"]`).click(); for (const k of [...$('g-iroot').children]) { k.click(); for (let s = 0; s < $('g-iset').children.length; s++) { $('g-iset').children[s].click(); ver('i-rule', 'inv ' + t + ' ' + k.textContent + ' ' + s); } } }
    FrettaAPI.openTab({ tab: 'chords', chord: 'C' }); await __espera(300);
    for (const t of [...new Set([...$('g-q').querySelectorAll('.qpanel [data-id]')].map((b) => b.dataset.id))]) { $('g-q').querySelector(`.qpanel [data-id="${t}"]`).click(); for (const k of [...$('g-root').children]) { k.click(); for (const b of ['r', '1', 'r']) { const e = $('g-cbass').querySelector(`[data-id="${b}"]`); if (!e.hidden) e.click(); ver('g-shape', 'ac ' + t + ' ' + k.textContent + ' ' + b); } } }
    return { vistos, menor: Math.round(menor), n: ruim.length, ruim: ruim.slice(0, 8) };
  });
  conferir(`${nome}: régua certa em ${r.vistos} combinações`, r.vistos > 400 && !r.n, JSON.stringify(r));
}
await fecha();
