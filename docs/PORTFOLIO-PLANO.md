# Fretta como projeto de portfólio (plano)

Decidido em 01/01/2027. Objetivo: o repositório responder sozinho às perguntas de arquitetura de uma entrevista.

## Ponto de partida (v0.142.1)
- `app/js/app.js` com 16.033 linhas (15.213 em 30/12/2026).
- 40 testes em `tools/` e 5 em `remoto/` (`remoto` já tem `npm test`). Sem comando único na raiz e sem CI.
- Sem README na raiz.
- `rag/` tem só o parser de cifras no git.

## Etapas
| # | O quê | Pronto quando | Pergunta que responde | Modelo | Gasto |
|---|---|---|---|---|---|
| 1 | `npm test` na raiz + GitHub Actions, que publica no Pages só se os testes passarem | Um comando roda tudo, um teste por vez, e falha quando há REPROVOU ou FALHOU; com teste vermelho o site não é atualizado | Como você garante que não quebrou? | Sonnet | baixo |
| 2 | README com diagrama (app, PWA, ponte MCP, Worker, login) | Quem não conhece entende as peças, as decisões e o custo de cada uma | Desenha a arquitetura | Sonnet | baixo |
| 3 | Dividir o `app.js` em módulos ES, sem framework nem build | Dois ou três módulos grandes (Bateria, áudio) separados, com dependências num sentido só; o resto fica como próximo passo no README | Como está modularizado e por quê? | Opus planeja, Sonnet executa | alto |
| 4 | RAG para explicar teoria, com avaliações | Há um conjunto de perguntas com nota, rodando de forma repetível | Como você mede se a resposta presta? | Opus | alto |

Etapas 1 e 2 prontas. Etapa 3 em andamento (passos 0 e 1 prontos, 0.143.0): plano em `docs/MODULOS-PLANO.md` (passos 0 a 5).

Etapas 1 e 2 primeiro. Uma conversa nova por etapa e, na 3, um módulo por conversa.

## Cuidados
- Na etapa 1, o deploy do Pages vira um job do workflow que depende do job de testes (`needs`). Depois do push do workflow, o Marcus muda Settings > Pages > Source para "GitHub Actions"; sem isso, o site continua publicando direto do push.
- O que vai para o Pages deve manter os mesmos endereços de hoje (`/fretta/` e `/fretta/app/`).
- Separar em arquivos não basta: módulos que conversam por variáveis globais só espalham o problema.
- Não reescrever em Angular ou React. A resposta da entrevista é por que JS puro e o que isso custou.
- Busca de progressão é consulta estruturada (parser), não RAG.
- O acervo de cifras e `rag/saida/` ficam fora do repositório público.
- Na etapa 1, conferir se os testes saem com código de erro quando reprovam; se não, o `npm test` precisa ler a saída.
- Na etapa 3, o app usa scripts clássicos e o `sw.js` lista os arquivos: o plano precisa cobrir os dois.
