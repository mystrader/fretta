/* Modelo CAGED: formas C A G E D, transposição, busca de digitações para qualquer tipo de acorde, escalas e campo harmônico. */
const MAX_FRET = 15;
const OPEN_PC = { 1: 4, 2: 11, 3: 7, 4: 2, 5: 9, 6: 4 }; // corda -> nota solta (pitch class)
const LABELS = { 0: 'R', 1: 'b9', 2: '9', 3: 'b3', 4: '3', 5: '4', 6: 'b5', 7: '5', 8: '#5', 9: '6', 10: 'b7', 11: '7' };

/* ---------- nomes e grafia das notas ---------- */
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const NAT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const PT_LETTER = { C: 'Dó', D: 'Ré', E: 'Mi', F: 'Fá', G: 'Sol', A: 'Lá', B: 'Si' };
const accVal = (a) => [...a].reduce((n, c) => n + (c === '#' ? 1 : c === 'b' ? -1 : 0), 0);
const rootPcOf = (sym) => (((NAT[sym[0]] + accVal(sym.slice(1))) % 12) + 12) % 12;

/** Grafia correta de uma nota: tônica + intervalo (semitons) + rótulo do grau ('3', 'b7', '#11'...). */
function spell(sym, iv, label) {
  const rl = sym[0];
  const num = label === 'R' ? 1 : parseInt(label.replace(/[^0-9]/g, ''), 10);
  const letter = LETTERS[(LETTERS.indexOf(rl) + ((num - 1) % 7)) % 7];
  const pc = (rootPcOf(sym) + iv) % 12;
  let d = (((pc - NAT[letter]) % 12) + 12) % 12;
  if (d > 6) d -= 12;
  /* sem duplo sustenido/bemol: usa o nome simples da mesma nota (F## vira G) */
  if (Math.abs(d) >= 2) return (d > 0 ? ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] : ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'])[pc];
  return letter + (d > 0 ? '#'.repeat(d) : 'b'.repeat(-d));
}
function ptName(sym) {
  const a = sym.slice(1);
  const acc = a === '#' ? ' sustenido' : a === 'b' ? ' bemol' : a === '##' ? ' dobrado sustenido' : a === 'bb' ? ' dobrado bemol' : '';
  return PT_LETTER[sym[0]] + acc;
}

const ROOTS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'].map((sym) => ({
  sym, pc: rootPcOf(sym), pt: ptName(sym),
}));

/* ---------- tipos de acorde ---------- */
// iv: todas as notas; must: notas que a digitação precisa conter (a tônica sempre entra); lab: rótulos próprios; h: matiz da cor
function mk(group, id, label, sfx, pt, iv, h, o) {
  o = o || {};
  const must = Array.from(new Set([0, ...(o.must || iv)]));
  return { group, id, label, sfx, pt, iv, h, must, lab: o.lab || {} };
}
const G_TRI = 'Tríades', G_SET = 'Sextas e sétimas', G_TEN = 'Tensões', G_JAZ = 'Jazz';
const QUALITIES = [
  mk(G_TRI, 'maj', 'Maior', '', 'maior', [0, 4, 7], 262),
  mk(G_TRI, 'min', 'Menor', 'm', 'menor', [0, 3, 7], 27),
  mk(G_TRI, 'dim', 'Dim', 'dim', 'diminuto', [0, 3, 6], 340),
  mk(G_TRI, 'aug', 'Aum', 'aug', 'aumentado', [0, 4, 8], 305),
  mk(G_TRI, 'sus2', 'sus2', 'sus2', 'com segunda suspensa', [0, 2, 7], 215, { lab: { 2: '2' } }),
  mk(G_TRI, 'sus4', 'sus4', 'sus4', 'com quarta suspensa', [0, 5, 7], 190),
  mk(G_TRI, '5', '5', '5', 'power chord', [0, 7], 230),

  mk(G_SET, '6', '6', '6', 'com sexta', [0, 4, 7, 9], 245, { must: [0, 4, 9], lab: { 9: '6' } }),
  mk(G_SET, 'm6', 'm6', 'm6', 'menor com sexta', [0, 3, 7, 9], 10, { must: [0, 3, 9], lab: { 9: '6' } }),
  mk(G_SET, '69', '6/9', '6/9', 'com sexta e nona', [0, 2, 4, 7, 9], 238, { must: [0, 2, 4, 9], lab: { 9: '6' } }),
  mk(G_SET, '7', '7', '7', 'com sétima', [0, 4, 7, 10], 75, { must: [0, 4, 10] }),
  mk(G_SET, 'maj7', '7M', '7M', 'com sétima maior', [0, 4, 7, 11], 175, { must: [0, 4, 11] }),
  mk(G_SET, 'm7', 'm7', 'm7', 'menor com sétima', [0, 3, 7, 10], 295, { must: [0, 3, 10] }),
  mk(G_SET, 'm7b5', 'm7(b5)', 'm7(b5)', 'meio-diminuto', [0, 3, 6, 10], 52),
  mk(G_SET, 'dim7', 'dim7', 'dim7', 'diminuto com sétima diminuta', [0, 3, 6, 9], 355, { lab: { 9: 'bb7' } }),
  mk(G_SET, 'mMaj7', 'm(7M)', 'm(7M)', 'menor com sétima maior', [0, 3, 7, 11], 322, { must: [0, 3, 11] }),
  mk(G_SET, '7sus4', '7sus4', '7sus4', 'com sétima e quarta suspensa', [0, 5, 7, 10], 135, { must: [0, 5, 10] }),
  mk(G_SET, '7#5', '7(#5)', '7(#5)', 'com sétima e quinta aumentada', [0, 4, 8, 10], 98),
  mk(G_SET, '7b5', '7(b5)', '7(b5)', 'com sétima e quinta bemol', [0, 4, 6, 10], 15),
  mk(G_SET, 'maj7#5', '7M(#5)', '7M(#5)', 'com sétima maior e quinta aumentada', [0, 4, 8, 11], 205),

  mk(G_TEN, 'add9', 'add9', 'add9', 'com nona adicionada', [0, 2, 4, 7], 152, { must: [0, 2, 4] }),
  mk(G_TEN, '9', '9', '9', 'com nona', [0, 2, 4, 7, 10], 88, { must: [0, 2, 4, 10] }),
  mk(G_TEN, 'madd9', 'm(add9)', 'm(add9)', 'menor com nona adicionada', [0, 2, 3, 7], 35, { must: [0, 2, 3] }),
  mk(G_TEN, 'maj9', '7M(9)', '7M(9)', 'com sétima maior e nona', [0, 2, 4, 7, 11], 185, { must: [0, 2, 4, 11] }),
  mk(G_TEN, 'm9', 'm9', 'm9', 'menor com nona', [0, 2, 3, 7, 10], 282, { must: [0, 2, 3, 10] }),
  mk(G_TEN, 'm11', 'm11', 'm11', 'menor com décima primeira', [0, 2, 3, 5, 7, 10], 270, { must: [0, 3, 5, 10], lab: { 5: '11' } }),
  mk(G_TEN, 'maj7#11', '7M(#11)', '7M(#11)', 'com sétima maior e décima primeira aumentada', [0, 4, 6, 7, 11], 165, { must: [0, 4, 6, 11], lab: { 6: '#11' } }),
  mk(G_TEN, '7sus49', '7sus4(9)', '7sus4(9)', 'com sétima, quarta suspensa e nona', [0, 2, 5, 7, 10], 142, { must: [0, 2, 5, 10] }),
  mk(G_TEN, '7b9', '7(b9)', '7(b9)', 'com sétima e nona menor', [0, 1, 4, 7, 10], 38, { must: [0, 1, 4, 10] }),
  mk(G_TEN, '7#9', '7(#9)', '7(#9)', 'com sétima e nona aumentada', [0, 3, 4, 7, 10], 5, { must: [0, 3, 4, 10], lab: { 3: '#9' } }),
  mk(G_TEN, '7#11', '7(#11)', '7(#11)', 'com sétima e décima primeira aumentada', [0, 4, 6, 7, 10], 125, { must: [0, 4, 6, 10], lab: { 6: '#11' } }),
  mk(G_TEN, '7b13', '7(b13)', '7(b13)', 'com sétima e décima terceira menor', [0, 4, 7, 8, 10], 110, { must: [0, 4, 8, 10], lab: { 8: 'b13' } }),
  mk(G_TEN, '13', '13', '13', 'com décima terceira', [0, 2, 4, 7, 9, 10], 62, { must: [0, 4, 9, 10], lab: { 9: '13' } }),

  mk(G_JAZ, '13b9', '13(b9)', '13(b9)', 'com décima terceira e nona menor', [0, 1, 4, 7, 9, 10], 50, { must: [0, 1, 4, 9, 10], lab: { 9: '13' } }),
  mk(G_JAZ, 'm13', 'm13', 'm13', 'menor com décima terceira', [0, 2, 3, 7, 9, 10], 255, { must: [0, 3, 9, 10], lab: { 9: '13' } }),
  mk(G_JAZ, 'maj13', '7M(13)', '7M(13)', 'com sétima maior e décima terceira', [0, 2, 4, 7, 9, 11], 195, { must: [0, 4, 9, 11], lab: { 9: '13' } }),
  mk(G_JAZ, '7b9b13', '7(b9,b13)', '7(b9,b13)', 'com sétima, nona menor e décima terceira menor', [0, 1, 4, 7, 8, 10], 25, { must: [0, 1, 4, 8, 10], lab: { 8: 'b13' } }),
  mk(G_JAZ, '7#9b13', '7(#9,b13)', '7(#9,b13)', 'alterado, com nona aumentada e décima terceira menor', [0, 3, 4, 7, 8, 10], 345, { must: [0, 3, 4, 8, 10], lab: { 3: '#9', 8: 'b13' } }),
  mk(G_JAZ, '9#11', '9(#11)', '9(#11)', 'com nona e décima primeira aumentada', [0, 2, 4, 6, 7, 10], 115, { must: [0, 2, 4, 6, 10], lab: { 6: '#11' } }),
  mk(G_JAZ, '13#11', '13(#11)', '13(#11)', 'com décima terceira e décima primeira aumentada', [0, 2, 4, 6, 7, 9, 10], 82, { must: [0, 4, 6, 9, 10], lab: { 6: '#11', 9: '13' } }),
  mk(G_JAZ, 'm69', 'm6/9', 'm6/9', 'menor com sexta e nona', [0, 2, 3, 7, 9], 18, { must: [0, 2, 3, 9], lab: { 9: '6' } }),
  mk(G_JAZ, 'm9b5', 'm7(b5,9)', 'm7(b5,9)', 'meio-diminuto com nona', [0, 2, 3, 6, 10], 65),
];
const QUALITY_BY_ID = Object.fromEntries(QUALITIES.map((q) => [q.id, q]));
const labelOf = (q, iv) => (q.lab && q.lab[iv] !== undefined ? q.lab[iv] : LABELS[iv]);

/* ---------- formas CAGED (maior, posição aberta). notes: [corda, casa, semitons] ---------- */
const SHAPES = [
  { id: 'C', key: 0, notes: [[5, 3, 0], [4, 2, 4], [3, 0, 7], [2, 1, 0], [1, 0, 4]] },
  { id: 'A', key: 9, notes: [[5, 0, 0], [4, 2, 7], [3, 2, 0], [2, 2, 4], [1, 0, 7]] },
  { id: 'G', key: 7, notes: [[6, 3, 0], [5, 2, 4], [4, 0, 7], [3, 0, 0], [2, 0, 4], [1, 3, 0]] },
  { id: 'E', key: 4, notes: [[6, 0, 0], [5, 2, 7], [4, 2, 0], [3, 1, 4], [2, 0, 7], [1, 0, 0]] },
  { id: 'D', key: 2, notes: [[4, 0, 0], [3, 2, 7], [2, 3, 0], [1, 2, 4]] },
];

const pcAt = (s, f) => (OPEN_PC[s] + f) % 12;

/**
 * Procura a digitação de um tipo de acorde na região da forma CAGED:
 * cordas contíguas, um dedo por corda, abertura de até 4 casas, todas as notas
 * essenciais, preferindo tônica no baixo e proximidade com a forma maior original.
 */
function findVoicing(base, rootPc, q, major) {
  const orig = {};
  major.forEach((n) => { orig[n.s] = n.f; });
  const fmax = Math.min(MAX_FRET, base + 4);
  const opts = {};
  for (let s = 1; s <= 6; s++) {
    opts[s] = [];
    for (let f = base; f <= fmax; f++) {
      const iv = (pcAt(s, f) - rootPc + 12) % 12;
      if (q.iv.includes(iv)) opts[s].push({ f, iv });
    }
  }
  for (const minStr of [4, 3]) {
    let best = null;
    let bestScore = -1e9;
    const cur = [];
    const evaluate = () => {
      const n = cur.length;
      if (n < minStr) return;
      const ivs = new Set(cur.map((x) => x.iv));
      for (const m of q.must) if (!ivs.has(m)) return;
      const frets = cur.map((x) => x.f);
      const span = Math.max(...frets) - Math.min(...frets);
      if (span > 4) return;
      const fingers = cur.filter((x) => x.f !== base).length;
      if (fingers > 4) return;
      let score = ivs.size * 2 + n - span * 0.4 - Math.max(0, fingers - 3) * 1.5;
      if (cur[0].iv === 0) score += 6;
      cur.forEach((x) => { score -= x.s in orig ? Math.abs(x.f - orig[x.s]) * 0.7 : 0.8; });
      const sounded = new Set(cur.map((x) => x.s));
      Object.keys(orig).forEach((s) => { if (!sounded.has(+s)) score -= 1; });
      if (score > bestScore) { bestScore = score; best = cur.map((x) => ({ ...x })); }
    };
    const rec = (s, state) => {
      if (s === 0) { evaluate(); return; }
      rec(s - 1, state === 1 ? 2 : state); // corda muda
      if (state === 2) return;
      for (const o of opts[s]) { cur.push({ s, f: o.f, iv: o.iv }); rec(s - 1, 1); cur.pop(); }
    };
    rec(6, 0);
    if (best) return best;
  }
  return null;
}

/* Digitações usuais por tipo de acorde e forma: casas da 6ª à 1ª corda, contadas a partir da base da forma (x = corda abafada).
   null = a forma não tem digitação de uso comum. Tônica sempre no baixo. */
const VOICINGS = {
  E: { min: '0 2 2 0 0 0', dim: '0 1 2 0 x x', aug: '0 x 2 1 1 x', sus4: '0 2 2 2 0 0', 6: '0 x -1 1 0 x', m6: '0 x -1 0 0 x', 7: '0 2 0 1 0 0', maj7: '0 x 1 1 0 x', m7: '0 2 0 0 0 0',
    m7b5: '0 x 0 0 -1 x', dim7: '0 x -1 0 -1 x', mMaj7: '0 2 1 0 0 0', '7sus4': '0 2 0 2 0 0', '7#5': '0 x 0 1 1 x', '7b5': '0 x 0 1 -1 x', 'maj7#5': '0 x 1 1 1 x', 9: '0 2 0 1 0 2', maj9: '0 x 1 1 0 2',
    m9: '0 2 0 0 0 2', '7b9': '0 2 0 1 0 1', '7#9': '0 2 0 1 0 3', '7#11': '0 x 0 1 -1 x', '7b13': '0 x 0 1 1 x', 13: '0 x 0 1 2 x', sus2: '0 2 4 4 0 0', add9: '0 2 4 1 0 0',
    69: '0 -1 -1 -1 0 x', madd9: '0 2 4 0 0 0', m11: '0 0 0 0 0 0', 'maj7#11': '0 x 1 1 -1 x', '7sus49': '0 0 0 -1 x x', 5: '0 2 2 x x x',
    '13b9': '0 x 0 1 2 1', 'm13': '0 x 0 0 2 x', 'maj13': '0 x 1 1 2 x', '7b9b13': '0 x 0 1 1 1', '7#9b13': '0 x 0 1 1 3', '9#11': '0 -1 0 -1 -1 x', '13#11': '0 1 0 1 2 2', 'm69': '0 -2 -1 -1 0 x', 'm9b5': '0 x 0 0 -1 2' },
  A: { min: 'x 0 2 2 1 0', dim: 'x 0 1 2 1 x', aug: 'x 0 3 2 2 x', sus2: 'x 0 2 2 0 0', sus4: 'x 0 2 2 3 0', 6: 'x 0 2 2 2 2', m6: 'x 0 x 2 1 2', 7: 'x 0 2 0 2 0', maj7: 'x 0 2 1 2 0', m7: 'x 0 2 0 1 0',
    m7b5: 'x 0 1 0 1 x', dim7: 'x 0 1 -1 1 x', mMaj7: 'x 0 2 1 1 0', '7sus4': 'x 0 2 0 3 0', '7#5': 'x 0 x 0 2 1', '7b5': 'x 0 1 0 2 x', 'maj7#5': 'x 0 3 1 2 x', add9: 'x 0 2 4 2 0', 9: 'x 0 -1 0 0 0', maj9: 'x 0 -1 1 0 x',
    m9: 'x 0 -2 0 0 x', '7b9': 'x 0 -1 0 -1 x', '7#9': 'x 0 -1 0 1 x', '7#11': 'x 0 1 0 2 x', '7b13': 'x 0 x 0 2 1', 13: 'x 0 x 0 2 2',
    69: 'x 0 -1 -1 0 0', madd9: 'x 0 2 4 1 0', m11: 'x 0 0 0 1 0', 'maj7#11': 'x 0 1 1 2 x', '7sus49': 'x 0 0 0 0 0', 5: 'x 0 2 2 x x',
    '13b9': 'x 0 -1 0 -1 2', 'm13': 'x 0 x 0 1 2', 'maj13': 'x 0 x 1 2 2', '7b9b13': 'x 0 -1 0 -1 1', '7#9b13': 'x 0 -1 0 1 1', '9#11': 'x 0 -1 0 0 -1', '13#11': 'x 0 1 0 2 2', 'm69': 'x 0 -2 -1 0 0', 'm9b5': 'x 0 -2 0 0 -1' },
  D: { min: 'x x 0 2 3 1', dim: 'x x 0 1 3 1', aug: 'x x 0 3 3 2', sus2: 'x x 0 2 3 0', sus4: 'x x 0 2 3 3', 6: 'x x 0 2 0 2', m6: 'x x 0 2 0 1', 7: 'x x 0 2 1 2', maj7: 'x x 0 2 2 2', m7: 'x x 0 2 1 1',
    m7b5: 'x x 0 1 1 1', dim7: 'x x 0 1 0 1', mMaj7: 'x x 0 2 2 1', '7sus4': 'x x 0 2 1 3', '7#5': 'x x 0 3 1 2', '7b5': 'x x 0 1 1 2', 'maj7#5': 'x x 0 3 2 2', add9: 'x x 0 -1 -2 0', 9: 'x x 0 -1 1 0', maj9: 'x x 0 -1 2 0',
    m9: 'x x 0 -2 1 0', '7b9': 'x x 0 -1 1 -1', '7#9': 'x x 0 -1 1 1', '7#11': 'x x 0 1 1 2', '7b13': 'x x 0 3 1 2', 13: null,
    69: 'x x 0 -1 0 0', madd9: null, m11: 'x x 0 0 1 1', 'maj7#11': 'x x 0 1 2 2', '7sus49': 'x x 0 0 1 0', 5: 'x x 0 2 3 x',
    '13b9': null, 'm13': null, 'maj13': null, '7b9b13': null, '7#9b13': null, '9#11': null, '13#11': null, 'm69': 'x x 0 -2 0 0', 'm9b5': null },
  C: { min: 'x 3 1 0 1 x', dim: null, aug: 'x 3 2 1 1 x', sus2: 'x 3 0 0 1 x', sus4: 'x 3 3 0 1 x', 6: 'x 3 2 2 1 x', m6: 'x 3 1 2 1 x', 7: 'x 3 2 3 1 x', maj7: 'x 3 2 0 0 0', m7: 'x 3 1 3 1 x', m7b5: null, dim7: null,
    mMaj7: 'x 3 1 0 0 x', '7sus4': 'x 3 3 3 1 x', '7#5': 'x 3 2 3 x 4', '7b5': 'x 3 2 3 x 2', 'maj7#5': 'x 3 2 1 0 0', add9: 'x 3 2 0 3 0', 9: null, maj9: 'x 3 0 0 0 0', m9: null, '7b9': null, '7#9': null,
    '7#11': 'x 3 2 3 x 2', '7b13': 'x 3 2 3 x 4', 13: 'x 3 2 3 3 5',
    69: null, madd9: 'x 3 1 0 3 x', m11: 'x 3 1 3 1 1', 'maj7#11': 'x 3 2 0 0 2', '7sus49': null, 5: null,
    '13b9': null, 'm13': null, 'maj13': null, '7b9b13': null, '7#9b13': null, '9#11': null, '13#11': null, 'm69': null, 'm9b5': null },
  G: { min: '3 1 0 0 3 3', dim: null, aug: '3 x 1 0 0 x', sus2: '3 0 0 0 3 3', sus4: '3 x 0 0 1 3', 6: '3 2 0 0 0 0', m6: '3 1 0 0 3 0', 7: '3 2 0 0 0 1', maj7: '3 2 0 0 0 2', m7: '3 1 0 0 x 1', m7b5: null, dim7: null,
    mMaj7: '3 1 0 0 x 2', '7sus4': '3 x 0 0 1 1', '7#5': '3 x 1 0 0 1', '7b5': null, 'maj7#5': '3 x 1 0 0 2', add9: '3 0 0 0 0 3', 9: '3 0 0 0 0 1', maj9: '3 0 0 0 0 2', m9: '3 0 0 3 3 1', '7b9': null,
    '7#9': '3 1 0 0 0 1', '7#11': '3 4 0 0 0 1', '7b13': '3 x 1 0 0 1', 13: '3 0 2 0 0 1',
    69: '3 2 0 2 0 0', madd9: null, m11: '3 x 3 3 1 1', 'maj7#11': null, '7sus49': '3 x 0 2 1 1', 5: null,
    '13b9': null, 'm13': null, 'maj13': null, '7b9b13': null, '7#9b13': null, '9#11': null, '13#11': null, 'm69': null, 'm9b5': null },
};
/** A mesma forma sem a tônica (o baixo toca): raiz = onde ela ficaria, só para o desenho. */
function semTonica(inst) {
  return Object.assign({}, inst, { notes: inst.notes.filter((n) => n.iv % 12 !== 0), raiz: inst.notes.filter((n) => n.iv % 12 === 0) });
}
/* posição aberta: quando a forma móvel não cabe na casa zero */
const VOICINGS_OPEN = { E: { 6: '0 2 2 1 2 0', m6: '0 2 2 0 2 0', 69: '0 2 2 1 2 2', 'maj7#11': '0 1 1 1 0 0', '7sus49': '0 0 0 2 0 2' }, A: { 9: 'x 0 2 4 2 3', '7b9': 'x 0 2 3 2 3', dim7: 'x 0 1 2 1 2' }, D: { 9: null } };
/** Notas da digitação usual; null se a forma não serve ali. */
function commonVoicing(shapeId, base, rootPc, q, major) {
  if (q.id === 'maj') return major;
  const read = (txt) => {
    const out = [];
    txt.split(' ').forEach((v, i) => { if (v !== 'x') { const s = 6 - i, f = base + +v; out.push({ s, f, iv: (pcAt(s, f + 12) - rootPc + 12) % 12 }); } });
    return out;
  };
  const tab = VOICINGS[shapeId] || {};
  if (tab[q.id] === null) return null;
  if (tab[q.id]) { const n = read(tab[q.id]); if (n.every((x) => x.f >= 0)) return n.every((x) => x.f <= MAX_FRET) ? n : null; }
  const op = base === 0 && VOICINGS_OPEN[shapeId];
  if (op && q.id in op) return op[q.id] ? read(op[q.id]) : null;
  const g = findVoicing(base, rootPc, q, major);
  /* forma calculada só entra se a tônica está no baixo e quatro dedos dão conta */
  return g && g[0].iv === 0 && g.filter((n) => n.f > 0).length - barresOf(g).reduce((t, r) => t + r.n - 1, 0) <= 4 ? g : null;
}
/** Pestanas de uma digitação: [{ f, a, b, d }] (casa, corda mais grave, mais aguda, dedo). Só quando a forma pede. */
function barresOf(notes) {
  const fr = notes.filter((n) => n.f > 0), at = {}, out = [];
  if (fr.length < 3) return out;
  notes.forEach((n) => { at[n.s] = n.f; });
  const lo = Math.min(...fr.map((n) => n.f));
  const span = (f) => {
    const s = fr.filter((n) => n.f === f).map((n) => n.s);
    if (s.length < 2) return null;
    const a = Math.max(...s), b = Math.min(...s);
    let mute = false;
    for (let k = b; k <= a; k++) { if (at[k] === undefined) mute = true; else if (at[k] < f) return null; }
    return { f, a, b, n: s.length, mute };
  };
  const x = span(lo);
  /* três agudas na mesma casa com corda muda no meio do dedo 1: deita o dedo nas agudas, não na pestana com abafada */
  if (x && x.mute && fr.length === 5 && x.n === 2 && at[1] > lo && at[1] === at[2] && at[2] === at[3]) return [{ f: at[1], a: 3, b: 1, d: 0, n: 3 }];
  if (x && (fr.length > 4 || (x.a - x.b >= 3 && !x.mute))) out.push({ f: lo, a: x.a, b: x.b, d: 1, n: x.n });
  /* ainda sobram notas para os dedos: deita outro dedo na maior sequência de cordas vizinhas na mesma casa */
  if (fr.length - (out.length ? out[0].n - 1 : 0) > 4) {
    let best = null;
    for (let s = 1; s <= 6; s++) {
      const f = at[s]; if (!f || (out.length && f === lo)) continue;
      let k = s; while (at[k + 1] === f) k++;
      if (k > s && (!best || k - s + 1 > best.n)) best = { f, a: k, b: s, d: 0, n: k - s + 1 };
    }
    if (best) out.push(best);
  }
  return out;
}

const instCache = {};
/** Todas as ocorrências das formas no braço (até MAX_FRET) para a tônica e o tipo. */
function instances(rootPc, qid) {
  const key = rootPc + ':' + qid;
  if (instCache[key]) return instCache[key];
  const q = QUALITY_BY_ID[qid];
  const out = [];
  for (const shape of SHAPES) {
    const shift = (rootPc - shape.key + 12) % 12;
    for (const base of [shift, shift + 12]) {
      const major = shape.notes.map(([s, f, iv]) => ({ s, f: f + base, iv }));
      if (major.some((n) => n.f > MAX_FRET)) continue;
      const notes = commonVoicing(shape.id, base, rootPc, q, major);
      if (!notes) continue;
      const frets = [...major, ...notes].map((n) => n.f);
      out.push({ shape: shape.id, base, notes, major, lo: Math.min(...frets), hi: Math.max(...frets) });
    }
  }
  out.sort((a, b) => a.lo - b.lo || a.hi - b.hi);
  instCache[key] = out;
  return out;
}

/** Forma mais baixa no braço para a tônica e o tipo. */
function autoShape(rootPc, qid) {
  const list = instances(rootPc, qid);
  return list.length ? list[0].shape : 'E';
}

/* ---------- escalas ---------- */
const MAJ_SEMIS = [0, 2, 4, 5, 7, 9, 11];
const degLabels = (semis) => semis.map((s, i) => {
  const d = s - MAJ_SEMIS[i];
  return (d > 0 ? '#'.repeat(d) : 'b'.repeat(-d)) + (i + 1);
});
function sc(group, id, name, pt, semis, parent, mode, degs) {
  return { group, id, name, pt, semis, parent, mode, harm: semis.length === 7, degs: degs || degLabels(semis) };
}
const SG_MAJ = 'Maior e menor natural', SG_HARM = 'Menor harmônica', SG_MEL = 'Menor melódica', SG_SYM = 'Simétricas', SG_PENT = 'Pentatônicas e blues', SG_JP = 'Japonesas', SG_EXO = 'Exóticas';
// parent/mode: escala de origem e o número do modo (1 = a própria escala de origem)
const SCALES = [
  sc(SG_MAJ, 'maj', 'Maior (Jônio)', 'maior', [0, 2, 4, 5, 7, 9, 11], 'maj', 1),
  sc(SG_MAJ, 'dor', 'Dórico', 'dórico', [0, 2, 3, 5, 7, 9, 10], 'maj', 2),
  sc(SG_MAJ, 'phr', 'Frígio', 'frígio', [0, 1, 3, 5, 7, 8, 10], 'maj', 3),
  sc(SG_MAJ, 'lyd', 'Lídio', 'lídio', [0, 2, 4, 6, 7, 9, 11], 'maj', 4),
  sc(SG_MAJ, 'mix', 'Mixolídio', 'mixolídio', [0, 2, 4, 5, 7, 9, 10], 'maj', 5),
  sc(SG_MAJ, 'nat', 'Menor natural (Eólio)', 'menor natural', [0, 2, 3, 5, 7, 8, 10], 'maj', 6),
  sc(SG_MAJ, 'loc', 'Lócrio', 'lócrio', [0, 1, 3, 5, 6, 8, 10], 'maj', 7),

  sc(SG_HARM, 'harm', 'Menor harmônica', 'menor harmônica', [0, 2, 3, 5, 7, 8, 11], 'harm', 1),
  sc(SG_HARM, 'locn6', 'Lócrio #6', 'lócrio #6', [0, 1, 3, 5, 6, 9, 10], 'harm', 2),
  sc(SG_HARM, 'ion5', 'Jônio #5', 'jônio #5', [0, 2, 4, 5, 8, 9, 11], 'harm', 3),
  sc(SG_HARM, 'dor4', 'Dórico #4', 'dórico #4', [0, 2, 3, 6, 7, 9, 10], 'harm', 4),
  sc(SG_HARM, 'phrdom', 'Frígio dominante', 'frígio dominante', [0, 1, 4, 5, 7, 8, 10], 'harm', 5),
  sc(SG_HARM, 'lyd2', 'Lídio #2', 'lídio #2', [0, 3, 4, 6, 7, 9, 11], 'harm', 6),
  sc(SG_HARM, 'superloc', 'Superlócrio bb7', 'superlócrio bb7', [0, 1, 3, 4, 6, 8, 9], 'harm', 7),

  sc(SG_MEL, 'mel', 'Menor melódica', 'menor melódica', [0, 2, 3, 5, 7, 9, 11], 'mel', 1),
  sc(SG_MEL, 'dorb2', 'Dórico b2', 'dórico b2', [0, 1, 3, 5, 7, 9, 10], 'mel', 2),
  sc(SG_MEL, 'lydaug', 'Lídio aumentado', 'lídio aumentado', [0, 2, 4, 6, 8, 9, 11], 'mel', 3),
  sc(SG_MEL, 'lyddom', 'Lídio dominante', 'lídio dominante', [0, 2, 4, 6, 7, 9, 10], 'mel', 4),
  sc(SG_MEL, 'mixb6', 'Mixolídio b6', 'mixolídio b6', [0, 2, 4, 5, 7, 8, 10], 'mel', 5),
  sc(SG_MEL, 'locn2', 'Lócrio #2', 'lócrio #2', [0, 2, 3, 5, 6, 8, 10], 'mel', 6),
  sc(SG_MEL, 'alt', 'Alterada', 'alterada', [0, 1, 3, 4, 6, 8, 10], 'mel', 7),

  sc(SG_SYM, 'wt', 'Tons inteiros', 'tons inteiros', [0, 2, 4, 6, 8, 10], null, 0, ['1', '2', '3', '#4', '#5', 'b7']),
  sc(SG_SYM, 'hw', 'Diminuta semitom-tom', 'diminuta semitom-tom', [0, 1, 3, 4, 6, 7, 9, 10], null, 0, ['1', 'b2', 'b3', '3', '#4', '5', '6', 'b7']),
  sc(SG_SYM, 'wh', 'Diminuta tom-semitom', 'diminuta tom-semitom', [0, 2, 3, 5, 6, 8, 9, 11], null, 0, ['1', '2', 'b3', '4', 'b5', 'b6', '6', '7']),

  sc(SG_PENT, 'pmin', 'Pentatônica menor', 'pentatônica menor', [0, 3, 5, 7, 10], null, 0, ['1', 'b3', '4', '5', 'b7']),
  sc(SG_PENT, 'pmaj', 'Pentatônica maior', 'pentatônica maior', [0, 2, 4, 7, 9], null, 0, ['1', '2', '3', '5', '6']),
  sc(SG_PENT, 'pm6', 'Menor 6 (som de jazz)', 'pentatônica menor 6', [0, 3, 5, 7, 9], null, 0, ['1', 'b3', '4', '5', '6']),
  sc(SG_PENT, 'pdom', 'Dominante', 'pentatônica dominante', [0, 2, 4, 7, 10], null, 0, ['1', '2', '3', '5', 'b7']),
  sc(SG_PENT, 'blues', 'Blues menor', 'blues menor', [0, 3, 5, 6, 7, 10], null, 0, ['1', 'b3', '4', 'b5', '5', 'b7']),
  sc(SG_PENT, 'bluesmaj', 'Blues maior', 'blues maior', [0, 2, 3, 4, 7, 9], null, 0, ['1', '2', 'b3', '3', '5', '6']),

  sc(SG_JP, 'hira', 'Hirajoshi', 'hirajoshi', [0, 2, 3, 7, 8], null, 0, ['1', '2', 'b3', '5', 'b6']),
  sc(SG_JP, 'insen', 'In Sen', 'in sen', [0, 1, 5, 7, 10], null, 0, ['1', 'b2', '4', '5', 'b7']),
  sc(SG_JP, 'iwato', 'Iwato', 'iwato', [0, 1, 5, 6, 10], null, 0, ['1', 'b2', '4', 'b5', 'b7']),
  sc(SG_JP, 'yo', 'Yo', 'yo', [0, 2, 5, 7, 9], null, 0, ['1', '2', '4', '5', '6']),
  sc(SG_JP, 'kumoi', 'Kumoi', 'kumoi', [0, 2, 3, 7, 9], null, 0, ['1', '2', 'b3', '5', '6']),

  sc(SG_EXO, 'dblh', 'Dupla harmônica (bizantina)', 'dupla harmônica', [0, 1, 4, 5, 7, 8, 11], null, 0),
  sc(SG_EXO, 'hungm', 'Húngara menor (cigana)', 'húngara menor', [0, 2, 3, 6, 7, 8, 11], null, 0),
  sc(SG_EXO, 'hungM', 'Húngara maior', 'húngara maior', [0, 3, 4, 6, 7, 9, 10], null, 0, ['1', '#2', '3', '#4', '5', '6', 'b7']),
  sc(SG_EXO, 'neom', 'Napolitana menor', 'napolitana menor', [0, 1, 3, 5, 7, 8, 11], null, 0),
  sc(SG_EXO, 'neoM', 'Napolitana maior', 'napolitana maior', [0, 1, 3, 5, 7, 9, 11], null, 0),
  sc(SG_EXO, 'persa', 'Persa', 'persa', [0, 1, 4, 5, 6, 8, 11], null, 0),
  sc(SG_EXO, 'enig', 'Enigmática', 'enigmática', [0, 1, 4, 6, 8, 10, 11], null, 0),
  sc(SG_EXO, 'prom', 'Prometheus', 'prometheus', [0, 2, 4, 6, 9, 10], null, 0, ['1', '2', '3', '#4', '6', 'b7']),
];
// pentatônicas: forma (base) + nota azul (blue note) que a modifica, mostrada em outra cor
const BLUE = {
  pmin: { blue: [6], label: ['b5'] }, pmaj: { blue: [3], label: ['b3'] }, pm6: { blue: [6], label: ['b5'] }, pdom: { blue: [3], label: ['b3'] },
  blues: { base: [0, 3, 5, 7, 10], blue: [6], label: ['b5'] }, bluesmaj: { base: [0, 2, 4, 7, 9], blue: [3], label: ['b3'] },
};
SCALES.forEach((s) => { const b = BLUE[s.id]; if (b) { s.base = b.base || null; s.blue = b.blue; s.blueLabel = b.label; } });
// nota(s) que diferem da pentatônica de referência: ganham destaque próprio
const DIFF = { pm6: { ref: 'pentatônica menor', semis: [9] }, pdom: { ref: 'pentatônica maior', semis: [10] } };
SCALES.forEach((s) => { const d = DIFF[s.id]; if (d) { s.diff = d.semis; s.diffRef = d.ref; } });
// acorde que também soa sobre a tônica das pentatônicas
const TONIC_Q = { pmin: 'm7', pmaj: '6', pm6: 'm6', pdom: '7' };
SCALES.forEach((s) => { if (TONIC_Q[s.id]) s.tonicQ = TONIC_Q[s.id]; });
const SCALE_BY_ID = Object.fromEntries(SCALES.map((s) => [s.id, s]));

/** Notas da escala: grau, semitons, nome grafado e pitch class. */
function scaleNotes(scale, rootSym) {
  const rp = rootPcOf(rootSym);
  return scale.semis.map((s, i) => ({
    deg: scale.degs[i], semis: s, pc: (rp + s) % 12, name: spell(rootSym, s, scale.degs[i]),
  }));
}

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const TRIAD_IDS = ['maj', 'min', 'dim', 'aug'];
const TETRAD_IDS = ['maj7', '7', 'm7', 'm7b5', 'dim7', 'mMaj7', 'maj7#5', '6', 'm6', '7b5', '7#5'];
const byIvKey = (ids) => Object.fromEntries(ids.map((id) => [QUALITY_BY_ID[id].iv.join(','), id]));
const TRIAD_KEY = byIvKey(TRIAD_IDS);
const TETRAD_KEY = byIvKey(TETRAD_IDS);

/** Campo harmônico: acordes empilhados em terças sobre cada grau (stack = 3 ou 4 notas). */
function harmonize(scale, rootSym) {
  if (!scale.harm) return null;
  const notes = scaleNotes(scale, rootSym);
  return notes.map((n, d) => {
    const pick = (k) => notes[(d + 2 * k) % 7];
    const rel = (k) => ((pick(k).semis - n.semis) % 12 + 12) % 12;
    const tri = [0, rel(1), rel(2)];
    const tet = [0, rel(1), rel(2), rel(3)];
    const triId = TRIAD_KEY[tri.join(',')] || null;
    const tetId = TETRAD_KEY[tet.join(',')] || null;
    const minor3 = tri[1] === 3;
    const num = minor3 ? NUMERALS[d].toLowerCase() : NUMERALS[d];
    const mark = triId === 'dim' ? '°' : triId === 'aug' ? '+' : '';
    const members3 = [0, 1, 2].map((k) => pick(k));
    const members4 = [0, 1, 2, 3].map((k) => pick(k));
    return { deg: d, root: n.name, rootPc: n.pc, roman: num + mark,
      tri: { qid: triId, notes: members3 }, tet: { qid: tetId, notes: members4 } };
  });
}

/**
 * Posições da escala no braço: 3 notas por corda (2 em escalas de 5 ou 6 notas), encadeadas de uma corda
 * para a seguinte. Há uma posição por nota da escala (a que começa nela na corda 6). Perto da pestana, uma corda pode levar uma nota a mais.
 * estica: na pentatônica, soma uma terceira nota em cada corda, que repete o som da primeira da corda seguinte (desenho estendido).
 * Ordenadas ao longo do braço; as que passam do nut ou da casa 15 aparecem parcialmente (full = false).
 */
const OPEN_ABS = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 };
function scalePositions(pcs, per, estica) {
  const has = new Set(pcs);
  const out = [];
  pcs.forEach((startPc, k) => {
    const raw = [];
    let last = -1;
    for (let s = 6; s >= 1; s--) {
      let f;
      if (s === 6) f = (((startPc - 4) % 12) + 12) % 12;
      else { f = 0; while (OPEN_ABS[s] + f <= last || !has.has((OPEN_ABS[s] + f) % 12)) f++; }
      const proxima = () => { let m = last + 1; while (!has.has(m % 12)) m++; return m; };
      const poe = () => { while (!has.has((OPEN_ABS[s] + f) % 12)) f++; raw.push({ s, f, pc: (OPEN_ABS[s] + f) % 12 }); f++; return OPEN_ABS[s] + f - 1; };
      /* se a próxima nota fica abaixo da corda solta seguinte, ela continua nesta corda (senão a posição pularia uma nota) */
      for (let c = 0; c < per || (s > 1 && proxima() < OPEN_ABS[s - 1]); c++) last = poe();
      if (estica) poe();
    }
    let best = null;
    for (const sh of [-12, 0, 12]) {
      const notes = raw.map((n) => ({ ...n, f: n.f + sh })).filter((n) => n.f >= 0 && n.f <= MAX_FRET);
      const full = notes.length === raw.length;
      if (!best || (full && !best.full) || (full === best.full && notes.length > best.notes.length)) best = { notes, full };
    }
    if (best.notes.length < raw.length * 0.6) return;
    const frets = best.notes.map((n) => n.f);
    out.push({ k, full: best.full, notes: best.notes, lo: Math.min(...frets), hi: Math.max(...frets) });
  });
  return out.sort((a, b) => a.lo - b.lo || a.hi - b.hi);
}


/**
 * Digitação vertical (estilo violão clássico): caixas de 4 casas (dedo 1 na casa inicial, como em jazzguitar.be), com todas as notas da escala dentro da janela.
 * Uma posição por nota da escala (a que começa nela na corda 6). Mesmo formato de scalePositions.
 */
function scalePositionsBox(pcs) {
  const has = new Set(pcs), out = [];
  pcs.forEach((startPc, k) => {
    let f0 = (((startPc - 4) % 12) + 12) % 12;
    if (f0 === 0) f0 = 0;
    const notes = [];
    for (let s = 6; s >= 1; s--) {
      for (let f = f0; f <= f0 + 3 && f <= MAX_FRET; f++) {
        const pc = (OPEN_ABS[s] + f) % 12;
        if (has.has(pc)) notes.push({ s, f, pc });
      }
    }
    if (notes.length < 8) return;
    const fr = notes.map((n) => n.f);
    out.push({ k, full: f0 + 3 <= MAX_FRET, notes, lo: Math.min(...fr), hi: Math.max(...fr) });
  });
  return out.sort((a, b) => a.lo - b.lo || a.hi - b.hi);
}

/** Digitação do acorde com a forma E, A ou D cuja tônica está na casa base (cordas 6, 5 ou 4). */
function voicingAt(shapeId, base, rootPc, qid) {
  const shape = SHAPES.find((s) => s.id === shapeId);
  const q = QUALITY_BY_ID[qid];
  if (!shape || !q) return null;
  const major = shape.notes.map(([s, f, iv]) => ({ s, f: f + base, iv }));
  if (major.some((n) => n.f > MAX_FRET)) return null;
  const notes = commonVoicing(shape.id, base, rootPc, q, major);
  return notes ? { shape: shapeId, base, notes, major } : null;
}

/**
 * Inversões sobre cordas adjacentes (tríades em posição fechada, tétrades em drop 2). `set` lista as cordas do grave ao agudo
 * (3 cordas para tríades, 4 para tétrades). inv = 0 fundamental, 1 = 1ª inversão (terça no baixo)...
 * Devolve todas as formas no braço (casas 0..MAX_FRET), com abertura de até 5 casas.
 */
function inversionShapes(rootPc, qid, inv, set, seqOverride, maxSpan) {
  const q = QUALITY_BY_ID[qid];
  const n = q.iv.length;
  if (set.length !== n) return [];
  // tríades: posição fechada; tétrades: drop 2 (R-5-7-3 na fundamental), a mais usada em acordes de 4 notas
  const seq = seqOverride || (n === 3 ? [0, 1, 2] : [0, 2, 3, 1]);
  const order = seq.map((i) => q.iv[(inv + i) % n]);
  const out = [];
  const acc = [];
  const rec = (j) => {
    if (j === n) {
      const fr = acc.map((x) => x.f).filter((f) => f > 0);
      if (fr.length && Math.max(...fr) - Math.min(...fr) > 4) return;
      if (acc[n - 1].pitch - acc[0].pitch >= (maxSpan || (n === 3 ? 12 : 17))) return;
      const all = acc.map((x) => x.f);
      out.push({ notes: acc.map(({ s, f, iv }) => ({ s, f, iv })), lo: Math.min(...all), hi: Math.max(...all) });
      return;
    }
    const s = set[j];
    const pc = (rootPc + order[j]) % 12;
    for (let f = 0; f <= MAX_FRET; f++) {
      if (pcAt(s, f) !== pc) continue;
      const pitch = OPEN_ABS[s] + f;
      if (j > 0 && pitch <= acc[j - 1].pitch) continue;
      acc.push({ s, f, iv: order[j], pitch });
      rec(j + 1);
      acc.pop();
    }
  };
  rec(0);
  return out.sort((a, b) => a.lo - b.lo || a.hi - b.hi);
}


/* ---------- arpejos, sobreposições e acorde x escala (jazz) ---------- */
const TENS = { 1: 'b9', 2: '9', 3: '#9', 4: '3', 5: '11', 6: '#11', 7: '5', 8: 'b13', 9: '13', 10: 'b7', 11: '7' };
/** Função de uma nota (em semitons a partir da tônica) em relação a um acorde: 3, 5, 7 ou tensão (9, #11, 13...). */
function funcLabel(q, semis) {
  if (q.iv.includes(semis)) return labelOf(q, semis);
  if (semis === 3) return q.iv.includes(4) ? '#9' : 'b3';
  if (semis === 8 && q.iv.includes(4) && !q.iv.includes(7)) return '#5';
  return TENS[semis];
}

/** Sobreposições de arpejo: off = semitons acima da tônica do acorde; at = grau de onde sai; why = efeito. */
const OVERLAYS = {
  maj: [
    { off: 4, q: 'min', at: '3ª', why: 'Em sobre C: 3·5·7, forma o arpejo de Cmaj7.' },
    { off: 7, q: 'maj', at: '5ª', why: 'G sobre C: 5·7·9, som de maj9.' },
    { off: 9, q: 'min', at: '6ª', why: 'Am sobre C: 6·1·3, som de C6.' },
    { off: 2, q: 'maj', at: '9ª', why: 'D sobre C: 9·#11·13, cor lídia.' },
  ],
  min: [
    { off: 3, q: 'maj', at: 'b3', why: 'Eb sobre Cm: b3·5·b7, forma o arpejo de Cm7.' },
    { off: 7, q: 'min', at: '5ª', why: 'Gm sobre Cm: 5·b7·9, som de m9.' },
    { off: 10, q: 'maj', at: 'b7', why: 'Bb sobre Cm: b7·9·11, som dórico.' },
  ],
  maj7: [
    { off: 4, q: 'm7', at: '3ª', why: 'Em7 sobre Cmaj7: 3·5·7·9, som de Cmaj9. Sem nota a evitar.' },
    { off: 7, q: 'maj', at: '5ª', why: 'Tríade de G sobre Cmaj7: 5·7·9, também soa como maj9.' },
    { off: 7, q: 'maj7', at: '5ª', why: 'Gmaj7 sobre Cmaj7: 5·7·9·#11, cor de maj7(#11), lídia.' },
    { off: 11, q: 'm7', at: '7ª', why: 'Bm7 sobre Cmaj7: 7·9·#11·13, cor lídia.' },
    { off: 2, q: 'maj', at: '9ª', why: 'Tríade de D sobre Cmaj7: 9·#11·13, cor lídia.' },
    { off: 9, q: 'm7', at: '6ª', why: 'Am7 sobre Cmaj7: 13·1·3·5, som de C6.' },
  ],
  7: [
    { off: 4, q: 'm7b5', at: '3ª', why: 'Em7(b5) sobre C7: 3·5·b7·9, som de C9.' },
    { off: 7, q: 'm7', at: '5ª', why: 'Gm7 sobre C7: 5·b7·9·11, dominante suspenso (9sus).' },
    { off: 10, q: 'maj7', at: 'b7', why: 'Bbmaj7 sobre C7: b7·9·11·13, dominante suspenso (13sus).' },
    { off: 2, q: 'maj', at: '9ª', why: 'D sobre C7: 9·#11·13, lídio dominante.' },
    { off: 6, q: '7', at: 'b5', why: 'Gb7 sobre C7: substituição por trítono. b5·b7·b9·11, som alterado.' },
    { off: 1, q: 'mMaj7', at: 'b9', why: 'Dbm(maj7) sobre C7: b9·3·#5·1, menor melódica meio tom acima, som alterado.' },
  ],
  m7: [
    { off: 3, q: 'maj7', at: 'b3', why: 'Ebmaj7 sobre Cm7: b3·5·b7·9, som de Cm9.' },
    { off: 7, q: 'm7', at: '5ª', why: 'Gm7 sobre Cm7: 5·b7·9·11, som de Cm11.' },
    { off: 10, q: 'maj', at: 'b7', why: 'Bb sobre Cm7: b7·9·11, som dórico.' },
    { off: 5, q: '7', at: '4ª', why: 'F7 sobre Cm7: 11·13·1·b3, som de dórico (Cm13).' },
    { off: 2, q: 'm7b5', at: '9ª', why: 'Dm7(b5) sobre Cm7: 9·11·b13·1, cor eólia.' },
  ],
  m7b5: [
    { off: 3, q: 'm7', at: 'b3', why: 'Ebm7 sobre Cm7(b5): b3·b5·b7·b9, cor lócria.' },
    { off: 6, q: 'maj7', at: 'b5', why: 'Gbmaj7 sobre Cm7(b5): b5·b7·b9·11, cor lócria.' },
    { off: 8, q: '7', at: 'b13', why: 'Ab7 sobre Cm7(b5): b13·1·b3·b5, lócrio #2.' },
  ],
  mMaj7: [
    { off: 3, q: 'maj7', at: 'b3', why: 'Ebmaj7 sobre Cm(maj7): b3·5·7·9, som de Cm(maj9).' },
    { off: 7, q: '7', at: '5ª', why: 'G7 sobre Cm(maj7): 5·7·9·11, o V7 do menor.' },
  ],
  dim7: [],
};
const OVERLAY_NOTE = {
  dim7: 'O dim7 é simétrico: tônica, b3, b5 e 6 formam o mesmo arpejo, que se repete a cada 3 casas. Sobre um 7(b9), toque o dim7 a partir da 3ª do dominante.',
};

/** Escalas por acorde (todas montadas sobre a tônica do acorde). rule: aplica a regra da nota a evitar. */
const CHORD_SCALES = {
  maj7: { fn: 'Imaj7 ou IVmaj7 no tom maior', list: [
    { s: 'maj', rule: true, use: 'Padrão sobre Imaj7 em tom maior. Tensões 9 e 13.' },
    { s: 'lyd', rule: true, use: 'Troca a 11 pela #11. Funciona em Imaj7 e é o som natural do IVmaj7.' },
    { s: 'pmaj', rule: false, use: 'Pentatônica maior: só 1, 2, 3, 5 e 6. Soa limpa e sem notas a evitar, mas deixa a 7M de fora.' },
  ] },
  6: { fn: 'I6, acorde de repouso', list: [
    { s: 'maj', rule: true, use: 'Padrão sobre o I6 em tom maior.' },
    { s: 'lyd', rule: true, use: 'Versão aberta, com a #11.' },
    { s: 'pmaj', rule: false, use: 'Pentatônica maior: a 6 já faz parte dela, é o jeito mais direto de tocar sobre o I6.' },
    { s: 'bluesmaj', rule: false, use: 'Blues maior: pentatônica maior com a b3 de passagem, para um som mais country e swing.' },
  ] },
  maj7sharp5: null,
  'maj7#5': { fn: 'IIImaj7(#5) ou cor sobre Imaj7', list: [
    { s: 'lydaug', rule: false, use: 'Lídio aumentado (3º modo da menor melódica): 9 e #11 disponíveis.' },
    { s: 'ion5', rule: false, use: 'Jônio #5 (3º modo da menor harmônica): mantém a 11 natural.' },
  ] },
  m7: { fn: 'ii-7, iii-7, vi-7 ou i menor modal', list: [
    { s: 'dor', rule: true, use: 'Padrão sobre ii-7 e no menor modal. Tensões 9, 11 e 13.' },
    { s: 'nat', rule: true, use: 'Eólio no vi-7 e no i menor natural. A b13 é a nota mais tensa.' },
    { s: 'phr', rule: true, use: 'Frígio no iii-7, cor escura e espanhola.' },
    { s: 'pmin', rule: false, use: 'Pentatônica menor: 1, b3, 4, 5 e b7. Escala segura sobre qualquer m7.' },
    { s: 'blues', rule: false, use: 'Blues menor: pentatônica menor com a b5 de passagem.' },
  ] },
  m6: { fn: 'i6 no menor', list: [
    { s: 'dor', rule: true, use: 'Dórico: a 6ª natural já está na escala.' },
    { s: 'mel', rule: false, use: 'Menor melódica: m6 e m(7M) dividem a escala.' },
    { s: 'pm6', rule: false, use: 'Pentatônica menor 6: a pentatônica menor com a 6 no lugar da b7. Som de jazz.' },
  ] },
  m7b5: { fn: 'iiø no tom menor ou viiø', list: [
    { s: 'locn2', rule: false, use: 'Lócrio #2: o mais usado no iiø de tom menor, com 9 natural.' },
    { s: 'loc', rule: true, use: 'Lócrio: viiø do tom maior. A b9 é a nota a evitar.' },
    { s: 'locn6', rule: false, use: 'Lócrio #6 (2º modo da menor harmônica): troca a b13 pela 13 e mantém a b9.' },
  ] },
  7: { fn: 'V7, dominante secundário ou dominante de blues', list: [
    { s: 'mix', rule: true, use: 'V7 diatônico que resolve no I. Tensões 9 e 13.' },
    { s: 'lyddom', rule: false, use: 'Para 7(#11) e substitutos por trítono (subV7).' },
    { s: 'alt', rule: false, use: 'Dominante alterado, com b9, #9, b5 e b13. Pede resolução.' },
    { s: 'mixb6', rule: false, use: 'Para 7(b13), resolvendo em acordes menores ou maiores.' },
    { s: 'phrdom', rule: false, use: 'V7(b9, b13) que resolve em tom menor (5º modo da menor harmônica).' },
    { s: 'hw', rule: false, use: 'Diminuta semitom-tom: b9, #9, #11 e 13 sobre o dominante.' },
    { s: 'pdom', rule: false, use: 'Pentatônica dominante: 1, 2, 3, 5 e b7. Simples e sem notas a evitar.' },
    { s: 'blues', rule: false, use: 'Blues menor sobre o dominante: a b3 soa como #9. É o som de blues.' },
    { s: 'wt', rule: false, use: 'Tons inteiros: cor de 7(#5) e 7(b5), som suspenso.' },
  ] },
  '7sus4': { fn: 'V7sus4 ou dominante suspenso', list: [
    { s: 'mix', rule: false, use: 'Sem terça no acorde, a 11 deixa de ser nota a evitar.' },
    { s: 'dor', rule: false, use: 'O dórico da 5ª também funciona: mesmas notas do mixolídio.' },
    { s: 'pmin', rule: false, use: 'Pentatônica menor a partir da tônica: 1, b3, 4, 5 e b7, funciona bem sem a terça no acorde.' },
  ] },
  '7b9': { fn: 'V7(b9), dominante que resolve em menor', list: [
    { s: 'phrdom', rule: false, use: 'Frígio dominante: b9 e b13, o padrão no menor.' },
    { s: 'hw', rule: false, use: 'Diminuta semitom-tom: b9, #9, #11 e 13.' },
    { s: 'alt', rule: false, use: 'Alterada: troca a 5ª por b5 e b13.' },
  ] },
  '7#9': { fn: 'dominante alterado, som de blues-rock', list: [
    { s: 'alt', rule: false, use: 'Alterada: tem #9, b9, b5 e b13.' },
    { s: 'hw', rule: false, use: 'Diminuta semitom-tom: mantém a 5ª e tem #9.' },
    { s: 'blues', rule: false, use: 'Blues menor: a b3 é a #9 do acorde, som de blues-rock.' },
  ] },
  '7#11': { fn: 'II7 (dominante de dominante) ou subV7', list: [
    { s: 'lyddom', rule: false, use: 'Lídio dominante: 9, #11 e 13 sem nota a evitar.' },
    { s: 'wt', rule: false, use: 'Tons inteiros: soa mais suspenso, sem a 5ª justa.' },
  ] },
  '7b13': { fn: 'V7(b13) resolvendo em I ou i', list: [
    { s: 'mixb6', rule: false, use: 'Mixolídio b6: só a b13 muda em relação ao mixolídio.' },
    { s: 'alt', rule: false, use: 'Alterada: se também quiser b9 e #9.' },
  ] },
  '7#5': { fn: 'V7(#5), dominante aumentado', list: [
    { s: 'wt', rule: false, use: 'Tons inteiros: padrão para 7(#5).' },
    { s: 'alt', rule: false, use: 'Alterada: inclui b9 e #9.' },
  ] },
  '7b5': { fn: 'V7(b5), subV7 ou cor cromática', list: [
    { s: 'lyddom', rule: false, use: 'Lídio dominante: a #11 faz o papel da b5.' },
    { s: 'wt', rule: false, use: 'Tons inteiros: b5 e #5 juntos.' },
    { s: 'alt', rule: false, use: 'Alterada: b9, #9, b5 e b13.' },
  ] },
  69: { fn: 'I6/9, acorde de repouso', list: [
    { s: 'maj', rule: true, use: 'Padrão sobre o I em tom maior.' },
    { s: 'lyd', rule: true, use: 'Versão aberta, com a #11.' },
    { s: 'pmaj', rule: false, use: 'Pentatônica maior: tem exatamente as notas do 6/9.' },
  ] },
  madd9: { fn: 'i menor com nona, sem sétima', list: [
    { s: 'nat', rule: true, use: 'Eólio: o menor natural, com a 9.' },
    { s: 'dor', rule: true, use: 'Dórico: troca a b6 pela 6 maior.' },
    { s: 'harm', rule: false, use: 'Menor harmônica: cor mais dramática, com a 7M de passagem.' },
  ] },
  m11: { fn: 'ii-7 ou vi-7 com a 11', list: [
    { s: 'dor', rule: true, use: 'Padrão: 9, 11 e 13 sem nota a evitar.' },
    { s: 'nat', rule: true, use: 'Eólio no vi e no i menor natural. A b13 é a nota mais tensa.' },
    { s: 'pmin', rule: false, use: 'Pentatônica menor: já traz a 11, só fica sem a 9.' },
  ] },
  'maj7#11': { fn: 'IVmaj7 ou acorde maior lídio', list: [
    { s: 'lyd', rule: false, use: 'Lídio: a escala do acorde, com 9 e 13.' },
  ] },
  '7sus49': { fn: 'V7sus4(9) ou dominante suspenso', list: [
    { s: 'mix', rule: false, use: 'Sem terça no acorde, a 11 é nota do próprio acorde.' },
    { s: 'dor', rule: false, use: 'Dórico da tônica: b3 de passagem, sem chocar com uma 3ª no acorde.' },
  ] },
  5: { fn: 'power chord, sem terça: serve ao maior e ao menor', list: [
    { s: 'pmin', rule: false, use: 'Pentatônica menor: o som de rock.' },
    { s: 'blues', rule: false, use: 'Blues menor: a pentatônica com a b5 de passagem.' },
    { s: 'pmaj', rule: false, use: 'Pentatônica maior: quando a música está no maior.' },
    { s: 'nat', rule: false, use: 'Eólio: menor natural, muito usado no metal.' },
    { s: 'mix', rule: false, use: 'Mixolídio: maior com b7.' },
  ] },
  dim7: { fn: 'viidim7 ou dim de passagem', list: [
    { s: 'wh', rule: false, use: 'Diminuta tom-semitom: o padrão sobre o dim7, com 9, 11, b13 e 7M.' },
    { s: 'hw', rule: false, use: 'Diminuta semitom-tom: tem as mesmas notas do acorde dim7 e serve para passar por ele.' },
  ] },
  mMaj7: { fn: 'i(maj7) no menor melódico ou harmônico', list: [
    { s: 'mel', rule: false, use: 'Menor melódica: padrão sobre m(7M).' },
    { s: 'harm', rule: false, use: 'Menor harmônica: com b13 em vez de 13.' },
  ] },
};
delete CHORD_SCALES.maj7sharp5;
Object.assign(CHORD_SCALES, {
  '13b9': { fn: 'V13(b9), dominante que resolve em maior ou menor', list: [
    { s: 'hw', rule: false, use: 'Diminuta semitom-tom: tem a b9 e a 13 juntas.' },
  ] },
  m13: { fn: 'ii-7 ou i menor modal, com a 13', list: [
    { s: 'dor', rule: true, use: 'Dórico: a 13 é a 6ª natural dele. Tensões 9 e 11.' },
    { s: 'mel', rule: false, use: 'Menor melódica: só de passagem, a 7ª dela é maior.' },
  ] },
  maj13: { fn: 'Imaj7 ou IVmaj7 com a 13', list: [
    { s: 'maj', rule: true, use: 'Maior da tônica: a 11 é a nota a evitar.' },
    { s: 'lyd', rule: true, use: 'Lídio: troca a 11 pela #11, sem nota a evitar.' },
  ] },
  '7b9b13': { fn: 'V7(b9,b13), dominante do tom menor', list: [
    { s: 'phrdom', rule: false, use: 'Frígio dominante: b9 e b13, o padrão no menor.' },
    { s: 'alt', rule: false, use: 'Alterada: se também quiser a #9. Sai a 5ª justa.' },
  ] },
  '7#9b13': { fn: 'dominante alterado (7alt)', list: [
    { s: 'alt', rule: false, use: 'Alterada: b9, #9, b5 e b13.' },
  ] },
  '9#11': { fn: 'II7 ou subV7 com a 9', list: [
    { s: 'lyddom', rule: false, use: 'Lídio dominante: 9, #11 e 13.' },
    { s: 'wt', rule: false, use: 'Tons inteiros: soa mais suspenso, sem a 5ª justa.' },
  ] },
  '13#11': { fn: 'II7 ou subV7 com a 13', list: [
    { s: 'lyddom', rule: false, use: 'Lídio dominante: é o próprio acorde empilhado.' },
  ] },
  m69: { fn: 'i6/9, repouso no menor', list: [
    { s: 'dor', rule: true, use: 'Dórico: a 6 e a 9 já estão nele.' },
    { s: 'mel', rule: false, use: 'Menor melódica: com a 7ª maior de passagem.' },
    { s: 'pm6', rule: false, use: 'Pentatônica menor 6: a 6 no lugar da b7.' },
  ] },
  m9b5: { fn: 'iiø com a 9', list: [
    { s: 'locn2', rule: false, use: 'Lócrio #2: tem a 9 natural.' },
  ] },
});

/** Nome de tensão de uma nota de escala em relação ao acorde (usa o grau da escala). */
function tensionName(q, semis) { return funcLabel(q, semis); }

/* escalas em que a 11ª bate na 3ª maior e é evitar, mesmo sem a regra do meio tom ligada para a escala inteira */
const ONZE_EVITAR = { 7: ['phrdom', 'mixb6'], '7b9': ['phrdom'], '7b13': ['mixb6'], '7b9b13': ['phrdom', 'mixb6'], 'maj7#5': ['ion5'] };

/** Análise acorde x escala: notas do acorde, tensões disponíveis e notas a evitar (regra do meio tom acima). */
function analyzeChordScale(rootPc, qid, sid, rule) {
  const q = QUALITY_BY_ID[qid], sc = SCALE_BY_ID[sid];
  const chord = q.iv, notes = sc.semis;
  const rows = notes.map((sm, i) => {
    const inChord = chord.includes(sm);
    const label = funcLabel(q, sm);
    let avoid = null;
    if (!inChord && qid === '7sus4' && (sm === 3 || sm === 4)) avoid = labelOf(q, 5);
    else if (!inChord && sm === 5 && ONZE_EVITAR[qid]?.includes(sid)) avoid = labelOf(q, 4);
    else if (!inChord && rule) {
      const below = chord.find((c) => ((sm - c) % 12 + 12) % 12 === 1);
      if (below !== undefined) avoid = labelOf(q, below);
    }
    return { semis: sm, pc: (rootPc + sm) % 12, deg: sc.degs[i], label, kind: inChord ? 'chord' : avoid ? 'avoid' : 'tension', avoidFrom: avoid };
  });
  const missing = chord.filter((c) => !notes.includes(c));
  return { rows, missing };
}

/* ---------- "Monte o acorde": uma nota por passo ---------- */
const CM_FALL = { maj: 'maj7', min: 'm7', sus2: 'maj7', add9: 'maj7', maj9: 'maj7', m9: 'm7', '9': '7', '13': '7', sus4: '7sus4', dim: 'dim7', aug: 'maj7#5' };
/* a primeira escada que tem o tipo é a padrão dele */
const ESCADAS = [['maj', 'maj7', 'maj9'], ['maj', 'maj7', 'maj7#11'], ['maj', '6', '69'], ['maj', 'add9'],
  ...['9', '13', '7b9', '7#9', '7#11', '7b13', '7b5'].map((q) => ['maj', '7', q]),
  ['min', 'm7', 'm9'], ['min', 'm7', 'm11'], ['min', 'madd9'], ['min', 'm6'], ['min', 'mMaj7'],
  ['dim', 'm7b5'], ['dim', 'dim7'], ['aug', '7#5'], ['aug', 'maj7#5'], ['sus4', '7sus4', '7sus49'],
  ['maj', '7', '7b9', '13b9'], ['maj', '7', '7b9', '7b9b13'], ['maj', '7', '7#9', '7#9b13'], ['maj', '7', '9', '9#11'], ['maj', '7', '13', '13#11'],
  ['maj', 'maj7', 'maj13'], ['min', 'm7', 'm13'], ['min', 'm6', 'm69'], ['dim', 'm7b5', 'm9b5']];
/** Escada do tipo; mantém a aberta se ela já tem o tipo. null = sem escada (sus2 e 5). */
function escadaDe(qid, aberta) { return (aberta && aberta.includes(qid) && aberta) || ESCADAS.find((e) => e.includes(qid)) || null; }
/* casa do cartão pelo rótulo: a 6ª ocupa a da 7ª; a 2ª e a 4ª suspensas, a da 3ª */
function casaDe(q, iv) {
  if (iv === 0) return 1;
  if (!q.iv.some((x) => x === 3 || x === 4) && (iv === 2 || iv === 5) && q.id.includes('sus')) { if (!(q.id === '7sus49' && iv === 2)) return 3; }
  const n = +labelOf(q, iv).replace(/[^0-9]/g, '');
  return n === 6 ? 7 : n;
}
/** A nota que o passo soma ou troca (quando entram duas, a que dá nome ao acorde). */
function novaNota(de, para) {
  const a = QUALITY_BY_ID[de], b = QUALITY_BY_ID[para];
  return b.iv.filter((v) => !a.iv.includes(v)).sort((x, y) => casaDe(b, y) - casaDe(b, x))[0];
}
/** Cartões Base (1 3 5 7) e Extensões (9 11 13). de = passo anterior, ou nada na tríade. */
function monteAcorde(rootPc, qid, de) {
  const q = QUALITY_BY_ID[qid], nova = de ? novaNota(de, qid) : null;
  const entrada = CHORD_SCALES[qid] || CHORD_SCALES[CM_FALL[qid]], esc = entrada.list[0];
  const linhas = analyzeChordScale(rootPc, qid, esc.s, esc.rule).rows;
  const casas = [1, 3, 5, 7, 9, 11, 13].map((casa) => {
    const iv = q.iv.find((v) => casaDe(q, v) === casa);
    if (iv !== undefined) {
      const sai = q.iv.length > 3 && (iv === 0 || iv === 7 || (casa === 9 && !q.must.includes(iv)));
      return { casa, iv, label: iv === 0 ? '1' : labelOf(q, iv), estado: iv === nova ? 'nova' : sai ? 'sai' : 'fica' };
    }
    /* a 6ª e a suspensa já estão noutra casa: a mesma nota não aparece duas vezes */
    const grau = casa === 13 ? 6 : casa === 11 ? 4 : casa === 9 ? 2 : casa;
    const l = linhas.filter((r) => +r.deg.replace(/[^0-9]/g, '') === grau && !q.iv.includes(r.semis)).sort((a, b) => (a.kind === 'avoid') - (b.kind === 'avoid'))[0];
    return l ? { casa, iv: l.semis, label: l.label, estado: l.kind === 'avoid' ? 'evitar' : 'cabe' } : null;
  }).filter(Boolean);
  return { nova, base: casas.filter((c) => c.casa < 9), ext: casas.filter((c) => c.casa > 7) };
}
/** Nome falado do grau: "7ª maior", "9ª aumentada"... */
function nomeGrau(label) {
  const fixo = { b3: '3ª menor', 7: '7ª maior', b7: '7ª menor', bb7: '7ª diminuta', b5: '5ª diminuta', '#5': '5ª aumentada', b9: '9ª menor', '#9': '9ª aumentada', '#11': '11ª aumentada', b13: '13ª menor' };
  return fixo[label] || label + 'ª';
}
/** "Faltou dedo?": o que pode sair e o que fica. */
function textoSair(qid) {
  const q = QUALITY_BY_ID[qid];
  if (q.iv.length <= 3) return 'Na tríade, as três notas ficam.';
  const opc9 = q.iv.includes(2) && !q.must.includes(2);
  const ficam = q.iv.filter((v) => v !== 0 && v !== 7 && !(opc9 && v === 2)).sort((a, b) => casaDe(q, a) - casaDe(q, b))
    .map((v) => { const l = labelOf(q, v), n = +l.replace(/[^0-9]/g, ''); return 'a ' + (n === 5 ? nomeGrau(l) : n + 'ª'); });
  const lista = ficam.slice(0, -1).join(', ') + ' e ' + ficam[ficam.length - 1];
  return 'Faltou dedo? Tire primeiro a tônica, se o baixo já toca essa nota.' + (q.iv.includes(7) ? ' Depois, a 5ª.' : '') +
    ' ' + lista[0].toUpperCase() + lista.slice(1) + ' ficam: são elas que dizem qual é o acorde.' + (opc9 ? ' A 9ª também pode sair.' : '');
}
const FRASE_TRIADE = 'É a base do acorde. Suba um passo para ouvir o que cada nota acrescenta.';
const FRASE_EVITAR = 'Fica meio tom acima da 3ª. Passe por ela, mas não pare nela.';
const F2 = 'É a 2ª nota da escala, uma oitava acima';
const FRASES = {
  'maj>maj7': 'Fica meio tom abaixo da tônica: deixa o acorde macio e sofisticado, bom para repousar em bossa, jazz e balada.',
  'maj>7': 'Fica um tom abaixo da tônica e cria atrito com a 3ª: o acorde pede para resolver, mas no blues pode ficar parado.',
  'min>m7': 'Fica um tom abaixo da tônica: tira o peso do menor e deixa o som mais solto, bom para soul, funk e bossa.',
  'min>mMaj7': 'Fica meio tom abaixo da tônica, num acorde menor: som de suspense, bom de passagem entre o menor e o m7.',
  'dim>m7b5': 'Fica um tom abaixo da tônica, sobre a tríade diminuta: som escuro e instável, bom antes do dominante nos tons menores.',
  'dim>dim7': 'Fica um tom e meio abaixo da tônica: tensão total, boa para ligar dois acordes vizinhos, como {a}, {b}dim7 e {c}m7.',
  'sus4>7sus4': 'Fica um tom abaixo da tônica, sem a 3ª por perto: som suspenso, bom logo antes do acorde com 7ª.',
  'aug>7#5': 'Fica um tom abaixo da tônica e se soma à 5ª aumentada: puxa com força para o acorde uma quarta acima.',
  'aug>maj7#5': 'Fica meio tom abaixo da tônica e se soma à 5ª aumentada: som flutuante, melhor de passagem do que de repouso.',
  'maj>6': 'Fica um tom acima da 5ª: som doce e antigo, um repouso que substitui a 7ª maior quando a melodia está na tônica.',
  'min>m6': 'Fica um tom acima da 5ª e cria atrito com a 3ª menor: som melancólico, bom para terminar em samba e bossa.',
  '7>7b5': 'A 5ª desce meio tom, sem nota a mais: som áspero e moderno, bom no dominante que resolve meio tom abaixo.',
  'maj7>maj9': F2 + ': abre o acorde sem brigar com as outras notas, bom no repouso de bossa, soul e R&B.',
  'maj>add9': F2 + ', sem 7ª no caminho: som aberto e limpo, bom em pop, rock e folk.',
  'min>madd9': F2 + ', a meio tom da 3ª menor: um atrito bonito, bom para dedilhado em balada.',
  '7>9': F2 + ': deixa o dominante mais cheio, a cara do funk, do soul e do blues.',
  'm7>m9': F2 + ': adoça o menor sem tirar o clima, bom em neo soul, bossa e jazz.',
  '6>69': F2 + ': junto com a 6ª, dá um final brilhante e sem tensão, bom em samba e jazz.',
  '7sus4>7sus49': F2 + ': suspensão cheia e moderna, boa para segurar o dominante antes de resolver.',
  '7>7b9': 'Fica meio tom acima da tônica: som tenso e dramático, bom no dominante que resolve em acorde menor.',
  '7>7#9': 'Tem o mesmo som da 3ª menor, junto com a 3ª maior: um choque áspero, a cara do blues-rock e do funk.',
  'm7>m11': 'É a 4ª, uma oitava acima, sem briga com a 3ª menor: som aberto e moderno, bom em soul e jazz.',
  'maj7>maj7#11': 'É a 4ª aumentada, uma oitava acima: som brilhante e flutuante, bom no quarto grau do tom maior.',
  '7>7#11': 'É a 4ª aumentada, uma oitava acima: som moderno e meio ácido, bom no dominante que resolve meio tom abaixo.',
  '7>7b13': 'Fica meio tom acima da 5ª: som sombrio, bom no dominante que resolve em menor. Tire a 5ª, para as duas não baterem.',
  '7>13': 'É a 6ª, uma oitava acima: deixa o dominante cheio e quente, bom em blues, samba e jazz.',
  '7b9>13b9': 'É a 6ª, uma oitava acima, junto com a 9ª menor: tensão com brilho, bom no dominante que resolve em maior.',
  '7b9>7b9b13': 'Fica meio tom acima da 5ª e soma peso à 9ª menor: o dominante clássico do tom menor, no jazz e no samba-canção.',
  '7#9>7#9b13': 'Fica meio tom acima da 5ª: com a 9ª aumentada vira o acorde alterado, de tensão forte, logo antes de resolver.',
  '9>9#11': 'É a 4ª aumentada, uma oitava acima, sobre a 9ª: som lídio e brilhante, bom no dominante que não resolve uma quarta acima.',
  '13>13#11': 'É a 4ª aumentada, uma oitava acima: empilha o lídio dominante inteiro, som de big band e fusion.',
  'maj7>maj13': 'É a 6ª, uma oitava acima: repouso largo e luminoso, bom para terminar em jazz e MPB.',
  'm7>m13': 'É a 6ª, uma oitava acima, sobre o menor com 7ª: a cor do dórico, muito usada em soul e jazz modal.',
  'm6>m69': F2 + ': repouso menor cheio e elegante, bom para terminar em bossa e jazz.',
  'm7b5>m9b5': F2 + ': suaviza o meio-diminuto, bom no segundo grau do tom menor.',
};
/** Frase do passo; sym = tônica escrita (só o exemplo do dim7 cita acordes). */
function fraseMonte(de, para, sym) {
  const f = FRASES[de + '>' + para] || '';
  return f.replace('{a}', sym).replace('{b}', () => spell(sym, 1, '#1')).replace('{c}', () => spell(sym, 2, '2'));
}
/** Primeiro acorde do "Ouvir a diferença". voz = passo atual; antes = passo anterior na mesma forma. */
function vozDiferenca(voz, antes, de, para) {
  const nova = novaNota(de, para), grave = voz.reduce((a, n) => (n.s > a.s ? n : a));
  const sem = voz.filter((n) => n.iv % 12 !== nova);
  return antes && (para === '7b5' || grave.iv % 12 === nova) ? antes : sem;
}

if (typeof module !== 'undefined') {
  module.exports = { SHAPES, QUALITIES, QUALITY_BY_ID, ROOTS, OPEN_PC, LABELS, MAX_FRET, instances, autoShape, pcAt,
    spell, ptName, labelOf, SCALES, SCALE_BY_ID, scaleNotes, harmonize, findVoicing, scalePositions, scalePositionsBox, voicingAt, inversionShapes, OVERLAYS, OVERLAY_NOTE, CHORD_SCALES, funcLabel, analyzeChordScale,
    CM_FALL, ESCADAS, escadaDe, casaDe, novaNota, monteAcorde, nomeGrau, textoSair, fraseMonte, FRASE_TRIADE, FRASE_EVITAR, vozDiferenca, semTonica };
}

