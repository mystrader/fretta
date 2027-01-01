# Double stops: quartas, quintas e oitavas (plano)

Nada feito. Pedido do Marcus em 31/12/2026: a família tem só terças e sextas (0.136.0).

## O que entra

| Intervalo | No braço | Para que serve | Nível |
|---|---|---|---|
| Quintas | Cordas vizinhas, 2 casas à frente (3 nas cordas 3 2) | Base pesada, o power chord em duas notas | Iniciante |
| Oitavas | Pulam uma corda: 2 casas à frente em 6 4 e 5 3, 3 casas em 4 2 e 3 1 | Reforçar a melodia, som de jazz, soul e funk | Intermediário |
| Quartas | Cordas vizinhas, mesma casa (1 à frente nas cordas 3 2) | Som firme e moderno, riffs de rock e fusion | Intermediário |

**Segundas ficam de fora** por enquanto: em cordas vizinhas pedem abertura de 3 a 4 casas, e como exercício de escala rendem pouco. Podem voltar como efeito, não como sequência.

## Cuidados de teoria
- Na escala de 7 notas, uma quarta é aumentada e uma quinta é diminuta (em Dó maior, Fá e Si). Mostrar com nome e cor próprios, não esconder.
- `NOMEIV` (em `sequencias.js`) dá nome pelo número de semitons e já usa 5 como "3A" e 7 como "6d". Com quartas e quintas isso conflita: o nome tem de depender também do intervalo escolhido.
- As cores de 0.136.1 (menor violeta, maior âmbar) não servem para justas. Sugestão: justa em azul (`--k-aco`), aumentada e diminuta em rosa (`--k-tem`).
- **Pentatônica:** as quartas de rock saem do desenho dela, e hoje a família só vale em escalas de 7 notas. Contar de duas em duas notas na pentatônica dá quartas e uma terça maior. Vale abrir a família para ela só com Quartas.

## Onde mexer
`CORDAS2` (pares de cordas por intervalo), `duplasPar` e `duplasPos` já recebem o intervalo em graus: 3 para quartas, 4 para quintas, 7 para oitavas. O seletor Terças | Sextas passa a ter cinco opções: conferir se cabe na linha de controles a 1280 px.
Estender `tools/teste-double-stops.mjs` (todas as escalas, 12 tons, todos os pares).

Modelo: Opus.
