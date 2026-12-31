# Tablatura e exercícios em sequência (plano)

Só no computador. Protótipo visual: `docs/prototipos/tablatura-escalas.js` (injetar na tela de Escalas). Sem biblioteca externa. Status: nada construído no app ainda.

## Versão 1: um tom, na tela Escalas
- Famílias: **Em ordem** (reta, grupos de 3, grupos de 4), **Intervalos** (terças, sextas), **Arpejos** (tríades). Depois: quartas, tétrades, 1-2-3-5.
- Direção: sobe, desce, vai e volta. Opção "Alternar" (um par sobe, o outro desce).
- Grupos de 3 e tríades em tercina. Na pentatônica, "terças" vira "pular uma nota".
- Som, cursor na tablatura e anel na nota do braço, sincronizados. O som da escala hoje só conhece a altura; precisa passar a levar corda e casa.
- Segue o desenho escolhido (3 notas por corda ou vertical). Braço e tablatura cabem juntos na tela.

## Versão 2: ciclo
- Seletor "Tons": só este, ciclo de quartas (padrão), ciclo de quintas. Mesma região ou andando pelo braço.
- Sempre o desenho mais próximo da região atual. O círculo de quintas mostra o tom atual e o próximo.

## Versão 3: microarpejos pelo ciclo diatônico
Regra tirada de um exercício de estudo do Marcus (arpejos do campo de C sobre Dm7, em semicolcheias, estilo Frank Gambale):
1. Quatro tétrades descendo, cada fundamental uma quarta abaixo da anterior (C, G, D, A), tocadas 7-5-3-1.
2. Sobe um grau da escala.
3. Quatro tétrades subindo, cada fundamental uma quarta acima (B, E, A, D), tocadas 1-3-5-7.
4. Sobe um grau e repete. A cada volta a região sobe no braço.

- Digitação: 4 notas em 3 cordas. Descendo 2-1-1 (palheta: baixo, cima, cima, cima); subindo 1-1-2 (baixo, baixo, baixo, cima). Não é 3 notas por corda.
- A regra acertou as notas dos 24 arpejos da primeira página do exercício. Falta conferir a segunda página nota a nota.
- Vale para qualquer escala de 7 notas e qualquer tom. A tablatura precisa mostrar cifra sobre cada grupo e sentido da palheta.
- O original sobe até a casa 20; o braço do Fretta mostra até a 15.

## Padrões enviados pelo Marcus
- Preferir guardar a regra e gerar as notas. Padrão sem regra: lista de corda, casa e palheta.
- Trecho copiado de livro ou de solo gravado não é versionado nem publicado (ver CLAUDE.md).
