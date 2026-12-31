/* Acorde × escala: barras "Onde pousar" e cores por papel, nos dois temas. */
import { abre, conferir, fecha } from './app-simulado.mjs';
for (const [nome, o] of [['computador', { viewport: { width: 1440, height: 900 } }], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) {
  for (const escuro of [false, true]) {
    const p = await abre(o), q = `${nome} ${escuro ? 'escuro' : 'claro'}`;
    const r = await p.evaluate(async (escuro) => {
      const $ = (id) => document.getElementById(id);
      if (escuro) $('btn-theme').click();
      FrettaAPI.openTab({ tab: 'cs', chord: 'C7M' }); await __espera(500);
      const barras = () => [...$('cs-regua').children], r = {};
      r.barras = barras().map((b) => b.querySelector('b').textContent + ':' + b.className + ':' + Math.round(b.getBoundingClientRect().height));
      r.exp = $('cs-exp').textContent;
      barras()[3].click(); await __espera(400);
      r.sel = $('cs-exp').textContent; r.acesas = [...new Set([...document.querySelectorAll('#neck .pos.sel:not(.apaga), #neck .pos.tone:not(.apaga)')].map((g) => g.getAttribute('data-k')))].length;
      r.apagadas = document.querySelectorAll('#neck .pos.apaga').length;
      barras()[3].click(); await __espera(200); r.volta = document.querySelectorAll('#neck .pos.apaga').length;
      /* contraste do texto das barras e das notas do braço */
      const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const rgb = (c) => { cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const lum = (c) => rgb(c).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
      const cont = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
      r.cont = Math.min(...barras().map((b) => { const s = getComputedStyle(b); return cont(s.color, s.backgroundColor); }),
        ...[...document.querySelectorAll('#neck .pos.sel, #neck .pos.tone')].map((g) => cont(getComputedStyle(g.querySelector('.t')).fill, getComputedStyle(g.querySelector('.dot')).fill))).toFixed(2);
      r.contorno = document.querySelectorAll('#neck .pos.vc').length;
      r.sobra = document.documentElement.scrollWidth - innerWidth;
      return r;
    }, escuro);
    console.log(q, JSON.stringify(r));
    conferir(`${q}: sete barras com três alturas`, r.barras.length === 7 && r.barras[0].endsWith(':r:126') && r.barras[1].endsWith(':t:96') && r.barras[3].endsWith(':a:66'));
    conferir(`${q}: tocar na barra destaca no braço e explica`, /meio tom acima/.test(r.sel) && r.apagadas > 0 && r.acesas > 0 && r.volta === 0 && r.exp.startsWith('Pouse em'));
    conferir(`${q}: contraste mínimo 4,5, contorno e sem rolagem lateral`, +r.cont >= 4.5 && r.contorno > 0 && r.sobra <= 0, r.cont);
  }
}
await fecha();
