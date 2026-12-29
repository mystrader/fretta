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
| 7 | Gravar cantando (solfejo) | Opus planeja, Sonnet executa | a fazer |
| 8 | Navegar pelas seções conversando (`openTab`) e estudar acorde × escala, arpejo e inversão | Sonnet | a fazer |
| 9 | Arrastar para reposicionar (faixas da bateria, peças, blocos), sem conflito com a seleção de compasso | Opus planeja, Sonnet executa | a fazer |
| 10 | MIDI: cobrir todos os controles da tela no mapeamento e revisar a exportação `.mid` (bateria, acordes e baixo) | Sonnet | a fazer |
| 11 | Mapear botões de pedal (footswitch) para ações: play/stop, virada, pad. Não altera os mapeamentos de knob e pad já existentes | Opus planeja, Sonnet executa | a fazer |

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

**Ideia:** cantar uma melodia ou um baixo e as notas aparecerem no editor.

- **Começar pelo que já existe:** o afinador tem um detector de altura (`yin`) e já pede o microfone. Voz é uma nota por vez, então ele deve bastar. O Basic Pitch (Spotify) só entra se o teste com voz for ruim, porque traz um modelo e uma biblioteca a mais para baixar.
- **Um botão de gravar só:** ao lado dele, a escolha da entrada, MIDI ou voz. Hoje `recBtn` some no celular sem Web MIDI; com voz, ele precisa aparecer.
- **Prévia:** as notas surgem meio transparentes, com "Aceitar" e "Descartar". Nada é gravado antes do aceite.
- Reaproveitar `REC` (`recTick`, `recCasa`) para pôr cada nota na casa certa.

- **Só na melodia.** O baixo fica por grau (tônica, quinta), que acompanha a troca de acorde sozinho.
- **Quantização:** a grade é de semicolcheias. Oferecer a força (por exemplo, 50% ou 100%), se o editor puder guardar nota fora da casa; senão, só 100%.
- **Limpeza:** juntar notas iguais em sequência (vibrato) e descartar as curtas demais (escorregadas).

Pontos difíceis, para o Opus planejar antes:

- o app tocando vaza no microfone: pedir fone, ou gravar só com o clique;
- atraso do microfone, que precisa ser descontado;
- juntar os trechos de altura em notas (deslizes, vibrato, notas repetidas);
- oitava: a voz pode sair uma oitava longe da faixa;
- `yin` corta acima de 1,5 kHz e foi ajustado para guitarra: testar com voz grave e aguda.

**Pronto quando:** cantar 8 notas lentas, com fone, a 80, acerta pelo menos 7 na altura e na casa.

## 8. Navegar e estudar conversando

**Pedido (28/12):** abrir qualquer seção falando com o Claude e estudar ali em conversa.

**Parte A, `openTab({tab, root, chord, scale})`:** troca de aba e já mostra o assunto. Abas: `plan` (Plano), `chords` (Acordes), `scales` (Escalas), `prog` (Progressões), `inv` (Inversões), `arp` (Arpejos), `cs` (Acorde × escala), `dic` (Dicionário), `train` (menu de treino). Não toca nem apaga nada. Conferir no computador e no celular.

**Parte B, o que dá para fazer em cada uma (ler o código antes, pode já existir na tela):**
- **Acorde × escala:** "que escala vai sobre Sol com sétima?" abre os dois juntos no braço.
- **Arpejos:** mostrar e tocar o arpejo do acorde, subindo e descendo.
- **Inversões:** mostrar e tocar as inversões em sequência, num conjunto de cordas.
- **Acordes e Escalas:** escolher tônica e tipo por voz.

## 9. Arrastar para reposicionar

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

## Ideias para depois (sem etapa)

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

- Treino de cadências de ouvido.
- Grau, função e cor em cada acorde das Cadências.
- "Trocar por", com substituto de trítono.
- Etapas 1 a 5 deste plano. A ordem por encaixe está em `cadSubsFit(i)`, a troca em `cadSwapAt(i, n)` e o antes e depois em `cadAB` e `cadAbPlay`.
- Etapa 6: a palma é `cl` em `DRL`, com `vr` (variações, sorteadas em `drVar`) e `ad` (adianto do disparo). Peça nova também entra em `DGM`, `DGM_INV`, `DRMIDI`, `MIDI_GM` e `mcp/tools.json` (`setDivision` tem a lista de ids).
- Mixer pelo Claude (`setMix`), timbres (`shapeSound`) e desfazer (`undo`).
