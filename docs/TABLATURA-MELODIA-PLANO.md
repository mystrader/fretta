# Escrever a melodia em tablatura, na Bateria (plano)

**Etapas 1 e 2 feitas** (0.139.0 e 0.140.0, 01/01/2027). Ideia do Marcus em 31/12/2026: além do piano roll, poder escrever em tablatura onde for viável, nas faixas de cima da Bateria.

## Onde vale
| Faixa | Vale? | Por quê |
|---|---|---|
| Melodia | Sim, primeiro | Guarda altura e duração por casa. Tablatura é outra vista da mesma nota |
| Baixo | Depois | Guarda grau do acorde, não altura. Escrever casa e corda exige converter, e a linha deixa de acompanhar a troca de acorde |
| Acordes e Pad | Não | Já têm editor de cifra; casa por casa seria mais lento |

## Como seria
No editor da melodia (`drRollBox`), um seletor **Rolo | Tablatura**. São seis linhas, as mesmas colunas e os mesmos compassos. Clicar numa corda e digitar a casa; as setas andam. Ouvir, loop, força e gravar continuam os mesmos, porque a melodia é uma só: escrever numa vista aparece na outra.

## Limites que precisam estar claros
- **Uma nota por vez.** A melodia guarda uma nota por casa (`S.dr.ml[casa] = {m, l, o, v}`): não dá para escrever acorde nem double stop. Mudar isso mexe no som, no MIDI e nas ferramentas do Claude, e fica fora.
- **Sem tercina.** A melodia só tem casas inteiras.
- **A corda é escolha de quem escreve.** A mesma altura existe em várias cordas. Precisa de um campo novo (`s`), opcional; nota sem ele (gerada, cantada ou tocada no teclado) vai para a corda mais perto da nota anterior, como `cordas()` já faz em `sequencias.js`.
- **Fora do braço.** Nota abaixo do Mi grave ou acima da casa 15 aparece apagada, com aviso, nunca some.

## Etapas
1. (feita, 0.139.0) **Ver** a melodia em tablatura, só leitura, com o cursor. Já serve para tirar no violão o que foi gerado ou cantado. Modelo: Opus.
2. (feita, 0.140.0) **Escrever:** clicar, digitar a casa, apagar, arrastar de corda. Modelo: Opus.
3. **Baixo**, só leitura. Modelo: Sonnet.

Só no computador, como as outras tablaturas.

## Como a etapa 1 foi feita
- **Vista:** `dRoll.tab` (guardado em `fretta_roll`) e `ehTab()`, que só vale a partir de 960 px. `build()` troca as linhas de altura por seis cordas; cabeçalho, loop, força e cursor são os mesmos. As notas são `.tb-n`, feitas em `paintTab()`.
- **Cordas:** `TabMel.digita(alturas)`, em `app/js/tablatura-melodia.js`. Não usa o `cordas()` de `sequencias.js`: ele só desempata duas opções e economiza troca de corda, o que aqui faria a mão correr numa corda só. O novo acompanha a posição da mão (dedo 1) e escolhe o caminho mais curto na melodia inteira.
- **Corda escolhida:** campo opcional `c` da nota = corda * 100 + casa (`TabMel.cod`). Se a altura mudar em outro lugar (Rolo, oitava, variar), a conta não bate e a escolha é ignorada; não é preciso apagar nada.
- **Escrita:** `tc` é o cursor (`.tb-cu`), `tabTecla` o teclado, `tabDesce/tabMove/tabSobe` o mouse. `tabFixa()` grava as cordas à vista antes da primeira mudança, para as outras notas não trocarem de lugar.
- **Limite:** precisa de teclado. Em tablet deitado dá para ver e arrastar, mas não digitar a casa.
- **Teste:** `tools/teste-tablatura-melodia.mjs`.

O Marcus esperava a escrita desde o começo: a etapa 1 sozinha pareceu erro. Em ideia dele que tenha "escrever" no nome, não entregar só a leitura.
