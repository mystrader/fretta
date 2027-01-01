# Próximo passo

Atualizado em 01/01/2027, na v0.140.0. Este arquivo é reescrito no fim de cada pedido: diz o que acabou, o que vem agora e o prompt pronto.

## Acabou de ficar pronto
- **0.140.0:** escrever a melodia da Bateria em tablatura, com a cara da tablatura das Escalas. O menu "Gerar" não sai mais da janela.
- **0.139.2:** gerar por arpejo não sobe mais de oitava, botão "Trazer para o braço" e chave Rolo | Tablatura ao lado do título.
- **0.139.1:** "Tocar junto" desativado, com aviso; rótulo "Intervalo" nos double stops.

**Antes de seguir:** dar o push e, com a guitarra:
1. Bateria, Melodia, Tablatura: escrever um riff seu de dois compassos. O que atrapalhou?
2. Depois de digitar, o cursor fica na nota e a seta anda. Você prefere que ele ande sozinho?
3. Escalas, qualquer exercício: o clique do metrônomo está na altura certa?
4. Double stops: quintas nas cordas 6 5 e 5 4 embolam?

Ainda por olhar, da 0.137.0: o Início no computador e no celular, e se Cadências faz falta no menu de baixo. Se usar o Fretta pelo Claude, publicar o MCP de novo, para ele saber abrir o Início.

## Agora: II-V-I menor em Arpejos
Modelo: **Opus**. Conversa nova, com a pasta do Fretta conectada. Colar:

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md, docs/DESIGN.md e docs/ARPEJOS-EXERCICIOS-PLANO.md. Faça o II-V-I menor em Arpejos (Bm7(b5), E7, Am7), seguindo a regra do II-V-I do plano. Commit no fim, sem push, me diga a versão e atualize o docs/PROXIMO.md.

## Fila

| Ordem | O quê | Modelo | Plano |
|---|---|---|---|
| 1 | II-V-I menor (Bm7(b5), E7, Am7) | Opus | `ARPEJOS-EXERCICIOS-PLANO.md`, regra do II-V-I |
| 2 | `teste-escalas.mjs`: descobrir se "quatro jeitos de ouvir" é erro do app | Opus | pendência abaixo |
| 3 | Ajustes do Início depois do uso | Sonnet | `TELA-INICIAL-PLANO.md`, etapa 3 |
| 4 | Backing tracks em "Tocar junto": escolher as faixas e religar | Opus | sem plano ainda; o tocador antigo está pronto e desligado em `app.js` (`BT`) |
| 5 | Baixo em tablatura, só leitura | Sonnet | `TABLATURA-MELODIA-PLANO.md`, etapa 3 |

## Pendência antiga
`tools/teste-escalas.mjs` reprova desde antes da 0.136.0:
- **Nome da 5ª posição cortado no Lócrio** ("Menor natural (Eólio)"), no computador: aparece em toda rodada. Falta ver na tela se está mesmo cortado.
- **"Quatro jeitos de ouvir":** antes oscilava; em 01/01/2027 reprovou nas quatro telas, igual na 0.138.0 e na 0.139.1. Pode ser erro de verdade no app.
