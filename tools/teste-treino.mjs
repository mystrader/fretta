/* Treino: Metrônomo, Ritmos, Partitura, Intervalos e Harmonia. Nada some, nada vaza da tela, o play é verde. */
import { abre, conferir, fecha } from './app-simulado.mjs';
const G = { met: ['g-mmeter', 'g-msub', 'g-msnd', 'g-mopt', 'g-mevery', 'g-madd'], rit: ['g-rmeter', 'g-rcell', 'g-rsty', 'g-rsnd', 'g-rchord', 'g-rclk', 'g-ropt', 'g-rpool'], nt: ['g-nclef', 'g-nrange', 'g-nnames', 'g-nopt'], ear: ['g-elevel', 'g-edir', 'g-ebase'], fun: ['g-flevel', 'g-fkey', 'g-fref'] };
for (const [nome, o] of [['computador', { viewport: { width: 1440, height: 900 } }], ['notebook', { viewport: { width: 1100, height: 800 } }], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) for (const escuro of nome === 'notebook' ? [false] : [false, true]) {
  const p = await abre(o), q = `${nome} ${escuro ? 'escuro' : 'claro'}`;
  const r = await p.evaluate(async ([G, escuro]) => {
    const $ = (i) => document.getElementById(i), t = (s) => [...document.querySelectorAll(s)], ve = (e) => !!e && e.getClientRects().length > 0, r = {}; if (escuro) $('btn-theme').click();
    for (const k of Object.keys(G)) {
      FrettaAPI.openTab({ tab: k }); await __espera(300); const x = r[k] = { sem: [], vaza: [] };
      if (k === 'met') { document.querySelector('#g-mopt [data-id="train"]').click(); $('g-mopt').firstElementChild.click(); $('g-mopt').firstElementChild.click(); }
      if (k === 'rit') { document.querySelector('#g-ropt [data-id="mix"]').click(); document.querySelector('#g-rsnd [data-id="chord"]').click(); }
      for (const g of G[k]) if (!ve($(g))) x.sem.push(g);
      const L = document.documentElement.clientWidth; x.vaza = t(`#panel-${k} button, #panel-${k} .seg, #panel-${k} .cs-box, #panel-${k} svg`).filter((e) => ve(e) && !e.closest('.qtabs, .neck-scroll') && e.getBoundingClientRect().right > L + 1).map((e) => e.id || e.textContent.slice(0, 20)); x.larg = document.documentElement.scrollWidth <= L;
      x.corte = t(`#panel-${k} button.b`).filter((e) => ve(e) && e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent);
      const pl = document.querySelector(`#panel-${k} .playbtn`); x.verde = getComputedStyle(pl).backgroundColor === 'rgb(31, 122, 69)';
      pl.click(); await __espera(350);
      if (k === 'met' || k === 'rit') { x.toca = pl.classList.contains('on'); pl.click(); x.parou = !pl.classList.contains('on'); if (k === 'rit') document.querySelector('#g-ropt [data-id="mix"]').click(); }
      else { const a = t(`#panel-${k} .eans button`).filter((b) => !b.disabled); x.toca = a.length > 1; a[0].click(); await __espera(250); x.parou = t(`#panel-${k} .eans .ok`).length === 1 && ve(document.querySelector(`#panel-${k} .efb`)); x.caixa = t(`#panel-${k} .side`).every((s) => !ve(s) || !!s.querySelector('svg')); if (x.caixa === false) x.vaza.push('caixa vazia'); }
      /* cada ajuste continua marcando o que foi escolhido */
      for (const g of G[k]) { if (/opt$/.test(g) || /rcell|rsty/.test(g)) continue; const bs = [...$(g).querySelectorAll('button.b')].filter((b) => !b.disabled && b.dataset.id !== undefined), u = bs[bs.length - 1], a = bs[0]; if (!ve($(g))) continue; u.click(); await __espera(40); if ($(g).querySelector(`[data-id="${u.dataset.id}"]`).getAttribute('aria-pressed') !== 'true') x.sem.push('não marca ' + g); a.click(); await __espera(40); }
    }
    return r;
  }, [G, escuro]);
  for (const k of Object.keys(G)) { const x = r[k]; conferir(`${q}: ${k}`, !x.sem.length && !x.vaza.length && !x.corte.length && x.larg && x.verde && x.toca && x.parou, JSON.stringify(x)); }
}
await fecha();
