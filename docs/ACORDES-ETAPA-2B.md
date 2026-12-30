# Acordes, etapa 2B: extensões explicadas (código)

Versão 0.93.0. Modelo: Sonnet 5.6. Rascunho da 2A aprovado em 30/12/2026.
As regras gerais continuam no documento das etapas. Este arquivo guarda o que foi decidido.

Rascunho (estrutura e textos; cores e componentes vêm do CSS do app):
https://claude.ai/artifact/6m91rZ52B34wrsFxhkTnF4

## Decisões aprovadas

1. Só a tensão que dá nome ao acorde é obrigatória. A 9ª de `13` e `m11` pode sair. O `must` atual já faz isso: **não mudar `must`**.
2. Escada do `13`: C → C7 → C13. Nas formas C e G a 9ª e a 13ª entram juntas: destacar só a 13ª.
3. A 11ª sobre `7b9` (frígio dominante) aparece como **evitar**, porque bate com a 3ª maior.

## Bloco "Monte o acorde"

- Abaixo do braço e do nome do acorde, antes de Tônica e Tipo. Sem menu novo.
- Botões da escada em sequência; o ativo em azul escuro. O passo seguinte mostra "+ nota, o nome".
- Clicar muda o tipo do acorde e o seletor Tipo. Os passos acima continuam visíveis ao descer.
- Manter a mesma forma CAGED e o mesmo baixo entre os passos (sem a forma, vale a regra do Auto).
- Nota nova em amarelo (#F2B632) com contorno. Texto sempre acompanha a cor.
- Cartão com dois grupos: **Base** (1 3 5 7) e **Extensões** (9 11 13), com legendas `fica`, `pode sair`, `nova`, `cabe`, `evitar`.
- A 6ª ocupa a casa da 7ª; a 4ª e a 2ª suspensas ocupam a casa da 3ª.
- "Ouvir a diferença": botão verde, à direita, com ícone. Não aparece no passo da tríade.
- Desktop: cartões lado a lado com a mesma altura.
- 375 px, nesta ordem: escada, frase, botão, Base, Extensões, "Faltou dedo?".
- `sus2` e `5` não têm escada: esconder o bloco.

## Escadas

| Tipo atual | Escada |
|---|---|
| maj, maj7, maj9 | maj → maj7 → maj9 |
| maj7#11 | maj → maj7 → maj7#11 |
| 6, 69 | maj → 6 → 69 |
| add9 | maj → add9 |
| 7, 9 | maj → 7 → 9 |
| 13, 7b9, 7#9, 7#11, 7b13 | maj → 7 → tipo |
| 7b5 | maj → 7 → 7b5 (troca de nota) |
| min, m7, m9 | min → m7 → m9 |
| m11 | min → m7 → m11 |
| madd9, m6, mMaj7 | min → tipo |
| dim, m7b5 | dim → m7b5 |
| dim7 | dim → dim7 |
| aug, 7#5 | aug → 7#5 |
| maj7#5 | aug → maj7#5 |
| sus4, 7sus4, 7sus49 | sus4 → 7sus4 → 7sus49 |

Se o tipo já está na escada aberta, só muda o passo ativo.

## O que pode sair

- Pode: tônica, 5ª justa e, em `13` e `m11`, a 9ª.
- Nunca: 3ª (ou 4ª suspensa), 6ª, 7ª, a tensão que dá nome, 5ª alterada.
- Texto: "Faltou dedo? Tire primeiro a tônica, se o baixo já toca essa nota. Depois, a 5ª. A 3ª, a 7ª e a 9ª ficam: são elas que dizem qual é o acorde."
- Ajustar as notas citadas ao acorde. Sem 5ª justa, tirar a frase da 5ª. Em `13` e `m11`, acrescentar "A 9ª também pode sair."
- Na tríade: "Na tríade, as três notas ficam."
- Não mexer na ordem de `slashShapes`.
- Conferido em Dó nas formas E, A, D, C e G: entre os passos só a 5ª justa some. Quando sumir, avisar "A 5ª saiu para caber."

## Ouvir a diferença

- Toca a forma atual com as cordas da nota nova abafadas e depois completa.
- `7b5`: toca a forma do `7` e depois a do `7b5`.
- Se a nota nova é o baixo invertido, toca a forma do passo anterior e depois a atual.
- Usa o instrumento escolhido. Repetir ou trocar de passo interrompe o som anterior.

## Cabe / evitar

- `analyzeChordScale(root, tipo, escala, rule)` com a primeira escala de `CHORD_SCALES[tipo]`, passando o `rule` dela. Sem entrada, usar `CM_FALL`.
- Corrigir em `modelo-caged.js`: 11ª justa sobre acorde com 3ª maior vira `avoid` (avoidFrom = 3ª) em `7b9` + `phrdom`.
- Não mexer em `blues` sobre `7` e `7#9`.
- Conferir a tela Acorde × escala e o `suggestScale`.

**Aprovado em 30/12/2026 (0.93.1):** o mesmo choque em `7` + `phrdom`, `7` + `mixb6`, `7b13` + `mixb6` e `maj7#5` + `ion5` também marca a 11ª como evitar.

## Frases

Título do cartão: "A nota nova é Ré, a 9ª" (seguir a tônica e a nota).

| Passo | Frase |
|---|---|
| Tríade | É a base do acorde. Suba um passo para ouvir o que cada nota acrescenta. |
| C → C7M | Fica meio tom abaixo da tônica: deixa o acorde macio e sofisticado, bom para repousar em bossa, jazz e balada. |
| C → C7 | Fica um tom abaixo da tônica e cria atrito com a 3ª: o acorde pede para resolver, mas no blues pode ficar parado. |
| Cm → Cm7 | Fica um tom abaixo da tônica: tira o peso do menor e deixa o som mais solto, bom para soul, funk e bossa. |
| Cm → Cm(7M) | Fica meio tom abaixo da tônica, num acorde menor: som de suspense, bom de passagem entre o menor e o m7. |
| Cdim → Cm7(b5) | Fica um tom abaixo da tônica, sobre a tríade diminuta: som escuro e instável, bom antes do dominante nos tons menores. |
| Cdim → Cdim7 | Fica um tom e meio abaixo da tônica: tensão total, boa para ligar dois acordes vizinhos, como C, C#dim7 e Dm7. |
| Csus4 → C7sus4 | Fica um tom abaixo da tônica, sem a 3ª por perto: som suspenso, bom logo antes do acorde com 7ª. |
| Caug → C7(#5) | Fica um tom abaixo da tônica e se soma à 5ª aumentada: puxa com força para o acorde uma quarta acima. |
| Caug → C7M(#5) | Fica meio tom abaixo da tônica e se soma à 5ª aumentada: som flutuante, melhor de passagem do que de repouso. |
| C → C6 | Fica um tom acima da 5ª: som doce e antigo, um repouso que substitui a 7ª maior quando a melodia está na tônica. |
| Cm → Cm6 | Fica um tom acima da 5ª e cria atrito com a 3ª menor: som melancólico, bom para terminar em samba e bossa. |
| C7 → C7(b5) | A 5ª desce meio tom, sem nota a mais: som áspero e moderno, bom no dominante que resolve meio tom abaixo. |
| C7M → C7M(9) | É a 2ª nota da escala, uma oitava acima: abre o acorde sem brigar com as outras notas, bom no repouso de bossa, soul e R&B. |
| C → Cadd9 | É a 2ª nota da escala, uma oitava acima, sem 7ª no caminho: som aberto e limpo, bom em pop, rock e folk. |
| Cm → Cm(add9) | É a 2ª nota da escala, uma oitava acima, a meio tom da 3ª menor: um atrito bonito, bom para dedilhado em balada. |
| C7 → C9 | É a 2ª nota da escala, uma oitava acima: deixa o dominante mais cheio, a cara do funk, do soul e do blues. |
| Cm7 → Cm9 | É a 2ª nota da escala, uma oitava acima: adoça o menor sem tirar o clima, bom em neo soul, bossa e jazz. |
| C6 → C6/9 | É a 2ª nota da escala, uma oitava acima: junto com a 6ª, dá um final brilhante e sem tensão, bom em samba e jazz. |
| C7sus4 → C7sus4(9) | É a 2ª nota da escala, uma oitava acima: suspensão cheia e moderna, boa para segurar o dominante antes de resolver. |
| C7 → C7(b9) | Fica meio tom acima da tônica: som tenso e dramático, bom no dominante que resolve em acorde menor. |
| C7 → C7(#9) | Tem o mesmo som da 3ª menor, junto com a 3ª maior: um choque áspero, a cara do blues-rock e do funk. |
| Cm7 → Cm11 | É a 4ª, uma oitava acima, sem briga com a 3ª menor: som aberto e moderno, bom em soul e jazz. |
| C7M → C7M(#11) | É a 4ª aumentada, uma oitava acima: som brilhante e flutuante, bom no quarto grau do tom maior. |
| C7 → C7(#11) | É a 4ª aumentada, uma oitava acima: som moderno e meio ácido, bom no dominante que resolve meio tom abaixo. |
| C7 → C7(b13) | Fica meio tom acima da 5ª: som sombrio, bom no dominante que resolve em menor. Tire a 5ª, para as duas não baterem. |
| C7 → C13 | É a 6ª, uma oitava acima: deixa o dominante cheio e quente, bom em blues, samba e jazz. |
| 11ª sobre 3ª maior (evitar) | Fica meio tom acima da 3ª. Passe por ela, mas não pare nela. |

As frases valem para qualquer tônica. Só o exemplo do `dim7` cita acordes e precisa seguir a tônica.

## Testes antes do código

- Cada escada em cada forma existente: a nota nova soa e só a 5ª justa pode sumir (exceções: `13` nas formas C e G, e `7b5`).
- "Ouvir a diferença": o primeiro acorde é o segundo sem a nota nova.
- "Pode sair" nunca marca nota proibida.
- `7b9` em Fá mostra "evitar" no bloco e em Acorde × escala.
- Todo passo que soma ou troca nota tem frase.
- Baixo na 3ª se mantém entre os passos.
- 375 px e computador, claro e escuro, com contraste do amarelo, verde e vermelho no escuro.
