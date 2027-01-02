/* Fretta · nucleo.js: a base que todo o resto usa (portfólio, etapa 3, passo 2).
   Tem o atalho `$`, o braço `svg`, o estado `S`, a grafia das notas (chRoot, scRoot, degRoot), as fontes e três
   ajudantes pequenos (`mark`, `hx`, `fit`). Só lê o DOM e os globais dos scripts clássicos (modelo-caged.js);
   não importa nada. Movido do app.js sem mudar o código. */
export var NS = 'http://www.w3.org/2000/svg';
export var $ = function (id) { return document.getElementById(id); };
export var svg = $('neck');
/* o contexto de áudio: `AC.c` (criado por ctxOk no audio.js; midi.js e o app.js leem daqui, porque um `import` não pode ser reatribuído) */
export var AC = { c: null };
export var ROOT_BY_PC = {};
ROOTS.forEach(function (r) { ROOT_BY_PC[r.pc] = r; });
/* ---------- grafia das notas: um lugar só ----------
   chRoot: acorde solto (Dó sustenido menor, mas Ré bemol maior) · scRoot: escala, com menos acidentes · degRoot: acorde dentro de um tom */
export function mkRoot(sym) { return { sym: sym, pc: rootPcOf(sym), pt: ptName(sym) }; }
export var RT_ALT = { Db: 'C#', Eb: 'D#', 'F#': 'Gb', Ab: 'G#', Bb: 'A#' }, RT_C = {}, DEG_LB = ['1', 'b2', '2', 'b3', '3', '4', '#4', '5', 'b6', '6', 'b7', '7'];
function rtCost(sym, semis, labs) {
  return semis.reduce(function (n, v, i) {
    var num = parseInt(String(labs[i]).replace(/[^0-9]/g, ''), 10) || 1, l = LETTERS[(LETTERS.indexOf(sym[0]) + (num - 1) % 7) % 7], d = ((rootPcOf(sym) + v - NAT[l]) % 12 + 12) % 12;
    if (d > 6) d = 12 - d; return n + (d > 1 ? d + 2 : d);
  }, 0);
}
function rtBest(key, pc, only, semis, labs) {
  if (RT_C[key]) return RT_C[key];
  var a = ROOT_BY_PC[pc].sym, b = RT_ALT[a], menor = (a === 'Db' || a === 'Ab') && semis.indexOf(3) >= 0 && semis.indexOf(4) < 0;   /* Dó# e Sol# menor são os nomes usuais */
  return (RT_C[key] = mkRoot(b && only.indexOf(a) >= 0 && (menor || rtCost(b, semis, labs) < rtCost(a, semis, labs)) ? b : a));
}
export function chRoot(pc, qid) { pc = ((pc % 12) + 12) % 12; var q = QUALITY_BY_ID[qid] || QUALITY_BY_ID.maj; return rtBest('c' + pc + q.id, pc, ['Db', 'Ab'], q.iv, q.iv.map(function (v) { return labelOf(q, v); })); }
export function scRoot(pc, sid) { pc = ((pc % 12) + 12) % 12; var s = SCALE_BY_ID[sid] || SCALE_BY_ID.maj; return rtBest('s' + pc + s.id, pc, ['Db', 'Eb', 'F#', 'Ab', 'Bb'], s.semis, s.degs); }
/* nome simples: sem Dó bemol, Fá bemol, Mi sustenido e Si sustenido na tônica de um acorde */
export function rtPlain(s) { return { Cb: 'B', Fb: 'E', 'E#': 'F', 'B#': 'C' }[s] || s; }
export function degRoot(keySym, pc, qid) {
  var d = ((pc - rootPcOf(keySym)) % 12 + 12) % 12, iv = (QUALITY_BY_ID[qid] || QUALITY_BY_ID.maj).iv, lb = DEG_LB[d];
  if (iv.indexOf(3) >= 0 && iv.indexOf(4) < 0) { if (d === 1) lb = '#1'; else if (d === 8) lb = '#5'; }
  return mkRoot(rtPlain(spell(keySym, d, lb)));
}
/* nota pc com o nome que ela tem na escala sc a partir de sym */
export function scNm(sc, sym, pc) { var n = scaleNotes(sc, sym).filter(function (x) { return x.pc === ((pc % 12) + 12) % 12; })[0]; return n ? n.name : ROOT_BY_PC[((pc % 12) + 12) % 12].sym; }
/* botões de tônica acompanham a grafia do tipo ou da escala escolhida */
export function rootNames(id, fn) { [].forEach.call($(id).querySelectorAll('button'), function (b) { var r = fn(+b.dataset.id); if (b.textContent !== r.sym) { b.textContent = r.sym; b.setAttribute('aria-label', r.pt); } }); }

export var FONTS = {
  inter: { name: 'Inter', fam: "'Inter'", w1: 300, w2: 400, ui: true, g: 'Tradicionais' },
  dmsans: { name: 'DM Sans', fam: "'DM Sans'", w1: 300, w2: 400, ui: true, g: 'Tradicionais' },
  manrope: { name: 'Manrope', fam: "'Manrope'", w1: 300, w2: 400, ui: true, g: 'Tradicionais' },
  plex: { name: 'IBM Plex Sans', fam: "'IBM Plex Sans'", w1: 300, w2: 400, ui: true, g: 'Tradicionais' },
  lato: { name: 'Lato', fam: "'Lato'", w1: 300, w2: 400, ui: true, g: 'Tradicionais' },
  montserrat: { name: 'Montserrat', fam: "'Montserrat'", w1: 300, w2: 400, ui: true, g: 'Tradicionais' },
  poppins: { name: 'Poppins', fam: "'Poppins'", w1: 300, w2: 400, ui: true, g: 'Modernas' },
  jakarta: { name: 'Plus Jakarta Sans', fam: "'Plus Jakarta Sans'", w1: 300, w2: 400, ui: true, g: 'Modernas' },
  figtree: { name: 'Figtree', fam: "'Figtree'", w1: 300, w2: 400, ui: true, g: 'Modernas' },
  urbanist: { name: 'Urbanist', fam: "'Urbanist'", w1: 300, w2: 400, ui: true, g: 'Modernas' },
  nunito: { name: 'Nunito Sans', fam: "'Nunito Sans'", w1: 300, w2: 400, ui: true, g: 'Modernas' },
  raleway: { name: 'Raleway', fam: "'Raleway'", w1: 300, w2: 400, ui: true, g: 'Modernas' },
  redhat: { name: 'Red Hat Display', fam: "'Red Hat Display'", w1: 300, w2: 400, ui: true, g: 'Modernas' },
  grotesk: { name: 'Space Grotesk', fam: "'Space Grotesk'", w1: 300, w2: 400, ui: true, g: 'Com personalidade' },
  lexend: { name: 'Lexend', fam: "'Lexend'", w1: 300, w2: 400, ui: true, g: 'Com personalidade' },
  bricolage: { name: 'Bricolage Grotesque', fam: "'Bricolage Grotesque'", w1: 300, w2: 400, ui: true, g: 'Com personalidade' },
  syne: { name: 'Syne', fam: "'Syne'", w1: 400, w2: 600, g: 'Com personalidade' },
  jbmono: { name: 'JetBrains Mono', fam: "'JetBrains Mono'", w1: 200, w2: 400, g: 'Com personalidade' },
  sora: { name: 'Sora', fam: "'Sora'", w1: 100, w2: 300, g: 'Futuristas' },
  outfit: { name: 'Outfit', fam: "'Outfit'", w1: 100, w2: 300, g: 'Futuristas' },
  tomorrow: { name: 'Tomorrow', fam: "'Tomorrow'", w1: 100, w2: 300, g: 'Futuristas' },
  jura: { name: 'Jura', fam: "'Jura'", w1: 300, w2: 500, g: 'Futuristas' },
  unbounded: { name: 'Unbounded', fam: "'Unbounded'", w1: 200, w2: 400, g: 'Futuristas' },
  oxanium: { name: 'Oxanium', fam: "'Oxanium'", w1: 200, w2: 300, g: 'Futuristas' }
};

export var S = {
  tab: 'chords', label: 'iv', font: 'manrope', fing: '3nps',
  c: { root: 0, q: 'maj', shape: 'E', all: false, ghost: true, bars: true },
  i: { root: 0, q: 'maj', inv: 0, set: 0, all: true, fing: false, focus: null },
  a: { root: 0, q: 'maj7', ov: -1, base: true, div: true, pos: 0, mod: 'caged', fing: false },
  k: { root: 0, q: 'maj7', si: 0, info: 'why', view: 'bloco', pos: 0, qtab: 'Maiores' },
  p: { root: 0, grp: 'jazz', bass: 0, rhythm: 'block', click: false, id: 'maj251', step: 0, playing: false, speed: 1800, guia: true, lig: true, sound: true, info: 'como', vs: 'auto' },
  s: { root: 0, id: 'dorb2', stack: 4, deg: 0, div: true, pos: 0, others: false, overlay: true, anchor: null, blue: true, auto: true, bghost: false, vi: 0, tp: false, dq: null }
};

/* botões de um grupo: marca o ativo */
export function mark(id, val) {
  var btns = $(id).querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) btns[i].setAttribute('aria-pressed', String(btns[i].dataset.id === String(val)));
}

export function hx(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }

/* ---------- tamanho da letra do acorde ---------- */
export function fit() {
  var chord = document.querySelector('.chord'), name = $('c-name');
  var h = svg.getBoundingClientRect().height;
  if (!h) return;
  var wide = window.matchMedia('(min-width: 1081px)').matches;
  var fs = wide ? h * 0.52 : Math.min(window.innerWidth * 0.22, 104);
  chord.style.setProperty('--fs', Math.round(fs) + 'px');
  chord.style.setProperty('--ct', wide ? Math.round(h * 0.13) + 'px' : '0px');
  chord.style.setProperty('--cb', '0px');
  var extra = wide ? Math.max(0, chord.getBoundingClientRect().bottom - svg.getBoundingClientRect().bottom) : 0;
  chord.style.setProperty('--cb', '0px');
  /* alinhamento óptico: tira o espaço interno da fonte à esquerda da letra */
  try {
    var rc = $('c-root'), cs = getComputedStyle(rc), cx = (fit.cv = fit.cv || document.createElement('canvas').getContext('2d'));
    cx.font = cs.fontWeight + ' ' + Math.round(fs) + 'px ' + cs.fontFamily;
    var mt = cx.measureText(rc.textContent);
    chord.style.setProperty('--lb', (-Math.max(0, -mt.actualBoundingBoxLeft)).toFixed(1) + 'px');
  } catch (e) { /* mantém o padrão */ }
  var avail = chord.clientWidth;
  if (avail && name.scrollWidth > avail) chord.style.setProperty('--fs', Math.floor(fs * avail / name.scrollWidth * 0.97) + 'px');
}
