/* Ponte com a página: guarda os WebSockets e repassa as chamadas.
   Mesmo protocolo do servidor local: página manda {hello, code}; recebe {id, name, args}; devolve {id, ok, result|error}.
   Usa a hibernação do Durable Object: a aba pode ficar aberta sem gastar tempo do plano grátis. */
import { DurableObject } from 'cloudflare:workers';
import { codigoOk } from './acesso.mjs';

const PRAZO = 8000, PRAZO_CODIGO = 3000;
const DESLIGADO = 'O Fretta não está conectado. Abra o app no navegador com a ponte remota ligada e tente de novo.';

export class Ponte extends DurableObject {
  pendentes = new Map();

  async fetch() {
    const { 0: cliente, 1: ws } = new WebSocketPair();
    this.ctx.acceptWebSocket(ws);
    ws.serializeAttachment({ desde: 0 });                     /* 0 = ainda sem código */
    setTimeout(() => { if (!ws.deserializeAttachment()?.desde) try { ws.close(4001, 'codigo'); } catch { } }, PRAZO_CODIGO);
    return new Response(null, { status: 101, webSocket: cliente });
  }

  /* Com várias abas abertas, vale a que conectou por último. As outras seguem ligadas:
     derrubar uma faria ela reconectar e as duas brigariam sem parar. */
  pagina() {
    let melhor = null, desde = 0;
    for (const ws of this.ctx.getWebSockets()) {
      const d = ws.readyState === WebSocket.OPEN ? ws.deserializeAttachment()?.desde || 0 : 0;
      if (d > desde) { melhor = ws; desde = d; }
    }
    return melhor;
  }

  /* devolve {ok, result|error} em vez de lançar, para a mensagem chegar inteira ao Worker */
  chamar(name, args = {}) {
    const ws = this.pagina();
    if (!ws) return { ok: false, error: DESLIGADO };
    return new Promise(res => {
      const id = crypto.randomUUID();
      const fim = (r) => { clearTimeout(t); this.pendentes.delete(id); res(r); };
      const t = setTimeout(() => fim({ ok: false, error: 'a página não respondeu a tempo' }), PRAZO);
      this.pendentes.set(id, { ws, fim });
      try { ws.send(JSON.stringify({ id, name, args })); } catch { fim({ ok: false, error: DESLIGADO }); }
    });
  }

  webSocketMessage(ws, raw) {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m) return;
    if (!ws.deserializeAttachment()?.desde) {
      if (m.hello !== 'fretta' || !codigoOk(m.code, this.env.FRETTA_CODE)) return ws.close(4001, 'codigo');
      ws.serializeAttachment({ desde: Date.now() });
      return ws.send(JSON.stringify({ hello: 'ok' }));
    }
    const p = this.pendentes.get(m.id);
    if (p?.ws === ws) p.fim(m.ok ? { ok: true, result: m.result } : { ok: false, error: m.error || 'erro na página' });
  }

  webSocketClose(ws) { this.caiu(ws); try { ws.close(1000); } catch { } }   /* completa o fechamento; sem isso a aba fica presa em 'fechando' */
  webSocketError(ws) { this.caiu(ws); }
  caiu(ws) { for (const p of [...this.pendentes.values()]) if (p.ws === ws) p.fim({ ok: false, error: 'a página desconectou' }); }
}
