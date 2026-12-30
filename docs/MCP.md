# MCP do Fretta: comandos

Referência das ferramentas que uma IA usa para controlar o Fretta aberto no navegador. Fonte: `mcp/server.mjs` e `mcp/tools.json`. Instalação e erros comuns: `mcp/README.md` e `.claude/skills/fretta-mcp-local/SKILL.md`.

## Como funciona

```
cliente MCP ──stdio──▶ mcp/server.mjs ──WebSocket 127.0.0.1:8787──▶ página do Fretta (?mcp)
```

- A primeira cópia do servidor vira o **hub**; as outras viram **relés** e repassam as chamadas.
- A página precisa estar aberta. Cada chamada espera até 8 segundos pela resposta.
- Hoje funciona **só na própria máquina**. Não há login, mas a ponte exige um código de pareamento.

## Ligar

```bash
cd mcp && npm install
claude mcp add fretta -- node /caminho/absoluto/fretta/mcp/server.mjs
```

Depois, abrir `https://mystrader.github.io/fretta/app/?mcp` no Chrome ou Firefox. `?mcp=off` desliga. `npm run inspect` abre o MCP Inspector.

Pareamento (uma vez por navegador): rode `node mcp/server.mjs --codigo` e abra o endereço que ele mostrar (`?mcp&codigo=…`). O código fica em `~/.fretta-mcp/codigo`; não o publique. Depois de atualizar o servidor, reinicie os clientes MCP.

## Comandos

`*` marca parâmetro obrigatório. Os pedidos são exemplos do que dizer à IA.

### Atalhos

| Ferramenta | O que faz | Parâmetros | Pedido | Argumentos |
|---|---|---|---|---|
| `tocar_ritmo` | Escolhe o padrão, ajusta o andamento e toca. | `style`*, `bpm` | “Toca uma bossa a 120” | `{"style":"bossa","bpm":120}` |
| `acompanhar` | Monta a progressão nas Cadências e toca. | `chords`*, `bpm`, `meter`, `style`, `bass`, `drums`, `loop` | “Toca um dois-cinco-um em Dó com baixo” | `{"chords":"Dm7:2 G7:2 Cmaj7:4","bpm":90,"bass":"rf"}` |

### Bateria: transporte e estilo

| Ferramenta | O que faz | Parâmetros | Pedido | Argumentos |
|---|---|---|---|---|
| `styles` | Lista os padrões de bateria. | nenhum | “Quais ritmos existem?” | `{}` |
| `setStyle` | Escolhe o padrão da Bateria (id ou nome, com ou sem acento). Se estiver parada, ajusta o andamento do padrão. | `style`* | “Muda para samba” | `{"style":"samba"}` |
| `setBpm` | Andamento da Bateria. | `bpm`* | “Põe em 100” | `{"bpm":100}` |
| `play` | Abre a aba Bateria e toca. | nenhum | “Toca a bateria” | `{}` |
| `stop` | Para a Bateria. | nenhum | “Para a bateria” | `{}` |
| `state` | Estado atual da Bateria. | nenhum | “Como está a bateria?” | `{}` |

### Bateria: edição da grade e som

| Ferramenta | O que faz | Parâmetros | Pedido | Argumentos |
|---|---|---|---|---|
| `setLevada` | Levada (ritmo) dos acordes da Bateria e montagem. Marque só as trocas de acorde; as opções dependem do compasso e voltam em `options`. `voicing` proxima usa posições vizinhas e inversões. | `levada`, `voicing` | “Põe levada de bossa nos acordes” | `{"levada":"Bossa nova"}` |
| `openPanel` | Abre uma janela da Bateria: melodia (piano roll), baixo, harmonia, escalas (varinha), faixas, mixer, som ou fechar. Não toca nem muda a música. | `panel`*, `bar`, `track` | “Abre o piano roll” | `{"panel":"melodia"}` |
| `drumPieces` | Peças da bateria, com id, nome e batidas na grade. | nenhum | “Quais peças o kit tem?” | `{}` |
| `gridState` | Grade da Bateria: peças com batidas, subdivisões (tercina, sextina...), acordes (com ghost), baixo e o som atual. Use para ler antes de editar. | nenhum | “Lê a grade antes de editar” | `{}` |
| `setRow` | Padrão inteiro de uma peça da Bateria: . pausa, x normal, X acento, o fantasma. Informe as casas de um compasso (repete nos demais) ou de todos. Também ajusta volume, mudo, solo e o som da peça (afinação, duração, brilho, lado e delay). | `piece`*, `pattern`, `volume`, `mute`, `solo`, `tune`, `decay`, `tone`, `pan`, `delay` | “Bumbo nos tempos 1 e 3, volume 80” | `{"piece":"k","pattern":"X...x...","volume":80}` |
| `setDivision` | Divisão rítmica de um tempo de uma peça: semínima (1), colcheias (2), tercina (3), semicolcheias (4), quintina (5) ou sextina (6). Opcionalmente já define a força de cada nota com pattern (. pausa, x normal, X acento, o fantasma). | `piece`*, `bar`, `beat`*, `figure`*, `pattern` | “Tercina no chimbal no tempo 4” | `{"piece":"h","beat":4,"figure":"tercina","pattern":"xxX"}` |
| `setBatChord` | Acorde numa casa da linha de acordes da Bateria (chord vazio apaga). Com ghost: true o acorde fica só como guia: o baixo o segue, mas ele não toca. `touch` faz corte seco ou pausa; `figure` divide o tempo em tercina ou sextina, com `pattern` (x toca, c corte, l liga, . pausa). `arpeggio` (sobe, desce, sobe-desce, nenhum) toca as notas uma a uma. | `bar`, `step`*, `chord`, `ghost`, `touch`, `figure`, `pattern`, `force`, `arpeggio` | “Sol com sétima só como guia no tempo 3” | `{"bar":1,"step":9,"chord":"G7","ghost":true}` |
| `setBatBass` | Notas do baixo numa casa da Bateria, relativas ao acorde vigente: R tônica, 3, 5, 7 e 8 oitava, juntas (ex.: 'R5'). Vazio apaga. `touch` faz corte seco ou pausa; `figure` divide o tempo em tercina ou sextina, com `pattern` de uma nota por parte ('R 5 8'). `arpeggio` (sobe, desce, sobe-desce, nenhum) toca as notas uma a uma. `velocity` (10 a 100, normal 75) vale no lugar de `force`. | `bar`, `step`*, `notes`, `velocity`, `touch`, `figure`, `pattern`, `force`, `arpeggio` | “Baixo forte com tônica e quinta no tempo 1” | `{"step":1,"notes":"R5","force":"forte"}` |
| `soundState` | Timbre atual de cada faixa, campos que ela aceita e presets do sintetizador. `track` limita a uma. |
| `undo` | Desfaz a última mudança feita pelas ferramentas (30 passos). Se a pessoa mexeu na tela depois, pede confirmação (`force`). |
| `aparelhos`, `usarAparelho` | Só no MCP remoto: lista os aparelhos com o Fretta aberto e escolhe onde o som sai. |
| `shapeSound` | Ajusta o som de uma faixa (`track`: melodia, baixo, pad, acordes). `preset` (lead, quadrado, vibrato, chip, baixo, sub, acido, reese, pluck, orgao, eletrico, sino, pad, nuvem, pulsante, cordas) troca a faixa para o Synth. `wave`, `brightness`, `resonance`, `attack` e `release` em ms, `width`. Avançado: `octave`, `wave2`, `wave2Level`, `wave2Interval`, `glide`, `drive`. LFO: `lfoTarget`, `lfoWave`, `lfoRate`, `lfoSync`, `lfoDepth`. Delay, em qualquer timbre: `delay`, `delayRepeats`, `delaySync`, `delayTime`, `delayPingPong`; `reset` volta ao original. Nas gravações, só brilho, ataque e soltura. |
| `createDrums` | Gera uma batida nova na parte aberta, ou só no loop ligado. `feel`: leve, reta, suingada, cheia. `only`: bumbo, caixa ou pratos. `adjust`: variar, simplificar ou fantasma, na batida que já existe. |
| `createChords` | Gera uma progressão na grade, por tom e clima, no lugar dos acordes da parte. `mood`: pop, rock, balada, soul, jazz, bossa, blues, sombrio. `changes`: 0.5, 1 ou 2 trocas por compasso. `rich` usa sétimas e nonas. | `mood`, `key`, `mode`, `changes`, `rich`, `part` | “Cria uma harmonia de bossa em Ré maior” | `{"mood":"bossa","key":"D","mode":"maior"}` |
| `setBassLine` | Baixo guiado: gera uma linha a partir dos acordes (`style`: caminhando, reto, bossa, funk, bumbo) ou ajusta a que existe (`variation`: chegada, variar, tonicas, curtas, acentuar, igualar, limpar). Sem `bar`, vale para todos os compassos. | `style`, `variation`, `bar` | “Faz um walking bass nessa harmonia” | `{"style":"caminhando"}` |
| `batChords` | Acordes e baixo espelhados na grade da Bateria. | nenhum | “Mostra acordes e baixo da grade” | `{}` |
| `setSound` | Som da Bateria, todos os campos opcionais: reverb (seca, room, plate, hall, spring), nível do reverb de 0 a 100, timbre do baixo, humanização (desligado, leve, media, solta) e quanto os pratos soam (curto, normal, longo). `swing` vai de 50 (reto) a 75. | `reverb`, `reverbLevel`, `bassTimbre`, `humanize`, `ring`, `swing` | “Reverb plate, pouco, com humanização leve” | `{"reverb":"plate","reverbLevel":35,"humanize":"leve"}` |

### Seções do app

| Ferramenta | O que faz | Parâmetros | Pedido | Argumentos |
|---|---|---|---|---|
| `openTab` | Abre uma seção e já mostra o assunto: `plan`, `chords`, `scales`, `prog`, `inv`, `arp`, `cs` (Acorde × escala), `dic`, `met`, `rit`, `dru`, `cad`, `ear`, `fun`, `nt`, `idf`, `cap`, `tun` ou `train` (menu de treino). `root` é a tônica (em `prog`, o tom); `chord` vale em `chords`, `inv`, `arp`, `cs` e `dic` (em `chords` e `dic`, com baixo: `G/B`, `D/C`; em `inv`, `G/B` abre na 1ª inversão e `D/C` volta um `aviso`; em `arp`, o baixo é ignorado, com `aviso`); `scale`, em `scales` e `cs`. Não toca nem muda a música; o que estiver tocando em outra seção para. | `tab`*, `root`, `chord`, `scale` | “Me mostra Ré dórico” | `{"tab":"scales","root":"D","scale":"dor"}` |
| `playStudy` | Toca no braço, com a casa ou a forma acesa. `arpejo`: as notas da posição, da mais grave para a mais aguda e de volta. `inversoes`: fundamental, 1ª, 2ª e, nas tétrades, 3ª. `parar` silencia na hora. Sem `chord`, usa o acorde da tela. `direction` (sobe, desce, sobe-desce) e `position` só no arpejo; `strings` só nas inversões (1 = baixo na 6ª corda, 2 = 5ª, 3 = 4ª, 4 = 3ª, só em tríades). `bpm` de 40 a 200, padrão 80. Não muda a música nem entra no `undo`. Cifra com baixo que não é usado volta um `aviso`. | `what`*, `chord`, `direction`, `position`, `strings`, `bpm` | “Toca as inversões de Dó maior” | `{"what":"inversoes","chord":"C"}` |

### Cadências

| Ferramenta | O que faz | Parâmetros | Pedido | Argumentos |
|---|---|---|---|---|
| `setChords` | Define a progressão nas Cadências e espelha acordes e baixo na Bateria. Acorde com barra guarda o baixo: G/B, D/F#, C/D. | `chords`*, `options` | “Monta Lá menor, Fá, Dó e Sol com sétima” | `{"chords":"Am F C G7","options":{"bpm":80,"loop":true}}` |
| `setChordsBpm` | Andamento das Cadências. | `bpm`* | “Deixa as cadências em 70” | `{"bpm":70}` |
| `playChords` | Abre a aba Cadências e toca. | nenhum | “Toca os acordes” | `{}` |
| `stopChords` | Para as Cadências. | nenhum | “Para os acordes” | `{}` |
| `chordsState` | Estado atual das Cadências. | nenhum | “Que progressão está carregada?” | `{}` |
| `chordDrums` | Bateria de acompanhamento disponível no compasso atual das Cadências. | nenhum | “Que baterias de acompanhamento posso usar?” | `{}` |

### Harmonia

| Ferramenta | O que faz | Parâmetros | Pedido | Argumentos |
|---|---|---|---|---|
| `suggestNext` | Acordes que costumam vir depois de um acorde da sequência, em grupos (diatônico, dominantes secundários, menor harmônica, menor melódica, empréstimo modal), com a resolução de cada um. | `index` | “O que pode vir depois do segundo acorde?” | `{"index":1}` |
| `suggestSwap` | Por quais acordes trocar um acorde das Cadências, com o motivo. `fits` diz se combina com o acorde seguinte. | `index` | “Dá para rearmonizar o Sol com sétima?” | `{"index":1}` |
| `swapChord` | Troca um acorde das Cadências e mantém a duração. A Bateria acompanha quando tem o mesmo acorde ali. | `index`*, `chord`* | “Troca pelo trítono” | `{"index":1,"chord":"Db7"}` |
| `pinScale` | Fixa uma escala na tela, numa janela arrastável com o braço, ou tira com `on: false`. Até 6, só no computador. Sem argumentos, lista as fixadas. | `root`, `scale`, `position`, `on` | “Fixa as escalas dessa progressão” | `{"root":"D","scale":"dor"}` |
| `suggestScale` | Qual escala tocar sobre cada acorde da progressão, escolhida pelo papel do acorde (ii de um ii-V, V que resolve em menor, IV, tônica...). Traz as notas, as notas-guia (3ª e 7ª), as tensões, as notas a evitar, o porquê e escalas alternativas. O tom vem do setChords (key, padrão 0 = Dó); informe key para analisar em outro tom. | `index`, `key` | “Que escala toco em cada acorde?” | `{"key":0}` |

## Notação

- **Peças:** `k` bumbo, `s` caixa, `h` chimbal, `hm` chimbal meio aberto, `a` chimbal aberto, `p` pedal, `rd` condução, `rb` sino da condução, `c` prato de ataque, `t` e `u` toms, `fl` flam, `ru` rufo, `x` aro. Confirmar com `gridState`.
- **Padrão de linha:** `.` pausa, `x` normal, `X` acento, `o` fantasma.
- **Acordes:** `"Dm7 G7 Cmaj7"`; `Dm7:2` dura 2 tempos; até 64 acordes.
- **Baixo:** `R` tônica, `3`, `5`, `7`, `8` oitava; juntas, como `R5`. Vazio apaga.
- **Força:** `leve`, `normal`, `forte`.
- **Tom:** `key` de 0 (Dó) a 11 (Si).
