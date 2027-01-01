/* Menu de estilos da Bateria: índice de famílias, rolagem, busca, ouvir e escolher; computador e celular. */
import { abre, fecha } from './app-simulado.mjs';
let falhas = 0;
for (const [n, w] of [['computador', 1440], ['celular', 390]]) {
  const p = await abre(w < 500 ? { viewport: { width: w, height: 812 }, hasTouch: true, isMobile: true, semMidi: true } : { viewport: { width: w, height: 860 } });
  const r = await p.evaluate(async () => {
    const q = (s) => document.querySelector(s), qa = (s) => [...document.querySelectorAll(s)], r = {}, atual = () => (q('.mg-t [aria-current]') || { dataset: {} }).dataset.g;
    FrettaAPI.openTab({ tab: 'dru' }); await __espera(600); q('#d-pbtn').click(); await __espera(400);
    r.resto = [...q('.mega').children].map((e) => e.className + ':' + e.offsetHeight).join(' ');
    r.todos = qa('.mg-i').length >= 74 && qa('.mg-t button').reduce((a, b) => a + +b.lastChild.textContent, 0) === qa('.mg-i').length;
    r.semOutros = !qa('.mg-t button').some((b) => b.dataset.g === 'Outros') && atual() === 'Rock';
    r.larg = q('.mg-l').scrollWidth <= q('.mg-l').clientWidth && document.documentElement.scrollWidth <= innerWidth;
    qa('.mg-t button').find((b) => b.dataset.g === 'Jazz').click();
    /* a rolagem é suave e no GitHub demora mais: espera chegar, em vez de um tempo fixo */
    const pulou = () => atual() === 'Jazz' && Math.abs(qa('.mg-g').find((e) => e.dataset.g === 'Jazz').getBoundingClientRect().top - q('.mg-l').getBoundingClientRect().top) < 12;
    for (let i = 0; i < 50 && !pulou(); i++) await __espera(100);
    r.pula = pulou();
    q('.mg-l').dispatchEvent(new Event('wheel')); q('.mg-l').scrollTop = 0; await __espera(200); r.espia = atual() === 'Rock';
    const b = q('.mg-q'); b.value = 'nordeste'; b.dispatchEvent(new Event('input')); await __espera(100); r.busca = qa('.mg-i').length === 5 && atual() === 'Brasil' && qa('.mg-t button:not(:disabled)').length === 1;
    b.value = 'zzz'; b.dispatchEvent(new Event('input')); r.nada = !qa('.mg-i').length && /Nenhum/.test(q('.mg-l').textContent) && !atual();
    b.value = ''; b.dispatchEvent(new Event('input')); q('.mg-i[data-id="punk"] .ou').click(); await __espera(300); r.ouve = !!q('.mega') && q('.mg-i[data-id="punk"]').classList.contains('tc'); q('.mg-i[data-id="punk"] .ou').click(); await __espera(100);
    q('.mg-i[data-id="punk"] .pk').click(); await __espera(300); r.escolhe = !q('.mega') && /Punk/.test(q('#d-pbtn').textContent);
    q('#d-pbtn').click(); await __espera(500); r.reabre = atual() === 'Punk e metal'; q('.mg-i[data-id="xote"] .pk').click(); await __espera(300); q('#d-pbtn').click(); await __espera(500); const x = q('.mg-i.on').getBoundingClientRect(), y = q('.mg-l').getBoundingClientRect(); r.aVista = atual() === 'Brasil' && x.top >= y.top && x.bottom <= y.bottom; r.playVisivel = /255, 255, 255/.test(getComputedStyle(q('.mg-i.on .ou')).backgroundColor); return r;
  });
  console.log(n, r.resto); delete r.resto; const ruins = Object.keys(r).filter((k) => !r[k]); console.log(n, ruins.length ? 'REPROVOU ' + ruins.join() : 'ok'); falhas += ruins.length;
}
if (falhas) process.exitCode = 1; await fecha();
