# Próximo passo

Atualizado em 01/01/2027, na v0.139.1. Este arquivo é reescrito no fim de cada pedido: diz o que acabou, o que vem agora e o prompt pronto.

## Acabou de ficar pronto
- **0.139.1:** "Tocar junto", em Escalas, desativado em cinza. O clique avisa que ali vão entrar backing tracks para treino. Nos double stops, o seletor ganhou o rótulo "Intervalo".
- **0.139.0:** melodia da Bateria em tablatura, para ler e ouvir, com o cursor (etapa 1). Só no computador.
- **0.138.1:** o metrônomo dos exercícios em tablatura agora se ouve.
- **0.138.0:** double stops com quartas, quintas e oitavas (já no ar).

**Antes de seguir:** dar o push e, com a guitarra:
1. Bateria, Melodia, Tablatura: gerar uma frase e tocar lendo. O caminho das cordas é o que a sua mão faria?
2. A mesma tela: a tablatura é útil a ponto de você querer escrever nela? É isso que decide a etapa 2.
3. Escalas, qualquer exercício: o clique do metrônomo está na altura certa, ou passou do ponto?
4. Double stops: quintas nas cordas 6 5 e 5 4 embolam? Quartas da pentatônica, em Pelas cordas, seguem o caminho da mão?

Ainda por olhar, da 0.137.0: o Início no computador e no celular, e se Cadências faz falta no menu de baixo. Se usar o Fretta pelo Claude, publicar o MCP de novo, para ele saber abrir o Início (da 0.138.0 em diante o MCP não mudou).

## Agora: II-V-I menor em Arpejos
Modelo: **Opus**. Conversa nova, com a pasta do Fretta conectada. Colar:

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md, docs/DESIGN.md e docs/ARPEJOS-EXERCICIOS-PLANO.md. Faça o II-V-I menor em Arpejos (Bm7(b5), E7, Am7), seguindo a regra do II-V-I do plano. Commit no fim, sem push, me diga a versão e atualize o docs/PROXIMO.md.

## Fila

| Ordem | O quê | Modelo | Plano |
|---|---|---|---|
| 1 | II-V-I menor (Bm7(b5), E7, Am7) | Opus | `ARPEJOS-EXERCICIOS-PLANO.md`, regra do II-V-I |
| 2 | Ajustes do Início depois do uso | Sonnet | `TELA-INICIAL-PLANO.md`, etapa 3 |
| 3 | Escrever a melodia em tablatura (etapa 2), se a 1 tiver uso | Opus | `TABLATURA-MELODIA-PLANO.md` |
| 4 | Backing tracks em "Tocar junto": escolher as faixas e religar | Opus | sem plano ainda; o tocador antigo está pronto e desligado em `app.js` (`BT`) |

## Pendência antiga
`tools/teste-escalas.mjs` reprova desde antes da 0.136.0. São dois casos diferentes, vistos ao rodar a 0.137.0 e a 0.138.0 lado a lado:
- **Nome da 5ª posição cortado no Lócrio** ("Menor natural (Eólio)"), no computador: aparece em toda rodada. Falta ver na tela se está mesmo cortado.
- **"Quatro jeitos de ouvir":** oscila de rodada para rodada, nas duas versões. Parece ser o tempo de espera do teste, não o app. Falta confirmar.
