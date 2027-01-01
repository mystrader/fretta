# Próximo passo

Atualizado em 31/12/2026, na v0.137.0. Este arquivo é reescrito no fim de cada pedido: diz o que acabou, o que vem agora e o prompt pronto.

## Acabou de ficar pronto
- **0.137.0:** tela Início no app, com a foto e o braço que toca. O Plano ficou só com planos e conquistas.
- **0.136.1:** etiquetas 3m, 3M, 6m e 6M dos double stops com cor e respiro.

**Antes de seguir:** dar o push e olhar o Início:
1. Clicar nas casas e em "Ouvir a escala", no computador e no celular.
2. No celular, dizer se Cadências faz falta no menu de baixo (foi para o Mais e para um cartão do Início).
3. Com a guitarra, em Escalas, Double stops: se as duas notas das terças soam equilibradas, se a dica de abafar a corda do meio ajuda nas sextas e se, em Pelas cordas, alguma dupla fica ruim de tocar.

Depois do push, se usar o Fretta pelo Claude: publicar o MCP de novo, para ele saber abrir o Início.

## Agora: double stops com quartas, quintas e oitavas
Modelo: **Opus**. Conversa nova, com a pasta do Fretta conectada. Colar:

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md, docs/DESIGN.md e docs/DOUBLE-STOPS-INTERVALOS-PLANO.md. Faça quartas, quintas e oitavas nos double stops de Escalas. Commit no fim, sem push, me diga a versão e atualize o docs/PROXIMO.md.

## Fila

| Ordem | O quê | Modelo | Plano |
|---|---|---|---|
| 1 | Double stops: quartas, quintas e oitavas | Opus | `DOUBLE-STOPS-INTERVALOS-PLANO.md` |
| 2 | Escrever a melodia da Bateria em tablatura | Opus | `TABLATURA-MELODIA-PLANO.md` |
| 3 | II-V-I menor (Bm7(b5), E7, Am7) | Opus | `ARPEJOS-EXERCICIOS-PLANO.md`, regra do II-V-I |
| 4 | Ajustes do Início depois do uso | Sonnet | `TELA-INICIAL-PLANO.md`, etapa 3 |

## Pendência antiga
`tools/teste-escalas.mjs` reprova 5 itens, os mesmos desde antes da 0.136.0: "quatro jeitos de ouvir" e o nome da 5ª posição cortado no Lócrio. Falta ver se o erro é do app ou do teste.
