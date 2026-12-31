/* Progressões: play ao lado dos acordes, player flutuante só depois de rolar, e o que o círculo diz no blues. */
import { abre, fecha } from './app-simulado.mjs';
let falhas = 0; const ok = (n, v) => { console.log((v ? 'ok       ' : 'FALHOU   ') + n); if (!v) falhas++; };
const p = await abre({ viewport: { width: 1512, height: 860 } });
const r = await p.evaluate(async () => {
  const $ = (i) => document.getElementById(i), vis = () => { const e = document.querySelector('.fdk.on'); return !!e && getComputedStyle(e).visibility === 'visible'; }, r = {};
  FrettaAPI.openTab({ tab: 'prog', root: 'C' }); document.querySelector('#g-pid [data-id="jblues"]').click(); await __espera(400);
  $('p-toca').click(); await __espera(400); r.toca = $('p-play').classList.contains('on') && /Pausar/.test($('p-toca').getAttribute('aria-label')); r.some = !vis();
  scrollTo(0, 900); await __espera(600); r.volta = vis(); scrollTo(0, 0); await __espera(400); $('p-toca').click(); await __espera(200); r.para = !$('p-play').classList.contains('on');
  $('cq-bt').click(); await __espera(100); r.f = {};
  for (const k of [...document.querySelectorAll('.cq-s path.on')].map((e) => e.dataset.f)) { document.querySelector('.cq-s [data-f="' + k + '"]').dispatchEvent(new MouseEvent('click', { bubbles: true })); const e = [...document.querySelector('.cq-exp').children].map((x) => x.textContent); r.f[e[0]] = e.slice(1).join(' '); }
  return r;
});
ok('o play do topo toca a progressão', r.toca); ok('player flutuante não cobre o braço', r.some); ok('player volta ao rolar', r.volta); ok('o play do topo pausa', r.para);
ok('C7 no blues é casa', /casa do blues/.test(r.f.C7) && !/Surpresa/.test(r.f.C7)); ok('F7 é o IV7', /IV7/.test(r.f.F7)); ok('Gm7 faz ii–V com C7', /ii–V com C7.*F7/.test(r.f.Gm7) && !/Resolveu/.test(r.f.Gm7)); ok('Eø faz ii–V com A7', /ii–V com A7.*Dm7/.test(r.f['Eø']));
if (falhas) process.exitCode = 1; await fecha();
