/* Acorde × escala: posição sem nota fica invisível e o desenho do acorde fica acima do braço. */
import { abre, conferir, fecha } from './app-simulado.mjs';
for (const [nome, o] of [['1440', { viewport: { width: 1440, height: 900 } }], ['1024', { viewport: { width: 1024, height: 800 } }], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) {
  const p = await abre(o);
  const r = await p.evaluate(async () => {
    const $ = (id) => document.getElementById(id), r = {};
    FrettaAPI.openTab({ tab: 'cs', chord: 'C7M' }); await __espera(900);
    const vis = (e) => +getComputedStyle(e).opacity > 0.01;
    r.fantasmas = [...document.querySelectorAll('#neck .pos:not(.sel):not(.tone) .dot')].filter(vis).length;
    r.notas = [...document.querySelectorAll('#neck .pos:is(.sel,.tone) .dot')].filter(vis).length;
    const cai = () => { const d = $('k-shape').getBoundingClientRect(), n = $('neck').getBoundingClientRect(); return d.height > 0 && d.bottom <= n.top + 1; };
    r.acima = cai(); r.botao = document.querySelector('.kshape-t').offsetParent !== null; r.cartao = document.querySelector('.kshape.dcard').offsetParent !== null;
    if (r.botao) { document.querySelector('.kshape-t').click(); await __espera(200); r.abre = document.querySelector('.kshape.dcard').offsetParent !== null && cai(); }
    r.alt = Math.round($('cs-bar').getBoundingClientRect().height);
    $('cs-tk').click(); await __espera(200); r.painel = Math.round($('cs-pk').getBoundingClientRect().width / $('cs-bar').getBoundingClientRect().width * 100);
    r.sobra = document.documentElement.scrollWidth - innerWidth;
    return r;
  });
  console.log(nome, JSON.stringify(r));
  conferir(`${nome}: só as notas da escala aparecem no braço`, r.fantasmas === 0 && r.notas > 10, `${r.fantasmas}/${r.notas}`);
  conferir(`${nome}: desenho do acorde acima do braço, sem rolagem lateral`, r.acima && r.sobra <= 0 && r.painel > 90 && (nome === 'celular' ? r.botao && !r.cartao && r.abre : !r.botao && r.cartao));
}
await fecha();
