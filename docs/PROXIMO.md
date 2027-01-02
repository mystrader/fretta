# Próximo passo

Atualizado em 02/01/2027, na v0.144.0. Este arquivo é reescrito no fim de cada pedido: diz o que acabou, o que vem agora e o prompt pronto.

## Acabou de ficar pronto
- **Etapa 3, passo 2 (0.144.0): a base saiu do `app.js`.** Só por dentro; a tela é a mesma.
  - `app/js/nucleo.js` (camada 0): `$`, `svg`, `S`, `FONTS`, a grafia das notas (`mkRoot`, `chRoot`, `scRoot`, `degRoot`, `scNm`, `rtPlain`, `rootNames`, `ROOT_BY_PC`, `DEG_LB`), `mark`, `hx` e `fit`. Não importa nada.
  - `app/js/paradas.js` (camada 0): `aoParar(fn)` e `pararTudo()`. O `auKill` já está registrado (`aoParar(auKill)`, logo depois dele no `app.js`).
  - `app/js/relogio.js` (camada 1): `criarRelogio({ agora, ok })` devolve o `mkClock`; ao parar chama `pararTudo()`. No `app.js`: `var mkClock = criarRelogio({ agora: function () { return actx.currentTime; }, ok: ctxOk })`.
  - Import map, `SHELL` do `sw.js` e `CAMADAS` do `tools/teste-modulos.mjs` com os três nomes novos (`relogio` na camada 1, porque importa `paradas`).
  - `tools/deps-app.mjs` passou a ler o `app.js` como módulo (tem `import` no topo) e separa nome importado de global.
  - **`drBox` e `drBoxClose` ficaram no `app.js`** (pedido era "se só dependerem da base"): usam `Dru`, `dBx`, `dLv`, `DM`, `actx`, `sampWarm` e uns 20 nomes da bateria, e `drBoxClose` é reatribuído fora. Descem no passo 4.

## Testes do passo 2 (nesta máquina, 02/01/2027)
- `modulos` (33 conferências) e `carga` (inclui o offline) passaram; também `abas`, `estilos`, `limpar`, `mover`, `progressao-topo`, `bateria-cadencias`, `ferramentas`, `gravar`, `acordes`, `circulo`, `inicio`, `levadas` e `escalas`. Nenhuma falha.
- **Não terminaram no limite de 3 min por comando** (sem nenhum `REPROVOU` até serem cortados): `progressoes`, `voz`, `treino`, `regua`, além dos quatro de antes (`arpejo-tablatura`, `baixo`, `estudo`, `passada`) e `teclado`.

## No Mac (você)
1. `npm run servir` e abrir `http://localhost:8000`. Ver a tela Início, o som, o metrônomo, as Cadências e a bateria (o relógio mudou de lugar: tocar e parar cada um).
2. `npm run test:pendentes` (o mesmo que `npm test -- arpejo-tablatura baixo estudo passada teclado remoto`). Se `teclado` reprovar aí também, diga (é o ponto de dúvida desde o passo 0).
3. `git push` (os commits dos passos 0, 1 e 2 estão locais). Depois do push, o Pages serve o `?v=0.144.0`; conferir o rodapé.

## Agora: etapa 3, passo 3 (som: `audio.js` e `midi.js`)
Modelo: **Sonnet**. Conversa nova, com a pasta do Fretta conectada:

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md e docs/MODULOS-PLANO.md (inclusive "Passo 2 feito"). Faça o passo 3: audio.js (a faixa do Au, guitarra, synth, efeitos e samples, mais actx e ctxOk e a bateria sintetizada sem as funções das Cadências) e midi.js, com os nomes no import map, em SHELL e em CAMADAS do tools/teste-modulos.mjs. O auKill vira só a parte do áudio; quem toca (seqPara, estPara, ipPlay, Dru, Cad, Rit, hear) se registra com aoParar de fretta/paradas e quem hoje chama auKill para parar tudo passa a chamar pararTudo(). Depois passe a agora/ok do criarRelogio para o audio.js. As linhas do plano são da 0.142.2: ache de novo com grep -n e confira cada faixa com node tools/deps-app.mjs; não leia o app.js inteiro. Sobe para 0.145.0. Commit no fim, sem push, e atualize o docs/PROXIMO.md.

Lembretes para quem fizer o passo 3:
- **Laço do `auKill`:** o `auKill` registrado em `aoParar` não pode chamar `pararTudo()` dentro de si. Separe: `auKill` (só som) e os registros dos outros. Onde o código chama `auKill()` querendo "parar tudo" (relógio, Cadências, Progressões), usar `pararTudo()`; onde quer só cortar a nota (`chordUp`, `mtaPara`), pode seguir com o do áudio.
- `actx` é reatribuído (`actx = new AudioContext()` em `ctxOk`): não pode ser `import`. Vira propriedade de objeto ou função `setX`, e o `app.js` lê por ela.
- O MIDI usa peças da bateria (`DRSTU`, `drChoke`, `DRTRIM`): a bateria entrega a tabela por uma função de configuração; o MIDI não importa a bateria.
- `grep -n readyState app/js/*.js` antes de cortar (módulo roda com o HTML já lido).
- Os 15 nomes da bateria reatribuídos fora dela (`dOpen`, `drChordPaint`, `dCols`…) e `drBox`/`drBoxClose` ficam para o passo 4.

Aviso para quem roda aqui: os comandos desta máquina têm limite de 3 min e não deixam processo em segundo plano; para os testes de navegador usar `PLAYWRIGHT_BROWSERS_PATH=$HOME/pw` (instalar com `npx playwright install chromium`) e rodar em lotes de 3 a 5 (`node tools/rodar-testes.mjs a b c`). Os comandos `rm` em pasta conectada pedem permissão.

Passos seguintes (um por conversa): 4 bateria (Opus), 5 README (Sonnet).

## Fila

| Ordem | O quê | Modelo | Plano |
|---|---|---|---|
| 1 | Portfólio, etapa 3: dividir o `app.js` (passos 3 a 5) | Sonnet; Opus no passo 4 | `MODULOS-PLANO.md` |
| 2 | Ajustes do Início depois do uso (anotar antes o que incomodou) | Sonnet | `TELA-INICIAL-PLANO.md`, etapa 3 |
| 3 | Backing tracks em "Tocar junto" (tocador antigo desligado em `app.js`, `BT`) | Opus | sem plano |
| 4 | Portfólio, etapa 4: RAG | Opus | `PORTFOLIO-PLANO.md` |
