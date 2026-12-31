/* Acorde × escala: "Ouvir e praticar", blocos fechados e braço na largura toda. */
import { abre, conferir, fecha } from './app-simulado.mjs';
for (const [nome, o] of [['computador', { viewport: { width: 1440, height: 900 } }], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) {
  const p = await abre(o);
  const r = await p.evaluate(async () => {
    const $ = (id) => document.getElementById(id), r = {};
    FrettaAPI.openTab({ tab: 'cs', chord: 'C7M' }); await __espera(500);
    const modo = (m) => $('cs-modos').querySelector(`[data-m="${m}"]`), tocando = () => $('cs-play').classList.contains('on');
    r.toca = [];
    for (const m of ['base', 'chord', 'scale', 'both']) {
      modo(m).click(); $('cs-play').click(); await __espera(1200);
      const a = tocando(); $('cs-play').click(); await __espera(300);
      r.toca.push([m, a, tocando(), $('cs-loop').hidden, $('k-study').hidden]);
    }
    modo('scale').click(); $('cs-play').click(); await __espera(900); modo('chord').click(); await __espera(300); r.troca = tocando();
    $('cs-som').value = 'piano'; $('cs-som').dispatchEvent(new Event('change')); await __espera(200); r.piano = $('cs-aj').hidden;
    $('cs-som').value = 'guitar'; $('cs-som').dispatchEvent(new Event('change')); await __espera(200); r.guitarra = !$('cs-aj').hidden;
    r.fechados = [...document.querySelectorAll('#panel-cs .cs-mais')].map((d) => [d.querySelector('summary').textContent, d.open, d.querySelector('div').textContent.trim().length > 40]);
    const [a, b] = [...document.querySelectorAll('.cs-box')].map((x) => x.getBoundingClientRect());
    r.alturas = [Math.round(a.height), Math.round(b.height)];
    r.cartao = document.querySelector('.stage .chord').offsetParent !== null;
    r.braco = Math.round($('neck').getBoundingClientRect().width); r.palco = Math.round(document.querySelector('main.stage').getBoundingClientRect().width);
    r.sobra = document.documentElement.scrollWidth - innerWidth;
    $('k-open').click(); await __espera(300); r.escala = document.body.dataset.tab;
    FrettaAPI.openTab({ tab: 'chords', chord: 'C7M' }); await __espera(300); r.cartaoAcordes = document.querySelector('.stage .chord').offsetParent !== null;
    return r;
  });
  console.log(nome, JSON.stringify(r));
  conferir(`${nome}: os quatro jeitos tocam e param`, r.toca.every((x) => x[1] && !x[2]));
  conferir(`${nome}: trocar de jeito para o som; Ajustar guitarra só com guitarra`, !r.troca && r.piano && r.guitarra);
  conferir(`${nome}: três blocos fechados, com conteúdo`, r.fechados.length === 3 && r.fechados.every((f) => !f[1] && f[2]));
  conferir(`${nome}: braço na largura toda, sem cartão e sem rolagem lateral`, !r.cartao && r.sobra <= 0 && r.braco >= Math.min(r.palco - 80, 780), `${r.braco}/${r.palco}`);
  if (nome === 'computador') conferir(`${nome}: blocos da mesma altura`, r.alturas[0] === r.alturas[1], r.alturas.join('/'));
  conferir(`${nome}: "Ver a escala completa" leva às Escalas; Acordes também sem o cartão grande`, r.escala === 'scales' && !r.cartaoAcordes);
}
await fecha();
