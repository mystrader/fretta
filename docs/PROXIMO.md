# Próximo passo

Atualizado em 01/01/2027, na v0.142.1. Este arquivo é reescrito no fim de cada pedido: diz o que acabou, o que vem agora e o prompt pronto.

## Acabou de ficar pronto
- **0.142.1:** o teclado na tela só abre pelo botão Teclado; saiu o alfinete que o abria junto com o editor.
- **0.142.0:** cinco levadas de acordes na Bateria: Semicolcheias, Salsa, Jazz sincopado, Contratempo (4/4 ternário) e Samba. Rock 16, Salsa, Bebop e os sambas já abrem na deles.
- **0.141.1:** o teste que reprovava em Escalas. Eram erros dos dois lados: o teste esperava pouco, e o app não avisava que o som estava baixando nem deixava cancelar. O nome cortado na régua era real e acontecia em vários modos.

**Antes de seguir:** aplicar o patch (se ainda não estiver no Mac), dar o push e, com a guitarra:
1. Bateria, estilos Salsa, Bebop, Samba e Rock 16: a levada soa como o estilo? As batidas foram escritas e testadas sem ninguém ouvir.
2. Salsa e Samba: quando o acorde troca num compasso em que a levada não bate no tempo 1, ele entra um pouco depois, de propósito. Incomoda?
3. Arpejos, II-V-I, Menor: dá para ouvir a harmonia mudar só com a linha?
4. A mesma tela, com Sobreposto: o G#dim7 sobre o E7 soa como você espera?
5. Bateria, Melodia, Tablatura: escrever um riff seu de dois compassos. O que atrapalhou? O cursor fica na nota depois de digitar; você prefere que ele ande sozinho?
6. Escalas, qualquer exercício: o clique do metrônomo está na altura certa?
7. Double stops: quintas nas cordas 6 5 e 5 4 embolam?

Ainda por olhar, da 0.137.0: o Início no computador e no celular, e se Cadências faz falta no menu de baixo. Se usar o Fretta pelo Claude, publicar o MCP de novo, para ele saber abrir o Início e conhecer as levadas novas.

## Agora: ajustes do Início depois do uso
Modelo: **Sonnet**. Depende de você ter usado o Início: anote antes o que incomodou. Conversa nova, com a pasta do Fretta conectada. Colar e completar:

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md, docs/DESIGN.md e a etapa 3 de docs/TELA-INICIAL-PLANO.md. Faça os ajustes do Início. O que me incomodou usando: (escreva aqui). Commit no fim, sem push, me diga a versão e atualize o docs/PROXIMO.md.

## Fila

| Ordem | O quê | Modelo | Plano |
|---|---|---|---|
| 1 | Ajustes do Início depois do uso | Sonnet | `TELA-INICIAL-PLANO.md`, etapa 3 |
| 2 | Backing tracks em "Tocar junto": escolher as faixas e religar | Opus | sem plano ainda; o tocador antigo está pronto e desligado em `app.js` (`BT`) |
| 3 | Baixo em tablatura, só leitura | Sonnet | `TABLATURA-MELODIA-PLANO.md`, etapa 3 |

## Para saber
Rodar um teste por vez. Com vários juntos, `teste-inversoes.mjs` pode reprovar o contraste no escuro: ele mede a cor no meio da transição. Sozinho, passa.
