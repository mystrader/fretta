/* Voz sintética para os testes: harmônicos com formantes da vogal "a". */
export const SR = 48000, INICIO = 0.4;

export function sorteio(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const suave = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
/* vogal "a": três formantes sobre harmônicos que caem com a frequência */
const formante = (f) => [[700, 130, 1], [1150, 160, 0.6], [2600, 250, 0.25]].reduce((s, [c, l, g]) => s + g / (1 + ((f - c) / l) ** 2), 0.04);
export const rms = (x) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);

/** Canta ligado. o.cents desafina; o.desliza e o.baixo em segundos; o.vib em semitons; o.la abaixa o volume entre as notas. */
export function canta(notas, dur, o = {}) {
  const total = INICIO + notas.length * dur + 0.4, n = Math.round(total * SR), x = new Float32Array(n), fase = new Float64Array(41);
  const acaba = INICIO + notas.length * dur;
  for (let i = 0; i < n; i++) {
    const t = i / SR; if (t < INICIO || t >= acaba) continue;
    const k = Math.min(notas.length - 1, Math.floor((t - INICIO) / dur)), u = t - INICIO - k * dur, ant = k ? notas[k - 1] : notas[k];
    let m = ant + (notas[k] - ant) * suave(u / (o.desliza || 0.015));
    if (o.baixo) m = notas[k] - 2 * (1 - suave(u / o.baixo));
    m += (o.cents || 0) / 100 + (o.vib || 0) * Math.sin(2 * Math.PI * 5.5 * (t - INICIO));
    let g = Math.min(1, (t - INICIO) / 0.03, (acaba - t) / 0.05);
    if (o.la) { const perto = Math.min(k ? u : 1, k < notas.length - 1 ? dur - u : 1); g *= 0.2 + 0.8 * suave(perto / 0.04); }
    const f = hz(m); let s = 0;
    for (let h = 1; h <= 40 && h * f < 6000; h++) { fase[h] += 2 * Math.PI * h * f / SR; s += Math.sin(fase[h]) * formante(h * f) / Math.sqrt(h); }
    x[i] = g * s;
  }
  const nivel = 0.1 / rms(x.subarray(Math.round(INICIO * SR), Math.round(acaba * SR)));
  for (let i = 0; i < n; i++) x[i] *= nivel;
  return x;
}
