/* Botão "Sem tônica" dos acordes de jazz, na aba Acordes. */
import { abre, conferir, fecha } from './app-simulado.mjs';
for (const [nome, o] of [['computador', {}], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true }]]) {
  const p = await abre(o);
  await p.evaluate(() => document.getElementById('tab-chords').click());
  await p.waitForTimeout(600);
  const tipo = (id) => p.evaluate((q) => { const b = document.querySelector(`#g-q button[data-id="${q}"]`); b.click(); }, id);
  const forma = (id) => p.evaluate((s) => { const a = document.getElementById('c-todas'), on = a.getAttribute('aria-checked') === 'true'; if (s === 'all') { if (!on) a.click(); } else document.querySelector(`#g-shape button[data-id="${s}"]`).click(); }, id);
  const le = () => p.evaluate(() => {
    const k = (c) => [...document.querySelectorAll('.pos.' + c)].map((g) => g.dataset.k).sort().join(' '), b = document.getElementById('c-semr'), r = b.getBoundingClientRect(), pl = document.getElementById('c-play').getBoundingClientRect();
    return { sel: k('sel'), vazia: k('vazia'), vis: r.width > 0, on: b.getAttribute('aria-pressed'), leg: document.getElementById('c-leg').textContent.includes('Bolinha vazia'), cabe: r.left >= 0 && r.right <= innerWidth && pl.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth, r: [r.left, r.top, r.right, r.bottom].map(Math.round), pl: [pl.left, pl.top, pl.right, pl.bottom].map(Math.round) };
  });
  await tipo('13b9'); await forma('E');
  const a = await le();
  conferir(`${nome}: botão aparece desligado no 13(b9)`, a.vis && a.on === 'false' && a.sel === '1-9 2-10 3-9 4-8 6-8' && !a.vazia, JSON.stringify(a));
  conferir(`${nome}: botão e play cabem na tela`, a.cabe, JSON.stringify([a.r, a.pl]));
  await p.click('#c-semr');
  const b = await le();
  conferir(`${nome}: sem tônica fica x x 8 9 10 9, com a tônica vazia`, b.on === 'true' && b.sel === '1-9 2-10 3-9 4-8' && b.vazia === '6-8' && b.leg, JSON.stringify(b));
  const ruim = [];
  for (const q of ['13b9', 'm13', 'maj13', '7b9b13', '7#9b13', '9#11', '13#11', 'm69', 'm9b5']) for (const s of ['E', 'A', 'all']) {
    await tipo(q); await forma(s); const x = await le();
    if (!x.sel || !x.vazia || x.sel.split(' ').some((k) => x.vazia.split(' ').includes(k))) ruim.push(q + s);
  }
  conferir(`${nome}: os 9 tipos tiram a tônica nas formas E, A e Todas`, !ruim.length, ruim.join());
  await tipo('7'); const c = await le();
  conferir(`${nome}: fora do Jazz o botão some e a tônica volta`, !c.vis && !c.vazia && !c.leg, JSON.stringify(c));
  await tipo('13b9'); await forma('E');
  await p.evaluate(() => document.querySelector('#g-cbass button[data-id="1"]').click());
  const d = await le();
  conferir(`${nome}: com a 3ª no baixo o botão some`, !d.vis && !d.vazia, JSON.stringify(d));
  await p.evaluate(() => document.querySelector('#g-cbass button[data-id="r"]').click());
  await p.evaluate(() => { window.__sons.length = 0; }); await p.click('#c-play'); await p.waitForTimeout(1500);
  const n = await p.evaluate(() => window.__sons.length);
  await p.click('#c-play'); await p.click('#c-semr'); await p.evaluate(() => { window.__sons.length = 0; }); await p.click('#c-play'); await p.waitForTimeout(1500);
  const m = await p.evaluate(() => window.__sons.length);
  conferir(`${nome}: tocar sem tônica soa uma nota a menos`, n > 0 && m > n, JSON.stringify([n, m]));
  const cor = await p.evaluate(() => { document.getElementById('c-semr').click(); document.documentElement.dataset.theme = 'dark'; return new Promise((ok) => setTimeout(() => { const g = getComputedStyle(document.querySelector('.pos.vazia .dot')), t = getComputedStyle(document.querySelector('.pos.vazia .t')); ok([g.fill, g.stroke, t.fill]); }, 500)); });
  console.log('cores no escuro', cor.join(' | '));
}
await fecha();
