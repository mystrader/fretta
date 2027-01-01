/* Bateria, Melodia em tablatura: a escolha das cordas contra a teoria e a tela (trocar de vista, cursor, notas fora do braço, gravar por cima, celular). FOTOS=<pasta> guarda as telas. */
import { abre, conferir, fecha } from './app-simulado.mjs';
import fs from 'fs'; import vm from 'vm';
const w = {}; vm.runInNewContext(fs.readFileSync(new URL('../app/js/tablatura-melodia.js', import.meta.url), 'utf8'), { window: w, Math, Infinity });
const T = w.TabMel, alt = (d) => T.SOLTA[d.s] + d.f, casas = (ms) => T.digita(ms).map((d) => d.s + '/' + d.f).join(' ');
const todas = Array.from({ length: 76 }, (_, i) => 24 + i), dt = T.digita(todas);
conferir('Toda altura do braço sai na corda e na casa certas', todas.every((m, i) => m < 40 ? dt[i].fora === 'g' && dt[i].f === null : m > 79 ? dt[i].fora === 'a' && alt(dt[i]) === m : !dt[i].fora && alt(dt[i]) === m && dt[i].f >= 0 && dt[i].f <= 15));
/* a mão parada alcança 5 casas: escalas de uma posição não podem fazer a mão correr */
const vao = (ms) => { const f = T.digita(ms).map((d) => d.f).filter(Boolean); return Math.max(...f) - Math.min(...f); };
let longe = []; for (let r = 45; r < 57; r++) for (const e of [[0, 3, 5, 7, 10, 12, 15, 17, 19, 22], [0, 2, 4, 5, 7, 9, 11, 12]]) { const ms = e.map((x) => x + r); if (vao(ms) > 4) longe.push(ms[0] + ': ' + casas(ms)); }
conferir('Pentatônica e escala maior, 12 tons: a mão fica numa posição', !longe.length, longe.join(' | '));
conferir('Nota fora do braço não muda o caminho das outras', casas([60, 62, 64]) === T.digita([60, 30, 62, 90, 64]).filter((d) => !d.fora).map((d) => d.s + '/' + d.f).join(' '));
conferir('Melodia vazia não quebra', T.digita([]).length === 0);

const pc = await abre({ viewport: { width: 1440, height: 900 } });
const r = await pc.evaluate(async () => {
  const q = (s) => document.querySelector('.dr-box ' + s), qa = (s) => [...document.querySelectorAll('.dr-box ' + s)], esp = (ms = 120) => __espera(ms), r = {}, ml = () => JSON.stringify(__guardado().ml);
  const ve = (el) => !!el && el.getClientRects().length > 0, nums = () => qa('.tb-n').map((e) => e.dataset.s + '/' + e.textContent).join(' '), vista = (i) => qa('.rl-vw button')[i].click();
  const poe = (l) => FrettaAPI.setMelody({ clear: 'all' }) && FrettaAPI.setMelody({ notes: l.map(([bar, step, note, length]) => ({ bar, step, note, length })) });
  poe([[1, 1, 60, 4], [1, 5, 64, 2], [1, 13, 67, 8], [2, 9, 69, 2]]); FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await esp(400);
  r.abreNoRolo = !qa('.tb-n').length && qa('.rl-no').length > 0; const antes = ml(), h0 = q('.rl-wrap').offsetHeight; vista(1); await esp();
  r.quatroNotas = qa('.tb-n').length === 4 && !qa('.rl-no, .rl-c').length && qa('.tb-s').map((e) => e.textContent).join('') === 'EBGDAE';
  r.alturasCertas = qa('.tb-n').every((e) => [0, 64, 59, 55, 50, 45, 40][e.dataset.s] + +e.textContent === +e.dataset.m);
  const cx = (e) => e.getBoundingClientRect(), col = (j) => cx(q('.rl-h[data-j="' + j + '"]')).left;
  r.naColunaDoTempo = qa('.tb-n').every((e) => Math.abs(cx(e).left - col(e.dataset.j)) < 2); r.naCorda = qa('.tb-n').every((e) => { const a = cx(e.querySelector('b')), c = cx(qa('.tb-c')[e.dataset.s - 1]); return Math.abs(a.top + a.height / 2 - c.top - c.height / 2) < 1.5; });
  const ba = cx(q('.tb-ba')), c1 = cx(qa('.tb-c')[0]), c6 = cx(qa('.tb-c')[5]); r.barraInteira = Math.abs(ba.top - c1.top) < 2 && Math.abs(ba.bottom - c6.bottom) < 2;
  r.mesmaAltura = Math.abs(q('.rl-wrap').offsetHeight - h0) <= 6 || [h0, q('.rl-wrap').offsetHeight];
  r.escondeSoEscrita = ['.rl-len', '.rl-pt', '.rl-oc', '.rl-md'].every((s) => !ve(q(s))) && ['.rl-gen', '.rl-b.play', '.lpb', '.rl-so', '.rl-tv', '.rl-fz'].every((s) => ve(q(s)));
  for (const t of ['pointerdown', 'pointerup', 'click', 'contextmenu']) { qa('.tb-n')[0].dispatchEvent(new (t[0] === 'p' ? PointerEvent : MouseEvent)(t, { bubbles: true, cancelable: true, pointerType: 'mouse', button: t === 'contextmenu' ? 2 : 0 })); q('.tb-c').dispatchEvent(new MouseEvent(t, { bubbles: true })); }
  q('.tb-n').focus(); document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); r.setaAnda = document.activeElement === qa('.tb-n')[1]; document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true })); r.soLeitura = ml() === antes;
  __sons.length = 0; qa('.tb-n')[1].click(); await esp(200); r.cliqueSoa = __sons.length > 0;
  /* cursor: a nota que soa acende, e só ela */
  q('.rl-b.play').click(); let viu = {}, ruim = 0; for (let i = 0; i < 130; i++) { await esp(30); const h = q('.rl-h.now'), on = qa('.tb-n.now'); if (on[0]) viu[on[0].dataset.k] = 1; if (on.length > 1 || h && on[0] && !(+on[0].dataset.j <= +h.dataset.j && +h.dataset.j < +on[0].dataset.j + +on[0].dataset.l)) ruim++; } r.cursor = Object.keys(viu).length >= 3 && !ruim && ve(q('.rl-ph')) || [viu, ruim]; q('.rl-b.play').click(); await esp(200); r.cursorSome = !qa('.tb-n.now').length;
  /* nota que atravessa o compasso, vista com um compasso só na tela */
  qa('.rl-vb button')[0].click(); await esp(); qa('.rl-nav button')[1].click(); await esp(); r.ligada = qa('.tb-n.lig').length === 1 && /^\(\d+\)$/.test(q('.tb-n.lig').textContent) && qa('.tb-n').length === 2 || nums(); qa('.rl-nav button')[0].click(); qa('.rl-vb button')[1].click(); await esp();
  /* gerar e desfazer continuam valendo aqui */
  const n0 = nums(); q('.rl-b.go').click(); await esp(); r.gerar = nums() !== n0; qa('.rl-lf .rl-b.ic').find((b) => b.title === 'Desfazer').click(); await esp(); r.desfazer = nums() === n0;
  vista(0); await esp(); r.voltaAoRolo = qa('.rl-no').length === 4 && !qa('.tb-n').length && !q('.tb-av').getClientRects().length && ve(q('.rl-len')) && ml() === antes;
  vista(1); q('.rl-b.pnt').click(); r.pintarNaoQuebra = true; q('.tb-c').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' })); q('.rl-b.pnt').click();
  /* fora do braço */
  poe([[1, 1, 76, 2], [1, 5, 84, 2]]); FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await esp(400); r.lembraAVista = qa('.tb-n').length === 2; r.aguda = qa('.tb-n.fora').length === 1 && q('.tb-n.fora').textContent === '20' && /1 nota passa da casa 15/.test(q('.tb-av').textContent);
  q('.tb-av button').click(); await esp(); r.trazParaOBraco = !qa('.tb-n.fora').length && !ve(q('.tb-av')) && qa('.tb-n').map((e) => e.dataset.m).join() === '64,72';
  /* o caso do Marcus: melodia três oitavas acima do braço, e só num dos compassos */
  poe([[1, 1, 60, 2], [2, 1, 100, 2], [2, 5, 103, 2], [2, 9, 106, 2]]); FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await esp(400); r.semCasaQueNaoExiste = qa('.tb-n.fora').length === 3 && qa('.tb-n').every((e) => !(+e.textContent > 24)); q('.tb-av button').click(); await esp(); r.tresOitavas = qa('.tb-n').map((e) => e.dataset.m).join() === '60,64,67,70' || qa('.tb-n').map((e) => e.dataset.m).join();
  /* gerar muitas vezes não pode subir de oitava, na tablatura nem no Rolo */
  const sobe = []; for (const v of [1, 0]) { vista(v); for (const id of ['Arpejo subindo', 'Arpejo sobe e desce', 'Tônicas dos acordes', 'Agitada', 'Riff']) { const ms = []; for (let i = 0; i < 8; i++) { qa('.rl-gen .rl-mp button').find((b) => b.textContent.startsWith(id)).click(); await esp(20); ms.push(Math.max(...Object.values(__guardado().ml).map((e) => e.m))); } if (Math.max(...ms.slice(1)) - ms[0] > 14 || v && qa('.tb-n.fora').length) sobe.push(v + id + ms); } } r.gerarNaoSobe = !sobe.length || sobe; vista(1);
  poe([[1, 1, 36, 2], [1, 5, 43, 2]]); FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await esp(400); r.grave = q('.tb-n.fora').textContent === 'C2' && /mais grave que a 6ª corda/.test(q('.tb-av').textContent) && /Trazer para o braço/.test(q('.tb-av').textContent);
  qa('.rl-lf .rl-b.del')[0].click(); await esp(); if (qa('.tb-n').length) { qa('.rl-lf .rl-b.del')[0].click(); await esp(); } r.vazio = ve(q('.tb-vz')) && !ve(q('.tb-av')) || nums();
  return r;
});
Object.keys(r).forEach((k) => conferir('Tela: ' + k, r[k] === true, r[k] === true ? '' : JSON.stringify(r[k])));
await pc.setViewportSize({ width: 900, height: 900 }); await pc.waitForTimeout(300);
conferir('Janela estreita mostra o Rolo', await pc.evaluate(() => document.querySelectorAll('.dr-box .rl-c').length > 0 && !document.querySelector('.rl-vw').getClientRects().length));
await pc.setViewportSize({ width: 1440, height: 900 }); await pc.waitForTimeout(300);
conferir('Alargar volta para a tablatura', await pc.evaluate(() => !document.querySelectorAll('.dr-box .rl-c').length && !!document.querySelector('.tb-c')));
for (const [W, H] of [[1280, 800], [1920, 1080]]) {
  const m = await abre({ viewport: { width: W, height: H } });
  const v = await m.evaluate(async () => { FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await __espera(400); const y = (s) => document.querySelector(s).getBoundingClientRect(), a = y('.rl-vw').top; document.querySelectorAll('.rl-vw button')[1].click(); await __espera(200); return { pulo: Math.round(Math.abs(y('.rl-vw').top - a)), fim: Math.round(y('.dr-box').bottom - innerHeight), lado: document.querySelector('.rl-wrap').scrollWidth - document.querySelector('.rl-wrap').clientWidth, alto: document.querySelector('.rl-wrap').scrollHeight - document.querySelector('.rl-wrap').clientHeight }; });
  conferir('Tela ' + W + ': cabe sem rolar e o seletor não sai do lugar', v.pulo <= 9 && v.fim <= 0 && v.lado <= 0 && v.alto <= 0, JSON.stringify(v));
  if (process.env.FOTOS) await m.screenshot({ path: process.env.FOTOS + '/tab-mel-' + W + '.png' });
}
const cel = await abre({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
conferir('Celular: só o Rolo, sem o seletor', await cel.evaluate(async () => { localStorage.setItem('fretta_roll', JSON.stringify({ tab: true })); FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await __espera(400); return !document.querySelector('.rl-vw').getClientRects().length && document.querySelectorAll('.dr-box .rl-c').length > 0 && document.documentElement.scrollWidth <= innerWidth; }));
await fecha();
