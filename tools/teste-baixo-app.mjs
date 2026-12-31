/* Baixo no Dicionário, no Montador, nas Inversões e nos Arpejos, e favoritos no formato antigo. */
import { abre, conferir, fecha } from './app-simulado.mjs';
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const midiFalso = () => {
  window.__midi = [];
  navigator.requestMIDIAccess = async () => ({ inputs: new Map(), outputs: new Map([['o', { id: 'o', name: 'saida', state: 'connected', send: (d) => window.__midi.push([...d]) }]]) });
};
const ANTIGO = { f: [[7, 'maj'], [2, 'm7']], r: [[0, '9'], [9, 'min']] };

for (const [nome, o] of [['computador', {}], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true }]]) {
  const cel = !!o.isMobile, p = await abre(o), ev = (f, a) => p.evaluate(f, a);
  await p.addInitScript(midiFalso);
  const recarrega = async () => { await p.reload(); await p.waitForFunction(() => window.FrettaAPI && !document.getElementById('boot')); };
  await ev((a) => { localStorage.setItem('fretta_midi', JSON.stringify({ out: 'fm1' })); localStorage.setItem('fretta.dictfav', JSON.stringify(a)); localStorage.removeItem('fretta_pins'); }, ANTIGO);
  await recarrega();
  const api = (f, a) => ev(([f, a]) => FrettaAPI[f](a), [f, a]);
  const chips = () => ev(() => [...document.querySelectorAll('#dict-main .dfx')].map((b) => b.firstChild.textContent));
  const nomeDic = (h = '#dict-main') => ev((h) => [...document.querySelectorAll(h + ' .dnm span')].map((s) => s.textContent).join(''), h);
  const clica = (sel) => ev((sel) => { const e = document.querySelector(sel); if (!e) throw new Error('sem ' + sel); e.click(); }, sel);
  const baixo = (id) => clica(`.dbx [data-dbass="${id}"]`);
  /* toca o cartão e devolve as notas MIDI que soaram, da mais grave para a mais aguda */
  const soa = (i = 0) => ev(async (i) => {
    __midi.length = 0; document.querySelectorAll('#dict-main .dcard')[i].click(); await new Promise((ok) => setTimeout(ok, 600));
    return __midi.filter((m) => (m[0] & 0xf0) === 0x90 && m[2]).map((m) => m[1]).sort((a, b) => a - b);
  }, i);
  const cartoes = () => ev(() => document.querySelectorAll('#dict-main .dcard').length);
  const classes = (l) => [...new Set(l.map((v) => v % 12))].sort((a, b) => a - b);

  await api('openTab', { tab: 'dic' });
  conferir(`${nome}: favoritos e recentes no formato antigo continuam lá`, igual((await chips()).slice(0, 4), ['G', 'Dm7', 'C9', 'Am']), JSON.stringify(await chips()));

  await api('openTab', { tab: 'dic', chord: 'G7' });
  await soa(); /* a primeira nota abre a saída MIDI */
  await baixo('1');
  let n = await soa();
  conferir(`${nome}: 3ª no Dicionário vira G7/B e soa com Si no grave`, await nomeDic() === 'G7/B' && n[0] % 12 === 11, JSON.stringify([await nomeDic(), n]));
  await clica('#dict-main .dfs');
  const g = await ev(() => JSON.parse(localStorage.getItem('fretta.dictfav')));
  conferir(`${nome}: o favorito guarda o baixo sem mexer nos antigos`, igual(g.f, [...ANTIGO.f, [7, '7', 11]]), JSON.stringify(g.f));
  await baixo('r');
  conferir(`${nome}: Tônica volta a G7, sem estrela`, await nomeDic() === 'G7' && await ev(() => !document.querySelector('#dict-main .dfs.on')), await nomeDic());
  await recarrega(); await api('openTab', { tab: 'dic' });
  await ev(() => [...document.querySelectorAll('#dict-main .dfx')].find((b) => b.firstChild.textContent === 'G7/B').click());
  conferir(`${nome}: o favorito G7/B reabre com o baixo depois de recarregar`, await nomeDic() === 'G7/B' && (await chips()).includes('Dm7'), await nomeDic());

  await api('openTab', { tab: 'dic', chord: 'D' });
  await baixo('o'); await clica('.dbx [data-pc="0"]');
  await soa(); n = await soa();
  conferir(`${nome}: D/C soa com Dó no grave e Ré, Fá#, Lá`, await nomeDic() === 'D/C' && n[0] % 12 === 0 && igual(classes(n), [0, 2, 6, 9]), JSON.stringify([await nomeDic(), n]));

  await clica(':is(#dict-main, #dic-sheet) .dinst .dib:nth-child(2)'); /* piano */
  n = await soa();
  conferir(`${nome}: o piano mostra e toca D/C`, await cartoes() === 1 && n[0] % 12 === 0 && igual(classes(n), [0, 2, 6, 9]), JSON.stringify(n));
  await clica(':is(#dict-main, #dic-sheet) .dinst .dib:nth-child(3)'); /* ukulele */
  conferir(`${nome}: no ukulele o seletor some e o nome é D`, await nomeDic() === 'D' && await ev(() => document.querySelector('.dbx').hidden && !document.querySelector('.dbx').offsetParent), await nomeDic());
  await clica(':is(#dict-main, #dic-sheet) .dinst .dib:nth-child(1)');

  if (cel) {
    await p.click('#dic-bar'); await p.waitForTimeout(500);
    const s = await ev(() => ({ dentro: !!document.querySelector('#dic-sheet .dbx'), barra: document.querySelector('#dic-bar span').textContent, larga: document.documentElement.scrollWidth <= innerWidth,
      fora: [...document.querySelectorAll('#dic-sheet .dbx button')].filter((b) => { const r = b.getBoundingClientRect(); return r.width && (r.left < 0 || r.right > innerWidth); }).length }));
    conferir(`${nome}: o seletor fica na gaveta e a barra mostra D/C`, s.dentro && s.barra.startsWith('D/C') && s.larga && !s.fora, JSON.stringify(s));
    await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  } else {
    await clica('#dict-main .dcw button:not(.dcard)');
    const titulo = () => ev(() => [...document.querySelectorAll('.pin-c h3')].map((h) => h.textContent).join());
    conferir(`${nome}: a janela fixada leva o baixo`, await titulo() === 'D/C', await titulo());
    await recarrega();
    conferir(`${nome}: a janela fixada reabre com o baixo`, await titulo() === 'D/C', await titulo());
    await clica('.pin-c .pin-x');
    await api('openTab', { tab: 'chords', chord: 'G/B' }); await clica('#fab');
    conferir(`${nome}: o dicionário flutuante abre com o baixo da aba Acordes`, await nomeDic('#dict-w') === 'G/B', await nomeDic('#dict-w'));
    await clica('#dclose');
  }

  await api('openTab', { tab: 'idf' });
  await ev(() => window.Idf.set([-1, 2, 0, 0, 0, 3])); await clica('#idf-dic');
  conferir(`${nome}: o Montador leva G/B para o Dicionário`, await nomeDic() === 'G/B', await nomeDic());

  /* ---------- Inversões e Arpejos ---------- */
  const inv = () => ev(() => document.querySelector('#panel-inv [aria-pressed="true"][data-id="1"]') ? document.body.innerText.includes('1ª inversão') : false);
  let r = await api('openTab', { tab: 'inv', chord: 'G/B' });
  conferir(`${nome}: Inversões abre G/B na 1ª inversão`, r.ok && r.chord === 'G/B' && !r.aviso && await ev(() => /1ª inversão, baixo em Si/i.test(document.getElementById('c-pt').textContent)), JSON.stringify(r));
  r = await api('openTab', { tab: 'inv', chord: 'D/C' });
  conferir(`${nome}: Inversões avisa que D/C não é inversão`, r.ok && r.chord === 'D' && /não é inversão/.test(r.aviso || ''), JSON.stringify(r));
  r = await api('playStudy', { what: 'inversoes', chord: 'D/C' }); await api('playStudy', { what: 'parar' });
  conferir(`${nome}: playStudy avisa o mesmo nas inversões`, r.ok && /não é inversão/.test(r.aviso || ''), JSON.stringify(r));
  const arp = () => ev(() => document.querySelector('#panel-arp') ? [...document.querySelectorAll('#neck .pos.sel, #neck .pos.tone')].map((e) => e.dataset.k).join() : '');
  await api('openTab', { tab: 'arp', chord: 'G' }); await p.waitForTimeout(300); const semBaixo = await arp();
  r = await api('openTab', { tab: 'arp', chord: 'G/B' }); await p.waitForTimeout(300);
  conferir(`${nome}: Arpejos não muda e avisa que o baixo foi ignorado`, r.ok && r.chord === 'G' && /ignorado/.test(r.aviso || '') && await arp() === semBaixo, JSON.stringify(r));
  r = await api('playStudy', { what: 'arpejo', chord: 'G/B' }); await api('playStudy', { what: 'parar' });
  conferir(`${nome}: playStudy avisa o mesmo no arpejo`, r.ok && /ignorado/.test(r.aviso || ''), JSON.stringify(r));

  /* ---------- legendas do Monte o acorde ---------- */
  await api('openTab', { tab: 'chords', chord: 'C7M' }); await p.waitForTimeout(300);
  const leg = await ev(() => document.getElementById('mta').textContent);
  conferir(`${nome}: legendas "essencial", "opcional" e "pode somar"`, ['essencial', 'opcional', 'pode somar', 'nova', 'evitar'].every((t) => leg.includes(t)), leg.slice(0, 200));
}
await fecha();
