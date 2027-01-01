# Próximo passo

Atualizado em 31/12/2026, na v0.136.0. Este arquivo é reescrito no fim de cada pedido: diz o que acabou, o que vem agora e o prompt pronto.

## Acabou de ficar pronto
Rascunho da tela inicial nova, com seis telas: https://claude.ai/artifact/TCqTxDCP3tMbeftBURzM7q
O app não mudou, a versão segue 0.136.0.

## Agora: decidir, depois fazer a tela no app
Três respostas antes de começar:
1. Topo com o **braço que toca** (A) ou com a **foto** (B)? Sugestão: A.
2. No celular, **Cadências** pode sair do menu de baixo e ir para o Mais, para o Início entrar?
3. O **Plano** pode perder a busca, que passa para o Início?

Modelo: **Opus**. Conversa nova, com a pasta do Fretta conectada. Trocar o que está entre colchetes e colar:

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md, docs/DESIGN.md e docs/TELA-INICIAL-PLANO.md, e veja o rascunho em https://claude.ai/artifact/TCqTxDCP3tMbeftBURzM7q. Aprovei o rascunho com: topo [braço que toca], Cadências [vai para o Mais] no celular, busca [só no Início]. Faça a etapa 2, a tela no app. Commit no fim, sem push, me diga a versão e atualize o docs/PROXIMO.md.

## Ainda para testar com a guitarra (0.136.0)
Em Escalas, Double stops:
1. Em ordem, Terças, cordas 2 1: ouvir se as duas notas soam equilibradas.
2. Sextas, cordas 3 1: ver se a dica de abafar a corda do meio ajuda.
3. Pelas cordas: em algumas duplas a mão sai até 2 casas da posição. Dizer se alguma fica ruim de tocar.

## Fila

| Ordem | O quê | Modelo | Plano |
|---|---|---|---|
| 1 | Tela inicial no app (etapa 2) | Opus | `TELA-INICIAL-PLANO.md` |
| 2 | Escrever a melodia da Bateria em tablatura | Opus | `TABLATURA-MELODIA-PLANO.md` |
| 3 | II-V-I menor (Bm7(b5), E7, Am7) | Opus | `ARPEJOS-EXERCICIOS-PLANO.md`, regra do II-V-I |

O II-V-I menor é o menor dos três e pode passar na frente. Para isso, colar:

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md, docs/DESIGN.md e docs/ARPEJOS-EXERCICIOS-PLANO.md. Faça o II-V-I menor em Arpejos. Commit no fim, sem push, me diga a versão e atualize o docs/PROXIMO.md.

## Pendência antiga, fora desta etapa
`tools/teste-escalas.mjs` reprova 5 itens, os mesmos antes e depois da 0.136.0: "quatro jeitos de ouvir" e o nome da 5ª posição cortado no Lócrio. Falta ver se o erro é do app ou do teste.
