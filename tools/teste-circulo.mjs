/* Círculo de quintas (Progressões): abre pelo botão Tom, muda o tom, fecha; computador e celular. */
import { abre, fecha } from './app-simulado.mjs';
import fs from 'fs';
let falhas = 0; const fotos = process.env.FOTOS; if (fotos) fs.mkdirSync('_tmpfoto', { recursive: true });
for (const [n, w, escuro] of [['computador claro', 1440, false], ['computador escuro', 1440, true], ['celular claro', 390, false], ['celular escuro', 390, true]]) {
  const p = await abre(w < 500 ? { viewport: { width: w, height: 812 }, hasTouch: true, isMobile: true, semMidi: true } : { viewport: { width: w, height: 900 } });
  const r = await p.evaluate(async (dk) => {
    const $ = (i) => document.getElementById(i), q = (s) => document.querySelector(s), r = {};
    if (dk) $('btn-theme').click(); FrettaAPI.openTab({ tab: 'prog' }); await __espera(500);
    r.fileira = getComputedStyle($('g-proot')).display === 'none' && !$('cq-bt-pop'); $('cq-bt').click(); await __espera(200);
    const nomes = () => [...document.querySelectorAll('.cq-s text.on')].map((e) => e.textContent).sort().join();
    const cartoes = () => [...document.querySelectorAll('#p-cards .cn')].map((e) => e.textContent.trim().replace('m7(b5)', 'ø')).sort().join();
    r.abre = !!$('cq-bt-pop') && nomes() === cartoes() && document.querySelectorAll('.cq-s path.f').length === 24 && document.querySelectorAll('.cq-s path.campo').length === 6;
    const rc = $('cq-bt-pop').getBoundingClientRect(); r.cabe = rc.left >= 0 && rc.right <= innerWidth + 1 && (innerWidth > 720 || rc.top >= 0);
    q('.cq-s [data-f="0-2"]').dispatchEvent(new MouseEvent('click', { bubbles: true })); await __espera(300);
    r.tom = q('#g-proot [aria-pressed="true"]').textContent === 'D' && q('#cq-bt b').textContent === 'D' && nomes() === cartoes() && !!$('cq-bt-pop');
    FrettaAPI.openTab({ tab: 'prog', root: 'A' }); q('#g-pid [data-id="min251"]').click(); await __espera(400); if (!$('cq-bt-pop')) { $('cq-bt').click(); await __espera(200); }
    r.menor = q('#cq-bt b').textContent === 'Am' && nomes() === cartoes() && /menor/.test(q('.cq-h h3').textContent);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); r.esc = !$('cq-bt-pop');
    $('cq-bt').click(); FrettaAPI.openTab({ tab: 'chords' }); await __espera(300); r.troca = !$('cq-bt-pop') && !q('.cq-veu');
    FrettaAPI.openTab({ tab: 'cad' }); await __espera(600); $('cq-cad').click(); await __espera(300);
    const acesos = () => [...document.querySelectorAll('#cq-cad-pop text.on')].map((e) => e.textContent).sort().join(), seq = () => [...new Set([...document.querySelectorAll('#cad-board .cs strong')].map((e) => e.textContent.trim().split('/')[0].replace('m7(b5)', 'ø')).filter((n) => n !== '%'))].sort().join();
    r.cad = getComputedStyle($('g-cadkey')).display === 'none' && !!$('cq-cad-pop') && acesos() === seq() && !document.querySelector('#cq-cad-pop .num');
    q('#cq-cad-pop [data-f="0-2"]').dispatchEvent(new MouseEvent('click', { bubbles: true })); await __espera(500);
    r.cadTom = q('#g-cadkey [aria-pressed="true"]').textContent === 'D' && /^D/.test(q('#cq-cad b').textContent) && acesos() === seq();
    $('cad-play').click(); await __espera(900); r.cadToca = !!q('#cq-cad-pop path.tocando'); $('cad-play').click(); await __espera(200);
    FrettaAPI.openTab({ tab: 'cad' }); await __espera(300); await FrettaAPI.setChords(['C', 'Am7', 'D7', 'G7', 'Fm', 'Db7', 'Bb', 'C'], { key: 0 }); await __espera(600); if (!$('cq-cad-pop')) $('cq-cad').click(); await __espera(300);
    const diz = async (nome) => { const tx = [...document.querySelectorAll('#cq-cad-pop text.on')].find((e) => e.textContent === nome); if (!tx) return 'sem ' + nome; const f = tx.previousElementSibling && document.querySelectorAll('#cq-cad-pop path.f.on'); const alvo = [...f].find((p) => p.getAttribute('aria-label').startsWith(nome + ':')); alvo.dispatchEvent(new MouseEvent('click', { bubbles: true })); await __espera(120); return [...q('#cq-cad-pop .cq-exp').children].map((e) => e.textContent).join(' ') + (q('#cq-cad-pop .rota') ? ' →' : ''); };
    const ex = []; for (const n of ['C', 'Am7', 'D7', 'G7', 'Fm', 'Db7', 'Bb']) ex.push(await diz(n)); r.frases = ex;
    r.porque = /casa/.test(ex[0]) && /relativo menor/.test(ex[1]) && /V de G7\..*Resolveu: em seguida vem G7\. →$/.test(ex[2]) && /É o V:.*Surpresa: em seguida vem Fm\. →$/.test(ex[3]) && /Empréstimo de Cm/.test(ex[4]) && /trítono.*para C\..*Surpresa: em seguida vem Bb\. →$/.test(ex[5]) && /Empréstimo/.test(ex[6]) && q('#g-cadkey [aria-pressed="true"]').textContent === 'C';
    FrettaAPI.openTab({ tab: 'prog' }); await __espera(400); r.cadSai = !$('cq-cad-pop'); return r;
  }, escuro);
  if (fotos) { await p.evaluate(async () => { FrettaAPI.openTab({ tab: 'cad' }); await __espera(500); FrettaAPI.setChords(['C', 'Am7', 'D7', 'G7', 'Fm', 'Em', 'F', 'G'], { key: 0 }); await __espera(500); document.getElementById('cq-cad').click(); await __espera(300); [...document.querySelectorAll('#cq-cad-pop path.f.on')].find((p) => p.getAttribute('aria-label').startsWith('D7:')).dispatchEvent(new MouseEvent('click', { bubbles: true })); await __espera(400); }); await p.screenshot({ path: `_tmpfoto/cad-${w}-${escuro ? 'e' : 'c'}.png` }); }
  if (n === 'computador claro') console.log(r.frases.join('\n'));
  delete r.frases; const ruins = Object.keys(r).filter((k) => !r[k]); console.log(n, ruins.length ? 'REPROVOU ' + ruins.join() : 'ok'); falhas += ruins.length;
}
await fecha(); console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo'); process.exit(falhas ? 1 : 0);
