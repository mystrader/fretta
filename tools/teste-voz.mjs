/* Confere app/js/voz.js com voz sintética: 8 notas a 80, em três regiões.
   Uso: node tools/teste-voz.mjs            voz sintética
        node tools/teste-voz.mjs <pasta>    voz real: pares nome.wav + nome.csv, deixados fora do git
   Voz real: VocalSet (zenodo.org/records/1193957) e as anotações do Annotated-VocalSet
   (zenodo.org/records/7061507, pasta "extended 2/without file header"), CC BY 4.0.
   O yin sai do próprio app.js, para testar o mesmo código que o app usa. */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import '../app/js/voz.js';
import { SR, INICIO, hz, sorteio, rms, canta } from './voz-sintetica.mjs';

const Voz = globalThis.Voz;
const BPM = 80, CASA = 60 / BPM / 4;

/* ---------- yin do app ---------- */
const fonte = readFileSync(new URL('../app/js/app.js', import.meta.url), 'utf8');
const ini = fonte.indexOf('function vfun('), fim = fonte.indexOf('function mhzf(', ini);
if (ini < 0 || fim < 0) throw new Error('Não achei vfun e yin no app.js');
const yin = new Function('var T = {};' + fonte.slice(ini, fim) + 'return yin;')();

function soma(x, y, db) { const g = rms(x) / rms(y) * 10 ** (db / 20); return x.map((v, i) => v + g * y[i]); }
function ruido(n) { const r = sorteio(7); return Float32Array.from({ length: n }, () => r() * 2 - 1); }
function acorde(n, tons) {
  return Float32Array.from({ length: n }, (_, i) => tons.reduce((s, m) => { for (let h = 1; h <= 5; h++) s += Math.sin(2 * Math.PI * h * hz(m) * i / SR) / h; return s; }, 0));
}

/* ---------- voz real ---------- */
function leWav(arq) {
  const b = readFileSync(arq); let p = 12, fmt, x;
  while (p + 8 <= b.length) {
    const id = b.toString('ascii', p, p + 4), n = b.readUInt32LE(p + 4), d = p + 8;
    if (id === 'fmt ') fmt = { canais: b.readUInt16LE(d + 2), sr: b.readUInt32LE(d + 4), bits: b.readUInt16LE(d + 14) };
    if (id === 'data') {
      if (!fmt || fmt.bits !== 16) throw new Error(arq + ': esperado WAV de 16 bits');
      const passo = 2 * fmt.canais;
      x = Float32Array.from({ length: Math.floor(Math.min(n, b.length - d) / passo) }, (_, i) => b.readInt16LE(d + i * passo) / 32768);
    }
    p = d + n + (n & 1);
  }
  if (!x) throw new Error(arq + ': sem áudio');
  return { x, sr: fmt.sr };
}
/* linhas "Sound" do Annotated-VocalSet: início e a nota da partitura (Ground Truth MIDI code) */
function leNotas(arq) {
  return readFileSync(arq, 'utf8').split('\n').map((l) => l.split(',')).filter((c) => c[4] === 'Sound' && +c[14] > 0).map((c) => ({ t: +c[1], m: Math.round(+c[14]) }));
}
function vozReal(pasta) {
  const nomes = readdirSync(pasta).filter((n) => n.endsWith('.wav')).map((n) => n.slice(0, -4)).sort();
  if (!nomes.length) throw new Error('Nenhum .wav em ' + pasta);
  const vozes = {}, total = { certas: 0, notas: 0, sobras: 0 };
  for (const nome of nomes) {
    const { x, sr } = leWav(join(pasta, nome + '.wav')), esperadas = leNotas(join(pasta, nome + '.csv'));
    const achadas = Voz.notas(Voz.trilha(x, sr, yin));
    const v = vozes[nome.split('_')[0]] ||= { certas: 0, notas: 0, sobras: 0 };
    let certas = 0;
    for (const e of esperadas) {
      const j = achadas.findIndex((a) => a.m === e.m && Math.abs(a.t - e.t) <= 0.094);
      if (j >= 0) { certas++; achadas.splice(j, 1); }
    }
    for (const g of [v, total]) { g.certas += certas; g.notas += esperadas.length; g.sobras += achadas.length; }
  }
  const linha = (rot, g) => `${rot.padEnd(7)}${String(g.certas).padStart(5)}/${String(g.notas).padEnd(5)}${(100 * g.certas / g.notas).toFixed(0).padStart(4)}%   +${g.sobras} a mais   ${g.certas / g.notas >= 7 / 8 ? 'ok' : 'REPROVOU'}`;
  console.log(`${nomes.length} gravações. Certa = altura igual e início até 94 ms do anotado.\n`);
  Object.keys(vozes).sort().forEach((k) => console.log(linha(k, vozes[k])));
  console.log(linha('total', total));
  return [total, ...Object.values(vozes)].every((g) => g.certas / g.notas >= 7 / 8);
}
if (process.argv[2]) process.exit(vozReal(process.argv[2]) ? 0 : 1);

/* ---------- conferência ---------- */
/** Certas = altura igual e casa igual, cada nota achada valendo uma vez. Sobras = notas que ninguém cantou. */
function confere(x, notas, casas, atraso = 0) {
  const achadas = Voz.notas(Voz.trilha(x, SR, yin)).map((a) => ({ m: a.m, c: Math.round((a.t + atraso - INICIO) / CASA) }));
  let certas = 0;
  notas.forEach((m, i) => { const j = achadas.findIndex((a) => a.m === m && a.c === i * casas); if (j >= 0) { certas++; achadas.splice(j, 1); } });
  return { certas, sobras: achadas.length };
}

const REGIOES = { grave: 45, média: 57, aguda: 69 };
const ESCALA = [0, 2, 4, 5, 7, 9, 11, 12], PARES = [0, 0, 4, 4, 7, 7, 5, 5];
const vaza = (db) => (x, base) => soma(x, acorde(x.length, [base, base + 4, base + 7]), db);
/* min: abaixo disso o teste reprova. Sem min, é só informação (limites conhecidos do plano). */
const CASOS = [
  { nome: 'Limpa', min: 8 },
  { nome: 'Desafinada +35 cents', o: { cents: 35 }, min: 8 },
  { nome: 'Desafinada -35 cents', o: { cents: -35 }, min: 8 },
  { nome: 'Ruído a -20 dB', depois: (x) => soma(x, ruido(x.length), -20), min: 8 },
  { nome: 'Deslize de 120 ms', o: { desliza: 0.12 }, min: 8 },
  { nome: 'Ataque por baixo', o: { baixo: 0.1 }, min: 8 },
  { nome: '"Lá lá" (repetidas)', o: { la: true }, notas: PARES, min: 8 },
  { nome: 'Vibrato de ±100 cents', o: { vib: 1 } },
  { nome: 'Repetida sem consoante', notas: PARES },
  { nome: 'Acorde vazando a -20 dB', depois: vaza(-20) },
  { nome: 'Acorde vazando a -12 dB', depois: vaza(-12) },
  { nome: 'Acorde vazando a -6 dB', depois: vaza(-6) },
  { nome: 'Atraso de 80 ms', atraso: 0.08 },
  { nome: 'Atraso de 100 ms', atraso: 0.1 },
];

let falhas = 0;
console.log('Certas de 8, em semínima/colcheia ("+n" = notas a mais)\n');
console.log('Caso'.padEnd(26) + Object.keys(REGIOES).map((r) => r.padEnd(13)).join(''));
for (const c of CASOS) {
  let ruim = false;
  const celulas = Object.values(REGIOES).map((base) => [4, 2].map((casas) => {
    const notas = (c.notas || ESCALA).map((i) => base + i);
    let x = canta(notas, casas * CASA, c.o); if (c.depois) x = c.depois(x, base);
    const r = confere(x, notas, casas, c.atraso);
    if (c.min && (r.certas < c.min || r.sobras)) ruim = true;
    return r.certas + (r.sobras ? '+' + r.sobras : '');
  }).join('/').padEnd(13));
  if (ruim) falhas++;
  console.log(c.nome.padEnd(26) + celulas.join('') + (c.min ? (ruim ? 'REPROVOU' : 'ok') : 'limite conhecido'));
}

/* bordas */
const vazias = [new Float32Array(0), new Float32Array(500), new Float32Array(SR), ruido(SR).map((v) => v * 0.0005)];
if (vazias.some((x) => Voz.notas(Voz.trilha(x, SR, yin)).length)) { falhas++; console.log('Silêncio: REPROVOU, achou nota'); } else console.log('Silêncio e gravação vazia: ok');

console.log(falhas ? `\n${falhas} caso(s) reprovado(s)` : '\nTudo certo');
process.exit(falhas ? 1 : 0);
