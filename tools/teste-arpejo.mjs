/* Arpejos: frase, régua, setas, dedos, sobreposição, papéis e ouvir; setas de Acorde × escala na ordem da régua. */
import { abre, conferir, fecha } from './app-simulado.mjs';
for (const [nome, o] of [['computador', { viewport: { width: 1440, height: 900 } }], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) {
  for (const escuro of [false, true]) {
    const p = await abre(o), q = `${nome} ${escuro ? 'escuro' : 'claro'}`;
    const r = await p.evaluate(async (escuro) => {
      const $ = (i) => document.getElementById(i), r = {}, ve = (e) => !!e && e.getClientRects().length > 0, todos = (s) => [...document.querySelectorAll(s)];
      if (escuro) $('btn-theme').click();
      FrettaAPI.openTab({ tab: 'arp', chord: 'C7M' }); await __espera(600);
      const sel = (h) => [...$(h).children].findIndex((b) => b.getAttribute('aria-pressed') === 'true'), vis = () => todos('#neck .pos:is(.sel,.ext)').length;
      r.rot = [...$('g-label').querySelectorAll('button')].map((b) => b.textContent + (b.querySelector('svg') ? '+' : '')).join();
      r.frase = $('a-tq').textContent + '/' + $('a-tk').textContent; r.regua = [...$('g-apos').children].map((b) => b.textContent).join();
      const passeio = (h) => { const e = document.querySelector('.nnav.ant'), d = document.querySelector('.nnav.prx'), v = [];
        while (!e.disabled) e.click(); v.push(sel(h)); while (!d.disabled) { d.click(); v.push(sel(h)); } e.click(); v.push(sel(h)); return v.join(); };
      r.setas = passeio('g-apos');
      $('g-apos').children[3].click(); r.dedoVe = ve($('a-dedos')); const a = todos('#neck .pos.sel .t').map((t) => t.textContent).join(); $('a-dedos').click(); r.dedos = todos('#neck .pos.sel .t').map((t) => t.textContent).join(); r.mudou = a !== r.dedos; $('a-dedos').click();
      $('a-mod').value = 'root'; $('a-mod').dispatchEvent(new Event('change')); r.raiz = $('g-apos').children.length; r.semDedo = !ve($('a-dedos')); r.setasRaiz = passeio('g-apos'); $('a-mod').value = 'caged'; $('a-mod').dispatchEvent(new Event('change'));
      const n0 = vis(); $('a-todo').click(); r.todo = vis() > n0 && ve($('a-reg')) && !ve($('a-mod')); const n1 = vis(); $('a-reg').value = '2'; $('a-reg').dispatchEvent(new Event('change')); r.faixa = vis() < n1; $('a-todo').click(); r.voltaForma = sel('g-apos') === 0;
      $('a-tk').click(); r.ovs = $('g-aov').children.length; r.ovAltura = [...$('g-aov').children].every((b) => b.scrollWidth <= b.clientWidth + 1);
      $('g-aov').children[1].click(); await __espera(100); r.em = $('a-tk').textContent; r.ext = todos('#neck .pos.ext').length; r.base = ve($('a-base')); r.fechou = !ve($('a-pk'));
      const b0 = todos('#neck .pos.tone').length; $('a-base').click(); r.semBase = b0 > 0 && todos('#neck .pos.tone').length === 0; $('a-base').click();
      $('a-roles').lastElementChild.click(); r.apaga = todos('#neck .pos.apaga').length; $('a-roles').lastElementChild.click();
      const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), lum = (c) => { cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0); };
      const cont = (x, y) => { x = lum(x); y = lum(y); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
      FrettaAPI.openTab({ tab: 'arp', chord: 'C7M' }); await __espera(300); $('g-aov').children[1].click(); await __espera(300);
      const pares = () => todos('#neck .pos:is(.sel,.ext)').map((g) => cont(getComputedStyle(g.querySelector('.t')).fill, getComputedStyle(g.querySelector('.dot')).fill)).concat(todos('#a-roles b').map((b) => cont(getComputedStyle(b).color, getComputedStyle(b).backgroundColor)));
      r.cont = Math.min(...pares()); $('g-aov').children[0].click(); await __espera(300); r.cont = +Math.min(r.cont, ...pares()).toFixed(2);
      r.toca = []; for (const m of ['base', 'arp', 'chord']) { $('a-modos').querySelector(`[data-m="${m}"]`).click(); $('a-play').click(); await __espera(1000); const on = $('a-play').classList.contains('on'); $('a-play').click(); await __espera(250); r.toca.push([m, on, $('a-play').classList.contains('on')]); }
      r.fantasmas = todos('#neck .pos:not(.sel):not(.ext):not(.tone) .dot').filter((e) => +getComputedStyle(e).opacity > .01).length;
      r.desenho = ve(document.querySelector('#a-shape .dcard')); r.sobra = document.documentElement.scrollWidth - innerWidth; r.cartao = ve(document.querySelector('.stage .chord'));
      r.caixas = todos('#panel-arp .cs-box').map((x) => Math.round(x.getBoundingClientRect().height)).join();
      r.tipos = []; for (const c of ['C', 'Am', 'G7', 'Dm7', 'F#m7(b5)', 'Bdim7', 'Ebm(7M)', 'C#7M']) { const x = FrettaAPI.openTab({ tab: 'arp', chord: c }); await __espera(80); r.tipos.push(c + ':' + x.ok + ':' + $('g-apos').children.length + ':' + ve(document.querySelector('#a-shape .dcard')) + ':' + $('a-roles').children.length); }
      for (const c of ['C7(#11)', 'C7M', 'Am7']) { FrettaAPI.openTab({ tab: 'cs', chord: c }); await __espera(300); (r.cs = r.cs || []).push(passeio('cs-rule')); }
      r.csArp = ve($('a-bar')) || ve($('a-under')) || ve($('g-apos')); r.csBar = ve($('cs-bar'));
      return r;
    }, escuro);
    console.log(q, JSON.stringify(r));
    const ordem = (s) => { const v = s.split(',').map(Number), n = Math.max(...v); return v.slice(0, n + 1).every((x, i) => x === i) && v[n + 1] === n - 1; };
    conferir(`${q}: ícones, frase e régua`, r.rot === 'Intervalos+,Notas+' && r.frase === 'C7M/C7M' && r.regua.split(',').length === 5);
    conferir(`${q}: setas na ordem do braço, nas duas abas`, ordem(r.setas) && ordem(r.setasRaiz) && r.cs.every(ordem), [r.setas, r.setasRaiz, ...r.cs].join(' | '));
    conferir(`${q}: dedos, desenho, braço todo e faixa`, r.dedoVe && r.mudou && r.semDedo && r.raiz > 1 && r.todo && r.faixa && r.voltaForma);
    conferir(`${q}: sobreposição, acorde junto e destaque da nota`, r.ovs === 7 && r.ovAltura && r.em === 'Em7' && r.ext > 0 && r.base && r.semBase && r.fechou && r.apaga > 0);
    conferir(`${q}: contraste, sem fantasmas, sem rolagem lateral`, r.cont >= 4.5 && !r.fantasmas && r.sobra <= 0 && r.desenho && !r.cartao, r.cont);
    conferir(`${q}: os três modos tocam e param`, r.toca.every((x) => x[1] && !x[2]));
    conferir(`${q}: outros acordes e troca de aba`, !r.csArp && r.csBar && r.tipos.every((x) => /:true:\d+:true:[34]$/.test(x)), r.tipos.join(' '));
  }
}
await fecha();
