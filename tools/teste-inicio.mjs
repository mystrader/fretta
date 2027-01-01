/* Início: abre primeiro, continua de onde parou, primeiro acesso, braço que toca, cartões, busca e o Plano sem o que mudou de lugar. FOTOS=<pasta> guarda as telas. */
import { abre, conferir, fecha } from './app-simulado.mjs';
const dia = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
const PLANO = { id: 'mod', done: { mod: [0] }, cur: { mod: 1 }, mine: { ids: [], min: 20 }, g: { days: [dia(2), dia(1), dia(0)], ach: { first: 1, s3: 1 }, steps: 1, plans: 0 }, notes: {} };
for (const [nome, o] of [['computador', { viewport: { width: 1440, height: 900 } }], ['1280', { viewport: { width: 1280, height: 800 } }], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) {
  const p = await abre(o), cel = nome === 'celular', c = (n, v, d) => conferir(nome + ': ' + n, v, JSON.stringify(d));
  const foto = async (n) => { if (process.env.FOTOS) { await p.waitForTimeout(700); await p.screenshot({ path: `${process.env.FOTOS}/inicio-${nome}-${n}.png`, fullPage: true }); } };
  let r = await p.evaluate(() => ({ aba: document.body.dataset.tab, t: document.querySelector('.hm-tt').textContent, niv: [...document.querySelectorAll('.hm-nv')].map((b) => b.dataset.lv).join(), dias: document.getElementById('hm-dias').hidden, br: document.getElementById('hm-bt').textContent, cabe: document.documentElement.scrollWidth <= innerWidth, abas: document.querySelector('.tabs').scrollWidth - document.querySelector('.tabs').clientWidth }));
  c('primeiro acesso abre no Início, com um plano por nível e sem dias zerados', r.aba === 'home' && /começar/.test(r.t) && r.niv === '1,2,3' && r.dias && /pentatônica menor/.test(r.br) && r.cabe, r);
  if (!cel) c('todas as abas cabem na linha', r.abas <= 0, r.abas);
  await foto('novo');
  r = await p.evaluate(async () => { document.querySelector('.hm-nv[data-lv="1"]').click(); await __espera(100); const a = document.body.dataset.tab, v = !document.getElementById('pl-road').hidden; document.getElementById('tab-home').click(); return { a, v, t: document.querySelector('.hm-tt').textContent }; });
  c('escolher o nível abre o roteiro e o Início passa a continuar', r.a === 'plan' && r.v && /continue/.test(r.t), r);
  /* toda etapa de todo plano monta um braço, sem mexer no que está nas outras abas */
  r = await p.evaluate(() => { const ids = ['mel', 'cad', 'ouv', 'har', 'nt', 'caged', 'acm', 'pent', 'bat', 'inv', 'mod', 'arp', 'prg', 'hrm', 'mha', 'iivi', 'drop', 'swing'], ruins = [], tit = {}, k = () => document.querySelectorAll('.hm-k i:not(.v)').length, marca = () => ['g-sroot', 'g-root', 'g-aroot', 'g-kroot'].map((g) => { const b = document.querySelector('#' + g + ' .b[aria-pressed="true"]'); return b && b.dataset.id; }).join(); const antes = marca();
    for (const id of ids) { Plan.abre(id); FrettaAba('home'); const a = Plan.inicio().agora; tit[id] = document.getElementById('hm-bt').textContent; if (!a || k() < 3) ruins.push(id); } return { ruins, tit, igual: marca() === antes }; });
  c('todo plano monta o braço e não muda as outras abas', !r.ruins.length && r.igual, r);
  if (nome === 'computador') console.log(r.tit);
  await p.evaluate((P) => localStorage.setItem('fretta.plan', JSON.stringify(P)), PLANO); await p.reload(); await p.waitForFunction(() => window.Inicio && window.Tun && !document.getElementById('boot'), null, { timeout: 20000 });
  await p.evaluate(() => { window.__espera = (ms) => new Promise((ok) => setTimeout(ok, ms)); });
  r = await p.evaluate(() => ({ t: document.getElementById('hm-txt').textContent, d: document.getElementById('hm-dias').textContent, on: document.querySelectorAll('#hm-dias .dd.on').length, br: document.getElementById('hm-bt').textContent, notas: [...document.querySelectorAll('.hm-k i:not(.v)')].map((i) => i.parentNode.dataset.s + i.parentNode.dataset.f).join(' ') }));
  c('quem estuda vê etapa 2 de 9, minutos e 3 dias', /Etapa 2 de 9: Menor natural/.test(r.t) && /Continuar, 6 min/.test(r.t) && /3 dias/.test(r.d) && /Mais 4 dias/.test(r.d) && r.on === 3, r);
  c('braço: Lá menor natural em 3 notas por corda, da casa 5', /A menor natural/.test(r.br) && r.notas === '17 18 110 26 28 210 35 37 39 45 47 49 55 57 58 65 67 68', r);
  await foto('estuda');
  r = await p.evaluate(async () => { __sons.length = 0; document.querySelector('.hm-k[data-s="6"][data-f="5"]').click(); for (let i = 0; i < 60 && !document.querySelector('.hm-k.som'); i++) await __espera(100); const s = document.querySelector('.hm-k.som'); const a = { s: s && s.dataset.s + s.dataset.f, sons: __sons.length, nome: document.querySelector('.hm-k[data-s="6"][data-f="5"]').getAttribute('aria-label') }; await __espera(1100); a.apaga = !document.querySelector('.hm-k.som'); return a; });
  c('clicar na casa toca, acende e apaga', r.s === '65' && r.sons > 0 && r.apaga && r.nome === 'Lá, corda 6, casa 5', r);
  r = await p.evaluate(async () => { __sons.length = 0; const b = document.getElementById('hm-play'), v = new Set(); b.click(); for (let i = 0; i < 150; i++) { await __espera(50); const s = document.querySelector('.hm-k.som'); if (s) v.add(s.dataset.s + s.dataset.f); if (b.textContent === 'Ouvir a escala' && v.size) break; } return { n: v.size, sons: __sons.length, fim: b.textContent }; });
  c('Ouvir a escala percorre as 18 notas e para sozinho', r.n === 18 && r.fim === 'Ouvir a escala', r);
  r = await p.evaluate(async () => { const b = document.getElementById('hm-play'); b.click(); await __espera(600); const on = b.textContent; document.getElementById('tab-chords').click(); await __espera(500); const aba = document.body.dataset.tab; document.getElementById('tab-home').click(); return { on, aba, off: b.textContent, som: !!document.querySelector('.hm-k.som') }; });
  c('trocar de aba para o som', r.on === 'Parar' && r.aba === 'chords' && r.off === 'Ouvir a escala' && !r.som, r);
  r = await p.evaluate(async () => { const e = []; for (const b of document.querySelectorAll('#panel-home [data-ir]')) { b.click(); await __espera(60); if (document.body.dataset.tab !== b.dataset.ir || scrollY) e.push(b.dataset.ir); document.getElementById('tab-home').click(); } return { e, n: document.querySelectorAll('#panel-home [data-ir]').length }; });
  c('os 17 cartões abrem a aba certa, no topo', !r.e.length && r.n === 17, r);
  r = await p.evaluate(async () => { const q = document.getElementById('pl-q'), b = (t) => { q.value = t; q.dispatchEvent(new Event('input')); }; b('pentatonica'); const a = { n: document.querySelectorAll('.pl-hit').length, some: document.getElementById('hm-hero').getClientRects().length === 0 }; document.querySelector('.pl-hit').click(); await __espera(80); a.aba = document.body.dataset.tab; document.getElementById('tab-home').click(); b(''); a.volta = document.getElementById('hm-hero').getClientRects().length > 0; return a; });
  c('a busca acha, abre o roteiro e volta ao limpar', r.n > 1 && r.some && r.aba !== 'home' && r.volta, r);
  r = await p.evaluate(async () => { [...document.querySelectorAll('.hm-ac .b')][0].click(); await __espera(100); const a = document.body.dataset.tab; document.getElementById('tab-plan').click(); await __espera(50); return { a, busca: !!document.querySelector('#panel-plan #pl-q'), dias: !!document.querySelector('#pl-g .pl-wk'), con: document.querySelectorAll('#pl-g .pl-m').length, cards: document.querySelectorAll('#pl-cards .pl-card').length, cont: !document.getElementById('pl-cont').hidden }; });
  c('Continuar abre Escalas; o Plano fica com planos e conquistas', r.a === 'scales' && !r.busca && !r.dias && r.con === 11 && r.cards >= 18 && r.cont, r);
  await foto('plano');
  if (cel) { r = await p.evaluate(() => [...document.querySelectorAll('.mdock > button')].map((b) => b.textContent).join()); c('menu de baixo', r === 'Início,Acordes,Escalas,Mais', r); }
  await p.close();
}
await fecha();
