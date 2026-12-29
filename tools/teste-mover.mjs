/* Mover o compasso da bateria: mouse, toque longo, teclado, janela e Desfazer. FOTOS=<pasta> guarda as telas. */
import { abre, conferir, fecha } from './app-simulado.mjs';
const FOTOS = process.env.FOTOS;
const monta = (p) => p.evaluate(async () => {
  FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await __espera(200); document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await __espera(300);
  document.querySelector('.dr-pm .pl').click(); document.querySelector('.dr-pm .pl').click(); await __espera(200);
  FrettaAPI.setBatChord({ bar: 3, step: 1, chord: 'G' }); FrettaAPI.setBatChord({ bar: 4, step: 1, chord: 'C' });
  window.__n = () => __guardado().bars;
  window.__foto = () => { const d = __guardado(), n = d.rows.kick ? d.rows.kick.length / d.bars : Object.values(d.rows)[0].length / d.bars; return Array.from({ length: d.bars }, (_, b) => JSON.stringify([Object.entries(d.rows).map(([i, r]) => i + r.substr(b * n, n)), ['chords', 'bass', 'ml'].map((k) => Object.keys(d[k] || {}).filter((x) => +x >= b * n && +x < (b + 1) * n).map((x) => [x - b * n, d[k][x]]))])); };
  document.querySelector('#d-pager').scrollIntoView({ block: 'center' }); await __espera(500);
  return __foto();
});
const centro = (p, b, dx = 0) => p.evaluate(([b, dx]) => { const q = document.querySelector(`#d-pager .dr-bk[data-b="${b}"]`).getBoundingClientRect(); return [q.left + q.width / 2 + dx * q.width, q.top + q.height * 0.7]; }, [b, dx]);
const foto = (p) => p.evaluate(() => __foto()), igual = (a, b) => JSON.stringify(a) === JSON.stringify(b), ord = (f, o) => o.map((i) => f[i]).concat(f.slice(o.length));
const estado = (p) => p.evaluate(() => ({ sobra: document.querySelectorAll('.dr-mvg, .dr-mvl').length, sel: +document.querySelector('#d-pager .dr-bk[aria-pressed="true"]').dataset.b, rp: JSON.stringify(__guardado().rp || null), caixa: !!document.querySelector('.dr-box') }));

const pc = await abre(), f0 = await monta(pc), e0 = await estado(pc);
conferir('Quatro compassos diferentes para o teste', f0.length >= 4 && new Set(f0.slice(0, 4)).size === 4, String(new Set(f0).size));
let [x, y] = await centro(pc, 0), [u, v] = await centro(pc, 2, 0.3);
await pc.mouse.move(x, y); await pc.mouse.down(); await pc.mouse.move(x + 20, y, { steps: 3 }); await pc.mouse.move(u, v, { steps: 6 });
if (FOTOS) await pc.screenshot({ path: FOTOS + '/mover-pc.png' });
await pc.mouse.up(); await pc.waitForTimeout(200);
let f = await foto(pc), e = await estado(pc);
conferir('Mouse: o 1 vai para depois do 3, com tudo dentro', igual(f, ord(f0, [1, 2, 0, 3])));
conferir('Mouse: fica no compasso movido, sem sobra na tela, sem mudar o loop', e.sel === 2 && !e.sobra && e.rp === e0.rp && !e.caixa, JSON.stringify(e));
await pc.click('#d-undo'); conferir('Desfazer volta de uma vez', igual(await foto(pc), f0));
[x, y] = await centro(pc, 1); await pc.mouse.move(x, y); await pc.mouse.down(); [u, v] = await centro(pc, 3, 0.3); await pc.mouse.move(u, v, { steps: 6 }); await pc.keyboard.press('Escape'); await pc.mouse.up();
e = await estado(pc); conferir('Esc cancela', igual(await foto(pc), f0) && !e.sobra);
await pc.mouse.click(...await centro(pc, 1)); conferir('Clique simples só seleciona', (await estado(pc)).sel === 1 && igual(await foto(pc), f0));
await pc.focus('#d-pager .dr-bk[data-b="1"]'); await pc.keyboard.press('Alt+ArrowLeft'); await pc.waitForTimeout(150);
conferir('Alt e seta move', igual(await foto(pc), ord(f0, [1, 0, 2, 3])) && (await estado(pc)).sel === 0);

const cel = await abre({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true }), g0 = await monta(cel), cdp = await cel.context().newCDPSession(cel);
const tq = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
let a = await centro(cel, 3), b = await centro(cel, 0, -0.3);
await tq('touchStart', a); await cel.waitForTimeout(480); for (let i = 1; i <= 8; i++) { await tq('touchMove', [a[0] + (b[0] - a[0]) * i / 8, a[1]]); await cel.waitForTimeout(20); }
if (FOTOS) await cel.screenshot({ path: FOTOS + '/mover-cel.png' });
await tq('touchEnd'); await cel.waitForTimeout(250); e = await estado(cel);
conferir('Celular: segurar e arrastar o 4 para o começo', igual(await foto(cel), ord(g0, [3, 0, 1, 2])) && !e.sobra && !e.caixa, JSON.stringify(e));
await cel.evaluate(() => document.getElementById('d-undo').click()); const g1 = await foto(cel);
a = await centro(cel, 2); await tq('touchStart', a); for (let i = 1; i <= 5; i++) await tq('touchMove', [a[0] - i * 12, a[1]]); await tq('touchEnd'); await cel.waitForTimeout(200);
conferir('Celular: deslizar rápido não move nada', igual(g1, g0) && igual(await foto(cel), g0));
a = await centro(cel, 1); await tq('touchStart', a); await cel.waitForTimeout(500); await tq('touchEnd'); await cel.waitForTimeout(500);
if (FOTOS) await cel.screenshot({ path: FOTOS + '/mover-janela.png' });
conferir('Celular: segurar sem arrastar abre a janela', await cel.evaluate(() => document.querySelectorAll('.dr-mvr button').length === 2 && document.documentElement.scrollWidth <= innerWidth));
await cel.evaluate(() => document.querySelectorAll('.dr-mvr button')[1].click()); await cel.waitForTimeout(200);
conferir('Janela: Mover depois', igual(await foto(cel), ord(g0, [0, 2, 1, 3])));
await fecha();
