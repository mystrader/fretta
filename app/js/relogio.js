/* Fretta · relogio.js: o relógio de precisão (mkClock) usado por Cadências, metrônomo, ritmo e bateria.
   O relógio recebe o áudio por parâmetro (e não importa o audio.js, que fica acima dele): o audio.js chama
   `criarRelogio({ agora: () => AC.c.currentTime, ok: ctxOk })` e exporta o `mkClock`. Ao parar, chama `pararTudo()`
   (o `auKill` do audio.js e quem toca por cima dele se registram lá com `aoParar`). */
import { pararTudo } from 'fretta/paradas';

export function criarRelogio(audio) {
  /* relógio de precisão: agenda um pouco à frente no tempo do áudio e sincroniza o visual */
  return function mkClock(cfg) {
    var timer = null, raf = 0, next = 0, i = 0, vq = [], on = false;
    function pump() { while (next < audio.agora() + 0.14) { cfg.tick(i, next); vq.push([next, i]); next += cfg.dur(); i++; } }
    function frame() {
      if (!on) return;
      var now = audio.agora();
      while (vq.length && vq[0][0] <= now + 0.004) cfg.vis(vq.shift()[1]);
      raf = requestAnimationFrame(frame);
    }
    return {
      start: function () { audio.ok(); on = true; i = 0; vq = []; next = audio.agora() + 0.08; pump(); timer = setInterval(pump, 25); raf = requestAnimationFrame(frame); if (cfg.begin) cfg.begin(); },
      stop: function () { if (!on) return; on = false; clearInterval(timer); cancelAnimationFrame(raf); vq = []; pararTudo(); if (cfg.end) cfg.end(); },
      isOn: function () { return on; }
    };
  };
}
