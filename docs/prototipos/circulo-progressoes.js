/* PROTÓTIPO (não entra no app): círculo de quintas como escolha de tom em Progressões.
   Uso: abrir Progressões e executar window.circuloProto('a') (sempre à vista) ou ('b') (atrás do botão Tom). */
window.circuloProto = function (modo) {
  var NS = 'http://www.w3.org/2000/svg', Q = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5], NM = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  var PT = ['Dó', 'Ré bemol', 'Ré', 'Mi bemol', 'Mi', 'Fá', 'Fá sustenido', 'Sol', 'Lá bemol', 'Lá', 'Si bemol', 'Si'];
  var COR = { fnT: '#0d7a68', fnS: '#955000', fnD: '#b0304c' };
  var bar = document.getElementById('p-bar'), seg = document.getElementById('g-proot');
  var css = document.createElement('style'); css.textContent =
    '.cq{--t:color-mix(in oklab,var(--pri) 13%,transparent);display:grid;justify-items:center;gap:6px}.cq svg{width:100%;max-width:300px;height:auto;display:block;overflow:visible;font-family:inherit}' +
    '.cq .f{fill:color-mix(in oklab,var(--ink) 5%,transparent);stroke:var(--bg,#fff);stroke-width:2;cursor:pointer}.cq .f:hover{fill:color-mix(in oklab,var(--ink) 11%,transparent)}.cq .f.campo{fill:var(--t)}' +
    '.cq text{fill:color-mix(in oklab,var(--ink) 58%,transparent);font-size:15px;font-weight:600;text-anchor:middle;dominant-baseline:central;pointer-events:none}.cq text.in{font-size:12.5px;font-weight:500}.cq text.campo{fill:var(--ink)}.cq text.on{fill:#fff;font-weight:700}' +
    '.cq-l{margin:0;font-size:12.5px;color:var(--muted);text-align:center}' +
    '#p-bar.cq-a{grid-template-columns:270px minmax(0,1fr) auto auto!important;grid-template-areas:none!important;align-items:center}#p-bar.cq-a>.cq{grid-column:1;grid-row:1/span 3}#p-bar.cq-a .cston{display:none}' +
    '.cq-bt{display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:0 16px 0 10px;border:0;border-radius:14px;background:var(--surf);box-shadow:0 2px 8px -3px rgba(0,0,0,.25);color:var(--ink);font:inherit;font-size:16px;font-weight:600;cursor:pointer}.cq-bt svg{width:26px;height:26px}' +
    '#p-bar.cq-b .cston{display:flex;align-items:center;gap:12px}#p-bar.cq-b .cston>.seg{display:none}' +
    '.cq-pop{position:absolute;z-index:40;width:330px;padding:16px;border-radius:22px;background:var(--surf);box-shadow:0 18px 50px -12px rgba(0,0,0,.35)}' +
    '@media(max-width:720px){#p-bar.cq-a{display:flex;flex-direction:column;align-items:stretch}#p-bar.cq-a>.cq{order:1}#p-bar.cq-a>.csu-op{order:2}#p-bar.cq-a>:not(.cq,.csf,.csu-op){order:3}.cq-pop{position:fixed;left:0;right:0;bottom:0;width:auto;border-radius:24px 24px 0 0;padding:20px 24px 28px;z-index:99}.cq-veu{position:fixed;inset:0;z-index:98;background:rgba(10,16,30,.4)}}';
  document.head.appendChild(css);
  function el(n, a, p, t) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; p.appendChild(e); return e; }
  function xy(r, g) { var a = (g - 90) * Math.PI / 180; return [160 + r * Math.cos(a), 160 + r * Math.sin(a)]; }
  function fatia(r0, r1, i) { var a = i * 30 - 15, b = i * 30 + 15, p = xy(r1, a), q = xy(r1, b), s = xy(r0, b), t = xy(r0, a); return 'M' + p + 'A' + r1 + ' ' + r1 + ' 0 0 1 ' + q + 'L' + s + 'A' + r0 + ' ' + r0 + ' 0 0 0 ' + t + 'Z'; }
  function desenha(host) {
    host.textContent = '';
    var tom = +seg.querySelector('[aria-pressed="true"]').dataset.id, ti = Q.indexOf(tom), acordes = [];
    document.querySelectorAll('#p-cards button').forEach(function (b) {
      var nome = b.querySelector('.cn').textContent.trim(), m = /^([A-G][#b]?)(.*)$/.exec(nome); if (!m) return;
      var pc = NM.indexOf(m[1]); if (pc < 0) pc = ({ 'C#': 1, 'D#': 3, Gb: 6, 'G#': 8, 'A#': 10 })[m[1]];
      var menor = /^(m(?!aj)|°|dim)/.test(m[2]);
      acordes.push({ i: menor ? Q.indexOf((pc + 3) % 12) : Q.indexOf(pc), an: menor ? 1 : 0, nome: nome, cor: COR[b.className] || '#14325c' });
    });
    var s = el('svg', { viewBox: '0 0 320 320', role: 'img', 'aria-label': 'Círculo de quintas, tom de ' + PT[tom] }, host), pos = {};
    var R = [[104, 156], [62, 102]];
    for (var an = 0; an < 2; an++) Q.forEach(function (pc, i) {
      var campo = [0, 1, 11].indexOf((i - ti + 12) % 12) >= 0, on = null; acordes.forEach(function (c, n) { if (!on && c.i === i && c.an === an) on = c; });
      var f = el('path', { d: fatia(R[an][0], R[an][1], i), 'class': 'f' + (campo ? ' campo' : '') }, s); if (on) f.style.fill = on.cor;
      var rot = an ? NM[(pc + 9) % 12] + 'm' : NM[pc], c = xy((R[an][0] + R[an][1]) / 2, i * 30); pos[an + ':' + i] = c;
      el('text', { x: c[0], y: c[1], 'class': (an ? 'in' : '') + (campo ? ' campo' : '') + (on ? ' on' : '') }, s, on ? on.nome : rot);
      f.addEventListener('click', function () { seg.querySelector('[data-id="' + (an ? (pc + 9) % 12 : pc) + '"]').click(); });
    });
    /* ordem de tocar: um número na borda de cada fatia acesa (sem setas cruzando o miolo) */
    var vistos = {};
    acordes.forEach(function (c, n) {
      var ch = c.an + ':' + c.i; if (vistos[ch] !== undefined || n > 7) return; vistos[ch] = n;
      var q = xy(c.an ? 63 : 157, c.i * 30 + (c.an ? -9 : 9));
      el('circle', { cx: q[0], cy: q[1], r: 9, style: 'fill:var(--surf,#fff);stroke:' + c.cor + ';stroke-width:2' }, s);
      el('text', { x: q[0], y: q[1] + .5, style: 'font-size:11px;font-weight:700;fill:var(--ink)' }, s, n + 1);
    });
    el('text', { x: 160, y: 172, style: 'font-size:26px;font-weight:700;fill:var(--ink)' }, s, NM[tom]); el('text', { x: 160, y: 149, style: 'font-size:12px;font-weight:500' }, s, 'tom');
    var l = document.createElement('p'); l.className = 'cq-l'; l.textContent = '↻ sobe em quintas   ↺ sobe em quartas'; host.appendChild(l);
  }
  var host = document.createElement('div'); host.className = 'cq';
  function obs(fn) { var o = new MutationObserver(function () { fn(); }); o.observe(document.getElementById('p-cards'), { childList: true, subtree: true, characterData: true }); o.observe(seg, { subtree: true, attributes: true }); }
  if (modo === 'a') { bar.classList.add('cq-a'); bar.insertBefore(host, bar.firstChild); desenha(host); obs(function () { desenha(host); });
    if (innerWidth > 720) [['.cq', 1], ['.csf', 2], ['.csu-op', 3], ['.kshape-w', 4]].forEach(function (x) { var e = bar.querySelector(':scope > ' + x[0]); if (e) { e.style.setProperty('grid-area', '1 / ' + x[1], 'important'); e.style.alignSelf = 'center'; } });
    return; }
  bar.classList.add('cq-b');
  var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'cq-bt'; bt.setAttribute('aria-expanded', 'false'); seg.parentNode.appendChild(bt);
  var pop = null, veu = null;
  function rot() { var t = +seg.querySelector('[aria-pressed="true"]').dataset.id, cores = ['#0d7a68', '#955000', '#b0304c'];
    bt.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke-width="4">' + cores.map(function (c, i) { return '<circle cx="12" cy="12" r="9" stroke="' + c + '" stroke-dasharray="16 40.5" stroke-dashoffset="' + (-18.85 * i) + '"/>'; }).join('') + '</svg>';
    bt.appendChild(document.createTextNode(NM[t] + ' · ' + PT[t])); if (pop) desenha(host); }
  bt.addEventListener('click', function () {
    if (pop) { pop.remove(); veu && veu.remove(); pop = null; bt.setAttribute('aria-expanded', 'false'); return; }
    if (innerWidth <= 720) { veu = document.createElement('div'); veu.className = 'cq-veu'; veu.onclick = function () { bt.click(); }; document.body.appendChild(veu); }
    pop = document.createElement('div'); pop.className = 'cq-pop'; pop.appendChild(host); document.body.appendChild(pop);
    if (innerWidth > 720) { var r = bt.getBoundingClientRect(); pop.style.left = r.left + 'px'; pop.style.top = (r.bottom + scrollY + 8) + 'px'; }
    bt.setAttribute('aria-expanded', 'true'); desenha(host);
  });
  rot(); obs(rot);
};
