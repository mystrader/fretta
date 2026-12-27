/* Ponte com a página: guarda os WebSockets e repassa as chamadas.
   Mesmo protocolo do servidor local: página manda {hello, code}; recebe {id, name, args}; devolve {id, ok, result|error}.
   Usa a hibernação do Durable Object: a aba pode ficar aberta sem gastar tempo do plano grátis. */
import { DurableObject } from 'cloudflare:workers';
import { separar } from './login.mjs';
import { aleatorio, igual, resumo } from './segredo.mjs';

const PRAZO = 8000, PRAZO_CODIGO = 3000;
const SESSAO = 30 * 24 * 3600e3, BILHETE = 30e3;
const DESLIGADO = 'O Fretta não está conectado. Abra o app no navegador com a ponte remota ligada e tente de novo.';

/* o nome vem da página e chega ao modelo: só letras, números e espaço, e curto */
const aparelho = (a) => ({ id: typeof a?.id === 'string' ? a.id.slice(0, 16) : '', nome: (typeof a?.nome === 'string' ? a.nome.replace(/[^\p{L}\p{N} ]/gu, '').slice(0, 24).trim() : '') || 'Navegador' });
const simples = (s) => String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

export class Ponte extends DurableObject {
  pendentes = new Map();

  /* Sessões e bilhetes ficam em disco (a Ponte hiberna) e só como resumo: quem ler o banco não consegue entrar. */
  guardar(tipo, prazo, email) {
    const kv = this.ctx.storage.kv, segredo = aleatorio();
    for (const [k, v] of [...kv.list()]) if (v.ate <= Date.now()) kv.delete(k);
    kv.put(tipo + resumo(segredo), { ate: Date.now() + prazo, email });
    return segredo;
  }
  abrirSessao(email) { return this.guardar('sessao:', SESSAO, email); }
  sessao(segredo) { const v = this.ctx.storage.kv.get('sessao:' + resumo(segredo)); return v?.ate > Date.now() ? v.email : null; }
  fecharSessao(segredo) { this.ctx.storage.kv.delete('sessao:' + resumo(segredo)); }
  criarBilhete() { return this.guardar('bilhete:', BILHETE); }
  usarBilhete(segredo) {
    const kv = this.ctx.storage.kv, k = 'bilhete:' + resumo(segredo), v = kv.get(k);
    kv.delete(k);
    return v?.ate > Date.now();
  }

  /* com ?b= a pessoa já fez login; sem ele (o Worker só deixa passar no Mac), vale o código de pareamento no hello */
  async fetch(req) {
    const b = new URL(req.url).searchParams.get('b');
    if (b !== null && !this.usarBilhete(separar(b)?.segredo || '')) return Response.json({ error: 'bilhete inválido ou vencido' }, { status: 401 });
    const { 0: cliente, 1: ws } = new WebSocketPair();
    this.ctx.acceptWebSocket(ws);
    ws.serializeAttachment({ desde: 0, bilhete: b !== null });   /* desde 0 = ainda não se apresentou */
    setTimeout(() => { if (!ws.deserializeAttachment()?.desde) try { ws.close(4001, 'codigo'); } catch { } }, PRAZO_CODIGO);
    return new Response(null, { status: 101, webSocket: cliente });
  }

  /* Com várias abas abertas, vale a do aparelho escolhido ou, sem escolha, a que conectou por último. As outras seguem ligadas:
     derrubar uma faria ela reconectar e as duas brigariam sem parar. */
  abertas() {
    return this.ctx.getWebSockets().filter(ws => ws.readyState === WebSocket.OPEN).map(ws => ({ ws, ...ws.deserializeAttachment() })).filter(p => p.desde).sort((a, b) => b.desde - a.desde);
  }
  emUso() {
    const abertas = this.abertas(), id = this.ctx.storage.kv.get('aparelho');
    return abertas.find(p => id && p.id === id) || abertas[0];
  }
  aparelhos() {
    const uso = this.emUso(), vistos = new Map();
    for (const p of this.abertas()) if (!vistos.has(p.id || p.ws)) vistos.set(p.id || p.ws, p);
    const conta = {};
    return [...vistos.values()].map(p => { const n = conta[p.nome] = (conta[p.nome] || 0) + 1; return { id: p.id, nome: n > 1 ? `${p.nome} ${n}` : p.nome, emUso: (p.id && p.id === uso?.id) || p.ws === uso?.ws }; });
  }
  /* conta a cada página se é nela que o som sai, para o painel mostrar */
  avisar() {
    const uso = this.emUso(); if (!uso) return;
    const todos = this.aparelhos(), nome = todos.find(a => a.emUso)?.nome || uso.nome;
    for (const p of this.abertas()) {
      const aqui = p.ws === uso.ws, outros = todos.filter(a => a.id !== p.id).map(a => a.nome);
      try { p.ws.send(JSON.stringify({ uso: { aqui, nome: !aqui && p.id && p.id === uso.id ? 'outra aba' : nome, outros } })); } catch { }
    }
  }
  listarAparelhos() { return this.aparelhos().map(({ nome, emUso }) => ({ nome, emUso })); }
  usarAparelho(nome) {
    if (['automatico', 'auto', ''].includes(simples(nome))) { this.ctx.storage.kv.delete('aparelho'); this.avisar(); return { ok: true, emUso: this.aparelhos().find(a => a.emUso)?.nome || null, automatico: true }; }
    const lista = this.aparelhos(), a = lista.find(x => simples(x.nome) === simples(nome)) || lista.find(x => simples(x.nome).includes(simples(nome)));
    if (!a?.id) return { ok: false, error: lista.length ? 'não achei esse aparelho. Abertos: ' + lista.map(x => x.nome).join(', ') : DESLIGADO };
    this.ctx.storage.kv.put('aparelho', a.id);
    this.avisar();
    return { ok: true, emUso: a.nome };
  }

  /* devolve {ok, result|error} em vez de lançar, para a mensagem chegar inteira ao Worker */
  chamar(name, args = {}) {
    const p = this.emUso(), ws = p?.ws;
    if (!ws) return { ok: false, error: DESLIGADO };
    return new Promise(res => {
      const id = crypto.randomUUID();
      const fim = (r) => { clearTimeout(t); this.pendentes.delete(id); res(r); };
      const t = setTimeout(() => fim({ ok: false, error: `o Fretta em ${p.nome} não respondeu. Se a pessoa saiu dele no celular, a página fica pausada: peça para voltar a ela ou use usarAparelho` }), PRAZO);
      this.pendentes.set(id, { ws, fim });
      try { ws.send(JSON.stringify({ id, name, args })); } catch { fim({ ok: false, error: DESLIGADO }); }
    });
  }

  webSocketMessage(ws, raw) {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m) return;
    const quem = ws.deserializeAttachment();
    if (!quem?.desde) {
      if (m.hello !== 'fretta' || !(quem?.bilhete || (this.env.FRETTA_CODE && igual(m.code, this.env.FRETTA_CODE)))) return ws.close(4001, 'codigo');
      ws.serializeAttachment({ desde: Date.now(), ...aparelho(m.aparelho) });
      ws.send(JSON.stringify({ hello: 'ok' }));
      return this.avisar();
    }
    if (m.usar === true) {                                   /* botão "Tocar neste aparelho" */
      ws.serializeAttachment({ ...quem, desde: Date.now() }); /* entre abas do mesmo aparelho, vale esta */
      if (quem.id) this.ctx.storage.kv.put('aparelho', quem.id);
      return this.avisar();
    }
    const p = this.pendentes.get(m.id);
    if (p?.ws === ws) p.fim(m.ok ? { ok: true, result: m.result } : { ok: false, error: m.error || 'erro na página' });
  }

  webSocketClose(ws) { this.caiu(ws); try { ws.close(1000); } catch { } }   /* completa o fechamento; sem isso a aba fica presa em 'fechando' */
  webSocketError(ws) { this.caiu(ws); }
  caiu(ws) { for (const p of [...this.pendentes.values()]) if (p.ws === ws) p.fim({ ok: false, error: 'a página desconectou' }); this.avisar(); }
}
