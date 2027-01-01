# Próximo passo

Atualizado em 31/12/2026, na v0.136.0. Este arquivo é reescrito no fim de cada pedido: diz o que acabou, o que vem agora e o prompt pronto.

## Acabou de ficar pronto
Etapa 4: família "Double stops" em Escalas, com terças e sextas (0.136.0). O plano de exercícios está completo, menos o II-V-I menor.

**Antes de seguir:** dar o push e testar em Escalas, Double stops, com a guitarra na mão:
1. Em ordem, Terças, cordas 2 1: ouvir se as duas notas soam equilibradas.
2. Sextas, cordas 3 1: ver se a dica de abafar a corda do meio ajuda.
3. Pelas cordas: em algumas duplas a mão sai até 2 casas da posição. Dizer se alguma fica ruim de tocar.

## Agora: tela inicial nova, só o rascunho
Modelo: **Opus**. Conversa nova, com a pasta do Fretta conectada. Colar:

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md, docs/DESIGN.md e docs/TELA-INICIAL-PLANO.md. Faça só a etapa 1, o rascunho, e me mostre antes de mexer no app. A imagem de referência está em "Claude outputs/referencias/tela-inicial-referencia.png".

Para decidir ao ver o rascunho: foto de guitarra ou um braço vivo que toca ao clicar, e o que sai da tela Plano.

## Fila

| Ordem | O quê | Modelo | Plano |
|---|---|---|---|
| 1 | Tela inicial nova (rascunho primeiro) | Opus | `TELA-INICIAL-PLANO.md` |
| 2 | Escrever a melodia da Bateria em tablatura | Opus | `TABLATURA-MELODIA-PLANO.md` |
| 3 | II-V-I menor (Bm7(b5), E7, Am7) | Opus | `ARPEJOS-EXERCICIOS-PLANO.md`, regra do II-V-I |

O II-V-I menor é o menor dos três e pode passar na frente. Para isso, colar:

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md, docs/DESIGN.md e docs/ARPEJOS-EXERCICIOS-PLANO.md. Faça o II-V-I menor em Arpejos. Commit no fim, sem push, me diga a versão e atualize o docs/PROXIMO.md.

## Pendência antiga, fora desta etapa
`tools/teste-escalas.mjs` reprova 5 itens, os mesmos antes e depois da 0.136.0: "quatro jeitos de ouvir" e o nome da 5ª posição cortado no Lócrio. Falta ver se o erro é do app ou do teste.
