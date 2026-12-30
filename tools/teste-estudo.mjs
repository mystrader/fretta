/* playStudy: toca o arpejo da posição e a sequência de inversões, com a casa certa acesa. FOTOS=<pasta> guarda as telas. */
import { readFile } from 'node:fs/promises';
import { abre, conferir, fecha } from './app-simulado.mjs';
import { INSTRUCOES } from '../mcp/ferramentas.mjs';
const ERROS = [
  [{}, 'arpejo'], [{ what: 'escala' }, 'inversoes'], [{ what: 'arpejo', chord: 'H7' }, 'H7'], [{ what: 'arpejo', chord: 'Csus4' }, 'm7b5'], [{ what: 'inversoes', chord: 'C9' }, 'maj7'],
  [{ what: 'arpejo', chord: 'Am7', direction: 'lado' }, 'sobe-desce'], [{ what: 'arpejo', chord: 'Am7', position: 9 }, '1 a 5'], [{ what: 'arpejo', position: 0 }, '1 a 5'], [{ what: 'arpejo', position: 1.5 }, '1 a 5'],
  [{ what: 'inversoes', chord: 'C', strings: 5 }, '1 a 4'], [{ what: 'inversoes', chord: 'Cmaj7', strings: 4 }, '1 a 3'], [{ what: 'arpejo', bpm: 20 }, '40 a 200'], [{ what: 'arpejo', bpm: 'x' }, '40 a 200'],
  [{ what: 'arpejo', strings: 1 }, 'strings'], [{ what: 'inversoes', position: 1 }, 'position'], [{ what: 'inversoes', direction: 'desce' }, 'direction']
];
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sobe = (v) => v.every((x, i) => !i || x > v[i - 1]);

for (const [nome, o] of [['computador', {}], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) {
  const p = await abre(o);
  const foto = async (n) => { if (process.env.FOTOS) await p.screenshot({ path: `${process.env.FOTOS}/${nome}-${n}.png` }); };
  await p.evaluate(() => {
    const ABERTA = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 };
    window.__est = (a) => FrettaAPI.playStudy ? FrettaAPI.playStudy(a) : { ok: false, error: 'playStudy não existe' };
    window.__aba = () => document.body.dataset.tab;
    window.__marca = (id) => [...document.querySelectorAll('#' + id + ' .b[aria-pressed="true"]')].map((b) => b.dataset.id).join();
    /* as casas estão no braço em ordem: 16 por corda, da 1ª à 6ª */
    const casas = [...document.querySelectorAll('#neck .pos')]; window.__casas = (sel) => casas.map((g, i) => g.matches(sel) ? ((i >> 4) + 1) + '-' + (i & 15) : '').filter(Boolean).sort();
    window.__alt = (k) => { const [s, f] = k.split('-').map(Number); return ABERTA[s] + f; };
    window.__bt = () => document.querySelector(`#panel-${__aba()} .est-play`);
    window.__musica = () => JSON.stringify([FrettaAPI.gridState(), FrettaAPI.chordsState()]);
    window.__antes = __musica();
    /* anota cada grupo de casas que acende */
    window.__luz = []; let ult = '';
    new MutationObserver(() => { const k = __casas('.pos.som'), j = k.join(); if (j !== ult) { ult = j; if (j) __luz.push({ k, inv: __marca('g-iinv'), forma: __casas('.pos.sel'), t: performance.now() }); } }).observe(document.getElementById('neck'), { subtree: true, attributes: true, attributeFilter: ['class'] });
    window.__limpa = () => { __est({ what: 'parar' }); __luz.length = 0; __sons.length = 0; };
    window.__fim = async (ms = 20000) => { const a = Date.now(); await __espera(200); while (__bt()?.getAttribute('aria-pressed') === 'true' && Date.now() - a < ms) await __espera(20); await __espera(60); };
    window.__volume = async () => { if (!window.__med) { window.__med = __ctx.createAnalyser(); __med.fftSize = 2048; __ctx.destination.connect(__med); } await __espera(60); const d = new Float32Array(2048); __med.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((a, x) => a + x * x, 0) / d.length); };
  });
  /* os samples baixam na primeira nota: deixa prontos para o tempo não variar */
  await p.evaluate(async () => { FrettaAPI.openTab({ tab: 'arp', chord: 'C7' }); __est({ what: 'arpejo', direction: 'sobe', bpm: 200 }); await __fim(); });

  /* ---------- arpejo ---------- */
  const a = await p.evaluate(async () => {
    FrettaAPI.openTab({ tab: 'plan' }); __limpa(); const x = __est({ what: 'arpejo', chord: 'Am7', bpm: 200 }); await __fim();
    return { x, aba: __aba(), m: [__marca('g-aroot'), __marca('g-aq'), __marca('g-apos')].join(' '), tela: __casas('.pos.sel'), luz: __luz.map((l) => l.k), alt: __luz.map((l) => __alt(l.k[0])), sons: __sons.map((s) => s.t) };
  });
  const n = a.tela.length, dt = a.sons.slice(1).map((t, i) => t - a.sons[i]);
  conferir(`${nome}: arpejo de Am7 abre a tela no acorde`, a.x.ok && a.x.chord === 'Am7' && a.x.spoken === 'Lá menor com sétima' && a.x.position === 1 && a.aba === 'arp' && a.m === '9 m7 0', JSON.stringify([a.x, a.aba, a.m]));
  conferir(`${nome}: sobe e desce, uma casa por vez, sem repetir o topo`, n > 5 && a.luz.length === 2 * n - 1 && a.luz.every((k) => k.length === 1) && sobe(a.alt.slice(0, n)) && igual(a.alt.slice(n), a.alt.slice(0, n - 1).reverse()), a.alt.join());
  conferir(`${nome}: acende exatamente as casas da posição`, n > 0 && igual([...new Set(a.luz.flat())].sort(), a.tela), a.tela.join());
  conferir(`${nome}: uma nota por tempo, no relógio do áudio`, a.sons.length === 2 * n - 1 && dt.every((d) => Math.abs(d - 0.3) < 0.002), JSON.stringify(dt.slice(0, 4)));

  const v = await p.evaluate(async () => {
    const r = {}, toca = async (a) => { __limpa(); const x = __est({ bpm: 200, ...a }); await __fim(); return { x, pos: __marca('g-apos'), alt: __luz.map((l) => __alt(l.k[0])), tela: __casas('.pos.sel').length }; };
    r.sobe = await toca({ what: 'arpejo', direction: 'sobe', position: 3 });
    r.mesma = await toca({ what: 'arpejo', chord: 'Am7', direction: 'desce' });
    document.querySelector('#g-aview [data-id="div"]').click(); r.inteiro = __casas('.pos.sel').length;
    r.todo = await toca({ what: 'arpejo', direction: 'sobe' });
    return r;
  });
  conferir(`${nome}: position 3, só subindo`, v.sobe.x.ok && v.sobe.pos === '2' && v.sobe.x.position === 3 && sobe(v.sobe.alt) && v.sobe.alt.length === v.sobe.tela, JSON.stringify(v.sobe));
  conferir(`${nome}: o mesmo acorde mantém a posição da tela; desce`, v.mesma.pos === '2' && sobe([...v.mesma.alt].reverse()) && v.mesma.alt.length === v.mesma.tela, JSON.stringify(v.mesma));
  conferir(`${nome}: com o braço inteiro, usa a posição 1`, v.todo.pos === '0' && v.todo.x.position === 1 && v.inteiro > v.todo.tela && v.todo.alt.length === v.todo.tela, JSON.stringify([v.inteiro, v.todo]));

  /* ---------- inversões ---------- */
  for (const [ac, qt] of [['C', 3], ['Cmaj7', 4]]) {
    const r = await p.evaluate(async (ac) => {
      FrettaAPI.openTab({ tab: 'inv', chord: ac }); document.querySelector('#g-iinv [data-id="1"]').click(); document.querySelector('#g-iset [data-id="1"]').click();
      const antes = __casas('.pos.sel'); __limpa(); const x = __est({ what: 'inversoes', chord: ac, bpm: 120 }); await __fim();
      return { x, luz: __luz, sons: __sons.length, fim: [__marca('g-iinv'), __marca('g-iset')].join(' '), volta: antes.join() === __casas('.pos.sel').join() };
    }, ac);
    const t = r.luz.slice(1).map((l, i) => l.t - r.luz[i].t);
    conferir(`${nome}: ${ac} passa por ${qt} inversões, com a tela junto`, r.x.ok && r.x.inversions === qt && r.luz.map((l) => l.inv).join('') === '0123'.slice(0, qt), JSON.stringify([r.x, r.luz.map((l) => l.inv)]));
    conferir(`${nome}: ${ac} acende só a forma que soa e toca todas`, r.luz.length === qt && r.luz.every((l) => l.k.length === qt && igual(l.k, l.forma)) && r.sons === qt * qt, r.sons + ' ' + JSON.stringify(r.luz.map((l) => l.k)));
    conferir(`${nome}: ${ac} um acorde por tempo`, t.length === qt - 1 && t.every((d) => Math.abs(d - 500) < 120), t.map(Math.round).join());
    conferir(`${nome}: ${ac} volta para a inversão escolhida, no mesmo grupo`, r.fim === '1 1' && r.volta, r.fim);
  }
  for (const [g, corda] of [[1, '6'], [2, '5'], [3, '4']]) {
    const r = await p.evaluate(async (g) => { __limpa(); const x = __est({ what: 'inversoes', chord: 'Am', strings: g, bpm: 200 }); await __fim(); return { x, set: __marca('g-iset'), baixo: __luz.map((l) => l.k.map((k) => k[0]).sort().at(-1)).join('') }; }, g);
    conferir(`${nome}: inversões com o baixo na ${corda}ª corda`, r.x.ok && r.x.strings === g && r.set === String(g - 1) && r.baixo === corda.repeat(3), JSON.stringify(r));
  }
  const mantem = await p.evaluate(async () => { __limpa(); const x = __est({ what: 'inversoes', chord: 'Dm' }); __est({ what: 'parar' }); return [x.strings, __marca('g-iroot')]; });
  conferir(`${nome}: outro acorde do mesmo tipo mantém o grupo de cordas`, igual(mantem, [3, '2']), JSON.stringify(mantem));

  /* ---------- parar e interromper ---------- */
  const CORTES = {
    'parar': () => __est({ what: 'parar' }),
    'o botão': () => __bt().click(),
    'trocar de aba': () => FrettaAPI.openTab({ tab: 'plan' }),
    'mexer na tela': () => document.querySelector(__aba() === 'arp' ? '#g-aroot [data-id="4"]' : '#g-iroot [data-id="4"]').click()
  };
  for (const what of ['arpejo', 'inversoes']) for (const [como, f] of Object.entries(CORTES)) {
    const r = await p.evaluate(async ([what, f]) => {
      __limpa(); const x = __est({ what, chord: 'A7', bpm: 100 }); if (!x.ok) return { x }; await __espera(900);
      const r = { x, antes: await __volume(), aceso: __casas('.pos.som').length }; r.volta = eval('(' + f + ')')(); r.luz = __casas('.pos.som').length; r.botao = [...document.querySelectorAll('.est-play')].some((b) => b.getAttribute('aria-pressed') === 'true');
      await __espera(250); r.depois = await __volume(); const n = __luz.length, s = __sons.length; await __espera(900); r.quieto = __luz.length === n && __sons.length === s && await __volume() < 0.0005; return r;
    }, [what, String(f)]);
    conferir(`${nome}: ${como} corta ${what} na hora`, r.x.ok && r.antes > 0.001 && r.aceso > 0 && r.luz === 0 && !r.botao && r.depois < 0.0005 && r.quieto, JSON.stringify(r));
  }
  const novo = await p.evaluate(async () => {
    FrettaAPI.openTab({ tab: 'inv', chord: 'G' }); document.querySelector('#g-iinv [data-id="2"]').click(); __limpa();
    __est({ what: 'inversoes', bpm: 60 }); await __espera(1300); const meio = __marca('g-iinv'); __luz.length = 0; __est({ what: 'inversoes', chord: 'D', bpm: 200 }); await __fim();
    const r = { meio, luz: __luz.map((l) => l.inv).join(''), fim: __marca('g-iinv') };
    __est({ what: 'inversoes', bpm: 60 }); await __espera(1300); __est({ what: 'parar' }); r.parou = __marca('g-iinv');
    __est({ what: 'inversoes', bpm: 60 }); await __espera(1300); document.querySelector('#g-iinv [data-id="0"]').click(); r.escolha = __marca('g-iinv');
    __est({ what: 'inversoes', bpm: 60 }); await __espera(300); const c = document.querySelector('#iprog-body [data-act="play"]'); c.click(); await __espera(400);
    r.prog = document.querySelectorAll('#iprog-body .chips .on').length; r.est = __bt()?.getAttribute('aria-pressed'); document.querySelector('#iprog-body [data-act="stop"]').click(); return r;
  });
  conferir(`${nome}: pedido novo recomeça e volta à inversão da pessoa`, novo.meio === '1' && novo.luz === '012' && novo.fim === '2' && novo.parou === '2', JSON.stringify(novo));
  conferir(`${nome}: se a pessoa escolhe uma inversão no meio, a escolha dela fica`, novo.escolha === '0', novo.escolha);
  conferir(`${nome}: a progressão pronta toca e interrompe a sequência`, novo.prog === 1 && novo.est === 'false', JSON.stringify(novo));

  /* ---------- pedidos errados ---------- */
  for (const [arg, trecho] of ERROS) {
    const r = await p.evaluate(async (arg) => { __limpa(); FrettaAPI.openTab({ tab: 'chords', chord: 'G7' }); const x = __est(arg); await __espera(30); return { x, aba: __aba(), sons: __sons.length }; }, arg);
    conferir(`${nome}: recusa ${JSON.stringify(arg)} sem mudar a tela`, r.x.ok === false && r.x.error.includes(trecho) && r.x.error !== 'playStudy não existe' && r.aba === 'chords' && r.sons === 0, JSON.stringify(r));
  }
  const segue = await p.evaluate(async () => { __limpa(); __est({ what: 'arpejo', chord: 'Am7', bpm: 100 }); await __espera(700); const x = __est({ what: 'arpejo', chord: 'H7' }), r = [x.ok, __bt()?.getAttribute('aria-pressed'), __marca('g-aroot')]; __est({ what: 'parar' }); return r; });
  conferir(`${nome}: pedido errado não interrompe o que toca`, igual(segue, [false, 'true', '9']), JSON.stringify(segue));

  /* ---------- botões ---------- */
  for (const [aba, acorde, texto] of [['arp', 'Am7', 'Ouvir o arpejo'], ['inv', 'C', 'Ouvir as inversões']]) for (const tema of ['light', 'dark']) {
    const r = await p.evaluate(async ([aba, acorde, tema]) => {
      document.documentElement.dataset.theme = tema; FrettaAPI.openTab({ tab: aba, chord: acorde }); __limpa(); let b = __bt(); if (!b) return { sem: true };
      const caixa = () => { const c = b.getBoundingClientRect(), l = b.closest('.row').getBoundingClientRect(), s = getComputedStyle(b); return { txt: b.textContent.trim(), svg: !!b.querySelector('svg'), cor: s.backgroundColor, letra: s.color, alt: Math.round(c.height), larg: Math.round(c.width), dir: Math.round(l.right - c.right), cabe: document.documentElement.scrollWidth <= innerWidth }; };
      const r = { parado: caixa() }; b.scrollIntoView({ block: 'center' }); await __espera(50); const y = scrollY; b.click(); await __espera(500); b = __bt(); r.tocando = caixa(); r.pulou = Math.abs(scrollY - y); r.luz = __luz.length; return r;
    }, [aba, acorde, tema]);
    if (process.env.FOTOS) { await foto(`${aba}-${tema}-botao`); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(150); await foto(`${aba}-${tema}-braco`); }
    await p.evaluate(() => __est({ what: 'parar' }));
    conferir(`${nome}, ${tema}: botão "${texto}" verde, com ícone, à direita, vira "Parar"`, !r.sem && r.parado.txt === texto && r.tocando.txt === 'Parar' && r.luz > 0 && [r.parado, r.tocando].every((c) => c.svg && c.cor === 'rgb(31, 122, 69)' && c.letra === 'rgb(255, 255, 255)' && c.dir <= 1 && c.cabe && c.alt >= (nome === 'celular' ? 44 : 38)) && r.parado.larg === r.tocando.larg && r.pulou <= 1, JSON.stringify(r));
  }
  const alinhado = await p.evaluate(() => { FrettaAPI.openTab({ tab: 'arp', chord: 'Am7' }); const a = document.querySelector('#a-study .pl-base').getBoundingClientRect(), b = __bt().getBoundingClientRect(); return [Math.round(a.top + a.height / 2 - b.top - b.height / 2), Math.round(b.left - a.right)]; });
  if (nome === 'computador') conferir(`${nome}: o botão do arpejo fica na linha da base`, Math.abs(alinhado[0]) <= 1 && alinhado[1] > 0, alinhado.join());
  for (const a of [{ what: 'inversoes', chord: 'C', strings: 1 }, { what: 'arpejo', chord: 'Am7', position: 5, direction: 'sobe' }]) {
    const r = await p.evaluate(async (a) => {
      window.scrollTo(0, 0); __limpa(); __est({ ...a, bpm: 60 }); const casas = [...document.querySelectorAll('#neck .pos')], v = []; await __espera(900);
      for (let i = 0; i < 3; i++) { const q = document.querySelector('.neck-scroll').getBoundingClientRect(), c = casas.filter((g) => g.matches('.som')); v.push(c.length > 0 && c.every((g) => { const d = g.querySelector('.dot'), x = d.getBoundingClientRect(); return x.left >= q.left && x.right <= q.right && getComputedStyle(d).stroke === 'rgb(47, 179, 106)'; })); await __espera(1000); }
      __est({ what: 'parar' }); return v;
    }, a);
    conferir(`${nome}: ${a.what}, a casa acesa fica à vista no braço e com o anel verde, tônica inclusive`, r.every(Boolean), r.join());
  }
  for (const ac of ['C', 'Cmaj7', 'F#m7b5']) { const firme = await p.evaluate(async (ac) => {
    FrettaAPI.openTab({ tab: 'inv', chord: ac }); __limpa(); __bt().scrollIntoView({ block: 'end' }); window.scrollBy(0, 120); await __espera(400); const v = [], y = () => Math.round(__bt().getBoundingClientRect().top); v.push(y()); __bt().click();
    for (let i = 0; i < 10; i++) { await __espera(300); v.push(y()); } return v;
  }, ac);
  conferir(`${nome}: o botão não sai do lugar enquanto as inversões de ${ac} passam`, firme.every((x) => Math.abs(x - firme[0]) <= 1), firme.join()); }
  const mesmo = await p.evaluate(async () => {
    const r = {}; for (const [w, t, c] of [['arpejo', 'arp', 'E7'], ['inversoes', 'inv', 'Em']]) { FrettaAPI.openTab({ tab: t, chord: c }); __limpa(); __est({ what: w }); await __fim(); const a = __luz.map((l) => l.k.join()).join(' '); __limpa(); __bt()?.click(); await __fim(); r[w] = !!a && a === __luz.map((l) => l.k.join()).join(' '); } return r;
  });
  conferir(`${nome}: os botões tocam o mesmo que o Claude`, mesmo.arpejo && mesmo.inversoes, JSON.stringify(mesmo));

  const mus = await p.evaluate(() => { const r = { igual: __musica() === __antes }; FrettaAPI.guarda('playStudy'); __est({ what: 'arpejo' }); FrettaAPI.fecha('playStudy'); __est({ what: 'parar' }); r.undo = FrettaAPI.undo().error; return r; });
  conferir(`${nome}: não muda a música e não entra no desfazer`, mus.igual && mus.undo === 'nada para desfazer', JSON.stringify(mus));
}

/* a altura do som é a da casa acesa: sem os samples, cada nota é uma corda sintetizada, e dá para medir a frequência */
const p = await abre();
await p.route('**/sounds/**', (r) => r.abort()); await p.reload(); await p.waitForFunction(() => window.FrettaAPI);
const alt = await p.evaluate(async () => {
  const notas = [], start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...a) {
    const d = this.buffer.getChannelData(0), sr = this.buffer.sampleRate, r = []; let m = 0;
    for (let l = 40; l < 700; l++) { let s = 0; for (let i = 2000; i < 5000; i++) s += d[i] * d[i + l]; r[l] = s; m = Math.max(m, s); }
    let l = 41; while (!(r[l] > 0.85 * m && r[l] >= r[l - 1] && r[l] >= r[l + 1])) l++;
    notas.push(Math.round(69 + 12 * Math.log2(sr * this.playbackRate.value / l / 440))); return start.apply(this, a);
  };
  const ABERTA = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 };
  if (!FrettaAPI.playStudy) return {};
  FrettaAPI.playStudy({ what: 'arpejo', chord: 'Am7', direction: 'sobe', bpm: 200 }); await new Promise((ok) => setTimeout(ok, 6000));
  return { notas, tela: [...document.querySelectorAll('#neck .pos')].map((g, i) => g.matches('.sel') ? ABERTA[(i >> 4) + 1] + (i & 15) : 0).filter(Boolean).sort((a, b) => a - b) };
});
conferir('O som é o das casas da posição', !!alt.notas?.length && igual(alt.notas, alt.tela), JSON.stringify(alt));

const cat = JSON.parse(await readFile(new URL('../mcp/tools.json', import.meta.url)));
conferir('tools.json está igual ao catálogo do app e INSTRUCOES cita playStudy', igual(cat, await p.evaluate(() => FrettaAPI.describe())) && cat.some((t) => t.name === 'playStudy') && INSTRUCOES.includes('playStudy'));
await fecha();
