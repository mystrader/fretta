# Próximo passo

Atualizado em 01/01/2027, na v0.142.1. Este arquivo é reescrito no fim de cada pedido: diz o que acabou, o que vem agora e o prompt pronto.

## Acabou de ficar pronto (portfólio, etapa 1)
- `npm test`: os 41 testes, um por vez, cerca de 40 min (no Mac, quando a mudança for grande).
- `npm run test:ci`: os rápidos. É o que o GitHub roda a cada push, antes de publicar.
- `teste-baixo` tem 1 verificação vermelha, fora da trava; anotada em `docs/TESTES-PENDENTES.md`.

## No GitHub (você)
1. `git push`.
2. github.com/mystrader/fretta/settings/pages > Source: **GitHub Actions**.
3. github.com/mystrader/fretta/actions > "Testar e publicar" > Run workflow. Conferir `/fretta/` e `/fretta/app/`.

## Agora: portfólio, etapa 2 (README com diagrama)
Modelo: **Sonnet**. Conversa nova, com a pasta do Fretta conectada (botão "Add folder"):

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md e docs/PORTFOLIO-PLANO.md. Faça só a etapa 2: README curto na raiz, com um diagrama em Mermaid (app, PWA, ponte MCP, Worker, login) e o selo do workflow. Destaque o MCP publicado. Use remoto/README.md e mcp/README.md; não leia o app.js. Não rode testes. Commit no fim, sem push, e atualize o docs/PROXIMO.md.

## Fila

| Ordem | O quê | Modelo | Plano |
|---|---|---|---|
| 1 | Ajustes do Início depois do uso (anotar antes o que incomodou) | Sonnet | `TELA-INICIAL-PLANO.md`, etapa 3 |
| 2 | Portfólio, etapa 3: dividir o `app.js` | Opus e Sonnet | `PORTFOLIO-PLANO.md` |
| 3 | Backing tracks em "Tocar junto" (tocador antigo desligado em `app.js`, `BT`) | Opus | sem plano |
| 4 | Portfólio, etapa 4: RAG | Opus | `PORTFOLIO-PLANO.md` |

Baixo em tablatura saiu da fila: só para leitura, o ganho é pequeno.
