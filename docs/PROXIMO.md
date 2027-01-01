# Próximo passo

Atualizado em 01/01/2027, na v0.141.0. Este arquivo é reescrito no fim de cada pedido: diz o que acabou, o que vem agora e o prompt pronto.

## Acabou de ficar pronto
- **0.141.0:** II-V-I menor em Arpejos (Bm7(b5), E7, Am7), nos 12 tons, com Sobreposto e Ciclo. Botões Maior e Menor no estudo.
- **0.140.0:** escrever a melodia da Bateria em tablatura (já no ar).

**Antes de seguir:** dar o push e, com a guitarra:
1. Arpejos, II-V-I, Menor: dá para ouvir a harmonia mudar só com a linha?
2. A mesma tela, com Sobreposto: o G#dim7 sobre o E7 soa como você espera?
3. Bateria, Melodia, Tablatura: escrever um riff seu de dois compassos. O que atrapalhou?
4. Depois de digitar, o cursor fica na nota e a seta anda. Você prefere que ele ande sozinho?
5. Escalas, qualquer exercício: o clique do metrônomo está na altura certa?
6. Double stops: quintas nas cordas 6 5 e 5 4 embolam?

Ainda por olhar, da 0.137.0: o Início no computador e no celular, e se Cadências faz falta no menu de baixo. Se usar o Fretta pelo Claude, publicar o MCP de novo, para ele saber abrir o Início.

## Agora: o teste que reprova em Escalas
Modelo: **Opus**. Conversa nova, com a pasta do Fretta conectada. Colar:

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md e docs/DESIGN.md. Resolva a pendência antiga do docs/PROXIMO.md: descubra se "quatro jeitos de ouvir", no tools/teste-escalas.mjs, é erro do app ou do teste, e veja na tela se o nome da 5ª posição no Lócrio está mesmo cortado. Corrija o que for erro. Commit no fim, sem push, me diga a versão e atualize o docs/PROXIMO.md.

## Fila

| Ordem | O quê | Modelo | Plano |
|---|---|---|---|
| 1 | `teste-escalas.mjs`: "quatro jeitos de ouvir" e nome cortado no Lócrio | Opus | pendência abaixo |
| 2 | Ajustes do Início depois do uso | Sonnet | `TELA-INICIAL-PLANO.md`, etapa 3 |
| 3 | Backing tracks em "Tocar junto": escolher as faixas e religar | Opus | sem plano ainda; o tocador antigo está pronto e desligado em `app.js` (`BT`) |
| 4 | Baixo em tablatura, só leitura | Sonnet | `TABLATURA-MELODIA-PLANO.md`, etapa 3 |

## Pendência antiga
`tools/teste-escalas.mjs` reprova desde antes da 0.136.0:
- **Nome da 5ª posição cortado no Lócrio** ("Menor natural (Eólio)"), no computador: aparece em toda rodada. Falta ver na tela se está mesmo cortado.
- **"Quatro jeitos de ouvir":** antes oscilava; em 01/01/2027 reprovou nas quatro telas, igual na 0.138.0 e na 0.139.1. Pode ser erro de verdade no app.
