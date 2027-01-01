# Tablatura e exercícios em sequência (plano)

Leia este arquivo e o `CLAUDE.md`; não precisa das fotos nem da conversa anterior. A tablatura em Arpejos (0.133.0) está em `ARPEJOS-EXERCICIOS-PLANO.md`. Status em 31/12/2026 (v0.132.0): **as cinco etapas estão prontas**, mais a família Dedos e, desde a 0.136.0, Double stops (regra em `ARPEJOS-EXERCICIOS-PLANO.md`). Motor e tela em `app/js/sequencias.js`; ponte com o braço e o som em `seqPonte`, no `app/js/app.js`; teste em `tools/teste-tablatura.mjs`.

## Decisões do Marcus
- Só no computador (o celular não ganha tablatura).
- Visual aprovado: `docs/prototipos/tablatura-escalas.js`. É injetado na tela Escalas; o cabeçalho do arquivo diz como rodar.
- Cartão logo abaixo do braço, com braço e tablatura juntos na tela. Play verde à direita.
- Sem biblioteca externa.

## O motor: célula + passo + figura + escala + posição
As notas da posição são uma lista ordenada (0 = a mais grave). Uma **célula** é uma lista de deslocamentos nessa lista. O motor toca a célula, anda o **passo** e repete até a nota da ponta.

Célula escrita em graus: `1-2-4` = deslocamentos `0,1,3`. Vale para pentatônica (5 notas) e escalas de 7. Na pentatônica o grau é a posição na escala, não o intervalo: "terças" se chama "pular uma nota".

Regras conferidas contra as tablaturas enviadas (Lá menor pentatônica, posição 1), pelo menos no trecho inicial de cada uma:

| Nome para a tela | Deslocamentos | Passo | Figura |
|---|---|---|---|
| Grupos de 3 | 0 1 2 | +1 | tercina |
| Grupos de 4 em tercina (acento cruza) | 0 1 2 3 | +1 | tercina |
| Grupos de 5 | 0 -1 -2 -3 -4 | -1 | quintina |
| Volta à primeira | 0 1 2 0 | +1 | semicolcheia |
| Salta e volta | 0 2 1 0 | +1 | semicolcheia |
| Pula uma (terças) | 0 2 | +1 | semicolcheia |
| Pula duas | 0 3 | +1 | semicolcheia |
| 1-3-4 | 0 2 3 | +1 | tercina |
| 1-3-4-5 | 0 2 3 4 | +1 | semicolcheia |
| 1-2-4-5 | 0 1 3 4 | +2 | semicolcheia |
| 1-4-6-5 | 0 3 5 4 | +2 | semicolcheia |
| Mergulha e sobe | 0 -2 -1 0 | -1 | semicolcheia |
| Bordado | 0 1 -1 0 | -2 | semicolcheia |
| Quintina em volta da nota | 0 2 1 -1 0 | -1 | quintina |
| Sextina rolada | 0 1 0 -1 0 -1 | -2 | sextina |
| Onda de 3 | 0 -1 -2 -3 -2 -1 | -2 | tercina |
| Onda de 4 | 0 -1 -2 -3 -4 -3 -2 -1 | -2 | semicolcheia |
| Onda de 6 | 0 -1 -2 -3 -4 -5 -6 -5 -4 -3 -2 -1 | -2 | tercina |

- Há também 1-2-4 (`0 1 3`, passo +1, tercina). Na página enviada aparece um Fá# que não pertence à escala e não segue a regra; parece erro de impressão. No app, seguir a regra.
- Sentido oposto: a célula é tocada de trás para a frente e o passo troca de sinal (1-3-4 subindo vira 4-3-1 descendo). É assim que as tablaturas enviadas descem.
- Família Dedos: um dedo por casa, corda por corda, sem escala. Níveis: 1 Iniciante, 2 Intermediário, 3 Avançado.
- Consequência de tela: além dos prontos, deixar a pessoa **montar a própria célula** (escolhe os graus, o passo e a figura).

## Etapas
1. (feita) **Motor e tablatura em Escalas.** Reta, grupos de 3 e 4, terças, sextas, tríades e as células da tabela. Direção: sobe, desce, vai e volta. Som, cursor na tablatura e anel na nota do braço, sincronizados. Famílias na tela: Em ordem, Saltos, Ondas, Arpejos.
2. (feita) **Célula própria** e as posições em sequência: botão "Pelo braço", `percurso()` no motor. Cada posição entra no começo de um tempo (`null` em `notas` é pausa); no vai e volta, uma sobe e a próxima desce. A etapa 3 pode reaproveitar `percurso()`, trocando a lista de posições por uma de tons.
   Ritmo na tela: `barras()` desenha hastes e barras; "Colcheia swing" (`E.sw`, só com 2 notas por tempo) muda duração, acento e metrônomo em `agenda()`.
3. (feita) **Ciclo:** botão "Ciclo" com Quartas e Quintas; `ciclo()` no motor escolhe os desenhos e "Pelo braço" decide entre ficar na região ou andar. No ciclo, tocar muda `S.s.root` e `S.s.pos` (`P.vai`), e cada nota leva o seu trecho em `N.p` (com `raiz`). Especificação original: seletor "Tons" (só este, quartas como padrão, quintas), na mesma região ou andando pelo braço. Sempre o desenho mais próximo da região atual. O círculo de quintas mostra o tom atual e o próximo.
4. (feita) **Microarpejos pelo ciclo diatônico** (regra abaixo), em Arpejos, nível Avançado. `micro()` no motor devolve as voltas (4 descendo + 4 subindo) que cabem no braço, e `escada()` as encadeia para "Pelo braço". Sem "Pelo braço", vale a volta mais perto da posição escolhida, que pode começar em outro grau. Em Ab, A e Bb, nenhuma volta que sai do 1º grau cabe inteira até a casa 15. Cada nota leva a palheta em `pal`. A volta usa casas fora do desenho de 3 notas por corda; o braço mostra o desenho mais perto (`des`).
   Função (T, S, D) em todos os Arpejos: `funcGrau()` no `app.js`, a mesma regra das Cadências, só na escala maior e nas menores (nos modos não se aplica).
5. (feita) **Ligados e desenho estendido.** Botão "Ligados": `liga()` no motor marca cada nota com `l` ('H' hammer-on, 'P' pull-off) quando a anterior está na mesma corda e posição, em outra casa. O resto é palhetado, inclusive a primeira nota ao dar play. Na tela, um arco (`.sq-arc`) com a letra; a volta continua sendo a faixa (`.sq-fx`). No som, `Au.lig` tira o ataque da guitarra gravada. Microarpejos não têm ligados: o assunto deles é a palheta.
   Desenho estendido: opção "Estendida (3 por corda)" em Digitação, só nas pentatônicas e só na aba Escalas (`S.s.ext`; `S.fing` continua valendo para Acorde × escala). São duas posições vizinhas juntas: a terceira nota de cada corda tem a mesma altura da primeira da corda seguinte. A Reta toca as 18 notas (`corrida`); as outras células usam cada altura uma vez, e `cordas()` escolhe a corda que menos obriga a mão a trocar (`u` é a mesma altura na outra corda).
   Na pestana, uma corda pode levar uma nota a mais (`scalePositions`), para a posição não pular nota.

### Cifra que abre o acorde no braço (0.132.0)
`cifraViva()` e `barraAc()` em `sequencias.js`; na ponte, `P.formas(r, q)` lista as formas e `P.forma(a, v, fim)` acende uma delas. As notas do braço são guardadas ao abrir e devolvidas ao fechar; `render()` chama `formaSai()` antes de redesenhar. Com o exercício tocando, passar o mouse não faz nada e o clique mostra o acorde sem som.

### Regra dos microarpejos
Quatro tétrades descendo 7-5-3-1, fundamentais caindo em quartas (C, G, D, A); sobe um grau; quatro subindo 1-3-5-7, fundamentais subindo em quartas (B, E, A, D); sobe um grau e repete, numa região mais alta. Digitação: 4 notas em 3 cordas. Descendo 2-1-1 (palheta baixo, cima, cima, cima); subindo 1-1-2 (baixo, baixo, baixo, cima). O exercício de origem vai até a casa 20 e o braço do Fretta mostra até a 15.

## Onde mexer (app/js/app.js)
- `scalePos` / `scalePositions` / `cagedBox`: devolvem as notas da posição com corda e casa (`s`, `f`). É a fonte do motor.
- `hearPlay` / `hearPulse` / `hearStop`: som atual da escala. Usa só a altura e `setTimeout`, e acende por nome de nota. Para o cursor sincronizado, o novo motor precisa levar corda e casa e agendar pelo relógio do áudio.
- `pluck`: toca a nota.
- Testes: criar `tools/teste-tablatura.mjs` com `abre`/`fecha` de `tools/app-simulado.mjs`. O motor deve ser testado contra a tabela acima.

## Direitos
As páginas enviadas são de método impresso. Célula é ideia genérica e pode ir para o app com nome próprio. **Não** versionar as fotos nem copiar as frases prontas (as que não saem de uma regra) nem as dos guitarristas citados por nome.
