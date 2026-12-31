/* Bateria (estilos prontos) e Cadências (tom, compasso, tônica, tipo, som), nos dois temas. */
import { abre, conferir, fecha } from './app-simulado.mjs';
for (const [nome, o] of [['computador', { viewport: { width: 1440, height: 900 } }], ['notebook', { viewport: { width: 1000, height: 800 } }], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) for (const escuro of [false, true]) {
  const p = await abre(o), q = `${nome} ${escuro ? 'escuro' : 'claro'}`;
  const r = await p.evaluate(async (escuro) => {
    const $ = (i) => document.getElementById(i), t = (s) => [...document.querySelectorAll(s)], ve = (e) => !!e && e.getClientRects().length > 0, L = document.documentElement.clientWidth, r = {}; if (escuro) $('btn-theme').click();
    FrettaAPI.openTab({ tab: 'dru' }); await __espera(350); const e = t('#g-dsty .qpanel button'); r.n = e.length; r.sem = e.filter((b) => !b.querySelector('svg path:not(.dm-0)') || !/BPM/.test(b.textContent)).map((b) => b.textContent); r.cel = ve($('g-dsty')) === (innerWidth > 720);
    const b = document.querySelector('#g-dsty [data-id="half"]'); b.click(); await __espera(120); r.pegou = document.querySelector('#g-dsty [data-id="half"]').getAttribute('aria-pressed') === 'true' && /Meio-tempo/.test($('d-name').textContent); r.largD = document.documentElement.scrollWidth <= L; r.cortD = t('#g-dsty button.d-mini').filter((x) => ve(x) && x.scrollWidth > x.clientWidth + 1).length;
    FrettaAPI.openTab({ tab: 'cad' }); await __espera(400); if (innerWidth <= 720) document.querySelector('.cad-grip').click(); await __espera(300);
    const cor = (s) => getComputedStyle(document.querySelector(s)).backgroundColor, clica = (s) => document.querySelector(s).click();
    clica('#g-cadkey [data-id="7"]'); clica('#g-cadmeter button:nth-child(2)'); clica('#g-cadr [data-id="9"]'); clica('#g-cadq [data-id="7"]'); let m; for (let k = 0; k < 12; k++) { await __espera(250); m = ['#g-cadkey', '#g-cadmeter', '#g-cadr', '#g-cadq'].map((s) => cor(s + ' .b[aria-pressed="true"]')); if (new Set(m).size === 1 && !/, 0\)$|\/ 0\)/.test(m[0])) break; } r.m = new Set(m).size === 1; r.cores = m; r.nome = $('cad-selname').textContent; r.tom = document.querySelector('#g-cadkey [aria-pressed="true"]').textContent;
    r.play = cor('#cad-play') === 'rgb(31, 122, 69)'; $('cad-play').click(); await __espera(300); r.toca = $('cad-play').classList.contains('on'); $('cad-play').click(); r.largC = document.documentElement.scrollWidth <= L; r.cortC = t('#g-cadkey button, #g-cadr button, #g-cadmeter button, .ctp button').filter((x) => ve(x) && (x.scrollWidth > x.clientWidth + 1 || x.getBoundingClientRect().right > L)).map((x) => x.textContent);
    return r;
  }, escuro);
  conferir(`${q}: estilos da Bateria`, r.n > 60 && !r.sem.length && r.cel && r.pegou && r.largD && !r.cortD, JSON.stringify(r));
  await p.close();
  conferir(`${q}: Cadências`, r.m && r.nome === 'A7' && r.tom === 'G' && r.play && r.toca && r.largC && !r.cortC.length, JSON.stringify(r));
}
await fecha();
