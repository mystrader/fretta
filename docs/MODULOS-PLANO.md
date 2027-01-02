# Dividir o app.js em módulos ES (portfólio, etapa 3)

Planejado em 01/01/2027, na v0.142.2, sem mudar código. Sem framework e sem build: o navegador carrega os módulos direto.
Uma conversa por passo (tabela no fim). Os números de linha são da 0.142.2; conferir com `grep -n` antes de cortar.

## Como o código está hoje (medido)

- `app/js/app.js` tem 16.033 linhas. As linhas 1 a 15.714 são **um fechamento só** (`(function () { ... })();`); depois vêm 7 IIFEs pequenas (linhas 15.718 a 16.033).
- Dentro do fechamento, as partes conversam por variáveis locais, não por `window`. Isso é bom para a divisão: quase tudo vira `import`/`export`, e não global.
- O estado central é `S` (linha 63, usado ~1.660 vezes) e o atalho `$` (~890 vezes). Os dois estão no bloco de grafia (linhas 1 a 72).
- O app expõe 21 nomes em `window` para os outros arquivos e para os testes. Os que têm uso fora do `app.js`: `FrettaAPI` (claude.js, testes, ponte MCP), `Plan` e `InicioBraco` e `FrettaAba` (inicio.js), `PlanBase` e `frettaKw` (dock.js), `FrettaTx` (toque-acordes.js), `Tun` (voz.js, testes), `Idf` (testes). Os outros (`Cap`, `SEC_H`, `qTabsSync`, `kTabsSync`, `trainTabUI`, `frettaRangeFill`, `drPselSync`, `drPselFill`, `GravaVoz`, `FrettaStudy`, `__vkey`, `_tp*`) são chamados por atributos no HTML ou por outros pedaços; conferir um a um.
- O app usa os globais dos scripts clássicos que vêm antes: `modelo-caged.js` (`ROOTS`, `SCALES`, `harmonize`, `findVoicing` e mais ~60 nomes), `sequencias.js` (`SeqMotor`, `SeqTela`), `tablatura-melodia.js` (`TabMel`) e `smplr.js` (`Soundfont`, `SplendidGrandPiano`).

### Os dois blocos grandes que o portfólio pede

Acoplamento medido por busca de nomes (estimativa; nomes de uma letra dão falso positivo e foram ignorados):

| Bloco | Linhas | Usa de fora | É usado fora |
|---|---|---|---|
| Áudio (`Au`, guitarra, synth, efeitos, samples) | 5.071–5.756 (686) | `actx`, `ctxOk` (estão em Progressões, linhas 4.535 e 4.569), `S`, `$`, MIDI (`midiNote`, `midiPanic`, `cadMidiOn`, `cadSiteOn`), e, só em `auKill`, quem toca: `EST`, `Dru`, `Cad`, `Rit`, `hear`, `ipPlay`, `seqPara`, `estPara` | `Au` (131), `sampWarm` (48), `auKill` (38), `pluck` (26), `metClick`, `SY_*`, `PX0`… (45 nomes) |
| Bateria (dados, motor `Dru`, gerar batida, melodia, baixo, gravação, pads) | 8.456–12.401 (3.946) | ~90 nomes: áudio (`Au`, `sampWarm`, `pluckSite`, `auDrums`, `drNoise`), MIDI (`MIDI`, `midiEnsure`, `midiNote`), relógios (`Met`, `Rit`), `hear`, `BT`, janelas (`drBox` e `drBoxClose`, linhas 13.046 e 13.132), `hx` (15.196), `fit` (15.598), `mark` (169) | ~200 nomes; quem mais usa é a `FrettaAPI` (linha 14.030) e a tela de ajustes |

Peças no caminho:
- `mkClock` (linha 5.797, relógio usado por `Cad`, `Met`, `Rit` e `Dru`) está dentro do bloco "BATERIA sintetizada" (5.757–5.975), misturado com funções das Cadências (`cadKind`, `cadRoman`).
- MIDI (6.663–6.875) usa peças da bateria (`DRSTU`, `drChoke`, `DRTRIM`) e é usado pelo áudio e pela bateria: hoje é um ciclo.
- `auKill` (5.163) é o "parar tudo": chama a bateria, o estudo, as progressões e o MIDI. É o principal ciclo entre áudio e quem toca.

## Decisões

1. **Camadas, com setas num sentido só.** Um módulo só importa das camadas de baixo. O `app.js` que sobra fica no topo.
   ```
   base      nucleo.js (S, $, svg, grafia das notas, hx, mark)   relogio.js (mkClock)   paradas.js
   som       audio.js (Au, contexto, guitarra, synth, efeitos, samples, bateria sintetizada)   midi.js
   recursos  bateria/ (dados, motor, telas)
   topo      app.js (o resto) → ponte.js (os window.* de compatibilidade)
   ```
2. **Ciclos se quebram por registro, não por import.** `paradas.js` tem `aoParar(fn)` e `pararTudo()`. O `auKill` do áudio chama `pararTudo()`; bateria, estudo e progressões se registram. O MIDI de bateria faz o mesmo: a bateria entrega ao MIDI a tabela de notas (`DRSTU` etc.) por uma função de configuração, em vez de o MIDI importar a bateria.
3. **O que o módulo precisa e ainda está no `app.js` desce junto** (ex.: `actx` e `ctxOk` vão para `audio.js`; `mkClock` para `relogio.js`; `drBox`, `hx`, `fit` para `nucleo.js` ou para `bateria/`). Se não der para descer, vira parâmetro. Nunca `import` do `app.js`.
4. **Estado que muda:** exportar o objeto (`export const S`, `export const Au`) e mudar as propriedades. Variável que é reatribuída fora do módulo dono (`actx = ...`) vira propriedade de objeto ou função `setX`, porque `import` não deixa reatribuir.
5. **Versão dos arquivos por import map.** Um `<script type="importmap">` no `app/index.html` liga nomes fixos (`"fretta/audio"`) ao arquivo com versão (`"./js/audio.js?v=0.143.0"`). Os módulos importam só pelo nome (`import { Au } from 'fretta/audio'`). Motivo: com `?v=` escrito em cada `import`, basta um esquecido para o navegador carregar o mesmo módulo duas vezes, com dois `S` diferentes, e isso não dá erro nenhum. O `tools/versao.py` já troca `?v=` no `index.html`, então o import map sobe de versão sozinho.
6. **Módulos ficam em `app/js/` e em `app/js/bateria/`.** O `versao.py` hoje só olha `js/*.js`: trocar `glob` por `rglob`.
7. **Os scripts clássicos continuam clássicos** (`smplr`, `modelo-caged`, `sequencias`, `tablatura-melodia` antes; `voz`, `inicio`, `dock`, `claude` etc. depois). Converter esses é próximo passo, não desta etapa.
8. **Sem mudar comportamento.** Cada passo move linhas por script (cortar faixa de linhas e colar no arquivo novo), sem redigitar código. Só os cabeçalhos `import`/`export` são escritos à mão.

## Ordem de carga (o ponto mais delicado)

Módulo roda depois que o HTML termina de ser lido (como `defer`). Hoje `voz.js`, `inicio.js`, `toque-acordes.js` e afins rodam logo depois do `app.js` e contam com `window.Tun`, `window.Plan` etc. já prontos.

- Todo `<script src>` que vem depois do `app.js` ganha `defer`, na mesma ordem. Scripts `defer` e módulos rodam na ordem em que aparecem, então a sequência de hoje se mantém.
- Os `<script>` inline depois do `app.js` (linhas 1.055, 1.106, 1.195, 1.246, 1.327, 1.344, 1.349, 1.414 do HTML) **não aceitam `defer`**. Cada um precisa ser conferido: se usa algo do app ou um elemento que o app cria, vira `<script type="module">` (que também espera) ou passa para dentro de um arquivo `defer`. Na busca de hoje eles só usam `moPulse`, `moLane`, `frettaSwipe` (deles mesmos), mas isso não prova que não leem o DOM montado pelo app.
- `DOMContentLoaded` dentro do app (linhas 1.871 e 2.014) continua valendo: módulos rodam antes desse evento.
- `smplr.js` e `modelo-caged.js` continuam antes e sem `defer`, porque o módulo lê os globais deles.

## Modo estrito

Módulo é sempre estrito. O fechamento hoje não é. Antes de virar módulo, pôr `'use strict';` na primeira linha do fechamento, ainda como script clássico, e rodar os testes. O que pode quebrar: atribuição a variável não declarada (vira erro), `this` solto, parâmetros repetidos, octal `010`. Esse passo isolado mostra se há problema sem misturar com a mudança de carga.

## Service worker (`app/sw.js`)

- Cada módulo novo entra em `SHELL` com o **mesmo endereço do import map** (`js/audio.js?v=X`). O `versao.py` já troca o `?v=` do `sw.js` e sobe o `VERSION`.
- O cache é por endereço exato (`caches.match(req)` sem `ignoreSearch`), então o que vale é o import map e o `SHELL` terem a mesma string. Um teste cobra isso (abaixo).
- Os pedidos de módulo são `GET` da mesma origem: caem no ramo "cache primeiro" que já existe. Não precisa mudar a lógica do `sw.js`, só a lista.
- O `voz-worklet.js` (AudioWorklet) não muda.

## Testes novos (rápidos, entram no `test:ci`)

`tools/teste-modulos.mjs`, sem navegador:
1. Todo `import` usa nome do import map (nada de `./x.js`), e todo nome usado existe no mapa.
2. Todo endereço do import map está no `SHELL` do `sw.js`, com o mesmo `?v=` do `app.js`.
3. O grafo de imports não tem ciclo e respeita as camadas (base não importa de som, nada importa do `app.js`).
4. `node --check` em cada módulo. No Node 22 ou mais novo, a sintaxe de módulo é detectada sozinha; se não, usar `--input-type=module` lendo o arquivo pela entrada.

Os testes de navegador (`tools/app-simulado.mjs`) já servem por `http://127.0.0.1`, o que módulo exige. Rodar a suíte inteira (`npm test`, ~40 min) no fim de cada passo, não só o `test:ci`.

## Efeitos para o Marcus

- **Abrir `app/index.html` direto do disco (`file://`) para de funcionar**: o Chrome bloqueia módulo fora de servidor. Para testar local: `npx serve app` ou `python3 -m http.server -d app 8000` e abrir `http://localhost:8000`. Isso vai para o README e para o `docs/PUBLICACAO.md`.
- Se alguma versão ainda for publicada como artefato de arquivo único no claude.ai, ela deixa de funcionar com módulos. O caminho é o Pages.
- Nada muda na tela. O rodapé sobe de versão a cada passo, como sempre.

## Passo 1 feito (0.143.0): o que mudou no plano

- **Entrada:** o HTML carrega só `js/ponte.js` (`type="module"`); a ponte importa `fretta/app` pelo import map. O import map já tem `fretta/app` e `fretta/ponte`; cada módulo novo entra nele, em `SHELL` e na tabela `CAMADAS` do `tools/teste-modulos.mjs`.
- **`ponte.js` por enquanto só declara e confere os 24 `window.*`** (tabela `JANELA`, com quem usa e quais nascem tarde: `__vkey`, `_tp*`). Quem cria os nomes ainda é o fechamento: há ~15 leituras `window.X` dentro dele (`window.PlanBase`, `window.Tun`, `window.SEC_H`…) e `__vkey`/`_tp*` são estado mutável em `window`. Mover a criação para a ponte é parte dos passos 2 a 4, junto com cada peça que sair do fechamento. `SEC_H`, `kTabsSync` e outros nascem no boot (no `DOMContentLoaded`), por isso a conferência da ponte roda depois dele.
- **Armadilha achada:** módulo roda com `readyState === 'interactive'`, antes do `DOMContentLoaded`. O `boot` do app (`if (readyState === 'loading') ... else boot()`) passou a rodar no meio do fechamento e quebrou (`hitT` ainda indefinido). Agora espera sempre o `DOMContentLoaded`. **Ao dividir o fechamento, procurar qualquer outro `readyState`** (`grep -n readyState app/js/*.js`; só restam `fx-sep` e o bloco `fretta-motion` do HTML, que não dependem disso).
- **Blocos `<script>` inline do meio do HTML** (dicas, modos, bateria, boot, `fx-thl`, `fx-sep`) viraram `type="module"`: `defer` não existe para inline, e assim rodam depois do app, na ordem de antes. O registro do service worker continua clássico (espera o evento `load`). O `teste-modulos` cobra isso e procura atribuição a variável não declarada nos blocos (erro em módulo).
- **Testes novos:** `teste-modulos.mjs` (sem navegador) e `teste-carga.mjs` (cada `.js` pedido uma vez, sem erro, abre offline de verdade pelo service worker). Os dois entram no `test:ci`.

## Passo 2 feito (0.144.0): o que mudou no plano

- **Módulos novos** (no import map, em `SHELL` e em `CAMADAS`): `fretta/nucleo` e `fretta/paradas` na camada 0, `fretta/relogio` na camada 1 (importa `paradas`).
- **`nucleo.js`** tem a faixa inicial do fechamento (`NS`, `$`, `svg`, `ROOT_BY_PC`, a grafia `mkRoot`/`chRoot`/`scRoot`/`degRoot`/`scNm`/`rtPlain`/`rootNames`, `DEG_LB`, `FONTS`, `S`), mais `mark`, `hx` e `fit`. Não importa nada; só lê o DOM e os globais do `modelo-caged.js`. O `deps-app` mostrou 0 usos de fora nas quatro faixas.
- **`drBox` e `drBoxClose` NÃO desceram**: usam `Dru`, `dBx`, `dBxFrom`, `dLv`, `DM`, `actx`, `ctxOk`, `sampWarm` e mais uns 20 nomes da bateria, e `drBoxClose` é reatribuído fora. Ficam para o passo 4.
- **`relogio.js`**: `criarRelogio({ agora, ok })` devolve o `mkClock`. No `app.js`: `var mkClock = criarRelogio({ agora: () => actx.currentTime, ok: ctxOk })`. Quando `actx` e `ctxOk` descerem para o `audio.js` (passo 3), o `app.js` passa `Au.agora`/`Au.ok`, ou a bateria importa o áudio e cria o relógio ela mesma.
- **`paradas.js`**: `aoParar(fn)` devolve a função que desfaz o registro. `pararTudo()` roda todas e relança o primeiro erro no fim. Hoje só o `auKill` está registrado (`aoParar(auKill)` logo depois dele, no `app.js`). **No passo 3 cuidado com o laço**: o `auKill` do áudio só deve cuidar do som; seqüência, estudo, progressões, MIDI e bateria se registram com `aoParar`, e quem hoje chama `auKill()` para "parar tudo" passa a chamar `pararTudo()`. O `auKill` registrado não pode chamar `pararTudo()` dentro de si, senão entra em laço.
- **Numeração**: as linhas citadas neste plano são da 0.142.2. Na 0.144.0 o `app.js` tem ~15.930 linhas e cada faixa subiu ou desceu algumas dezenas. Achar de novo com `grep -n` (`function auKill`, `var mkClock`, `function midiPanic`…) antes de rodar o `deps-app`.
- **`deps-app.mjs`** agora aceita o `import` no topo do `app.js` (lê como módulo) e não conta nome importado como global.

## Passo 3 feito (0.145.0): o que mudou no plano

- **Módulos novos** (no import map, em `SHELL` e em `CAMADAS`): `fretta/midi` na camada 1 (importa só `nucleo`) e `fretta/audio` na camada 2 (importa `nucleo`, `paradas`, `relogio` e `midi`). A bateria passa para as camadas 3 a 5, `app` 6 e `ponte` 7.
- **`audio.js`** levou a faixa inteira do som (`Au` … `DRUM`) e o `mkClock` (a chamada `criarRelogio({ agora, ok })` agora mora lá). Desceram junto o que o som precisava e estava solto no `app.js`: o catálogo de instrumentos (`CH_INSTS`, `BS_INSTS`, `BS_BY`, `BS_OLD`, `BS_AKA`, `bsInst`, `CH_DR`, `chInst`), `OPENM2`, `DRVERB` e `rvBuf`. Não levou `audioSess`, `spkWire`, `spkRoute` nem `aoApply` (reforço de grave e placa de som, que mexem na tela): o app se liga por `Fora.novoCtx` e `Fora.ctxPronto`.
- **`actx` virou `AC.c`** (`export var AC = { c: null }` no `nucleo.js`). O `ctxOk` ficou no `audio.js`. Troca feita por script em todo o app.
- **`auKill`** ficou só com o som e o MIDI (`midiPanic`, `sampStop`, o fade de `Au.out`) e se registra em `aoParar` no próprio `audio.js`. Quem tocava por cima (`seqPara`, `estPara`, `ipPlay`) se registra no `app.js`. Todas as chamadas `auKill()` viraram `pararTudo()`, o que mantém o comportamento. **Dru, Cad, Rit e hear NÃO se registraram**: o `auKill` antigo nunca os parava (só olhava `isOn()`), e registrá-los seria mudar comportamento. Eles aparecem em `Fora.ocupado()` e `Fora.drOn()`.
- **`midi.js` é só o motor** (o plano dizia 6.663–6.875, mas a tela `midiUI`, `outUI` e `latUI` usa `buildSeg` e `sampPaint` e ficou no `app.js`). A nota do passo sobre `DRSTU`, `drChoke` e `DRTRIM` não valeu: quem os usa é `cadHit` (Cadências), não o MIDI. O motor chama `MIDIG.entrada`, `MIDIG.teclado` e `MIDIG.tela`, que o `app.js` preenche.
- **Armadilha achada:** o `mkClock` e o catálogo de instrumentos rodam no carregamento do `audio.js`, antes do `app.js`. O `audio.js` só lê o DOM estático (`c-instv`) e o `S` vazio; qualquer leitura nova do estado do app em nível de módulo quebraria.

## Passo 4 feito (0.146.0): o que mudou no plano

- **Módulos novos** (import map, `SHELL`, `CAMADAS`): `fretta/bateria/dados` (3), `fretta/bateria/motor` (4), `fretta/bateria/telas` (5). Tudo num passo só; o `app.js` ficou com ~9.400 linhas, `dados.js` ~1.330, `motor.js` ~440, `telas.js` ~3.950.
- **Como cortou:** analisador de escopo sobre o `app.js` (como o `deps-app`, com posição de cada nome). `dados` = declarações sem tela, sem som e sem reatribuição, fechadas entre si; `motor` = o que o `Dru` alcança sem tocar em `$`/`hx`/`svg`…; `telas` = o resto. A região real da Bateria não era 8.456–12.401: ia de "BATERIA" até o `drMixBuild(); drBuild()…` do fim (~6.700 linhas, com a `FrettaAPI` no meio).
- **`DV` e `LIG`** moram em `dados.js`. `DV.x` = variável reatribuída por outro módulo (o nome vira propriedade em todos os usos). `LIG.x` = gancho para quem está acima (getter, e setter só se alguém reatribui): o `app.js` registra os seus, `telas.js` registra os que o motor chama. Ninguém em módulo lê `LIG` na carga.
- **Ficou no `app.js`:** `FrettaAPI` e ponte MCP; os executáveis que dependem de ordem ou do app (wakeLock, `DUSR`/`DFAV`/`S.dr =`, `drApply(rock8)` e a restauração de `fretta_dru`, `drH.last = drSnap()`, as normalizações de `S.dr`, a ligação final dos botões com `buildSeg`). Executáveis só de ouvinte (grade, `d-new`, mixer, pinos, `GravaVoz`, `frettaKw`, os envoltórios de `drChordPaint`/`drBoxClose`) foram para `telas.js`.
- **Armadilha:** os dois envoltórios de `drChordPaint` (antes 9.661 e 11.643) têm que ficar no mesmo módulo e na mesma ordem. `DFAV` lê `DPRE_BY` na carga e depende de `DUSR.forEach`; por isso o grupo `DUSR`/`DFAV` ficou junto no app.
- **Não conferido aqui:** a suíte completa. Passaram: `modulos`, `carga`, `som`, `abas`, `bateria-cadencias`, `levadas`, `estilos`, `gravar`, `limpar`, `mover`, `acordes`, `baixo-app`, `progressao-topo`, `ferramentas`, `inicio`, `circulo`, `treino`. Não terminaram nesta máquina: `escalas` (lento), `remoto` (falha nesta máquina; não mexe em `app/js`).

## Passos

| # | O quê | Pronto quando | Modelo |
|---|---|---|---|
| 0 | Medir e preparar: ferramenta `tools/deps-app.mjs` (analisa o escopo do fechamento com `acorn` e diz, para uma faixa de linhas, o que ela usa de fora e o que é usado fora; substitui a busca por regex usada neste plano); `'use strict'` no fechamento; `rglob` no `versao.py`; `npm test` inteiro verde | Testes verdes com modo estrito; a ferramenta reproduz as tabelas acima | Sonnet |
| 1 (feito, 0.143.0) | Carga: import map, `app.js` como `type="module"` (o fechamento inteiro, ainda sem dividir), `defer` nos clássicos de depois, conferência dos inline, `ponte.js` com os 24 `window.*`, `teste-modulos.mjs`, README e `PUBLICACAO.md` sobre o servidor local | App igual ao de antes; `test:ci` e `npm test` verdes; offline funciona (abrir, desligar a rede, recarregar) | Sonnet |
| 2 (feito, 0.144.0) | Base: `nucleo.js` (linhas 1–72, mais `mark`, `hx`, `fit`, `drBox`/`drBoxClose` se só dependem da base), `relogio.js` (`mkClock`) e `paradas.js` | `deps-app` mostra que a base não usa nada de fora dela | Sonnet |
| 3 (feito, 0.145.0) | Som: `audio.js` (5.071–5.756, mais `actx`/`ctxOk` e a bateria sintetizada de 5.757–5.975 sem as funções das Cadências) e `midi.js` (6.663–6.875), com `auKill` chamando `pararTudo()` | Áudio e MIDI não importam nada acima deles; som, MIDI e "parar" iguais nos testes | Sonnet |
| 4 (feito, 0.146.0) | Bateria: `bateria/dados.js` (tabelas `DRL`, `DM`, `DPRE`, `DIC`…), `bateria/motor.js` (`Dru`, tocar, gravar) e `bateria/telas.js` (o resto do bloco 8.456–12.401). A `FrettaAPI` passa a importar da bateria | Bateria só importa de base e som; `teste-*` da bateria verdes | Opus (bloco maior e mais amarrado) |
| 5 | Fechar: README com o diagrama das camadas, por que módulos ES sem build, o que custou (servidor local, ordem de carga) e o que falta (Cadências, Progressões, Escalas, converter os clássicos) | Quem lê o README responde "como está modularizado e por quê?" | Sonnet |

Cada passo é uma conversa nova, com commit ao fim e versão nova no rodapé (passo 1 sobe para 0.143.0). Se o passo 4 ficar grande demais numa conversa, dividir em dados + motor e depois telas.

## Fora desta etapa
- Dividir Cadências, Progressões, Escalas, Plano, Ajustar som e `FrettaAPI`.
- Converter `modelo-caged.js`, `sequencias.js` e os scripts das telas em módulos.
- Bundler, TypeScript, framework.
