/* Confere app/js/voz.js com voz sintética: 8 notas a 80, em três regiões.
   Uso: node tools/teste-voz.mjs
   O yin sai do próprio app.js, para testar o mesmo código que o app usa. */
import { readFileSync } from 'node:fs';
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
