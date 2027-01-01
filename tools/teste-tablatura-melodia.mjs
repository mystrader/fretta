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
  r.abreNoRolo = !qa('.tb-n').length && qa('.rl-no').length > 0; const antes = ml(), alt = () => document.querySelector('.dr-box').offsetHeight, h0 = alt(); vista(1); await esp();
  r.quatroNotas = qa('.tb-n').length === 4 && !qa('.rl-no, .rl-c').length && qa('.tb-s').map((e) => e.textContent).join('') === 'EBGDAE';
  r.alturasCertas = qa('.tb-n').every((e) => [0, 64, 59, 55, 50, 45, 40][e.dataset.s] + +e.textContent === +e.dataset.m);
  const cx = (e) => e.getBoundingClientRect(), col = (j) => cx(q('.rl-h[data-j="' + j + '"]')).left;
  r.naColunaDoTempo = qa('.tb-n').every((e) => Math.abs(cx(e).left - col(e.dataset.j)) < 2); r.naCorda = qa('.tb-n').every((e) => { const a = cx(e.querySelector('b')), c = cx(qa('.tb-c')[e.dataset.s - 1]); return Math.abs(a.top + a.height / 2 - c.top - c.height / 2) < 1.5; });
  const ba = cx(q('.tb-ba')), c1 = cx(qa('.tb-c')[0]), c6 = cx(qa('.tb-c')[5]); r.barraInteira = Math.abs(ba.top - c1.top) < 2 && Math.abs(ba.bottom - c6.bottom) < 2;
  r.mesmaAltura = Math.abs(alt() - h0) <= 10 || [h0, alt()];
  r.escondeSoDoRolo = ['.rl-pt', '.rl-oc', '.rl-md'].every((s) => !ve(q(s))) && ['.rl-len', '.rl-gen', '.rl-b.play', '.lpb', '.rl-so', '.rl-tv', '.rl-fz'].every((s) => ve(q(s)));
  r.soOlharNaoMuda = ml() === antes;
  __sons.length = 0; qa('.tb-n')[1].click(); await esp(200); r.cliqueSoa = __sons.length > 0;
  /* cursor: a nota que soa acende, e só ela */
  q('.rl-b.play').click(); let viu = {}, ruim = 0; for (let i = 0; i < 130; i++) { await esp(30); const h = q('.rl-h.now'), on = qa('.tb-n.now'); if (on[0]) viu[on[0].dataset.k] = 1; if (on.length > 1 || h && on[0] && !(+on[0].dataset.j <= +h.dataset.j && +h.dataset.j < +on[0].dataset.j + +on[0].dataset.l)) ruim++; } r.cursor = Object.keys(viu).length >= 3 && !ruim && ve(q('.rl-ph')) || [viu, ruim]; q('.rl-b.play').click(); await esp(200); r.cursorSome = !qa('.tb-n.now').length;
  /* nota que atravessa o compasso, vista com um compasso só na tela */
  qa('.rl-vb button')[0].click(); await esp(); qa('.rl-nav button')[1].click(); await esp(); r.ligada = qa('.tb-n.lig').length === 1 && /^\(\d+\)$/.test(q('.tb-n.lig').textContent) && qa('.tb-n').length === 2 || nums(); qa('.rl-nav button')[0].click(); qa('.rl-vb button')[1].click(); await esp();
  /* gerar e desfazer continuam valendo aqui */
  const n0 = nums(); q('.rl-b.go').click(); await esp(); r.gerar = nums() !== n0; qa('.rl-lf .rl-b.ic').find((b) => b.title === 'Desfazer').click(); await esp(); r.desfazer = nums() === n0;
  vista(0); await esp(); r.voltaAoRolo = qa('.rl-no').length === 4 && !qa('.tb-n').length && !q('.tb-av').getClientRects().length && ve(q('.rl-len')) && ve(q('.rl-md')) && ml() === antes;
  q('.rl-b.pnt').click(); vista(1); await esp();
  /* fora do braço */
  poe([[1, 1, 76, 2], [1, 5, 84, 2]]); FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await esp(400); r.lembraAVista = qa('.tb-n').length === 2; r.aguda = qa('.tb-n.fora').length === 1 && q('.tb-n.fora').textContent === '20' && /1 nota passa da casa 15/.test(q('.tb-av').textContent);
  q('.tb-av button').click(); await esp(); r.trazParaOBraco = !qa('.tb-n.fora').length && !ve(q('.tb-av')) && qa('.tb-n').map((e) => e.dataset.m).join() === '64,72';
  /* o caso do Marcus: melodia três oitavas acima do braço, e só num dos compassos */
  poe([[1, 1, 60, 2], [2, 1, 100, 2], [2, 5, 103, 2], [2, 9, 106, 2]]); FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await esp(400); r.semCasaQueNaoExiste = qa('.tb-n.fora').length === 3 && qa('.tb-n').every((e) => !(+e.textContent > 24)); q('.tb-av button').click(); await esp(); r.tresOitavas = qa('.tb-n').map((e) => e.dataset.m).join() === '60,64,67,70' || qa('.tb-n').map((e) => e.dataset.m).join();
  /* gerar muitas vezes não pode subir de oitava, na tablatura nem no Rolo */
  const sobe = []; for (const v of [1, 0]) { vista(v); for (const id of ['Arpejo subindo', 'Arpejo sobe e desce', 'Tônicas dos acordes', 'Agitada', 'Riff']) { const ms = []; for (let i = 0; i < 8; i++) { qa('.rl-gen .rl-mp button').find((b) => b.textContent.startsWith(id)).click(); await esp(20); ms.push(Math.max(...Object.values(__guardado().ml).map((e) => e.m))); } if (Math.max(...ms.slice(1)) - ms[0] > 14 || v && qa('.tb-n.fora').length) sobe.push(v + id + ms); } } r.gerarNaoSobe = !sobe.length || sobe; vista(1);
  poe([[1, 1, 36, 2], [1, 5, 43, 2]]); FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await esp(400); r.grave = q('.tb-n.fora').textContent === 'C2' && /mais grave que a 6ª corda/.test(q('.tb-av').textContent) && /Trazer para o braço/.test(q('.tb-av').textContent);
  qa('.rl-lf .rl-b.del')[0].click(); await esp(); if (qa('.tb-n').length) { qa('.rl-lf .rl-b.del')[0].click(); await esp(); } r.vazio = !qa('.tb-n').length && ve(q('.tb-cu')) && !ve(q('.tb-av')) || nums();
  return r;
});
Object.keys(r).forEach((k) => conferir('Tela: ' + k, r[k] === true, r[k] === true ? '' : JSON.stringify(r[k])));
/* escrever: teclado e mouse de verdade. O Pintar do Rolo ficou ligado de propósito: aqui não pode valer */
const ml = () => pc.evaluate(() => { const o = __guardado().ml; return Object.keys(o).map((k) => k + ':' + o[k].m + '/' + o[k].l + (o[k].c ? '@' + o[k].c : '')).join(' '); });
const cel0 = (j, s) => pc.evaluate(([j, s]) => { const h = document.querySelector('.rl-h[data-j="' + j + '"]').getBoundingClientRect(), c = document.querySelectorAll('.tb-c')[s - 1].getBoundingClientRect(); return [h.left + 14, c.top]; }, [j, s]);
const K = (...ks) => ks.reduce((p, k) => p.then(() => pc.keyboard.press(k)), Promise.resolve()), pausa = () => pc.waitForTimeout(950), vale = async (nome, certo) => { const v = await ml(); conferir('Escrever: ' + nome, v === certo, v === certo ? '' : v + ' | esperado ' + certo); };
await pc.mouse.click(...await cel0(0, 3)); await K('5'); await vale('clicar na 3ª corda e digitar 5', '0:60/1@305');
await pausa(); await K('1', '2'); await vale('1 e 2 seguidos viram casa 12, no lugar da 5', '0:67/1@312');
await K('ArrowRight', 'ArrowRight', 'ArrowUp', '8'); await vale('setas andam no tempo e na corda', '0:67/1@312 2:67/1@208');
await pausa(); await K('Shift+ArrowRight', 'Shift+ArrowRight'); await vale('Shift e seta esticam', '0:67/1@312 2:67/3@208');
await K('Enter', '2', '5'); await vale('Enter vai para depois da nota; 25 não existe e vale o 5', '0:67/1@312 2:67/3@208 5:64/1@205');
await pausa(); await K('Alt+ArrowDown'); await vale('Alt e seta: mesma altura na corda de baixo', '0:67/1@312 2:67/3@208 5:64/1@309');
await pc.click('.dr-box .rl-len button:nth-child(3)'); await vale('Longa muda a nota do cursor', '0:67/1@312 2:67/3@208 5:64/4@309');
{ const [x, y] = await cel0(2, 2), [u, v] = await cel0(10, 1); await pc.mouse.move(x, y); await pc.mouse.down(); await pc.mouse.move(x + 40, y, { steps: 3 }); await pc.mouse.move(u, v, { steps: 6 }); await pc.mouse.up(); } await vale('arrastar muda o tempo e a corda, não a altura', '0:67/1@312 5:64/4@309 10:67/3@103');
await pc.click('.rl-lf .rl-b.ic[title="Desfazer"]'); await vale('Desfazer volta o arrasto, com as cordas', '0:67/1@312 2:67/3@208 5:64/4@309');
await pc.mouse.click(...await cel0(0, 3), { button: 'right' }); await vale('botão direito apaga', '2:67/3@208 5:64/4@309');
await pc.mouse.click(...await cel0(5, 3)); await K('Delete'); await vale('Delete apaga a do cursor', '2:67/3@208');
await pc.mouse.click(...await cel0(4, 6)); await K('0'); await vale('corda solta, no meio de outra nota: a de antes encurta ao soar', '2:67/3@208 4:40/4@600');
{ const l = await pc.evaluate(() => document.querySelector('.tb-n[data-j="2"]').dataset.l); conferir('Escrever: a nota anterior acaba onde a nova começa', l === '2', l); }
await pc.mouse.click(...await cel0(31, 1)); await K('ArrowRight'); conferir('Escrever: passar do fim abre os compassos seguintes', await pc.evaluate(() => /^3 a 4/.test(document.querySelector('.rl-nav .rl-t').textContent) && document.activeElement.classList.contains('tb-cu'))); await K('ArrowLeft'); await pc.waitForTimeout(100);
conferir('Escrever: voltar pela seta cai no fim dos anteriores', await pc.evaluate(() => /^1 a 2/.test(document.querySelector('.rl-nav .rl-t').textContent) && document.querySelector('.tb-cu').style.gridColumnStart === '33'));
await pc.click('.rl-vw button:first-of-type'); conferir('Escrever: aparece no Rolo', await pc.evaluate(() => [...document.querySelectorAll('.rl-no')].some((e) => e.dataset.m === '40')));
await pc.focus('.rl-no[data-m="40"]'); await K('ArrowUp'); await pc.click('.rl-vw button:last-of-type'); conferir('Mudar a altura no Rolo solta a corda escolhida, sem erro', await pc.evaluate(() => { const e = document.querySelector('.tb-n[data-j="4"]'); return +e.dataset.m > 40 && [0, 64, 59, 55, 50, 45, 40][e.dataset.s] + +e.textContent === +e.dataset.m; }));
{ const v = await ml(); await pc.reload(); await pc.waitForFunction(() => window.FrettaAPI && !document.getElementById('boot'), null, { timeout: 20000 }).catch(() => {}); const d = await pc.evaluate(() => { FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); return [...document.querySelectorAll('.tb-n')].map((e) => e.dataset.s + '/' + e.textContent).join(' '); }); conferir('Recarregar a página mantém as cordas', /^2\/8/.test(d) && v.includes('@208'), d + ' | ' + v); }
/* o menu Gerar com a barra quebrada */
for (const W of [1000, 1100, 1440]) { const m = await abre({ viewport: { width: W, height: 900 } }); await m.evaluate(async () => { FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await __espera(300); document.querySelector('.rl-gen summary').click(); await __espera(200); }); const v = await m.evaluate(() => { const a = document.querySelector('.rl-gen .rl-mp').getBoundingClientRect(), b = document.querySelector('.dr-box').getBoundingClientRect(); return [Math.round(a.left - b.left), Math.round(b.right - a.right)]; }); conferir('Menu Gerar inteiro a ' + W + ' px', v.every((x) => x >= 0), v.join()); }
await pc.setViewportSize({ width: 900, height: 900 }); await pc.waitForTimeout(300);
conferir('Janela estreita mostra o Rolo', await pc.evaluate(() => document.querySelectorAll('.dr-box .rl-c').length > 0 && !document.querySelector('.rl-vw').getClientRects().length));
await pc.setViewportSize({ width: 1440, height: 900 }); await pc.waitForTimeout(300);
conferir('Alargar volta para a tablatura', await pc.evaluate(() => !document.querySelectorAll('.dr-box .rl-c').length && !!document.querySelector('.tb-c')));
for (const [W, H] of [[1280, 800], [1920, 1080]]) {
  const m = await abre({ viewport: { width: W, height: H } });
  const v = await m.evaluate(async () => { FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await __espera(1000); /* a janela entra deslizando */ const y = (s) => document.querySelector(s).getBoundingClientRect(), a = y('.rl-vw').top; document.querySelectorAll('.rl-vw button')[1].click(); await __espera(200); return { pulo: Math.round(Math.abs(y('.rl-vw').top - a)), fim: Math.round(y('.dr-box').bottom - innerHeight), lado: document.querySelector('.rl-wrap').scrollWidth - document.querySelector('.rl-wrap').clientWidth, alto: document.querySelector('.rl-wrap').scrollHeight - document.querySelector('.rl-wrap').clientHeight }; });
  conferir('Tela ' + W + ': cabe sem rolar e o seletor não sai do lugar', v.pulo <= 9 && v.fim <= 0 && v.lado <= 0 && v.alto <= 0, JSON.stringify(v));
  if (process.env.FOTOS) await m.screenshot({ path: process.env.FOTOS + '/tab-mel-' + W + '.png' });
}
const cel = await abre({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
conferir('Celular: só o Rolo, sem o seletor', await cel.evaluate(async () => { localStorage.setItem('fretta_roll', JSON.stringify({ tab: true })); FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await __espera(400); return !document.querySelector('.rl-vw').getClientRects().length && document.querySelectorAll('.dr-box .rl-c').length > 0 && document.documentElement.scrollWidth <= innerWidth; }));
await fecha();
