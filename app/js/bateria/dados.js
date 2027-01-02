/* Fretta · bateria/dados.js: as tabelas da Bateria (portfólio, etapa 3, passo 4).
   Peças (`DRL`), compassos (`DM`), níveis (`DLV`), estilos prontos (`DPRE`), ícones (`DIC`), harmonia e padrões de cada estilo, e as funções puras que os leem.
   `DV` guarda as variáveis que mais de um módulo reatribui; `LIG` são os ganchos para quem fica acima (o app.js e as telas): quem toca não importa quem desenha.
   Camada 3: só importa da base e do som. */
import { S, scRoot } from 'fretta/nucleo';

/* variáveis reatribuídas por mais de um módulo (import não deixa reatribuir): cada uma mora aqui como propriedade */
var DV = {};
/* ganchos para quem fica acima da Bateria: cada módulo de cima e o app.js registram o que os de baixo chamam */
var LIG = {};
function ligar(nome, pega, poe) { Object.defineProperty(LIG, nome, { get: pega, set: poe, enumerable: true, configurable: true }); }

/* =====================================================================
   BATERIA: caixa de ritmos com sons gravados (CC0) e bateria sintetizada de reserva
   ===================================================================== */
/* peças de cima para baixo; smp = nome do arquivo em sounds/drums, smpB = versão com vassourinha, syn = som sintetizado de reserva;
   vr = variações gravadas, sorteadas sem repetir a anterior; ad = segundos de adianto, porque as mãos da palma chegam espalhadas */
var DRL = [
  { id: 'c', n: 'Prato de ataque', smp: 'crash', syn: 'c' },
  { id: 'ab', n: 'Abafar pratos', fx: 1 },
  { id: 'rd', n: 'Prato de condução', smp: 'ride', smpB: 'ride-brush', syn: 'rd' },
  { id: 'rb', n: 'Sino do prato', smp: 'ride-bell', syn: 'rd' },
  { id: 'h', n: 'Chimbal', smp: 'hat-closed', smpB: 'hat-closed-brush', syn: 'h' },
  { id: 'hm', n: 'Chimbal meio aberto', smp: 'hat-open', syn: 'a' },
  { id: 'a', n: 'Chimbal aberto', smp: 'hat-open', syn: 'a' },
  { id: 'p', n: 'Pedal do chimbal', smp: 'hat-pedal', syn: 'p' },
  { id: 't', n: 'Tom agudo', smp: 'tom-high', syn: 't1' },
  { id: 'u', n: 'Tom grave', smp: 'tom-low', syn: 't3' },
  { id: 's', n: 'Caixa', smp: 'snare', smpB: 'snare-brush', syn: 's' },
  { id: 'fl', n: 'Caixa com flam', smp: 'snare', smpB: 'snare-brush', syn: 's' },
  { id: 'ru', n: 'Rufo de caixa', smp: 'snare', smpB: 'snare-brush', syn: 's' },
  { id: 'x', n: 'Aro (cross-stick)', smp: 'sidestick', syn: 'r' },
  { id: 'cl', n: 'Palma', vr: ['clap-1', 'clap-2', 'clap-3'], ad: 0.018, syn: 'cl' },
  { id: 'k', n: 'Bumbo', smp: 'kick', syn: 'k' }
];
/* as oito peças de um kit básico, uma para cada pad do teclado MIDI: aparecem mesmo vazias */
var DRCORE = { c: 1, rd: 1, h: 1, a: 1, t: 1, u: 1, s: 1, k: 1 };
var DRTRIM = { c: 0.6, rd: 0.7, rb: 0.7, h: 0.7, hm: 0.6, a: 0.6, p: 0.7, t: 0.95, u: 0.95, s: 1, fl: 1, ru: 0.95, x: 0.95, cl: 0.85, k: 1.05 };
/* realismo: sala curta ou grande atrás de cada peça, e variação de afinação a cada batida (sem repetir a mesma amostra igual) */
var DROOM = { s: 0.22, fl: 0.22, ru: 0.2, x: 0.18, cl: 0.22, t: 0.2, u: 0.2, k: 0.07, h: 0.04, hm: 0.05, p: 0.04 }, DROOMK = { k: 0.07, s: 0.22, r: 0.18, t1: 0.2, t2: 0.2, t3: 0.2, h: 0.04 }, DRRV = [0, 0.008, 0.016, 0.026];
/* n = passos por compasso, sp = passos por tempo, bt = tempos */
var DM = { '44': { n: 16, sp: 4, bt: 4, name: '4/4' }, '44t': { n: 12, sp: 3, bt: 4, name: '4/4 ternário' }, '34': { n: 12, sp: 4, bt: 3, name: '3/4' }, '24': { n: 8, sp: 4, bt: 2, name: '2/4' }, '68': { n: 6, sp: 3, bt: 2, name: '6/8', st: 240, ts: [6, 3], qf: 1.5 }, '54': { n: 20, sp: 4, bt: 5, name: '5/4' },
  '78': { n: 14, sp: 2, bt: 7, f: 2, name: '7/8', st: 120, ts: [7, 3] }, '98': { n: 9, sp: 3, bt: 3, name: '9/8', st: 240, ts: [9, 3], qf: 1.5 }, '128': { n: 12, sp: 3, bt: 4, name: '12/8', st: 240, ts: [12, 3], qf: 1.5 } }; /* f = tempos por batida do andamento (no 7/8 o andamento é a semínima) */
var DR_MAXB = 64, DR_COMPACT = 7; /* teto de compassos da Bateria; acima de DR_COMPACT o mapa de compassos fica abreviado, como no celular */
/* levadas de acordes, por compasso (uma ou duas linhas que se alternam). X forte, x normal, o leve, c curto, C curto e forte.
   off = só contratempo: a troca de acorde espera a próxima batida; st = palhetada para baixo e para cima */
var DLV = {
  '44': [
    { id: 'tempo', n: 'A cada tempo', p: ['x...x...x...x...'] }, { id: 'pop', n: 'Pop e balada', st: 1, p: ['X...x.x...x.x.x.'] },
    { id: 'col', n: 'Colcheias', p: ['X.o.x.o.X.o.x.o.'] }, { id: 'bossa', n: 'Bossa nova', p: ['x.....c.....x...', '....x.....c.....'] },
    { id: 'reg', n: 'Reggae', off: 1, p: ['....c.......c...'] }, { id: 'ctr', n: 'Contratempo', off: 1, p: ['..c...c...c...c.'] },
    { id: 'funk', n: 'Funk', p: ['C..c..c...c.c...'] }, { id: 'char', n: 'Charleston', p: ['x.....c.........'] },
    { id: 'semi', n: 'Semicolcheias', p: ['XoxoXoxoXoxoXoxo'] }, { id: 'salsa', n: 'Salsa', off: 1, p: ['X...c.c...c...c.', '..c...c...c...c.'] }],
  '44t': [
    { id: 'quatro', n: 'Quatro no compasso', p: ['c..C..c..C..'] }, { id: 'char', n: 'Charleston', p: ['x....c......'] },
    { id: 'shuf', n: 'Shuffle', p: ['x.cx.cx.cx.c'] }, { id: 'terc', n: 'Tercinas', p: ['XooxooXooxoo'] },
    { id: 'ctr', n: 'Contratempo', off: 1, p: ['..c..c..c..c'] }, { id: 'jazz', n: 'Jazz sincopado', p: ['x....c......', '..c.....c...'] }],
  '34': [{ id: 'valsa', n: 'Valsa', p: ['x...c...c...'] }, { id: 'jw', n: 'Valsa de jazz', p: ['x.....c.....'] }, { id: 'tempo', n: 'A cada tempo', p: ['x...x...x...'] }],
  '24': [{ id: 'b332', n: '3 + 3 + 2', p: ['X..x..x.'] }, { id: 'samba', n: 'Samba', off: 1, p: ['X.c..c.c', '.c..c.c.'] }, { id: 'ctr', n: 'Contratempo', off: 1, p: ['..c...c.'] }, { id: 'tempo', n: 'A cada tempo', p: ['x...x...'] }],
  '68': [{ id: 'puls', n: 'Dois pulsos', p: ['X..x..'] }, { id: 'cols', n: 'Colcheias', p: ['Xooxoo'] }],
  '54': [{ id: 'cinco', n: '3 + 2', p: ['x.....c.....x...c...'] }, { id: 'tempo', n: 'A cada tempo', p: ['x...x...x...x...x...'] }],
  '78': [], '98': [{ id: 'puls', n: 'Três pulsos', p: ['X..x..x..'] }, { id: 'cols', n: 'Colcheias', p: ['XooxooXoo'] }],
  '128': [{ id: 'puls', n: 'Quatro pulsos', p: ['X..x..X..x..'] }, { id: 'cols', n: 'Colcheias', p: ['XooxooXooxoo'] }, { id: 'bal', n: 'Balada', p: ['X..x.xX..x.x'] }]
};
/* levada que combina com cada estilo da Bateria */
var DLVS = { rock8: 'col', rock16: 'semi', gallop: 'col', popd: 'pop', bal1: 'pop', half: 'tempo', jrock: 'funk', f16: 'funk', funk: 'funk', bossa: 'bossa', bossas: 'bossa', reggae: 'reg', swing: 'quatro', swingb: 'quatro', shuffle: 'shuf', bal2: 'cols', valsa: 'valsa', jwaltz: 'jw', samba: 'samba', sambas: 'samba', baiao: 'b332', polca: 'ctr', march: 'ctr', bal68: 'cols', cinco: 'cinco', rkcl: 'col', rkref: 'pop', rkgh: 'pop', rk60: 'tempo', rktom: 'tempo', rkshf: 'shuf', rkhts: 'shuf', hard: 'col', pesad: 'tempo', punk: 'col', dbeat: 'col', metal: 'col', disco: 'ctr', house: 'ctr', pop16: 'pop', dembow: 'tempo', dnb: 'tempo', boom: 'char', trap: 'tempo', neo: 'char', soul: 'tempo', funkl: 'funk', bop: 'jazz', blues: 'shuf', sambap: 'samba', ijexa: 'ctr', salsa: 'salsa', chacha: 'tempo', rkcad: 'pop', rkcadt: 'tempo', afro: 'puls', blues128: 'cols', nove: 'puls', sete223: 'gru', sete232: 'gru', sete322: 'gru', ska: 'ctr', step: 'reg', train: 'ctr', choro: 'b332', funkrj: 'tempo', tambz: 'tempo', xote: 'ctr', arrasta: 'ctr', frevo: 'ctr', maraca: 'tempo', chamame: 'cols', guarania: 'valsa', polcapy: 'cols', vanera: 'ctr', milonga: 'b332' };
function dLv(id) { id = id === undefined ? S.dr.lv : id; return id ? DLV[S.dr.m].filter(function (x) { return x.id === id; })[0] || null : null; }
/* suingue em porcentagem do tempo: 50 reto, 67 tercina, 75 colcheia pontuada; 0 a 3 são os níveis antigos */
function swN(v) { return [50, 55, 60, 67][v] || (v >= 50 && v <= 75 ? Math.round(v) : 50); }
function swD(v) { return v === 67 ? 1 / 6 : (v - 50) / 100; }
function drSwOff(kb) { var D = S.dr, q = kb % 4, d; if (DM[D.m].sp !== 4 || D.sw <= 50) return 0; d = swD(D.sw); return q === 2 ? d : q & 1 ? d / 2 : 0; }
/* x normal, X acento, o nota fantasma. r: uma string por compasso (repetida) ou uma lista com uma string para cada compasso */
var DPRE = [
  { id: 'tribal', g: 'Outros', n: 'Tribal', m: '44', bars: 2, bpm: 92, tip: 'O tom grave no lugar do chimbal, com o tom agudo respondendo no fim da frase. Aro no 2 e no 4 e bumbo nos quatro tempos.', r: { u: ['X..x..X...X.x...', 'X..x..X..x..X...'], t: ['......x.x.....xx', '..x...x...x.x.xx'], x: '....x.......x...', k: 'X...X...X...X...' } },
  { id: 'tribal68', g: 'Outros', n: 'Tribal 6/8', m: '68', bars: 2, bpm: 76, tip: 'Pulso ternário em roda: o tom grave marca os dois tempos, o agudo preenche e o pedal do chimbal segura o segundo tempo.', r: { u: ['X.xX..', 'X.xX.x'], t: ['.x..xx', '.x..x.'], p: '...x..', k: 'X..x..' } },
  { id: 'swing', g: 'Jazz', n: 'Swing', m: '44t', bpm: 112, tip: 'Condução do prato em tercinas, pedal do chimbal no 2 e no 4 e bumbo bem leve em todos os tempos.', r: { rd: 'x..X.xx..X.x', p: '...X.....X..', k: 'o..o..o..o..', s: '.......o....' } },
  { id: 'swingb', g: 'Jazz', n: 'Swing com vassourinhas', m: '44t', bpm: 112, kit: 'br', tip: 'O mesmo swing com sons de vassourinha, bom para tocar baixo e perto do violão.', r: { rd: 'x..X.xx..X.x', p: '...X.....X..', k: 'o..o..o..o..', s: '...x.....x..' } },
  { id: 'rock8', g: 'Rock', n: 'Rock 8', m: '44', bpm: 112, tip: 'Chimbal em colcheias, caixa no 2 e no 4 e bumbo no 1, no 3 e na colcheia seguinte.', r: { h: 'X.x.X.x.X.x.X.x.', s: '....X.......X...', k: 'X.......X.x.....' } },
  { id: 'rock16', g: 'Rock', n: 'Rock 16', m: '44', bpm: 100, tip: 'Chimbal em semicolcheias, com as notas entre os tempos bem leves.', r: { h: 'XoxoXoxoXoxoXoxo', s: '....X.......X...', k: 'X.....x...X.....' } },
  { id: 'popd', g: 'Rock', n: 'Pop dançante', m: '44', bpm: 118, tip: 'Bumbo em todos os tempos e chimbal aberto nos contratempos.', r: { k: 'X...X...X...X...', a: '..X...X...X...X.', s: '....X.......X...' } },
  { id: 'jrock', g: 'Fusão', n: 'Jazz-rock', m: '44', bpm: 104, tip: 'Condução em colcheias, notas fantasma na caixa e bumbo sincopado.', r: { rd: 'X.x.X.x.X.x.X.x.', s: '..o.X..o.o..X.o.', k: 'X.....x..x....x.' } },
  { id: 'f16', g: 'Fusão', n: 'Fusão 16', m: '44', bpm: 98, tip: 'Chimbal em semicolcheias, caixa no 2 e no 4 com fantasmas e bumbo sincopado.', r: { h: 'XoxoXoxoXoxoXoxo', s: '....X..o.o..X..o', k: 'X..x..x...x.....' } },
  { id: 'funk', g: 'Fusão', n: 'Funk', m: '44', bpm: 100, tip: 'Fantasmas na caixa e bumbo sincopado sobre o chimbal em semicolcheias.', r: { h: 'XxoxXxoxXxoxXxox', s: 'o...X..o.o..X..o', k: 'X..x..x...x...x.' } },
  { id: 'bossa', g: 'Bossa nova', n: 'Bossa nova', m: '44', bars: 2, bpm: 112, tip: 'Dois compassos: aro na clave da bossa (a última batida cai no "e" do 3), chimbal em colcheias e bumbo com antecipações.', r: { h: 'X.x.X.x.X.x.X.x.', x: ['x.....x.....x...', '....x.....x.....'], k: 'X.....x.X.....x.' } },
  { id: 'bossas', g: 'Bossa nova', n: 'Bossa suave', m: '44', bars: 2, bpm: 100, kit: 'br', tip: 'A mesma clave com vassourinhas, mais leve e em andamento calmo.', r: { h: 'x.x.x.x.x.x.x.x.', x: ['x.....x.....x...', '....x.....x.....'], k: 'x.....o.x.....o.' } },
  { id: 'samba', g: 'Brasil', rg: 'Rio', n: 'Samba', m: '24', bpm: 100, tip: 'Em 2/4: bumbo marcando o segundo tempo, aro em 3 + 3 + 2 e caixa fantasma.', r: { k: 'o...X...', x: 'x..x..x.', s: 'o.o.o.o.', h: 'x.x.x.x.' } },
  { id: 'bal1', g: 'Balada', n: 'Balada com aro', m: '44', bpm: 68, tip: 'Aro no 2 e no 4, chimbal em colcheias suaves e bumbo discreto.', r: { h: 'x.x.x.x.x.x.x.x.', x: '....X.......X...', k: 'X.......x.x.....' } },
  { id: 'bal2', g: 'Balada', n: 'Balada 12/8', m: '128', bpm: 60, tip: 'Pulso ternário lento: cada tempo tem três notas e a caixa cai no 2 e no 4.', r: { h: 'XooXooXooXoo', s: '...X.....X..', k: 'X.....X....x' } },
  { id: 'valsa', g: 'Balada', n: 'Valsa', m: '34', bpm: 108, tip: 'Em 3/4: bumbo no 1 e caixa leve no 2 e no 3.', r: { k: 'X...........', s: '....x...x...', h: 'x.x.x.x.x.x.' } },
  { id: 'shuffle', g: 'Outros', n: 'Shuffle', m: '44t', bpm: 116, tip: 'Pulso de tercinas usando a primeira e a terceira de cada tempo, com a caixa no 2 e no 4.', r: { h: 'X.xX.xX.xX.x', s: '...X.....X..', k: 'X.....X.....' } },
  { id: 'polca', g: 'Outros', n: 'Polca europeia', m: '24', bpm: 112, tip: 'Em 2/4: bumbo no 1, caixa no 2 e chimbal em colcheias.', r: { k: 'X.......', s: '....X...', h: 'x.x.x.x.' } },
  { id: 'sambas', g: 'Brasil', rg: 'Rio', n: 'Samba suave', m: '24', bpm: 92, kit: 'br', tip: 'O samba com vassourinhas: bumbo leve no 2, aro em 3 + 3 + 2 e chimbal em colcheias.', r: { k: 'o...x...', x: 'x..x..x.', h: 'x.x.x.x.' } },
  { id: 'baiao', g: 'Brasil', rg: 'Nordeste', n: 'Baião', m: '24', bpm: 96, tip: 'Versão simplificada em 2/4: bumbo no 1, na semicolcheia antes do 2 e no 2, aro nos contratempos.', r: { k: 'X..xX...', x: '..x...x.', h: 'x.x.x.x.' } },
  { id: 'march', g: 'Brasil', rg: 'Rio', n: 'Marchinha', m: '24', bpm: 108, tip: 'Em 2/4: bumbo em cada tempo e caixa em colcheias.', r: { k: 'X...X...', s: 'x.x.x.x.' } },
  { id: 'jwaltz', g: 'Jazz', n: 'Valsa de jazz', m: '34', bpm: 120, sw: 2, tip: 'Em 3/4 com swing: prato no 1, no 2, no \u201ce\u201d do 2 e no 3, pedal do chimbal no 2 e no 3.', r: { rd: 'X...x.x.x...', p: '....X...X...', k: 'o...........' } },
  { id: 'half', g: 'Rock', n: 'Meio-tempo', m: '44', bpm: 84, tip: 'A caixa cai só no 3, o que deixa o ritmo mais pesado e aberto. Chimbal em colcheias.', r: { h: 'X.x.x.x.X.x.x.x.', s: '........X.......', k: 'X.......x.o.....' } },
  { id: 'gallop', g: 'Punk e metal', n: 'Galope (heavy)', m: '44', bpm: 116, tip: 'Bumbo em galope (1, 1 e a seguinte) em cada tempo e caixa no 2 e no 4.', r: { h: 'x.x.x.x.x.x.x.x.', s: '....X.......X...', k: 'X.xxX.xxX.xxX.xx' } },
  { id: 'bal68', g: 'Balada', n: 'Balada 6/8', m: '68', bpm: 66, tip: 'Dois pulsos de três colcheias: bumbo no 1, caixa no 4 e chimbal em todas as colcheias.', r: { h: 'xxxxxx', s: '...X..', k: 'X....o' } },
  { id: 'cinco', g: 'Outros', n: '5/4 (3 + 2)', m: '54', bpm: 112, tip: 'Cinco tempos agrupados em 3 + 2: bumbo no 1 e no 4, caixa no 3 e no 5 e prato em semínimas.', r: { rd: 'x...x...x...x...x...', p: '....X.......X.......', k: 'X...........X.......', s: '........X.......X...' } },
  { id: 'reggae', g: 'Outros', n: 'Reggae', m: '44', bpm: 76, tip: 'Uma batida só: bumbo e aro juntos no 3, com o chimbal em colcheias.', r: { h: 'x.x.x.x.x.x.x.x.', x: '........X.......', k: '........X.......' } },
  /* frases: variação de bumbo, notas fantasma e virada no último compasso */
  { id: 'rkcl', g: 'Rock', n: 'Rock clássico', m: '44', bars: 4, bpm: 108, tip: 'Quatro compassos: bumbo que varia, prato de ataque na entrada e virada curta de caixa e tons no tempo 4.', r: { c: ['X...............', '................', '................', '................'], h: ['..x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X.x.', 'X.x.X.x.X.x.....'], s: ['....X.......X...', '....X.......X...', '....X.......X...', '....X.......Xx..'], t: ['................', '................', '................', '..............x.'], u: ['................', '................', '................', '...............X'], k: ['X.......X.x.....', 'X.....x.X.......', 'X.......X.x.....', 'X.....x.X.......'] } },
  { id: 'rkref', g: 'Rock', n: 'Refrão no prato', m: '44', bars: 4, bpm: 110, tip: 'Condução no prato com o sino marcando os tempos: a mão abre para o refrão. Virada de meio compasso no fim.', r: { c: ['X...............', '................', '................', '................'], rd: ['..x...x...x...x.', '..x...x...x...x.', '..x...x...x...x.', '..x...x.........'], rb: ['....X...X...X...', 'X...X...X...X...', 'X...X...X...X...', 'X...X...........'], s: ['....X.......X...', '....X.......X...', '....X.......X...', '....X...XxXx....'], t: ['................', '................', '................', '............Xx..'], u: ['................', '................', '................', '..............Xx'], k: ['X.....x.X.x.....', 'X.....x.X.....x.', 'X.....x.X.x.....', 'X.....x.X...X...'] } },
  { id: 'rkgh', g: 'Rock', n: 'Rock com notas fantasma', m: '44', bars: 4, bpm: 100, tip: 'Toques bem leves de caixa entre os tempos dão balanço. O chimbal abre no fim do segundo compasso.', r: { c: ['X...............', '................', '................', '................'], h: ['..x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X...', 'X.x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X.x.'], a: ['................', '..............x.', '................', '................'], s: ['....X..o.o..X..o', '....X..o.o..X...', '....X..o.o..X..o', '....X..o.o..XoXx'], k: ['X..x......x.....', 'X..x..x...x.....', 'X..x......x.....', 'X..x..x...x.....'] } },
  { id: 'rk60', g: 'Rock', n: 'Rock anos 60', m: '44', bars: 4, bpm: 126, tip: 'Caixa no 2, na colcheia seguinte e no 4. O quarto compasso vira com semicolcheias de caixa.', r: { c: ['X...............', '................', '................', '................'], h: ['..x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X.x.', 'X.x.X.x.........'], s: ['....X.X.....X...', '....X.X.....X...', '....X.X.....X...', '....X.X.XxXxXxXx'], k: ['X.......X.x.....', 'X.......X.x.....', 'X.......X.x.....', 'X.......X...X...'] } },
  { id: 'rktom', g: 'Rock', n: 'Rock nos tons', m: '44', bars: 4, bpm: 118, tip: 'O tom grave no lugar do chimbal, com o tom agudo respondendo. Bumbo em todos os tempos.', r: { c: ['X...............', '................', '................', '................'], u: ['X.xxX...X.xxX...', 'X.xxX...X.xxX...', 'X.xxX...X.xxX...', 'X.xxX...X.xxX...'], t: ['......x.......x.', '......x.......x.', '......x.......x.', '......x.......x.'], s: ['....X.......X...', '....X.......X...', '....X.......X...', '....X.......XxXx'], k: ['X...X...X...X...', 'X...X...X...X...', 'X...X...X...X...', 'X...X...X...X...'] } },
  { id: 'rkshf', g: 'Rock', n: 'Shuffle rock', m: '44t', bars: 4, bpm: 108, tip: 'Primeira e terceira nota da tercina no chimbal, bumbo empurrando o 3 e virada em tercinas.', r: { c: ['X...........', '............', '............', '............'], h: ['..xX.xX.xX.x', 'X.xX.xX.xX.x', 'X.xX.xX.xX.x', 'X.xX.x......'], s: ['...X.....X..', '...X.....X..', '...X.....X..', '...X..Xxx...'], t: ['............', '............', '............', '.........Xx.'], u: ['............', '............', '............', '...........x'], k: ['X....xX.....', 'X....xX.x...', 'X....xX.....', 'X....xX..X..'] } },
  { id: 'rkhts', g: 'Rock', n: 'Shuffle em meio-tempo', m: '44t', bars: 2, bpm: 98, tip: 'Caixa só no 3, com notas fantasma no meio das tercinas. Comece devagar: o segredo são os toques leves.', r: { h: ['X.xX.xX.xX.x', 'X.xX.xX.xX.x'], s: ['.o..o.Xo..o.', '.o..o.Xo..o.'], k: ['X....x..x...', 'X....x..x..x'] } },
  { id: 'hard', g: 'Punk e metal', n: 'Hard rock', m: '44', bars: 4, bpm: 108, tip: 'Chimbal meio aberto, bumbo pesado antes do 3 e virada de caixa e tons na segunda metade do quarto compasso.', r: { c: ['X...............', '................', '................', '................'], hm: ['..x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X.x.', 'X.x.X.x.........'], s: ['....X.......X...', '....X.......X...', '....X.......X...', '....X...XxXx....'], t: ['................', '................', '................', '............Xx..'], u: ['................', '................', '................', '..............Xx'], k: ['X.....X.X.......', 'X.....X.X.....x.', 'X.....X.X.......', 'X.....X.X...X...'] } },
  { id: 'pesad', g: 'Punk e metal', n: 'Pesado e arrastado', m: '44', bars: 4, bpm: 76, tip: 'Caixa só no 3 e bumbo sincopado, com o chimbal aberto em semínimas. Deixe cada golpe respirar.', r: { c: ['X...............', '................', '................', '................'], hm: ['....X...X...X...', 'X...X...X...X...', 'X...X...X...X...', 'X...X...X.......'], s: ['........X.......', '........X.......', '........X.......', '........X.......'], t: ['................', '................', '................', '............Xx..'], u: ['................', '................', '................', '..............Xx'], k: ['X.....x...x.....', 'X..x..x...x.....', 'X.....x...x.....', 'X..x..x...x.....'] } },
  { id: 'punk', g: 'Punk e metal', n: 'Punk rock', m: '44', bars: 4, bpm: 150, tip: 'Reto e rápido, com o chimbal aberto em colcheias. O quarto compasso fecha com colcheias de caixa.', r: { c: ['X...............', '................', '................', '................'], hm: ['..x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X.x.', 'X.x.X.x.........'], s: ['....X.......X...', '....X.......X...', '....X.......X...', '....X...X.X.X.X.'], k: ['X.....x.X.x.....', 'X.....x.X.x.....', 'X.....x.X.x.....', 'X.....x.X...X...'] } },
  { id: 'dbeat', g: 'Punk e metal', n: 'Hardcore (D-beat)', m: '44', bars: 4, bpm: 150, tip: 'O bumbo cai no 1, na colcheia depois do 2 e na depois do 3. A caixa segura o 2 e o 4.', r: { c: ['X...............', '................', '................', '................'], hm: ['..x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X.x.'], s: ['....X.......X...', '....X.......X...', '....X.......X...', '....X.......XxXx'], k: ['X.....X...X.....', 'X.....X...X.....', 'X.....X...X.....', 'X.....X...X.....'] } },
  { id: 'metal', g: 'Punk e metal', n: 'Metal com bumbo duplo', m: '44', bars: 4, bpm: 120, tip: 'Bumbo em semicolcheias do começo ao fim e condução em semínimas. Reduza o andamento até sair igual.', r: { c: ['X...............', '................', '................', '................'], rd: ['....X...X...X...', 'X...X...X...X...', 'X...X...X...X...', 'X...X...........'], s: ['....X.......X...', '....X.......X...', '....X.......X...', '....X...Xx......'], t: ['................', '................', '................', '..........XxX...'], u: ['................', '................', '................', '.............xXx'], k: ['XxxxXxxxXxxxXxxx', 'XxxxXxxxXxxxXxxx', 'XxxxXxxxXxxxXxxx', 'XxxxXxxxXxxxXxxx'] } },
  { id: 'disco', g: 'Pop e dança', n: 'Disco', m: '44', bars: 4, bpm: 118, tip: 'Bumbo em todos os tempos, chimbal em semicolcheias e aberto nos contratempos. Virada curta no fim.', r: { c: ['X...............', '................', '................', '................'], h: ['.x.xXx.xXx.xXx.x', 'Xx.xXx.xXx.xXx.x', 'Xx.xXx.xXx.xXx.x', 'Xx.xXx.xXx.x....'], a: ['..X...X...X...X.', '..X...X...X...X.', '..X...X...X...X.', '..X...X...X.....'], s: ['....X.......X...', '....X.......X...', '....X.......X...', '....X.......XxXx'], k: ['X...X...X...X...', 'X...X...X...X...', 'X...X...X...X...', 'X...X...X...X...'] } },
  { id: 'house', g: 'Pop e dança', n: 'House', m: '44', bpm: 116, tip: 'Bumbo em todos os tempos, chimbal aberto no contratempo e notas leves em volta. Hipnótico: não precisa de virada.', r: { h: 'o..oo..oo..oo..o', a: '..X...X...X...X.', s: '....X.......X...', k: 'X...X...X...X...' } },
  { id: 'pop16', g: 'Pop e dança', n: 'Pop em semicolcheias', m: '44', bars: 4, bpm: 102, tip: 'Chimbal em semicolcheias com acento nos tempos e bumbo que antecipa o 3. Virada de um tempo no fim.', r: { c: ['X...............', '................', '................', '................'], h: ['.oxoXoxoXoxoXoxo', 'XoxoXoxoXoxoXoxo', 'XoxoXoxoXoxoXoxo', 'XoxoXoxoXoxo....'], s: ['....X.......X...', '....X.......X...', '....X.......X...', '....X.......X.xx'], k: ['X......xX.x.....', 'X..x...xX.x.....', 'X......xX.x.....', 'X..x...xX.x.....'] } },
  { id: 'dembow', g: 'Pop e dança', n: 'Reggaeton', m: '44', bpm: 92, tip: 'O dembow: bumbo nos quatro tempos e caixa em 3 + 3 + 2, duas vezes por compasso.', r: { h: 'x.x.x.x.x.x.x.x.', s: '...X..X....X..X.', k: 'X...X...X...X...' } },
  { id: 'dnb', g: 'Pop e dança', n: 'Drum and bass', m: '44', bars: 2, bpm: 140, tip: 'Bumbo no 1 e na colcheia depois do 3, com notas fantasma na caixa. Rápido na mão, solto no corpo.', r: { h: ['X.x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X.x.'], s: ['....X..o.o..X...', '....X..o.o..X..o'], k: ['X.........X.....', 'X.........X..x..'] } },
  { id: 'boom', g: 'Hip-hop e soul', n: 'Boom bap', m: '44', bars: 2, bpm: 90, sw: 58, tip: 'Suingue leve nas semicolcheias e bumbo dobrado perto do 3. Toque um pouco para trás.', r: { h: ['X.x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X.x.'], s: ['....X.......X...', '....X.......X...'], k: ['X......x..x.....', 'X..x......x.....'] } },
  { id: 'trap', g: 'Hip-hop e soul', n: 'Trap', m: '44', bars: 2, bpm: 124, sub: {"h": {"28": "xxxxxx"}}, tip: 'Caixa só no 3 e bumbo espaçado. O chimbal fecha cada volta com uma sextina.', r: { h: ['x.x.x.x.x.x.xxxx', 'x.x.x.x.x.x.x...'], s: ['........X.......', '........X.......'], k: ['X.....x.......x.', 'X..x..x...x.....'] } },
  { id: 'neo', g: 'Hip-hop e soul', n: 'Neo soul', m: '44', bars: 2, bpm: 82, sw: 60, tip: 'Suingue marcado, fantasmas na caixa e bumbo que escapa dos tempos fortes.', r: { h: ['X.x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X...'], a: ['................', '..............x.'], s: ['....X..o.o..X...', '....X..o.o..X..o'], k: ['X..x...x..x.....', 'X......x..x..x..'] } },
  { id: 'soul', g: 'Hip-hop e soul', n: 'Soul anos 60', m: '44', bars: 4, bpm: 112, tip: 'Caixa forte nos quatro tempos e bumbo dançando por baixo. Virada curta a cada quatro compassos.', r: { c: ['X...............', '................', '................', '................'], h: ['..x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X.x.', 'X.x.X.x.X.x.....'], s: ['X...X...X...X...', 'X...X...X...X...', 'X...X...X...X...', 'X...X...X...XxXx'], k: ['X.....X.X.....X.', 'X.....X.X.....X.', 'X.....X.X.....X.', 'X.....X.X.......'] } },
  { id: 'funkl', g: 'Fusão', n: 'Funk linear', m: '44', bpm: 92, tip: 'Nenhuma peça toca junto com outra: mãos e pé se revezam nas 16 semicolcheias. Comece bem devagar.', r: { h: '.xx..xx.x..x..x.', s: '....X..o.o..X..o', k: 'X..x......x..x..' } },
  { id: 'bop', g: 'Jazz', n: 'Bebop', m: '44t', bars: 4, bpm: 150, tip: 'Condução rápida com respostas soltas de caixa e bumbo, que mudam a cada compasso.', r: { rd: ['x..X.xx..X.x', 'x..X.xx..X.x', 'x..X.xx..X.x', 'x..X.xx..X.x'], p: ['...X.....X..', '...X.....X..', '...X.....X..', '...X.....X..'], s: ['.....o......', '........x...', '..o.....o...', '.....x..x...'], k: ['............', '.....x......', '...........x', '..x........x'] } },
  { id: 'blues', g: 'Jazz', n: 'Shuffle de blues', m: '44t', bpm: 112, tip: 'As duas mãos no shuffle: a caixa repete a condução bem leve e acentua o 2 e o 4.', r: { rd: 'X.xX.xX.xX.x', p: '...X.....X..', s: 'o.oX.oo.oX.o', k: 'x..x..x..x..' } },
  { id: 'sambap', g: 'Brasil', rg: 'Rio', n: 'Samba no prato', m: '24', bpm: 104, tip: 'Bumbo no 1, na última semicolcheia e no 2, mais forte no 2. Pedal nos contratempos e aro em 3 + 3 + 2.', r: { rd: 'XxxxXxxx', p: '..x...x.', x: 'x..x..x.', k: 'x..xX..x' } },
  { id: 'ijexa', g: 'Brasil', rg: 'Bahia', n: 'Ijexá', m: '24', bpm: 86, tip: 'O sino faz a linha do agogô: três toques no primeiro tempo e dois no segundo, fora da cabeça. Bumbo nos contratempos.', r: { rb: 'Xx.x.xx.', x: 'x...x...', k: '..x...X.' } },
  /* ritmos regionais e do Rio: versões simplificadas para o kit; rg = região no cartão */
  { id: 'choro', g: 'Brasil', rg: 'Rio', n: 'Choro', m: '24', bpm: 84, tip: 'O chimbal faz o pandeiro em semicolcheias, o aro desenha a síncope do choro e o bumbo pesa no 2.', r: { h: 'XooxXoox', x: 'xx.xx.x.', k: 'o...X...' } },
  { id: 'funkrj', g: 'Brasil', rg: 'Rio', n: 'Funk carioca antigo', m: '44', bars: 2, bpm: 126, tip: 'A batida eletrônica dos bailes antigos, vinda do Miami bass: bumbo sincopado, caixa com palma no 2 e no 4.', r: { h: ['x.xxx.xxx.xxx.xx', 'x.xxx.xxx.xxxxxx'], s: '....X.......X...', cl: '....x.......x...', k: ['X.....X...X.....', 'X.....X...X...x.'] } },
  { id: 'tambz', g: 'Brasil', rg: 'Rio', n: 'Tamborzão', m: '44', bpm: 130, tip: 'O funk carioca com tambor: caixa e tons cruzam por cima do bumbo, que segura o 1 e o 3.', r: { s: '...X..X.....X...', t: '..........X.....', u: '..............xx', k: 'X.......X.......' } },
  { id: 'xote', g: 'Brasil', rg: 'Nordeste', n: 'Xote', m: '24', bpm: 70, sw: 58, tip: 'Cadenciado: bumbo no 1 e aro no 2. O chimbal faz o triângulo e abre nos contratempos.', r: { h: 'xx.xxx.x', a: '..x...x.', x: '....X...', k: 'X.....x.' } },
  { id: 'arrasta', g: 'Brasil', rg: 'Nordeste', n: 'Arrasta-pé', m: '24', bpm: 140, tip: 'A marcha rápida das festas juninas: bumbo nos tempos e caixa nos contratempos.', r: { h: 'x.x.x.x.', s: '..X...X.', k: 'X...X...' } },
  { id: 'frevo', g: 'Brasil', rg: 'Nordeste', n: 'Frevo', m: '24', bars: 2, bpm: 135, tip: 'Caixa corrida em semicolcheias com acentos em 3 + 3 + 2 e um rufo que fecha a volta. Bumbo mais forte no 2.', r: { s: ['XooXooXo', 'XooXoo..'], ru: ['........', '......X.'], p: '..x...x.', k: 'x...X...' } },
  { id: 'maraca', g: 'Brasil', rg: 'Nordeste', n: 'Maracatu', m: '44', bpm: 90, tip: 'O tom grave e o bumbo fazem as alfaias, o sino lembra o gonguê e a caixa corre por baixo.', r: { rb: 'X...x.x.X..x.x..', s: 'oooXooXooooXooXo', u: 'X..X..X.X..X..X.', k: 'X.......X.......' } },
  { id: 'chamame', g: 'Brasil', rg: 'MS', n: 'Chamamé', m: '68', bpm: 100, tip: 'Três contra dois: o bumbo toca três notas iguais enquanto o chimbal sente dois pulsos. O último grave empurra para o compasso seguinte.', r: { h: 'XxxXxx', x: '...x..', k: 'x.x.X.' } },
  { id: 'guarania', g: 'Brasil', rg: 'MS', n: 'Guarânia', m: '34', bpm: 80, tip: 'Lenta, em 3/4: o grave fica no 2 e no 3, e o 1 respira só com o aro e o chimbal.', r: { h: 'x.o.x.o.x.o.', x: 'X.....x.....', k: '....X...x...' } },
  { id: 'polcapy', g: 'Brasil', rg: 'MS', n: 'Polca paraguaia', m: '68', bpm: 120, tip: 'Viva, em 6/8: bumbo nos dois pulsos e caixa leve na última colcheia de cada um. Não é a polca europeia, que é em 2/4.', r: { h: 'XxxXxx', s: '..x..x', k: 'X..x..' } },
  { id: 'vanera', g: 'Brasil', rg: 'Sul', n: 'Vanera', m: '24', bpm: 110, tip: 'O balanço dos bailes gaúchos: bumbo no 1, na semicolcheia antes do 2, no 2 e no contratempo. Mais rápida, vira vanerão.', r: { h: 'x.xxx.xx', x: '..x...x.', k: 'X..xX.x.' } },
  { id: 'milonga', g: 'Brasil', rg: 'Sul', n: 'Milonga', m: '24', bpm: 75, tip: 'O bumbo faz o 3 + 3 + 2 por baixo das semicolcheias leves do chimbal, como o dedilhado do violão.', r: { h: 'xooxooxo', x: '....x...', k: 'X..X..X.' } },
  { id: 'salsa', g: 'Latino', n: 'Salsa', m: '44', bars: 2, bpm: 144, tip: 'Cascara no prato e clave 2-3 no aro, em dois compassos. O pedal segura o 2 e o 4.', r: { rd: ['X...x...X.x...x.', 'X...x.x...x...x.'], x: ['....x...x.......', 'x.....x.....x...'], p: ['....X.......X...', '....X.......X...'], k: ['................', '......x.........'] } },
  { id: 'chacha', g: 'Latino', n: 'Cha-cha-chá', m: '44', bpm: 118, tip: 'Sino em semínimas, aro no 2 e os dois toques de tom no 4, que dão o nome ao ritmo.', r: { rb: 'X...x...X...x...', x: '....x...........', t: '............x.X.', k: 'x.......x.......' } },
  { id: 'afro', g: 'Latino', n: 'Afro 12/8', m: '128', bpm: 108, tip: 'O sino de sete toques sobre quatro tempos. Sinta o pedal nos tempos e deixe o sino cruzar por cima.', r: { rb: 'X.x.xx.x.x.x', p: 'x..x..x..x..', x: '......x.....', k: 'X........x..' } },
  { id: 'ska', g: 'Outros', n: 'Ska', m: '44', bpm: 120, tip: 'Bumbo e aro juntos no 2 e no 4, com o chimbal acentuado nos contratempos.', r: { h: 'x.X.x.X.x.X.x.X.', x: '....X.......X...', k: '....X.......X...' } },
  { id: 'step', g: 'Outros', n: 'Reggae em quatro', m: '44', bpm: 74, sw: 57, tip: 'Bumbo em todos os tempos, aro no 3 e chimbal com suingue leve: a versão mais dançante do reggae.', r: { h: 'X.x.X.x.X.x.X.x.', x: '........X.......', k: 'X...X...X...X...' } },
  { id: 'rkcad', g: 'Rock', n: 'Rock cadenciado', m: '44', bars: 4, bpm: 78, tip: 'Lento e firme: bumbo na colcheia depois do 3 e chimbal que abre em lugares diferentes. Virada de caixa no quarto compasso.', r: { c: ['X...............', '................', '................', '................'], h: ['..x.X.x.X.x.X...', 'X.x.X.x.X...X.x.', 'X.x.X.x.X.x.X.x.', 'X.x.X.x.........'], a: ['..............x.', '..........x.....', '................', '................'], s: ['....X.......X...', '....X.......X...', '....X.......X...', '....X...X.xxX.X.'], k: ['X.........x.....', 'X.x...........x.', 'X.........x...x.', 'X.x...x.....X...'] } },
  { id: 'rkcadt', g: 'Rock', n: 'Rock cadenciado nos tons', m: '44', bars: 2, bpm: 78, tip: 'O tom grave conduz junto com o bumbo e o tom agudo responde. Bom para contrastar com o Rock cadenciado numa parte B.', r: { u: ['X.x.X.x.x.xxX.x.', 'X.x.X.x.x.x.....'], t: ['.....x.x.x......', '.....x.x.x......'], s: ['....X.......X...', '....X.......XxXx'], k: ['X.x...x...x...x.', 'X.x...x...x.....'] } },
  { id: 'blues128', g: 'Jazz', n: 'Blues lento', m: '128', bpm: 58, tip: 'Doze colcheias em quatro pulsos: caixa no 2 e no 4 e bumbo que antecipa o 3.', r: { h: 'XxxXxxXxxXxx', s: '...X.....X..', k: 'X....xX.....' } },
  { id: 'sete223', g: 'Outros', n: 'Rock em 7/8 (2 + 2 + 3)', m: '78', gr: '223', bars: 2, bpm: 108, tip: 'Um 4/4 sem a última colcheia. Conte um-dois, um-dois, um-dois-três.', r: { h: ['X.x.X.x.X.x.x.', 'X.x.X.x.X.x.x.'], s: ['....X.......X.', '....X.......X.'], k: ['X.......X.....', 'X.....x.X.....'] } },
  { id: 'sete232', g: 'Outros', n: 'Rock em 7/8 (2 + 3 + 2)', m: '78', gr: '232', bars: 2, bpm: 108, tip: 'O grupo de três fica no meio. Conte um-dois, um-dois-três, um-dois.', r: { h: ['X.x.X.x.x.X.x.', 'X.x.X.x.x.X.x.'], s: ['....X.......X.', '....X.......X.'], k: ['X.......x.X...', 'X.x.....x.X...'] } },
  { id: 'sete322', g: 'Outros', n: 'Rock em 7/8 (3 + 2 + 2)', m: '78', gr: '322', bars: 2, bpm: 108, tip: 'O grupo de três vem primeiro. Conte um-dois-três, um-dois, um-dois.', r: { h: ['X.x.x.X.x.X.x.', 'X.x.x.X.x.X.x.'], s: ['......X.....X.', '......X.....X.'], k: ['X...x.....X...', 'X...x...x.X...'] } },
  { id: 'nove', g: 'Outros', n: 'Nove por oito', m: '98', bpm: 84, tip: 'Três pulsos de três colcheias: bumbo no primeiro e caixa nos outros dois, a segunda mais leve.', r: { h: 'XxxXxxXxx', s: '...X..x..', k: 'X....x..x' } },
  { id: 'train', g: 'Outros', n: 'Country', m: '44', bars: 2, bpm: 106, tip: 'Caixa em semicolcheias como um trem, com acento nos contratempos, sobre o bumbo nos tempos.', r: { s: ['ooXoooXoooXoooXo', 'ooXoooXoooXoXoXx'], k: ['X...X...X...X...', 'X...X...X...X...'], p: ['....x.......x...', '....x.......x...'] } }
];
var DPRE_BY = {}; DPRE.forEach(function (p) { DPRE_BY[p.id] = p; });
function drLoadList(key) { try { var a = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function drStore(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* ok */ } }
var ICO_OU = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.6v8.8a.6.6 0 0 0 .92.5l6.7-4.4a.6.6 0 0 0 0-1L3.92 1.1A.6.6 0 0 0 3 1.6z"/></svg>';
var ICO_PL = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12"/></svg>', ICO_MN = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12"/></svg>';
var ICO_DUP = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="7" y="7" width="9" height="9" rx="2"/><path d="M13 4H6a2 2 0 0 0-2 2v7"/></svg>', ICO_DEL = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 6h12M8 6V4h4v2M6 6l.7 10h6.6L14 6"/></svg>';
function drBarHas(b) {
  var D = S.dr, n = DM[D.m].n, inBar = function (k) { return +k >= b * n && +k < (b + 1) * n; };
  return DRL.some(function (L) { return /[xXo]/.test((D.rows[L.id] || '').substr(b * n, n)); }) || Object.keys(D.chords).some(inBar) || Object.keys(D.bass).some(inBar) || Object.keys(D.cx).some(inBar) || Object.keys(D.bx).some(inBar);
}
/* ---------- estrutura: partes, ordem, viradas, trecho repetido e compasso ----------
   A grade continua sendo uma linha só de compassos. pt = partes, na ordem da grade ({ n: nome, b: compassos, s: estilo de base });
   od = ordem em que elas tocam ([parte, vezes]); fl = virada por compasso ({ t: tipo, z: tempos ou 0 = compasso, q: 'u' só na última vez, c: prato }) */
var DPT_N = ['A', 'B', 'C', 'D', 'E', 'F'], DPT_REP = 8, DPT_ORD = 24, DGR78 = ['223', '232', '322'];
var DFL_T = [{ id: 'cx', n: 'Caixa' }, { id: 'ct', n: 'Caixa e tons' }, { id: 'td', n: 'Tons descendo' }, { id: 'bb', n: 'Mãos e bumbo' }, { id: 'ts', n: 'Tons subindo' }, { id: 'al', n: 'Vai e volta' }, { id: 'li', n: 'Linear em três' }, { id: 'bd', n: 'Caixa e bumbo' }, { id: 'sc', n: 'Sincopada' }, { id: 'tr', n: 'Tribal' }, { id: 'rf', n: 'Crescendo' }, { id: 'pd', n: 'Paradinha' }];
var DST = { '24': 'samba', '34': 'valsa', '44': 'rock8', '44t': 'shuffle', '54': 'cinco', '68': 'bal68', '98': 'nove', '128': 'blues128' };
var ST_IC = {
  vir: '<path d="M2.500 14.500h2.500v-3M7 14.500V8M10 14.500V5M13 14.500V8.500M16 14.500v-4"/><path d="M14 3.500l3 1.200-1.200 3"/>',
  rep: '<path d="M4 9V8a3 3 0 0 1 3-3h8M12.500 2.500L15 5l-2.500 2.500M16 11v1a3 3 0 0 1-3 3H5M7.500 17.500L5 15l2.500-2.500"/>',
  par: '<rect x="3" y="4" width="8" height="5" rx="1.500"/><rect x="3" y="12" width="14" height="5" rx="1.500"/><path d="M15 3.500v5M12.500 6h5"/>',
  fx: '<path d="M3 5h14M3 10h7M3 15h5M15 9.500v7M11.500 13h7"/>',
  ord: '<path d="M8 5h9M8 10h9M8 15h9"/><path d="M3 5h1.500M3 10h1.500M3 15h1.500"/>',
  up: '<path d="M10 16V4M5 9l5-5 5 5"/>', met: '<path d="M7 3h6l3 14H4zM10 13l4-8"/>', edt: '<path d="M4 16l.8-3.500L13 4.300a1.400 1.400 0 0 1 2 0l.7.700a1.400 1.400 0 0 1 0 2L7.500 15.200z"/>'
};
function stIc(k) { return '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ST_IC[k] + '</svg>'; }
function drMulti() { return (S.dr.pt || []).length > 1; }
function drParts() { var a = 0; return (drMulti() ? S.dr.pt : [{ n: '', b: S.dr.bars }]).map(function (p, i) { var o = { i: i, n: p.n, a: a, z: a + p.b }; a = o.z; return o; }); }
function drPartOf(b) { var ps = drParts(), i; for (i = 0; i < ps.length; i++) if (b < ps[i].z) return ps[i]; return ps[ps.length - 1]; }
function drPartNow() { return drPartOf(S.dr.page || 0); }
function drBarNo(b) { return b - drPartOf(b).a + 1; }
function drBarL(b) { return drBarNo(b) + (drMulti() ? ' da parte ' + drPartOf(b).n : ''); }
function drCurPre() { return S.dr.pre || (drMulti() && DPRE_BY[S.dr.pt[drPartNow().i].s] ? S.dr.pt[drPartNow().i].s : ''); }
function drPtDrop(i) {
  var D = S.dr; D.pt.splice(i, 1);
  D.od = D.od.filter(function (x) { return x[0] !== i; }).map(function (x) { return [x[0] > i ? x[0] - 1 : x[0], x[1]]; });
}
/* deixa partes, ordem, viradas e trecho sempre coerentes com o número de compassos */
function drStruct() {
  var D = S.dr, int = function (v, a, z) { return Number.isInteger(v) && v >= a && v <= z; }, i, sum = 0, fl = {}, P, R;
  D.pt = (Array.isArray(D.pt) ? D.pt : []).filter(function (p) { return p && DPT_N.indexOf(p.n) >= 0 && int(p.b, 1, DR_MAXB); }).slice(0, DPT_N.length);
  D.od = (Array.isArray(D.od) ? D.od : []).filter(function (x) { return Array.isArray(x) && int(x[0], 0, D.pt.length - 1) && int(x[1], 1, DPT_REP); }).slice(0, DPT_ORD);
  D.pt.forEach(function (p) { sum += p.b; });
  if (D.pt.length > 1 && sum < D.bars) D.pt[D.pt.length - 1].b += D.bars - sum;
  while (D.pt.length > 1 && sum > D.bars) { P = D.pt[D.pt.length - 1]; i = Math.min(P.b, sum - D.bars); P.b -= i; sum -= i; if (!P.b) drPtDrop(D.pt.length - 1); }
  if (D.pt.length < 2) { D.pt = []; D.od = []; }
  else if (!D.od.length) D.od = D.pt.map(function (p, x) { return [x, 1]; });
  Object.keys(D.fl || {}).forEach(function (b) {
    var f = D.fl[b];
    if (int(+b, 0, D.bars - 1) && f && DFL_T.some(function (T) { return T.id === f.t; }) && int(f.z, 0, DM[D.m].bt)) fl[b] = { t: f.t, z: f.z, q: f.q === 'u' ? 'u' : '', c: f.c !== false };
  });
  D.fl = fl;
  if (DGR78.indexOf(D.gr) < 0) D.gr = '223';
  dLv78(); R = D.rp;
  if (R) { P = drPartOf(Math.min(R.a, D.bars - 1)); if (R.a >= P.z || R.b >= P.z || R.i >= DM[D.m].n || R.f >= DM[D.m].n) R.i = R.f = 0; R.a = Math.max(P.a, Math.min(R.a, P.z - 1)); R.b = Math.max(R.a, Math.min(R.b, P.z - 1)); }
}
/* refaz a grade a partir de uma lista de compassos antigos (-1 = compasso vazio): é a base de duplicar, excluir, inserir e das partes */
function drCompose(ls) {
  var D = S.dr, n = DM[D.m].n, rows = {}, sub = {}, fl = {};
  function map(o) { var r = {}; ls.forEach(function (b, i) { var j; if (b >= 0) for (j = 0; j < n; j++) if (o && o[b * n + j] !== undefined) r[i * n + j] = o[b * n + j]; }); return r; }
  Object.keys(D.rows).forEach(function (id) { var r = D.rows[id]; rows[id] = ls.map(function (b) { return b < 0 ? drBlank(n) : r.substr(b * n, n); }).join(''); });
  Object.keys(D.sub).forEach(function (id) { var o = map(D.sub[id]); if (Object.keys(o).length) sub[id] = o; });
  ls.forEach(function (b, i) { if (b >= 0 && D.fl[b]) fl[i] = JSON.parse(JSON.stringify(D.fl[b])); });
  D.rows = rows; D.sub = sub; D.fl = fl;
  ['chords', 'bass', 'cv', 'bv', 'cx', 'bx', 'ar', 'ab', 'ba', 'bj', 'pm', 'pc'].forEach(function (k) { D[k] = map(D[k]); });
  D.ml = JSON.parse(JSON.stringify(map(D.ml)));
  D.bars = ls.length;
}
function drSeqBars(a, z) { var o = [], i; for (i = a; i < z; i++) o.push(i); return o; }
/* compassos na ordem em que tocam */
/* trecho em loop: a e b = compassos, i = casa em que começa, f = casa em que acaba no último (0 = até o fim). tem: já foi marcado (desligado, fica em cinza) */
function rpObj() { return S.dr.rp || (S.dr.rp = { on: false, a: 0, b: 0, i: 0, f: 0, up: false, by: 2, mx: 0 }); }
function rpLo(R) { return R.a * DM[S.dr.m].n + (R.i || 0); }
function rpHi(R) { var n = DM[S.dr.m].n; return R.b * n + (R.f || n); }
function rpSet(R, lo, hi) { var n = DM[S.dr.m].n; R.a = Math.floor(lo / n); R.i = lo % n; R.b = Math.floor((hi - 1) / n); R.f = (hi - R.b * n) % n; R.tem = true; return R; }
/* o que o relógio repete agora: no editor aberto, o loop dentro dos compassos da tela ou, sem ele, a tela toda */
function dRp() {
  var R = S.dr.rp, g = dRoll && dRoll.on && dRoll.rg, n = DM[S.dr.m].n, lo, hi, a, z; if (!g) return R;
  lo = g.b * n; hi = (g.b + g.q) * n;
  if (R && R.on && !g.tudo) { a = Math.max(lo, rpLo(R)); z = Math.min(hi, rpHi(R)); if (a < z) { lo = a; hi = z; } }
  return rpSet({ on: true }, lo, hi);
}
function drSeq(treino) {
  var D = S.dr, R = dRp(), ps = drParts(), out = [];
  if (treino && R && R.on) return drSeqBars(R.a, R.b + 1).map(function (b) { return { b: b, o: -1, last: true }; });
  if (!drMulti()) return drSeqBars(0, D.bars).map(function (b) { return { b: b, o: -1, last: true }; });
  D.od.forEach(function (x, i) { for (var r = 0; r < x[1]; r++) drSeqBars(ps[x[0]].a, ps[x[0]].z).forEach(function (b) { out.push({ b: b, o: i, last: r === x[1] - 1 }); }); });
  return out;
}
/* grupos de casas de um compasso: um por tempo; no 7/8, conforme a divisão */
function drGs() { var D = S.dr, M = DM[D.m], i, o = []; if (D.m === '78') return D.gr.split('').map(function (x) { return +x * 2; }); for (i = 0; i < M.bt; i++) o.push(M.sp); return o; }
function drGi(j) { var g = drGs(), i = 0; while (i < g.length - 1 && j >= g[i]) { j -= g[i]; i++; } return i; }
function drG0(j) { var g = drGs(), i, s = 0; for (i = 0; i < g.length; i++) { if (s === j) return true; s += g[i]; } return false; }
function drQ8(m) { return m === '68' || m === '98' || m === '128'; }
function dStp() { var M = DM[S.dr.m]; return 60 / S.m.bpm / (M.f || 1) / M.sp; }
function dLv78() {
  var g = S.dr.gr.split(''), un = function (f) { return [g.map(f).join('')]; };
  DLV['78'] = [
    { id: 'gru', n: 'A cada grupo', p: un(function (x) { return 'x' + drBlank(+x * 2 - 1); }) },
    { id: 'cols', n: 'Colcheias', p: un(function (x) { return 'X.' + (x === '3' ? 'o.o.' : 'o.'); }) },
    { id: 'ctr', n: 'Contratempo', off: 1, p: un(function (x) { return '..c.' + (x === '3' ? 'c.' : ''); }) }];
}
/* viradas: o desenho sai do compasso; cada grupo de casas recebe uma peça */
var DFL_C = {};
function drFlGs(z) { var g = drGs(); return z ? g.slice(-Math.min(z, g.length)) : g; }
function drFlLen(z) { return drFlGs(z).reduce(function (a, b) { return a + b; }, 0); }
function drFlHalf() { return Math.max(1, Math.floor(drGs().length / 2)); }
function drFlFig(t, z) {
  var D = S.dr, key = [D.m, D.gr, t, z].join(), g = drFlGs(z), m = g.length, r = { s: '', t: '', u: '' }, put, L;
  if (DFL_C[key]) return DFL_C[key];
  if (['bb', 'li', 'bd', 'sc', 'tr', 'pd'].indexOf(t) >= 0) r.k = '';
  put = function (id, ch) { Object.keys(r).forEach(function (k) { r[k] += k === id ? ch : '.'; }); };
  L = { ts: { 1: ['ut'], 2: ['u', 't'], 3: ['u', 'u', 't'], 4: ['u', 'u', 't', 't'], 5: ['u', 'u', 'u', 't', 't'] }, ct: { 1: ['stu'], 2: ['s', 'tu'], 3: ['s', 't', 'u'], 4: ['s', 's', 't', 'u'], 5: ['s', 's', 't', 't', 'u'] }, td: { 1: ['tu'], 2: ['t', 'u'], 3: ['t', 't', 'u'], 4: ['t', 't', 'u', 'u'], 5: ['t', 't', 't', 'u', 'u'] }, bb: { 1: ['s'], 2: ['s', 't'], 3: ['s', 't', 'u'], 4: ['s', 't', 'u', 's'], 5: ['s', 's', 't', 't', 'u'] } }[t];
  var total = g.reduce(function (a, b) { return a + b; }, 0), n = 0;
  /* uma casa com várias peças juntas */
  function junto(ids, ch) { Object.keys(r).forEach(function (k) { r[k] += ids.indexOf(k) >= 0 ? ch : '.'; }); }
  g.forEach(function (sz, i) {
    for (var j = 0; j < sz; j++, n++) {
      var ult = i === m - 1, forte = j === 0 ? 'X' : 'x', tern = sz % 3 === 0;
      if (t === 'al') { put(n % 2 ? 'u' : 's', forte); continue; }
      if (t === 'li') { put(['s', 't', 'k'][n % 3], n % 3 === 0 ? 'X' : 'x'); continue; }
      if (t === 'bd') { put((tern ? j % 3 === 2 : j % 2) ? 'k' : 's', forte); continue; }
      if (t === 'sc') { if (j === (i % 2 ? 1 : 0) || j === sz - 1) junto(j === 0 ? ['s', 'k'] : ['s'], 'X'); else put('s', 'o'); continue; }
      if (t === 'tr') { if (j === 0) junto(['u', 'k'], 'X'); else put(j === 2 ? 't' : 'u', j === sz - 1 ? 'X' : 'x'); continue; }
      if (t === 'rf') { var fr = (n + 1) / total; put('s', fr <= 0.4 ? 'o' : fr <= 0.75 ? 'x' : 'X'); continue; }
      if (t === 'pd') { if (ult) put('s', j === sz - 1 ? 'X' : 'x'); else if (j === 0) junto(['s', 'k'], 'X'); else put('', '.'); continue; }
      var p = L ? L[m][i] : 's', id = p.charAt(Math.floor(j * p.length / sz)), ch = j === 0 || (i === m - 1 && sz === 4 && j === 2) ? 'X' : 'x';
      if (t === 'bb') { if (sz % 3 === 0 ? j % 3 === 2 : j >= sz / 2) { put('k', 'x'); continue; } put(id, ch); continue; }
      /* viradas longas respiram: os grupos do começo deixam uma casa vazia */
      if (m > 2 && i < m - 2 && sz > 3 && j === 1) { put('', '.'); continue; }
      put(id, ch);
    }
  });
  return (DFL_C[key] = r);
}
function drFlOn(b, last) { var f = S.dr.fl[b]; return f && (f.q !== 'u' || last) ? f : null; }
function drFlUse(id) { return Object.keys(S.dr.fl || {}).some(function (b) { return /[xXo]/.test(drFlFig(S.dr.fl[b].t, S.dr.fl[b].z)[id] || ''); }); }
/* o que uma peça toca numa casa, já com a virada (f) e com o prato que fecha a virada anterior (cr) */
function drAt(id, k, f, cr) {
  var D = S.dr, n = DM[D.m].n, j = k % n, j0, g;
  if (cr && j === 0) { if (id === 'c' || id === 'k') return { ch: 'X' }; if (['h', 'hm', 'a', 'rd', 'rb'].indexOf(id) >= 0) return { ch: '.' }; }
  if (f) { j0 = n - drFlLen(f.z); if (j >= j0) { g = drFlFig(f.t, f.z); if (g[id]) return { ch: g[id].charAt(j - j0) }; if (id !== 'k' && id !== 'p') return { ch: '.' }; } }
  return { ch: (D.rows[id] || '').charAt(k) || '.', sb: D.sub[id] && D.sub[id][k] };
}
/* ---------- harmonia de cada estilo: um acorde por compasso (12 semitons : tipo) e uma ou duas linhas de baixo que se alternam ---------- */
var DHM = (function () {
  var J = '2:m7 7:7 0:maj7 9:7', BL = '9:7 2:7 9:7 4:7', O8 = 'R.R.R.R.R.R.R.R.', T = {
    swing: [J, 'R..3..5..7..', 'R..5..3..5..'], swingb: [J, 'R..3..5..7..', 'R..5..3..5..'], bop: [J, 'R..3..5..7..', 'R..7..5..3..'], blues: [BL, 'R..3..5..7..', 'R..5..7..5..'], blues128: [BL, 'R.....5..7..'], jwaltz: ['0:maj7 9:m7 2:m7 7:7', 'R.......5...'],
    rock8: ['9:maj 2:maj 4:maj 2:maj', O8], rock16: ['4:min 0:maj 7:maj 2:maj', 'R.RRR.R.R.RRR.R.'], popd: ['0:maj 7:maj 9:min 5:maj', 'R.8.R.8.R.8.R.8.'], half: ['4:min 0:maj 7:maj 2:maj', 'R.....R...R.....'],
    rkcl: ['9:maj 7:maj 2:maj 9:maj', 'R.......R.R.....', 'R.....R.R...5...'], rkref: ['7:maj 2:maj 4:min 0:maj', O8], rkgh: ['4:m7 9:7 4:m7 9:7', 'R..R......R.7.8.'], rk60: ['4:maj 9:maj 11:maj 9:maj', 'R...3...5...3...'], rktom: ['9:min 5:maj 0:maj 7:maj', O8], rkshf: [BL, 'R.RR.R5.55.5'], rkhts: ['9:m7 2:7 7:maj7 0:maj7', 'R....5..R...'],
    hard: ['9:min 7:maj 5:maj 7:maj', O8], pesad: ['4:min 7:maj 9:min 0:maj', 'R.....R...R.....', 'R..R..R...R.....'], punk: ['0:maj 5:maj 7:maj 5:maj', O8], dbeat: ['4:min 7:maj 2:maj 0:maj', O8], metal: ['4:min 0:maj 2:maj 4:min', 'RRRRRRRRRRRRRRRR'], gallop: ['4:min 2:maj 0:maj 2:maj', 'R.RRR.RRR.RRR.RR'],
    disco: ['9:m7 2:m7 7:7 0:maj7', 'R.8.R.8.R.8.R.8.'], house: ['9:m7 5:maj7 0:maj7 7:7', 'R.R...R...R...R.'], pop16: ['5:maj7 7:7 4:m7 9:m7', 'R......RR.R.....'], dembow: ['9:min 5:maj 0:maj 7:maj', 'R..R..R.R..R..R.'], dnb: ['9:m9 5:maj7 0:maj7 7:7', 'R.........5.....'],
    boom: ['2:m7 7:7 0:maj7 9:m7', 'R......R..5.....'], trap: ['9:min 5:maj 2:min 4:7', 'R.....R.......R.'], neo: ['2:m9 7:13 0:maj9 9:m7', 'R..R...5..R.....'], soul: ['0:maj 9:m7 5:maj 7:7', 'R.....5.R...3.5.'],
    f16: ['4:m7 9:7 4:m7 9:7', 'R..R..7.8..R....'], funk: ['4:9 4:9 9:9 4:9', 'R..R....R..7..8.'], jrock: ['2:m7 7:7 2:m7 7:7', 'R..R..5...7.8...'], funkl: ['9:m7 2:9 9:m7 2:9', 'R..R......R..5..'],
    bossa: ['0:maj7 9:7 2:m7 7:7', 'R.....5.5.....R.'], bossas: ['0:maj7 9:7 2:m7 7:7', 'R.....5.5.....R.'], samba: ['0:6 9:7 2:m7 7:7', 'R...5...'], sambas: ['0:6 9:7 2:m7 7:7', 'R...5...'], sambap: ['0:6 9:7 2:m7 7:7', 'R...5...'], baiao: ['7:7 0:7 7:7 0:7', 'R..R..5.'], ijexa: ['2:m7 7:7 0:maj7 9:m7', 'R..5..R.'], march: ['0:maj 5:maj 7:7 0:maj', 'R...5...'],
    choro: ['0:maj 9:7 2:7 7:7', 'R..35...'], funkrj: ['9:min 9:min 5:maj 7:maj', 'R.....R...R.....'], tambz: ['9:min 9:min 5:maj 4:7', 'R..R..R...R.....'], xote: ['0:maj 7:7 7:7 0:maj', 'R.....5.'], arrasta: ['0:maj 7:7 7:7 0:maj', 'R...5...'], frevo: ['9:min 2:min 4:7 9:min', 'R...5...'], maraca: ['9:m7 2:7 9:m7 2:7', 'R..R..5.R.......'],
    chamame: ['9:min 4:7 4:7 9:min', 'R.3.5.'], guarania: ['9:min 2:min 4:7 9:min', '....R...5...'], polcapy: ['0:maj 7:7 7:7 0:maj', 'R..5..'], vanera: ['0:maj 7:7 7:7 0:maj', 'R..35.3.'], milonga: ['9:min 9:min 4:7 9:min', 'R..5..8.'],
    bal1: ['0:maj 7:maj 9:min 5:maj', 'R.......R...5...'], bal2: ['0:maj 9:min 5:maj 7:7', 'R.....R..5..'], valsa: ['0:maj 5:maj 7:7 0:maj', 'R...........'], bal68: ['0:maj 4:min 5:maj 7:maj', 'R..5..'],
    shuffle: [BL, 'R..3..5..3..'], polca: ['0:maj 7:7 7:7 0:maj', 'R...5...'], cinco: ['4:m7 11:m7 4:m7 11:m7', 'R.....5.....R...5...'], reggae: ['0:maj 7:maj 9:min 5:maj', 'R.....R.3...5...'], step: ['9:min 2:min 4:min 9:min', 'R...R...5...R...'], ska: ['0:maj 9:min 5:maj 7:maj', 'R...3...5...3...'], train: ['7:maj 0:maj 2:maj 7:maj', 'R.......5.......'],
    sete223: ['9:min 7:maj 5:maj 4:7', 'R.......R...5.'], sete232: ['9:min 7:maj 5:maj 4:7', 'R...R.....5...'], sete322: ['9:min 7:maj 5:maj 4:7', 'R.....R...5...'], nove: ['2:min 0:maj 5:maj 9:min', 'R..5..R..'],
    salsa: ['9:m7 2:m7 4:7 9:m7', 'R.....5.....8...'], chacha: ['0:7 5:7 7:7 5:7', 'R.......5.5.R...'], afro: ['9:m7 2:7 9:m7 2:7', 'R....R..5...']
  };
  return T;
})();
var DHK = ['chords', 'bass', 'cv', 'bv', 'cx', 'bx', 'ar', 'ab', 'ba', 'bj'];
/* a harmonia pede quatro compassos; o estilo curto se repete até lá */
function drHarmReps(p) { var b = p.bars || 1; return S.dr.hmy && DHM[p.id] && b < 4 && 4 % b === 0 ? 4 / b : 1; }
function drHarm(id, m, nb) {
  var H = DHM[id], n = DM[m].n, o = { chords: {}, bass: {} }, ch, b, j; if (!H) return o; ch = H[0].split(' ');
  for (b = 0; b < nb; b++) { o.chords[b * n] = ch[b % ch.length]; var ln = H[1 + b % (H.length - 1)]; for (j = 0; j < n; j++) if (ln.charAt(j) !== '.') o.bass[b * n + j] = ln.charAt(j); }
  return o;
}
/* acordes (c) e baixo (b), cada um por si: vazios ou iguais aos do estilo, podem ser trocados; escritos pela pessoa, ficam */
var DHG = { c: ['chords', 'cv', 'cx', 'ar'], b: ['bass', 'bv', 'bx', 'ab', 'ba', 'bj'] };
function drHarmFree(a, z, id) {
  var D = S.dr, n = DM[D.m].n, h = drHarm(id, D.m, z - a);
  function pega(o) { var r = {}; Object.keys(o || {}).map(Number).sort(function (x, y) { return x - y; }).forEach(function (k) { if (k >= a * n && k < z * n) r[k - a * n] = o[k]; }); return JSON.stringify(r); }
  function ok(ks) { return ks.every(function (k) { return pega(D[k]) === '{}'; }) || (!!DHM[id] && ks.every(function (k) { return pega(D[k]) === JSON.stringify(h[k] || {}); })); }
  return { c: ok(DHG.c), b: ok(DHG.b) };
}
/* harmonia escrita pela pessoa acompanha a troca de compasso: mesmo compasso, mesmo tempo */
function drHarmMove(m0, m1) {
  var A = DM[m0], B = DM[m1], D = S.dr; if (A.n === B.n && A.sp === B.sp) return;
  DHK.forEach(function (k) {
    var o = {}; Object.keys(D[k]).map(Number).sort(function (x, y) { return x - y; }).forEach(function (x) {
      var j = x % A.n, t = Math.floor(j / A.sp), to; if (t >= B.bt) return;
      to = Math.floor(x / A.n) * B.n + t * B.sp + Math.floor(j % A.sp * B.sp / A.sp);
      if (o[to] === undefined && !(/x$/.test(k) && dFig(D[k][x]))) o[to] = D[k][x];
    }); D[k] = o;
  });
}
/* ---------- menu de estilos: colunas por grupo no computador, gaveta no celular ---------- */
var DMG_IC = { Favoritos: 'dfav', Jazz: 'drd', Rock: 'ds', 'Punk e metal': 'dk', 'Fusão': 'drb', 'Bossa nova': 'dx', Brasil: 'du', Balada: 'dp', 'Pop e dança': 'dh', 'Hip-hop e soul': 'da', Latino: 'dt', Outros: 'dc', 'Meus padrões': 'dfl', 'Reggae e ska': 'dt', 'Compassos ímpares': 'dh', 'Mais ritmos': 'dc' };
/* ordem e parentesco das famílias no menu: a cor junta quem soa parecido */
var DMG_OR = [['Favoritos', 'fav'], ['Meus padrões', 'meu'], ['Rock', 'roc'], ['Punk e metal', 'roc'], ['Pop e dança', 'pop'], ['Hip-hop e soul', 'pop'], ['Balada', 'bal'], ['Bossa nova', 'bra'], ['Brasil', 'bra'], ['Latino', 'bra'], ['Reggae e ska', 'bra'], ['Jazz', 'jaz'], ['Fusão', 'jaz'], ['Compassos ímpares', 'out'], ['Mais ritmos', 'out']];
function dMgCap(p) { return p.g !== 'Outros' ? p.g : /^(54|78|98)$/.test(p.m) ? 'Compassos ímpares' : /reggae|^ska/i.test(p.n) ? 'Reggae e ska' : 'Mais ritmos'; }
function dMgPos(c) { for (var i = 0; i < DMG_OR.length; i++) if (DMG_OR[i][0] === c) return i; return 99; }
/* menu pequeno acima da aba: aparece com o mouse parado sobre ela; excluir pede um segundo clique */
var dPh = { el: null, tm: 0, i: -1, tab: null };
function drPartHoverHide(now) { clearTimeout(dPh.tm); dPh.tm = setTimeout(function () { if (dPh.el) dPh.el.hidden = true; dPh.i = -1; }, now ? 0 : 220); }
/* batidas de um estilo, já repetidas por todos os compassos dele */
function drSubRep(o, len, reps) { var out = {}; Object.keys(o || {}).forEach(function (id) { out[id] = {}; for (var r = 0; r < reps; r++) Object.keys(o[id]).forEach(function (k) { out[id][+k + r * len] = o[id][k]; }); }); return out; }
function drPreRows(p, reps) {
  var bars = p.bars || 1, n = DM[p.m].n, rows = {}; reps = reps || 1;
  if (p.raw) return { bars: bars, rows: p.rows || {}, sub: p.sub || {} };
  DRL.forEach(function (L) { var v = p.r[L.id], s = v && (Array.isArray(v) ? v.join('') : new Array(bars + 1).join(v)); if (s && s.length === n * bars) rows[L.id] = new Array(reps + 1).join(s); });
  return { bars: bars * reps, rows: rows, sub: drSubRep(p.sub, n * bars, reps) };
}
function drSame(p) { var D = S.dr, q = drPreRows(p, Math.max(1, Math.round(D.bars / (p.bars || 1)))); return q.bars === D.bars && !Object.keys(D.fl).length && DRL.every(function (L) { return (q.rows[L.id] || '').replace(/^\.+$/, '') === (D.rows[L.id] || '').replace(/^\.+$/, ''); }); }
/* arrastar uma linha pela alça: segue o dedo, as outras abrem espaço; setas do teclado também movem */
function dOrdDrag(gp, row, done) {
  var y0 = 0, on = false, ls = null, from = 0, to = 0, rows = [], h = 0;
  function idx() { return +row.dataset.i; }
  gp.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return; e.preventDefault();
    var n = row.parentNode.querySelectorAll('.st-r').length, t = idx() + (e.key === 'ArrowUp' ? -1 : 1); if (t >= 0 && t < n) done(t);
  });
  gp.addEventListener('pointerdown', function (e) {
    if (e.button) return; e.preventDefault();
    ls = row.parentNode; rows = [].slice.call(ls.querySelectorAll('.st-r')); from = to = idx(); h = row.offsetHeight + 8; y0 = e.clientY; on = true;
    try { gp.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
    row.classList.add('drg'); ls.classList.add('drg-on');
  });
  gp.addEventListener('pointermove', function (e) {
    if (!on) return;
    var dy = e.clientY - y0, lo = -from * h, hi = (rows.length - 1 - from) * h; dy = Math.max(lo - 12, Math.min(hi + 12, dy));
    row.style.transform = 'translateY(' + dy + 'px)';
    to = Math.max(0, Math.min(rows.length - 1, from + Math.round(dy / h)));
    rows.forEach(function (r, j) { if (r === row) return; var s = 0; if (from < to && j > from && j <= to) s = -h; if (from > to && j < from && j >= to) s = h; r.style.transform = s ? 'translateY(' + s + 'px)' : ''; });
  });
  function up() {
    if (!on) return; on = false;
    rows.forEach(function (r) { r.style.transform = ''; }); row.classList.remove('drg'); if (ls) ls.classList.remove('drg-on');
    done(to);
  }
  gp.addEventListener('pointerup', up); gp.addEventListener('pointercancel', up);
}
/* ---------- gerar batida ----------
   A batida nasce de um compasso (A) e de uma variação do bumbo (A') que se alternam, para soar como música e não como sorteio.
   Bumbo no 1, caixa no contratempo do compasso e pratos regulares; o jeito muda a densidade.
   k = chance do bumbo por posição no tempo [cabeça, 2ª, 3ª, 4ª casa]; g = notas fantasma; p = casas dos pratos por tempo */
var DG = {
  leve: { n: 'Leve', d: 'Poucos golpes, deixa espaço', ic: 'calma', k: [0.35, 0, 0.2, 0], g: 0, p: ['x.x.', 'x...', 'X.o.'], q: ['x..', 'x.x'], mx: 2 },
  reta: { n: 'Reta', d: 'Colcheias firmes, rock e pop', ic: 'free', k: [0.7, 0, 0.45, 0], g: 0, p: ['X.x.'], q: ['Xxx', 'X.x'], mx: 4 },
  suingada: { n: 'Com suingue', d: 'Bumbo sincopado, notas fantasma', ic: 'cantada', k: [0.35, 0.05, 0.5, 0.4], g: 2, p: ['X.x.', 'Xoxo'], q: ['Xox', 'X.x'], mx: 5 },
  cheia: { n: 'Cheia', d: 'Muitos golpes, para o refrão', ic: 'agitada', k: [0.75, 0.15, 0.6, 0.35], g: 3, p: ['Xoxo', 'X.X.'], q: ['Xxx'], mx: 7 }
}, dGen = { st: 'reta' };
function dgUm(a) { return a[Math.floor(Math.random() * a.length)]; }
function dgPoe(r, j, c) { return r.substr(0, j) + c + r.substr(j + 1); }
/* começo de cada tempo; no 7/8, de cada grupo */
function dgTs() { var t = 0; return drGs().map(function (g) { t += g; return t - g; }); }
/* tempos da caixa: 2 e 4 no 4/4, segunda metade no 6/8, último grupo no 3/4, 7/8 e 9/8 */
function dgCx(st) {
  var T = dgTs(), m = S.dr.m; if (T.length === 4) return st === 'leve' && Math.random() < 0.35 ? [T[2]] : [T[1], T[3]];
  if (T.length === 2) return [T[1]]; if (T.length === 5) return [T[1], T[3]]; return m === '34' && Math.random() < 0.5 ? [T[1], T[2]] : [T[T.length - 1]];
}
function dgBumbo(st, cx) {
  var J = DG[st], M = DM[S.dr.m], T = dgTs(), r = drBlank(M.n), n = 0, js = [], i;
  for (i = 1; i < M.n; i++) js.push(i); js.sort(function () { return Math.random() - 0.5; }); r = dgPoe(r, 0, 'X');
  js.forEach(function (j) {
    var g = drGi(j), o = j - T[g], q = M.sp === 4 ? o : M.sp === 3 ? [0, 1, 2][o % 3] : (o % 2) * 2, p = J.k[q] * (M.sp === 3 && o ? 0.6 : 1);
    if (n >= J.mx || cx.indexOf(j) >= 0 || (r.charAt(j - 1) !== '.' && r.charAt(j - 2) !== '.' && j > 1)) return;
    if (Math.random() < p) { r = dgPoe(r, j, o ? 'x' : 'X'); n++; }
  });
  return r;
}
function dgCaixa(st, cx) {
  var n = DM[S.dr.m].n, r = drBlank(n), q = DG[st].g, js = [], i; cx.forEach(function (j) { r = dgPoe(r, j, 'X'); });
  for (i = 1; i < n; i++) if (r.charAt(i) === '.' && cx.indexOf(i + 1) < 0) js.push(i);
  while (q-- > 0 && js.length) { i = js.splice(Math.floor(Math.random() * js.length), 1)[0]; r = dgPoe(r, i, 'o'); } return r;
}
/* pratos: o desenho de um tempo se repete no compasso; fica no prato que a batida já usa. ab = chimbal aberto numa colcheia de fora */
function dgPrato(st) {
  var M = DM[S.dr.m], J = DG[st], T = dgTs(), d = M.sp === 4 ? dgUm(J.p) : M.sp === 3 ? dgUm(J.q) : st === 'leve' ? 'x.' : 'Xx', r = '', a = drBlank(M.n), j;
  for (j = 0; j < M.n; j++) { var o = j - T[drGi(j)]; r += d.charAt(o % d.length); }
  if (st !== 'leve' && Math.random() < 0.5) { j = M.n - (M.sp === 4 ? 2 : 1); r = dgPoe(r, j, '.'); a = dgPoe(a, j, 'x'); }
  return { r: r, a: a };
}
/* compassos que mudam: o loop ligado nesta parte ou a parte inteira */
function dgBars() { var P = drPartNow(), R = S.dr.rp; return R && R.on && R.a >= P.a && R.b < P.z ? drSeqBars(R.a, R.b + 1) : drSeqBars(P.a, P.z); }
function dgSet(id, b, r) {
  var D = S.dr, n = DM[D.m].n, s = drRow(id), k; s = s.substr(0, b * n) + r + s.substr((b + 1) * n); if (/[xXo]/.test(s)) D.rows[id] = s; else delete D.rows[id];
  for (k = b * n; k < (b + 1) * n; k++) if (D.sub[id] && D.sub[id][k]) drSubSet(id, k, null);
}
function dgGet(id, b) { var n = DM[S.dr.m].n; return drRow(id).substr(b * n, n); }
/* so: '' tudo, 'k' bumbo, 's' caixa, 'h' pratos */
function dgGera(st, so, bs) {
  var D = S.dr, vz = drBlank(DM[D.m].n), tem = function (id) { return bs.some(function (b) { return /[xXo]/.test(dgGet(id, b)); }); }, pr = tem('rd') && !tem('h') ? 'rd' : 'h', ar = tem('x') && !tem('s') && st === 'leve' ? 'x' : 's', cx, H, A, B, C, i;
  if (so === 'k') { cx = []; ['s', 'x'].forEach(function (id) { dgGet(id, bs[0]).split('').forEach(function (c, j) { if (/[xX]/.test(c)) cx.push(j); }); }); } else cx = dgCx(st);
  H = dgPrato(st); C = dgCaixa(st, cx); A = dgBumbo(st, cx); B = A; for (i = 0; i < 6 && B === A; i++) B = dgBumbo(st, cx);
  bs.forEach(function (b, i) {
    if (!so) DRL.forEach(function (L) { dgSet(L.id, b, vz); });
    if (!so || so === 'k') dgSet('k', b, i % 2 ? B : A);
    if (!so || so === 's') { ['s', 'x', 'fl', 'ru'].forEach(function (id) { dgSet(id, b, vz); }); dgSet(ar, b, C); }
    if (!so || so === 'h') { ['h', 'hm', 'a', 'rd', 'rb', 'p', 'ab'].forEach(function (id) { dgSet(id, b, vz); }); dgSet(pr, b, H.r); if (/x/.test(H.a)) dgSet('a', b, H.a); }
  });
  if (!so && st === 'cheia') dgSet('c', bs[0], dgPoe(vz, 0, 'X'));
}
var DG_AJ = {
  /* troca um golpe de bumbo ou de fantasma em cada compasso; o 1 e a caixa principal ficam */
  variar: function (b) {
    var n = DM[S.dr.m].n, k = dgGet('k', b), s = dgGet('s', b), x = dgGet('x', b), on = [], off = [], j;
    for (j = 1; j < n; j++) { if (/[xXo]/.test(k.charAt(j))) on.push(j); else if (!/[xX]/.test(s.charAt(j) + x.charAt(j)) && (DM[S.dr.m].sp !== 4 || j % 2 === 0 || Math.random() < 0.35)) off.push(j); }
    if (on.length && (Math.random() < 0.6 || on.length > 4)) k = dgPoe(k, dgUm(on), '.'); if (off.length) k = dgPoe(k, dgUm(off), 'x'); dgSet('k', b, k);
  },
  simples: function (b) {
    var M = DM[S.dr.m], T = dgTs(); DRL.forEach(function (L) { var r = dgGet(L.id, b); if (!/[xXo]/.test(r)) return; r = r.replace(/o/g, '.'); if (L.id === 'k') r = r.replace(/./g, function (c, j) { var o = j - T[drGi(j)]; return M.sp === 4 && o % 2 || M.sp === 3 && o ? '.' : c; }); dgSet(L.id, b, r); });
  },
  fantasma: function (b) {
    var n = DM[S.dr.m].n, s = dgGet('s', b), k = dgGet('k', b), js = [], q = 2, j; for (j = 1; j < n; j++) if (s.charAt(j) === '.' && k.charAt(j) === '.' && !/[xX]/.test(s.charAt(j + 1) || '')) js.push(j);
    while (q-- && js.length) s = dgPoe(s, js.splice(Math.floor(Math.random() * js.length), 1)[0], 'o'); dgSet('s', b, s);
  }
};
function drChordOk(v) { if (typeof v !== 'string') return false; var q = v.split(':'); return (q.length === 2 || q.length === 3 && /^\d+$/.test(q[2]) && +q[2] < 12 && +q[2] !== +q[0]) && /^\d+$/.test(q[0]) && +q[0] < 12 && !!QUALITY_BY_ID[q[1]]; }
/* acorde da grade em texto: tônica:tipo, e :baixo quando a cifra tem barra */
function drVal(pc, q, bass) { return pc + ':' + q + (bass >= 0 && bass !== null && +bass !== +pc ? ':' + bass : ''); }
function drBassPc(v) { var q = v.split(':'); return q.length > 2 ? +q[2] : null; }
function drLowPc(v) { var b = drBassPc(v); return b === null ? +v.split(':')[0] : b; }
/* grafia dos acordes da Bateria: pelo tom provável da linha */
var DRK = { js: '', k: null };
function drKeyNow() {
  var ch = S.dr.chords || {}, js = JSON.stringify(ch);
  var tk = S.dr.tk, tj = tk && tk.js === js ? tk.T + tk.mode : ''; js += tj;
  if (DRK.js !== js) { DRK.js = js; DRK.k = tj ? { T: tk.T, mode: tk.mode, sc: 99 } : Object.keys(ch).length ? sgKey(Object.keys(ch).map(Number).sort(function (a, b) { return a - b; }).map(function (x) { var a = ch[x].split(':'); return { pc: +a[0], q: a[1] }; }), 'auto') : null; }
  return DRK.k;
}
function drChordNotes(v) {
  var q = v.split(':'), pc = +q[0], Q = QUALITY_BY_ID[q[1]], base = 48 + pc - (pc > 6 ? 12 : 0), lo = drLowPc(v);
  return [48 + lo - (lo > 6 ? 12 : 0)].concat(Q.iv.map(function (iv) { return base + 12 + iv; }));
}
/* arpejo de um acorde ou do baixo, no andamento: semicolcheias até um tempo, colcheias nos trechos longos.
   cont: numa levada ou figura cada toque continua o desenho em vez de recomeçar. Devolve [nota, atraso, duração] em segundos */
var DARP = [['', 'Não'], ['a', 'Sobe'], ['d', 'Desce'], ['u', 'Sobe e desce']], DARP_S = { a: '\u2191', d: '\u2193', u: '\u2195' };
function drArpHits(ms, q, d, stp, off, cont) {
  var sp = DM[S.dr.m].sp, len = d / stp, iv = sp >= 4 && len > 4.5 ? 2 : 1, n = Math.max(cont ? 1 : 3, Math.round(len / iv)), g = d / n, i0 = cont ? Math.round(off / Math.min(iv, Math.max(0.1, len))) : 0, r = [], i;
  ms = ms.slice().sort(function (a, b) { return a - b; });
  for (i = 0; i < n; i++) r.push([ms[dArpIx(i0 + i, ms.length, q)], i * g, Math.min(g * 1.6, d - i * g)]);
  return r;
}
function drArpOf(w, k) { var o = w === 'c' ? S.dr.ar : S.dr.ab; return (o && o[k]) || ''; }
/* forma de violão com baixo na barra: a nota entra por baixo e o que for mais grave que ela sai */
function drComBaixo(ns, low) { return low ? [{ m: low }].concat(ns.filter(function (n) { return n.m > low; })) : ns; }
/* volume do mixer: 80 é o nível de sempre; 100 sobe um pouco */
function dMv(id) { return drVol(id) / 0.8; }
/* toque de cada casa em D.cx (acordes) e D.bx (baixo): '-' pausa, 'c' corte seco ou uma figura do tempo inteiro.
   figura do acorde: x toca, c corte, l liga, . pausa ('x.c'); do baixo, uma nota por parte ('R,5c,l') */
function dFig(v) { return typeof v !== 'string' || v.length < 3 ? null : v.indexOf(',') >= 0 ? v.split(',') : v.split(''); }
/* ligar a uma pausa é continuar em pausa */
function dLig(a) { return a.reduce(function (o, c) { o.push(c === 'l' && o[o.length - 1] === '.' ? '.' : c); return o; }, []); }
function dSnd(x) { return x !== '.' && x !== 'l'; }
function dFigNs(sp) { return sp === 3 ? [6] : [3, 6]; }
function dXOk(f, v, k, sp, has) {
  if (v === '-') return !has; if (!has) return false; if (v === 'c') return true;
  var a = dFig(v); return !!a && k % sp === 0 && dFigNs(sp).indexOf(a.length) >= 0 && a[0] !== 'l' && a.some(dSnd) && a.every(function (x) { return f === 'cx' ? /^[xcl.]$/.test(x) : /^([R3578]c?|[l.])$/.test(x); });
}
/* lista de toques da linha, em casas da grade: um só cálculo para o som, o MIDI e o desenho.
   r = 1 pausa, 2 só guia; at = começo (com suingue), len = até o próximo toque ou pausa, dry = termina seco */
function drEvs(w) {
  var D = S.dr, map = w === 'c' ? D.chords : D.bass, x = w === 'c' ? D.cx : D.bx, M = DM[D.m];
  if (drMulti()) return drParts().reduce(function (o, P) { return o.concat(drEvsIn(w, map, x, M, P.a * M.n, P.z * M.n, true)); }, []);
  return drEvsIn(w, map, x, M, 0, drTot(), false);
}
/* com partes, cada uma guarda os seus acordes: nada soa de uma para a outra */
function drEvsIn(w, map, x, M, a0, tot, fim) {
  var D = S.dr, ev = [], ks = {};
  if (w === 'c' && dLv()) return dEvEnd(drLvEvs(a0, tot, fim), a0, tot, fim);
  Object.keys(map).concat(Object.keys(x)).forEach(function (k) { ks[k] = 1; });
  Object.keys(ks).map(Number).sort(function (a, b) { return a - b; }).forEach(function (k) {
    var a = dFig(x[k]), at = k + drSwOff(k % M.n) * M.sp; if (k < a0 || k >= tot) return;
    if (x[k] === '-') { ev.push({ k: k, at: at, r: 1 }); return; }
    if (map[k] === undefined) return;
    if (!a) { ev.push({ k: k, ck: k, at: at, n: map[k], cut: x[k] === 'c', r: w === 'c' && D.cv[k] === 'g' ? 2 : 0 }); return; }
    a.forEach(function (c, i) { if (c !== 'l') ev.push({ k: k, ck: k, at: k + i * M.sp / a.length, r: c === '.' ? 1 : 0, n: w === 'c' ? map[k] : c.charAt(0), cut: c.slice(-1) === 'c', f: 1 }); });
  });
  return dEvEnd(ev, a0, tot, fim);
}
function dEvEnd(ev, a0, tot, fim) {
  for (var i = 0; i < ev.length; i++) { var nx = ev[(i + 1) % ev.length]; ev[i].len = i + 1 < ev.length ? nx.at - ev[i].at : tot - ev[i].at + (fim ? 0 : nx.at - a0); ev[i].dry = ev[i].cut || nx.r === 1; }
  return ev;
}
/* a levada sobre os acordes: casas com corte, figura, pausa ou só guia valem mais que ela */
function drLvEvs(a0, tot, fim) {
  var D = S.dr, M = DM[D.m], L = dLv(), ev = [], ks = Object.keys(D.chords).concat(Object.keys(D.cx)).map(Number).filter(function (k) { return k >= a0 && k < tot; }).sort(function (a, b) { return a - b; }), ult = ks[ks.length - 1], cur = null, pula = -1, k, a, c, novo;
  if (!fim && ult !== undefined && D.chords[ult] !== undefined && D.cv[ult] !== 'g') cur = ult; /* o padrão roda em volta */
  for (k = a0; k < tot; k++) {
    var at = k + drSwOff(k % M.n) * M.sp, v = D.chords[k], x = D.cx[k]; novo = false;
    if (x === '-') { ev.push({ k: k, at: at, r: 1 }); cur = null; continue; }
    if (v !== undefined) {
      if (D.cv[k] === 'g') { ev.push({ k: k, at: at, r: 2 }); cur = null; continue; }
      cur = k; a = dFig(x);
      if (a) { a.forEach(function (c, i) { if (c !== 'l') ev.push({ k: k, ck: k, at: k + i * M.sp / a.length, r: c === '.' ? 1 : 0, n: v, cut: c === 'c', f: 1 }); }); pula = k + M.sp; continue; }
      if (x === 'c') { ev.push({ k: k, ck: k, at: at, n: v, cut: true }); pula = k - k % M.sp + M.sp; continue; }
      novo = true;
    }
    if (cur === null || k < pula) continue;
    c = L.p[Math.floor((k - a0) / M.n) % L.p.length].charAt(k % M.n);
    if (c === '.') {
      if (!novo) continue;
      /* a troca caiu fora da levada: no contratempo o acorde anterior para; nas outras, o novo soa na troca */
      if (L.off) { ev.push({ k: k, at: at, r: 2 }); continue; }
      c = 'x';
    }
    ev.push({ k: k, ck: cur, at: at, n: D.chords[cur], cut: /c/i.test(c), lv: c, vm: /[XC]/.test(c) ? 1.2 : c === 'o' ? 0.62 : 0.95, up: L.st && !novo && k % M.sp !== 0 });
  }
  return ev;
}
/* transforma a levada em acordes na grade, para editar casa por casa */
function drLvBake() {
  var D = S.dr, ch = {}, cv = {}, cx = {}, ar = {};
  drEvs('c').forEach(function (e) {
    if (e.ck !== undefined && drArpOf('c', e.ck)) ar[e.k] = drArpOf('c', e.ck);
    if (!e.lv) { ['chords', 'cv', 'cx'].forEach(function (m, i) { if (D[m][e.k] !== undefined) [ch, cv, cx][i][e.k] = D[m][e.k]; }); if (e.r === 2 && D.chords[e.k] !== undefined && D.cv[e.k] !== 'g') { delete ch[e.k]; delete cv[e.k]; cx[e.k] = '-'; } return; }
    ch[e.k] = e.n; if (e.cut) cx[e.k] = 'c';
    var f = /[XC]/.test(e.lv) ? 'f' : e.lv === 'o' ? 'l' : D.cv[e.ck]; if (f) cv[e.k] = f;
  });
  D.chords = ch; D.cv = cv; D.cx = cx; D.ar = ar; D.lv = '';
}
/* duração em segundos: o corte soa bem curto, sem passar da metade do espaço até a próxima nota */
function dEvDur(e, step) { var s = e.len * step; return e.cut ? Math.min(s * 0.7, e.lv ? Math.max(0.07, Math.min(0.2, step * 1.2)) : Math.max(0.05, Math.min(0.11, step * 0.7))) : s * (e.dry ? 1 : 0.96); }
/* técnica de mão esquerda no baixo, por casa: hammer-on e pull-off ligam sem novo ataque, slide escorrega da nota anterior,
   vibrato balança a altura e abafada é a nota morta, só o golpe */
var DBT = { h: ['Hammer-on', 'H'], p: ['Pull-off', 'P'], s: ['Slide', '/'], v: ['Vibrato', '~'], m: ['Abafada', '×'] };
function dBa() { return S.dr.ba || (S.dr.ba = {}); }
/* de quantas casas o hammer-on parte (abaixo) ou o pull-off cai (acima); sem valor, liga na nota anterior */
function dBj() { return S.dr.bj || (S.dr.bj = {}); }
/* prévia ao mexer numa janela: dá para silenciar. Fora das janelas nada muda */
function drPvOff() { try { return localStorage.getItem('fretta_prev') === '0'; } catch (e) { return false; } }
var DIC = {
  som: 'M3 8h3l4-3.500v11L6 12H3zM13 7.500a3.500 3.500 0 0 1 0 5M15 5.500a6.500 6.500 0 0 1 0 9', mudo: 'M3 8h3l4-3.500v11L6 12H3zM13 8l4 4M17 8l-4 4',
  nota: 'M7.500 15.500V5l8-1.500V14M7.500 15.500a2.200 1.800 0 1 1-4.400 0 2.200 1.800 0 0 1 4.400 0zM15.500 14a2.200 1.800 0 1 1-4.400 0 2.200 1.800 0 0 1 4.400 0z',
  onda: 'M2 10h2l2-5 3 11 3-13 2.500 9 1.500-2h2', ritmo: 'M6.500 17h7l-2-14h-3zM10 12l5-7',
  pad: 'M3 7c3-2.500 6 2.500 9 0s4-1 5-.500M3 10.500c3-2.500 6 2.500 9 0s4-1 5-.500M3 14c3-2.500 6 2.500 9 0s4-1 5-.500',
  syn: 'M3 5h14v10H3zM7.500 5v6M12.500 5v6', synth: 'M2 10c1.500-6 5-6 8 0s6.500 6 8 0', choir: 'M7 8.500a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400zM13.500 9a1.900 1.900 0 1 0 0-3.800 1.900 1.900 0 0 0 0 3.800zM2.500 16c0-6 9-6 9 0M12.500 11.500c3-1 5 1 5 4',
  bell: 'M5 14c1.500-2 .500-9 5-9s3.500 7 5 9zM10 5V3M8.500 16.500h3', organ: 'M4 17V8M8 17V3M12 17V5M16 17v-7M2.500 17h15', flute: 'M3 17L17 3M7 11.500l1.500 1.500M9.500 9l1.500 1.500M12 6.500L13.500 8',
  h_: 'M3 10h14M3 7v6M17 7v6', p_: 'M4 14V8M8 14V8M12 14V8M16 14V8', a_: 'M3 16h4v-4h4V8h4V4M12.500 4H15v2.500', d_: 'M3 4h4v4h4v4h4v4M12.500 16H15v-2.500', u_: 'M2 15l5-9 3 5 3-5 5 9',
  tn: 'M10 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', th: 'M3 8c3-6 10-5 12 4M11.500 10l3.700 2.500L17 8.500', tp: 'M3 12c3 6 10 5 12-4M11.500 10l3.700-2.500 1.800 4', ts: 'M4 15L15 5M4 15h0M15 5h0M3 16.500a1.500 1.500 0 1 0 0-.100M16 4.500a1.500 1.500 0 1 0 0-.100', tv: 'M2 10l2.500-4 3 8 3-8 3 8 2.500-4h2', tm: 'M5 5l10 10M15 5L5 15',
  fl: 'M5 15v-3', fn: 'M5 15v-3M10 15V8', ff: 'M5 15v-3M10 15V8M15 15V4',
  guia: 'M4 4h12v12H4zM7.500 6.500v7l3-3h3.500', check: 'M4 10.500l4 4 8-9', lixo: 'M4 6h12M8 6V4h4v2M6 6l1 11h6l1-11', acima: 'M10 16V4M5.500 8.500L10 4l4.500 4.500', abaixo: 'M10 4v12M5.500 11.500L10 16l4.500-4.500'
};
function dIco(n) { return '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="' + DIC[n] + '"/></svg>'; }
function dIcoPut(b, n) { b.insertAdjacentHTML('afterbegin', dIco(n)); b.classList.add('ic'); }
/* linha do baixo: cada casa guarda as notas do acorde vigente (R, 3, 5, 7, 8) */
var DBS = ['R', '3', '5', '7', '8'];
function drBassOk(v) { return typeof v === 'string' && v.length > 0 && v.length <= 5 && /^([R3578]+|[AV])$/.test(v); }
/* notas de chegada: A = meio tom abaixo da tônica do próximo acorde, V = meio tom acima. Ficam sozinhas na casa */
function drBsX(v) { return v === 'A' || v === 'V'; }
function drChordAt(k) {
  var n = DM[S.dr.m].n, P = drPartOf(Math.floor(k / n)), dn = function (x) { return x >= P.a * n && x < P.z * n; }, ks = Object.keys(S.dr.chords || {}).map(Number).sort(function (a, b) { return a - b; }), at = null, i; if (ks.some(dn)) ks = ks.filter(dn);
  for (i = 0; i < ks.length; i++) if (ks[i] <= k) at = ks[i];
  if (at === null && ks.length) at = ks[ks.length - 1];
  return at === null ? '0:maj' : S.dr.chords[at];
}
/* terça e sétima do baixo: as do acorde; no sus, a nota suspensa; sem sétima no acorde, a do tom */
function drBass3(iv) { return iv.indexOf(4) >= 0 ? 4 : iv.indexOf(3) >= 0 ? 3 : iv.indexOf(5) >= 0 ? 5 : iv.indexOf(2) >= 0 ? 2 : 4; }
function drBass7(pc, qid, iv) {
  if (iv.indexOf(10) >= 0) return 10; if (iv.indexOf(11) >= 0) return 11; if (qid === 'dim7') return 9;
  var K = drKeyNow(), minor = iv.indexOf(4) < 0 && iv.indexOf(3) >= 0, sc = K ? (K.mode === 'maj' ? [0, 2, 4, 5, 7, 9, 11] : [0, 2, 3, 5, 7, 8, 10]).map(function (x) { return (x + K.T) % 12; }) : [];
  var opt = qid === 'dim' ? [10, 9] : minor ? [10, 11] : [11, 10], ok = opt.filter(function (x) { return sc.indexOf((pc + x) % 12) >= 0; });
  return ok.length ? ok[0] : opt[0];
}
function dVm(v) { return typeof v === 'number' ? v / 75 : v === 'l' ? 0.55 : (v === 'f' ? 1.35 : 1); }
/* a mesma força em outras formas: dVp em porcentagem (75 = normal), dVc na faixa leve, normal ou forte */
function dVp(v) { return typeof v === 'number' ? v : v === 'l' ? 41 : v === 'f' ? 100 : 75; }
function dVc(v) { return typeof v !== 'number' ? v || '' : v < 58 ? 'l' : v > 87 ? 'f' : ''; }
function dVok(v) { return typeof v === 'number' && v >= 10 && v <= 100; }
function drBass3L(k) { return { 5: '4', 2: '2' }[drBass3(QUALITY_BY_ID[drChordAt(k).split(':')[1]].iv)] || '3'; }
var DREST = '<svg class="rs" viewBox="0 0 12 20" aria-hidden="true"><path d="M4 2.500l4.200 5-2.400 3 3.200 4.300c-3-1-4.600.300-3 2.900-3.600-1.700-3.600-4.700-.200-4.700L3.600 9.700 6 6.900z"/></svg>';
function drTot() { return DM[S.dr.m].n * S.dr.bars; }
function drBlank(n) { return new Array(n + 1).join('.'); }
function drRow(id) { return S.dr.rows[id] || drBlank(drTot()); }
/* no 6/8 o pulso é a semínima pontuada: as mesmas divisões têm outros nomes */
var DFIG68 = { 1: 'Semínima pontuada', 2: 'Duína', 3: 'Três colcheias', 4: 'Quartina', 5: 'Quintina', 6: 'Seis semicolcheias' };
var DFIG78 = { 1: 'Colcheia', 2: 'Duas semicolcheias', 3: 'Tercina', 4: 'Quatro fusas', 5: 'Quintina', 6: 'Sextina' };
function drFigL(f) { return drQ8(S.dr.m) ? DFIG68[f.n] : S.dr.m === '78' ? DFIG78[f.n] : f.l; }
function drSubGet(id, k) { var o = S.dr.sub[id]; return o ? o[k] : undefined; }
function drSubSet(id, k, p) {
  var D = S.dr;
  if (p) { (D.sub[id] = D.sub[id] || {})[k] = p; return; }
  if (D.sub[id]) { delete D.sub[id][k]; if (!Object.keys(D.sub[id]).length) delete D.sub[id]; }
}
function drApplyRaw(p) {
  var D = S.dr, cp = function (o) { return JSON.parse(JSON.stringify(o || {})); };
  D.m = p.m; D.bars = p.bars || 1; D.kit = p.kit || 'es'; D.sw = swN(p.sw); D.pre = p.id; D.gtab = p.g;
  D.rows = cp(p.rows); D.chords = cp(p.chords); D.bass = cp(p.bass); D.sub = cp(p.sub); D.cv = cp(p.cv); D.bv = cp(p.bv); D.cx = cp(p.cx); D.bx = cp(p.bx); D.ar = cp(p.ar); D.ab = cp(p.ab); D.ba = cp(p.ba); D.bj = cp(p.bj); D.lv = p.lv || '';
  D.pt = cp(p.pt); D.od = cp(p.od); D.fl = cp(p.fl); D.gr = p.gr || '223'; if (D.rp) D.rp.on = false; drStruct();
}
/* desfazer e refazer: guarda só o que é música (não mexe em mixer, kit ou andamento) */
var DR_HK = ['ml', 'pre', 'gtab', 'm', 'bars', 'rows', 'chords', 'bass', 'sub', 'cv', 'bv', 'cx', 'bx', 'ar', 'ab', 'ba', 'bj', 'pm', 'pc', 'lv', 'pt', 'od', 'fl', 'gr', 'hs'], drH = { u: [], r: [], last: null };
function drSnap() { var o = {}; DR_HK.forEach(function (k) { o[k] = S.dr[k]; }); return JSON.stringify(o); }
function drVol(id) { var v = S.dr.vol[id]; return v === undefined ? (id === 'rd' ? 0.2 : 0.8) : v; }
var DR_ISPC = {};
function drAudible(id) {
  if (dRoll && dRoll.on && dRoll.solo) return id === dRoll.ln;
  var any = DRL.some(function (L) { return S.dr.solo[L.id]; }) || !!S.dr.solo.ch || !!S.dr.solo.bs || (dPdOn() && !!S.dr.solo.pd) || (dMlOn() && !!S.dr.solo.ml) || !!S.dr.solo.dm;
  /* 'dm' é o canal Bateria: o mudo e o solo dele valem para todas as peças */
  var pc = !!DR_ISPC[id];
  /* peça desligada no mixer: some da grade e não toca */
  if (pc && S.dr.vis && S.dr.vis[id] === 0) return false;
  if (any) return !!S.dr.solo[id] || (pc && !!S.dr.solo.dm && !S.dr.mute[id]);
  return !S.dr.mute[id] && !(pc && S.dr.mute.dm);
}
function drSmp(L) { return S.dr.kit === 'br' && L.smpB ? L.smpB : L.smp; }
/* kit Estúdio: um golpe por peça (Versilian Studios, CC0); linhas sem peça usam o kit normal */
var DRSTU = { c: 'crash', rd: 'ride', h: 'hat-closed', hm: 'hat-open', a: 'hat-open', t: 'tom-high', u: 'tom-low', s: 'snare', fl: 'snare', ru: 'snare', x: 'sidestick', k: 'kick' };
function drKeys(L) { return L.vr ? L.vr : S.dr.kit === 'es' && DRSTU[L.id] ? ['@' + DRSTU[L.id]] : [drSmp(L) + '-s', drSmp(L) + '-h']; }
function drKey(L, soft) { return L.vr ? L.vr[0] : S.dr.kit === 'es' && DRSTU[L.id] ? '@' + DRSTU[L.id] : drSmp(L) + (soft ? '-s' : '-h'); }
function drPath(key) { return key.charAt(0) === '@' ? 'sounds/drums-studio/' + key.slice(1) + '.mp3' : 'sounds/drums/' + key + '.mp3'; }

/* sons gravados: baixa cada arquivo uma vez; se não der, toca o sintetizado */
var DRB = {}, DRQ = {}, DRX = {}, DRUL = {};
var DRMIDI = { c: 'c', rd: 'rd', rb: 'rd', h: 'h', hm: 'a', a: 'a', p: 'p', t: 't1', u: 't3', s: 's', fl: 's', ru: 's', x: 'r', cl: 'cl', k: 'k' };
function drCount(j, M) {
  if (M === DM['68'] || M === DM['98'] || M === DM['128']) return String(j + 1); /* contam as colcheias */
  if (M.sp === 2) return j % 2 ? '&' : String(j / 2 + 1);
  var r = j % M.sp, b = Math.floor(j / M.sp) + 1;
  if (r === 0) return String(b);
  return M.sp === 4 ? ['', 'e', '&', 'a'][r] : ['', 'la', 'li'][r];
}
function drShow(L) { var v = S.dr.vis && S.dr.vis[L.id]; if (v === 0) return false; if (v === 1) return true; return S.dr.all || DRCORE[L.id] || /[xXo]/.test(drRow(L.id)) || drFlUse(L.id); }
var DVAL = { '.': '0', x: '1', X: '2', o: '3' };
/* pad: segura cada acorde da linha de cima até a próxima troca; um toque no trecho silencia ou religa */
var PAD_INSTS = ['pad', 'syn', 'synth', 'choir', 'bell', 'organ', 'flute'], PAD_TXT = { syn: 'Você monta o som em Ajustar som.', pad: 'Naipe de cordas: serve para quase tudo.', synth: 'Quente e redondo: pop, balada e soul.', choir: 'Vozes reais em “ah”: balada e climas sombrios.', bell: 'Batida de sino com fundo de vidro: soul e pop.', organ: 'Firme, sem ataque: gospel, blues e reggae.', flute: 'Leve e agudo: bossa e temas calmos.' };
function dPadStart(k) { return S.dr.chords[k] !== undefined; } /* acorde "Só guia" também conta: o pad segue, como o baixo */
function dPadBreak(k) { var D = S.dr; return D.cx[k] === '-' && D.chords[k] === undefined; }
function dChordStart(k) { for (var i = k; i >= 0; i--) { if (dPadBreak(i)) return -1; if (dPadStart(i)) return i; } return -1; }
function dChordAt(k) { var i = dChordStart(k); return i < 0 ? null : S.dr.chords[i]; }
/* ---------- melodia ---------- */
var PQ_TXT = { h: 'Cada acorde soa inteiro até a próxima troca.', p: 'O acorde volta a soar em colcheias, com o suingue da grade.', a: 'As notas do acorde uma a uma, de baixo para cima.', d: 'As notas do acorde uma a uma, de cima para baixo.', u: 'Sobe e desce pelas notas do acorde.' };
var PQ_OPTS = [['h', 'Segurar'], ['p', 'Pulso'], ['a', 'Arpejo \u2191'], ['d', 'Arpejo \u2193'], ['u', 'Arpejo \u2191\u2193']];
function dArpIx(s0, L, q) { if (L < 2) return 0; if (q === 'd') return L - 1 - s0 % L; if (q === 'u') { var p = s0 % (2 * L - 2); return p < L ? p : 2 * L - 2 - p; } return s0 % L; }
/* acorde do pad: o da linha de cima, ou uma variação escolhida para aquele trecho */
function dPadChord(st) { var D = S.dr, v = D.chords[st], q = D.pc && D.pc[st]; return v && q && QUALITY_BY_ID[q] ? drVal(+v.split(':')[0], q, drBassPc(v)) : v; }
function dPadVars(q) {
  var H = ['dim', 'm7b5', 'dim7', 'm9b5'], Dm = ['13b9', '7b9b13', '7#9b13', '9#11', '13#11', '7', '9', '13', '7sus4', '7sus49', '7b9', '7#9', '7#11', '7b13', '7b5', '7#5'];
  var l = H.indexOf(q) >= 0 ? H : q === '5' ? ['5', 'maj', 'min'] : q === 'aug' ? ['aug', '7#5'] : Dm.indexOf(q) >= 0 ? ['maj', '7', '9', '7sus4', 'sus4'] : /^m(?!aj)/.test(q) ? ['min', 'm7', 'm9', 'm6', 'sus4'] : ['maj', 'maj7', '6', 'add9', 'sus2', 'sus4'];
  return l.filter(function (x) { return QUALITY_BY_ID[x]; });
}
var ML_INSTS = ['rhodes', 'piano', 'flute', 'guitar', 'nylon', 'organ', 'syn', 'synth', 'choir', 'bell'], ML_NN = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
function dPdOn() { return !!S.dr.pd; }
function dMlOn() { return !!S.dr.mo; }
function dMl() { return S.dr.ml || (S.dr.ml = {}); }
function mlName(m) { return ML_NN[m % 12] + (Math.floor(m / 12) - 1); }
/* tamanho que soa: corta na nota seguinte; "até a próxima" vai até a próxima nota ou o fim do compasso. e.o: nota esticada por cima das outras */
function mlLen(k, fonte) {
  var ml = fonte || dMl(), e = ml[k], n = DM[S.dr.m].n, tot = drPartOf(Math.floor(k / n)).z * n, end = e.l > 0 ? Math.min(tot, k + e.l) : (Math.floor(k / n) + 1) * n, i;
  for (i = k + 1; i < end; i++) if (ml[i] && (!e.o || ml[i].m === e.m)) return i - k;
  return Math.max(1, end - k);
}
function mlStrong(j) { return j % DM[S.dr.m].sp === 0 || drG0(j); }
/* jeitos de gerar: chance de nota no tempo, no meio do tempo e nas outras casas; l = tamanho (0 liga até a próxima); solto = quanto pula */
var ML_JEITO = { calma: { p: [0.5, 0.12, 0], l: 0, s: 2 }, cantada: { p: [0.78, 0.5, 0.05], l: 0, s: 2.2 }, agitada: { p: [0.92, 0.85, 0.35], l: 1, s: 2.6 }, riff: { p: [0.6, 0.55, 0.3], l: 1, s: 3.2 } };
/* acento natural do compasso, em porcentagem */
function rlAcento(j) { return j === 0 ? 95 : drG0(j) ? (j * 2 === DM[S.dr.m].n ? 85 : 76) : mlStrong(j) ? 70 : 60; }
/* ideias e variações: valem para o compasso aberto no editor */
function mlBarGet(b) { var n = DM[S.dr.m].n, ml = dMl(), o = {}, j; for (j = 0; j < n; j++) if (ml[b * n + j]) { o[j] = { m: ml[b * n + j].m, l: ml[b * n + j].l }; if (ml[b * n + j].o) o[j].o = 1; if (ml[b * n + j].v) o[j].v = ml[b * n + j].v; if (ml[b * n + j].c) o[j].c = ml[b * n + j].c; } return o; }
function mlBarSet(b, o) { var n = DM[S.dr.m].n, ml = dMl(), j; for (j = 0; j < n; j++) delete ml[b * n + j]; Object.keys(o).forEach(function (j) { if (+j >= 0 && +j < n) ml[b * n + +j] = o[j]; }); }
function mlTones(k) { var v = dChordAt(k); if (!v) return null; return drChordNotes(v).map(function (m) { return m % 12; }); }
function mlNear(pc, lo) { return lo + 12 + ((pc - lo % 12) + 12) % 12; }
var RL_IC = {
  knob: '<path d="M3 6h7M14.500 6H17M3 14h2.500M10 14h7"/><circle cx="12.250" cy="6" r="2.200"/><circle cx="7.750" cy="14" r="2.200"/>',
  lp: '<path d="M4 9V8a3 3 0 0 1 3-3h8M12.500 2.500L15 5l-2.500 2.500M16 11v1a3 3 0 0 1-3 3H5M7.500 17.500L5 15l2.500-2.500"/>',
  l1: '<svg viewBox="0 0 24 20" aria-hidden="true"><rect x="2" y="7" width="5" height="6" rx="1.500" fill="currentColor"/><path d="M11 10h11" stroke-dasharray="1 3"/></svg>',
  l2: '<svg viewBox="0 0 24 20" aria-hidden="true"><rect x="2" y="7" width="10" height="6" rx="1.500" fill="currentColor"/><path d="M16 10h6" stroke-dasharray="1 3"/></svg>',
  l4: '<svg viewBox="0 0 24 20" aria-hidden="true"><rect x="2" y="7" width="20" height="6" rx="1.500" fill="currentColor"/></svg>',
  l0: '<svg viewBox="0 0 24 20" aria-hidden="true"><rect x="2" y="7" width="7" height="6" rx="1.500" fill="currentColor"/><path d="M12 10h6M15.500 7.500L18 10l-2.500 2.500M22 5v10"/></svg>',
  prev: '<path d="M12 5l-5 5 5 5"/>', next: '<path d="M8 5l5 5-5 5"/>', dn: '<path d="M10 4v12M5.500 11.500L10 16l4.500-4.500"/>', up: '<path d="M10 16V4M5.500 8.500L10 4l4.500 4.500"/>',
  ok: '<path d="M4 10.500l4 4 8-9"/>', mic: '<rect x="7.500" y="2.500" width="5" height="9" rx="2.500"/><path d="M4.500 9.500a5.500 5.500 0 0 0 11 0M10 15v2.500"/>', tecla: '<rect x="2.500" y="4.500" width="15" height="11" rx="2"/><path d="M7.500 10.500v5M12.500 10.500v5"/><path d="M6.250 4.500h2.500v6h-2.500zM11.250 4.500h2.500v6h-2.500z" fill="currentColor"/>',
  rolo: '<path d="M3 5.500h5M8.500 10h4M13 14.500h4" stroke-width="3"/>', tab: '<path d="M3.500 3.500v13" stroke-width="2"/><path d="M3.500 4h13.500M3.500 8h13.500M3.500 12h3.500M12.500 12H17M3.500 16h13.500" stroke-width="1.300"/><circle cx="9.750" cy="12" r="2.300" fill="currentColor" stroke="none"/>',
  menos: '<path d="M5 10h10"/>', mais: '<path d="M5 10h10M10 5v10"/>', relogio: '<circle cx="10" cy="10" r="6.500"/><path d="M10 6.500V10l2.500 1.500"/>', nota: '<path d="M8 14.500V5l7-1.500V13"/><circle cx="5.750" cy="14.500" r="2.250"/><circle cx="12.750" cy="13" r="2.250"/>', ampulheta: '<path d="M6 3.500h8M6 16.500h8M7 3.500c0 4 6 5 6 6.500s-6 2.500-6 6.500M13 3.500c0 4-6 5-6 6.500s6 2.500 6 6.500"/>', atraso: '<circle cx="10" cy="11" r="6"/><path d="M10 7.500V11l2.300 1.500M8 2.500h4"/>', nao: '<path d="M5 5l10 10M15 5L5 15"/>',
  undo: '<path d="M7.500 4L4 7.500 7.500 11M4 7.500h7.500a4.500 4.500 0 0 1 0 9H9"/>', solo: '<path d="M3.500 13v-2.500a6.500 6.500 0 0 1 13 0V13"/><rect x="2.800" y="11.500" width="3.400" height="5" rx="1.500"/><rect x="13.800" y="11.500" width="3.400" height="5" rx="1.500"/>',
  chega: '<path d="M3 15l5-3.500M11 9.500l3-2M17 4v8"/><circle cx="9.500" cy="10.500" r="1.300" fill="currentColor"/>', bmb: '<circle cx="10" cy="10" r="6.500"/><circle cx="10" cy="10" r="2.200"/>',
  gen: '<rect x="3.500" y="3.500" width="13" height="13" rx="3.500"/><path d="M7.200 7.200v.01M12.800 7.200v.01M10 10v.01M7.200 12.800v.01M12.800 12.800v.01" stroke-width="2.400"/>', paint: '<path d="M4 16l.9-3.600 8.600-8.600a1.600 1.600 0 0 1 2.300 0l.4.4a1.600 1.600 0 0 1 0 2.300L7.600 15.100 4 16zM12 5.300l2.700 2.700"/>', guide: '<path d="M3 16h3.500v-3.500H10V9h3.500V5.500H17"/>', free: '<path d="M3 4.500h14M3 8.200h14M3 11.800h14M3 15.500h14"/>',
  calma: '<path d="M3 12h6M11 8h6"/>', cantada: '<path d="M3 13h3M7.500 9.500h3M12 6.500h2M15.500 10H17"/>', agitada: '<path d="M3 13v.01M5.800 9v.01M8.600 11v.01M11.400 6v.01M14.200 9v.01M17 5v.01" stroke-width="2.800"/>', riff: '<path d="M3 13h2M6.500 8h2M11.500 13h2M15 8h2"/>', todos: '<path d="M3 5v10M17 5v10M10 5v10M3 10h14"/>',
  fill: '<rect x="2.500" y="7" width="4.500" height="6" rx="1.500"/><rect x="13" y="7" width="4.500" height="6" rx="1.500"/><path d="M10 7.800v4.400M7.900 10h4.200"/>', shuf: '<path d="M6 4v12M3.500 6.500L6 4l2.500 2.500M14 16V4M11.500 13.500L14 16l2.500-2.500"/>',
  idea: '<path d="M7.500 14.500h5M8.500 17h3M10 3a5 5 0 0 0-3 9c.4.3.500.700.500 1.200v1.300h5v-1.300c0-.5.1-.9.500-1.200a5 5 0 0 0-3-9z"/>', vary: '<path d="M3 6h2.500c4 0 5 8 9 8H17M3 14h2.500c1.300 0 2.300-.8 3.100-2M11.400 8c.8-1.200 1.800-2 3.100-2H17M14.800 3.800L17 6l-2.200 2.200M14.800 11.800L17 14l-2.200 2.200"/>',
  acento: '<path d="M4 16V5M8 16v-4.500M12 16V7.500M16 16v-4.500"/>', igual: '<path d="M4 16V8M8 16V8M12 16V8M16 16V8"/>',
  root: '<path d="M3 15h4V9h5v3h5"/>', arp: '<path d="M3 16h3v-4h4V8h4V4h3"/>', arpd: '<path d="M3 4h3v4h4v4h4v4h3"/>', arpu: '<path d="M2.500 15h3v-5H9V5h3v5h3v5h2.500"/>',
  dbl: '<rect x="2.500" y="7" width="6" height="6" rx="1.500"/><rect x="11.500" y="7" width="6" height="6" rx="1.500"/>', half: '<path d="M7 10H2.500M5 7.500L2.500 10 5 12.500M13 10h4.500M15 7.500l2.500 2.500-2.500 2.500M10 5v10"/>'
};
function rlIc(k) { var s = RL_IC[k]; return s.charAt(1) === 's' ? s : '<svg class="i" viewBox="0 0 20 20" aria-hidden="true">' + s + '</svg>'; }
var RL_PLAY = '<svg class="pl" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.600v8.800a.6.6 0 0 0 .92.500l6.700-4.400a.6.6 0 0 0 0-1L3.920 1.100A.6.6 0 0 0 3 1.600z"/></svg><svg class="pa" viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="2" width="8" height="8" rx="1.500"/></svg>';
/* acende uma tecla: ms apaga sozinha; sem ms fica até quem acendeu apagar */
function rlAcende(k, ms, novo) {
  if (!k) return; if (novo) { k.classList.remove('bate'); void k.offsetWidth; k.classList.add('bate'); }
  clearTimeout(k._t); k._t = 0; k.classList.add('tc'); if (ms) k._t = setTimeout(function () { k._t = 0; k.classList.remove('tc', 'bate'); }, ms);
}
/* durante a reprodução: acesas só as teclas das notas que soam (o toque da mão, com prazo, não é cortado) */
function rlSoam(grid, lista) {
  var on = []; lista.forEach(function (x) { var k = grid.querySelector('.rl-n[data-' + x[0] + '="' + x[1] + '"]'); if (k) { on.push(k); rlAcende(k, 0, x[2]); } });
  grid.querySelectorAll('.rl-n.tc').forEach(function (k) { if (on.indexOf(k) < 0 && !k._t) k.classList.remove('tc', 'bate'); });
}
/* o teclado em pé toca: no mouse soa ao apertar e desliza de tecla em tecla; no dedo, ao tocar (arrastar continua rolando) */
function rlTeclas(grid, toca) {
  var cur = null, visto = 0;
  function aperta(k) { cur = k; rlAcende(k, 0, true); toca(k); }
  function solta() { if (!cur) return; rlAcende(cur, 160); cur = null; visto = Date.now(); }
  grid.addEventListener('pointerdown', function (e) {
    var k = e.target.closest('.rl-n'); if (!k || e.button || e.pointerType !== 'mouse') return; e.preventDefault(); aperta(k);
    var fim = function () { window.removeEventListener('pointerup', fim); window.removeEventListener('pointercancel', fim); solta(); };
    window.addEventListener('pointerup', fim); window.addEventListener('pointercancel', fim);
  });
  grid.addEventListener('pointerover', function (e) { if (!cur) return; var k = e.target.closest('.rl-n'); if (k && k !== cur) { solta(); aperta(k); } });
  grid.addEventListener('click', function (e) {
    var k = e.target.closest('.rl-n'); if (!k || (e.detail && (cur || Date.now() - visto < 500))) return; rlAcende(k, 420, true); toca(k);
  });
}
function rlVista(b) { var P = drPartOf(b), v = dRoll.vb, a = P.a + Math.floor((b - P.a) / v) * v; return { a: a, q: Math.min(v, P.z - a) }; }
function rlVbs() { var mx = Math.max.apply(null, drParts().map(function (P) { return P.z - P.a; })); return [1, 2, 4].filter(function (v) { return v === 1 || v < mx * 2 && v <= S.dr.bars; }); }
function rlTtl(a, q) { return drBarNo(a) + (q > 1 ? (window.matchMedia('(max-width: 720px)').matches ? '-' : ' a ') + drBarNo(a + q - 1) : '') + (drMulti() ? ' da ' + drPartOf(a).n : ' de ' + S.dr.bars); }
/* ---------- baixo guiado ---------- */
var BS_JEITO = { reto: 0.5, caminha: 0.85, bossa: 0.35, funk: 0.4, bumbo: 0.3 }; /* chance de chegar ao próximo acorde por meio tom */
function bsGet(b) {
  var D = S.dr, n = DM[D.m].n, o = {}, j, k;
  for (j = 0; j < n; j++) { k = b * n + j; if (D.bass[k] || D.bx[k] === '-') o[j] = { n: D.bass[k] || '', v: D.bv[k] || '', x: D.bx[k] || '', a: D.ab[k] || '', t: dBa()[k] || '', j: dBj()[k] || 0 }; }
  return o;
}
function bsSet(b, o) {
  var D = S.dr, n = DM[D.m].n, j, k, e;
  for (j = 0; j < n; j++) {
    k = b * n + j; e = o[j]; delete D.bass[k]; delete D.bv[k]; delete D.bx[k]; delete D.ab[k]; delete dBa()[k]; delete dBj()[k]; if (!e) continue;
    if (e.n) { D.bass[k] = e.n; if (e.v) D.bv[k] = e.v; if (e.a && !e.x) D.ab[k] = e.a; if (e.t && !e.x) dBa()[k] = e.t; if (e.j && !e.x) dBj()[k] = e.j; } if (e.x) D.bx[k] = e.x;
  }
}
function bsAcaso(ps) { var t = ps.reduce(function (s, x) { return s + x[1]; }, 0), r = Math.random() * t, i; for (i = 0; i < ps.length; i++) { r -= ps[i][1]; if (r <= 0) return ps[i][0]; } return ps[ps.length - 1][0]; }
/* casas em que cada jeito toca */
function bsRitmo(id, b, n) {
  var D = S.dr, M = DM[D.m], sp = M.sp, h = sp >= 3 ? 2 : 1, on = [], j, r;
  if (id === 'bumbo') { r = D.rows.k || ''; for (j = 0; j < n; j++) if (/[xXo]/.test(r.charAt(b * n + j))) on.push(j); if (on.length) return on; }
  for (j = 0; j < n; j++) {
    var q = j % sp, forte = mlStrong(j);
    if (id === 'caminha') { if (forte) on.push(j); }
    else if (id === 'reto') { if (sp === 4 ? q % 2 === 0 : D.m === '44t' ? q !== 1 : true) on.push(j); }
    else if (id === 'bossa') { if (n === 16 ? [0, 6, 8, 14].indexOf(j) >= 0 : n === 8 && sp === 4 ? [0, 3, 4, 7].indexOf(j) >= 0 : drG0(j) || drG0(j + h) || j + h === n) on.push(j); }
    else if (id === 'funk') { if (j === 0 || Math.random() < (sp === 4 ? [0.7, 0.12, 0.35, 0.4][q] : forte ? 0.75 : 0.35)) on.push(j); }
    else if (drG0(j) || (n === 16 && j === 8)) on.push(j);
  }
  return on;
}
function bsKeys(o) { return Object.keys(o).map(Number).filter(function (j) { return o[j].n && !dFig(o[j].x); }).sort(function (a, b) { return a - b; }); }
var BS_ROWS = [['V', 'Acima do próximo'], ['8', 'Oitava'], ['7', '7ª'], ['5', '5ª'], ['3', '3ª'], ['R', 'Tônica'], ['A', 'Abaixo do próximo'], ['-', 'Pausa']];
/* pontos de encaixe de um compasso: os tempos */
function lpMk() { var t = 0, o = [0]; drGs().forEach(function (g) { t += g; o.push(t); }); return o; }
function drLpNome(lo, hi) {
  var n = DM[S.dr.m].n, a = Math.floor(lo / n), b = Math.floor((hi - 1) / n), i = lo % n, f = hi - b * n, A = drBarNo(a), B = drBarNo(b);
  if (!i && f === n) return a === b ? 'no compasso ' + A : 'do compasso ' + A + ' ao ' + B;
  var ti = drGi(i) + 1, tf = drGi(f - 1) + 1; return a === b ? 'no compasso ' + A + ', ' + (ti === tf ? 'tempo ' + ti : 'tempos ' + ti + ' a ' + tf) : 'do compasso ' + A + ', tempo ' + ti + ', ao ' + B + ', tempo ' + tf;
}
function drLpGet() { var R = S.dr.rp; return R && (R.on || R.tem) ? { on: !!R.on, lo: rpLo(R), hi: rpHi(R) } : null; }
function drLpSet(lo, hi, on) { var R = rpObj(); rpSet(R, lo, hi); R.on = on; if (R.mx <= S.m.bpm) R.mx = Math.min(240, S.m.bpm + 20); }
/* ---------- gravar pelo teclado MIDI ----------
   ed: o editor aberto (melodia ou baixo). map: hora e casa de cada passo que o relógio tocou, contagem = -1.
   fila: teclas à espera do passo seguinte, para saber de qual casa cada uma ficou mais perto. seg: nota ainda apertada.
   Uma voz só: a tecla nova encerra a anterior. A tomada inteira é um Desfazer. vz: a passada da voz em curso (recVoz), que usa o mesmo map.
   pv: a prévia do que foi cantado, à espera de Aceitar ou Descartar */
var REC = { on: false, vz: null, pv: null, med: null, ed: null, map: [], fila: [], seg: null, mudou: false, oc: null, ct: 0 };
var REC_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6" fill="currentColor" stroke="none"/></svg>';
/* toque firme (96) = força normal (75) */
function recV(v) { return Math.round(v <= 96 ? 10 + (v - 1) / 95 * 65 : 75 + (v - 96) / 31 * 25); }
function recCasa(at, q) {
  q = q || REC.map; var i = q.length - 1; while (i > 0 && q[i].t > at) i--;
  if (q[i + 1] && ((q[i].k < 0 && q[i + 1].k >= 0 && at > q[i].t) || at - q[i].t > q[i + 1].t - at)) i++;
  return i;
}
function recSolta(x) {
  var s = REC.seg, n = DM[S.dr.m].n, R = dRp(); if (!s) return; REC.seg = null;
  REC.ed.fim(s.k, Math.max(1, Math.min(x - s.x, 64, (R && R.on ? rpHi(R) : (Math.floor(s.k / n) + 1) * n) - s.k)));
}
function recFlush(tudo) {
  var q = REC.map, e, x; if (!q.length || !REC.ed) return;
  while (REC.fila.length && (tudo || REC.fila[0].at < q[q.length - 1].t)) {
    e = REC.fila.shift(); x = recCasa(e.at);
    if (!e.on) { if (REC.seg && REC.seg.m === e.m) recSolta(x); continue; }
    recSolta(x); if (q[x].k < 0) continue;
    REC.ed.poe(q[x].k, e.m, e.v); REC.seg = { m: e.m, x: x, k: q[x].k }; REC.mudou = true;
  }
}
function recTick(k, t) { if (!REC.on && !REC.vz) return; REC.map.push({ t: t, k: k }); recFlush(false); }
/* ---------- gravar pela voz ----------
   Uma passada só pelos compassos da tela (ou pelo loop), sem mexer na melodia: quem chama decide o que fazer com as notas.
   REC.vz: { ok, fone, toca = o relógio está andando, n = casas da passada, fim = hora em que a última casa acaba } */
var VZ_TOM = 1.2, VZ_CAUDA = 0.3;
/* notas cantadas [{ t, d, m }] nas casas do mapa: [{ k, l, m }]. s = atraso a descontar. Duas na mesma casa: fica a mais longa */
function recCasas(ns, q, s) {
  var por = {};
  ns.forEach(function (x) {
    var a = recCasa(x.t - s, q), k = q[a].k; if (k < 0 || (por[k] && por[k].d >= x.d)) return;
    por[k] = { k: k, l: Math.max(1, Math.min(64, recCasa(x.t + x.d - s, q) - a)), m: x.m, d: x.d };
  });
  return Object.keys(por).map(function (k) { return { k: por[k].k, l: por[k].l, m: por[k].m }; });
}
/* acabou, bem ou mal: o botão e o texto voltam ao normal */
function recVzUI() { REC.ct = 0; if (REC.ed) REC.ed.refaz(); recUI(); }
/* o relógio agenda à frente: a primeira casa depois da passada não toca, só marca a hora do fim */
function recVzFim(i, t) {
  var V = REC.vz, R; if (!V) return false;
  if (!V.n) { R = dRp(); V.n = rpHi(R) - rpLo(R); }
  if (i < V.n) return false;
  if (!V.fim) { V.fim = t; REC.map.push({ t: t, k: -1 }); }
  return true;
}
/* ---------- prévia do que foi cantado ----------
   REC.pv: { notas, map, s } da passada, oit = semitons somados, aj = ajuste de tempo em segundos (positivo = mais tarde), lo e hi = trecho gravado.
   casas e ml saem daí: ml é a melodia como ficaria ao Aceitar */
var PV_AJ = 0.02, PV_MAX = 0.3, PV_MIN_M = 24, PV_MAX_M = 108;
function pvNova(r) {
  var ms = r.notas.map(function (x) { return x.m; }).sort(function (a, b) { return a - b; }), ks = r.map.filter(function (x) { return x.k >= 0; });
  var V = { notas: r.notas, map: r.map, s: r.atraso.s, aj: 0, a: ms[0], z: ms[ms.length - 1], lo: ks[0].k, hi: ks[ks.length - 1].k + 1, volta: dRoll.lo };
  V.oit = 12 * Math.round((dRoll.lo + 12 - ms[ms.length >> 1]) / 12);
  while (V.a + V.oit < PV_MIN_M) V.oit += 12; while (V.z + V.oit > PV_MAX_M) V.oit -= 12;
  return V;
}
function pvPode(d) { var V = REC.pv; return V.a + V.oit + d >= PV_MIN_M && V.z + V.oit + d <= PV_MAX_M; }
function pvConta() {
  var V = REC.pv, ml = JSON.parse(JSON.stringify(dMl())), k, e; V.casas = recCasas(V.notas, V.map, V.s - V.aj);
  for (k = V.lo; k < V.hi; k++) delete ml[k];
  /* a nota que vinha de antes para onde a gravação começa */
  for (k = V.lo - 1; k >= 0; k--) if (ml[k]) { e = ml[k]; if (k + mlLen(k, ml) > V.lo) { e.l = V.lo - k; delete e.o; } break; }
  V.casas.forEach(function (c) { ml[c.k] = { m: c.m + V.oit, l: c.l }; }); V.ml = ml;
}
/* ---------- teclado na tela ----------
   Janela solta sobre o editor de Melodia ou Baixo: toca e grava pelo mesmo caminho do teclado MIDI (REC.ed e REC.fila).
   Letras pela posição da tecla (e.code), para valer em qualquer idioma. No celular fica preso embaixo da tela.
   st: x, y = lugar; ml, bs = tecla mais grave em cada editor; f = força; p = abrir junto com o editor. ap: o que está apertado -> nota */
var TV_K = { KeyA: 0, KeyW: 1, KeyS: 2, KeyE: 3, KeyD: 4, KeyF: 5, KeyT: 6, KeyG: 7, KeyY: 8, KeyH: 9, KeyU: 10, KeyJ: 11, KeyK: 12, KeyO: 13, KeyL: 14, KeyP: 15, Semicolon: 16 };
var TV = { w: null, vz: false, ap: {}, st: { x: null, y: null, ml: 60, bs: 36, f: 75 } };
function tvSave() { try { localStorage.setItem('fretta_teclado', JSON.stringify(TV.st)); } catch (e) { /* vale só agora */ } }
function tvLn() { return REC.ed && REC.ed.voz ? 'ml' : 'bs'; }
function tvPinta() { if (!TV.w) return; var on = Object.keys(TV.ap).map(function (q) { return TV.ap[q]; }); TV.w.ks.querySelectorAll('.tv-k').forEach(function (k) { k.classList.toggle('on', on.indexOf(+k.dataset.m) >= 0); }); }
function tvCel() { return matchMedia('(max-width: 720px)').matches; }
/* ---------- knobs do teclado MIDI ----------
   A janela aberta registra em KN.r os controles na ordem dos knobs. O MPK mini mk2 manda CC 1 a 8; o mk3, 70 a 77.
   Clicar no número ao lado do controle troca o knob: o próximo que girar fica no lugar */
var KN = { r: null, box: null, ap: -1, m: {} };
function knPos(cc) { if (KN.m[cc] != null) return KN.m[cc]; var p = cc >= 1 && cc <= 8 ? cc - 1 : cc >= 70 && cc <= 77 ? cc - 70 : -1, k; for (k in KN.m) if (KN.m[k] === p) return -1; return p; }
/* ---------- modo Mapear (Ctrl+M): cada knob (CC) preso a um controle, com a janela aberta ou fechada ----------
   chaves: snd:faixa:ajuste (som da faixa), pc:peça:ajuste, vol:canal e el:id (controle fixo da página) */
var MM = { m: {}, on: false, alvo: null, layer: null, bar: null, bx: null, tm: 0, sv: 0, hud: null, ht: 0 };
var MM_OK = /^(snd|pc|vol|el):[\w:\-]+$/;
/* pads de bateria: nota MIDI ('canal:nota') para a peça; o resto do código dos pads fica perto do midiIn */
var PD = { m: {}, rec: false, tk: [], pula: {}, mudou: false, tm: 0 };
var MM_P = { c: 'Brilho', q: 'Ressonância', a: 'Ataque', r: 'Soltura', u: 'Largura', m2: 'Segunda onda', gl: 'Glide', dr: 'Drive', ld: 'Quantidade do LFO', lr: 'Velocidade do LFO', dl: 'Delay', df: 'Repetições', dt: 'Tempo do delay', vo: 'Volume', af: 'Afinação', du: 'Duração', br: 'Brilho', la: 'Pan', db: 'Intervalo do delay', ch: 'Chorus', ph: 'Phaser', tr: 'Tremolo', sl: 'Slice' };
function mmCC(k) { for (var c in MM.m) if (MM.m[c].k === k) return +c; return -1; }
function mmKey(i) { var k = i.dataset.map || (i.id ? 'el:' + i.id : ''); return MM_OK.test(k) ? k : ''; }
function mmNome(i, k) {
  var p = k.split(':'), L, n;
  if (p[0] === 'snd') { n = SN[p[1]][0]; return n.charAt(0).toUpperCase() + n.slice(1) + ' · ' + MM_P[p[2]]; }
  if (p[0] === 'pc' || p[0] === 'vol') { L = DRL.filter(function (x) { return x.id === p[1]; })[0]; n = L ? L.n : { mx: 'Geral', ch: 'Acordes', bs: 'Baixo', ml: 'Melodia', pd: 'Pad', dm: 'Bateria' }[p[1]] || p[1]; return n + ' · ' + (p[0] === 'vol' ? 'Volume' : MM_P[p[2]]); }
  return i.getAttribute('aria-label') || p[1];
}
/* 0 a 127 dentro da faixa; no controle de dois lados o meio do knob é o centro */
function mmVal(v, mn, mx) { return mn < 0 && v >= 63 && v <= 65 ? 0 : mn + Math.round(v / 127 * (mx - mn)); }
function padL(id) { return DRL.filter(function (x) { return x.id === id; })[0] || null; }
function padNota(k) { var x = k.split(':'); return 'Nota ' + x[1] + (x[0] === '9' ? '' : ' · canal ' + (+x[0] + 1)); }
function padDe(id) { for (var k in PD.m) if (PD.m[k] === id) return k; return ''; }
/* o relógio da bateria avisa cada casa; guardo as últimas para achar a mais próxima da batida */
function padTick(k, t0, t) { if (!PD.rec) return; PD.tk.push({ k: k, t0: t0, t: t, d: dStp() }); if (PD.tk.length > 48) PD.tk.shift(); }
function padPula(id, k, t) { var q = PD.pula[id + ':' + k]; if (q === undefined) return false; delete PD.pula[id + ':' + k]; return Math.abs(q - t) < 0.02; }
/* escolhas do botão Gravar, no mesmo lugar do atraso medido (voz.js): entrada = 'midi' ou 'voz', fone = está de fone */
function recPref() { try { return JSON.parse(localStorage.getItem('fretta_voz')) || {}; } catch (e) { return {}; } }
function recGuarda(k, v) { var o = recPref(); o[k] = v; try { localStorage.setItem('fretta_voz', JSON.stringify(o)); } catch (e) { /* vale só agora */ } recUI(); }
/* com o teclado da tela aberto, é ele que grava, até a pessoa escolher Voz no menu. No baixo, só MIDI; na melodia, a última escolha; sem Web MIDI (iPhone, iPad), voz */
function recEntrada() { var E = REC.ed; if (TV.w && !TV.vz) return 'midi'; return E && E.voz && (!navigator.requestMIDIAccess || recPref().entrada === 'voz') ? 'voz' : 'midi'; }
var VZ_DICA = 'Cante com lá ou tá, uma nota por vez.';
function recTxt() { return 'Gravando em repetição. Cada nota vai para a casa mais próxima e troca a que estava ali. Toque em Gravando para parar.'; }
function recUI() {
  var E = REC.ed, b = E && E.btn, V = REC.vz, on = REC.on || !!V, voz = recEntrada() === 'voz', P; if (!b) return;
  b.setAttribute('aria-pressed', String(on)); b.classList.toggle('ct', REC.ct > 0); b.classList.toggle('oc', !!V && !REC.ct);
  b.lastChild.textContent = REC.ct ? String(REC.ct) : V ? (V.fim ? 'Um instante' : V.n ? 'Gravando' : 'Ouça o tom') : on ? 'Gravando' : 'Gravar';
  /* no celular o texto some: cada fase da voz precisa do seu ícone */
  var fase = V && !REC.ct ? (V.fim ? 'ampulheta' : V.n ? '' : 'nota') : ''; if ((b.dataset.fase || '') !== fase) { b.dataset.fase = fase; b.querySelectorAll(':scope > svg').forEach(function (s, i) { if (i) s.remove(); }); b.querySelector(':scope > svg').outerHTML = fase ? rlIc(fase) : REC_IC; }
  b.title = on ? 'Parar de gravar' : voz ? 'Gravar cantando no microfone' : TV.w ? 'Gravar tocando no teclado' : 'Gravar tocando no teclado MIDI'; b.setAttribute('aria-label', b.title); E.box.classList.toggle('grv', on);
  if (!E.voz && !navigator.requestMIDIAccess && window.matchMedia('(pointer: coarse)').matches) b.hidden = !TV.w; /* celular sem Web MIDI: o baixo só grava pelo teclado da tela */
  if (!E.menu) return; P = recPref();
  E.menu.querySelectorAll('[data-en]').forEach(function (x) { x.setAttribute('aria-checked', String(x.dataset.en === (voz ? 'voz' : 'midi'))); });
  E.menu.querySelector('.swi').setAttribute('aria-checked', String(!!P.fone)); E.menu.querySelector('.rc-vz').hidden = !voz;
}
function recConta(c) { if (REC.ct !== c) { REC.ct = c; recUI(); } }
/* len: tamanho da nota nova; lo: nota mais grave à vista (duas oitavas); on: ouvindo o compasso; solo: só a melodia */
var dRoll = { len: 1, lo: 60, on: false, solo: false, vis: null, end: null, gd: true, st: 'cantada', pt: false, ln: 'ml', bst: 'caminha', bc: false, tab: false, muda: null, vb: window.matchMedia('(min-width: 1100px)').matches ? 2 : 1 };
function rlSave() { try { localStorage.setItem('fretta_roll', JSON.stringify({ gd: dRoll.gd, st: dRoll.st, bst: dRoll.bst, vb: dRoll.vb, tab: dRoll.tab })); } catch (e) { /* ok */ } }
/* vista Tablatura da melodia, só no computador: lê e escreve a mesma melodia do Rolo. e.c guarda a corda escolhida (TabMel.cod). Janela estreita mostra o Rolo, sem perder a escolha */
var mqTab = window.matchMedia('(min-width: 960px)');
function ehTab() { return dRoll.tab && mqTab.matches; }
/* ---------- criar acordes ----------
   cada clima tem frases de quatro acordes, em maior e em menor: semitons a partir da tônica : tipo do acorde rico.
   O acorde simples sai do rico por HC_SIM. HC_12: forma de doze compassos do blues */
var HC = {
  pop: { n: 'Pop', d: 'Aberto e fácil de cantar', maj: ['0:add9 7:sus4 9:m7 5:maj7', '9:m7 5:maj7 0:add9 7:maj', '0:add9 9:m7 5:maj7 7:maj', '5:maj7 7:maj 9:m7 0:add9', '0:maj7 4:m7 5:maj7 7:maj', '0:add9 5:maj7 9:m7 7:sus4', '5:add9 0:add9 7:maj 9:m7'], min: ['0:m7 8:maj7 3:add9 10:maj', '0:m7 10:maj 8:maj7 10:maj', '0:m7 5:m7 8:maj7 10:maj', '8:maj7 10:maj 0:m7 3:maj7', '0:m7 3:maj7 10:add9 5:m7'] },
  rock: { n: 'Rock', d: 'Direto, com o sétimo grau maior', maj: ['0:maj 10:add9 5:add9 0:maj', '0:maj 5:add9 7:sus4 5:add9', '0:add9 7:maj 5:add9 7:sus4', '0:maj 3:maj 5:add9 10:maj', '0:maj 9:m7 5:add9 7:sus4', '0:maj 10:add9 5:maj 7:sus4', '0:maj 2:7 5:add9 0:maj'], min: ['0:m7 8:maj7 3:add9 10:maj', '0:m7 10:add9 8:maj7 10:maj', '0:m7 3:add9 10:maj 5:add9', '0:m7 10:maj 5:m7 8:maj7', '0:m7 8:maj7 10:sus4 10:maj'] },
  balada: { n: 'Balada', d: 'Emotivo, com acordes de passagem', maj: ['0:maj7 4:m7 5:maj7 5:m6', '0:add9 4:7 9:m7 5:maj7', '0:maj7 9:m7 2:m7 7:7', '5:maj7 7:7 4:m7 9:m7', '0:add9 4:m7 9:m7 5:maj7', '0:maj7 5:m6 0:add9 7:sus4'], min: ['0:m7 5:m7 8:maj7 7:7', '0:m7 3:maj7 8:maj7 7:7', '0:m7 10:maj 8:maj7 7:7', '0:m7 8:maj7 5:m7 7:7', '0:m7 5:m7 10:7 3:maj7'] },
  soul: { n: 'Soul', d: 'Macio, cheio de nonas', maj: ['2:m9 7:13 0:maj9 9:m7', '5:maj9 4:m7 2:m9 0:maj9', '0:maj9 4:7 9:m7 5:maj7', '5:maj7 4:7 9:m9 0:9', '0:maj7 9:m7 5:maj7 7:13'], min: ['0:m9 5:9 0:m9 5:9', '0:m7 8:maj9 5:m7 7:7', '5:m9 7:m7 0:m9 3:maj7', '8:maj7 7:m7 5:m9 0:m9'] },
  jazz: { n: 'Jazz', d: 'Encadeado por quintas', maj: ['2:m7 7:7 0:maj7 9:7', '0:maj7 9:m7 2:m7 7:7', '4:m7 9:7 2:m7 7:7', '2:m7 1:7 0:maj7 9:7', '5:maj7 10:7 0:maj7 9:7', '0:maj7 11:m7b5 4:7 9:m7'], min: ['0:m7 9:m7b5 2:m7b5 7:7', '0:m7 5:m7 2:m7b5 7:7', '0:m7 8:7 2:m7b5 7:7', '5:m7 10:7 3:maj7 8:maj7', '2:m7b5 7:7 0:m7 8:maj7'] },
  bossa: { n: 'Bossa', d: 'Suave, com cromatismo', maj: ['0:maj7 9:7 2:m7 7:7', '0:maj7 2:7 2:m7 1:7', '0:6 1:dim 2:m7 7:7', '0:maj7 10:7 0:maj7 9:7', '2:m7 5:m6 0:maj7 9:7', '0:maj7 5:m6 4:m7 9:7'], min: ['0:m6 2:m7b5 7:7 0:m6', '0:m7 5:m7 2:m7b5 7:7', '0:m7 1:maj7 2:m7b5 7:7', '0:m6 5:m7 10:7 3:maj7'] },
  blues: { n: 'Blues', d: 'Tudo com sétima; em 12 compassos, a forma clássica', maj: ['0:9 5:9 0:9 7:9', '0:9 5:9 7:9 5:9', '0:9 0:9 5:9 0:9', '7:9 5:9 0:9 7:9'], min: ['0:m7 5:m7 0:m7 7:7', '0:m7 8:7 7:7 0:m7', '0:m7 5:m7 7:7 0:m7'] },
  sombrio: { n: 'Sombrio', d: 'Tenso, sem resolver', maj: ['0:maj 1:maj7 0:maj 10:m7', '0:maj 8:maj7 10:add9 0:maj', '0:add9 5:m6 0:add9 1:maj7', '0:maj 3:add9 1:maj7 0:maj'], min: ['0:m7 1:maj7 10:m7 0:m7', '0:m7 8:maj7 1:maj7 7:7', '0:mMaj7 3:m7 8:maj7 7:7', '0:m7 6:dim 8:maj7 7:7', '0:m7 8:m7 3:maj7 7:7'] }
};
var HC_SIM = { maj7: 'maj', maj9: 'maj', add9: 'maj', '6': 'maj', '7': 'maj', '9': 'maj', '13': 'maj', sus4: 'maj', m7: 'min', m9: 'min', m6: 'min', mMaj7: 'min', m7b5: 'dim', '69': 'maj', 'maj7#11': 'maj', '7sus49': 'maj', madd9: 'min', m11: 'min', maj13: 'maj', m13: 'min', m69: 'min', m9b5: 'dim', '13b9': 'maj', '7b9b13': 'maj', '7#9b13': 'maj', '9#11': 'maj', '13#11': 'maj' };
var HC_12 = { maj: ['0 0 0 0 5 5 0 0 7 5 0 7', '0 5 0 0 5 5 0 0 7 5 0 7', '0 0 0 0 5 5 0 0 7 7 0 0'], min: ['0 0 0 0 5 5 0 0 8 7 0 7'] };
var HC_ROM = ['I', 'bII', 'II', 'bIII', 'III', 'IV', '#IV', 'V', 'bVI', 'VI', 'bVII', 'VII'];
var dHc = { st: 'pop', T: 0, mode: 'maj', rit: 1, rico: false, solo: false };
function hcSave() { try { localStorage.setItem('fretta_hc', JSON.stringify({ st: dHc.st, T: dHc.T, mode: dHc.mode, rit: dHc.rit, rico: dHc.rico })); } catch (e) { /* ok */ } }
function hcSort(a) { return a[Math.floor(Math.random() * a.length)]; }
function hcQ(q, st, rico) { return st === 'blues' ? (rico ? q : { '9': '7' }[q] || q) : rico ? q : HC_SIM[q] || q; }
/* casas das trocas entre os compassos a e z: rit = trocas por compasso (0.5 = uma a cada dois) */
function hcCasas(a, z, rit) {
  var M = DM[S.dr.m], r = [], b; for (b = a; b < z; b += rit < 1 ? 2 : 1) { r.push(b * M.n); if (rit > 1 && M.bt > 1) r.push(b * M.n + Math.ceil(M.bt / 2) * M.sp); } return r;
}
/* uma progressão para n trocas, em semitons da tônica. trv: { posição: [off, q] } que não pode mudar; ant: a de antes, para não repetir */
function hcGera(st, mode, n, rico, trv, ant) {
  var bk = HC[st][mode], out = [], melhor = null, t, i, f;
  function frase(s) { return s.split(' ').map(function (x) { var p = x.split(':'); return [+p[0], hcQ(p[1], st, rico)]; }); }
  if (st === 'blues' && n === 12) {
    f = hcSort(HC_12[mode]).split(' ').map(function (x) { return [+x, mode === 'maj' ? (rico ? '9' : '7') : +x === 0 || +x === 5 ? 'm7' : '7']; });
    return f.map(function (c, i) { return trv[i] || c; });
  }
  for (t = 0; t < 40; t++) {
    var A = hcSort(bk), B = hcSort(bk), s = [], pt = Math.random(), k;
    /* frase A, frase A de novo com outro fim, e uma frase B para respirar */
    var a4 = frase(A), b4 = frase(B), forma = [a4, a4.slice(0, 2).concat(b4.slice(2)), b4, a4];
    if (n < 4) s = a4.slice(0, n); else for (i = 0; i < n; i++) s.push(forma[Math.floor(i / 4) % 4][i % 4]);
    for (i = 0; i < n; i++) {
      if (trv[i]) { if (s[i][0] === trv[i][0]) pt += 3; s[i] = trv[i]; }
      k = i && s[i - 1][0] === s[i][0] && s[i - 1][1] === s[i][1]; if (k && st !== 'blues') pt -= 2;
      /* a dominante que resolve uma quarta acima soa melhor */
      if (i && s[i - 1][1] === '7' && (s[i - 1][0] + 5) % 12 === s[i][0]) pt += 0.5;
    }
    if (ant && s.map(function (c) { return c[0]; }).join() === ant) pt -= 9;
    if (!melhor || pt > melhor.pt) melhor = { s: s, pt: pt };
  }
  return melhor.s;
}
/* outro acorde para uma posição só: sai dos acordes do clima, dando preferência ao que encadeia com os vizinhos */
function hcTroca(st, mode, rico, ant, cur, prox) {
  var v = {}, l = []; HC[st][mode].join(' ').split(' ').forEach(function (x) { var p = x.split(':'), q = hcQ(p[1], st, rico), id = p[0] + ':' + q; if (!v[id]) { v[id] = 1; l.push([+p[0], q]); } });
  l = l.filter(function (c) { return !(c[0] === cur[0] && c[1] === cur[1]); }).map(function (c) {
    var pt = Math.random() * 2.5; [ant, prox].forEach(function (o, i) { if (!o) return; if (o[0] === c[0]) pt -= 2.5; var d = i ? o[0] - c[0] : c[0] - o[0]; pt += (SG_MOT[(d % 12 + 12) % 12] || 0) * 0.6; });
    return { c: c, pt: pt };
  }).sort(function (a, b) { return b.pt - a.pt; });
  return l.length ? l[0].c : cur;
}
function hcRom(off, q) {
  var iv = QUALITY_BY_ID[q].iv, mn = iv.indexOf(3) >= 0 && iv.indexOf(4) < 0, dm = mn && iv.indexOf(6) >= 0 && iv.indexOf(7) < 0, r = HC_ROM[off];
  return mn ? r.replace(/[IV]+/, function (x) { return x.toLowerCase(); }) + (dm ? '°' : '') : r;
}
/* cor da função: 150 tônica, 250 subdominante, 50 dominante */
function hcFn(off, q, mode) {
  var dom = q === '7' || q === '9' || q === '13'; if (off === 7 || off === 11 || (dom && dHc.st !== 'blues' && off !== 0 && off !== 5 && off !== 10)) return 50;
  return off === 0 || (mode === 'maj' ? off === 4 || off === 9 : off === 3) ? 150 : 250;
}
/* escreve a lista nas casas e apaga os outros acordes do trecho; o tom escolhido passa a valer para melodia e escalas */
function hcPoe(a, z, casas, lista) {
  var D = S.dr, n = DM[D.m].n; ['chords', 'cv', 'cx', 'ar', 'pc', 'pm'].forEach(function (m) { Object.keys(D[m] || {}).forEach(function (k) { if (+k >= a * n && +k < z * n) delete D[m][k]; }); });
  lista.forEach(function (c, i) { D.chords[casas[i]] = drVal((c[0] + dHc.T) % 12, c[1], c.length > 2 && c[2] !== null ? (c[2] + dHc.T) % 12 : null); });
  hcTom();
}
function hcTom() { var D = S.dr; D.tk = drMulti() ? null : { T: dHc.T, mode: dHc.mode, js: JSON.stringify(D.chords) }; }
var HC_CAD = '<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><rect x="4.500" y="9" width="11" height="7.500" rx="2"/><path d="M7 9V6.800a3 3 0 0 1 6 0V9"/></svg>';
var DNEXT = { '.': 'x', x: 'X', X: 'o', o: '.' };
var DHUM = [null, { t: 0.008, v: 0.07 }, { t: 0.016, v: 0.16 }, { t: 0.03, v: 0.28 }];
function drAllIds() { return ['ch', 'bs'].concat(dPdOn() ? ['pd'] : []).concat(dMlOn() ? ['ml'] : [], ['dm']).concat(DRL.map(function (L) { return L.id; })); }
var NICO = {
  dfav: "<path d='M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.800z' fill='currentColor'/>",
  dc: "<line x1=\"12\" y1=\"5\" x2=\"12\" y2=\"21\"/><path d=\"M3 10.5Q12 7 21 10.5\" stroke-width=\"2.5\"/><path d=\"M9.5 9.2Q12 7.5 14.5 9.2\" fill=\"currentColor\"/><line x1=\"9\" y1=\"21\" x2=\"15\" y2=\"21\"/>",
  drd: "<line x1=\"12\" y1=\"6\" x2=\"12\" y2=\"21\"/><path d=\"M2.5 11Q12 8.5 21.5 11\" stroke-width=\"2.2\"/><path d=\"M9 10.2C9.8 8.2 14.2 8.2 15 10.2Z\" fill=\"currentColor\"/><line x1=\"9\" y1=\"21\" x2=\"15\" y2=\"21\"/>",
  dh: "<line x1=\"12\" y1=\"4\" x2=\"12\" y2=\"21\"/><path d=\"M4 10.5Q12 8.5 20 10.5\" stroke-width=\"2.2\"/><path d=\"M4 12.5Q12 14.5 20 12.5\" stroke-width=\"2.2\"/><line x1=\"9\" y1=\"21\" x2=\"15\" y2=\"21\"/>",
  da: "<line x1=\"12\" y1=\"3\" x2=\"12\" y2=\"21\"/><path d=\"M4 9Q12 7 20 9\" stroke-width=\"2.2\"/><path d=\"M4 14Q12 16 20 14\" stroke-width=\"2.2\"/><line x1=\"9\" y1=\"21\" x2=\"15\" y2=\"21\"/>",
  dp: "<line x1=\"6\" y1=\"4\" x2=\"6\" y2=\"20\"/><line x1=\"4\" y1=\"20\" x2=\"20\" y2=\"20\" stroke-width=\"2.5\"/><path d=\"M7 11l12 8.5\" stroke-width=\"2.5\"/><line x1=\"7\" y1=\"14\" x2=\"7\" y2=\"20\"/>",
  dt: "<ellipse cx=\"12\" cy=\"7.5\" rx=\"7\" ry=\"2.5\"/><path d=\"M5 7.5v7c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-7\"/><line x1=\"8.5\" y1=\"9.7\" x2=\"8.5\" y2=\"16.7\"/><line x1=\"12\" y1=\"10\" x2=\"12\" y2=\"17\"/><line x1=\"15.5\" y1=\"9.7\" x2=\"15.5\" y2=\"16.7\"/>",
  du: "<ellipse cx=\"12\" cy=\"6\" rx=\"7.5\" ry=\"2.5\"/><path d=\"M4.5 6v10c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5V6\"/><line x1=\"8\" y1=\"8.2\" x2=\"8\" y2=\"18.2\"/><line x1=\"12\" y1=\"8.5\" x2=\"12\" y2=\"18.5\"/><line x1=\"16\" y1=\"8.2\" x2=\"16\" y2=\"18.2\"/><line x1=\"5\" y1=\"17\" x2=\"4\" y2=\"21\"/><line x1=\"19\" y1=\"17\" x2=\"20\" y2=\"21\"/>",
  ds: "<ellipse cx=\"12\" cy=\"11.5\" rx=\"7.5\" ry=\"2.5\"/><path d=\"M4.5 11.5v5.5c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-5.5\"/><line x1=\"8.5\" y1=\"13.8\" x2=\"8.5\" y2=\"19.2\"/><line x1=\"15.5\" y1=\"13.8\" x2=\"15.5\" y2=\"19.2\"/><line x1=\"5\" y1=\"4.5\" x2=\"11\" y2=\"10.5\" stroke-width=\"2.2\"/><line x1=\"19\" y1=\"4.5\" x2=\"13\" y2=\"10.5\" stroke-width=\"2.2\"/>",
  dx: "<ellipse cx=\"12\" cy=\"11.5\" rx=\"7.5\" ry=\"2.5\"/><path d=\"M4.5 11.5v5.5c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-5.5\"/><line x1=\"8.5\" y1=\"13.8\" x2=\"8.5\" y2=\"19.2\"/><line x1=\"15.5\" y1=\"13.8\" x2=\"15.5\" y2=\"19.2\"/><line x1=\"4\" y1=\"13.5\" x2=\"19.5\" y2=\"7.5\" stroke-width=\"2.5\"/>",
  dcl: "<path d='M7 13.500V8.200a1.300 1.300 0 0 1 2.600 0v3.300V6a1.300 1.300 0 0 1 2.600 0v5.500V6.800a1.300 1.300 0 0 1 2.600 0V12 8.800a1.300 1.300 0 0 1 2.600 0V15a6 6 0 0 1-6 6c-2.600 0-3.900-1.200-5-3l-2.300-3.800a1.300 1.300 0 0 1 2.100-1.500z'/><path d='M18.500 3.500l1.500-1.500M20 7h2M4.500 5.500L3 4'/>",
  dk: "<circle cx=\"12\" cy=\"11.5\" r=\"7.5\"/><circle cx=\"12\" cy=\"11.5\" r=\"4.5\" stroke-dasharray=\"2 2\"/><line x1=\"6.5\" y1=\"17\" x2=\"4.5\" y2=\"20.5\" stroke-width=\"2.2\"/><line x1=\"17.5\" y1=\"17\" x2=\"19.5\" y2=\"20.5\" stroke-width=\"2.2\"/>",
  dab: "<line x1=\"12\" y1=\"4\" x2=\"12\" y2=\"21\"/><path d=\"M3 9Q12 6.5 21 9\" stroke-width=\"2.2\"/><path d=\"M6.5 13.5l11 6M17.5 13.5l-11 6\"/>",
  drb: "<line x1=\"12\" y1=\"6\" x2=\"12\" y2=\"21\"/><path d=\"M2.5 11Q12 8.5 21.5 11\" stroke-width=\"2.2\"/><circle cx=\"12\" cy=\"9.6\" r=\"2.4\" fill=\"currentColor\"/><line x1=\"9\" y1=\"21\" x2=\"15\" y2=\"21\"/>",
  dhm: "<line x1=\"12\" y1=\"3\" x2=\"12\" y2=\"21\"/><path d=\"M4 9.5Q12 7.5 20 9.5\" stroke-width=\"2.2\"/><path d=\"M4 13Q12 15 20 13\" stroke-width=\"2.2\"/><line x1=\"9\" y1=\"21\" x2=\"15\" y2=\"21\"/>",
  dfl: "<ellipse cx=\"11\" cy=\"12\" rx=\"7\" ry=\"2.4\"/><path d=\"M4 12v5c0 1.3 3.1 2.4 7 2.4s7-1.1 7-2.4v-5\"/><circle cx=\"20.5\" cy=\"5\" r=\"1.6\" fill=\"currentColor\"/><circle cx=\"16.5\" cy=\"5\" r=\"1.6\" fill=\"currentColor\"/>",
  dru: "<ellipse cx=\"11\" cy=\"12\" rx=\"7\" ry=\"2.4\"/><path d=\"M4 12v5c0 1.3 3.1 2.4 7 2.4s7-1.1 7-2.4v-5\"/><path d=\"M15 5l5 2M15 8l5 2\"/>",
  ch: "<path d=\"M9 18V5l12-2v13\"/><circle cx=\"6\" cy=\"18\" r=\"3\" fill=\"currentColor\"/><circle cx=\"18\" cy=\"16\" r=\"3\" fill=\"currentColor\"/>",
  bs: "<path d=\"M11.5 12.5L19 5\"/><path d=\"M17.5 3.5l3 3\"/><path d=\"M12.5 11.5c-1.5-1.5-3.5-1.5-5 0l-3 3c-1.5 1.5-1.5 4 0 5.5s4 1.5 5.5 0l3-3c1.5-1.5 1.5-3.5 0-5z\" fill=\"currentColor\" fill-opacity=\"0.2\"/><path d=\"M12.5 11.5c-1.5-1.5-3.5-1.5-5 0l-3 3c-1.5 1.5-1.5 4 0 5.5s4 1.5 5.5 0l3-3c1.5-1.5 1.5-3.5 0-5z\"/><line x1=\"7.5\" y1=\"14.5\" x2=\"9.5\" y2=\"16.5\"/>"
};
function drLbName(id) { if (id === 'ch') return 'Acordes'; if (id === 'bs') return 'Baixo'; var L = DRL.filter(function (x) { return x.id === id; })[0]; return L ? L.n : id; }
/* ---------- ajustar som ----------
   tk: faixa (ml, bs, pd, ch). volta: o que abrir ao terminar. Com a janela aberta, o teclado MIDI toca o som */
var SN = { ml: ['melodia', 'mi'], bs: ['baixo', 'bi'], pd: ['pad', 'pi'], ch: ['acordes', 'ci'] };
var SY_IC = { sine: 'M2 10c2.700-7.500 5.300-7.500 8 0s5.300 7.500 8 0', triangle: 'M2 10l4-6 8 12 4-6', sawtooth: 'M2 15.500L10 4.500v11l8-11v11', square: 'M2 15.500v-11h8v11h8v-11' };
function sndTxt(ms) { return ms < 1000 ? Math.round(ms) + ' ms' : (ms / 1000).toFixed(1).replace('.', ',') + ' s'; }
/* arrastar a janela pelo cabeçalho (só no computador); o fundo clareia para ver a grade atrás */
function drBoxDrag(bx, bg) {
  var mq = matchMedia('(min-width: 721px) and (hover: hover) and (pointer: fine)'), d = null, X = 0, Y = 0;
  bx.classList.add('dgb');
  function put(x, y) { X = x; Y = y; bx.style.setProperty('--dx', x + 'px'); bx.style.setProperty('--dy', y + 'px'); bg.classList.toggle('lt', !!(x || y)); }
  function top(e) {
    if (!mq.matches || e.target.closest('button, a, input, select, textarea, summary, label, [role="slider"]')) return false;
    var s = bx.querySelector('.sub') || bx.querySelector('h3'), r = bx.getBoundingClientRect();
    return e.clientX < r.left + bx.clientWidth && (e.target === bx || e.target.closest('h3, .sub')) && e.clientY <= (s ? s.getBoundingClientRect().bottom + 4 : r.top + 56);
  }
  bx.addEventListener('pointermove', function (e) {
    if (!d) { bx.classList.toggle('hv', top(e)); return; }
    /* o cabeçalho nunca sai da tela */
    var r = d.r, nx = d.X + e.clientX - d.x, ny = d.Y + e.clientY - d.y;
    nx = Math.max(d.X + 220 - r.right, Math.min(d.X + innerWidth - 220 - r.left, nx)); ny = Math.max(d.Y + 8 - r.top, Math.min(d.Y + innerHeight - 64 - r.top, ny));
    put(nx, ny);
  });
  bx.addEventListener('pointerdown', function (e) {
    if (e.button || !top(e)) return; e.preventDefault();
    d = { x: e.clientX, y: e.clientY, X: X, Y: Y, r: bx.getBoundingClientRect() }; bx.classList.add('mvg'); try { bx.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
  });
  function fim() { d = null; bx.classList.remove('mvg'); }
  bx.addEventListener('pointerup', fim); bx.addEventListener('pointercancel', fim);
  bx.addEventListener('dblclick', function (e) { if (top(e)) put(0, 0); });
  mq.addEventListener && mq.addEventListener('change', function () { if (!mq.matches) put(0, 0); });
}
/* todo botão de janela leva ícone: decidido pelo rótulo, num lugar só (vale também para o que for redesenhado).
   Ficam sem ícone os que já são o próprio conteúdo: nomes de nota, cifras, compassos, M e S */
var DBI = (function () {
  var P = {
    lixo: DIC.lixo, check: DIC.check, x: 'M5 5l10 10M15 5L5 15', nada: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM5 5l10 10',
    toca: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM8.500 7.300v5.400l4.300-2.700z', corte: 'M5 7.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 16.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6.500 7L16 14.500M6.500 13L16 5.500',
    pausa: 'M7.500 4.500v11M12.500 4.500v11', guia: DIC.guia, liga: 'M3 8c3 6 11 6 14 0', um: 'M8.500 15V5l5 2.500M8.500 15a2.200 1.800 0 1 1-4.400 0 2.200 1.800 0 0 1 4.400 0z',
    tres: 'M4 7V4h12v3M5 15v-5M10 15v-5M15 15v-5', seis: 'M3 7V4h14v3M4 15v-5M6.400 15v-5M8.800 15v-5M11.200 15v-5M13.600 15v-5M16 15v-5',
    sobe: 'M5 15L15 5M8 5h7v7', desce: 'M5 5l10 10M15 8v7H8', vaivem: 'M6.500 16V4M3.500 7l3-3 3 3M13.500 4v12M10.500 13l3 3 3-3',
    fl: DIC.fl, fn: DIC.fn, ff: DIC.ff, levada: DIC.onda, som: DIC.som,
    perto: 'M3 6h6M3 10h6M3 14h6M11 7.500h6M11 11.500h6M11 15.500h6', raiz: 'M4 16h12M10 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM10 12.500V16',
    guit: 'M12.500 4l3.500 3.500M14 6l-4.500 4.500M9.500 8.500c-1.500-.500-3 0-3.500 1.500-2 0-3.500 1.500-3 3.500s2.500 4 4.500 4 3-1.500 3-3c1.500-.500 2.500-2 1.500-3.500z',
    piano: 'M3 4h14v12H3zM7.700 4v12M12.300 4v12M6.500 4v7h2.400V4M11.100 4v7h2.400V4', ep: 'M3 7h14v8H3zM6 7V4M14 7V4M6.500 15v-4M10 15v-4M13.500 15v-4',
    nylon: 'M13 3.500l3.500 3.500M14.700 5.300L10 10M7.500 17a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM7.500 14a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3z',
    orgao: DIC.organ, cordas: DIC.pad, flauta: DIC.flute, coral: DIC.choir, sino: DIC.bell, syn: DIC.syn, synth: DIC.synth,
    redondo: 'M2 10c2.700-7.500 5.300-7.500 8 0s5.300 7.500 8 0', firme: 'M2 14.500v-9h8v9h8v-9', rasgado: 'M2 15L10 5v10l8-10v10', madeira: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM10 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    amp: 'M3 4h14v12H3zM3 8h14M10 14.500a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400zM6 6h.100M9 6h.100', sala: 'M3 17V8l7-5 7 5v9zM8 17v-5h4v5',
    seco: 'M10 4v12M6 9v2M14 9v2', curto: DIC.p_, medio: 'M3 10h11M3 7v6M14 7v6', longo: DIC.h_,
    baqueta: 'M4 17L14.500 6.500M16.500 5.500a1.700 1.700 0 1 1-3.400 0 1.700 1.700 0 0 1 3.400 0zM16 17L5.500 6.500M6.900 5.500a1.700 1.700 0 1 1-3.400 0 1.700 1.700 0 0 1 3.400 0z',
    vassoura: 'M4 17l6-6M10 11l1-7M10 11l4-6M10 11l6-4M10 11l7-1', kit: 'M10 7c4 0 7-1 7-2.500S14 2 10 2 3 3 3 4.500 6 7 10 7zM3 4.500v9C3 15 6 16.500 10 16.500s7-1.500 7-3v-9',
    grade: 'M3 4h14v12H3zM3 10h14M8 4v12M13 4v12', volta: 'M4 8h8.500a4 4 0 0 1 0 8H8M7 5L4 8l3 3', baixar: 'M10 3v9M6 8.500l4 4 4-4M4 16.500h12', subir: 'M10 12.500v-9M6 7.500l4-4 4 4M4 16.500h12'
  };
  var R = { 'Limpar': 'lixo', 'Tirar a linha': 'lixo', 'Aplicar': 'check', 'Começar': 'check', 'Fechar': 'x', 'Cancelar': 'x', 'Toca': 'toca', 'Corte': 'corte', 'Pausa': 'pausa', 'Só guia': 'guia', 'Liga': 'liga',
    'Tercina': 'tres', 'Sextina': 'seis', 'Não': 'nada', 'Nenhum': 'nada', 'Nenhuma': 'nada', 'Sobe': 'sobe', 'Desce': 'desce', 'Sobe e desce': 'vaivem', 'Leve': 'fl', 'Forte': 'ff', 'Média': 'fn', 'Solta': 'ff', 'Desligado': 'nada',
    'Levada': 'levada', 'Som': 'som', 'Próxima': 'perto', 'Fundamental': 'raiz', 'Guitarra': 'guit', 'Piano': 'piano', 'Piano elétrico': 'ep', 'Violão de nylon': 'nylon', 'Órgão': 'orgao', 'Cordas': 'cordas', 'Flauta': 'flauta',
    'Coral': 'coral', 'Sino': 'sino', 'Synth': 'syn', 'Synth suave': 'synth', 'Redondo': 'redondo', 'Firme': 'firme', 'Rasgado': 'rasgado', 'Acústico': 'madeira',
    'Encorpada': 'guit', 'Cristalina': 'guit', 'Limpo': 'amp', 'Crunch': 'amp', 'Drive': 'amp', 'Seco': 'seco', 'Seca': 'seco', 'Room': 'sala', 'Plate': 'sala', 'Hall': 'sala', 'Spring': 'sala',
    'Curto': 'curto', 'Longo': 'longo', 'Baquetas': 'baqueta', 'Vassourinhas': 'vassoura', 'Estúdio': 'kit', 'Passar a levada para a grade': 'grade', 'Restaurar estilo': 'volta', 'Um tempo': 'curto', 'Meio compasso': 'medio', 'Compasso': 'longo' };
  function nome(b) {
    var t = b.querySelector(':scope > b, :scope > span'), r = (t ? t.textContent : b.textContent).trim();
    if (r === 'Normal') return b.closest('.dr-vel') ? 'fn' : b.closest('.tq-r') ? 'um' : 'medio';
    if (r === '.mid') return /import|abrir/i.test((b.title || '') + (b.getAttribute('aria-label') || '') + b.id) ? 'subir' : 'baixar';
    if (/^Usar /.test(r)) return 'check';
    return R.hasOwnProperty(r) ? R[r] : '';
  }
  return function (root) {
    [].forEach.call(root.querySelectorAll('button'), function (b) {
      if (b.querySelector('svg')) return; var k = nome(b); if (!k) return;
      /* alguns botões já desenham o ícone pelo CSS */
      if (getComputedStyle(b, '::before').content !== 'none' && getComputedStyle(b, '::before').content !== 'normal') return;
      b.insertAdjacentHTML('afterbegin', '<svg class="dbi" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="' + P[k] + '"/></svg>');
      b.classList.add('dbi-b');
    });
  };
})();
/* sugestões: acha o tom pelo que já foi marcado e propõe o acorde da casa */
var dSg = { t: 'dia', k: 'auto' };
var SG_FAM = { maj: 'M', maj7: 'M', '6': 'M', add9: 'M', min: 'm', m7: 'm', mMaj7: 'm', m6: 'm', '7': 'D', '9': 'D', m7b5: 'H', dim: 'H', aug: 'X', '69': 'M', 'maj7#11': 'M', madd9: 'm', m11: 'm', '7sus49': 'D', maj13: 'M', m13: 'm', m69: 'm', m9b5: 'H', '13b9': 'D', '7b9b13': 'D', '7#9b13': 'D', '9#11': 'D', '13#11': 'D' };
var SG_DEG = {
  maj: { 0: 'M', 2: 'm', 4: 'm', 5: 'M', 7: 'MD', 9: 'm', 11: 'H' },
  min: { 0: 'm', 2: 'H', 3: 'M', 5: 'm', 7: 'mD', 8: 'M', 10: 'MD' },
  hmin: { 0: 'm', 2: 'H', 3: 'X', 5: 'm', 7: 'D', 8: 'M', 11: 'H' },
  mmin: { 0: 'm', 2: 'm', 3: 'X', 5: 'D', 7: 'D', 9: 'H', 11: 'H' }
};
function sgFits(T, mode, c) {
  var off = ((c.pc - T) % 12 + 12) % 12, want = SG_DEG[mode][off], f = SG_FAM[c.q];
  if (want === undefined) return 0;
  if (!f) return 0.4;
  return want.indexOf(f) >= 0 ? 1 : 0;
}
function sgKey(chs, only) {
  var best = null, T, md, sc;
  ['maj', 'min', 'hmin', 'mmin'].forEach(function (mode) {
    if (only === 'auto' ? mode !== 'maj' && mode !== 'min' : only !== mode) return;
    for (T = 0; T < 12; T++) {
      sc = 0; chs.forEach(function (c) { sc += sgFits(T, mode, c); });
      if (chs.length) {
        var f0 = chs[0], fl = chs[chs.length - 1];
        if (f0.pc === T && sgFits(T, mode, f0) === 1 && (SG_FAM[f0.q] === (mode === 'maj' ? 'M' : 'm'))) sc += 0.5;
        if (fl.pc === T && (SG_FAM[fl.q] === (mode === 'maj' ? 'M' : 'm'))) sc += 0.3;
      }
      if (!best || sc > best.sc) best = { T: T, mode: mode, sc: sc };
    }
  });
  return best;
}
var SG_MOT = { 5: 3, 2: 2, 7: 2, 9: 2, 4: 1.5, 10: 1, 3: 1, 8: 1, 0: 0.2, 1: 0, 6: 0, 11: 0 };
function sgList(T, mode, type, tri) {
  var mk = function (off, q, rom, extra) { return { pc: (T + off) % 12, q: q, rom: rom, extra: extra || '' }; };
  var tr = function (q) { return tri ? ({ maj7: 'maj', m7: 'min', m7b5: 'dim' }[q] || q) : q; };
  var out = [];
  if (type === 'dia') {
    var d = mode === 'maj'
      ? [[0, 'maj7', 'I'], [2, 'm7', 'ii'], [4, 'm7', 'iii'], [5, 'maj7', 'IV'], [7, '7', 'V'], [9, 'm7', 'vi'], [11, 'm7b5', 'vii°']]
      : mode === 'hmin'
        ? [[0, 'm7', 'i'], [2, 'm7b5', 'ii°'], [3, 'aug', 'III+'], [5, 'm7', 'iv'], [7, '7', 'V'], [8, 'maj7', 'VI'], [11, 'dim', 'vii°']]
        : mode === 'mmin'
          ? [[0, 'mMaj7', 'i'], [2, 'm7', 'ii'], [3, 'aug', 'III+'], [5, '7', 'IV'], [7, '7', 'V'], [9, 'm7b5', 'vi°'], [11, 'm7b5', 'vii°']]
          : [[0, 'm7', 'i'], [2, 'm7b5', 'ii°'], [3, 'maj7', 'bIII'], [5, 'm7', 'iv'], [7, '7', 'V'], [8, 'maj7', 'bVI'], [10, '7', 'bVII']];
    d.forEach(function (x) { out.push(mk(x[0], tr(x[1]), x[2])); });
  } else if (type === 'sec') {
    var t = mode === 'maj'
      ? [[2, 'ii'], [4, 'iii'], [5, 'IV'], [7, 'V'], [9, 'vi']]
      : [[3, 'bIII'], [5, 'iv'], [7, 'V'], [8, 'bVI'], [10, 'bVII']];
    t.forEach(function (x) { out.push(mk(x[0] + 7, '7', 'V7/' + x[1])); });
  } else {
    var e = mode === 'maj'
      ? [[5, 'm7', 'iv'], [10, '7', 'bVII'], [8, 'maj7', 'bVI'], [3, 'maj7', 'bIII'], [2, 'm7b5', 'iiø']]
      : [[0, 'maj7', 'I'], [5, '7', 'IV'], [7, '7', 'V'], [2, 'm7', 'ii'], [9, 'm7b5', 'viø']];
    e.forEach(function (x) { out.push(mk(x[0], tr(x[1]), x[2], 'emp.')); });
  }
  return out;
}
function drSuggest(k) {
  var D = S.dr, ks = Object.keys(D.chords || {}).map(Number).sort(function (a, b) { return a - b; }).filter(function (x) { return x !== k; });
  var prevK = null, nextK = null;
  ks.forEach(function (x) { if (x < k) prevK = x; });
  ks.some(function (x) { if (x > k) { nextK = x; return true; } return false; });
  if (prevK === null && ks.length) prevK = ks[ks.length - 1];
  if (nextK === null && ks.length) nextK = ks[0];
  var chs = ks.map(function (x) { var a = D.chords[x].split(':'); return { pc: +a[0], q: a[1] }; });
  var kk0 = dSg.k === 'auto' && chs.length ? drKeyNow() : null, key = kk0 && S.dr.tk && kk0.sc === 99 ? kk0 : chs.length ? sgKey(chs, dSg.k) : { T: 0, mode: dSg.k === 'hmin' || dSg.k === 'mmin' || dSg.k === 'min' ? dSg.k : 'maj', sc: 0 };
  var tri = chs.length > 0 && chs.filter(function (c) { return SG_FAM[c.q] && ['maj', 'min', 'dim'].indexOf(c.q) >= 0; }).length * 2 > chs.length;
  var prev = prevK === null ? null : D.chords[prevK].split(':'), next = nextK === null ? null : D.chords[nextK].split(':');
  prev = prev && { pc: +prev[0], q: prev[1] }; next = next && { pc: +next[0], q: next[1] };
  var items = sgList(key.T, key.mode, dSg.t, tri);
  items.forEach(function (c) {
    var sc = 0;
    if (prev) {
      sc += SG_MOT[((c.pc - prev.pc) % 12 + 12) % 12] || 0;
      if (prev.q === '7' && ((prev.pc + 5) % 12) === c.pc) sc += 3;
      if (prev.pc === c.pc && prev.q === c.q) sc -= 3;
    } else if (c.rom === 'I' || c.rom === 'i') sc += 2;
    if (next) {
      var dn = ((next.pc - c.pc) % 12 + 12) % 12;
      if (dn === 5) sc += (c.q === '7' ? 4 : 1.5);
      else if (dn === 1 && c.q === '7') sc += 1;
      if (next.pc === c.pc && next.q === c.q) sc -= 2;
    }
    c.sc = sc;
  });
  var ord = items.map(function (c, i) { return { c: c, i: i }; }).sort(function (a, b) { return b.c.sc - a.c.sc || a.i - b.i; }).map(function (x) { return x.c; });
  return { key: key, none: !chs.length, prev: prev, next: next, items: ord.slice(0, 6) };
}
var DQ_MAIN = ['maj', 'min', '7', 'maj7', 'm7', 'm7b5', 'dim', '6', 'm6', 'sus4', '9', 'add9'];
/* ícones das peças: bumbo, caixa, tons, pratos, chimbal, pedal e palma, num traço só */
var DRIC = {
  k: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.8"/></svg>',
  s: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="8" rx="8" ry="2.6"/><path d="M4 8v7.500c0 1.500 3.600 2.700 8 2.700s8-1.200 8-2.700V8"/><path d="M7.500 12.500l1.500 1.300 1.500-1.300 1.500 1.300 1.500-1.300 1.500 1.300"/></svg>',
  t: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="8" rx="8" ry="2.6"/><path d="M4 8v8c0 1.500 3.600 2.700 8 2.700s8-1.200 8-2.700V8"/></svg>',
  c: '<svg viewBox="0 0 24 24"><path d="M3 10c3-3.500 15-3.500 18 0"/><path d="M12 10v9M8.500 20h7"/></svg>',
  h: '<svg viewBox="0 0 24 24"><path d="M4 9.500h16M4 13h16"/><path d="M12 6v3M12 13v7"/></svg>',
  p: '<svg viewBox="0 0 24 24"><path d="M12 4v11"/><path d="M8 11l4 4 4-4"/><path d="M6 19.500h12"/></svg>',
  cl: '<svg viewBox="0 0 24 24"><path d="M7 13.500V8.200a1.300 1.300 0 0 1 2.600 0v3.300V6a1.300 1.300 0 0 1 2.600 0v5.500V6.800a1.300 1.300 0 0 1 2.600 0V12 8.800a1.300 1.300 0 0 1 2.600 0V15a6 6 0 0 1-6 6c-2.600 0-3.900-1.200-5-3l-2.300-3.800a1.300 1.300 0 0 1 2.100-1.500z"/><path d="M18.500 3.500l1.500-1.500M20 7h2M4.500 5.500L3 4"/></svg>'
};
var DRFAM = { k: 'k', s: 's', fl: 's', ru: 's', x: 's', t: 't', u: 't', c: 'c', rd: 'c', rb: 'c', ab: 'c', h: 'h', hm: 'h', a: 'h', p: 'p', cl: 'cl' };
function drIc(id) { return DRIC[DRFAM[id]] || ''; }

/* varinha: escalas que servem para a harmonia montada, por família */
var DSC_FAM = [
  { id: 'maj', tab: 'Maior', ttl: 'Maior e seus modos', par: 'maj', ids: ['maj', 'dor', 'phr', 'lyd', 'mix', 'nat', 'loc'] },
  { id: 'harm', tab: 'Harmônica', ttl: 'Menor harmônica e seus modos', par: 'harm', ids: ['harm', 'locn6', 'ion5', 'dor4', 'phrdom', 'lyd2', 'superloc'] },
  { id: 'mel', tab: 'Melódica', ttl: 'Menor melódica e seus modos', par: 'mel', ids: ['mel', 'dorb2', 'lydaug', 'lyddom', 'mixb6', 'locn2', 'alt'] }
];
function dscFits(id, r, c) {
  var sc = SCALE_BY_ID[id], Q = QUALITY_BY_ID[c.q]; if (!sc || !Q) return false;
  var set = {}; sc.semis.forEach(function (x) { set[(r + x) % 12] = 1; });
  return Q.iv.every(function (i) { return set[(c.pc + i) % 12]; });
}
function dscName(id, r) { return scRoot(r, id).sym + ' ' + SCALE_BY_ID[id].pt; }
function drScaleInfo() {
  var D = S.dr, ks = Object.keys(D.chords || {}).map(Number).sort(function (a, b) { return a - b; }), seen = {}, uniq = [];
  var chs = ks.map(function (x) { var a = D.chords[x].split(':'); return { pc: +a[0], q: a[1] }; });
  if (!chs.length) return null;
  chs.forEach(function (c) { var id = c.pc + ':' + c.q; if (!seen[id] && QUALITY_BY_ID[c.q]) { seen[id] = 1; uniq.push(c); } });
  var key = drKeyNow(), fams = [];
  DSC_FAM.forEach(function (F) {
    var best = null;
    for (var r = 0; r < 12; r++) {
      var ok = uniq.filter(function (c) { return dscFits(F.par, r, c); }), pref = r === (F.id === 'maj' ? (key.mode === 'maj' ? key.T : (key.T + 3) % 12) : key.T) ? 0 : 1;
      if (!best || ok.length > best.ok.length || (ok.length === best.ok.length && pref < best.pref)) best = { r: r, ok: ok, pref: pref };
    }
    var par = SCALE_BY_ID[F.par], rows = F.ids.map(function (id, i) {
      var mr = (best.r + par.semis[i]) % 12;
      return { id: id, r: mr, chips: uniq.filter(function (c) { return c.pc === mr && dscFits(id, mr, c); }) };
    });
    fams.push({ F: F, r: best.r, ok: best.ok.length, out: uniq.filter(function (c) { return best.ok.indexOf(c) < 0; }), rows: rows });
  });
  /* pentatônicas e blues: as que cobrem mais acordes */
  var pen = [], pb = null;
  ['pmaj', 'pmin', 'blues', 'bluesmaj'].forEach(function (id) {
    if (!SCALE_BY_ID[id]) return;
    for (var r = 0; r < 12; r++) {
      var ok = uniq.filter(function (c) { return dscFits(id, r, c); });
      var mn = key.mode !== 'maj', rel = (key.T + (mn ? 3 : 9)) % 12, menor = id === 'pmin' || id === 'blues';
      if (ok.length) pen.push({ id: id, r: r, ok: ok.length, pref: r === key.T ? (menor === mn ? 0 : 1) : r === rel ? 2 : 3 });
    }
  });
  pen.sort(function (a, b) { return b.ok - a.ok || a.pref - b.pref; });
  var pm = {}, top = [];
  pen.forEach(function (x) {
    var sc = SCALE_BY_ID[x.id], mask = 0; sc.semis.forEach(function (v) { mask |= 1 << ((x.r + v) % 12); });
    if (pm[mask] || top.length >= 5) return; pm[mask] = 1; top.push(x);
  });
  return { key: key, n: uniq.length, fams: fams, pen: top };
}
var PIN_IC = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h6l-.800 5.500L15 11v1.500H5V11l2.800-2.500zM10 12.500V18"/></svg>';
function pinName(st) { return scRoot(st.r, st.id).sym + ' ' + SCALE_BY_ID[st.id].pt; }
function pinPos(st) {
  var sc = SCALE_BY_ID[st.id], pcs = sc.semis.map(function (v) { return (st.r + v) % 12; });
  return st.f === 'box' && pcs.length >= 7 ? scalePositionsBox(pcs) : scalePositions(pcs, pcs.length >= 7 ? 3 : 2);
}

/* achador de acordes: marque as notas e veja o nome */
function dcFind(sel) {
  var N = {}, res = [], bass = sel[0];
  sel.forEach(function (p) { N[p] = 1; });
  sel.forEach(function (r) {
    QUALITIES.forEach(function (q, qi) {
      var set = {}, n = 0, miss = [];
      q.iv.forEach(function (i) { set[(r + i) % 12] = i; });
      for (var k in set) n++;
      for (var p in N) if (set[p] === undefined) return;
      q.iv.forEach(function (i) { if (!N[(r + i) % 12]) miss.push(i); });
      if (miss.length > 1 || (miss.length && (miss[0] === 0 || miss[0] === 4 || miss[0] === 3 || miss[0] === 10 || miss[0] === 11))) return;
      res.push({ r: r, q: q, miss: miss.length ? miss[0] : -1, bass: bass !== r ? bass : -1, sc: (miss.length ? 10 : 0) + (bass !== r ? 3 : 0) + qi * 0.01 });
    });
  });
  return res.sort(function (a, b) { return a.sc - b.sc; }).slice(0, 8);
}
/* combo no lugar de botões soltos: os botões continuam sendo a fonte da verdade; o combo só os espelha */
var DSELS = ['g-dmeter', 'g-droom', 'g-dhum'];
/* desenho do primeiro compasso do estilo: prato, caixa e bumbo, como na grade */
function drMini(b) {
  var p = DPRE_BY[b.dataset.id]; if (!p || !p.r) return;
  var linhas = [['h', ['h', 'rd', 'rb', 'a', 'hm', 'p', 'c']], ['s', ['s', 'x', 'fl', 't', 'u']], ['k', ['k']]].map(function (l) {
    return l[1].map(function (k) { var v = p.r[k]; return Array.isArray(v) ? v.filter(function (x) { return /[^.\s]/.test(x || ''); })[0] || '' : v || ''; });
  }), n = Math.max.apply(null, linhas.map(function (l) { return Math.max.apply(null, l.map(function (x) { return x.length; })); }));
  if (!n) return;
  /* um traço por cor e força, em vez de um retângulo por casa: são quase 80 estilos na página */
  var tr = {};
  linhas.forEach(function (l, y) { for (var i = 0; i < n; i++) { var f = 0; l.forEach(function (x) { var c = x.charAt(i); if (c && c !== '.') f = Math.max(f, c === 'o' || c === 'g' ? 1 : c === 'x' ? 2 : 3); }); var k = f ? 'dm-' + 'hsk'.charAt(y) + ' f' + f : 'dm-0'; tr[k] = (tr[k] || '') + 'M' + (i * 6) + ' ' + (y * 7) + 'h5v6h-5z'; } });
  var g = Object.keys(tr).map(function (k) { return '<path class="' + k + '" d="' + tr[k] + '"/>'; }).join('');
  b.classList.add('d-mini'); b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 ' + (n * 6 - 1) + ' 20" preserveAspectRatio="none" aria-hidden="true">' + g + '</svg><small>' + (p.rg ? p.rg + ', ' : '') + (p.m ? p.m.charAt(0) + '/' + p.m.charAt(1) + (/t$/.test(p.m) ? ' ternário' : '') + ', ' : '') + p.bpm + ' BPM</small>');
}
/* exporta o padrão como arquivo MIDI (formato 1: andamento, bateria no canal 10 GM, acordes no 1 e baixo no 2), pronto para o Logic */
var DGM = { c: 49, rd: 51, rb: 53, h: 42, hm: 46, a: 46, p: 44, t: 48, u: 45, s: 38, fl: 38, ru: 38, x: 37, cl: 39, k: 36 };
/* importar: lê o .mid exportado pelo Fretta. Bateria (pelo nome da faixa) e Melodia voltam para a grade; acordes, baixo e pad não têm como ser desfeitos com segurança e ficam de fora */
function midRead(u8) {
  var p = 0, i, hl, nt, div, out = { div: 480, tempo: 0, ts: null, tracks: [] };
  function rd32() { var v = ((u8[p] << 24) | (u8[p + 1] << 16) | (u8[p + 2] << 8) | u8[p + 3]) >>> 0; p += 4; return v; }
  function rd16() { var v = (u8[p] << 8) | u8[p + 1]; p += 2; return v; }
  function vl() { var v = 0, b; do { b = u8[p++]; v = (v << 7) | (b & 127); } while (b & 128); return v; }
  if (u8[0] !== 0x4d || u8[1] !== 0x54 || u8[2] !== 0x68 || u8[3] !== 0x64) throw new Error('não é MIDI');
  p = 4; hl = rd32(); p += 2; nt = rd16(); div = rd16(); out.div = div; p = 8 + hl;
  for (i = 0; i < nt && p + 8 <= u8.length; i++) {
    if (u8[p] !== 0x4d || u8[p + 1] !== 0x54 || u8[p + 2] !== 0x72 || u8[p + 3] !== 0x6b) break;
    p += 4; var len = rd32(), end = p + len, tick = 0, st = 0, name = '', notes = [], on = {};
    while (p < end) {
      tick += vl(); var sb = u8[p];
      if (sb === 0xff) { var ty = u8[p + 1]; p += 2; var l = vl(), d = p; p += l;
        if (ty === 3) name = String.fromCharCode.apply(null, u8.subarray(d, d + l));
        else if (ty === 0x51 && !out.tempo) out.tempo = (u8[d] << 16) | (u8[d + 1] << 8) | u8[d + 2];
        else if (ty === 0x58 && !out.ts) out.ts = [u8[d], 1 << u8[d + 1]];
        continue; }
      if (sb === 0xf0 || sb === 0xf7) { p++; p += vl(); continue; }
      if (sb & 0x80) { st = sb; p++; }
      var type = st & 0xf0, ch = st & 15, a = u8[p++], b2 = (type === 0xc0 || type === 0xd0) ? 0 : u8[p++];
      if (type === 0x90 && b2 > 0) { on[ch + ':' + a] = notes.length; notes.push({ t: tick, ch: ch, m: a, v: b2, d: 0 }); }
      else if (type === 0x80 || type === 0x90) { var ix = on[ch + ':' + a]; if (ix !== undefined) { notes[ix].d = tick - notes[ix].t; delete on[ch + ':' + a]; } }
    }
    p = end; out.tracks.push({ name: name, notes: notes });
  }
  return out;
}
var DGM_INV = { 49: 'c', 51: 'rd', 53: 'rb', 42: 'h', 46: 'a', 44: 'p', 48: 't', 45: 'u', 38: 's', 37: 'x', 39: 'cl', 36: 'k' };
export { DV, LIG, ligar, BS_JEITO, BS_ROWS, DARP, DARP_S, DBI, DBS, DBT, DFL_T, DG, DGM, DGM_INV, DGR78, DG_AJ, DHG, DHM, DHUM, DLV, DLVS, DM, DMG_IC, DMG_OR, DNEXT, DPRE, DPRE_BY, DPT_N, DPT_ORD, DPT_REP, DQ_MAIN, DRB, DREST, DRL, DRMIDI, DROOM, DROOMK, DRQ, DRRV, DRSTU, DRTRIM, DRUL, DRX, DR_COMPACT, DR_HK, DR_ISPC, DR_MAXB, DSELS, DST, DVAL, HC, HC_CAD, ICO_DEL, ICO_DUP, ICO_MN, ICO_OU, ICO_PL, KN, ML_INSTS, ML_JEITO, MM, MM_OK, NICO, PAD_INSTS, PAD_TXT, PD, PIN_IC, PQ_OPTS, PQ_TXT, PV_AJ, PV_MAX, REC, REC_IC, RL_PLAY, SN, SY_IC, TV, TV_K, VZ_CAUDA, VZ_DICA, VZ_TOM, bsAcaso, bsGet, bsKeys, bsRitmo, bsSet, dArpIx, dBa, dBj, dChordAt, dChordStart, dEvDur, dFig, dFigNs, dGen, dHc, dIco, dIcoPut, dLig, dLv, dMgCap, dMgPos, dMl, dMlOn, dMv, dOrdDrag, dPadBreak, dPadChord, dPadStart, dPadVars, dPdOn, dPh, dRoll, dRp, dSg, dSnd, dStp, dVc, dVm, dVok, dVp, dXOk, dgBars, dgGera, drAllIds, drApplyRaw, drArpHits, drArpOf, drAt, drAudible, drBarHas, drBarL, drBarNo, drBass3, drBass3L, drBass7, drBassOk, drBassPc, drBlank, drBoxDrag, drBsX, drChordAt, drChordNotes, drChordOk, drComBaixo, drCompose, drCount, drCurPre, drEvs, drFigL, drFlFig, drFlHalf, drFlLen, drFlOn, drFlUse, drG0, drGi, drGs, drH, drHarm, drHarmFree, drHarmMove, drHarmReps, drIc, drKey, drKeyNow, drKeys, drLbName, drLoadList, drLowPc, drLpGet, drLpNome, drLpSet, drLvBake, drMini, drMulti, drPartHoverHide, drPartNow, drPartOf, drParts, drPath, drPreRows, drPtDrop, drPvOff, drQ8, drRow, drSame, drScaleInfo, drSeq, drSeqBars, drShow, drSnap, drStore, drStruct, drSubGet, drSubRep, drSubSet, drSuggest, drSwOff, drTot, drVal, drVol, dscName, ehTab, hcCasas, hcFn, hcGera, hcPoe, hcQ, hcRom, hcSave, hcTom, hcTroca, knPos, lpMk, midRead, mlBarGet, mlBarSet, mlLen, mlName, mlNear, mlStrong, mlTones, mmCC, mmKey, mmNome, mmVal, mqTab, padDe, padL, padNota, padPula, padTick, pinName, pinPos, pvConta, pvNova, pvPode, recCasa, recCasas, recConta, recEntrada, recFlush, recGuarda, recPref, recSolta, recTick, recTxt, recUI, recV, recVzFim, recVzUI, rlAcende, rlAcento, rlIc, rlSave, rlSoam, rlTeclas, rlTtl, rlVbs, rlVista, rpHi, rpLo, rpObj, rpSet, sndTxt, stIc, swN, tvCel, tvLn, tvPinta, tvSave };
