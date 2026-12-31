# Exercícios em Arpejos: micro arpejos e II-V-I (plano)

Leia este arquivo, o `CLAUDE.md`, o `docs/DESIGN.md` e o `docs/TABLATURA-PLANO.md`. Escrito em 31/12/2026, na v0.132.0. Etapa 1 pronta na 0.133.0; faltam as etapas 2 a 4.

## O que o Marcus decidiu
- Quer exercícios em tablatura também na aba Arpejos: **micro arpejos** e o estudo **II-V-I**.
- **Double stops** entram na tablatura de **Escalas**, porque são terças e sextas da escala, não arpejo.
- A **sobreposição de arpejos** (tocar um arpejo sobre outro acorde) não interessa agora, porque só funciona com algo soando embaixo. Entra só como variação do II-V-I, que já faz sentido sozinho.
- Os exercícios precisam fazer sentido tocados sozinhos.

## Na tela
Aba Arpejos, o mesmo bloco de tablatura das Escalas, embaixo do braço. Um bloco só, com os estudos em botões, como as famílias em Escalas: `Micro arpejos` e `II-V-I`. Play, ritmo, ligados e cifra clicável são os mesmos. A pessoa escolhe o acorde como já faz hoje e dá play. Só no computador, como em Escalas; no celular, Arpejos continua como está.

## O que já existe e deve ser reaproveitado
- `SeqTela` / `SeqMotor` (`sequencias.js`): tablatura, som, cursor, ligados, ritmo, cifra que abre no braço.
- **A mesma tela roda em Arpejos desde a 0.133.0.** `SeqTela(P)` com `P.arp` monta em `#a-seq`, com estado próprio (`fretta.seq.arp`). No motor: `FAM_ARP` (estudos), `CEL_ARP` (exercícios) e `inversoes()`. No `app.js`: `arpSync()` monta as formas (`arpCtx.grupos`), `arpPonte()` troca na ponte a cor, a cifra e as formas, e `arpX`, preenchido no `renderArp`, diz a cor e o nome de cada nota.
- **Para um estudo novo:** uma linha em `FAM_ARP` (com dois, o título vira botões sozinho), os exercícios em `CEL_ARP` e a fonte de notas em `calcula()`. Hoje `calcula`, `cifra` e `dica` só conhecem as inversões no ramo `ARP`: separar por `E.fam`. O seletor de cordas é só dos micro arpejos.
- Pelo braço, Ciclo, Ligados e Gerar estão escondidos em Arpejos (`pinta()`). O Ciclo volta na etapa 2; Ligados, na etapa 3, porque com uma nota por corda não há o que ligar.
- Tocando, `P.forma()` acende a forma inteira e apaga o resto; no II-V-I, ela pode acender o arpejo do compasso.
- `inversionShapes(tonica, tipo, inversao, cordas)`: tríades fechadas em 3 cordas vizinhas, em todo o braço. `STR_SETS[3]` tem os quatro grupos.
- `relLabel(q, semitons)`: o grau de uma nota em relação ao acorde.

## Etapas (uma por conversa, um commit cada)
1. (feita, 0.133.0) **Tablatura em Arpejos, com micro arpejos em 3 cordas.** `SeqTela` passa a rodar em Arpejos com outra fonte de notas. Exercício: as três inversões da tríade subindo pelo braço, num grupo de cordas escolhido. Desenvolve achar o acorde em qualquer região. Modelo: Opus (mexe na ponte e no motor).
2. **II-V-I em arpejos** (regra abaixo). Modelo: Opus.
3. **Micro arpejos em 2 cordas**, duas notas numa corda e uma na outra, e a passagem de um grupo de cordas para o outro. Modelo: Sonnet.
4. **Double stops, em Escalas.** Terças e sextas da escala, duas notas ao mesmo tempo. O motor hoje toca e desenha uma nota por vez (`notas[i].n`): precisa aceitar um grupo por tempo no som, na tablatura e no anel do braço. Modelo: Opus.

### Regra do II-V-I
- Um compasso por acorde: Dm7, G7, C7M. A mão não sai da região escolhida.
- Na troca, a linha vai para a nota mais próxima do acorde novo. Exemplo: F (7ª de G7) desce meio tom para E (3ª de C7M). É isso que faz a harmonia aparecer sem nada soando embaixo.
- O acorde escolhido na aba é o I: com C7M na tela, o estudo monta Dm7 e G7 antes dele. Se o acorde não for maior, a tela diz em que tom o estudo está.
- Botão **Sobreposto**: troca cada arpejo pelo que nasce na 3ª do acorde (F7M, Bm7(b5), Em7). A cifra mostra o acorde da harmonia e o arpejo tocado. Esses pares já estão em `OVERLAYS`.
- Os 12 tons pelo Ciclo que já existe. Depois, o II-V-I menor (Bm7(b5), E7, Am7).

## Conferência
Testar pela teoria: as três inversões aparecem em cada grupo de cordas, só com notas do acorde, sem passar da casa 15. No II-V-I: cada compasso só tem notas do seu arpejo, a troca de acorde anda no máximo um tom e tudo cabe na região. Olhar a tela no claro e no escuro. O teste da etapa 1 é `tools/teste-arpejo-tablatura.mjs` (12 tons, 8 tipos e 4 grupos de cordas): juntar nele o que vier.

## Sobre a apostila de sobreposição (PDF gerado por IA)
O Marcus mandou em 31/12/2026. Não usar as tablaturas nem as tabelas dela como fonte: há notas erradas (por exemplo, casas 5-8 em vez de 5-9 no arpejo de Dm(7M)). Tudo é calculado pela teoria.

## Direitos
O Marcus mandou páginas de um método impresso para explicar a ideia. Inversões por grupo de cordas são teoria comum, e o app calcula tudo. **Não** versionar as fotos nem copiar o texto ou a sequência exata dos exercícios do livro.

## Prompt para a conversa nova
> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/DESIGN.md, docs/TABLATURA-PLANO.md e docs/ARPEJOS-EXERCICIOS-PLANO.md. O prompt da vez está em docs/PROXIMO.md.
