/* Teclado na tela, na Melodia e no Baixo: toca, grava, muda de oitava e força, e não briga com os atalhos do app. FOTOS=<pasta> guarda as telas. */
import { abre, conferir, fecha } from './app-simulado.mjs';
const prepara = (p) => p.evaluate(() => {
  window.__q = (s) => document.querySelector(s); window.__qa = (s) => [...document.querySelectorAll(s)];
  window.__abre = async (x = 'melodia') => { FrettaAPI.openPanel({ panel: x, bar: 1 }); await __espera(150); if (!__q('.tv')) __q('.dr-box .rl-tv')?.click(); await __espera(150); };
  window.__tc = (t, code, o = {}) => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent(t, { code, key: o.key || code.replace(/^Key/, '').toLowerCase(), bubbles: true, cancelable: true, ...o }));
  window.__bate = (code, o) => { __tc('keydown', code, o); __tc('keyup', code, o); };
  window.__on = () => __qa('.tv-k.on').map((k) => +k.dataset.m).join(); window.__ml = () => JSON.stringify(__guardado()?.ml || {});
  window.__faixa = () => __q('.tv-oit output').textContent; window.__forca = () => __q('.tv-for output').textContent;
  window.__vaza = () => document.documentElement.scrollWidth > innerWidth;
});
const foto = async (p, n) => { if (process.env.FOTOS) { await p.waitForTimeout(500); await p.screenshot({ path: `${process.env.FOTOS}/tv-${n}.png` }); } };

const pc = await abre(); await prepara(pc);
const a = await pc.evaluate(async () => {
  const r = {}; FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await __espera(150); r.fechado = !__q('.tv'); r.bt = !!__q('.dr-box .rl-tv'); if (!r.bt) return r;
  await __abre(); r.ap = __q('.rl-tv').getAttribute('aria-pressed'); r.teclas = __qa('.tv-k').map((k) => +k.dataset.m).sort((x, y) => x - y).join(); r.letras = __qa('.tv-k:not(.preta) kbd').map((k) => k.textContent).join(''); r.pretas = __qa('.tv-k.preta kbd').map((k) => k.textContent).join(''); r.faixa = __faixa(); return r;
});
conferir('O botão Teclado abre a janela, de C4 a E5', a.fechado && a.bt && a.ap === 'true' && a.teclas === Array.from({ length: 17 }, (_, i) => 60 + i).join() && a.letras === 'ASDFGHJKLÇ' && a.pretas === 'WETYUOP' && a.faixa === 'C4–E5', JSON.stringify(a));
if (!a.bt) await fecha();
await foto(pc, 'pc');

const b = await pc.evaluate(async () => {
  const r = {}, ml = __ml(), tema = document.documentElement.dataset.theme; __sons.length = 0;
  ['KeyA', 'KeyD', 'KeyG'].forEach((c) => __tc('keydown', c)); __tc('keydown', 'KeyA', { repeat: true }); r.on = __on(); r.sons = __sons.length; r.roll = !!__q('.dr-box .rl-n.tc[data-m="60"]'); await __espera(500); r.segue = __on();
  return Object.assign(r, { igual: ml === __ml(), tema: tema === document.documentElement.dataset.theme });
});
await foto(pc, 'pc-acorde');
const b2 = await pc.evaluate(async () => {
  const r = {}; ['KeyA', 'KeyD', 'KeyG'].forEach((c) => __tc('keyup', c)); r.off = __on(); __tc('keydown', 'Semicolon', { key: 'ç' }); r.ced = __on(); __tc('keyup', 'Semicolon'); __tc('keydown', 'KeyS'); window.dispatchEvent(new Event('blur')); r.blur = __on(); __tc('keyup', 'KeyS');
  const t0 = document.documentElement.dataset.theme || ''; ['KeyT', 'KeyF', 'KeyD'].forEach((c) => __bate(c)); r.atalho = (document.documentElement.dataset.theme || '') === t0 && __q('#dpanel').hidden;
  __tc('keydown', 'KeyA', { metaKey: true }); r.meta = __on(); return r;
});
conferir('Letras tocam, acendem a tecla e a linha da grade, e seguram o acorde', b.on === '60,64,67' && b.sons >= 3 && b.roll && b.segue === '60,64,67' && b2.off === '' && b2.ced === '76', JSON.stringify([b, b2]));
conferir('Só tocar não escreve na melodia', b.igual);
conferir('Atalhos do app ficam quietos, e Cmd não toca', b.tema && b2.atalho && b2.meta === '' && b2.blur === '', JSON.stringify(b2));

const c = await pc.evaluate(async () => {
  const r = {}; __bate('KeyX'); r.x = __faixa(); __tc('keydown', 'KeyA'); r.m = __on(); __tc('keyup', 'KeyA'); for (let i = 0; i < 9; i++) __bate('KeyX'); r.max = __faixa(); r.maxd = __q('.tv-oit button:last-child').disabled; for (let i = 0; i < 12; i++) __bate('KeyZ'); r.min = __faixa(); r.mind = __q('.tv-oit button').disabled; for (let i = 0; i < 3; i++) __q('.tv-oit button:last-child').click(); r.volta = __faixa();
  r.f0 = __forca(); __bate('KeyV'); r.f1 = __forca(); __bate('KeyC'); __bate('KeyC'); r.f2 = __forca(); for (let i = 0; i < 30; i++) __bate('KeyV'); r.f3 = __forca(); return r;
});
conferir('Z e X mudam a oitava, com limite', c.x === 'C5–E6' && c.m === '72' && c.max === 'C6–E7' && c.maxd && c.min === 'C1–E2' && c.mind && c.volta === 'C4–E5', JSON.stringify(c));
conferir('C e V mudam a força, de 10 a 100', c.f0 === '75' && c.f1 === '80' && c.f2 === '70' && c.f3 === '100');

const g = await pc.evaluate(async () => {
  const r = {}; navigator.requestMIDIAccess = async () => { throw new Error('sem MIDI'); }; const rec = __q('.dr-box .rl-b.rec'); r.t = rec.title; __sons.length = 0; rec.click(); await __clique1(); while (!rec.classList.contains('ct')) await __espera(5); while (rec.classList.contains('ct')) await __espera(10);
  await __espera(700); __tc('keydown', 'KeyD'); await __espera(560); __tc('keyup', 'KeyD'); await __espera(400); rec.click(); await __espera(300);
  const ml = __guardado().ml; r.n = Object.keys(ml).map((k) => [+k, ml[k].m, ml[k].l, ml[k].v]); r.on = rec.getAttribute('aria-pressed'); return r;
});
const nova = g.n.find((x) => x[1] === 64);
conferir('Gravar funciona sem teclado MIDI: altura, tamanho e força', !!nova && nova[2] >= 2 && nova[2] <= 5 && nova[3] === 100 && g.on === 'false' && !/MIDI/.test(g.t), JSON.stringify(g));
const esp = await pc.evaluate(async () => { const r = {}; __q('.dr-box').focus(); __tc('keydown', 'Space', { key: ' ' }); await __espera(200); r.toca = __q('.dr-box .rl-b.play').getAttribute('aria-pressed'); __tc('keydown', 'Space', { key: ' ' }); await __espera(200); r.para = __q('.dr-box .rl-b.play').getAttribute('aria-pressed'); return r; });
conferir('Espaço continua tocando e parando', esp.toca === 'true' && esp.para === 'false', JSON.stringify(esp));

/* arrastar com o mouse de verdade */
const h = await pc.evaluate(() => { const q = __q('.tv-h h3').getBoundingClientRect(), t = __q('.tv').getBoundingClientRect(); return { x: q.left + 10, y: q.top + q.height / 2, l: t.left, t: t.top }; });
await pc.mouse.move(h.x, h.y); await pc.mouse.down(); await pc.mouse.move(h.x + 120, h.y - 200, { steps: 5 }); await pc.mouse.up();
const d1 = await pc.evaluate(() => { const t = __q('.tv').getBoundingClientRect(); return [t.left, t.top]; });
await pc.mouse.move(h.x + 120, h.y - 200); await pc.mouse.down(); await pc.mouse.move(3000, 3000, { steps: 5 }); await pc.mouse.up();
const d2 = await pc.evaluate(() => { const t = __q('.tv').getBoundingClientRect(); return t.right <= innerWidth && t.top < innerHeight - 30; });
conferir('Arrasta pela barra e não sai da tela', Math.abs(d1[0] - h.l - 120) < 2 && Math.abs(d1[1] - h.t + 200) < 2 && d2, JSON.stringify([h, d1, d2]));
/* mouse: aperta e desliza */
await pc.evaluate(() => { __q('.tv .tv-x').click(); }); await pc.evaluate(() => __abre());
const kx = (m) => pc.evaluate((m) => { const r = __q(`.tv-k[data-m="${m}"]`).getBoundingClientRect(); return [r.left + r.width / 2, r.bottom - 12]; }, m);
const k1 = await kx(60), k2 = await kx(62); await pc.mouse.move(...k1); await pc.mouse.down(); const m1 = await pc.evaluate(() => __on()); await pc.mouse.move(...k2, { steps: 4 }); const m2 = await pc.evaluate(() => __on()); await pc.mouse.up(); const m3 = await pc.evaluate(() => __on());
conferir('No mouse, aperta, desliza e solta', m1 === '60' && m2 === '62' && m3 === '', [m1, m2, m3].join(' | '));

const e = await pc.evaluate(async () => {
  const r = {}; __q('.tv .tv-min').click(); await __espera(50); r.min = __q('.tv-ks').getClientRects().length === 0; __tc('keydown', 'KeyA'); r.toca = __on(); __tc('keyup', 'KeyA'); __q('.tv .tv-min').click(); r.volta = __q('.tv-ks').getClientRects().length > 0;
  __q('.dr-box .dx-x').click(); r.sai = !__q('.tv'); FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await __espera(200); r.solto = !__q('.tv'); await __abre(); { const q = __q('.tv').getBoundingClientRect(); r.inteiro = q.bottom <= innerHeight; } /* quem fixou o teclado numa versão antiga tem p: true guardado; ele só abre pelo botão */ FrettaAPI.openPanel({ panel: 'fechar' }); const g = JSON.parse(localStorage.getItem('fretta_teclado')) || {}; localStorage.setItem('fretta_teclado', JSON.stringify({ ...g, p: true })); FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await __espera(200); r.soPeloBotao = !__q('.tv') && __q('.rl-tv').getAttribute('aria-pressed') === 'false'; await __abre(); r.semAlfinete = !__q('.tv .tv-pin');
  __q('.tv .tv-x').click(); r.x = !__q('.tv') && __q('.rl-tv').getAttribute('aria-pressed') === 'false'; __q('.dr-box').focus(); __bate('KeyD'); r.atalho = !__q('#dpanel').hidden; __bate('KeyD'); await __espera(300); return r;
});
conferir('Minimizado ainda toca pelas letras', e.min && e.toca === '60' && e.volta, JSON.stringify(e));
conferir('Sai com o editor e só volta pelo botão', e.sai && e.solto && e.inteiro && e.soPeloBotao && e.semAlfinete && e.x, JSON.stringify(e));
conferir('Fechado, os atalhos do app voltam', e.atalho);
const bx = await pc.evaluate(async () => { const r = {}; await __abre('baixo'); r.f = __faixa(); __sons.length = 0; __tc('keydown', 'KeyA'); r.s = __sons.length; r.ac = !!__q('.dr-box .rl-n.tc'); __tc('keyup', 'KeyA'); return r; });
conferir('No Baixo também, na região grave', bx.f === 'C2–E3' && bx.s > 0 && bx.ac, JSON.stringify(bx));
await foto(pc, 'pc-baixo'); await pc.evaluate(async () => { document.documentElement.dataset.theme = 'dark'; await __abre(); __tc('keydown', 'KeyA'); __tc('keydown', 'KeyE'); }); await foto(pc, 'pc-escuro');

for (const [w, alt] of [[375, 812], [360, 640]]) {
  const cel = await abre({ semMidi: true, viewport: { width: w, height: alt }, hasTouch: true, isMobile: true }); await prepara(cel);
  const f = await cel.evaluate(async () => {
    const bt0 = await (async () => { FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await __espera(400); const q = __q('.rl-tv').getBoundingClientRect(); return [q.width, q.height, q.left >= 0 && q.right <= innerWidth]; })();
    await __abre(); await __espera(400); const t = __q('.tv').getBoundingClientRect(), livre = (s) => { const q = __q(s).getBoundingClientRect(); return q.top >= 0 && q.bottom <= t.top + 1 && q.height > 0; };
    return { bt0, t: [t.left, t.right, t.bottom], cabe: t.left >= 0 && t.right <= innerWidth && t.bottom <= innerHeight, k: Math.min(...__qa('.tv-k:not(.preta)').map((k) => k.getBoundingClientRect().width)), rec: livre('.dr-box .rl-b.rec'), play: livre('.dr-box .rl-b.play'), grade: livre('.dr-box .rl-wrap'), gh: __q('.dr-box .rl-wrap').clientHeight, letra: __q('.tv kbd').getClientRects().length, vaza: __vaza(), btn: __qa('.tv button:not(.tv-k)').filter((x) => x.getClientRects().length).map((x) => Math.min(x.offsetWidth, x.offsetHeight)) };
  });
  conferir(`Celular ${w}×${alt}: cabe, sem cobrir a grade, o Gravar e o Ouvir`, f.bt0[0] >= 42 && f.bt0[2] && f.cabe && f.k >= 30 && f.rec && f.play && f.grade && f.gh >= 120 && !f.letra && !f.vaza && f.btn.every((x) => x >= 40), JSON.stringify(f));
  const z = await cel.evaluate(() => { const r = __q('.tv-k[data-m="64"]').getBoundingClientRect(); return [r.left + r.width / 2, r.bottom - 14]; });
  await cel.evaluate(() => { __sons.length = 0; }); await cel.touchscreen.tap(...z); await foto(cel, `cel-${w}`);
  const to = await cel.evaluate(async () => {
    const r = { s: __sons.length, on: __on() }, rec = __q('.dr-box .rl-b.rec'); __sons.length = 0; rec.click(); await __clique1(); while (!rec.classList.contains('ct')) await __espera(5); while (rec.classList.contains('ct')) await __espera(10); await __espera(400);
    const k = __q('.tv-k[data-m="65"]'), q = k.getBoundingClientRect(), ev = (t) => k.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', clientX: q.left + 9, clientY: q.bottom - 9 })); ev('pointerdown'); await __espera(300); ev('pointerup'); await __espera(300); rec.click(); await __espera(300);
    r.g = Object.values(__guardado().ml).some((x) => x.m === 65); await __abre('baixo'); r.b = __q('.dr-box .rl-b.rec').getClientRects().length > 0; __q('.tv .tv-x').click(); r.b0 = __q('.dr-box .rl-b.rec').getClientRects().length === 0; r.vaza = __vaza(); return r;
  });
  conferir(`Celular ${w}×${alt}: toque soa e grava sem Web MIDI, também no Baixo`, to.s > 0 && to.on === '' && to.g && to.b && to.b0 && !to.vaza, JSON.stringify(to));
}
await fecha();
