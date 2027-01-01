/* openTab: abre a seção pedida já no acorde ou na escala, sem tocar nem mudar a música. FOTOS=<pasta> guarda as telas. */
import { abre, conferir, fecha } from './app-simulado.mjs';
const ABAS = ['home', 'plan', 'chords', 'scales', 'prog', 'inv', 'arp', 'cs', 'dic', 'met', 'rit', 'dru', 'cad', 'ear', 'fun', 'nt', 'idf', 'cap', 'tun'];
/* pedido → botões que têm de ficar marcados na tela */
const ASSUNTOS = [
  [{ tab: 'chords', chord: 'G7' }, { 'g-root': '7', 'g-q': '7' }],
  [{ tab: 'chords', root: 'Ré' }, { 'g-root': '2', 'g-q': '7' }],
  [{ tab: 'scales', root: 'D', scale: 'dor' }, { 'g-sroot': '2', 'g-scale': 'dor' }],
  [{ tab: 'scales', root: 9, scale: 'Pentatônica menor' }, { 'g-sroot': '9', 'g-scale': 'pmin' }],
  [{ tab: 'scales', scale: 'mix' }, { 'g-sroot': '9', 'g-scale': 'mix' }],
  [{ tab: 'inv', chord: 'Dm7' }, { 'g-iroot': '2', 'g-iq': 'm7' }],
  [{ tab: 'arp', chord: 'Am7' }, { 'g-aroot': '9', 'g-aq': 'm7' }],
  [{ tab: 'cs', chord: 'G7', scale: 'mix' }, { 'g-kroot': '7', 'g-kq': '7' }],
  [{ tab: 'prog', root: 'Bb' }, { 'g-proot': '10' }]
];
const ERROS = [
  [{}, 'plan'], [{ tab: 'xyz' }, 'plan'], [{ tab: 'chords', chord: 'H7' }, 'H7'], [{ tab: 'chords', root: 'X' }, 'root'], [{ tab: 'chords', root: 'D', chord: 'G7' }, 'root'],
  [{ tab: 'scales', scale: 'nada' }, 'dor'], [{ tab: 'scales', scale: 'toString' }, 'dor'], [{ tab: 'scales', chord: 'G7' }, 'chord'], [{ tab: 'arp', chord: 'Csus4' }, 'm7b5'], [{ tab: 'inv', chord: 'C9' }, 'maj7'], [{ tab: 'cs', chord: 'C' }, 'maj7'],
  [{ tab: 'cs', chord: 'G7', scale: 'lyd' }, 'mix'], [{ tab: 'plan', root: 'C' }, 'root'], [{ tab: 'met', root: 'C' }, 'root'], [{ tab: 'train', chord: 'C' }, 'chord'], [{ tab: 'prog', scale: 'maj' }, 'scale']
];
for (const [nome, o] of [['computador', {}], ['celular', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, semMidi: true }]]) {
  const p = await abre(o), cel = nome === 'celular';
  const foto = async (n) => { if (process.env.FOTOS) { await p.waitForTimeout(600); await p.screenshot({ path: `${process.env.FOTOS}/${nome}-${n}.png` }); } };
  await p.evaluate(() => {
    window.__abre = (a) => FrettaAPI.openTab ? FrettaAPI.openTab(a) : { ok: false, error: 'openTab não existe' };
    window.__aba = () => document.body.dataset.tab;
    window.__musica = () => JSON.stringify([FrettaAPI.gridState(), FrettaAPI.chordsState()]);
    window.__marca = (id) => [...document.querySelectorAll('#' + id + ' .b[aria-pressed="true"]')].map((b) => b.dataset.id).filter((v, i, a) => a.indexOf(v) === i).join();
    window.__visivel = (e) => !!e && e.getClientRects().length > 0;
    window.__antes = __musica(); __sons.length = 0;
  });

  for (const t of ABAS) {
    const r = await p.evaluate(async (t) => {
      FrettaAPI.openPanel({ panel: 'mixer' }); window.scrollTo(0, 400); const x = __abre({ tab: t }); await __espera(150);
      return { x, aba: __aba(), painel: __visivel(document.getElementById('panel-' + t)), marcada: document.getElementById('tab-' + t).getAttribute('aria-selected'), janela: !!document.querySelector('.dr-box'), topo: scrollY, cabe: document.documentElement.scrollWidth <= innerWidth };
    }, t);
    conferir(`${nome}: abre ${t}, fecha a janela da Bateria e volta ao topo`, r.x.ok && r.x.tab === t && r.aba === t && r.painel && r.marcada === 'true' && !r.janela && r.topo === 0 && r.cabe, JSON.stringify(r));
  }
  for (const [a, quer] of ASSUNTOS) {
    const r = await p.evaluate(([a, ids]) => { const x = __abre(a); return { x, aba: __aba(), m: Object.fromEntries(ids.map((i) => [i, __marca(i)])) }; }, [a, Object.keys(quer)]);
    conferir(`${nome}: ${JSON.stringify(a)}`, r.x.ok && r.aba === a.tab && JSON.stringify(r.m) === JSON.stringify(quer), JSON.stringify(r));
    await foto(a.tab + '-' + (a.chord || a.scale || a.root));
  }
  const nomes = await p.evaluate(() => [__abre({ tab: 'cs', chord: 'G7', scale: 'mix' }), __abre({ tab: 'scales', root: 'Bb', scale: 'dor' }), __abre({ tab: 'plan' })]);
  conferir(`${nome}: o retorno diz o que ficou na tela`, nomes[0].chord === 'G7' && nomes[0].spoken === 'Sol com sétima' && nomes[0].scale === 'mix' && nomes[1].root === 'Si bemol' && nomes[1].name === 'Dórico' && !('chord' in nomes[2]), JSON.stringify(nomes));
  const cs = await p.evaluate(() => { __abre({ tab: 'cs', chord: 'G7', scale: 'lyddom' }); const a = document.getElementById('panel-cs').textContent; __abre({ tab: 'cs', chord: 'G7' }); return { lid: /lídio dominante/i.test(a), padrao: __abre({ tab: 'cs' }).scale }; });
  conferir(`${nome}: Acorde × escala aceita a escala, e sem ela mostra a primeira`, cs.lid && cs.padrao === 'mix', JSON.stringify(cs));
  const dic = await p.evaluate(() => { const x = __abre({ tab: 'dic', chord: 'Dm7' }); return { x, t: document.getElementById('dict-main').textContent.includes('Dm7') || !!document.querySelector('#dict-main [aria-label*="Dm7"]') }; });
  conferir(`${nome}: Dicionário no acorde`, dic.x.ok && dic.t, JSON.stringify(dic)); await foto('dic');

  await p.evaluate(() => __abre({ tab: 'chords', chord: 'G7' }));
  for (const [a, trecho] of ERROS) {
    const r = await p.evaluate((a) => { const x = __abre(a); return { x, aba: __aba(), m: __marca('g-root') + ' ' + __marca('g-q') }; }, a);
    conferir(`${nome}: recusa ${JSON.stringify(a)} sem sair do lugar`, r.x.ok === false && r.x.error.includes(trecho) && r.x.error !== 'openTab não existe' && r.aba === 'chords' && r.m === '7 7', JSON.stringify(r));
  }

  /* o menu fica aberto quando o pedido se repete, e some quando outra aba abre */
  const tr = await p.evaluate(async (cel) => {
    const menu = () => __visivel(document.querySelector(cel ? '.msheet' : '#tmenu')), r = {};
    r.x = __abre({ tab: 'train' }); await __espera(300); r.abriu = menu(); r.aba = __aba();
    const b = [...document.querySelectorAll(cel ? '.msheet [role="menuitem"]' : '#tmenu [role="menuitem"]')].at(-1)?.getBoundingClientRect(), s = document.querySelector(cel ? '.msheet' : '#tmenu').getBoundingClientRect(); r.naTela = !!b && b.top >= s.top && b.bottom <= Math.min(s.bottom, innerHeight);
    __abre({ tab: 'train' }); await __espera(300); r.segue = menu(); return r;
  }, cel);
  await foto('train');
  tr.fechou = await p.evaluate(async (cel) => { __abre({ tab: 'scales' }); await __espera(300); return !__visivel(document.querySelector(cel ? '.msheet' : '#tmenu')); }, cel);
  conferir(`${nome}: menu de treino`, tr.x.ok && tr.x.tab === 'train' && tr.abriu && tr.aba === 'chords' && tr.naTela && tr.segue && tr.fechou, JSON.stringify(tr));

  const cheio = await p.evaluate(async () => { FrettaNeckFull.enter(); await __espera(200); const r = { on: FrettaNeckFull.on() }; __abre({ tab: 'dic' }); await __espera(200); r.off = !FrettaNeckFull.on(); return r; });
  conferir(`${nome}: sai do braço em tela cheia`, cheio.on && cheio.off, JSON.stringify(cheio));
  const mus = await p.evaluate(() => { const r = { igual: __musica() === __antes, sons: __sons.length }; FrettaAPI.guarda('openTab'); FrettaAPI.openTab && FrettaAPI.openTab({ tab: 'plan' }); FrettaAPI.fecha('openTab'); r.undo = FrettaAPI.undo().error; return r; });
  conferir(`${nome}: não toca, não muda a música e não entra no desfazer`, mus.igual && mus.sons === 0 && mus.undo === 'nada para desfazer', JSON.stringify(mus));
}
await fecha();
