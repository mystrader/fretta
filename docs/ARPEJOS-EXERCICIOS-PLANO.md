# Exercícios em Arpejos: micro arpejos e II-V-I (plano)

Leia este arquivo, o `CLAUDE.md`, o `docs/DESIGN.md` e o `docs/TABLATURA-PLANO.md`. Escrito em 31/12/2026, na v0.132.0. Tudo pronto: as quatro etapas (0.133.0 a 0.136.0) e o II-V-I menor (0.141.0).

## O que o Marcus decidiu
- Quer exercícios em tablatura também na aba Arpejos: **micro arpejos** e o estudo **II-V-I**.
- **Double stops** entram na tablatura de **Escalas**, porque são terças e sextas da escala, não arpejo.
- A **sobreposição de arpejos** (tocar um arpejo sobre outro acorde) não interessa agora, porque só funciona com algo soando embaixo. Entra só como variação do II-V-I, que já faz sentido sozinho.
- Os exercícios precisam fazer sentido tocados sozinhos.

## Na tela
Aba Arpejos, o mesmo bloco de tablatura das Escalas, embaixo do braço. Um bloco só, com os estudos em botões, como as famílias em Escalas: `Micro arpejos`, `Em 2 cordas` e `II-V-I`. Play, ritmo, ligados e cifra clicável são os mesmos. A pessoa escolhe o acorde como já faz hoje e dá play. Só no computador, como em Escalas; no celular, Arpejos continua como está.

## O que já existe e deve ser reaproveitado
- `SeqTela` / `SeqMotor` (`sequencias.js`): tablatura, som, cursor, ligados, ritmo, cifra que abre no braço.
- **A mesma tela roda em Arpejos desde a 0.133.0.** `SeqTela(P)` com `P.arp` monta em `#a-seq`, com estado próprio (`fretta.seq.arp`). No motor: `FAM_ARP` (estudos), `CEL_ARP` (exercícios) e `inversoes()`. No `app.js`: `arpSync()` monta as formas (`arpCtx.grupos`), `arpPonte()` troca na ponte a cor, a cifra e as formas, e `arpX`, preenchido no `renderArp`, diz a cor e o nome de cada nota.
- **Para um estudo novo:** uma linha em `FAM_ARP` (com dois, o título vira botões sozinho), os exercícios em `CEL_ARP` e a fonte de notas em `calcula()`. `calcula` e `dica` separam os estudos por `ehCad()` (II-V-I) e o resto (inversões). O seletor de cordas é só dos micro arpejos; o de casas, só do II-V-I.
- Pelo braço, Ligados e Gerar estão escondidos em Arpejos (`pinta()`); o Ciclo aparece só no II-V-I. Ligados aparece só no estudo em 2 cordas, porque com uma nota por corda não há o que ligar.
- Tocando, `P.forma()` acende a forma inteira e apaga o resto; no II-V-I, acende o arpejo do compasso na região.
- `inversionShapes(tonica, tipo, inversao, cordas)`: tríades fechadas em 3 cordas vizinhas, em todo o braço. `STR_SETS[3]` tem os quatro grupos.
- `relLabel(q, semitons)`: o grau de uma nota em relação ao acorde.

## Etapas (uma por conversa, um commit cada)
1. (feita, 0.133.0) **Tablatura em Arpejos, com micro arpejos em 3 cordas.** `SeqTela` passa a rodar em Arpejos com outra fonte de notas. Exercício: as três inversões da tríade subindo pelo braço, num grupo de cordas escolhido. Desenvolve achar o acorde em qualquer região. Modelo: Opus (mexe na ponte e no motor).
2. (feita, 0.134.0) **II-V-I em arpejos** (regra abaixo).
3. (feita, 0.135.0) **Micro arpejos em 2 cordas**, duas notas numa corda e uma na outra, e a passagem de um par de cordas para o outro.
4. (feita, 0.136.0) **Double stops, em Escalas.** Terças e sextas da escala, duas notas ao mesmo tempo.

### Como os double stops foram feitos
- Desde a 0.138.0 há também quartas, quintas e oitavas, e as quartas nas pentatônicas: ver `DOUBLE-STOPS-INTERVALOS-PLANO.md`.
- Família `par` em `FAM` e `CEL`, em escala de 7 notas. Na lista `notas`, `n` é a nota grave e `j` a aguda, que soa junto; `iv` é o intervalo em semitons, escrito em cima da coluna (3m, 3M, 6m, 6M). Som, tablatura e anel leem `j`; quem não usa dupla não muda.
- Motor: `duplasPar()` num par de cordas, da pestana à casa 15 (terças em cordas vizinhas, sextas com uma corda no meio); `tercaSexta()` com a mesma nota de cima em três cordas; `duplasPos()` atravessa as cordas na posição escolhida.
- Em 3 notas por corda, a terça da primeira nota de cada corda cai na mesma corda, e duas notas na mesma corda não soam juntas. Por isso `duplasPos()` escolhe, para cada altura, as cordas em que a mão menos sai da posição: até 2 casas (3 só em escalas com terça diminuta, como a húngara). A tela avisa.
- Ponte: `P.trilha()` deixa no braço só as notas do estudo. No par de cordas a posição não vale, então a régua e as setas somem e voltam ao sair da família.
- Pelo braço, Ligados, Ciclo e Gerar não aparecem aqui: no lugar entram o intervalo e as cordas. O Ciclo em double stops ficou de fora.
- Teste: `tools/teste-double-stops.mjs`.

### Como o estudo em 2 cordas foi feito
- Família `duo`. Motor: `duplas(raiz, iv, par, casas)` dá as inversões num par, com uma digitação fixa por inversão (até cinco casas; seis só nas cordas 3 2, por causa da afinação). `diagonais()` junta a mesma forma nos pares 6 5, 4 3 e 2 1 (anda 2 casas, depois 3) e `pelasCordas()` toca essa passagem.
- As formas chegam em `C.duos`; `formasVez()` diz quais as setas da cifra percorrem. O par fica em `E.par`.
- `liga()` só liga notas da mesma forma (`v`): ao mudar de forma a mão anda, então palheta.
- Nas cordas 3 2, em poucos tons (como Si maior), uma inversão passa da casa 15. A tela avisa.

### Como o II-V-I foi feito
- Motor: `regioes5(raiz)` dá as cinco regiões (cinco casas seguidas, que têm todas as alturas); `naRegiao()`, as notas do arpejo; `compasso()` anda com a célula e vira na ponta; `linha()` testa todos os caminhos e fica com o de menor custo. Os pesos (preferir meio tom, cair na 3ª, não repetir a nota) estão nela.
- Ponte: `B.cadencia(raiz)` monta os três acordes e o arpejo sobreposto (primeiro item de `OVERLAYS`). A cor de cada nota é sempre em relação ao acorde da harmonia (`info`).
- O compasso tem sempre 4 tempos: mudar o ritmo muda a quantidade de notas, não a duração do acorde.

### Como o II-V-I menor foi feito (0.141.0)
- O motor não mudou: as regiões e a linha servem aos dois modos. Tudo está na ponte, em `B.cadencia`.
- O acorde da tela é o I. Com 3ª menor (`arpCtx.menor`), o estudo é o menor. Os botões Maior e Menor (`B.modo`) trocam o acorde da tela por m7 ou 7M e mantêm a região.
- Grafia: menor natural no II e no I, menor harmônica no V (G# em Lá menor).
- Sobreposto: Dm7, G#dim7, C7M. O V **não** usa o primeiro item de `OVERLAYS`: o m7(b5) traria a 9ª (F#), que não é do tom menor.

### Regra do II-V-I
- Um compasso por acorde: Dm7, G7, C7M. A mão não sai da região escolhida.
- Na troca, a linha vai para a nota mais próxima do acorde novo. Exemplo: F (7ª de G7) desce meio tom para E (3ª de C7M). É isso que faz a harmonia aparecer sem nada soando embaixo.
- O acorde escolhido na aba é o I: com C7M na tela, o estudo monta Dm7 e G7 antes dele. Com acorde menor, monta o II-V-I menor. Nos outros tipos (7, m7(b5), dim7), a tela diz em que tom o estudo está.
- Botão **Sobreposto**: troca cada arpejo pelo que nasce na 3ª do acorde (F7M, Bm7(b5), Em7). A cifra mostra o acorde da harmonia e o arpejo tocado. Esses pares já estão em `OVERLAYS`.
- Os 12 tons pelo Ciclo que já existe. No tom menor: Bm7(b5), E7, Am7.

## Conferência
Testar pela teoria: as três inversões aparecem em cada grupo de cordas, só com notas do acorde, sem passar da casa 15. No II-V-I: cada compasso só tem notas do seu arpejo, a troca de acorde anda no máximo um tom e tudo cabe na região. Olhar a tela no claro e no escuro. O teste da etapa 1 é `tools/teste-arpejo-tablatura.mjs` (12 tons, 8 tipos e 4 grupos de cordas): juntar nele o que vier.

## Sobre a apostila de sobreposição (PDF gerado por IA)
O Marcus mandou em 31/12/2026. Não usar as tablaturas nem as tabelas dela como fonte: há notas erradas (por exemplo, casas 5-8 em vez de 5-9 no arpejo de Dm(7M)). Tudo é calculado pela teoria.

## Direitos
O Marcus mandou páginas de um método impresso para explicar a ideia. Inversões por grupo de cordas são teoria comum, e o app calcula tudo. **Não** versionar as fotos nem copiar o texto ou a sequência exata dos exercícios do livro.

## Prompt para a conversa nova
> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/DESIGN.md, docs/TABLATURA-PLANO.md e docs/ARPEJOS-EXERCICIOS-PLANO.md. O prompt da vez está em docs/PROXIMO.md.
