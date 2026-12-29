/* Confere o botão Gravar (7.7): escolha entre teclado MIDI e voz, fone, atraso, contagem no botão, e o celular sem Web MIDI.
   Uso: NODE_PATH=$(npm root -g) node tools/teste-gravar.mjs [pasta para as fotos]   (precisa do Playwright com o Chromium) */
import { INICIO, canta } from './voz-sintetica.mjs';
import { abre, conferir, fecha, prepara } from './app-simulado.mjs';

const FOTOS = process.argv[2], voz = Array.from(canta([57, 60, 64, 62, 60, 62, 64, 57], 0.75));
const arma = (p) => p.evaluate((voz) => {
  window.__voz = voz; window.__rec = () => document.querySelector('.dr-box .rl-b.rec'); window.__q = (s) => document.querySelector('.dr-box ' + s);
  window.__ve = (s) => { const e = __q(s); return !!e && e.getClientRects().length > 0; }; window.__sub = () => __q('.sub').textContent; window.__pref = () => JSON.parse(localStorage.getItem('fretta_voz') || '{}');
}, voz);
const pagina = await abre(); await prepara(pagina, INICIO); await arma(pagina);

const ini = await pagina.evaluate(async () => {
  FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); const r = { midi: __rec().title, vz: __ve('.rc-vz') }; __q('.rl-rc summary').click(); r.op = [...document.querySelectorAll('.dr-box [data-en]')].map((e) => e.dataset.en + ':' + e.getAttribute('aria-checked')).join();
  __q('[data-en="voz"]').click(); r.voz = __rec().title; r.menu = __ve('.rc-vz'); r.sub = __sub(); r.pref = __pref(); return r;
});
if (FOTOS) await pagina.waitForTimeout(500);
if (FOTOS) await pagina.screenshot({ path: FOTOS + '/gravar-menu-claro.png' });
conferir('Começa em MIDI, com as duas opções', /MIDI/.test(ini.midi) && !ini.vz && ini.op === 'midi:true,voz:false', ini.op);
conferir('Escolher Voz mostra fone, atraso e a orientação, e fica guardado', /microfone/.test(ini.voz) && ini.menu && /lá ou tá/.test(ini.sub) && ini.pref.entrada === 'voz', ini.sub);

const med = await pagina.evaluate(async () => {
  const sw = __q('.rc-vz .swi'); sw.click(); getComputedStyle(sw).backgroundColor; await Promise.all(sw.getAnimations().map((a) => a.finished)); const fone = sw.getAttribute('aria-checked') + getComputedStyle(sw).backgroundColor; const r = { fone, pf: __pref().fone };
  if (!window.__ctx) { FrettaAPI.play(); FrettaAPI.stop(); } __volta.delayTime.value = 0.1; __vol.gain.value = 0.05; await __espera(300);
  [...document.querySelectorAll('.rc-vz button')].pop().click(); r.durante = __sub(); while (/Ouvindo/.test(__sub())) await __espera(50); r.depois = __sub(); r.pref = __pref(); __vol.gain.value = 0; return r;
});
conferir('Estou de fone liga e fica guardado', med.fone === 'truergb(27, 127, 69)' && med.pf === true, `${med.fone} ${med.pf}`);
conferir('Acertar atraso: orienta, mede e guarda sem perder as escolhas', /Ouvindo/.test(med.durante) && /acertado: 1[0-3]\d ms/.test(med.depois) && !!med.pref.atraso && med.pref.entrada === 'voz' && med.pref.fone === true, med.depois);

const grava = await pagina.evaluate(async () => {
  FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); __volta.delayTime.value = 0; const vistos = [], fases = {}, olho = setInterval(() => { const t = __rec().textContent; if (vistos.at(-1) !== t) vistos.push(t); fases[t] = __rec().querySelector('svg').innerHTML; }, 15);
  __sons.length = 0; __rec().click(); await __canta(__voz); while (!__ve('.rl-pvb')) await __espera(50); clearInterval(olho);
  const r = { vistos, fases, banda: __sons.filter((s) => !s.clique).length, n: document.querySelectorAll('.rl-no.pv').length, livre: __solta(), botao: __rec().textContent, grv: __q('').classList?.contains('grv') }; __q('.pv-ac .go2').click(); r.ml = Object.keys(__guardado().ml).length; return r;
}).catch((e) => ({ erro: e.message, vistos: [] }));
conferir('Botão mostra o tom, a contagem, a gravação e a análise', grava.vistos.join() === 'Gravar,Ouça o tom,1,2,3,4,Gravando,Um instante,Gravar' || grava.vistos.join() === 'Ouça o tom,1,2,3,4,Gravando,Um instante,Gravar', grava.vistos.join(' > ') + (grava.erro || ''));
const f = grava.fases || {};
conferir('Tom e análise têm ícone próprio, diferente do ponto de gravar', !!f['Ouça o tom'] && new Set([f['Gravar'], f['Ouça o tom'], f['Um instante']]).size === 3 && f['Gravando'] === f['Gravar']);
conferir('Do botão à prévia e ao Aceitar, com a banda no fone', grava.n === 8 && grava.banda > 10 && grava.livre && grava.ml === 8, `${grava.n} notas, ${grava.banda} sons da banda`);

const para = await pagina.evaluate(async () => {
  const r = {}, antes = JSON.stringify(__guardado()); __sons.length = 0; __rec().click(); await __clique1(); await __espera(3500); if (true) r.on = __rec().title; __rec().click(); await __espera(300); r.meio = __rec().textContent + '|' + __rec().getAttribute('aria-pressed') + '|' + __solta() + '|' + __toca();
  [...document.querySelectorAll('.rc-vz button')].pop().click(); await __espera(900); __q('.dx-x').click(); await __espera(300); r.med = __solta(); r.igual = antes === JSON.stringify(__guardado());
  FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); r.lembra = __rec().title;
  navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('x', 'NotAllowedError'); }; __rec().click(); await __espera(300); r.erro = __sub(); r.erroBt = __rec().textContent; navigator.mediaDevices.getUserMedia = __getUserMedia; return r;
});
conferir('Clicar em Gravando para e solta o microfone', para.on === 'Parar de gravar' && para.meio === 'Gravar|false|true|false', para.meio);
conferir('Fechar durante o Acertar atraso solta o microfone', para.med && para.igual);
conferir('Lembra a voz ao abrir de novo', /microfone/.test(para.lembra));
conferir('Microfone bloqueado: avisa na janela', /bloqueado/.test(para.erro) && para.erroBt === 'Gravar', para.erro);

const baixo = await pagina.evaluate(() => { FrettaAPI.openPanel({ panel: 'baixo', bar: 1 }); return { t: __rec().title, menu: !!__q('.rl-rc'), ve: __ve('.rl-b.rec') }; });
conferir('No baixo o botão fica como era, só MIDI', /MIDI/.test(baixo.t) && !baixo.menu && baixo.ve, baixo.t);
await pagina.evaluate(() => { FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); __q('.rl-rc summary').click(); __q('[data-en="midi"]').click(); });
conferir('Voltar para MIDI', await pagina.evaluate(() => /MIDI/.test(__rec().title) && __pref().entrada === 'midi' && !!__pref().atraso));

/* celular sem Web MIDI */
const cel = await abre({ semMidi: true, viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true }); await prepara(cel, INICIO); await arma(cel);
const c1 = await cel.evaluate(async () => {
  document.documentElement.dataset.theme = 'dark'; FrettaAPI.openPanel({ panel: 'baixo', bar: 1 }); const r = { baixo: __ve('.rl-b.rec') }; FrettaAPI.openPanel({ panel: 'melodia', bar: 1 }); r.mel = __ve('.rl-b.rec'); r.t = __rec().title;
  __q('.rl-rc summary').click(); r.op = [...document.querySelectorAll('.dr-box [data-en]')].map((e) => e.dataset.en).join(); await __espera(400); const m = __q('.rl-rc .rl-mp').getBoundingClientRect(); r.cabe = m.left >= 0 && m.right <= innerWidth; r.onde = [m.left, m.right, innerWidth]; return r;
});
if (FOTOS) { await cel.screenshot({ path: FOTOS + '/gravar-menu-celular.png' }); await cel.evaluate(() => __q('.rl-rc summary').click()); await cel.screenshot({ path: FOTOS + '/gravar-celular.png' }); await cel.evaluate(() => __q('.rl-rc summary').click()); }
conferir('Sem Web MIDI: voz na melodia, nada no baixo', !c1.baixo && c1.mel && /microfone/.test(c1.t) && c1.op === 'voz', JSON.stringify(c1));
conferir('Menu cabe na tela do celular', c1.cabe);
const c2 = await cel.evaluate(async () => {
  __q('.rl-rc summary').click(); __sons.length = 0; __rec().click(); await __canta(__voz); await __espera(300); const conta = __rec().textContent; while (!__ve('.rl-pvb')) await __espera(50); await __espera(300);
  const bs = [...document.querySelectorAll('.dr-box .rl-pvb button, .dr-box .rl-rc > .rl-b, .dr-box .rl-rc summary, .dr-box .rl-b.play')].map((e) => { const q = e.getBoundingClientRect(); return [Math.round(q.width), Math.round(q.height), q.left >= 0 && q.right <= innerWidth && q.bottom <= innerHeight]; });
  const a = __q('.pv-ac .snd2').getBoundingClientRect(), b = __q('.pv-ac .go2').getBoundingClientRect();
  return { conta, bs, lado: Math.abs(a.top - b.top) < 1, rola: document.documentElement.scrollWidth > innerWidth || __q('.rl-pvb').scrollWidth > __q('.rl-pvb').clientWidth };
});
const ic = await cel.evaluate(() => {
  const h = (e) => e && e.innerHTML, t = [...document.querySelectorAll('.dr-box [data-pv^="t"] svg')].map(h), nav = [...document.querySelectorAll('.dr-box .rl-nav svg')].map(h);
  const rel = __q('.pv-l svg'); __q('.pv-ac .snd2').click(); const aj = __q('.rl-m.m1 > summary svg'), sm = __q('.rl-m.m1 > summary');
  return { tempo: t.length === 2 && !t.some((x) => nav.includes(x)), rel: !!rel, aj: !!aj && aj.getClientRects().length > 0 && sm.scrollWidth <= sm.clientWidth, rola: document.documentElement.scrollWidth > innerWidth };
});
conferir('Tempo usa menos e mais, não as setas de compasso, com relógio no rótulo', ic.tempo && ic.rel);
conferir('Celular: Ajustar mostra o ícone sem estourar', ic.aj && !ic.rola, JSON.stringify(ic));
conferir('Celular: contagem aparece no botão', /^[1-4]$/.test(c2.conta), c2.conta);
conferir('Celular: alvos de 44 px, tudo à vista e sem rolagem lateral', c2.bs.every((x) => x[0] >= 44 && x[1] >= 44 && x[2]) && c2.lado && !c2.rola, JSON.stringify(c2.bs));
await fecha();
