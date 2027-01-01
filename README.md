![Fretta: braço, acordes, escalas, bateria e cadências](docs/banner.jpg)

[![Testar e publicar](https://github.com/mystrader/fretta/actions/workflows/publicar.yml/badge.svg?branch=main)](https://github.com/mystrader/fretta/actions/workflows/publicar.yml)

App de estudo de música para guitarristas: braço, acordes, escalas, bateria e cadências. JavaScript puro, sem framework e sem build.

**[Abrir o app](https://mystrader.github.io/fretta/app/)** · [Página de apresentação](https://mystrader.github.io/fretta/)

## MCP publicado: o Claude toca o Fretta

```
https://fretta-mcp.mystrader.workers.dev/mcp
```

Peça "bossa nova a 120" ou "acompanha Dm7 G7 C7M" e o som sai no Fretta aberto no seu navegador. São cerca de 50 ferramentas (ritmo, acordes, baixo, melodia, mix, telas), em um servidor MCP remoto com **OAuth e login Google**, rodando em Cloudflare Workers.

O acesso é por lista de e-mails liberados. Para usar: adicione o endereço como conector no Claude, entre com o Google e, no app, clique no botão **Claude** no topo.

## Arquitetura

```mermaid
flowchart TB
  subgraph nav["Navegador"]
    app["App Fretta<br/>JS puro + Web Audio"]
    sw["PWA<br/>service worker"]
    sw -. "cache offline" .- app
  end

  pages["GitHub Pages"] -- "site estático" --> app

  subgraph local["MCP local"]
    srv["server.mjs<br/>hub e relés"]
  end

  subgraph cf["Cloudflare"]
    worker["Worker<br/>rotas, /mcp, OAuth"]
    ponte["Durable Object Ponte<br/>uma por pessoa"]
    kv[("KV OAUTH_KV<br/>clientes e tokens")]
    worker --> ponte
    worker --- kv
  end

  google["Login Google"]
  cliLocal["Cliente MCP local"] -- stdio --> srv
  srv <-- "WebSocket 127.0.0.1:8787" --> app
  cliRemoto["Claude / Inspector"] -- "HTTPS /mcp + OAuth" --> worker
  app <-- "WebSocket /ponte" --> ponte
  app -- "/entrar, /bilhete" --> worker
  worker -- "identifica a pessoa" --> google
```

| Peça | O que faz | Onde |
|---|---|---|
| App | Interface e áudio; tudo roda no navegador | [`app/`](app/) |
| PWA | Instala no celular e abre offline | [`app/sw.js`](app/sw.js) |
| MCP local | stdio de um lado, WebSocket do outro, sem nuvem | [`mcp/`](mcp/README.md) |
| MCP remoto | O mesmo catálogo por HTTP; leva o pedido até o aparelho escolhido | [`remoto/`](remoto/README.md) |
| Login | Google identifica; a lista de e-mails autoriza | [`remoto/src/`](remoto/src/) |

## Decisões e o que cada uma custa

| Decisão | Ganho | Custo |
|---|---|---|
| JavaScript puro, sem build | Publica os arquivos como estão; nada para atualizar no front | `app.js` concentra quase todo o código; dividir em módulos é o próximo passo |
| Site estático no GitHub Pages | Hospedagem gratuita e simples | Sem servidor próprio: o que precisa de backend vai para o Worker |
| MCP age sobre o app aberto | O som sai no aparelho da pessoa, sem duplicar a lógica no servidor | Sem o Fretta aberto e conectado, as ferramentas não tocam |
| Dois servidores MCP com o mesmo catálogo | Local para desenvolver, remoto para usar de qualquer lugar | Dois transportes para manter |
| Uma Durable Object por pessoa | Sessões isoladas, com o WebSocket no lugar certo | Presa à Cloudflare |
| Lista de e-mails | Controle total de quem entra | Liberação manual |

Segurança do MCP remoto: bilhete de uso único (30 s) para abrir o WebSocket, token da página entregue só à origem do app, limite de chamadas por minuto e logs sem os endereços das chamadas. Detalhes em [`remoto/README.md`](remoto/README.md).

## Rodar e testar

Node 22 ou mais novo.

```bash
npm run preparar   # uma vez: dependências e Chromium
npm run test:ci    # testes rápidos
npm test           # suíte completa (cerca de 40 min)
```

Para ver o app, sirva a pasta com qualquer servidor estático (ex.: `npx serve .`) e abra `/app/`.

A cada push na `main`, o [workflow](.github/workflows/publicar.yml) roda os testes rápidos e só publica o site se passarem. O Worker é publicado à parte, com `npm run publicar` em `remoto/`.

---

Criado por Marcus Cunha.
