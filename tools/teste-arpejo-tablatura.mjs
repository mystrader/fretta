/* Arpejos, exercícios em tablatura (micro arpejos em 3 e em 2 cordas, II-V-I): as inversões pela teoria, a ordem das notas e a tela. FOTO=<pasta> salva as telas. */
import { abre, fecha } from './app-simulado.mjs';
import fs from 'fs'; import vm from 'vm';
let falhas = 0; const ok = (n, v, x) => { console.log((v ? 'ok       ' : 'FALHOU   ') + n + (v ? '' : ' ' + JSON.stringify(x))); if (!v) falhas++; };
const w = { matchMedia: () => ({}) }; vm.runInNewContext(fs.readFileSync('app/js/sequencias.js', 'utf8'), { window: w, document: {}, Math, Array });
const M = w.SeqMotor, c = (i) => M.CEL_ARP.find((x) => x.id === i), SOLTA = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }, alt = (n) => SOLTA[n.s] + n.f;

/* o motor: quatro formas de mentira, notas 10 a 12, 20 a 22... */
const F = [1, 2, 3, 4].map((k) => ({ notas: [0, 1, 2].map((y) => k * 10 + y) })), le = (i, d) => M.inversoes(c(i), F, d).map((N) => (N.ini ? '|' : ' ') + N.n).join('').slice(1);
[['i123', 'a', '10 11 12|20 21 22|30 31 32|40 41 42'], ['i123', 'd', '42 41 40|32 31 30|22 21 20|12 11 10'], ['i123', 'u', '10 11 12|20 21 22|30 31 32|40 41 42|32 31 30|22 21 20'],
  ['i1232', 'a', '10 11 12 11|20 21 22 21|30 31 32 31|40 41 42 41'], ['i132', 'd', '42 40 41|32 30 31|22 20 21|12 10 11'], ['izig', 'a', '10 11 12|22 21 20|30 31 32|42 41 40'], ['izig', 'd', '42 41 40|30 31 32|22 21 20|10 11 12'], ['izig', 'u', '10 11 12|22 21 20|30 31 32|42 41 40|30 31 32|22 21 20']].forEach(([i, d, e]) => ok(`motor: ${c(i).n}, ${d}`, le(i, d) === e, le(i, d)));

const p = await abre({ viewport: { width: 1440, height: 900 } });
/* 12 tons e os 8 tipos: em cada grupo de cordas, só notas da tríade, as três inversões e nada depois da casa 15. As notas são lidas da tela */
const IV = { '': [0, 4, 7], m: [0, 3, 7], '7M': [0, 4, 7], 7: [0, 4, 7], m7: [0, 3, 7], 'm7(b5)': [0, 3, 6], dim7: [0, 3, 6], 'm(7M)': [0, 3, 7] }, TOM = { C: 0, Db: 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
const lido = await p.evaluate(async ([tipos, tons]) => {
  const q = (s) => document.querySelector('#a-seq ' + s), out = [];
  for (const t of tipos) for (const r of tons) { const x = FrettaAPI.openTab({ tab: 'arp', chord: r + t }); await __espera(30); if (!q('.sq-tab svg')) await __espera(500);
    for (const g of [0, 1, 2, 3]) { q('.sq-cg [data-s="' + g + '"]').click(); out.push({ a: r + t, r, t, g, ok: x.ok, cif: [...document.querySelectorAll('#a-seq .sq-cif')].map((e) => e.textContent), rot: [...document.querySelectorAll('#a-seq .sq-pn')].map((e) => e.textContent), n: [...document.querySelectorAll('#a-seq .sq-n title')].map((e) => /corda (\d), casa (\d+)/.exec(e.textContent).slice(1).map(Number)) }); } }
  return out;
}, [Object.keys(IV), Object.keys(TOM)]);
const GR = [[6, 5, 4], [5, 4, 3], [4, 3, 2], [3, 2, 1]], ruins = lido.filter((x) => {
  const f = []; for (let i = 0; i < x.n.length; i += 3) f.push(x.n.slice(i, i + 3).map(([s, k]) => ({ s, f: k })));
  const pc = (n) => (alt(n) - TOM[x.r] + 120) % 12, iv = IV[x.t], inv = f.map((v) => iv.indexOf(pc(v[0]))), NM = ['Fundamental', '1ª inversão', '2ª inversão'];
  return !(x.ok && f.length >= 3 && new Set(inv).size === 3 && x.rot.join() === inv.map((i) => NM[i]).join() && x.cif.every((e, i) => e.includes('/') === inv[i] > 0)
    && f.every((v, i) => v.map((n) => n.s).join() === GR[x.g].join() && v.every((n) => n.f >= 0 && n.f <= 15) && new Set(v.map(pc)).size === 3 && v.every((n) => iv.includes(pc(n))) && alt(v[0]) < alt(v[1]) && alt(v[1]) < alt(v[2]) && alt(v[2]) - alt(v[0]) < 12 && Math.max(...v.map((n) => n.f)) - Math.min(...v.map((n) => n.f)) <= 4
      /* de uma forma para a outra, cada corda anda para a nota seguinte do acorde: nenhuma inversão é pulada */
      && (!i || inv[i] === (inv[i - 1] + 1) % 3 && v[0].f > f[i - 1][0].f)));
});
ok(`teoria: ${lido.length} combinações de tom, tipo e grupo de cordas`, lido.length === 384 && !ruins.length, ruins.slice(0, 3));

const r = await p.evaluate(async () => {
  const q = (s) => document.querySelector('#a-seq ' + s), qa = (s) => [...document.querySelectorAll('#a-seq ' + s)], cl = (s) => q(s).click(), r = {}, ve = (e) => !!e && e.getClientRects().length > 0, cif = () => qa('.sq-cif').map((e) => e.textContent).join(' '), nums = () => qa('.sq-n text').map((e) => e.textContent).join(' ');
  const foto = () => [...document.querySelectorAll('#neck .pos')].map((e) => e.getAttribute('class') + e.textContent).join('|'), aceso = () => [...document.querySelectorAll('#neck .pos.ac')].map((e) => e.dataset.k).sort().join(' '), clica = (e) => e.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  FrettaAPI.openTab({ tab: 'arp', chord: 'C7M' }); await __espera(400); const antes = foto(); cl('.sq-cg [data-s="3"]'); await __espera(50);
  r.abre = ve(q('.sq-tab svg')) && qa('.sq-fam button').length === 3 && !ve(document.getElementById('s-seq')); r.semSobras = ['.sq-perc', '.sq-cic', '.sq-lig', '.sq-ger', '.sq-cq', '.sq-mont', '.sq-lg', '.sq-sob', '.sq-regs', '.sq-pares'].every((s) => !ve(q(s)));
  r.cifras = cif() === 'C/G C C/E C/G' || cif(); r.casas = nums() === '0 1 0 5 5 3 9 8 8 12 13 12' || nums(); r.setima = /a 7ª do C7M fica de fora/.test(q('.sq-dica').textContent);
  const cor = (e) => getComputedStyle(e).fill; await __espera(500); r.cores = qa('.sq-n').every((g) => { const m = /corda (\d), casa (\d+)/.exec(g.querySelector('title').textContent), d = document.querySelector('#neck .pos[data-k="' + m[1] + '-' + m[2] + '"]'); return !d.classList.contains('sel') || cor(g.querySelector('rect')) === cor(d.querySelector('.dot')) && cor(g.querySelector('text')) === cor(d.querySelector('.t')); }) && new Set(qa('.sq-n rect').map(cor)).size === 3;
  /* tocar: a forma inteira acende, muda junto com a música, e ao parar o braço volta ao que era */
  cl('.sq-play'); await __espera(500); const f1 = aceso(); r.acende = f1.split(' ').length === 3 && !!q('.sq-cur.on') && !!document.querySelector('.sq-anel') && document.getElementById('neck').classList.contains('com-forma'); await __espera(900); r.muda = aceso() !== f1 && aceso().split(' ').length === 3;
  const svg = q('.sq-tab svg'); document.getElementById('g-apos').children[2].click(); await __espera(500); r.reguaNaoPara = !!q('.sq-cur.on') && q('.sq-tab svg') === svg && aceso().split(' ').length === 3; document.getElementById('g-apos').children[0].click(); await __espera(50); cl('.sq-play'); await __espera(50); r.para = foto() === antes && !document.querySelector('.sq-anel') && !document.getElementById('neck').classList.contains('com-forma');
  /* cifra: abre a própria inversão, e as setas andam pelas outras do mesmo grupo de cordas */
  clica(qa('.sq-cb')[1]); await __espera(50); r.cifra = aceso() === '1-3 2-5 3-5' && q('.sq-acb b').textContent === 'C' && q('.sq-acb small').textContent === '2 de 4'; q('.sq-acb .prx').click(); r.cifraSeta = q('.sq-acb b').textContent === 'C/E' && aceso() === '1-8 2-8 3-9'; q('.sq-acb .sai').click(); r.cifraFecha = foto() === antes;
  clica(qa('.sq-cb')[2]); cl('.sq-play'); await __espera(400); clica(qa('.sq-cb')[3]); const f3 = aceso(); await __espera(900); r.presoTocando = aceso() === f3 && !!q('.sq-cur.on'); q('.sq-acb .sai').click(); await __espera(600); r.voltaAcender = !!aceso(); cl('.sq-play');
  /* os dois tocadores da aba não soam juntos */
  document.getElementById('a-modos').querySelector('[data-m="arp"]').click(); cl('.sq-play'); await __espera(300); document.getElementById('a-play').click(); await __espera(700); r.umPorVez = !q('.sq-cur.on') && document.getElementById('a-play').classList.contains('on'); cl('.sq-play'); await __espera(400); r.umPorVez2 = !!q('.sq-cur.on') && !document.getElementById('a-play').classList.contains('on'); cl('.sq-play');
  /* exercícios, sentido e ritmo */
  cl('[data-i=i1232]'); await __espera(50); r.quatro = nums().startsWith('0 1 0 1 5 5 3 5') && q('.sq-rit').value === '4'; cl('[data-i=izig]'); await __espera(50); r.zigue = nums().startsWith('0 1 0 3 5 5 9 8 8') && q('.sq-rit').value === '3'; cl('[data-i=i123]'); cl('[data-d=d]'); await __espera(50); r.desce = nums().startsWith('12 13 12 8 8 9') && cif() === 'C/G C/E C C/G'; cl('[data-d=u]'); await __espera(50); r.volta = qa('.sq-cif').length === 6; cl('[data-d=a]');
  /* sobreposição: o exercício é do arpejo que está no braço */
  document.getElementById('a-tk').click(); document.getElementById('g-aov').children[1].click(); await __espera(300); r.sobre = /^Em/.test(cif()) && /do Em7/.test(q('.sq-dica').textContent) || cif(); cl('.sq-play'); await __espera(500); r.sobreAcende = aceso().split(' ').length === 3; cl('.sq-play');
  FrettaAPI.openTab({ tab: 'arp', chord: 'Bb7' }); await __espera(300); r.bemol = cif().includes('Bb/D') && cif().includes('Bb/F') && !cif().includes('#') || cif(); FrettaAPI.openTab({ tab: 'arp', chord: 'Am' }); await __espera(300); r.triade = !/7ª/.test(q('.sq-dica').textContent) && cif().includes('Am/C');
  /* trocar de aba para o som; Escalas segue com a dela */
  cl('.sq-play'); await __espera(300); FrettaAPI.openTab({ tab: 'scales', root: 'C', scale: 'maj' }); await __espera(500); r.troca = !document.querySelector('.sq-anel') && !ve(document.getElementById('a-seq')) && ve(document.getElementById('s-seq')) && !aceso() && document.querySelectorAll('#s-seq .sq-fam button').length === 7 && !document.querySelector('#s-seq .sq-cor');
  FrettaAPI.openTab({ tab: 'inv' }); await __espera(300); r.outraAba = !ve(document.getElementById('a-seq')) && !ve(document.getElementById('s-seq')); r.larg = document.documentElement.scrollWidth <= innerWidth; return r;
});
Object.keys(r).forEach((k) => ok('tela: ' + k, r[k] === true, r[k]));

/* a escolha fica para a próxima visita, separada da de Escalas */
const guarda = await p.evaluate(() => [JSON.parse(localStorage.getItem('fretta.seq.arp')).fam, JSON.parse(localStorage.getItem('fretta.seq') || '{}').fam]); ok('guarda separada da de Escalas', guarda[0] === 'inv' && guarda[1] !== 'inv', guarda);
for (const [larg, alt_] of [[1440, 900], [1280, 800], [1100, 800], [980, 800]]) for (const escuro of [false, true]) {
  const n = await abre({ viewport: { width: larg, height: alt_ } });
  const v = await n.evaluate(async (escuro) => {
    const q = (s) => document.querySelector('#a-seq ' + s); if (escuro) document.getElementById('btn-theme').click(); FrettaAPI.openTab({ tab: 'arp', chord: 'C7M' }); await __espera(700); q('.sq-play').click(); await __espera(1600);
    const y = (e) => { const b = e.getBoundingClientRect(); return b.top + b.height / 2; };
    return { linha: Math.abs(y(q('.sq-fam button')) - y(q('.sq-play'))) < 4, fim: Math.round(q('.sq-rol').getBoundingClientRect().bottom - innerHeight), braco: document.getElementById('neck').getBoundingClientRect().bottom > 200, sobra: document.documentElement.scrollWidth - innerWidth };
  }, escuro);
  ok(`tela ${larg} ${escuro ? 'escuro' : 'claro'}: braço e tablatura juntos, sem rolagem lateral`, v.fim <= 0 && v.braco && v.sobra <= 0 && (larg < 1240 || v.linha), v);
  if (process.env.FOTO) await n.screenshot({ path: `${process.env.FOTO}/arp-${larg}-${escuro ? 'escuro' : 'claro'}.png` });
  await n.context().close();
}
/* II-V-I no motor, maior e menor: 12 tons, 5 regiões, 4 exercícios, 3 sentidos, 5 ritmos, puro e sobreposto */
{
  const ACS = [[2, [0, 3, 7, 10]], [7, [0, 4, 7, 10]], [0, [0, 4, 7, 11]]], SOB = [[5, [0, 4, 7, 11]], [11, [0, 3, 6, 10]], [4, [0, 3, 7, 10]]], ACM = [[2, [0, 3, 6, 10]], [7, [0, 4, 7, 10]], [0, [0, 3, 7, 10]]], SOM = [[5, [0, 3, 7, 10]], [11, [0, 3, 6, 9]], [3, [0, 4, 7, 11]]]; let n = 0; const ruim = [];
  for (let raiz = 0; raiz < 12; raiz++) { const R = M.regioes5(raiz); if (R.length !== 5 || new Set(R.map((x) => x.lo)).size !== 5 || R.some((x) => x.lo < 0 || x.hi > 15)) ruim.push(['região', raiz]);
    for (const reg of R) for (const so of [0, 1]) for (const me of [0, 1]) for (const ex of M.CEL_ARP.filter((x) => x.f === 'cad')) for (const dir of [[true], [false], [true, false]]) for (const r of [2, 3, 4, 5, 6]) {
      const comps = dir.flatMap((sobe) => (me ? so ? SOM : ACM : so ? SOB : ACS).map(([g, iv], j) => { const pcs = iv.map((v) => (raiz + g + v) % 12); return { pcs, L: M.naRegiao(pcs, reg.lo), t: (raiz + ACS[j][0]) % 12, tr: (raiz + ACS[j][0] + (me ? ACM : ACS)[j][1][1]) % 12, sobe: j ? undefined : sobe, pousa: j === 2 }; }));
      const l = M.linha(ex, comps, r * 4), ch = [me ? 'menor' : 'maior', raiz, reg.nome, so, ex.id, dir.join(), r].join(' '); n++;
      if (l.length !== comps.length) { ruim.push([ch, 'vazio']); continue; }
      l.forEach((b, k) => { if (b.length !== r * 4 || b.some((x) => !comps[k].pcs.includes(alt(x) % 12) || x.f < reg.lo || x.f > reg.hi)) ruim.push([ch, 'nota', k]);
        if (b.some((x, i) => i && x.m === b[i - 1].m)) ruim.push([ch, 'repete', k]);
        if (k % 3) { const d = Math.abs(l[k - 1].at(-1).m - b[0].m); if (d < 1 || d > 2) ruim.push([ch, 'troca', k, d]); } });
    } }
  ok(`II-V-I: ${n} linhas só com notas do arpejo, dentro da região, e troca de acorde de meio tom ou um tom`, !ruim.length, [ruim.length, ...ruim.slice(0, 6)]);
}
const cd = await abre({ viewport: { width: 1632, height: 900 } }), rc = await cd.evaluate(async () => {
  const q = (s) => document.querySelector('#a-seq ' + s), qa = (s) => [...document.querySelectorAll('#a-seq ' + s)], ve = (e) => !!e && e.getClientRects().length > 0, cif = () => qa('.sq-cif').map((e) => e.textContent).join(' '), rot = () => qa('.sq-pn[text-anchor=middle]').map((e) => e.textContent).join(' '), r = {}, clica = (e) => e.dispatchEvent(new MouseEvent('click', { bubbles: true })), aceso = () => [...document.querySelectorAll('#neck .pos.ac')].map((e) => e.dataset.k), casas = () => qa('.sq-n text').map((e) => +e.textContent), dica = () => q('.sq-dica').textContent;
  const uma = (c) => c.querySelector('.sq-cels').getBoundingClientRect().height < 50;
  FrettaAPI.openTab({ tab: 'arp', chord: 'C7M' }); await __espera(500); q('[data-f=cad]').click(); await __espera(50); const antes = [...document.querySelectorAll('#neck .pos')].map((e) => e.getAttribute('class') + e.textContent).join('|');
  r.cifras = cif() === 'Dm7 G7 C7M' && rot() === 'II V I' && qa('.sq-fn text').map((e) => e.textContent).join('') === 'SDT' || cif() + rot(); r.controles = ve(q('.sq-regs')) && ve(q('.sq-sob')) && ve(q('.sq-cic')) && !ve(q('.sq-cor:not(.sq-regs)')) && !ve(q('.sq-perc')) && !ve(q('.sq-lig')) && uma(document.getElementById('a-seq'));
  q('.sq-regs [data-s="3"]').click(); r.regiao = casas().every((f) => f >= 7 && f <= 11) && q('.sq-regs [aria-pressed=true]').textContent === '7–11'; document.getElementById('g-apos').children[1].click(); await __espera(50); r.regua = q('.sq-regs [aria-pressed=true]').textContent === '2–6' && casas().every((f) => f >= 2 && f <= 6);
  document.getElementById('g-apos').children[0].click(); await __espera(50); q('.sq-sob').click(); r.sobreposto = cif() === 'Dm7 G7 C7M' && rot() === 'arpejo F7M arpejo Bm7(b5) arpejo Em7' || rot(); r.semTonica = !qa('.sq-n title').slice(0, 8).some((e) => /^(D|Grau R),/.test(e.textContent)) && /entra a 9ª/.test(dica());
  q('.sq-play').click(); await __espera(500); const a = aceso(); r.acende = a.length > 5 && !!document.querySelector('.sq-anel'); q('.sq-play').click(); await __espera(50); r.volta = [...document.querySelectorAll('#neck .pos')].map((e) => e.getAttribute('class') + e.textContent).join('|') === antes;
  q('.sq-sob').click(); clica(qa('.sq-cb')[1]); await __espera(50); r.cifra = q('.sq-acb b').textContent === 'G7' && aceso().length >= 4 && aceso().every((k) => { const [s, f] = k.split('-').map(Number); return [7, 11, 2, 5].includes(({ 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }[s] + f) % 12); }); q('.sq-acb .sai').click();
  for (const [v, n] of [['2', 24], ['3', 36], ['4', 48]]) { const s = q('.sq-rit'); s.value = v; s.dispatchEvent(new Event('change')); r['compasso' + v] = casas().length === n && qa('.sq-cif').length === 3; } q('.sq-rit').value = '2'; q('.sq-rit').dispatchEvent(new Event('change'));
  FrettaAPI.openTab({ tab: 'arp', chord: 'A7' }); await __espera(100); r.naoMaior = cif() === 'Bm7 E7 A7M' && /O estudo está em A maior/.test(dica()); FrettaAPI.openTab({ tab: 'arp', chord: 'Eb7M' }); await __espera(100); r.bemol = cif() === 'Fm7 Bb7 Eb7M' || cif();
  /* ciclo: muda o acorde da tela junto com a música e volta ao desligar */
  FrettaAPI.openTab({ tab: 'arp', chord: 'C7M' }); await __espera(100); q('.sq-cic').click(); await __espera(50); r.ciclo = cif().startsWith('Dm7 G7 C7M Gm7 C7 F7M Cm7 F7 Bb7M') && qa('.sq-cif').length === 36 && ve(q('.sq-roda')) || cif(); clica(qa('.sq-n')[24]); await __espera(400); r.cicloTela = document.getElementById('a-tq').textContent.includes('F7M') && q('.sq-meio b').textContent === 'F' && !!q('.sq-cur.on') || document.getElementById('a-tq').textContent; [...qa('.sq-roda button')].find((b) => b.textContent === 'A').click(); await __espera(300); r.roda = document.getElementById('a-tq').textContent.includes('A7M') && !!q('.sq-cur.on'); q('.sq-play').click(); q('.sq-cic').click(); await __espera(100); r.cicloVolta = cif() === 'Dm7 G7 C7M' && document.getElementById('a-tq').textContent.includes('C7M'); q('[data-f=inv]').click(); r.micro = qa('.sq-cif').length === 4 && !ve(q('.sq-cic')) && !ve(q('.sq-regs'));
  /* Escalas em tela larga: os três níveis numa linha, e a barra de rolagem não corta a última nota */
  /* o navegador de teste esconde a barra: uma borda ocupa o mesmo lugar */ const st = document.createElement('style'); st.textContent = '.sq-rol{box-sizing:border-box;border-right:14px solid transparent}'; document.head.appendChild(st);
  FrettaAPI.openTab({ tab: 'scales', root: 'G', scale: 'maj' }); await __espera(500); const S = document.getElementById('s-seq'); S.querySelector('[data-f=ordem]').click(); S.querySelector('.sq-cic').click(); await __espera(300); const o = S.querySelector('.sq-rol'); r.umaLinha = uma(S); r.barra = o.offsetWidth - o.clientWidth === 14 || 'sem barra no teste'; r.semCorte = o.scrollWidth <= o.clientWidth || [o.scrollWidth, o.clientWidth]; return r;
});
Object.keys(rc).forEach((k) => ok('II-V-I na tela: ' + k, rc[k] === true, rc[k]));
/* II-V-I menor na tela: cifras e grafia nos 12 tons (tabela feita à mão), sobreposto, modo e ciclo */
const MENOR = { C: 'Dm7(b5) G7 Cm7 Fm7 Bdim7 Eb7M', 'C#': 'D#m7(b5) G#7 C#m7 F#m7 Cdim7 E7M', D: 'Em7(b5) A7 Dm7 Gm7 C#dim7 F7M', Eb: 'Fm7(b5) Bb7 Ebm7 Abm7 Ddim7 Gb7M', E: 'F#m7(b5) B7 Em7 Am7 D#dim7 G7M', F: 'Gm7(b5) C7 Fm7 Bbm7 Edim7 Ab7M', 'F#': 'G#m7(b5) C#7 F#m7 Bm7 Fdim7 A7M', G: 'Am7(b5) D7 Gm7 Cm7 F#dim7 Bb7M', 'G#': 'A#m7(b5) D#7 G#m7 C#m7 Gdim7 B7M', A: 'Bm7(b5) E7 Am7 Dm7 G#dim7 C7M', Bb: 'Cm7(b5) F7 Bbm7 Ebm7 Adim7 Db7M', B: 'C#m7(b5) F#7 Bm7 Em7 A#dim7 D7M' };
const mn = await abre({ viewport: { width: 1440, height: 900 } }), rm = await mn.evaluate(async (MENOR) => {
  const q = (s) => document.querySelector('#a-seq ' + s), qa = (s) => [...document.querySelectorAll('#a-seq ' + s)], r = {}, ve = (e) => !!e && e.getClientRects().length > 0, cif = () => qa('.sq-cif').map((e) => e.textContent).join(' '), rot = () => qa('.sq-pn[text-anchor=middle]').map((e) => e.textContent).join(' '), dica = () => q('.sq-dica').textContent, tela = () => document.getElementById('a-tq').textContent, modo = () => q('.sq-modo [aria-pressed=true]').textContent, casas = () => qa('.sq-n text').map((e) => +e.textContent), nomes = () => qa('.sq-n title').map((e) => e.textContent.split(',')[0]), cl = (s) => q(s).click();
  FrettaAPI.openTab({ tab: 'arp', chord: 'Am7' }); await __espera(500); r.soNoEstudo = !ve(q('.sq-modo')); cl('[data-f=cad]'); await __espera(50);
  r.cifras = cif() === 'Bm7(b5) E7 Am7' && rot() === 'II V I' && modo() === 'Menor' || cif() + rot(); r.dica = /O G#, 3ª de E7, vem da menor harmônica/.test(dica()) && !/O estudo está em/.test(dica()) || dica();
  const ruim = []; for (const t in MENOR) { const e = MENOR[t].split(' '); FrettaAPI.openTab({ tab: 'arp', chord: t + 'm7' }); await __espera(60); const a = cif(); cl('.sq-sob'); const b = rot().replace(/arpejo /g, ''); cl('.sq-sob'); if (a !== e.slice(0, 3).join(' ') || b !== e.slice(3).join(' ')) ruim.push([t, a, b]); } r.tons = !ruim.length || ruim;
  FrettaAPI.openTab({ tab: 'arp', chord: 'C7M' }); await __espera(100); r.maior = modo() === 'Maior' && cif() === 'Dm7 G7 C7M'; cl('.sq-regs [data-s="2"]'); const reg = q('.sq-regs [aria-pressed=true]').textContent; cl('.sq-modo [data-m=true]'); await __espera(100);
  r.troca = cif() === 'Dm7(b5) G7 Cm7' && tela().includes('Cm7') && modo() === 'Menor' || cif() + tela(); r.regiaoFica = q('.sq-regs [aria-pressed=true]').textContent === reg && casas().every((f) => f >= +reg.split('–')[0] && f <= +reg.split('–')[1]); cl('.sq-modo [data-m=false]'); await __espera(100); r.volta = cif() === 'Dm7 G7 C7M' && tela().includes('C7M');
  FrettaAPI.openTab({ tab: 'arp', chord: 'Am7(b5)' }); await __espera(100); r.outroMenor = cif() === 'Bm7(b5) E7 Am7' && /O estudo está em A menor/.test(dica()) || cif() + dica();
  FrettaAPI.openTab({ tab: 'arp', chord: 'Am7' }); await __espera(100); cl('.sq-sob'); await __espera(50); r.b9 = nomes().slice(8, 16).every((n) => ['G#', 'B', 'D', 'F', 'Grau 3', 'Grau 5', 'Grau b7', 'Grau b9'].includes(n)) && /menor em Bm7\(b5\) e E7/.test(dica()) || [nomes(), dica()]; cl('.sq-sob');
  cl('.sq-play'); await __espera(400); cl('.sq-modo [data-m=false]'); await __espera(400); r.trocaTocando = !!q('.sq-cur.on') && cif() === 'Bm7 E7 A7M'; cl('.sq-modo [data-m=true]'); await __espera(200); cl('.sq-play');
  cl('.sq-cic'); await __espera(100); r.ciclo = cif().startsWith('Bm7(b5) E7 Am7 Em7(b5) A7 Dm7 Am7(b5) D7 Gm7') && qa('.sq-cif').length === 36 || cif(); cl('.sq-cic'); r.sobra = document.documentElement.scrollWidth <= innerWidth; return r;
}, MENOR);
Object.keys(rm).forEach((k) => ok('II-V-I menor: ' + k, rm[k] === true, rm[k]));
for (const [larg, alt_] of [[1632, 900], [1440, 900], [1280, 800], [980, 800]]) for (const escuro of [false, true]) {
  const n = await abre({ viewport: { width: larg, height: alt_ } }), v = await n.evaluate(async (escuro) => {
    const q = (s) => document.querySelector('#a-seq ' + s); if (escuro) document.getElementById('btn-theme').click(); FrettaAPI.openTab({ tab: 'arp', chord: 'Am7' }); await __espera(700); q('[data-f=cad]').click(); q('.sq-sob').click(); q('.sq-play').click(); await __espera(2600);
    return { fim: Math.round(q('.sq-rol').getBoundingClientRect().bottom - innerHeight), sobra: document.documentElement.scrollWidth - innerWidth, linha2: Math.round(q('.sq-l2').getBoundingClientRect().height), play: Math.abs(q('.sq-play').getBoundingClientRect().right - q('.sq-l1').getBoundingClientRect().right) < 2 };
  }, escuro);
  ok(`II-V-I menor ${larg} ${escuro ? 'escuro' : 'claro'}: braço e tablatura juntos`, v.fim <= 0 && v.sobra <= 0 && (larg < 1280 || v.play && v.linha2 < 60), v); if (process.env.FOTO) await n.screenshot({ path: `${process.env.FOTO}/menor-${larg}-${escuro ? 'escuro' : 'claro'}.png` }); await n.context().close();
}
/* micro arpejos em 2 cordas, no motor: 12 tons, 4 tríades, 5 pares */
{
  const PAR = [[6, 5], [5, 4], [4, 3], [3, 2], [2, 1]], ruim = []; let n = 0, faltam = 0;
  for (const iv of [[0, 4, 7], [0, 3, 7], [0, 3, 6], [0, 4, 8]]) for (let raiz = 0; raiz < 12; raiz++) {
    const ds = PAR.map((par) => M.duplas(raiz, iv, par, 15)), ch = iv.join('') + ' ' + raiz;
    ds.forEach((l, i) => { const inv = new Set(l.map((v) => v.inv)).size; if (inv < 3) { faltam++; if (i !== 3 || inv < 2) ruim.push([ch, PAR[i], 'inversões', inv]); }
      l.forEach((v, k) => { n++; const a = v.notas.map(alt), fs = v.notas.map((x) => x.f), cs = v.notas.map((x) => x.s), pcs = a.map((x) => (x - raiz + 120) % 12), [g, d] = PAR[i];
        if (pcs.join() !== [0, 1, 2].map((j) => iv[(v.inv + j) % 3]).join() || !(a[0] < a[1] && a[1] < a[2] && a[2] - a[0] < 12)) ruim.push([ch, PAR[i], 'notas', pcs]);
        if (![[g, g, d], [g, d, d]].some((x) => x.join() === cs.join()) || fs.some((f) => f < 0 || f > 15) || Math.max(...fs) - Math.min(...fs) > (i === 3 ? 5 : 4)) ruim.push([ch, PAR[i], 'digitação', cs, fs]);
        if (k && (v.inv !== (l[k - 1].inv + 1) % 3 || v.notas[0].f <= l[k - 1].notas[0].f)) ruim.push([ch, PAR[i], 'pulou inversão']); }); });
    const dg = M.diagonais(ds); if (dg.length < 2) ruim.push([ch, 'diagonais', dg.length]);
    dg.forEach((l) => l.forEach((v, k) => { if (k && v.notas.some((x, j) => alt(x) !== alt(l[k - 1].notas[j]) + 12 || x.s !== l[k - 1].notas[j].s - 2)) ruim.push([ch, 'oitava']); }));
    /* pelas cordas, vai e volta: uma diagonal sobe, a outra desce, e as notas ligadas ficam sempre dentro da mesma forma */
    for (const dir of 'adu') { const s = M.liga(M.pelasCordas(c('dpar'), dg, dir)); s.forEach((N, k) => { const A = s[k - 1]; if (!!N.l !== !!(A && A.v === N.v && A.n.s === N.n.s) || N.l && (N.l === 'H') !== N.n.f > A.n.f) ruim.push([ch, dir, 'ligado', k]); if (dir !== 'u' && A && A.g === N.g && (alt(N.n) > alt(A.n)) !== (dir === 'a')) ruim.push([ch, dir, 'sentido', k]); }); }
  }
  ok(`2 cordas: ${n} formas só com a tríade, na ordem, ao alcance da mão, e a oitava certa entre os pares`, !ruim.length, [ruim.length, ...ruim.slice(0, 6)]);
}
const dp = await abre({ viewport: { width: 1440, height: 900 } }), rd = await dp.evaluate(async () => {
  const q = (s) => document.querySelector('#a-seq ' + s), qa = (s) => [...document.querySelectorAll('#a-seq ' + s)], cl = (s) => q(s).click(), ve = (e) => !!e && e.getClientRects().length > 0, r = {}, cif = () => qa('.sq-cif').map((e) => e.textContent).join(' '), nums = () => qa('.sq-n text').map((e) => e.textContent).join(' '), hp = () => qa('.sq-hp').map((e) => e.textContent).join(''), dica = () => q('.sq-dica').textContent, cordas = () => [...new Set(qa('.sq-n title').map((e) => +/corda (\d)/.exec(e.textContent)[1]))].sort().join(' ');
  const foto = () => [...document.querySelectorAll('#neck .pos')].map((e) => e.getAttribute('class') + e.textContent).join('|'), aceso = () => [...document.querySelectorAll('#neck .pos.ac')].map((e) => e.dataset.k).sort().join(' '), clica = (e) => e.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  FrettaAPI.openTab({ tab: 'arp', chord: 'C7M' }); await __espera(500); const antes = foto(); cl('[data-f=duo]'); await __espera(50);
  r.controles = ve(q('.sq-pares')) && ve(q('.sq-lig')) && ['.sq-cor:not(.sq-pares)', '.sq-regs', '.sq-sob', '.sq-cic', '.sq-perc', '.sq-ger'].every((s) => !ve(q(s))); r.abre = cordas() === '1 2' && nums() === '1 5 3 5 8 8 8 8 12' && cif() === 'C C/E C/G' || nums() + ' ' + cif(); r.setima = /A 7ª do C7M fica de fora/.test(dica());
  cl('.sq-pares [data-s="0"]'); await __espera(50); r.par = cordas() === '5 6' && nums().startsWith('0 3 3 3 3 7 8 12 10') || nums();
  cl('.sq-lig'); await __espera(50); r.ligados = hp() === 'HHHH' && /mudar de forma/.test(dica()) && /Hammer-on/.test(q('.sq-lg').textContent) || hp(); cl('[data-d=d]'); await __espera(50); r.puxa = /^P+$/.test(hp()) || hp(); cl('[data-d=a]');
  cl('.sq-play'); await __espera(500); const f1 = aceso(); r.acende = f1.split(' ').length === 3 && !!q('.sq-cur.on'); await __espera(900); r.muda = aceso() !== f1 && aceso().split(' ').length === 3; cl('.sq-play'); await __espera(50); r.para = foto() === antes;
  /* pelas cordas: os três pares, sem seletor, e a cifra abre a forma daquele par */
  cl('[data-i=dpar]'); await __espera(50); r.pares = !ve(q('.sq-pares')) && cordas() === '1 2 3 4 5 6' && nums().startsWith('0 3 3 2 5 5 5 8 8') || nums(); r.fim = /só cabe em dois pares/.test(dica()); clica(qa('.sq-cb')[2]); await __espera(50); r.cifra = aceso() === '1-8 2-5 2-8' && q('.sq-acb small').textContent === '3 de 8' || aceso(); q('.sq-acb .sai').click(); r.cifraFecha = foto() === antes;
  cl('[data-d=u]'); await __espera(50); r.vaivem = qa('.sq-cif').length === 11 || qa('.sq-cif').length; cl('[data-d=a]'); cl('[data-i=d123]');
  /* o ligado não vaza para os outros estudos, e o par que não tem as três inversões avisa */
  cl('.sq-pares [data-s="3"]'); FrettaAPI.openTab({ tab: 'arp', chord: 'B' }); await __espera(200); r.avisa = /passa da casa 15/.test(dica()) && qa('.sq-cif').length >= 2; FrettaAPI.openTab({ tab: 'arp', chord: 'C7M' }); await __espera(200); cl('[data-f=inv]'); await __espera(50); r.semVazar = !ve(q('.sq-lig')) && !hp() && !ve(q('.sq-pares')); cl('[data-f=duo]'); const g = JSON.parse(localStorage.getItem('fretta.seq.arp')); r.guarda = g.fam === 'duo' && g.par === 3 && g.lig === true || g; return r;
});
Object.keys(rd).forEach((k) => ok('2 cordas na tela: ' + k, rd[k] === true, rd[k]));
for (const [larg, alt_] of [[1632, 900], [1440, 900], [1280, 800], [1240, 800], [980, 800]]) for (const escuro of [false, true]) {
  const n = await abre({ viewport: { width: larg, height: alt_ } }), v = await n.evaluate(async (escuro) => {
    const q = (s) => document.querySelector('#a-seq ' + s), y = (e) => { const b = e.getBoundingClientRect(); return b.top + b.height / 2; }; if (escuro) document.getElementById('btn-theme').click(); FrettaAPI.openTab({ tab: 'arp', chord: 'C7M' }); await __espera(700); q('[data-f=duo]').click(); q('.sq-lig').click(); q('.sq-play').click(); await __espera(1600);
    const linha = () => Math.abs(y(q('.sq-fam button')) - y(q('.sq-play'))) < 4, duo = linha(), fim = Math.round(q('.sq-rol').getBoundingClientRect().bottom - innerHeight); q('[data-f=cad]').click(); await __espera(50); const cad = linha(); q('[data-f=duo]').click(); q('[data-i=dpar]').click(); await __espera(50); const dir = Math.abs(q('.sq-play').getBoundingClientRect().right - q('.sq-l1').getBoundingClientRect().right) < 2; q('[data-i=d123]').click(); await __espera(900); return { linha: duo && cad, dir, fim, sobra: document.documentElement.scrollWidth - innerWidth };
  }, escuro);
  ok(`2 cordas ${larg} ${escuro ? 'escuro' : 'claro'}: braço e tablatura juntos, controles numa linha`, v.fim <= 0 && v.sobra <= 0 && v.dir && (larg < 1240 || v.linha), v);
  if (process.env.FOTO) { await n.screenshot({ path: `${process.env.FOTO}/duo-${larg}-${escuro ? 'escuro' : 'claro'}.png` }); if (larg === 1440) { await n.evaluate(async () => { document.querySelector('#a-seq [data-i=dpar]').click(); await __espera(900); }); await n.screenshot({ path: `${process.env.FOTO}/par-${larg}-${escuro ? 'escuro' : 'claro'}.png` }); } }
  await n.context().close();
}
/* os três níveis se distinguem pela cor, com nome legível, no claro e no escuro */
const nv = await abre({ viewport: { width: 1440, height: 900 } }), cores = await nv.evaluate(async () => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), px = (...cs) => { cv.clearRect(0, 0, 1, 1); cs.forEach((c) => { cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); }); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); }, lum = (v) => v.map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }).reduce((s, x, i) => s + x * [.2126, .7152, .0722][i], 0), out = [];
  for (const base of ['#e9ebf0', '#1c1d22']) { if (base === '#1c1d22') document.getElementById('btn-theme').click();
    for (const [aba, id, fam] of [['scales', 's-seq', 'onda'], ['arp', 'a-seq']]) { FrettaAPI.openTab(fam ? { tab: aba, root: 'C', scale: 'maj' } : { tab: aba, chord: 'C7M' }); await __espera(600); const c = document.getElementById(id); if (fam) c.querySelector('[data-f=' + fam + ']').click(); await __espera(300);
      const l = [...c.querySelectorAll('.sq-nv')].map((e) => { const f = px(base, getComputedStyle(e).backgroundColor), a = lum(f), b = lum(px(getComputedStyle(e.querySelector('.sq-nvt')).color)); return { f: f.join(), k: (Math.max(a, b) + .05) / (Math.min(a, b) + .05) }; });
      out.push({ aba, base, cores: new Set(l.map((x) => x.f)).size, k: Math.min(...l.map((x) => x.k)), linha: c.querySelector('.sq-cels').getBoundingClientRect().height < 50 }); } }
  return out;
});
cores.forEach((x) => ok(`níveis em ${x.aba}, fundo ${x.base}: três cores, contraste ${x.k.toFixed(1)}, uma linha`, x.cores === 3 && x.k >= 4.5 && x.linha, x));
const m = await abre({ viewport: { width: 390, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }); ok('celular: não aparece, e Arpejos continua igual', await m.evaluate(async () => { FrettaAPI.openTab({ tab: 'arp', chord: 'C7M' }); await __espera(500); return !document.getElementById('a-seq').offsetHeight && document.querySelectorAll('#neck .pos.sel').length > 0; }));
if (falhas) process.exitCode = 1; await fecha();
