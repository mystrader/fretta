/* Acordes com baixo (G/B, D/C...) nas Cadências, na Bateria e na aba Acordes. FOTOS=<pasta> guarda as telas. */
import { abre, conferir, fecha } from './app-simulado.mjs';
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* aparelho MIDI falso: o que o app toca chega aqui nota a nota */
const midiFalso = () => {
  window.__midi = [];
  navigator.requestMIDIAccess = async () => ({ inputs: new Map(), outputs: new Map([['o', { id: 'o', name: 'saida', state: 'connected', send: (d) => window.__midi.push([...d]) }]]) });
};

for (const [nome, o] of [['computador', {}], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true }]]) {
  const p = await abre(o);
  await p.addInitScript(midiFalso);
  const recarrega = async () => {
    await p.reload(); await p.waitForFunction(() => window.FrettaAPI && !document.getElementById('boot'));
    await p.evaluate(() => { window.__espera = (ms) => new Promise((ok) => setTimeout(ok, ms)); });
  };
  await p.evaluate(() => localStorage.setItem('fretta_midi', JSON.stringify({ out: 'fm1' })));
  await recarrega();
  const foto = async (n) => { if (process.env.FOTOS) await p.screenshot({ path: `${process.env.FOTOS}/${nome}-${n}.png` }); };
  const ev = (f, a) => p.evaluate(f, a);

  /* ---------- ler o acorde ---------- */
  const lidos = await ev(() => ['G/B', 'D/F#', 'D/C', 'C/D', 'F/G', 'Am7/G', 'Gm/Bb', 'C/C', 'C', 'G6/9', 'G/X', 'G/'].map((s) => { const c = FrettaAPI.parseChord(s); return c ? [c.pc, c.q, 'bass' in c ? c.bass : null] : null; }));
  conferir(`${nome}: parseChord lê o baixo, só quando difere da tônica`, igual(lidos.slice(0, 9), [[7, 'maj', 11], [2, 'maj', 6], [2, 'maj', 0], [0, 'maj', 2], [5, 'maj', 7], [9, 'm7', 7], [7, 'min', 10], [0, 'maj', null], [0, 'maj', null]]), JSON.stringify(lidos));
  conferir(`${nome}: extensão com barra (G6/9) continua lida; baixo que não é nota é recusado`, igual(lidos.slice(9), [[7, '6', null], null, null]), JSON.stringify(lidos.slice(9)));

  const tensoes = await ev(() => ['D7/9', 'C7M/9', 'Am7/9', 'C7(9)', 'Am7(9)', 'C/9', 'D7/9/F#'].map((s) => { const c = FrettaAPI.parseChord(s); return c ? c.q + (c.bass >= 0 ? '/' + c.bass : '') : null; }));
  conferir(`${nome}: a 9ª escrita com barra ou parênteses não se perde`, igual(tensoes, ['9', 'maj9', 'm9', '9', 'm9', 'add9', '9/6']), JSON.stringify(tensoes));

  /* ---------- Cadências ---------- */
  const a = await ev(() => FrettaAPI.setChords('C G/B Am', { key: 0 }));
  conferir(`${nome}: a cifra guarda e devolve G/B`, a.ok && igual(a.chords, ['C:4', 'G/B:4', 'Am:4']) && a.spoken[1] === 'Sol maior com baixo em Si', JSON.stringify([a.chords, a.spoken]));
  const x = await ev(() => FrettaAPI.setChords('C G/X'));
  conferir(`${nome}: G/X dá erro`, x.ok === false && x.error.includes('G/X'), JSON.stringify(x));
  const tela = await ev(() => { FrettaAPI.openTab({ tab: 'cad' }); return { cifra: document.getElementById('cad-cifra').textContent, cartoes: [...document.querySelectorAll('#cad-board .cs:not(.tie) strong')].map((e) => e.textContent) }; });
  conferir(`${nome}: cartões e cifra mostram G/B`, igual(tela.cartoes, ['C', 'G/B', 'Am']) && tela.cifra.includes('G/B'), JSON.stringify(tela));
  await foto('cad');

  await recarrega();
  const r = await ev(() => FrettaAPI.chordsState().chords);
  conferir(`${nome}: recarregar a página mantém o G/B`, igual(r, ['C:4', 'G/B:4', 'Am:4']), JSON.stringify(r));

  const t = await ev(() => {
    FrettaAPI.openTab({ tab: 'cad' }); const s = FrettaAPI.swapChord({ index: 1, chord: 'E' }), sem = s.to, desfaz = () => document.getElementById('cad-undo').click();
    desfaz(); const volta = FrettaAPI.chordsState().chords[1]; const b = FrettaAPI.swapChord({ index: 1, chord: 'G/D' }).to; desfaz();
    document.querySelector('#cad-board .cs[data-i="1"]').click(); document.querySelector('#g-cadr [data-id="5"]').click(); const tonica = FrettaAPI.chordsState().chords[1]; desfaz();
    return { sem, volta, b, tonica, fim: FrettaAPI.chordsState().chords[1] };
  });
  conferir(`${nome}: trocar por acorde sem barra tira o baixo; desfazer devolve`, igual(t, { sem: 'E', volta: 'G/B:4', b: 'G/D', tonica: 'F:4', fim: 'G/B:4' }), JSON.stringify(t));

  const tom = await ev(() => {
    FrettaAPI.setChords('C C/E G/B', { key: 0 }); FrettaAPI.openTab({ tab: 'cad' }); document.querySelector('#g-cadkey [data-id="2"]').click(); const re = FrettaAPI.chordsState().chords;
    document.getElementById('cad-undo').click(); return { re, volta: FrettaAPI.chordsState().chords };
  });
  conferir(`${nome}: mudar o tom transpõe o baixo, com a grafia do tom`, igual(tom.re, ['D:4', 'D/F#:4', 'A/C#:4']) && igual(tom.volta, ['C:4', 'C/E:4', 'G/B:4']), JSON.stringify(tom));

  if (!o.isMobile) {
  await p.click('#cad-cifra'); await p.fill('.cif-in', 'D D/C G/B Gm/Bb C/D F/G Am7/G'); await p.press('.cif-in', 'Enter');
  const dig = await ev(() => FrettaAPI.chordsState().chords.map((c) => c.split(':')[0]));
  conferir(`${nome}: digitar na tela funciona igual`, igual(dig, ['D', 'D/C', 'G/B', 'Gm/Bb', 'C/D', 'F/G', 'Am7/G']), JSON.stringify(dig));
  await p.click('#cad-cifra'); await p.fill('.cif-in', 'G/X'); await p.press('.cif-in', 'Enter');
  const erro = await ev(() => document.querySelector('.cif-err').textContent);
  conferir(`${nome}: digitar G/X mostra o erro`, erro.includes('G/X'), erro);
  await p.press('.cif-in', 'Escape');
  }

  const lib = await ev(async () => {
    FrettaAPI.setChords('C G/B Am', { key: 0 }); FrettaAPI.openTab({ tab: 'cad' }); document.getElementById('cad-lib').click(); const n = document.getElementById('lib-name'); n.value = 'baixo'; n.closest('form') ? n.closest('form').requestSubmit() : document.getElementById('lib-save').click();
    FrettaAPI.setChords('C'); document.getElementById('cad-lib').click(); document.getElementById('cad-lib').click(); [...document.querySelectorAll('#lib-list button')].find((b) => b.textContent === 'Abrir').click(); return FrettaAPI.chordsState().chords;
  });
  conferir(`${nome}: a progressão guardada mantém o G/B`, igual(lib, ['C:4', 'G/B:4', 'Am:4']), JSON.stringify(lib));

  /* ---------- som: a nota mais grave de cada acorde ---------- */
  const som = async (cifra, baixo, n) => ev(async ([cifra, baixo, n]) => {
    FrettaAPI.setChords(cifra, { key: 0, bpm: 200, bass: baixo, style: 'hold', loop: false, drums: 'off', meter: '2/4' });
    __midi.length = 0; FrettaAPI.playChords(); await __espera(n * 600 + 700); FrettaAPI.stopChords();
    const grupos = []; let g = [];
    /* canal 0 = acorde: cada troca chega como um bloco de ligar */
    for (const [s, nota] of __midi) { if (s === 0x90) g.push(nota); else if (s === 0x80 && g.length) { grupos.push(Math.min(...g)); g = []; } }
    return { graves: __midi.filter((m) => m[0] === 0x90), baixo: __midi.filter((m) => m[0] === 0x91).map((m) => m[1]) };
  }, [cifra, baixo, n]);
  const graves = (l) => l.graves.map((m) => m[1]).filter((v) => v < 55);
  await som('C', 'off', 1); /* a primeira nota abre a saída MIDI */
  const s1 = await som('C G/B Am', 'off', 3);
  conferir(`${nome}: C G/B Am soa com Dó, Si, Lá no grave`, igual(graves(s1), [48, 47, 45]), JSON.stringify(graves(s1)));
  const s2 = await som('D D/C G/B Gm/Bb', 'root', 4);
  conferir(`${nome}: D D/C G/B Gm/Bb soa com Ré, Dó, Si, Si bemol`, igual(graves(s2), [50, 48, 47, 46]), JSON.stringify(graves(s2)));
  conferir(`${nome}: baixo "Raiz" toca o baixo da barra`, igual(s2.baixo.map((v) => v % 12), [2, 0, 11, 10]), JSON.stringify(s2.baixo));

  /* ---------- Bateria ---------- */
  const bt = await ev(() => {
    FrettaAPI.setChords('C G/B Am D/C', { key: 0, meter: '4/4' }); const g = FrettaAPI.batChords().chords, nomes = Object.values(FrettaAPI.gridState().chords).map((c) => c.chord);
    const troca = FrettaAPI.swapChord({ index: 1, chord: 'G/D' }), depois = FrettaAPI.batChords().chords;
    const um = FrettaAPI.setBatChord({ bar: 1, step: 1, chord: 'F/G' }), x = FrettaAPI.setBatChord({ bar: 1, step: 1, chord: 'F/X' });
    return { g: Object.values(g), nomes, mirrored: troca.mirrored, aviso: troca.aviso || null, depois: Object.values(depois)[1], um: um.ok, x: x.ok, casa: FrettaAPI.batChords().chords[0] };
  });
  conferir(`${nome}: a Bateria guarda e mostra o baixo, sem aviso`, igual(bt.g, ['0:maj', '7:maj:11', '9:min', '2:maj:0']) && igual(bt.nomes, ['C', 'G/B', 'Am', 'D/C']) && bt.mirrored && !bt.aviso && bt.depois === '7:maj:2', JSON.stringify(bt));
  conferir(`${nome}: setBatChord aceita F/G e recusa F/X`, bt.um && !bt.x && bt.casa === '5:maj:7', JSON.stringify(bt));
  const bs = await ev(async () => {
    FrettaAPI.setChords('G/B D/C', { key: 0, meter: '4/4', bass: 'root', drums: 'off', loop: false }); FrettaAPI.setBatBass({ bar: 1, step: 5, notes: '3' }); FrettaAPI.setBatBass({ bar: 1, step: 9, notes: '5' });
    FrettaAPI.setBpm(200); __midi.length = 0; FrettaAPI.play(); await __espera(2600); FrettaAPI.stop(); await __espera(200);
    return { baixo: __midi.filter((m) => m[0] === 0x91).map((m) => m[1] % 12), acorde: __midi.filter((m) => m[0] === 0x90).map((m) => m[1]), linha: JSON.stringify(FrettaAPI.batChords().bass) };
  });
  conferir(`${nome}: na linha de baixo, R toca o baixo da barra; 3 e 5 seguem o acorde`, igual(bs.baixo.slice(0, 4), [11, 11, 2, 0]), JSON.stringify([bs.baixo, bs.linha]));
  conferir(`${nome}: o acorde da Bateria soa com o baixo no grave`, bs.acorde.length > 0 && Math.min(...bs.acorde.slice(0, 4)) % 12 === 11, JSON.stringify(bs.acorde));
  await recarrega();
  const rb = await ev(() => Object.values(FrettaAPI.batChords().chords).slice(0, 2));
  conferir(`${nome}: a Bateria reabre com o baixo`, igual(rb, ['7:maj:11', '2:maj:0']), JSON.stringify(rb));
  const antigo = await ev(() => { const d = JSON.parse(localStorage.getItem('fretta_dru')); d.chords = { 0: '7:maj' }; localStorage.setItem('fretta_dru', JSON.stringify(d)); return true; });
  await recarrega();
  conferir(`${nome}: projeto no formato antigo abre`, antigo && await ev(() => FrettaAPI.gridState().chords[Object.keys(FrettaAPI.gridState().chords)[0]].chord) === 'G');
  await ev(() => { FrettaAPI.setChords('C G/B Am', { key: 0 }); FrettaAPI.openTab({ tab: 'dru' }); }); await foto('bat');
}
await fecha();
