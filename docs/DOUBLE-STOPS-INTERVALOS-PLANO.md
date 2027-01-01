# Double stops: quartas, quintas e oitavas

**Feito na 0.138.0** (31/12/2026). Antes a família tinha só terças e sextas (0.136.0).

## O que entrou

| Intervalo | No braço | Para que serve |
|---|---|---|
| Quartas | Cordas vizinhas, mesma casa (1 à frente nas cordas 3 2) | Som firme e moderno, de rock e fusion |
| Quintas | Cordas vizinhas, 2 casas à frente (3 nas cordas 3 2) | Base pesada, o power chord em duas notas |
| Oitavas | Pulam uma corda: 2 casas à frente em 6 4 e 5 3, 3 casas em 4 2 e 3 1 | Melodia reforçada, de jazz, soul e funk |

Valem em todos os exercícios da família, menos Terça e sexta, que já traz os dois intervalos dela.

## Decisões
- **Nome:** `nomeIv(semitons, intervalo)` depende do intervalo escolhido (5 semitons: 3A nas terças, 4J nas quartas). A dupla já sai do motor com `nm`.
- **Cor** (`corIv`): menor violeta, maior âmbar, justa azul (`--k-aco`), aumentada e diminuta rosa (`--k-tem`). A legenda mostra só o que está na tela.
- **Trítono** (quarta aumentada, quinta diminuta): aparece com nome, cor e uma frase na dica.
- **Seletor:** cinco nomes não cabem na linha a 1440 px. O escolhido mostra o nome; os outros, 3ª, 4ª, 5ª, 6ª, 8ª. O para que serve está na dica e ao passar o mouse.
- **Nível:** continua no exercício. O intervalo não tem nível próprio, para não haver dois níveis na mesma linha.
- **Pentatônica:** só quartas, contando de duas em duas notas: quatro quartas justas e uma terça maior. `dasQuartas()` libera maior, menor, as de blues e a yo; as que têm semitom (hirajoshi, insen, iwato, kumoi) ficam sem a família.
- **Escala enigmática:** uma quinta pede abertura de 5 casas nas cordas 3 2. Fica de fora desse par, e a dica avisa.
- **Segundas ficam de fora:** em cordas vizinhas pedem abertura de 3 a 4 casas, e como exercício de escala rendem pouco.

Teste: `tools/teste-double-stops.mjs`.
