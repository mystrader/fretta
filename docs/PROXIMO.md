# Próximo passo

Atualizado em 31/12/2026, na v0.138.0. Este arquivo é reescrito no fim de cada pedido: diz o que acabou, o que vem agora e o prompt pronto.

## Acabou de ficar pronto
- **0.138.0:** double stops com quartas, quintas e oitavas, além das terças e sextas. Nas pentatônicas maior, menor e blues, a família aparece com as quartas.

**Antes de seguir:** dar o push e, com a guitarra, em Escalas, Double stops:
1. Quintas nas cordas 6 5 e 5 4: se o som das duas notas juntas fica pesado sem embolar.
2. Oitavas: se a dica de abafar a corda do meio basta.
3. Quartas em Lá menor pentatônica, em Pelas cordas: se o caminho das duplas é o que a mão faria.
4. No seletor, se "3ª 4ª 5ª 6ª 8ª" com o nome só no escolhido está claro.

Ainda por olhar, da 0.137.0: o Início no computador e no celular, e se Cadências faz falta no menu de baixo. Se usar o Fretta pelo Claude, publicar o MCP de novo, para ele saber abrir o Início (a 0.138.0 não mexeu no MCP).

## Agora: ver a melodia da Bateria em tablatura
Só a etapa 1 do plano: leitura, com o cursor. Escrever em tablatura (etapa 2) só depois de o Marcus usar esta.
Modelo: **Opus**. Conversa nova, com a pasta do Fretta conectada. Colar:

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md, docs/DESIGN.md e docs/TABLATURA-MELODIA-PLANO.md. Faça só a etapa 1: ver a melodia da Bateria em tablatura, leitura com o cursor. Commit no fim, sem push, me diga a versão e atualize o docs/PROXIMO.md.

## Fila

| Ordem | O quê | Modelo | Plano |
|---|---|---|---|
| 1 | Ver a melodia da Bateria em tablatura (etapa 1) | Opus | `TABLATURA-MELODIA-PLANO.md` |
| 2 | II-V-I menor (Bm7(b5), E7, Am7) | Opus | `ARPEJOS-EXERCICIOS-PLANO.md`, regra do II-V-I |
| 3 | Ajustes do Início depois do uso | Sonnet | `TELA-INICIAL-PLANO.md`, etapa 3 |
| 4 | Escrever a melodia em tablatura (etapa 2), se a 1 tiver uso | Opus | `TABLATURA-MELODIA-PLANO.md` |

## Pendência antiga
`tools/teste-escalas.mjs` reprova desde antes da 0.136.0. São dois casos diferentes, vistos ao rodar a 0.137.0 e a 0.138.0 lado a lado:
- **Nome da 5ª posição cortado no Lócrio** ("Menor natural (Eólio)"), no computador: aparece em toda rodada. Falta ver na tela se está mesmo cortado.
- **"Quatro jeitos de ouvir":** oscila de rodada para rodada, nas duas versões. Parece ser o tempo de espera do teste, não o app. Falta confirmar.
