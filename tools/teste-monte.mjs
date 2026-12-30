/* "Monte o acorde" (etapa 2B): escadas, cartões, frases, som e tela. FOTOS=<pasta> guarda as telas. */
import { createRequire } from 'node:module';
import { abre, conferir, fecha } from './app-simulado.mjs';

const M = createRequire(import.meta.url)('../app/js/modelo-caged.js');
const { QUALITY_BY_ID: Q, ESCADAS = [], escadaDe, novaNota, monteAcorde, textoSair, fraseMonte, vozDiferenca, instances, analyzeChordScale } = M;
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const passos = ESCADAS.flatMap((e) => e.slice(1).map((q, i) => [e[i], q]));

conferir('há 30 escadas', ESCADAS.length === 30, String(ESCADAS.length));
conferir('todo tipo, menos sus2 e 5, tem escada', igual(Object.keys(Q).filter((q) => !ESCADAS.some((e) => e.includes(q))).sort(), ['5', 'sus2']));
conferir('sus2 e 5 ficam sem escada', !escadaDe('sus2') && !escadaDe('5'));
conferir('escada padrão por tipo', igual(['maj', '7', 'min', 'dim', 'aug', '13'].map((q) => escadaDe(q)?.join(' ')), ['maj maj7 maj9', 'maj 7 9', 'min m7 m9', 'dim m7b5', 'aug 7#5', 'maj 7 13']));
conferir('tipo que já está na escada aberta mantém a escada', igual(escadaDe('7', ['maj', '7', '13']), ['maj', '7', '13']) && igual(escadaDe('maj', ['maj', '6', '69']), ['maj', '6', '69']));
conferir('a nota nova é uma só: 13ª no 13, 11ª no m11', novaNota('7', '13') === 9 && novaNota('m7', 'm11') === 5 && novaNota('7', '7b5') === 6 && novaNota('maj', 'maj7') === 11);

/* em Dó, forma por forma */
const ruins = [];
for (const [de, para] of passos) for (const b of instances(0, para)) {
  const a = instances(0, de).find((x) => x.shape === b.shape && Math.abs(x.base - b.base) === 0);
  const som = (x) => new Set(x.notes.map((n) => n.iv % 12));
  if (!som(b).has(novaNota(de, para))) ruins.push(`${de}>${para} ${b.shape}: nota nova não soa`);
  if (!a) continue;
  const sumiu = [...som(a)].filter((v) => !som(b).has(v) && v !== 7);
  if (sumiu.length) ruins.push(`${de}>${para} ${b.shape}: sumiu ${sumiu}`);
}
conferir('a nota nova soa e só a 5ª justa some', passos.length > 0 && !ruins.length, ruins.join('; '));

const semNova = [];
for (const [de, para] of passos) for (const b of instances(0, para)) {
  const nv = novaNota(de, para), a = instances(0, de).find((x) => x.shape === b.shape && x.base === b.base), um = vozDiferenca(b.notes, a && a.notes, de, para);
  const grave = [...b.notes].sort((x, y) => y.s - x.s)[0];
  const esperado = a && (para === '7b5' || grave.iv % 12 === nv) ? a.notes : b.notes.filter((n) => n.iv % 12 !== nv);
  if (!igual(um, esperado) || !um.length) semNova.push(`${de}>${para} ${b.shape}`);
}
conferir('ouvir a diferença: o 1º acorde é o 2º sem a nota nova', passos.length > 0 && !semNova.length, semNova.join('; '));

/* cartões */
const proibidas = [];
for (const [de, para] of passos) {
  const m = monteAcorde(0, para, de);
  for (const c of [...m.base, ...m.ext]) if (c.estado === 'sai' && !(c.iv === 0 || c.iv === 7 || (c.iv === 2 && ['13', 'm11', 'm13', 'maj13', '13#11'].includes(para)))) proibidas.push(`${para}:${c.label}`);
  if ([...m.base, ...m.ext].filter((c) => c.estado === 'nova').length !== 1) proibidas.push(`${para}: não há exatamente uma nova`);
}
conferir('"pode sair" nunca marca nota proibida e há uma nota nova por passo', passos.length > 0 && !proibidas.length, proibidas.join('; '));
const cartas = (r, q, de) => { const m = monteAcorde(r, q, de); return [...m.base, ...m.ext].map((c) => c.casa + ':' + c.estado).join(' '); };
conferir('tríade de Dó', cartas(0, 'maj') === '1:fica 3:fica 5:fica 7:cabe 9:cabe 11:evitar 13:cabe', cartas(0, 'maj'));
conferir('C7M', cartas(0, 'maj7', 'maj') === '1:sai 3:fica 5:sai 7:nova 9:cabe 11:evitar 13:cabe', cartas(0, 'maj7', 'maj'));
conferir('C13: 9ª pode sair', cartas(0, '13', '7') === '1:sai 3:fica 5:sai 7:fica 9:sai 11:evitar 13:nova', cartas(0, '13', '7'));
conferir('6ª ocupa a casa da 7ª', cartas(0, '6', 'maj').startsWith('1:sai 3:fica 5:sai 7:nova') && !cartas(0, '6', 'maj').includes('13:'), cartas(0, '6', 'maj'));
conferir('4ª suspensa ocupa a casa da 3ª', !cartas(0, '7sus4', 'sus4').includes('11:'), cartas(0, '7sus4', 'sus4'));

conferir('7(b9) em Fá mostra evitar no bloco', cartas(5, '7b9', '7').includes('11:evitar'), cartas(5, '7b9', '7'));
const onze = analyzeChordScale(5, '7b9', 'phrdom', false).rows.find((r) => r.semis === 5);
conferir('a análise marca a 11ª do 7(b9) no frígio dominante', onze.kind === 'avoid' && onze.avoidFrom === '3', JSON.stringify(onze));
const choques = [['7', 'phrdom'], ['7', 'mixb6'], ['7b13', 'mixb6'], ['maj7#5', 'ion5']].filter(([q, s]) => { const r = analyzeChordScale(0, q, s, false).rows.find((x) => x.semis === 5); return !(r.kind === 'avoid' && r.avoidFrom === '3'); });
conferir('a 11ª sobre a 3ª é evitar também em 7, 7(b13) e 7M(#5)', !choques.length, choques.join(' '));
conferir('blues sobre 7 e 7(#9) não muda', ['7', '7#9'].every((q) => analyzeChordScale(0, q, 'blues', false).rows.every((r) => r.kind !== 'avoid')));

/* textos */
conferir('todo passo tem frase', passos.length > 0 && passos.every(([a, b]) => fraseMonte(a, b, 'C')), passos.filter(([a, b]) => !fraseMonte?.(a, b, 'C')).join(' '));
conferir('a frase do dim7 segue a tônica', fraseMonte('dim', 'dim7', 'D').includes('D, D#dim7 e Em7'), fraseMonte('dim', 'dim7', 'D'));
conferir('faltou dedo: tríade', textoSair('maj') === 'Na tríade, as três notas ficam.');
conferir('faltou dedo: 9', textoSair('maj9') === 'Faltou dedo? Tire primeiro a tônica, se o baixo já toca essa nota. Depois, a 5ª. A 3ª, a 7ª e a 9ª ficam: são elas que dizem qual é o acorde.', textoSair('maj9'));
conferir('faltou dedo: 13 cita a 9ª como opcional', textoSair('13').includes('A 3ª, a 7ª e a 13ª ficam') && textoSair('13').endsWith('A 9ª também pode sair.'), textoSair('13'));
conferir('faltou dedo: sem 5ª justa não fala da 5ª', !textoSair('m7b5').includes('Depois'), textoSair('m7b5'));

/* tela */
for (const [nome, o] of [['computador', {}], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true }]]) {
  for (const tema of ['light', 'dark']) {
    const p = await abre(o), ev = (f, a) => p.evaluate(f, a);
    await ev((t) => { document.documentElement.dataset.theme = t; FrettaAPI.openTab({ tab: 'chords', chord: 'C' }); }, tema);
    const tela = () => ev(() => {
      const b = document.getElementById('mta'), vis = (e) => !!e && !e.hidden && e.offsetParent !== null, t = (s) => [...b.querySelectorAll(s)].map((e) => e.textContent);
      return { vis: vis(b), passos: t('.mta-p strong'), ativo: t('.mta-p[aria-pressed="true"] strong')[0], titulo: t('h4')[0], ouvir: vis(b.querySelector('.mta-ouvir')), nova: document.querySelectorAll('#neck .pos.sel.nova').length,
        cifra: document.getElementById('c-sfx').textContent, baixo: document.querySelector('#g-cbass [aria-pressed="true"]')?.textContent, larg: document.documentElement.scrollWidth,
        cx: [...b.querySelectorAll('.mta-p, .mta-frase, .mta-ouvir, .mta-notas')].map((e) => { const r = e.getBoundingClientRect(); return [e.className.split(' ').pop(), Math.round(r.top), Math.round(r.height), Math.round(r.right)]; }) };
    });
    const passo = (i) => p.locator('#mta .mta-p').nth(i).click();
    const foto = async (n) => { if (process.env.FOTOS) { await p.locator('#mta').scrollIntoViewIfNeeded(); await p.waitForTimeout(600); await p.screenshot({ path: `${process.env.FOTOS}/${nome}-${tema}-${n}.png`, fullPage: true }); } };
    const id = `${nome} ${tema}`;

    let t = await tela();
    conferir(`${id}: a tríade mostra a escada, sem o botão de ouvir`, t.vis && igual(t.passos, ['C', 'C7M', 'C7M(9)']) && t.ativo === 'C' && !t.ouvir && t.nova === 0, JSON.stringify(t));
    await passo(2); t = await tela();
    conferir(`${id}: clicar muda o tipo e acende a nota nova`, t.cifra === '7M(9)' && t.ativo === 'C7M(9)' && t.titulo === 'A nota nova é Ré, a 9ª' && t.nova > 0 && t.ouvir, JSON.stringify(t));
    conferir(`${id}: sem rolagem lateral`, t.larg <= (o.viewport?.width || 1280), String(t.larg));
    await foto('9');
    const caixa = (n) => t.cx.find((c) => c[0] === n);
    if (o.isMobile) conferir(`${id}: ordem escada, frase, notas`, caixa('mta-frase')[1] > t.cx[0][1] && caixa('mta-notas')[1] > caixa('mta-ouvir')[1], JSON.stringify(t.cx));
    else conferir(`${id}: cartões lado a lado com a mesma altura`, caixa('mta-frase')[1] === caixa('mta-notas')[1] && caixa('mta-frase')[2] === caixa('mta-notas')[2], JSON.stringify(t.cx));
    const bordas = await ev(() => [...document.querySelectorAll('#mta .mta-p[aria-pressed="false"]')].map((e) => parseFloat(getComputedStyle(e).borderTopWidth)));
    conferir(`${id}: passo inativo tem contorno de botão`, bordas.length > 0 && bordas.every((w) => w >= 1), JSON.stringify(bordas));
    await passo(0); t = await tela();
    conferir(`${id}: ao descer, os passos de cima continuam`, igual(t.passos, ['C', 'C7M', 'C7M(9)']) && t.ativo === 'C', JSON.stringify(t));

    await ev(() => { FrettaAPI.openTab({ tab: 'chords', chord: 'C/E' }); });
    await passo(1); await passo(2); t = await tela();
    conferir(`${id}: o baixo na 3ª se mantém`, t.baixo === '3ª' && t.cifra === '7M(9)/E', JSON.stringify(t));
    for (const q of ['Csus2', 'C5']) { await ev((c) => FrettaAPI.openTab({ tab: 'chords', chord: c }), q); t = await tela(); conferir(`${id}: ${q} esconde o bloco`, !t.vis); }

    /* som: dois acordes, o segundo com uma nota a mais; trocar de passo cancela o segundo */
    await ev(() => { FrettaAPI.openTab({ tab: 'chords', chord: 'C' }); });
    await passo(1);
    const n = await ev(async () => { const w = (ms) => new Promise((ok) => setTimeout(ok, ms)); __sons.length = 0; document.querySelector('#mta .mta-ouvir').click(); await w(600); const a = __sons.length; await w(1600); return [a, __sons.length - a]; });
    conferir(`${id}: ouvir a diferença toca os dois`, n[0] > 0 && n[1] > n[0], JSON.stringify(n));
    const c = await ev(async () => { const w = (ms) => new Promise((ok) => setTimeout(ok, ms)); document.querySelector('#mta .mta-ouvir').click(); await w(300); __sons.length = 0; document.querySelectorAll('#mta .mta-p')[2].click(); await w(2200); return __sons.filter((s) => !s.clique).length; });
    conferir(`${id}: trocar de passo interrompe o som`, c <= 1, String(c));
    await ev(() => FrettaAPI.openTab({ tab: 'chords', chord: 'F7b9' })); await foto('7b9');
    await p.context().close();
  }
}
/* aba Acordes: play verde com ícone, uma linha só acima de "Tônica" e nada tracejado em corda com × */
for (const [nome, o] of [['computador', {}], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true }]]) {
  const p = await abre(o);
  const r = await p.evaluate(() => {
    FrettaAPI.openTab({ tab: 'chords', chord: 'C7' });
    const b = document.getElementById('c-play'), e = getComputedStyle(b), linha = document.querySelector('#mta + .row'), ruins = [];
    for (const c of ['C7', 'C7M', 'Cm7', 'C9', 'C13', 'F7b9', 'Bm7b5']) {
      FrettaAPI.openTab({ tab: 'chords', chord: c });
      const mudas = [...document.querySelectorAll('text.mut')].map((x) => x.getAttribute('y'));
      for (const g of document.querySelectorAll('.pos.ghost')) if (mudas.includes(g.querySelector('.ring').getAttribute('cy'))) ruins.push(c);
    }
    return { vis: b.offsetParent !== null, texto: b.textContent, icone: !!b.querySelector('svg'), cor: e.backgroundColor, larg: b.getBoundingClientRect().width,
      rotulo: getComputedStyle(document.querySelector('#c-inst .ipl')).display, mta: getComputedStyle(document.getElementById('mta')).borderBottomWidth, linha: getComputedStyle(linha).borderTopWidth,
      ruins, ghosts: document.querySelectorAll('.pos.ghost').length, pag: document.documentElement.scrollWidth };
  });
  conferir(`${nome}: "Tocar acorde" é verde, com ícone e nome`, r.vis && r.icone && r.texto === 'Tocar acorde' && r.cor === 'rgb(31, 122, 69)' && r.larg > 100 && r.rotulo === 'none', JSON.stringify(r));
  conferir(`${nome}: uma linha só acima de "Tônica"`, r.mta === '1px' && r.linha === '0px', JSON.stringify(r));
  conferir(`${nome}: corda com × não tem nota tracejada`, !r.ruins.length, r.ruins.join(' '));
  conferir(`${nome}: sem rolagem lateral`, r.pag <= (o.viewport?.width || 1280), String(r.pag));
  await p.locator('#c-play').click(); await p.waitForTimeout(600);
  const tocando = await p.locator('#c-play').textContent();
  await p.locator('#c-play').click();
  const parado = await p.locator('#c-play').textContent();
  conferir(`${nome}: o botão toca e para`, tocando === 'Parar' && parado === 'Tocar acorde', tocando + ' / ' + parado);
  await p.context().close();
}
const p = await abre();
const cs = await p.evaluate(() => {
  FrettaAPI.openTab({ tab: 'cs', chord: 'F7b9' });
  const notas = [...document.querySelectorAll('#c-tones li.a .nt')].map((e) => e.textContent);
  FrettaAPI.setChords('F7b9 Bbm', { key: 'Bbm' });
  return { notas, sug: FrettaAPI.suggestScale(0) };
});
conferir('Acorde × escala: o Si bemol do F7(b9) aparece como evitar', cs.notas.includes('Bb'), JSON.stringify(cs.notas));
conferir('suggestScale sobre o F7(b9) continua respondendo', cs.sug.ok !== false, JSON.stringify(cs.sug).slice(0, 500));
await fecha();
