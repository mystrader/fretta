/* Confere a prévia do que foi cantado (7.6): desenho, Ouvir, Oitava, Tempo, Aceitar e Descartar, com microfone simulado.
   Uso: NODE_PATH=$(npm root -g) node tools/teste-previa.mjs [pasta para as fotos]   (precisa do Playwright com o Chromium) */
import { INICIO, canta } from './voz-sintetica.mjs';
import { abre, conferir, fecha, prepara } from './app-simulado.mjs';

const FOTOS = process.argv[2], pagina = await abre();
await prepara(pagina, INICIO);
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/* 61 (Dó sustenido) está fora da escala e dos acordes */
const NOTAS = [57, 59, 61, 62, 64, 62, 60, 57], voz = Array.from(canta(NOTAS, 0.75));
await pagina.evaluate((voz) => {
  window.__voz = voz;
  window.__lojas = () => JSON.stringify(Object.entries(localStorage).sort());
  window.__pv = () => [...document.querySelectorAll('.dr-box .rl-no.pv')].map((e) => [+e.dataset.j, +e.dataset.m, +e.dataset.l]);
  window.__velhas = () => [...document.querySelectorAll('.dr-box .rl-no.old')].map((e) => [+e.dataset.j, +e.dataset.m, +e.dataset.l]);
  window.__bt = (q) => document.querySelector('.dr-box .rl-pvb ' + (/^[a-z]{2}$/.test(q) ? `[data-pv="${q}"]` : '.' + q));
  window.__desfaz = () => document.querySelector('.dr-box .rl-b[aria-label="Desfazer"]');
  window.__grava = async (v) => { __sons.length = 0; const p = GravaVoz.canta({}); await __canta(v || __voz); return p; };
}, voz);

const r1 = await pagina.evaluate(async () => {
  FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await __espera(500); /* a aba aberta é guardada logo depois */
  const lojas = __lojas(), tela = JSON.stringify(FrettaAPI.gridState()); await __grava();
  const vis = (s) => { const e = document.querySelector('.dr-box ' + s); return !!e && e.getClientRects().length > 0; };
  return { pv: __pv(), velhas: __velhas(), igual: lojas === __lojas() && tela === JSON.stringify(FrettaAPI.gridState()), barra: vis('.rl-pvb'), pronto: vis('.acts'), edicao: vis('.rl-ed'), sub: document.querySelector('.dr-box .sub').textContent, guiado: document.querySelector('.dr-box .rl-g').classList.contains('gd') };
});
if (FOTOS) await pagina.screenshot({ path: FOTOS + '/previa-claro.png' });
const oit = (d) => NOTAS.map((m, i) => [i * 4, m + d, 4]);
conferir('Notas na prévia, na oitava mais perto da região à vista', igual(r1.pv, oit(12)), JSON.stringify(r1.pv));
conferir('Nota fora da escala aparece no Guiado', r1.guiado && r1.pv.some((x) => x[1] === 73));
conferir('Melodia antiga fica atrás', igual(r1.velhas, [[0, 72, 4], [8, 76, 2], [20, 79, 3]]), JSON.stringify(r1.velhas));
conferir('Gravar não muda a melodia nem o localStorage', r1.igual);
conferir('Barra da prévia no lugar da edição e do Pronto', r1.barra && !r1.pronto && !r1.edicao, r1.sub);

const trava = await pagina.evaluate(async () => {
  const antes = JSON.stringify(FrettaAPI.gridState()), c = document.querySelector('.dr-box .rl-c[data-j="6"]'), g = c.getBoundingClientRect(), o = { bubbles: true, cancelable: true, clientX: g.left + 4, clientY: g.top + 4, pointerId: 1, pointerType: 'mouse', button: 0 };
  c.dispatchEvent(new PointerEvent('pointerdown', o)); c.dispatchEvent(new PointerEvent('pointerup', o)); c.click(); c.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  return { igual: antes === JSON.stringify(FrettaAPI.gridState()), desfazer: __desfaz().disabled };
});
conferir('Grade não se edita durante a prévia', trava.igual && trava.desfazer);

const mexe = await pagina.evaluate(async () => {
  const lojas = __lojas(), r = {};
  __bt('od').click(); r.baixo = __pv(); r.txt = document.querySelector('.pv-o').textContent; __bt('ou').click(); __bt('ou').click(); r.cima = __pv();
  while (!__bt('ou').disabled) __bt('ou').click(); r.teto = Math.max(...__pv().map((x) => x[1])); while (!__bt('od').disabled) __bt('od').click(); r.piso = Math.min(...__pv().map((x) => x[1]));
  while (document.querySelector('.pv-o').textContent !== '+1') __bt('ou').click();
  for (let i = 0; i < 9; i++) __bt('tu').click(); r.tarde = __pv(); r.tempo = document.querySelector('.pv-t').textContent;
  for (let i = 0; i < 40; i++) if (!__bt('td').disabled) __bt('td').click(); r.min = document.querySelector('.pv-t').textContent;
  while (document.querySelector('.pv-t').textContent !== '0 ms') __bt('tu').click(); r.volta = __pv(); r.igual = lojas === __lojas(); return r;
});
conferir('Oitava abaixo e acima', igual(mexe.baixo, oit(0)) && mexe.txt === '0' && igual(mexe.cima, oit(24)));
conferir('Oitava para nos limites de 24 e 108', mexe.teto <= 108 && mexe.teto > 96 && mexe.piso >= 24 && mexe.piso < 36, `${mexe.piso} a ${mexe.teto}`);
conferir('Tempo de +180 ms leva cada nota uma casa adiante', mexe.tempo === '+180 ms' && igual(mexe.tarde.map((x) => x[0]), [1, 5, 9, 13, 17, 21, 25, 29]), JSON.stringify(mexe.tarde));
conferir('Tempo para em 300 ms e volta ao que era', /300/.test(mexe.min) && igual(mexe.volta, oit(12)), mexe.min);
conferir('Oitava e Tempo não gravam nada', mexe.igual);

const ouve = await pagina.evaluate(async () => {
  const lojas = __lojas(), so = document.querySelector('.rl-so'); so.click(); __sons.length = 0; __play().click(); await __espera(6300);
  const acesa = document.querySelectorAll('.rl-no.pv.now').length, velha = document.querySelectorAll('.rl-no.old.now').length; __play().click(); so.click();
  return { ds: __sons.slice(0, 8).map((s, i, a) => i ? s.t - a[i - 1].t : 0.75), acesa, velha, igual: lojas === __lojas(), pv: __pv().length };
});
/* cantadas: uma nota por tempo; a antiga só tem três em oito tempos */
conferir('Ouvir toca a prévia, e não a melodia antiga', ouve.ds.length === 8 && ouve.ds.every((d) => Math.abs(d - 0.75) < 0.01) && ouve.acesa > 0 && !ouve.velha, `${ouve.acesa} acesa`);
conferir('Ouvir não grava nada e a prévia continua', ouve.igual && ouve.pv === 8);

const desc = await pagina.evaluate(async (antes) => {
  const lojas = __lojas(), tela = JSON.stringify(FrettaAPI.gridState()); __bt('snd2').click();
  return { igual: lojas === __lojas() && tela === JSON.stringify(FrettaAPI.gridState()), pv: __pv().length, notas: document.querySelectorAll('.dr-box .rl-no').length, barra: document.querySelector('.rl-pvb').getClientRects().length };
});
conferir('Descartar: tudo como antes', desc.igual && !desc.pv && desc.notas === 3 && !desc.barra);

const aceita = await pagina.evaluate(async () => {
  const antes = JSON.stringify(__guardado().ml), bt = __desfaz(), des0 = bt.disabled; await __grava(); __bt('go2').click();
  const ml = __guardado().ml, pv = __pv().length; let n = 0; while (!__desfaz().disabled && n < 5) { __desfaz().click(); n++; if (JSON.stringify(__guardado().ml) === antes) break; }
  return { ml, n, des0, pv, volta: JSON.stringify(__guardado().ml) === antes, fim: __desfaz().disabled };
});
conferir('Aceitar troca os compassos gravados', igual(aceita.ml, Object.fromEntries(oit(12).map(([k, m, l]) => [k, { m, l }]))) && !aceita.pv, JSON.stringify(aceita.ml));
conferir('Aceitar vale um Desfazer só', aceita.des0 && aceita.n === 1 && aceita.volta && aceita.fim, `${aceita.n} desfazer`);

const sai = await pagina.evaluate(async () => {
  const r = {}, lojas = __lojas(); await __grava(); document.querySelector('.dr-box [aria-label="Próximos compassos"]').click(); r.nav = !__pv().length && lojas === __lojas();
  FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); await __grava(); document.querySelector('.dr-box .dx-x').click(); FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); r.fecha = !__pv().length && lojas === __lojas();
  await __grava(new Array(4800).fill(0)); r.nada = document.querySelector('.dr-box .sub').textContent; r.semBarra = !document.querySelector('.rl-pvb').getClientRects().length; return r;
});
conferir('Mudar de compasso descarta', sai.nav); conferir('Fechar a janela descarta', sai.fecha);
conferir('Nenhuma nota: avisa e sugere cantar mais perto', /Nenhuma nota/.test(sai.nada) && /perto/.test(sai.nada) && sai.semBarra, sai.nada);

/* loop no compasso 2, com uma nota antiga que entra nele */
const loop = await pagina.evaluate(async (v) => {
  FrettaAPI.setMelody({ notes: [{ bar: 1, step: 13, note: 74, length: 8 }] }); FrettaAPI.setLoop({ from: 2, to: 2, on: true }); FrettaAPI.openPanel({ panel: 'melodia', bar: 1 });
  await __grava(v); const pv = __pv(); __bt('go2').click(); return { pv, ml: __guardado().ml };
}, Array.from(canta([57, 60, 64, 62], 0.75)));
conferir('No loop, só o trecho muda; a nota anterior para onde ele começa', igual(loop.ml, { 0: { m: 72, l: 4 }, 8: { m: 76, l: 2 }, 12: { m: 74, l: 4 }, 16: { m: 69, l: 4 }, 20: { m: 72, l: 4 }, 24: { m: 76, l: 4 }, 28: { m: 74, l: 4 } }), JSON.stringify(loop.ml));

if (FOTOS) {
  const cel = await abre({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, colorScheme: 'dark' });
  await prepara(cel, INICIO);
  await cel.evaluate(async (v) => { document.documentElement.dataset.theme = 'dark'; FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); const p = GravaVoz.canta({}); await __canta(v); await p; }, voz);
  await cel.waitForTimeout(500); await cel.screenshot({ path: FOTOS + '/previa-celular.png' });
}
await fecha();
