/* A lixeira do piano roll pede confirmação: o primeiro toque arma, o segundo apaga. FOTOS=<pasta> guarda a tela. */
import { abre, conferir, fecha } from './app-simulado.mjs';
for (const [nome, o] of [['computador', {}], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) {
  const p = await abre(o);
  const r = await p.evaluate(async () => {
    FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await __espera(300);
    FrettaAPI.setMelody({ notes: [{ bar: 1, step: 1, note: 72, length: 4 }, { bar: 1, step: 9, note: 76, length: 2 }, { bar: 2, step: 5, note: 79, length: 3 }] }); await __espera(200); const n = () => Object.keys(__guardado().ml || {}).length, b = () => document.querySelector('.dr-box .rl-b.ic.del'), r = { antes: n() };
    b().click(); await __espera(100); r.armado = b().classList.contains('arm') && n() === r.antes;
    await __espera(3200); r.desarmou = !b().classList.contains('arm') && n() === r.antes;
    b().click(); await __espera(50); document.querySelector('.dr-box .rl-b.play').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); r.fora = !b().classList.contains('arm');
    b().click(); await __espera(50); r.cabe = document.documentElement.scrollWidth <= innerWidth; b().click(); await __espera(200); r.limpou = n() < r.antes;
    return r;
  });
  if (process.env.FOTOS) { await p.evaluate(() => document.querySelector('.dr-box .rl-b.ic.del').click()); const q = await p.evaluate(() => { const r = document.querySelector('.dr-box .rl-b.ic.del').getBoundingClientRect(); return { x: Math.max(0, r.left - 120), y: Math.max(0, r.top - 20), width: Math.min(innerWidth - Math.max(0, r.left - 120), 420), height: r.height + 40 }; }); await p.screenshot({ path: `${process.env.FOTOS}/limpar-${nome}.png`, clip: q }); }
  conferir(`${nome}: um toque arma sem apagar, desarma sozinho e com toque fora`, r.antes > 0 && r.armado && r.desarmou && r.fora, JSON.stringify(r));
  conferir(`${nome}: dois toques apagam, sem estourar a largura`, r.limpou && r.cabe);
}
await fecha();
