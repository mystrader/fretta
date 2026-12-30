# Plano: novas ferramentas do Claude e melhorias de estudo

Para executar em conversa nova, **uma etapa por conversa**. Escrito em 28/12/2026, com o código na 0.73.1. Os números de linha mudam: procurar pelos nomes.

## Como executar

1. Ler o `CLAUDE.md` e, aqui, só a etapa da vez.
2. Pegar a primeira etapa com status "a fazer". Não adiantar a seguinte.
3. Implementar, conferir pelo "Pronto quando" e seguir a rotina de fechamento.
4. Marcar o status na tabela, com a versão.

Pedido para colar na conversa nova:

> Leia o CLAUDE.md e o docs/PLANO-FERRAMENTAS.md. Faça a próxima etapa a fazer, siga a rotina de fechamento e pare.

## Etapas

| # | Etapa | Modelo | Status |
|---|---|---|---|
| 1 | Lista de peças da bateria (`drumPieces`) | Sonnet | feito (0.75.0) |
| 2 | Abrir telas (`openPanel`) | Sonnet | feito (0.76.0) |
| 3 | Fixar escala (`pinScale`) | Sonnet | feito (0.77.0) |
| 4 | Trocar acorde (`suggestSwap`, `swapChord`) | Sonnet | feito (0.74.0) |
| 5 | Botão "Trocar" e antes/depois nas Cadências | Sonnet | feito (0.78.0) |
| 6 | Peça nova: palma | Sonnet | feito (0.79.0) |
| 7 | Gravar cantando (solfejo), em 8 passos: um por conversa | Sonnet (plano do Opus pronto) | feito (0.84.1) |
| 8 | Navegar pelas seções conversando (`openTab`) e estudar acorde × escala, arpejo e inversão | Sonnet | feito (0.88.0) |
| 9 | Arrastar para reposicionar (faixas da bateria, peças, blocos), sem conflito com a seleção de compasso | Opus planeja, Sonnet executa | feito (0.81.0): só o compasso da Bateria |
| 10 | MIDI: cobrir todos os controles da tela no mapeamento e revisar a exportação `.mid` (bateria, acordes e baixo) | Sonnet | em espera (29/12/2026) |
| 11 | Mapear botões de pedal (footswitch) para ações: play/stop, virada, pad. Não altera os mapeamentos de knob e pad já existentes | Opus planeja, Sonnet executa | em espera (29/12/2026) |

Se o Sonnet errar a mesma coisa duas vezes, passar aquela etapa para o Opus.

## Como uma ferramenta entra

Tudo fica no bloco da `window.FrettaAPI`, em `app/js/app.js`.

1. Descrever no catálogo, junto de `name: 'suggestNext'` (descrição, `inputSchema`, `returns`).
2. Escrever a função e expor no objeto da `FrettaAPI`. Ela recebe **um objeto só**; a lista `SOLTOS` é para as antigas.
3. Se só lê, ou se mexe em algo que `foto()` não guarda, incluir o nome em `LE`. Fora de `LE`, ela entra no `undo`.
4. Erro volta como `{ok: false, error: '...'}`, dizendo o que é aceito.
5. Regenerar `mcp/tools.json` com `FrettaAPI.describe()` e acrescentar a linha em `docs/MCP.md`.
6. Se o Claude precisar saber quando usar, uma linha em `INSTRUCOES` (`mcp/ferramentas.mjs`).

## 1. `drumPieces`

**Por quê:** o Claude chutou a letra "p" para palma, e "p" é o pedal do chimbal.

- Devolve `[{id, name, hits}]` a partir de `DRL`, sem as linhas com `fx`. `hits` = batidas na grade atual.
- Só leitura: entra em `LE`.
- Em `setRow`, `setDivision` e onde mais houver "peça não encontrada", o erro passa a listar os ids e nomes válidos.

**Pronto quando:** pedir "palma" devolve um erro com a lista de peças, e nada muda na grade.

## 2. `openPanel`

**Por quê:** hoje nenhuma ferramenta abre uma janela, como o piano roll.

- `panel` (obrigatório) e `bar` (opcional, começa em 1). Janelas da Bateria:

| `panel` | Abre |
|---|---|
| `melodia` | `drRollBox(b)` |
| `baixo` | `drBsBox(b)` |
| `harmonia` | `drHcBox()` (criar acordes) |
| `escalas` | `drScaleBox()` (a varinha, `d-wandbtn`) |
| `faixas` | `drTrkBox()` |
| `mixer` | extrair do clique de `d-mixbtn` uma função que só abre. **Não usar `drMixHome`**: ela guarda o mixer de volta ao fechar |
| `som` | `sndBox(faixa, volta)`, com `track`: melodia (`ml`), baixo (`bs`), pad (`pd`) ou acordes (`ch`). Com guitarra ela não abre nada: devolver erro |

- `b` começa em 0. Sem `bar`, usar `S.dr.page`. `bar` fora do intervalo é erro.
- Chamar `setTab('dru')` antes de abrir. Fechar a janela anterior com `drBoxClose`.
- `panel: 'fechar'` fecha a janela aberta.
- Não muda a música nem toca nada: entra em `LE`.

**Pronto quando:** cada valor abre a janela certa partindo de outra aba, no computador e no celular, sem som e sem criar notas.

## 3. `pinScale`

**Por quê:** `suggestScale` diz a escala de cada acorde, mas não deixa nada na tela.

- `root` (0 a 11 ou nome da nota), `scale` (id de `SCALE_BY_ID`, o mesmo de `suggestScale`), `position` (0 = braço todo) e `on` (padrão `true`; `false` tira da tela).
- Usa `pinAdd(r, id)`, `pinClose(w)`, `pinDraw(w)` e `pinSave()`. A posição é `st.p`, que começa em 0; -1 é o braço todo.
- Sem argumentos, só devolve o que está fixado: `[{root, scale, name, position}]`. O retorno sempre traz essa lista.
- **Não apagar sem avisar:** `pinAdd` fecha a escala mais antiga quando já há 6. A ferramenta devolve erro nesse caso e mostra a lista.
- **Só no computador:** `PIN_MQ` exige tela larga e mouse. No celular, devolver erro claro.
- Manter 3 notas por corda como padrão nas escalas de 7 notas.
- `foto()` não guarda as fixadas: entra em `LE`. Para desfazer, usar `on: false`.

Atenção: `suggestScale` lê a progressão das **Cadências**, e a varinha lê os acordes da **Bateria**. Por isso a ferramenta recebe a escala pronta, e não o número do acorde.

**Pronto quando:** "monta um dois cinco um em Dó e fixa as escalas" deixa as escalas na tela, elas continuam depois de recarregar, e a sétima não derruba a primeira.

## 4. `suggestSwap` e `swapChord`

**Por quê:** a troca já existe no app (botão direito no acorde, "Trocar por"), mas não chega ao Claude.

`suggestSwap({index})`, só leitura:

- Parte de `cadSubs(c)`. Devolve `[{chord, spoken, why, inKey, fits, note}]`, com `cadSym`, `cadInKey` e o nome falado que `suggestNext` já usa.
- **Checar o que vem depois:** `cadSubs` olha só o tipo do acorde e oferece trítono em qualquer dominante. Passar cada opção por `cadFit(opção, próximo)` e devolver em `fits` e `note`. `cadFit` devolve `null` quando não há o que julgar: repassar `fits: null`. Com loop ligado, o próximo do último é o primeiro.
- Ordenar: primeiro o que encaixa. Não esconder o resto.

`swapChord({index, chord})`:

- Mesma mudança do `rp(n)` de `cadSugAt`: troca `pc` e `q`, mantém a duração `b`, dentro de `cadSet`. Extrair uma função comum em vez de copiar.
- `chord` passa por `parseChord`. Não tocar a prévia.
- Conferir se a Bateria espelha a troca, como faz o `setChords`.
- Entra no `undo`.

**Pronto quando:**

- em `Dm7 G7 C7M`, o Db7 aparece primeiro no G7, com `fits: true`;
- em `G7 F7M`, o Db7 aparece com `fits: false`;
- a troca mantém os tempos, e um `undo` volta tudo.

## 5. Botão "Trocar" e antes/depois

**Por quê:** a troca está escondida no botão direito e, no computador, ainda dentro de uma caixa de seleção.

- **Rascunho aprovado em 28/12/2026.** Na barra do acorde (`ctb`), "Trocar" vem depois da duração, em azul-escuro. Abre só os substitutos, com os que encaixam primeiro (`cadSubsFit`). Depois da troca, uma faixa mostra "G7 → Db7", com "Desfazer" e "Antes e depois" (verde, à direita).
- No celular, a lâmpada sai da barra e vai para os três pontinhos; "Trocar" fica só com o ícone.
- Botão "Trocar", com ícone, na barra que aparece sobre o acorde. Abre o menu atual já em "Trocar por".
- Depois da troca, "Ouvir antes e depois": toca a progressão original e a nova, em seguida. Guardar só a última troca.
- Usar o mesmo `fits` da etapa 4 para ordenar as opções na tela.
- No celular, o mesmo botão ao tocar no acorde. Play sempre verde e do lado direito.

**Pronto quando:** dá para trocar e comparar sem usar o botão direito, no computador e no celular.

## 6. Palma

**Por quê:** o kit não tem palma. Nenhuma peça de `DRL` faz esse som.

- Peça nova em `DRL` (id livre, por exemplo `cl`), com volume em `DRTRIM` e sala em `DROOM`.
- Som: amostra **CC0**, registrada em `app/sounds/drums/CREDITS.md` e no `SHELL` se os outros sons da bateria estiverem lá.
- Conferir a saída MIDI (a nota General MIDI da palma é 39), o som de reserva (`syn`) e as músicas salvas antes, que não têm essa linha.

**Pronto quando:** "tum tum tá" toca com bumbo e palma, e uma música antiga abre sem erro.

## 7. Gravar cantando

**Ideia:** cantar uma melodia e as notas aparecerem no editor. Planejado em 29/12/2026, com o código na 0.79.0. **Um passo (7.1 a 7.8) por conversa**, na ordem; marcar aqui o que ficou pronto. A versão só sobe no 7.8.

| Passo | O quê | Status |
|---|---|---|
| 7.1 | Separar em notas (`voz.js`) e teste em Node | feito (29/12/2026) |
| 7.2 | Teste com voz real | reprovado e aceito como limite (29/12/2026): ver a decisão do Opus |
| 7.3 | Captura do microfone | feito (29/12/2026) |
| 7.4 | Acertar atraso | feito (29/12/2026) |
| 7.5 | Passada única | feito (29/12/2026) |
| 7.6 | Prévia | feito (29/12/2026) |
| 7.7 | Botão único, MIDI ou Voz | feito (29/12/2026) |
| 7.8 | Teste do Marcus e fechamento | feito (29/12/2026, 0.84.1): aprovado pelo Marcus |

### O que já existe

- `Tun.yin(raw, sr, gate)` devolve `{hz, rms, q}` e lê de 68 a 1.400 Hz. **Não mudar:** é do afinador.
- `REC.map` guarda a hora e a casa de cada passo (`recTick`); `recCasa(at)` acha a mais próxima. `recEnd` limpa o `REC.map`: copiar antes.
- `recAt` serve para tecla MIDI. Não usar para voz: não desconta a entrada do microfone.
- `recBtn` é comum à melodia (`drRollBox`) e ao baixo (`drBsBox`), e há outro editor que preenche `REC.ed`.
- A melodia fica em `S.dr.ml[casa] = {m, l, o, v}`, só com casa e tamanho inteiros.

### Decisões

- **Só na melodia.** O baixo continua por grau e só com MIDI.
- **Prévia só para a voz.** A gravação por MIDI não muda.
- **Quantização de 100%:** o editor não guarda nota fora da casa.
- **Vazamento:** por padrão, só o clique. "Estou de fone" libera a banda. A melodia antiga fica muda nos dois casos. Manter `echoCancellation`, `noiseSuppression` e `autoGainControl` desligados.
- **Atraso:** valor medido em "Acertar atraso"; sem ele, a estimativa do navegador. A 80, a folga é de ±94 ms.
- **Bluetooth:** ouvir por ele, gravar pelo microfone do aparelho.
- **Análise no fim, com a gravação inteira** (Viterbi). Decidir nota a nota errou mais com vibrato e deslize.
- **Oitava:** a gravação inteira se move junta, em múltiplos de 12. Nunca corrigir uma nota isolada.
- **Fora da escala:** aparece na prévia, mesmo no Guiado, sem correção.
- **Basic Pitch:** só se o 7.2 reprovar.

### Medições do planejamento

Com voz **sintética**, 8 notas a 80, nas regiões grave, média e aguda. Falta voz real.

| Caso (semínima e colcheia) | Certas em altura e casa |
|---|---|
| Limpa, desafinada 35 cents, ruído, deslize de 120 ms, ataque por baixo, "lá lá" | 8 de 8 |
| Vibrato de ±100 cents | 8 de 8; na voz grave, 6 a 7 |
| Nota repetida sem consoante | 4 de 8 (limite conhecido) |
| Acorde vazando a −20 / −12 / −6 dB da voz | 8 / 6 / 2 |
| Atraso não descontado de 80 / 100 ms | 7 a 8 / 0 |

### 7.1 Separar em notas

Arquivo novo `app/js/voz.js`, com `window.Voz` e sem tocar na tela. Funções puras, que também rodam no Node:

- `Voz.trilha(amostras, sr, yin)`: janela de 2.048, passo de 10 ms. A hora de cada leitura é o **centro** da janela. Altura em semitons MIDI (com decimais), só se `hz > 0` e `q > 0,75`; senão, `null`. Volume medido em 20 ms em torno do centro.
- `Voz.notas(trilha)`: devolve `[{t, d, m}]`.
  - Silêncio: volume abaixo do maior entre 0,003 e 10% do percentil 90.
  - Viterbi com um estado por semitom e um de silêncio. Custo por leitura: distância até o semitom, limitada a 2; sem altura num estado de nota, 0,6; com altura no silêncio, 0,9. **Custo de troca: 6.** Com 10, as notas curtas somem.
  - Afinação do cantor: repetir com desvio de −0,5 a +0,4 semitom, de 0,1 em 0,1, e ficar com o menor custo.
  - Nota repetida: cortar num vale de volume abaixo da metade dos picos dos dois lados (12 leituras para cada lado), com pelo menos 6 leituras entre cortes.
  - Descartar o que durar menos de 80 ms.
- `tools/teste-voz.mjs`: extrai `vfun` e `yin` do `app.js` sem ler o arquivo na tela, gera a voz sintética (harmônicos com formantes) e confere os casos da tabela.

**Pronto quando:** `node tools/teste-voz.mjs` dá 8 de 8 nos casos da primeira linha, nas três regiões, em semínima e colcheia. A nota repetida sem consoante aparece como limite conhecido, sem reprovar.

**Medido no 7.1** (voz sintética, `node tools/teste-voz.mjs`):
- Primeira linha da tabela: 8 de 8 nas três regiões, em semínima e colcheia, sem nota a mais.
- O início sai um pouco tarde: 15 ms na voz limpa e 60 a 70 ms com deslize ou ataque por baixo (medianas; máximo de 85). Isso come parte da folga de ±94 ms: com 80 ms de atraso não descontado, a voz limpa acerta só 1 a 6 de 8, e não 7 a 8 como no planejamento. O 7.4 precisa ser preciso; no 7.2, ver se vale descontar um valor fixo.
- Vibrato de ±100 cents em semínima: 8 de 8, com uma nota curta a mais.
- `voz.js` ainda não está no HTML nem no `sw.js`: entra no 7.3.

### 7.2 Voz real

- VocalSet (Zenodo, CC BY 4.0, 2,1 GB) e as anotações do Annotated-VocalSet. Se o download falhar, pedir ao Marcus. Deixar numa pasta **fora do git**.
- Usar pelo menos 2 vozes masculinas e 2 femininas, em escala e arpejo, com e sem vibrato. O teste aceita a pasta como argumento.
- Contar a nota como certa com a altura MIDI igual e o início a até 94 ms do anotado.
- Ajustar só as constantes do 7.1 e rodar de novo o teste sintético.

**Pronto quando:** acerta pelo menos 7 em cada 8 notas, no total e em cada voz. **Se não chegar, parar e devolver ao Opus**, com a tabela dos erros.

**Resultado do 7.2** (74 gravações, 20 cantores, vogal "a", escala e arpejo, com e sem vibrato):
- As constantes ajustadas entraram no `voz.js` depois deste teste, no 7.4.
- Reproduzir: `node tools/teste-voz.mjs <pasta>` (fontes no cabeçalho do arquivo; os downloads foram apagados).
- `m9` fica fora da conta: a anotação tem o dobro da duração do áudio (19 cantores abaixo).

| Erro (840 notas do gabarito, sem as 48 do m9) | Constantes atuais | Constantes ajustadas |
|---|---|---|
| Certas (altura da partitura, início até 94 ms) | 65,7% | 72,6% |
| Altura certa, início fora de 94 ms | 12,5% | 7,3% |
| 1 semitom de diferença | 18,0% | 17,7% |
| Oitava errada | 0,0% | 0,4% |
| Outra altura ou nota engolida | 3,8% | 2,0% |
| Notas a mais | 23,8% | 8,5% |

- Ajustadas: `C_TROCA 8, C_SEM 0.3, C_SIL 1.5, DUR_MIN 0.15, VALE 0.3, VOL_REL 0.05, VOL_MIN 0.001` e início adiantado em 60 ms. Passam no teste sintético. Ajuste feito nos cantores ímpares: 66,7% neles e 79,7% nos pares.
- O "1 semitom" é quase todo do cantor fora do tom da partitura: o yin concorda com a altura medida pelo anotador (diferença mediana perto de 0), e há gravações até 0,9 semitom abaixo. Aceitando 1 semitom constante por gravação: 85,6% no total, 11 de 19 cantores com 7 em 8 ou mais. Ainda reprova.
- Sem vibrato 89,8%, com vibrato 81,1% (critério com 1 semitom).

**Decisão do Opus (29/12/2026):** seguir para o 7.4 sem atingir a meta. O 7.2 continua reprovado; a prévia do 7.6 é a rede de segurança.
- **Critério:** vale o que foi cantado, não a partitura. O Fretta não corrige a pessoa.
- **Constantes ajustadas:** entraram, com o início adiantado em 60 ms (`Voz.ADIANTO`, já descontado em `Voz.notas`: não descontar de novo no 7.5).
- **Custo:** nota com menos de 150 ms é descartada. Semicolcheia acima de 100 bpm some.
- **Basic Pitch:** não entra agora. O maior erro é afinação do cantor, que ele também ouviria. Reavaliar só se o 7.8 reprovar.

### 7.3 Captura do microfone

- `Voz.abre()`, `Voz.grava()` e `Voz.fecha()`. Desligar o afinador antes (`Tun.stop()`) e usar `audioSess('auto')`; ao fechar, parar as faixas e voltar para `audioSess('playback')`, como em `Tun`.
- `AudioWorklet` que manda os blocos com o `currentFrame`: a hora fica no mesmo relógio do `REC.map`. Ligar a saída dele a um ganho zero.
- Erros em texto simples: sem suporte, microfone bloqueado, aparelho não abriu.
- Analisar em pedaços, com `setTimeout`, para não travar a tela.
- `voz.js` e o arquivo do worklet entram no `SHELL` do `sw.js`, com o mesmo `?v=` do HTML. Conferir se `tools/versao.py` alcança o endereço do worklet.

**Pronto quando:** com um microfone simulado (`getUserMedia` trocado por um `MediaStreamDestination` tocando voz sintética), a hora da primeira nota bate com erro de até 20 ms, e o afinador funciona depois.

**Feito no 7.3** (`NODE_PATH=$(npm root -g) node tools/teste-mic.mjs`, com Playwright):
- Uso: `await Voz.abre(ctx)` → `Voz.grava()` → `g = Voz.fecha()` → `await Voz.analisa(g, Tun.yin)`. As notas saem com `t` na hora do `AudioContext`. O `ctx` é o do app (`ctxOk()`), o mesmo do `REC.map`.
- O microfone simulado tem atraso próprio de 20,7 ms, medido com um pulso. Descontado ele, a primeira nota erra de −1 a 9 ms; sem descontar, 20 a 30 ms. Atraso de entrada é do 7.4.
- `tools/versao.py` alcança o endereço do worklet.

### 7.4 Acertar atraso

- Atraso total = saída + entrada. Estimativa inicial: `actx.outputLatency`, quando existir, ou a diferença entre `currentTime` e `getOutputTimestamp()`. Desconfiar de valor negativo ou acima de 1 s.
- "Acertar atraso" toca 8 cliques, acha cada um no microfone e usa a mediana. Procurar até 600 ms depois de cada clique, com intervalo maior que isso entre eles.
- Recusar se menos de 6 forem achados ou se variarem mais de 30 ms, e dizer o que fazer: aumentar o volume ou encostar o fone no microfone.
- Guardar em `fretta_voz` (`localStorage`), por microfone (`label`). Se a saída estimada mudar mais de 40 ms, avisar para medir de novo.

**Pronto quando:** com atraso simulado de 0, 150 e 300 ms, o valor medido erra no máximo 15 ms, e sem clique no microfone a tela avisa em vez de salvar.

**Feito no 7.4** (mesmo `tools/teste-mic.mjs`): com 0, 150 e 300 ms, erro de até 1 ms, com ruído e clique fraco.
- `await Voz.mede(ctx)` abre o microfone, toca os cliques (cerca de 7 s), fecha e guarda. Devolve `{s, label}`, `null` se alguém chamar `Voz.fecha()` no meio, ou rejeita com o texto do aviso. Parar o que estiver tocando antes de chamar.
- `Voz.atraso(ctx, label)` devolve `{s, medido, refazer}`. O `label` vem de `Voz.abre`. `refazer` = a saída mudou mais de 40 ms. Chamar com o microfone aberto.
- Os intervalos entre cliques são desiguais, para um atraso acima de 600 ms ser recusado em vez de virar outro valor.
- Os botões e avisos na tela entram no 7.7. Falta conferir com fone e microfone de verdade (7.8).

### 7.5 Passada única

- Reaproveitar `play(true)`, que já faz a contagem, e o `REC.map`. Gravar uma vez os compassos da tela (ou o trecho em loop) e parar sozinho, mantendo o microfone aberto pelo atraso mais 300 ms.
- O relógio agenda 140 ms à frente: parar pela hora do fim da última casa, e não quando o `tick` chegar nela.
- Sem fone, só o clique. Com fone, a banda. A melodia antiga não toca.
- Antes da contagem, tocar o acorde do primeiro compasso, para dar o tom. Sem acorde, a tônica da escala.
- Pôr cada nota na casa: hora menos o atraso, com a regra do `recCasa` sobre a cópia do `REC.map` (assim suingue e andamento entram certos). O tamanho vai até a casa do fim, com mínimo 1. Duas notas na mesma casa: fica a mais longa.
- Sair da janela, trocar de aba ou parar no meio fecha o microfone e não muda a melodia.

**Pronto quando:** com o microfone simulado e atraso de 0, 150 e 300 ms, já medido no 7.4, 8 notas a 80 caem na altura e na casa certas. `S.dr.ml` continua igual ao de antes.

**Feito no 7.5** (`NODE_PATH=$(npm root -g) node tools/teste-passada.mjs`, cerca de 4 min; com `midi` no fim, só a parte do MIDI): 8 de 8 com 0, 150 e 300 ms, também com o clique vazando e com a banda.
- No `app.js`: `recVoz({ fone })`, com o editor da melodia aberto. Devolve `{ casas: [{k, l, m}], notas: [{t, d, m}], map, atraso: {s, medido, refazer} }`, `null` se pararam no meio, ou rejeita com o texto do aviso. `casas` vazia = nenhuma nota encontrada.
- Para a prévia (7.6): `recCasas(notas, map, s)` refaz a conta. O ajuste de Tempo entra somado ao `s`. `notas` já vem com o adianto descontado.
- `recVzPara()` cancela. Enquanto grava, `REC.vz` existe e `REC.on` continua falso: o caminho do MIDI não muda.
- `window.GravaVoz` (`passada` e `casas`) expõe as duas para o teste. O botão do 7.7 pode chamar `recVoz` direto.
- Esconder a aba do navegador também cancela.

### 7.6 Prévia

- Guardar em `REC.pv` as notas com a hora original, a oitava e o ajuste de tempo. Mexer em Oitava ou Tempo recalcula a partir daí.
- Notas tracejadas e meio transparentes; a melodia antiga fica cinza atrás. No Guiado, incluir em `setRows` as alturas da prévia, porque `paint` pula a nota sem linha.
- Oitava inicial: a que deixa a mediana mais perto do centro da região à vista. Limites de 24 a 108.
- Tempo: passos de 20 ms.
- "Ouvir" toca a prévia no lugar da melodia. `mlTick` e `mlLen` precisam aceitar outra fonte, sem trocar `S.dr.ml`.
- "Aceitar" substitui os compassos gravados (no loop, só o trecho) e chama `drSave` uma vez. "Descartar" não grava nada. Fechar a janela ou mudar de compasso descarta.
- Nenhuma nota encontrada: avisar e sugerir cantar mais perto do microfone.

**Pronto quando:** Aceitar vale um Desfazer só; Descartar deixa `S.dr.ml` e o `localStorage` idênticos; Ouvir, Oitava e Tempo funcionam sem gravar; uma nota fora da escala aparece no Guiado.

**Feito no 7.6** (`tools/teste-previa.mjs`; a base comum dos testes está em `tools/app-simulado.mjs`):
- `recCanta({ fone })` grava e abre a prévia. `REC.pv.ml` é a melodia como ficaria ao aceitar: o desenho, o Ouvir e o Aceitar usam a mesma conta (`pvConta`).
- Durante a prévia a grade não se edita, e a barra dela toma o lugar das ferramentas de edição e do Pronto.
- Nota antiga que soava para dentro do trecho gravado é cortada onde ele começa.
- Tempo vai até 300 ms para cada lado. Gravar de novo também descarta a prévia.

### 7.7 Botão único

- Um botão Gravar, com a escolha ao lado: Teclado MIDI ou Voz. Lembrar a última em `fretta_voz`. No menu, "Estou de fone" e "Acertar atraso".
- Só o editor da melodia oferece Voz. No baixo, o botão fica como hoje.
- Sem Web MIDI (iPhone, iPad), mostrar o botão na melodia direto em Voz.
- Orientação curta: "Cante com lá ou tá, uma nota por vez."
- Gravar e Ouvir à direita, Ouvir verde, todos com ícone. "Aceitar" em azul-escuro, "Descartar" em contorno. Conferir o contraste no modo escuro.
- No celular, alvos de 44 px, "Aceitar" e "Descartar" lado a lado embaixo, sem rolagem lateral em 375 px.

**Pronto quando:** as duas entradas funcionam no computador; no celular sem Web MIDI, Voz aparece na melodia e não no baixo; gravar por MIDI, na melodia e no baixo, continua igual.

**Feito no 7.7** (`tools/teste-gravar.mjs`, no computador e em 375 px sem Web MIDI):
- `fretta_voz` guarda `entrada` ('midi' ou 'voz') e `fone`, junto do atraso medido. Sem escolha guardada, começa em MIDI.
- O botão mostra "Ouça o tom", a contagem, "Gravando" e "Um instante". Clicar nele cancela.
- No celular, Desfazer e Limpar desceram para a linha do Gravar e a grade ficou 52 px mais baixa.
- Se a saída de som mudou desde a medida, a prévia avisa para acertar o atraso de novo.

### 7.8 Teste do Marcus e fechamento

Só ele consegue testar:

1. 8 notas lentas a 80, com fone de fio.
2. O mesmo com fone Bluetooth, depois de "Acertar atraso".
3. No iPhone: por onde sai o som, se o volume muda e se volta ao normal depois.
4. "Lá lá lá", vibrato e deslize do jeito dele, e se a oitava escolhida agrada.

Corrigir o que aparecer e seguir a rotina de fechamento.

**Resultado (29/12/2026):** aprovado. O teste pediu medidor de som e escolha do microfone, linha do canto ao vivo e confirmação na lixeira (0.82.0 a 0.84.1). Fone Bluetooth (item 2) e saída de som no iPhone (item 3) não foram confirmados.

**Pronto quando:** cantar 8 notas lentas, com fone, a 80, acerta pelo menos 7 na altura e na casa.

### Limites conhecidos

- Nota repetida sem consoante vira uma nota só.
- Deslize, vibrato e atraso proposital somem na grade.
- Notas rápidas são frágeis: a 120, a folga cai para ±62 ms, e nota com menos de 150 ms é descartada.
- No iPhone, o som pode sair pelo alto-falante com o microfone aberto. Se acontecer, ficar só com o clique.

## 8. Navegar e estudar conversando

**Pedido (28/12):** abrir qualquer seção falando com o Claude e estudar ali em conversa.

**Parte A, `openTab({tab, root, chord, scale})`:** troca de aba e já mostra o assunto. Abas: `plan` (Plano), `chords` (Acordes), `scales` (Escalas), `prog` (Progressões), `inv` (Inversões), `arp` (Arpejos), `cs` (Acorde × escala), `dic` (Dicionário), `train` (menu de treino). Não toca nem apaga nada. Conferir no computador e no celular.

**Feita na 0.85.0.** A tabela `OT`, no `app.js`, diz o que cada seção aceita (tipos de acorde e o que volta ao começo). `train` só abre o menu; desde a 0.86.0, as telas dentro dele também abrem (`met`, `rit`, `dru`, `cad`, `ear`, `fun`, `nt`, `idf`, `cap`, `tun`). Teste: `tools/teste-abas.mjs`.

**Parte B, `playStudy({what, chord, direction, position, strings, bpm})`: feita na 0.88.0.** Toca o arpejo da posição ou as inversões em sequência; os botões das duas telas usam o mesmo motor (`EST` e `estToca`, no `app.js`). Teste: `tools/teste-estudo.mjs`. Ficaram de fora: loop, metrônomo junto, sobreposições de arpejo pelo Claude e tocar escalas.

**O pedido original da parte B:**
- **Acorde × escala:** "que escala vai sobre Sol com sétima?" abre os dois juntos no braço.
- **Arpejos:** mostrar e tocar o arpejo do acorde, subindo e descendo.
- **Inversões:** mostrar e tocar as inversões em sequência, num conjunto de cordas.
- **Acordes e Escalas:** escolher tônica e tipo por voz.

## 9. Arrastar para reposicionar

**Feito na 0.81.0** (`tools/teste-mover.mjs`): arrastar o compasso na faixa da Bateria (`drMvLiga`, `drMove`), dentro da parte aberta. Decisão do Marcus: é só o compasso; linhas da bateria e faixas ficam de fora. Nas Cadências o acorde já se arrastava.

**Pedido (28/12):** não é arrastar um arquivo. É mudar a posição das coisas com facilidade, como as linhas da bateria.

**Conflito a resolver:** no celular, o toque e o arrastar já servem para selecionar compasso. Se o arrastar também mover, a pessoa vai tocar para selecionar e acabar movendo. Antes de codar, definir:
- no computador, pegar pela alça (ex.: ícone de três traços) e só então arrastar, para não brigar com o clique de selecionar;
- no celular, pegar só pela alça, com toque longo para ativar o arrastar, ou usar botões subir e descer;
- o que muda de lugar: linhas da bateria, faixas e, se fizer sentido, blocos da grade.

**Pronto quando:** reposicionar uma linha da bateria com o mouse e com o dedo sem mudar nenhuma seleção de compasso sem querer; desfazer com `undo`.

## 10. MIDI: mapeamento e exportação

**Pedido (28/12):** colocar no roteiro os pontos de MIDI levantados na conversa.

**Mapeamento (Ctrl+M e Modo Mapear):**
- conferir quais controles da tela ainda não têm `data-map` ou id fixo e não recebem CC nem pad;
- os pads da bateria funcionam por clique no nome da peça e batida no pad. Confirmar que a mensagem de canal 10 e o aviso do canal das teclas aparecem certo;
- decidir se o mapeamento deve ir junto com o projeto ou fica só no navegador (hoje fica no `localStorage`).

**Exportação `.mid`:**
- hoje `drMidi()` exporta só a bateria (`fretta-bateria-<estilo>-<bpm>bpm.mid`);
- conferir se acordes e baixo saem em `.mid` e em quais trilhas;
- não há exportação de áudio (WAV) no código: só anotar se for querer no futuro.

**Pronto quando:** cada controle visível da tela tem um CC ou pad mapeado, e o `.mid` exportado abre no DAW com as trilhas que a tela mostra.

## 11. Footswitch: botões de pedal para ações

**Pedido (28/12):** pedal MIDI com 4 footswitches, para dar play/stop, disparar virada e tocar pad. O Fretta é um programa de guitarrista, então muita gente vai usar controladores MIDI parecidos.

**Hoje:** knob recebe CC e pad recebe nota no canal 10. Não há mapeamento de CC ou nota que dispare ação.

**Regras para não quebrar nada:**
- knob e pad já mapeados continuam iguais; a nova função entra ao lado deles;
- um CC já usado por knob não pode virar botão sem aviso (o Mapear recusa ou pergunta);
- CC 64 costuma ser pedal de sustain: não tratar como sustain, e avisar se o pedal o usa;
- a entrada MIDI (`midiIn`) é o único ponto de entrada: mudanças só ali e na tela do Mapear.

**Etapas:**
1. Escolher as ações: play/stop da bateria, disparar virada, tocar pad.
2. Guardar o mapeamento no Mapear, no mesmo formato dos outros (`localStorage`).
3. Disparar a ação no `midiIn` quando chegar o CC ou nota do footswitch.
4. Testar com o pedal real em modo CC e em modo nota.

**Pronto quando:** cada um dos quatro footswitches dispara a ação escolhida, e os knobs e pads de antes continuam funcionando sem mudança.

**Gravar cantando pelo pedal (pedido em 29/12/2026):** um botão só. Um toque grava ou cancela; depois da passada, um toque aceita e segurar descarta. Usa um dos 4 footswitches do pedal MIDI.

## Ideias para depois (sem etapa)

- **Login e permissão por seção.** Para onde o Marcus pensa em levar o esforço depois (29/12/2026), no lugar das etapas em espera.
- **Slide por nota**, na melodia e no baixo. Já existe `glide` no Synth, mas vale para a faixa inteira e só nesse timbre. Serviria também para as escorregadas do canto.
- **Tercina na melodia.** Hoje só a bateria, os acordes e o baixo dividem o tempo assim.
- **Baixo livre**, opcional, para gravar uma linha nota a nota. Só se fizer falta: o baixo guiado já cobre o walking.

## Rotina de fechamento

1. `node --check app/js/app.js`.
2. Conferir na tela, no computador e em largura de celular.
3. `python3 tools/versao.py X.Y.Z` e entrada no `CHANGELOG.md`.
4. Ferramenta nova: regenerar `mcp/tools.json` e atualizar `docs/MCP.md`.
5. Status na tabela deste arquivo.
6. Commit local, informando a versão. **O push é do Marcus.**
7. Ferramenta nova só aparece no Claude depois do push **e** de `cd remoto && npm run publicar`. Quem usa o servidor local precisa reiniciar o cliente.

## Já existe: não refazer

- Teclado na tela (0.87.0): `TV` e `tvAbre` no `app.js`, classe `.tv` no CSS. Usa o mesmo caminho do teclado MIDI (`REC.ed`, `REC.fila`). Teste: `tools/teste-teclado.mjs`.
- Treino de cadências de ouvido.
- Grau, função e cor em cada acorde das Cadências.
- "Trocar por", com substituto de trítono.
- Etapas 1 a 5 deste plano. A ordem por encaixe está em `cadSubsFit(i)`, a troca em `cadSwapAt(i, n)` e o antes e depois em `cadAB` e `cadAbPlay`.
- Etapa 6: a palma é `cl` em `DRL`, com `vr` (variações, sorteadas em `drVar`) e `ad` (adianto do disparo). Peça nova também entra em `DGM`, `DGM_INV`, `DRMIDI`, `MIDI_GM` e `mcp/tools.json` (`setDivision` tem a lista de ids).
- Mixer pelo Claude (`setMix`), timbres (`shapeSound`) e desfazer (`undo`).
