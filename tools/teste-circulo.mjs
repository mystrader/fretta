/* Círculo de quintas (Progressões): abre pelo botão Tom, muda o tom, fecha; computador e celular. */
import { abre, fecha } from './app-simulado.mjs';
import fs from 'fs';
let falhas = 0; const fotos = process.env.FOTOS; if (fotos) fs.mkdirSync('_tmpfoto', { recursive: true });
for (const [n, w, escuro] of [['computador claro', 1440, false], ['computador escuro', 1440, true], ['celular claro', 390, false], ['celular escuro', 390, true]]) {
  const p = await abre(w < 500 ? { viewport: { width: w, height: 812 }, hasTouch: true, isMobile: true, semMidi: true } : { viewport: { width: w, height: 900 } });
  const r = await p.evaluate(async (dk) => {
    const $ = (i) => document.getElementById(i), q = (s) => document.querySelector(s), r = {};
    if (dk) $('btn-theme').click(); FrettaAPI.openTab({ tab: 'prog' }); await __espera(500);
    r.fileira = getComputedStyle($('g-proot')).display === 'none' && !$('cq-pop'); $('cq-bt').click(); await __espera(200);
    const nomes = () => [...document.querySelectorAll('.cq-s text.on')].map((e) => e.textContent).sort().join();
    const cartoes = () => [...document.querySelectorAll('#p-cards .cn')].map((e) => e.textContent.trim().replace('m7(b5)', 'ø')).sort().join();
    r.abre = !!$('cq-pop') && nomes() === cartoes() && document.querySelectorAll('.cq-s path.f').length === 24 && document.querySelectorAll('.cq-s path.campo').length === 6;
    const rc = $('cq-pop').getBoundingClientRect(); r.cabe = rc.left >= 0 && rc.right <= innerWidth + 1 && (innerWidth > 720 || rc.top >= 0);
    q('.cq-s [data-f="0-1"]').dispatchEvent(new MouseEvent('click', { bubbles: true })); await __espera(300);
    r.tom = q('#g-proot [aria-pressed="true"]').textContent === 'G' && q('#cq-bt b').textContent === 'G' && nomes() === cartoes() && !!$('cq-pop');
    FrettaAPI.openTab({ tab: 'prog', root: 'A' }); q('#g-pid [data-id="min251"]').click(); await __espera(400); if (!$('cq-pop')) { $('cq-bt').click(); await __espera(200); }
    r.menor = q('#cq-bt b').textContent === 'Am' && nomes() === cartoes() && /menor/.test(q('.cq-h h3').textContent);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); r.esc = !$('cq-pop');
    $('cq-bt').click(); FrettaAPI.openTab({ tab: 'chords' }); await __espera(300); r.troca = !$('cq-pop') && !q('.cq-veu');
    FrettaAPI.openTab({ tab: 'prog' }); await __espera(400); return r;
  }, escuro);
  if (fotos) { await p.evaluate(async () => { document.getElementById('cq-bt').click(); await __espera(500); }); await p.screenshot({ path: `_tmpfoto/cq-${w}-${escuro ? 'e' : 'c'}.png` }); }
  const ruins = Object.keys(r).filter((k) => !r[k]); console.log(n, ruins.length ? 'REPROVOU ' + ruins.join() : 'ok'); falhas += ruins.length;
}
await fecha(); console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo'); process.exit(falhas ? 1 : 0);
