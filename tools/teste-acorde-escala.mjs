/* Acorde × escala: frase de controle com os dois painéis e a linha da tônica. */
import { abre, conferir, fecha } from './app-simulado.mjs';
for (const [nome, o] of [['computador', { viewport: { width: 1440, height: 900 } }], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) {
  for (const tema of ['claro', 'escuro']) {
    const p = await abre(o), q = `${nome} ${tema}`;
    const r = await p.evaluate(async (escuro) => {
      const $ = (id) => document.getElementById(id), ve = (e) => !!e && e.getClientRects().length > 0, caixa = (s) => document.querySelector(s).getBoundingClientRect();
      if (escuro) $('btn-theme').click();
      FrettaAPI.openTab({ tab: 'cs', chord: 'C7M' }); await __espera(400);
      const r = {}, frase = () => $('cs-tq').textContent + ' / ' + $('cs-tk').textContent, abertos = () => [ve($('cs-pq')), ve($('cs-pk'))].join();
      r.frase = frase(); r.fechados = abertos();
      r.tonicas = [...$('g-kroot').querySelectorAll('button')].filter(ve).length;
      r.ordem = caixa('#cs-bar').bottom <= caixa('main.stage').top;
      $('cs-tq').click(); r.soAcorde = abertos();
      $('g-kq').querySelector('[data-id="m7"]').click(); await __espera(100); r.acordeSegue = abertos(); r.depoisAcorde = frase();
      const sel = getComputedStyle($('g-kq').querySelector('[data-id="m7"]')); r.selecionado = sel.backgroundColor;
      r.pri = getComputedStyle($('cs-tq')).backgroundColor;
      $('cs-tk').click(); r.soEscala = abertos();
      const cartoes = [...$('g-ks').querySelectorAll('button')];
      r.cartoes = cartoes.map((b) => b.textContent); r.alturas = cartoes.map((b) => Math.round(b.getBoundingClientRect().height));
      cartoes[1].click(); await __espera(100); r.escolhida = abertos(); r.depoisEscala = frase(); r.foco = document.activeElement.id;
      $('g-kroot').querySelector('[data-id="7"]').click(); await __espera(100); r.tom = frase();
      $('cs-tq').click(); $('cs-tq').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); r.esc = abertos();
      $('cs-tq').click();
      r.sobra = document.documentElement.scrollWidth - innerWidth;
      r.fora = [...document.querySelectorAll('#cs-bar button')].filter((b) => ve(b) && !b.closest('.qtabs')).filter((b) => { const c = b.getBoundingClientRect(); return c.left < 0 || c.right > innerWidth + 0.5; }).map((b) => b.textContent);
      r.setas = [...document.querySelectorAll('.nnav')].filter(ve).length;
      r.funcoes = ['g-kv', 'g-kp', 'g-kfing', 'g-hear2', 'k-study', 'k-open', 'g-kinfo'].filter((i) => !ve($(i)));
      const f = document.querySelector('#panel-cs > .field').getBoundingClientRect(), l = $('g-kv').closest('.row').getBoundingClientRect();
      r.colunas = [Math.round(l.top), Math.round(f.top)];
      FrettaAPI.openTab({ tab: 'chords' }); r.outraAba = ve($('cs-bar'));
      FrettaAPI.openTab({ tab: 'cs' }); r.voltaFechado = abertos();
      return r;
    }, tema === 'escuro');
    console.log(q, JSON.stringify(r));
    conferir(`${q}: frase, tônica visível e painéis fechados`, r.frase === 'C7M / Maior (Jônio)' && r.tonicas === 12 && r.fechados === 'false,false' && r.ordem);
    conferir(`${q}: um painel por vez; escala fecha ao escolher`, r.soAcorde === 'true,false' && r.soEscala === 'false,true' && r.escolhida === 'false,false' && r.esc === 'false,false' && r.foco === 'cs-tk');
    conferir(`${q}: trocar acorde, escala e tônica muda a frase`, r.depoisAcorde.startsWith('Cm7 /') && r.depoisEscala !== r.depoisAcorde && r.tom.startsWith('Gm7 /'));
    conferir(`${q}: sem rolagem lateral e nada cortado`, r.sobra <= 0 && !r.fora.length);
    conferir(`${q}: funções antigas na tela e frase só nesta aba`, !r.funcoes.length && !r.outraAba && r.voltaFechado === 'false,false');
  }
}
await fecha();
