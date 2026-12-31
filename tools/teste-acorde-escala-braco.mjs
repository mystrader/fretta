/* Acorde × escala: régua de formas e linha sob o braço. */
import { abre, conferir, fecha } from './app-simulado.mjs';
for (const [nome, o] of [['computador', { viewport: { width: 1440, height: 900 } }], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) {
  const p = await abre(o);
  const r = await p.evaluate(async () => {
    const $ = (id) => document.getElementById(id), ve = (e) => !!e && e.getClientRects().length > 0;
    FrettaAPI.openTab({ tab: 'cs', chord: 'C7M' }); await __espera(400);
    const formas = () => [...$('cs-rule').children], marcada = () => formas().filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.i).join();
    const notas = () => document.querySelectorAll('#neck .pos.sel, #neck .pos.tone').length, r = {};
    r.formas = formas().length; r.antes = marcada();
    formas().find((b) => b.getAttribute('aria-pressed') !== 'true').click(); await __espera(200); r.depois = marcada();
    const bloco = notas(); $('cs-todo').click(); await __espera(200);
    r.todo = [notas() > bloco, marcada(), ve($('row-kfing')), $('cs-todo').getAttribute('aria-checked')].join();
    $('cs-todo').click(); await __espera(200);
    $('cs-fing').value = 'box'; $('cs-fing').dispatchEvent(new Event('change')); await __espera(200); r.fing = $('cs-fing').value;
    const t = $('k-shape').querySelector('.kshape-t'); r.fechado = !ve($('k-shape').querySelector('.dcard')); t.click(); r.aberto = ve($('k-shape').querySelector('.dcard'));
    r.setas = [...document.querySelectorAll('.nnav')].filter(ve).length;
    r.sobra = document.documentElement.scrollWidth - innerWidth;
    r.larg = [Math.round($('cs-rule').getBoundingClientRect().width), Math.round($('neck').getBoundingClientRect().width)];
    FrettaAPI.openTab({ tab: 'chords' }); r.fora = ve($('cs-under')) || ve($('cs-rule'));
    return r;
  });
  console.log(nome, JSON.stringify(r));
  conferir(`${nome}: a régua escolhe a forma`, r.formas >= 4 && r.antes !== r.depois && r.depois !== '');
  conferir(`${nome}: braço todo e digitação`, r.todo === 'true,,false,true' && r.fing === 'box');
  conferir(`${nome}: diagrama abre, setas seguem`, r.fechado === (nome === 'celular') && r.aberto && r.setas === 2);
  conferir(`${nome}: régua alinhada ao braço, sem rolagem na página, só nesta aba`, Math.abs(r.larg[0] - r.larg[1]) <= 1 && r.sobra <= 0 && !r.fora, JSON.stringify(r.larg));
}
await fecha();
