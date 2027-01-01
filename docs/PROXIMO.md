# Próximo passo

Atualizado em 01/01/2027, na v0.142.1. Este arquivo é reescrito no fim de cada pedido: diz o que acabou, o que vem agora e o prompt pronto.

## Acabou de ficar pronto (portfólio, etapa 1)
- `npm test` na raiz (`tools/rodar-testes.mjs`): os testes do app e do `remoto/`, um por vez, cerca de 40 min.
- GitHub Actions (`.github/workflows/publicar.yml`): testa em todo push e só publica no Pages se tudo passar. Ainda não rodou no GitHub.
- Dois testes consertados: Progressões (media o braço antes de as notas sumirem) e Baixo (esperava a tela anterior à 0.107.0).

**Testes pendentes** (guitarra e uso): marcar em `docs/TESTES-PENDENTES.md`. Não travam a próxima etapa.

## Agora: fechar a etapa 1 (1 verificação vermelha)
`teste-baixo`, "tipos novos ... cabem na mão": 52 de 566 formas contam mais de 4 dedos (ex.: E6/9, A6/9, Cm11). Pode ser pestana que o braço não desenha (o teste conta dedos pelo desenho) ou forma que não se toca. Essa parte do teste não rodava desde a 0.107.0, porque ele parava antes.

Enquanto estiver vermelho, **não mudar** Settings > Pages > Source: o site segue publicando direto do push.

Modelo: **Sonnet**. Conversa nova, com a pasta do Fretta conectada (botão "Add folder"):

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md e docs/PROXIMO.md. Resolva só a verificação vermelha do teste-baixo (formas com mais de 4 dedos): diga se é o app ou o teste e corrija. Rode só `npm test -- baixo`. Não leia o app.js inteiro. Commit no fim, sem push, e atualize o docs/PROXIMO.md.

## Depois que passar (no GitHub)
1. `git push`.
2. Settings > Pages > Build and deployment > Source: **GitHub Actions**.
3. Aba Actions > "Testar e publicar" > Run workflow. Conferir `/fretta/` e `/fretta/app/`.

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
