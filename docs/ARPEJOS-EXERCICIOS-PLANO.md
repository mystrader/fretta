# Exercícios em Arpejos: micro arpejos e double stops (plano)

Leia este arquivo, o `CLAUDE.md`, o `docs/DESIGN.md` e o `docs/TABLATURA-PLANO.md`. Nada daqui está feito. Escrito em 31/12/2026, na v0.132.0.

## O que o Marcus decidiu
- Quer exercícios em tablatura também na aba Arpejos: **micro arpejos** e **double stops**.
- A **sobreposição de arpejos** (tocar um arpejo sobre outro acorde) não interessa agora, porque só funciona com algo soando embaixo. Fica como etapa opcional, no fim.
- Os exercícios precisam fazer sentido tocados sozinhos.

## Na tela
Aba Arpejos, o mesmo bloco de tablatura das Escalas, embaixo do braço. A pessoa escolhe o acorde como já faz hoje e dá play. Só no computador, como em Escalas; no celular, Arpejos continua como está.

## O que já existe e deve ser reaproveitado
- `SeqTela` / `SeqMotor` (`sequencias.js`): tablatura, som, cursor, ligados, ritmo, cifra que abre no braço. Hoje a tela é montada só em `#s-seq` e lê a escala por `sync()`.
- `inversionShapes(tonica, tipo, inversao, cordas)`: tríades fechadas em 3 cordas vizinhas, em todo o braço. `STR_SETS[3]` tem os quatro grupos.
- `relLabel(q, semitons)`: o grau de uma nota em relação ao acorde.

## Etapas (uma por conversa, um commit cada)
1. **Tablatura em Arpejos, com micro arpejos em 3 cordas.** `SeqTela` passa a rodar em Arpejos com outra fonte de notas. Exercício: as três inversões da tríade subindo pelo braço, num grupo de cordas escolhido. Desenvolve achar o acorde em qualquer região. Modelo: Opus (mexe na ponte e no motor).
2. **Micro arpejos em 2 cordas**, duas notas numa corda e uma na outra, e a passagem de um grupo de cordas para o outro. Modelo: Sonnet.
3. **Double stops.** Terças e sextas da escala, duas notas ao mesmo tempo. O motor hoje toca e desenha uma nota por vez (`notas[i].n`): precisa aceitar um grupo por tempo no som, na tablatura e no anel do braço. Modelo: Opus.
4. **(opcional) Sobreposição.** Só fazer se o Marcus pedir. O acorde de base soa, e a tela mostra o grau de cada nota sobre ele. Sobre Dm7: F dá b3 5 b7, C dá b7 9 11, G dá 11 13 1. `OVERLAYS` (`modelo-caged.js`) já lista os arpejos que soam bem sobre cada acorde; em `m7` falta a tríade maior da 4ª (`off: 5`). Modelo: Opus.

## Conferência
Testar pela teoria: as três inversões aparecem em cada grupo de cordas, só com notas do acorde, sem passar da casa 15. Olhar a tela no claro e no escuro.

## Direitos
O Marcus mandou páginas de um método impresso para explicar a ideia. Inversões por grupo de cordas são teoria comum, e o app calcula tudo. **Não** versionar as fotos nem copiar o texto ou a sequência exata dos exercícios do livro.

## Prompt para a conversa nova
> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/DESIGN.md, docs/TABLATURA-PLANO.md e docs/ARPEJOS-EXERCICIOS-PLANO.md. Faça a etapa 1 (tablatura em Arpejos, com micro arpejos em 3 cordas). Commit no fim, sem push, e me diga a versão.
