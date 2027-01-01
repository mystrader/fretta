/* Levadas dos acordes da Bateria: a que abre em cada estilo, o painel (inteiro na tela, só uma "combina") e as batidas que saem; computador e celular. */
import { abre, conferir, fecha } from './app-simulado.mjs';
const ESTILOS = { rock16: 'Semicolcheias', salsa: 'Salsa', bop: 'Jazz sincopado', samba: 'Samba', sambas: 'Samba', sambap: 'Samba', rock8: 'Colcheias', baiao: '3 + 3 + 2', choro: '3 + 3 + 2', swing: 'Quatro no compasso', bossa: 'Bossa nova' };
const FOTO = process.env.FOTO;
for (const [nome, o] of [['computador', { viewport: { width: 1280, height: 860 } }], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) for (const escuro of [false, true]) {
  const p = await abre(o), q = `${nome} ${escuro ? 'escuro' : 'claro'}`;
  /* sem acordes próprios: o estilo só troca a levada quando a harmonia é dele */
  await p.evaluate(() => { Storage.prototype.setItem = ((f) => function (k, v) { if (k !== 'fretta_dru') f.call(this, k, v); })(Storage.prototype.setItem); localStorage.removeItem('fretta_dru'); });
  await p.reload(); await p.waitForFunction(() => window.FrettaAPI && !document.getElementById('boot'));
  if (escuro) await p.evaluate(() => document.getElementById('btn-theme').click());
  const r = await p.evaluate(async (estilos) => {
    const s = (x) => document.querySelector(x), t = (x) => [...document.querySelectorAll(x)], pausa = (ms) => new Promise((ok) => setTimeout(ok, ms)), r = { abre: {}, painel: {} };
    FrettaAPI.openTab({ tab: 'dru' }); await pausa(500);
    for (const e of estilos) {
      s('#d-pbtn').click(); await pausa(250); s(`.mg-i[data-id="${e}"] .pk`).click(); await pausa(250); r.abre[e] = FrettaAPI.setLevada({}).levada;
      if (['rock16', 'salsa', 'bop', 'samba'].includes(e)) {
        s('#d-chi').click(); await pausa(350); const g = s('.lv-g'), b = t('.lv-g .lv');
        r.painel[e] = { uma: b.filter((x) => /combina/.test(x.textContent)).length === 1 && /combina/.test(b[1].textContent), marcada: b[1].getAttribute('aria-pressed') === 'true', cabe: !!g && g.scrollWidth <= g.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth && b.every((x) => x.scrollWidth <= x.clientWidth + 1), inteira: b.slice(1).every((x) => x.querySelectorAll('.lv-r i').length % ({ bop: 12, samba: 8 }[e] || 16) === 0) };
        if (e !== 'salsa') { document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await pausa(250); } /* a Salsa é a última: o painel fica aberto para a parte seguinte */
      }
    }
    return r;
  }, ['rock16', 'bop', 'samba', 'sambas', 'sambap', 'rock8', 'baiao', 'choro', 'swing', 'bossa', 'salsa']);
  if (FOTO) await p.screenshot({ path: `${FOTO}/lev-${nome}-${escuro ? 'e' : 'c'}.png` });
  const mau = Object.keys(ESTILOS).filter((e) => r.abre[e] !== ESTILOS[e]);
  conferir(`${q}: cada estilo abre na sua levada`, !mau.length, mau.map((e) => e + ': ' + r.abre[e]).join());
  conferir(`${q}: painel inteiro, com a que combina primeiro`, Object.keys(r.painel).length === 4 && Object.values(r.painel).every((x) => Object.values(x).every(Boolean)), JSON.stringify(r.painel));
  const g = await p.evaluate(() => { const x = [...document.querySelectorAll('.lv-bk')].find((b) => b.getClientRects().length); if (!x || x.hidden) return null; x.click(); return FrettaAPI.gridState({}).chords || FrettaAPI.gridState({}); });
  conferir(`${q}: a levada passa para a grade`, !!g && JSON.stringify(g).length > 60, JSON.stringify(g).slice(0, 420));
  await p.close();
}
await fecha();
