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
  const foto = async (n) => { if (process.env.FOTOS) await p.waitForTimeout(1200), await p.screenshot({ path: `${process.env.FOTOS}/${nome}-${n}.png` }); };
  const ev = (f, a) => p.evaluate(f, a);

  /* ---------- ler o acorde ---------- */
  const lidos = await ev(() => ['G/B', 'D/F#', 'D/C', 'C/D', 'F/G', 'Am7/G', 'Gm/Bb', 'C/C', 'C', 'C7/11', 'CM11', 'G/X', 'G/'].map((s) => { const c = FrettaAPI.parseChord(s); return c ? [c.pc, c.q, 'bass' in c ? c.bass : null] : null; }));
  conferir(`${nome}: parseChord lê o baixo, só quando difere da tônica`, igual(lidos.slice(0, 9), [[7, 'maj', 11], [2, 'maj', 6], [2, 'maj', 0], [0, 'maj', 2], [5, 'maj', 7], [9, 'm7', 7], [7, 'min', 10], [0, 'maj', null], [0, 'maj', null]]), JSON.stringify(lidos));
  conferir(`${nome}: extensão que não existe (C7/11, CM11) e baixo que não é nota são recusados`, igual(lidos.slice(9), [null, null, null, null]), JSON.stringify(lidos.slice(9)));

  const tensoes = await ev(() => ['D7/9', 'C7M/9', 'Am7/9', 'C7(9)', 'Am7(9)', 'C/9', 'D7/9/F#', 'CM7/9', 'CM7(9)'].map((s) => { const c = FrettaAPI.parseChord(s); return c ? c.q + (c.bass >= 0 ? '/' + c.bass : '') : null; }));
  conferir(`${nome}: a 9ª escrita com barra ou parênteses não se perde`, igual(tensoes, ['9', 'maj9', 'm9', '9', 'm9', 'add9', '9/6', 'maj9', 'maj9']), JSON.stringify(tensoes));

  const caixa = await ev(() => ['CM6', 'Cm6', 'CM', 'CM7', 'CMaj7', 'CMAJ7', 'CMIN7', 'CSUS4', 'CDIM7', 'CM6/E', 'CM7b5', 'CM7(b5)', 'CM7(#5)'].map((s) => { const c = FrettaAPI.parseChord(s); return c && c.q; }));
  conferir(`${nome}: M maiúsculo é maior, nunca vira menor`, igual(caixa, ['6', 'm6', 'maj', 'maj7', 'maj7', 'maj7', 'm7', 'sus4', 'dim7', '6', null, null, 'maj7#5']), JSON.stringify(caixa));

  const novos = await ev(() => ['G6/9', 'G69', 'G6(9)', 'G6/B', 'G6/9/B', 'Cm(add9)', 'Cmadd9', 'Cm11', 'Cm7(11)', 'Cm7/11', 'C7M(#11)', 'Cmaj7#11', 'Cmaj7(#11)', 'CM7#11', 'CM7(#11)', 'C7sus4(9)', 'C9sus4', 'C5', 'C5/G', 'CM6', 'CM7(9)', 'Cm7/11/Bb'].map((s) => { const c = FrettaAPI.parseChord(s); return c ? c.q + (c.bass >= 0 ? '/' + c.bass : '') : null; }));
  conferir(`${nome}: parseChord lê os tipos novos`, igual(novos, ['69', '69', '69', '6/11', '69/11', 'madd9', 'madd9', 'm11', 'm11', 'm11', 'maj7#11', 'maj7#11', 'maj7#11', 'maj7#11', 'maj7#11', '7sus49', '7sus49', '5', '5/7', '6', 'maj9', 'm11/10']), JSON.stringify(novos));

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

  /* ---------- aba Acordes ---------- */
  const ver = (chord) => ev((chord) => {
    if (chord) { const r = FrettaAPI.openTab({ tab: 'chords', chord }); if (!r.ok) return { erro: r.error }; }
    const AB = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 };
    const n = [...document.querySelectorAll('#neck .pos.sel')].map((g) => { const [s, f] = g.dataset.k.split('-').map(Number); return { s, f, p: AB[s] + f }; }).sort((a, b) => a.p - b.p);
    const t = (id) => document.getElementById(id).textContent, apertado = document.querySelector('#g-cbass [aria-pressed="true"]');
    return { nome: t('c-root') + t('c-acc') + t('c-sfx'), baixo: n.length ? n[0].p % 12 : null, corda: n.length ? n[0].s : null, resto: n.slice(1).map((x) => x.p % 12),
      vao: (() => { const f = n.map((x) => x.f).filter(Boolean); return f.length ? Math.max(...f) - Math.min(...f) : 0; })(),
      cordas: n.length === new Set(n.map((x) => x.s)).size, modo: apertado && apertado.textContent, outra: !document.getElementById('r-cbn').hidden, forma: !document.getElementById('g-shape').hidden,
      tom: t('c-tones'), pt: t('c-pt'), setima: !document.querySelector('#g-cbass [data-id="3"]').hidden };
  }, chord);
  const gb = await ver('G/B');
  conferir(`${nome}: openTab abre G/B com Si no grave`, gb.nome === 'G/B' && gb.baixo === 11 && gb.modo === '3ª' && !gb.outra && !gb.setima && /com baixo em Si/.test(gb.pt), JSON.stringify(gb));
  for (const [c, pc, modo] of [['D/F#', 6, '3ª'], ['C/G', 7, '5ª'], ['Am/C', 0, '3ª'], ['Am7/G', 7, '7ª'], ['D/C', 0, 'Outra nota'], ['C/D', 2, 'Outra nota'], ['F/G', 7, 'Outra nota'], ['Am/G', 7, 'Outra nota'], ['G/A', 9, 'Outra nota']]) {
    const r = await ver(c);
    conferir(`${nome}: ${c} mostra o baixo e a forma cabe na mão`, r.nome === c && r.baixo === pc && r.modo === modo && r.cordas && r.vao <= 4 && r.resto.length >= 2, JSON.stringify(r));
  }
  await ver('D/C');
  /* desde a 0.107.0 a escolha do baixo fica no seletor "com o baixo", que abre e fecha */
  const abreBaixo = async () => { if (await p.locator('#c-pk').isHidden()) await p.click('#c-tk'); };
  for (const s of [6, 5, 4]) {
    await abreBaixo(); await p.click(`#g-cbs [data-id="${s}"]`); const r = await ver();
    conferir(`${nome}: D/C com o baixo na ${s}ª corda`, r.corda === s && r.baixo === 0 && igual([...new Set(r.resto)].sort((a, b) => a - b), [2, 6, 9]) && r.vao <= 4, JSON.stringify(r));
  }
  const g = await ver('G');
  conferir(`${nome}: acorde sem barra volta à tônica`, g.nome === 'G' && g.modo === 'Tônica' && g.forma && g.baixo === 7, JSON.stringify(g));
  await abreBaixo(); await p.click('#g-cbass [data-id="2"]'); const q5 = await ver();
  conferir(`${nome}: o botão 5ª põe Ré no grave`, q5.nome === 'G/D' && q5.baixo === 2, JSON.stringify(q5));
  await abreBaixo(); await p.click('#g-cbass [data-id="o"]'); await abreBaixo(); await p.click('#g-cbn [data-id="9"]'); const ga = await ver();
  conferir(`${nome}: "Outra nota" escolhe G/A`, ga.nome === 'G/A' && ga.baixo === 9 && ga.outra, JSON.stringify(ga));
  await abreBaixo(); await p.click('#g-cbass [data-id="r"]');
  conferir(`${nome}: Tônica volta a G`, (await ver()).nome === 'G');
  /* a resposta do openTab é o nome que está na tela, com o baixo, em qualquer tom das Cadências */
  const resp = await ev(() => {
    const ruim = [], t = (id) => document.getElementById(id).textContent, NB = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
    for (const key of [0, 4]) {
      FrettaAPI.setChords('C', { key });
      for (const a of ['G', 'Dbm7', 'Bb7']) for (const b of NB) { const r = FrettaAPI.openTab({ tab: 'chords', chord: a + '/' + b }), n = t('c-root') + t('c-acc') + t('c-sfx'); if (r.chord !== n || r.spoken !== t('c-pt')) ruim.push([a + '/' + b, r.chord, n, r.spoken, t('c-pt')]); }
    }
    const x = FrettaAPI.openTab({ tab: 'chords', chord: 'G/B' }), y = FrettaAPI.openTab({ tab: 'chords' }), z = FrettaAPI.openTab({ tab: 'chords', chord: 'G' });
    return { ruim, x: [x.chord, x.spoken], y: y.chord, z: [z.chord, z.spoken] };
  });
  conferir(`${nome}: openTab responde o acorde com o baixo`, !resp.ruim.length && igual(resp.x, ['G/B', 'Sol maior com baixo em Si']) && resp.y === 'G/B' && igual(resp.z, ['G', 'Sol maior']), JSON.stringify([resp.ruim.slice(0, 4), resp.x, resp.y, resp.z]));

  /* todo tipo, em toda corda oferecida: o grave é o baixo pedido, as essenciais soam e a mão alcança.
     A tabela é escrita à mão, de propósito: não sai do modelo do app. A 5ª justa e a tônica podem faltar */
  const mao = await ev(async (passo) => {
    const ESS = { '': [4], m: [3], dim: [3, 6], aug: [4, 8], sus2: [2], sus4: [5], 6: [4, 9], m6: [3, 9], 7: [4, 10], '7M': [4, 11], m7: [3, 10], 'm7(b5)': [3, 6, 10], dim7: [3, 6, 9], 'm(7M)': [3, 11], '7sus4': [5, 10], '7(#5)': [4, 8, 10], '7(b5)': [4, 6, 10], '7M(#5)': [4, 8, 11],
      add9: [4, 2], '6/9': [4, 9, 2], 'm(add9)': [3, 2], m11: [3, 10, 5], '7M(#11)': [4, 11, 6], '7sus4(9)': [5, 10, 2], 5: [7], 9: [4, 10, 2], '7M(9)': [4, 11, 2], m9: [3, 10, 2], '7(b9)': [4, 10, 1], '7(#9)': [4, 10, 3], '7(#11)': [4, 10, 6], '7(b13)': [4, 10, 8], 13: [4, 10, 9],
      '13(b9)': [4, 10, 1, 9], m13: [3, 10, 9], '7M(13)': [4, 11, 9], '7(b9,b13)': [4, 10, 1, 8], '7(#9,b13)': [4, 10, 3, 8], '9(#11)': [4, 10, 2, 6], '13(#11)': [4, 10, 6, 9], 'm6/9': [3, 9, 2], 'm7(b5,9)': [3, 6, 10, 2] };
    const NB = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], AB = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }, ruim = [], semForma = [], semTonica = [];
    const tipos = new Set([...document.querySelectorAll('#g-q .hue')].map((b) => b.dataset.id)).size; let formas = 0;
    const le = () => [...document.querySelectorAll('#neck .pos.sel')].map((g) => { const [s, f] = g.dataset.k.split('-').map(Number); return { s, f, p: AB[s] + f }; }).sort((a, b) => a.p - b.p);
    /* dedos: cada pestana desenhada vale por um, e nenhuma corda dentro dela pode soar mais baixo que ela */
    const dedos = (n) => { let d = n.filter((x) => x.f).length; for (const e of document.querySelectorAll('#neck .pst title')) { const [f, a, b] = e.textContent.match(/\d+/g).map(Number), dentro = n.filter((x) => x.s <= a && x.s >= b); if (dentro.some((x) => x.f < f)) return 9; d -= dentro.filter((x) => x.f === f).length - 1; } return d; };
    for (const suf in ESS) for (let t = 0; t < 12; t += passo) { await __espera(0); for (let b = 0; b < 12; b++) {
      if (b === t) continue;
      const c = NB[t] + suf + '/' + NB[b], r = FrettaAPI.openTab({ tab: 'chords', chord: c });
      if (!r.ok) { ruim.push(c + ' recusado'); continue; }
      const bts = [...document.querySelectorAll('#g-cbs button')].filter((x) => +x.dataset.id && !x.disabled);
      if (!bts.length) { semForma.push(c); if (le().length || !/Sem forma tocável/.test(document.getElementById('cbs-hint').textContent) || !/Sem forma tocável/.test(document.getElementById('neck').textContent)) ruim.push(c + ' sem aviso'); continue; }
      for (const id of ['auto', ...bts.map((x) => x.dataset.id)]) {
        document.querySelector(`#g-cbs [data-id="${id}"]`).click(); formas++;
        const n = le(), pc = n.map((x) => x.p % 12), pr = n.map((x) => x.f).filter(Boolean), falta = ESS[suf].filter((iv) => !pc.includes((t + iv) % 12));
        if (!n.length || pc[0] !== b || (id !== 'auto' && n[0].s !== +id)) ruim.push(c + ' baixo ' + id);
        if (falta.length) ruim.push(c + ' corda ' + id + ' sem ' + falta);
        if (new Set(n.map((x) => x.s)).size !== n.length || (pr.length && Math.max(...pr) - Math.min(...pr) > 4) || (pr.length && dedos(n) > 4)) ruim.push(c + ' corda ' + id + ' não cabe: ' + n.map((x) => x.s + '-' + x.f));
        if (id === 'auto' && !pc.includes(t)) semTonica.push(c);
      }
    } }
    return { ruim, semForma, semTonica, formas, tipos, cobertos: Object.keys(ESS).length };
  }, o.isMobile ? 5 : 1); /* no celular o cálculo é o mesmo: três tônicas bastam */
  conferir(`${nome}: o teste cobre todos os tipos da aba Acordes`, mao.tipos === mao.cobertos, `${mao.cobertos} de ${mao.tipos}`);
  conferir(`${nome}: em toda forma com baixo soam as notas essenciais e a mão alcança`, !mao.ruim.length, `${mao.formas} formas, ${mao.ruim.length} com defeito ${mao.ruim.slice(0, 12).join(' | ')}`);
  console.log(`         sem forma tocável: ${mao.semForma.length} ${mao.semForma.slice(0, 12).join(' ')}; automática sem a tônica: ${mao.semTonica.length} ${mao.semTonica.slice(0, 12).join(' ')}`);
  /* ---------- tipos novos: formas sem baixo. As notas são escritas à mão: [obrigatórias, permitidas] em semitons da tônica ---------- */
  const NOVOS = { '6/9': [[0, 2, 4, 9], [0, 2, 4, 7, 9]], 'm(add9)': [[0, 2, 3], [0, 2, 3, 7]], m11: [[0, 3, 5, 10], [0, 2, 3, 5, 7, 10]], '7M(#11)': [[0, 4, 6, 11], [0, 4, 6, 7, 11]], '7sus4(9)': [[0, 2, 5, 10], [0, 2, 5, 7, 10]], 5: [[0, 7], [0, 7]],
    '13(b9)': [[0, 1, 4, 9, 10], [0, 1, 4, 7, 9, 10]], m13: [[0, 3, 9, 10], [0, 2, 3, 7, 9, 10]], '7M(13)': [[0, 4, 9, 11], [0, 2, 4, 7, 9, 11]], '7(b9,b13)': [[0, 1, 4, 8, 10], [0, 1, 4, 7, 8, 10]], '7(#9,b13)': [[0, 3, 4, 8, 10], [0, 3, 4, 7, 8, 10]],
    '9(#11)': [[0, 2, 4, 6, 10], [0, 2, 4, 6, 7, 10]], '13(#11)': [[0, 4, 6, 9, 10], [0, 2, 4, 6, 7, 9, 10]], 'm6/9': [[0, 2, 3, 9], [0, 2, 3, 7, 9]], 'm7(b5,9)': [[0, 2, 3, 6, 10], [0, 2, 3, 6, 10]] };
  const jazz = await ev(() => ['C13(b9)', 'Cm13', 'C7M(13)', 'Cmaj13', 'C7(b9,b13)', 'C7(#9,b13)', 'C7alt', 'C9(#11)', 'C13#11', 'Cm6/9', 'Cm69', 'Cm7(b5,9)', 'C7(b9,b13)/E'].map((s) => { const c = FrettaAPI.parseChord(s); return c ? c.q + (c.bass >= 0 ? '/' + c.bass : '') : null; }));
  conferir(`${nome}: parseChord lê os acordes de jazz`, igual(jazz, ['13b9', 'm13', 'maj13', 'maj13', '7b9b13', '7#9b13', '7#9b13', '9#11', '13#11', 'm69', 'm69', 'm9b5', '7b9b13/4']), JSON.stringify(jazz));
  const lista = await ev(() => { const r = FrettaAPI.setChords('C7(b9,b13) Fm6/9, Bb7(#9,b13)'); const s = FrettaAPI.chordsState().chords; FrettaAPI.undo(); return [r.ok, s]; });
  conferir(`${nome}: a vírgula dentro dos parênteses não parte o acorde`, lista[0] && lista[1].length === 3, JSON.stringify(lista));
  const formas = await ev(async ([NOVOS, passo]) => {
    const NB = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], AB = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }, ruim = []; let n = 0;
    const le = () => [...document.querySelectorAll('#neck .pos.sel')].map((g) => { const [s, f] = g.dataset.k.split('-').map(Number); return { s, f, p: AB[s] + f }; }).sort((a, b) => a.p - b.p);
    const dedos = (l) => { let d = l.filter((x) => x.f).length; for (const e of document.querySelectorAll('#neck .pst title')) { const [f, a, b] = e.textContent.match(/\d+/g).map(Number); if (!l.some((x) => x.f === f && x.s <= a && x.s >= b)) continue; const dentro = l.filter((x) => x.s <= a && x.s >= b); if (dentro.some((x) => x.f < f)) return 9; d -= dentro.filter((x) => x.f === f).length - 1; } return d; };
    const chaves = (l) => [...new Set(l.map((x) => x.s + '-' + x.f))].sort().join();
    for (const suf in NOVOS) for (let t = 0; t < 12; t += passo) {
      await __espera(0);
      const c = NB[t] + suf, r = FrettaAPI.openTab({ tab: 'chords', chord: c });
      if (!r.ok) { ruim.push(c + ' recusado'); continue; }
      const ids = [...document.querySelectorAll('#g-shape button')].filter((b) => !b.disabled).map((b) => [b.dataset.i, b.dataset.id]);
      if (!ids.length) ruim.push(c + ' sem forma');
      /* desde a 0.107.0 a régua tem um botão por posição: a mesma forma pode aparecer duas vezes.
         A mão é medida só na posição que está no braço, porque só nela a pestana está desenhada */
      const vistas = new Set();
      for (const [i, id] of ids) {
        document.querySelector(`#g-shape [data-i="${i}"]`).click(); n++;
        const copias = instances(t, FrettaAPI.parseChord(c).q).filter((x) => x.shape === id).map((x) => x.notes.map((z) => ({ s: z.s, f: z.f, p: AB[z.s] + z.f })).sort((a, b) => a.p - b.p));
        const l = copias.find((x) => chaves(le()) === chaves(x));
        if (!l) { ruim.push(`${c} ${id}: braço diferente do modelo`); continue; }
        vistas.add(id + ' ' + chaves(l));
        const ivs = l.map((x) => (x.p - t - 36) % 12), pr = l.map((x) => x.f).filter(Boolean), falta = NOVOS[suf][0].filter((i) => !ivs.includes(i)), sobra = ivs.filter((i) => !NOVOS[suf][1].includes(i));
        if (ivs[0] !== 0 || falta.length || sobra.length) ruim.push(`${c} ${id}: ${ivs}`);
        if (new Set(l.map((x) => x.s)).size !== l.length || (pr.length && Math.max(...pr) - Math.min(...pr) > 4) || dedos(l) > 4) ruim.push(`${c} ${id} não cabe: ${l.map((x) => x.s + '-' + x.f)}`);
      }
      for (const x of instances(t, FrettaAPI.parseChord(c).q)) {
        const k = x.shape + ' ' + chaves(x.notes);
        if (!vistas.has(k)) ruim.push(`${c} ${x.shape}: posição ${k} sem botão`);
      }
    }
    return { ruim, n };
  }, [NOVOS, 1]);
  conferir(`${nome}: tipos novos têm a tônica no grave, as notas certas e cabem na mão`, !formas.ruim.length, `${formas.n} formas; ${formas.ruim.length} com defeito ${formas.ruim.slice(0, 20).join(' | ')}`);

  /* ---------- seletor de baixo por função da nota ---------- */
  const botoes = () => ev(() => [...document.querySelectorAll('#g-cbass button')].filter((b) => !b.hidden).map((b) => b.textContent));
  for (const [c, modo, lista] of [['Gm9/F', '7ª', ['3ª', '5ª', '7ª']], ['C9/D', 'Outra nota', ['3ª', '5ª', '7ª']], ['C6/9/A', '6ª', ['3ª', '5ª', '6ª']], ['C7sus4(9)/F', '4ª', ['4ª', '5ª', '7ª']],
    ['Cadd9/D', 'Outra nota', ['3ª', '5ª']], ['Cadd9/E', '3ª', ['3ª', '5ª']], ['Cm11/Eb', '3ª', ['3ª', '5ª', '7ª']], ['C7M(#11)/G', '5ª', ['3ª', '5ª', '7ª']], ['C7M(#11)/F#', 'Outra nota', ['3ª', '5ª', '7ª']],
    ['C7(#11)/G', '5ª', ['3ª', '5ª', '7ª']], ['C7(#9)/E', '3ª', ['3ª', '5ª', '7ª']], ['C7(b13)/Ab', 'Outra nota', ['3ª', '5ª', '7ª']], ['C13/Bb', '7ª', ['3ª', '5ª', '7ª']], ['C6/A', '6ª', ['3ª', '5ª', '6ª']], ['Csus2/D', '2ª', ['2ª', '5ª']], ['C5/G', '5ª', ['5ª']]]) {
    const r = await ver(c), l = await botoes();
    conferir(`${nome}: ${c} marca ${modo}`, r.nome === c && r.modo === modo && igual(l, ['Tônica', ...lista, 'Outra nota']), JSON.stringify([r.nome, r.modo, l]));
  }
  await ver('Gm9'); await p.click('#g-cbass button:has-text("7ª")'); const g7 = await ver();
  conferir(`${nome}: o botão 7ª do Gm9 põe Fá no baixo`, g7.nome === 'Gm9/F', JSON.stringify(g7.nome));
  await ver('Am/C'); await p.click('#c-tq'); await p.click('#g-q .qtab[data-tab="Tensões"]'); await p.click('#g-q .qpanel[data-tab="Tensões"] [data-id="m11"]'); const mant = await ver();
  conferir(`${nome}: trocar o tipo mantém a função do baixo (3ª)`, mant.nome === 'Am11/C' && mant.modo === '3ª', JSON.stringify([mant.nome, mant.modo]));

  /* ---------- Cadências com todos os tipos: as notas que soam, escritas à mão ---------- */
  const SOA = { '7sus4': [0, 5, 7, 10], '7(#5)': [0, 4, 8, 10], '7(b5)': [0, 4, 6, 10], '7M(#5)': [0, 4, 8, 11], '7M(9)': [0, 2, 4, 7, 11], '7(#11)': [0, 4, 6, 7, 10], '7(b13)': [0, 4, 7, 8, 10],
    '6/9': [0, 2, 4, 7, 9], 'm(add9)': [0, 2, 3, 7], m11: [0, 2, 3, 5, 7, 10], '7M(#11)': [0, 4, 6, 7, 11], '7sus4(9)': [0, 2, 5, 7, 10], 5: [0, 7] };
  await som('C', 'off', 1);
  for (const suf in SOA) {
    const s = await som('G' + suf, 'off', 1), on = s.graves.map((m) => m[1]);
    const pcs = [...new Set(on.map((v) => (v - 7 + 120) % 12))].sort((a, b) => a - b), grave = Math.min(...on) % 12;
    conferir(`${nome}: G${suf} soa nas Cadências com as notas certas`, igual(pcs, SOA[suf]) && grave === 7, JSON.stringify(on));
  }
  const cq = await ev(() => {
    FrettaAPI.setChords('C', { key: 0 }); FrettaAPI.openTab({ tab: 'cad' });
    const ids = (s) => [...new Set([...document.querySelectorAll(s)].map((b) => b.dataset.id))].sort();
    const todos = ids('#g-q .hue'), cad = ids('#g-cadq .b'), ruim = [];
    for (const id of todos) { const b = document.querySelector(`#g-cadq .b[data-id="${id}"]`); if (!b) continue; b.click(); const c = FrettaAPI.chordsState().chords[0].split(':')[0], r = FrettaAPI.parseChord(c); if (!r || r.q !== id) ruim.push(id + '→' + c); }
    return { n: [todos.length, cad.length], falta: todos.filter((x) => !cad.includes(x)), ruim };
  });
  conferir(`${nome}: as Cadências têm todos os tipos da aba Acordes, em abas`, cq.n[0] === 42 && cq.n[1] === 42 && !cq.falta.length && !cq.ruim.length, JSON.stringify(cq));
  for (const aba of ['ess', 'Tríades', 'Sextas e sétimas', 'Tensões']) {
    await p.click(`#g-cadq .qtab[data-tab="${aba}"]`);
    const fora = await ev(() => [...document.querySelectorAll('#g-cadq .qtab, #g-cadq .qpanel:not([hidden]) .b')].filter((e) => { const r = e.getBoundingClientRect(); return !r.width || r.left < 0 || r.right > innerWidth + 0.5; }).map((e) => e.textContent));
    conferir(`${nome}: aba ${aba} das Cadências cabe na tela`, !fora.length && await ev(() => document.documentElement.scrollWidth <= innerWidth), JSON.stringify(fora));
  }

  /* ---------- acorde novo na Bateria: nome, som e janela ---------- */
  await ev(() => { FrettaAPI.setChords('Am', { key: 0, meter: '4/4', drums: 'off', loop: false }); FrettaAPI.setBatChord({ bar: 1, step: 1, chord: 'Cm11' }); FrettaAPI.setBatChord({ bar: 1, step: 9, chord: 'G6/9' }); FrettaAPI.openTab({ tab: 'dru' }); });
  const bn = await ev(async () => {
    const nomes = Object.values(FrettaAPI.gridState().chords).map((c) => c.chord);
    FrettaAPI.setBpm(120); __midi.length = 0; FrettaAPI.play(); await __espera(2100); FrettaAPI.stop(); await __espera(200);
    return { nomes, on: __midi.filter((m) => m[0] === 0x90).map((m) => m[1]) };
  });
  const classes = (l) => [...new Set(l.map((v) => v % 12))].sort((a, b) => a - b);
  conferir(`${nome}: a Bateria mostra Cm11 e G6/9`, igual(bn.nomes.slice(0, 2), ['Cm11', 'G6/9']), JSON.stringify(bn.nomes));
  conferir(`${nome}: Cm11 e G6/9 soam com as notas certas na Bateria`, igual(classes(bn.on), [0, 2, 3, 4, 5, 7, 9, 10, 11]), JSON.stringify(bn.on.slice(0, 16)));
  for (const i of [0, 1]) {
    const antes = await ev(() => JSON.stringify(FrettaAPI.batChords().chords));
    await ev((i) => { const k = Object.keys(FrettaAPI.batChords().chords); return k.length; }, i);
    await ev(async (i) => { const el = [...document.querySelectorAll('[data-k][data-s="on"]')][i]; el.click(); await __espera(300); }, i);
    const abriu = await ev(() => !!document.querySelector('.dr-box.crd'));
    if (abriu) await p.click('.dr-box.crd button:has-text("Aplicar")');
    conferir(`${nome}: abrir e fechar a janela do acorde ${i + 1} não troca o tipo`, abriu && await ev(() => JSON.stringify(FrettaAPI.batChords().chords)) === antes, JSON.stringify([abriu, antes]));
  }

  await ver('C9/Db'); await p.waitForTimeout(500); await ver('Gm9/F'); await p.waitForTimeout(700);
  conferir(`${nome}: sem forma tocável, o aviso aparece inteiro no braço`, await ev(() => { const e = [...document.querySelectorAll('#neck text')].find((x) => /Sem forma/.test(x.textContent)), a = e.getBoundingClientRect(), c = e.closest('.neck-scroll').getBoundingClientRect(); return a.left >= c.left && a.right <= c.right; }));
  await foto('acordes-sem-forma');
  for (const tema of ['claro', 'escuro']) { await ev((t) => { document.documentElement.dataset.theme = t; }, tema === 'escuro' ? 'dark' : 'light'); await ver('C9/Db'); await foto('acordes-' + tema); }
}
await fecha();
