# Plano: login do MCP remoto

Para executar em conversa nova. A ponte já funciona no Mac (`remoto/README.md`). Conferir a documentação das bibliotecas antes de codar.

## Decisões propostas

- **Google como único login**, só com `openid email`.
- **OAuth do MCP** com `@cloudflare/workers-oauth-provider`: o Worker é o servidor de autorização para o Claude e usa o Google só para saber quem é a pessoa.
- **Uma Ponte por usuário**: `getByName('google:' + sub)`, com o `sub` do Google, nunca o e-mail. Uma pessoa nunca alcança a aba de outra.
- **Lista de e-mails liberados** no começo.

## Ponto difícil: a página

O app está em `github.io` e o Worker em outro domínio, então cookie não serve. Além disso, o Worker precisa saber quem é a pessoa **antes** de escolher a Ponte, e hoje o código só chega depois, no `hello`.

1. Botão "Conectar ao Claude" abre uma janela do Worker com o login do Google.
2. A janela devolve um token à página por `postMessage`, com a origem de destino fixa.
3. A cada conexão, a página troca o token por um bilhete de uso único (30 s) em `POST /bilhete` e abre `wss://.../ponte?b=...`. O token nunca vai no endereço.

## Etapas (um commit cada)

1. **Feita (27/12/2026).** Login com Google e uma Ponte por usuário. Pronto quando: dois usuários de teste não alcançam a aba um do outro.
2. **Feita (27/12/2026).** OAuth em `/mcp`, com tela de consentimento que mostra qual cliente pede acesso. O token da página deixa de valer em `/mcp`. Pronto quando: sem token dá 401 e o MCP Inspector conecta pelo fluxo completo.
3. **Feita (27/12/2026, app 0.69.0).** Página: botão, janela, bilhete, sair. Além da própria máquina, `app.js` só aceita `fretta-mcp.mystrader.workers.dev`. Sobe a versão do app.
4. Publicar. **Código pronto (27/12/2026)**: origem `null` fora, `localhost` e código de pareamento só no Mac, limite por usuário e por IP. Worker publicado (27/12/2026). O conector já alcança o Fretta aberto; falta confirmar o som pedido pelo celular. Publicar o Worker antes do push da 0.69.0, senão o botão abre uma página que não existe. Pronto quando: o Claude no celular toca o Fretta aberto no computador.

## O que só o Marcus faz

- Criar a conta na Cloudflare e rodar `wrangler login`.
- Criar o cliente OAuth no Google Cloud, com o retorno local e o de produção (`https://fretta-mcp.mystrader.workers.dev/callback`).
- Gravar os segredos com `wrangler secret put`. Nunca colar no chat nem commitar.
