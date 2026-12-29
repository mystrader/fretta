/* Entrega os blocos do microfone com o número do quadro, no mesmo relógio do AudioContext. Usado por voz.js. */
class FrettaVoz extends AudioWorkletProcessor {
  constructor() {
    super();
    this.fim = false;
    this.port.onmessage = () => { this.fim = true; };
  }
  process(entradas) {
    const canal = entradas[0] && entradas[0][0];
    if (canal && !this.fim) {
      const x = canal.slice(); /* o navegador reaproveita o bloco */
      this.port.postMessage({ q: currentFrame, x }, [x.buffer]);
    }
    return !this.fim;
  }
}
registerProcessor('fretta-voz', FrettaVoz);
