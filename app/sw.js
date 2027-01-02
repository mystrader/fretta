/* Fretta · service worker
   - página: tenta a rede primeiro (3 s) e cai no cache; assim o app abre offline e se atualiza sozinho quando há internet
   - arquivos do próprio app: cache primeiro
   - sons (outras origens, só GET com resposta válida): guardados na primeira vez, para tocar offline depois */
const VERSION = 'fretta-v352';
const SHELL = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'splash.jpg', 'inicio.webp', 'changelog.html',
  'css/base.css?v=0.146.0', 'css/usuario.css?v=0.146.0', 'css/claude.css?v=0.146.0', 'css/separadores.css?v=0.146.0', 'css/alto-falante.css?v=0.146.0', 'css/bateria-avancado.css?v=0.146.0', 'css/movimento.css?v=0.146.0', 'js/smplr.js?v=0.146.0', 'js/modelo-caged.js?v=0.146.0', 'js/sequencias.js?v=0.146.0', 'js/tablatura-melodia.js?v=0.146.0', 'js/app.js?v=0.146.0', 'js/ponte.js?v=0.146.0', 'js/nucleo.js?v=0.146.0', 'js/paradas.js?v=0.146.0', 'js/relogio.js?v=0.146.0', 'js/midi.js?v=0.146.0', 'js/audio.js?v=0.146.0', 'js/bateria/dados.js?v=0.146.0', 'js/bateria/motor.js?v=0.146.0', 'js/bateria/telas.js?v=0.146.0', 'css/inicio.css?v=0.146.0', 'js/inicio.js?v=0.146.0', 'js/voz.js?v=0.146.0', 'js/voz-worklet.js?v=0.146.0', 'js/celular-menu.js?v=0.146.0', 'css/cadencias.css?v=0.146.0', 'js/cadencias-tela.js?v=0.146.0', 'css/movimento-celular.css?v=0.146.0', 'js/toque-acordes.js?v=0.146.0', 'css/celular.css?v=0.146.0', 'js/celular.js?v=0.146.0', 'js/usuario.js?v=0.146.0', 'js/claude.js?v=0.146.0', 'css/estudo.css?v=0.146.0', 'js/dock.js?v=0.146.0', 'css/mapa-cadencia.css?v=0.146.0', 'css/toque.css?v=0.146.0', 'css/estrutura.css?v=0.146.0', 'css/identidade.css?v=0.146.0'];
const AUDIO = 'fretta-audio-v1';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== AUDIO).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function networkFirst(req, ms) {
  return new Promise((resolve) => {
    let done = false;
    const fallback = () => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./'));
    const timer = setTimeout(() => { if (!done) fallback().then((r) => { if (r && !done) { done = true; resolve(r); } }); }, ms);
    fetch(req).then((res) => {
      clearTimeout(timer);
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      if (!done) { done = true; resolve(res); }
    }).catch(() => { clearTimeout(timer); if (!done) fallback().then((r) => { done = true; resolve(r || Response.error()); }); });
  });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate') { e.respondWith(networkFirst(req, 3000)); return; }
  /* sons do próprio app: guardados à parte, para não baixar de novo a cada versão */
  if (url.origin === self.location.origin && url.pathname.includes('/sounds/')) {
    e.respondWith(caches.open(AUDIO).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.status === 200) c.put(req, res.clone());
      return res;
    }))));
    return;
  }
  if (url.origin === self.location.origin) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    })));
    return;
  }
  e.respondWith(caches.open(AUDIO).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok && res.type === 'cors') c.put(req, res.clone());
    return res;
  }))));
});
