# Próximo passo

Atualizado em 01/01/2027, na v0.142.1. Este arquivo é reescrito no fim de cada pedido: diz o que acabou, o que vem agora e o prompt pronto.

## Acabou de ficar pronto
- **0.142.1:** o teclado na tela só abre pelo botão Teclado; saiu o alfinete que o abria junto com o editor.
- **0.142.0:** cinco levadas de acordes na Bateria: Semicolcheias, Salsa, Jazz sincopado, Contratempo (4/4 ternário) e Samba. Rock 16, Salsa, Bebop e os sambas já abrem na deles.
- **0.141.1:** o teste que reprovava em Escalas. Eram erros dos dois lados: o teste esperava pouco, e o app não avisava que o som estava baixando nem deixava cancelar. O nome cortado na régua era real e acontecia em vários modos.

**Testes pendentes** (guitarra e uso): marcar em `docs/TESTES-PENDENTES.md`. Não travam a próxima etapa.

## Agora: portfólio, etapa 1 (`npm test`, CI e publicação só com testes verdes)
Modelo: **Sonnet**. Plano inteiro em `docs/PORTFOLIO-PLANO.md`. Conversa nova, com a pasta do Fretta conectada:

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md e docs/PORTFOLIO-PLANO.md. Faça só a etapa 1: um npm test na raiz e o GitHub Actions, com o deploy do Pages dependendo dos testes. No fim, me diga o que preciso mudar nas configurações do GitHub. Não leia o app.js inteiro. Commit no fim, sem push, e atualize o docs/PROXIMO.md.

## Fila

| Ordem | O quê | Modelo | Plano |
|---|---|---|---|
| 1 | Portfólio, etapa 2: README com diagrama | Sonnet | `PORTFOLIO-PLANO.md` |
| 2 | Ajustes do Início depois do uso (anotar antes o que incomodou) | Sonnet | `TELA-INICIAL-PLANO.md`, etapa 3 |
| 3 | Portfólio, etapa 3: dividir o `app.js` | Opus e Sonnet | `PORTFOLIO-PLANO.md` |
| 4 | Backing tracks em "Tocar junto" (tocador antigo desligado em `app.js`, `BT`) | Opus | sem plano |
| 5 | Portfólio, etapa 4: RAG | Opus | `PORTFOLIO-PLANO.md` |

Baixo em tablatura saiu da fila: só para leitura, o ganho é pequeno.

## Para saber
Rodar um teste por vez. Com vários juntos, `teste-inversoes.mjs` pode reprovar o contraste no escuro: ele mede a cor no meio da transição. Sozinho, passa.
