/* O microfone mostra que está ouvindo: barrinhas enquanto canta, e aviso quando não chega som. */
import { INICIO, canta } from './voz-sintetica.mjs';
import { abre, conferir, fecha, prepara } from './app-simulado.mjs';

const voz = Array.from(canta([57, 60, 64, 62], 0.75)), mudo = new Array(48000 * 4).fill(0);
const pagina = await abre(); await prepara(pagina, INICIO);
await pagina.evaluate(() => {
  window.__rec = () => document.querySelector('.dr-box .rl-b.rec'); window.__q = (s) => document.querySelector('.dr-box ' + s);
  window.__ve = (s) => { const e = __q(s); return !!e && e.getClientRects().length > 0; }; window.__sub = () => __q('.sub').textContent;
  localStorage.setItem('fretta_voz', JSON.stringify({ entrada: 'voz' }));
  FrettaAPI.openPanel({ panel: 'melodia', bar: 1 });
});
const roda = (v, foto) => pagina.evaluate(async (v) => {
  __rec().click(); await __canta(v); let lit = 0, aviso = false, traco = 0, nomes = new Set(); const t0 = Date.now();
  while (!__ve('.rl-pvb') && Date.now() - t0 < 40000) { await __espera(100); const f = document.querySelector('.dr-box .vz-f'); if (f) lit = Math.max(lit, +f.dataset.n); const tr = document.querySelector('.dr-box .vz-tr'); if (tr) { traco = Math.max(traco, +tr.dataset.p || 0); if (tr.dataset.n) nomes.add(tr.dataset.n.replace(/-?\d+$/, '')); } if (/Não estou ouvindo/.test(__sub())) aviso = true; }
  return { lit, aviso, pronto: __ve('.rl-pvb'), traco, nomes: [...nomes], sobra: !!document.querySelector('.dr-box .vz-tr') };
}, v);
const passada = roda(voz);
if (process.argv[2]) { await pagina.waitForFunction(() => { const f = document.querySelector('.vz-f'); return f && +f.dataset.n > 0.4; }, null, { timeout: 20000 }); await pagina.screenshot({ path: process.argv[2] + '/nivel.png', clip: { x: 880, y: 110, width: 390, height: 70 } }); await pagina.waitForFunction(() => +(document.querySelector('.vz-tr') || {}).dataset?.p > 60, null, { timeout: 20000 }); await pagina.screenshot({ path: process.argv[2] + '/traco.png' }); await pagina.evaluate(() => { document.documentElement.dataset.theme = 'dark'; }); await pagina.waitForTimeout(150); await pagina.screenshot({ path: process.argv[2] + '/nivel-escuro.png', clip: { x: 880, y: 110, width: 390, height: 70 } }); await pagina.evaluate(() => { document.documentElement.dataset.theme = ''; }); }
const com = await passada;
conferir('Cantando: o botão se enche e não avisa', com.lit > 0.4 && !com.aviso, JSON.stringify(com));
conferir('Cantando: a linha ao vivo desenha as notas cantadas e some no fim', com.traco > 20 && com.nomes.length >= 3 && com.nomes.every((n) => ['A', 'C', 'E', 'D'].includes(n)) && !com.sobra, JSON.stringify({ t: com.traco, n: com.nomes, s: com.sobra }));

await pagina.evaluate(() => { const ok = __q('.pv-ac .go2'); if (ok) ok.click(); });
await pagina.waitForTimeout(300);
const sem = await roda(mudo);
conferir('Sem som: avisa na dica e o botão fica vazio', sem.aviso && sem.lit < 0.05, JSON.stringify(sem));
conferir('Sem som: nenhuma linha', sem.traco === 0);
await pagina.evaluate(() => { const no = __q('.pv-ac .snd2'); if (no) { const d = [...document.querySelectorAll('.dr-box .pv-ac button')].find((b) => /Descartar/.test(b.textContent)); if (d) d.click(); } __volta.delayTime.value = 0.1; __vol.gain.value = 0.6; });
await pagina.waitForTimeout(500);
const clique = await roda(mudo);
conferir('Só o clique vazando: avisa mesmo assim', clique.aviso, JSON.stringify(clique));
conferir('Depois de gravar, o botão tem um ícone só e nenhum medidor', await pagina.evaluate(() => document.querySelectorAll('.dr-box .rl-b.rec > svg').length === 1 && !document.querySelector('.dr-box .vz-f')));
const mic = await pagina.evaluate(async () => {
  const sm = document.querySelector('.rl-rc summary'); if (!document.querySelector('.rl-rc details[open], .rl-rc .rl-m[open]')) sm.click(); await __espera(300);
  const s = document.querySelector('.rc-mi select'), ops = s ? [...s.options].map((o) => o.textContent) : [];
  const pedido = []; const g = navigator.mediaDevices.getUserMedia; navigator.mediaDevices.getUserMedia = (c) => { pedido.push(JSON.stringify(c.audio.deviceId || null)); return g(c); };
  if (s) { s.appendChild(new Option('Mic de teste', 'teste-1')); s.value = 'teste-1'; s.dispatchEvent(new Event('change', { bubbles: true })); }
  const pref = JSON.parse(localStorage.getItem('fretta_voz') || '{}');
  __rec().click(); await __espera(800); __rec().click(); await __espera(300); navigator.mediaDevices.getUserMedia = g;
  return { ops, pref: pref.micId, pedido };
});
conferir('Menu escolhe o microfone, guarda e grava por ele', mic.ops[0] === 'Padrão do aparelho' && mic.pref === 'teste-1' && /teste-1/.test(mic.pedido[0] || ''), JSON.stringify(mic));
await fecha();
