# Próximo passo

Atualizado em 01/01/2027, na v0.142.1. Este arquivo é reescrito no fim de cada pedido: diz o que acabou, o que vem agora e o prompt pronto.

## Acabou de ficar pronto (portfólio, etapa 2)
- `README.md` na raiz: banner (`docs/banner.jpg`), selo do workflow, MCP publicado em destaque, diagrama Mermaid, decisões e custos.
- O app não mudou: segue na v0.142.1. Sem testes nesta rodada.

## No GitHub (você)
1. `git push`.
2. Se ainda não fez: github.com/mystrader/fretta/settings/pages > Source: **GitHub Actions**.
3. github.com/mystrader/fretta/actions > "Testar e publicar" > Run workflow. Conferir `/fretta/` e `/fretta/app/`.
4. Abrir github.com/mystrader/fretta e conferir o diagrama e o selo (o selo só fica verde depois do workflow rodar).

## Agora: ajustes do Início
Modelo: **Sonnet**. Antes, anotar o que incomodou no uso. Conversa nova, com a pasta do Fretta conectada:

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md, docs/DESIGN.md e a etapa 3 de docs/TELA-INICIAL-PLANO.md. Ajuste o Início: [escrever aqui o que incomodou]. Considere o celular. Commit no fim, sem push, e atualize o docs/PROXIMO.md.

Se não houver nada a ajustar, ir para a etapa 3 do portfólio (modelo: **Opus**, só o plano):

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md e docs/PORTFOLIO-PLANO.md. Planeje a etapa 3 (dividir o app.js em módulos ES, sem framework nem build), cobrindo scripts clássicos e o sw.js. Não leia o app.js inteiro e não mude código. Salve o plano em docs/, commit sem push e atualize o docs/PROXIMO.md.

## Fila

| Ordem | O quê | Modelo | Plano |
|---|---|---|---|
| 1 | Ajustes do Início depois do uso (anotar antes o que incomodou) | Sonnet | `TELA-INICIAL-PLANO.md`, etapa 3 |
| 2 | Portfólio, etapa 3: dividir o `app.js` | Opus e Sonnet | `PORTFOLIO-PLANO.md` |
| 3 | Backing tracks em "Tocar junto" (tocador antigo desligado em `app.js`, `BT`) | Opus | sem plano |
| 4 | Portfólio, etapa 4: RAG | Opus | `PORTFOLIO-PLANO.md` |

Baixo em tablatura saiu da fila: só para leitura, o ganho é pequeno.
