/* Fretta · paradas.js: o "parar tudo" sem ciclo entre módulos (portfólio, etapa 3, passo 2).
   Quem toca (áudio, estudo, progressões, MIDI, bateria) registra com `aoParar(fn)`; quem precisa parar tudo chama
   `pararTudo()`. Assim o relógio e o áudio não precisam importar quem toca. Se uma função lança erro, as outras
   rodam mesmo assim e o primeiro erro é relançado no fim (como era com a chamada direta). */
const registradas = [];

export function aoParar(fn) {
  registradas.push(fn);
  return function () { var i = registradas.indexOf(fn); if (i >= 0) registradas.splice(i, 1); };
}

export function pararTudo() {
  var falhou = false, erro;
  registradas.slice().forEach(function (fn) {
    try { fn(); } catch (e) { if (!falhou) { falhou = true; erro = e; } }
  });
  if (falhou) throw erro;
}
