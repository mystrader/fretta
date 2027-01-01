# Fretta MCP remoto

O mesmo MCP de `../mcp`, só que por HTTP, para rodar na Cloudflare. Endereço publicado: `https://fretta-mcp.mystrader.workers.dev`.

```
cliente MCP ──HTTP /mcp──▶ Worker ──▶ Durable Object "Ponte" ◀──WebSocket /ponte── página do Fretta
```

As ferramentas vêm de `../mcp/ferramentas.mjs` e `../mcp/tools.json`, os mesmos do servidor local.

## Rodar

1. `cd remoto && npm install` (uma vez; `../mcp` também precisa do `npm install`)
2. `npm run dev` sobe em `http://127.0.0.1:8788`. Usa o mesmo código de pareamento do servidor local, gravado em `.dev.vars` (fora do git).
3. No navegador já pareado, abra `https://mystrader.github.io/fretta/app/?mcp=ws://127.0.0.1:8788/ponte`. Em navegador novo, falta o código: `node preparar.mjs --mostrar` traz o endereço completo.
4. Claude Code: o mesmo `node preparar.mjs --mostrar` traz o comando `claude mcp add` pronto.

Para a página voltar ao servidor local, abra com `?mcp`.

`npm test` sobe o Worker e testa a ponte e o login, com uma página e um Google de mentira.

## Login

Cada pessoa tem a própria Ponte, escolhida pelo `sub` do Google. O código de pareamento usa outra Ponte, só para o Mac.

| Rota | O que faz |
|---|---|
| `GET /entrar` | manda ao Google |
| `GET /callback` | só reenvia a volta por POST, para o navegador poder carregá-la mais de uma vez |
| `POST /callback` | confere a volta e entrega o token à página que abriu a janela (só para `APP_ORIGEM`); serve também ao OAuth do `/mcp` |
| `POST /bilhete` | troca o token por um bilhete de uso único, 30 s |
| `POST /sair` | encerra a sessão da página |
| `/ponte?b=<bilhete>` | WebSocket da pessoa |

Em `.dev.vars`: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` e `EMAILS_LIBERADOS` (separados por vírgula; sem ela ninguém entra). No Google Cloud, o retorno local é `http://127.0.0.1:8788/callback`. Abra por `127.0.0.1`, não por `localhost`.

O token vale 30 dias e só serve para a página. Tirar o e-mail da lista bloqueia novas conexões e chamadas.

No app, é o botão Claude no topo. Para usar o Worker deste computador em vez do publicado, abra o app uma vez com `?nuvem=local` (`?nuvem=off` desfaz). O token só é entregue a `APP_ORIGEM`, então, se o app também for servido do computador, rode `npm run dev -- --var APP_ORIGEM:http://localhost:<porta>`.

## OAuth do `/mcp`

O cliente MCP (Claude, Inspector) descobre tudo pelo 401, se registra e abre `/authorize`: consentimento, depois Google, depois o código volta ao cliente. Feito com `@cloudflare/workers-oauth-provider`; clientes e tokens ficam no KV `OAUTH_KV`, criado pelo wrangler na primeira publicação.

Para testar: `npm run dev` e `npx @modelcontextprotocol/inspector`, com o endereço `http://127.0.0.1:8788/mcp`.

## Arquivos

`index.mjs` rotas e `/mcp` · `oauth.mjs` autorização do cliente · `login.mjs` login da página · `google.mjs` quem é a pessoa · `ponte.mjs` WebSocket, sessões e bilhetes · `tela.mjs` HTML e CSP.

## Quem pode usar

```bash
npm run acesso                                   # lista
npm run acesso -- incluir ana@gmail.com "Ana"    # libera
npm run acesso -- tirar ana@gmail.com            # remove
```

Grava em `.dev.vars` (fora do git) e envia só a lista à Cloudflare. Vale na hora, sem publicar de novo.

## Publicar

Depois da primeira vez, basta `npm run publicar`, que roda os testes antes.

1. `npm install` e `npx wrangler login`
2. `npx wrangler deploy` (na primeira vez cria o KV; se ele gravar o `id` em `wrangler.jsonc`, commitar)
3. `npx wrangler secret put` para `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` e `EMAILS_LIBERADOS`. Sem eles ninguém entra.
4. No Google Cloud, cadastrar o retorno `https://fretta-mcp.mystrader.workers.dev/callback`

Publicado, só entram a origem do app e a do próprio Worker, e o código de pareamento não vale. Limites por minuto: 120 chamadas por pessoa em `/mcp` e 30 por IP em cada uma das outras rotas. São aproximados e contados em cada ponto da Cloudflare.

## Diferença para o servidor local

Com o Fretta aberto em vários lugares, o som sai no aparelho escolhido (ferramentas `aparelhos` e `usarAparelho`, ou o botão "Tocar neste aparelho" no app). Sem escolha, vale o que conectou por último. As outras conexões continuam ligadas.
