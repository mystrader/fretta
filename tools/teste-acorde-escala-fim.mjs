/* Acorde × escala: cor do modo (barra, braço, legenda, texto) e blocos do fim abertos. */
import { abre, conferir, fecha } from './app-simulado.mjs';
for (const [nome, o] of [['computador', { viewport: { width: 1440, height: 900 } }], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) for (const escuro of [false, true]) {
  const p = await abre(o), q = `${nome} ${escuro ? 'escuro' : 'claro'}`;
  const r = await p.evaluate(async (escuro) => {
    const $ = (i) => document.getElementById(i), t = (s) => [...document.querySelectorAll(s)], r = {}; if (escuro) $('btn-theme').click();
    const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), lum = (c) => { cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0); };
    const cont = (x, y) => { x = lum(x); y = lum(y); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    r.v = [];
    for (const [c, s] of [['C7(#9)', 'alt'], ['Dm7', 'dor'], ['C7M', 'maj'], ['Bm7(b5)', 'loc']]) {
      const x = FrettaAPI.openTab({ tab: 'cs', chord: c, scale: s }); t('.cs-mais').forEach((d) => { d.open = true; }); await __espera(300);
      const cor = t('.cs-regua .cor'), nomes = cor.map((b) => b.querySelector('b').textContent);
      r.v.push({ c, ok: x.ok, n: cor.length, estrela: cor.every((b) => b.querySelector('svg').getBoundingClientRect().width >= 24), texto: cor.length ? !$('cs-cor').hidden && nomes.every((n) => $('cs-cor').textContent.includes(n)) : $('cs-cor').hidden,
        braco: t('#neck .pos.tone.cor').length > 0 === cor.length > 0, leg: !!document.querySelector('#cs-leg .cor') === cor.length > 0,
        cont: Math.min(99, ...cor.map((b) => cont(getComputedStyle(b).color, getComputedStyle(b).backgroundColor)), ...t('#neck .pos.tone.cor').map((g) => cont(getComputedStyle(g.querySelector('.t')).fill, getComputedStyle(g.querySelector('.dot')).fill))),
        sobra: document.documentElement.scrollWidth - innerWidth, corta: t('.cs-mais h4, .cs-mais p, .cs-mais dd, .cs-mais small, .cs-mais button').filter((e) => e.scrollWidth > e.clientWidth + 1).length, ideias: t('#k-tips li').length, dicas: t('#k-gen li').length });
    }
    return r;
  }, escuro);
  conferir(`${q}: cor do modo igual na barra, no braço, na legenda e no texto`, r.v.every((x) => x.ok && x.estrela && x.texto && x.braco && x.leg && x.cont >= 4.5) && r.v[0].n === 3 && r.v[1].n === 1 && r.v[2].n === 0, JSON.stringify(r.v));
  conferir(`${q}: blocos abertos sem corte nem rolagem lateral`, r.v.every((x) => x.sobra <= 0 && !x.corta && x.ideias > 0 && x.dicas === 8));
}
await fecha();
