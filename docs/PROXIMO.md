# Próximo passo

Atualizado em 02/01/2027, na v0.145.0. Este arquivo é reescrito no fim de cada pedido: diz o que acabou, o que vem agora e o prompt pronto.

## Acabou de ficar pronto
- **Etapa 3, passo 3 (0.145.0): o som saiu do `app.js`.** Só por dentro; a tela é a mesma.
  - `app/js/audio.js` (camada 2): `ctxOk`, `Au`, guitarra, synth, efeitos, samples, metrônomo, a bateria sintetizada (`auDrums`, `drNoise`, `drTone`, `DRUM`) e o `mkClock` (a chamada `criarRelogio({ agora, ok })` mora lá agora). Desceram junto o catálogo de instrumentos (`CH_INSTS`, `BS_INSTS`, `BS_BY`, `chInst`…), `OPENM2`, `DRVERB` e `rvBuf`.
  - `app/js/midi.js` (camada 1): só o motor (`MIDI`, `midiNote`, `midiPanic`, `midiEnsure`, `midiScan`, `cadSiteOn`, `cadMidiOn`). A tela MIDI (`midiUI`, `outUI`, `latUI`) ficou no `app.js`.
  - `actx` virou `AC.c` (`AC` está no `nucleo.js`). O `app.js` se liga ao som por `Fora` e ao MIDI por `MIDIG`.
  - `auKill` só corta som e MIDI; as 37 chamadas antigas viraram `pararTudo()`. `seqPara`, estudo e `ipPlay` se registram com `aoParar` no `app.js`. **`Dru`, `Cad`, `Rit` e `hear` não se registraram** (o `auKill` antigo nunca os parava; registrar seria mudar comportamento).
  - Import map, `SHELL` e `CAMADAS` com `midi` e `audio`. Camadas agora: nucleo/paradas 0, relogio/midi 1, audio 2, bateria 3 a 5, app 6, ponte 7.
  - Teste novo `tools/teste-som.mjs` (entrou no `test:ci`).
  - Detalhes e armadilhas em `docs/MODULOS-PLANO.md`, "Passo 3 feito".

## Testes do passo 3 (nesta máquina, 02/01/2027)
- Passaram: `modulos`, `carga`, `som` (novo), `abas`, `bateria-cadencias`, `acordes`, `levadas`, `estilos`, `gravar`, `limpar`, `mover`, `progressao-topo`, `circulo`, `escalas`, `ferramentas`, `baixo-app`, `inicio`, `treino`.
- **Não rodei** (passam do limite de 3 min por comando aqui): `progressoes`, `voz`, `regua`, `arpejo-tablatura`, `baixo`, `estudo`, `passada`, `teclado`, `remoto`. Rodar no Mac (abaixo).

## No Mac (você)
1. `npm run servir` e abrir `http://localhost:8000`. Tocar e parar: a Bateria, as Cadências, o metrônomo, o ritmo, o estudo e a prévia de acorde; trocar o som (guitarra, piano, synth); ligar o reforço de grave em "Som". Se tiver o FM-1: escolher "FM-1" nas Cadências e ver se o aparelho toca e cala.
2. `npm run test:pendentes` (o mesmo que `npm test -- arpejo-tablatura baixo estudo passada teclado remoto`) e depois `npm test -- progressoes voz regua`. Se `teclado` reprovar, diga (é o ponto de dúvida desde o passo 0).
3. `git push` (os commits dos passos 0 a 3 estão locais). Depois do push, o Pages serve o `?v=0.145.0`; conferir o rodapé.
4. Apagar a pasta `_to_delete/` da raiz (um arquivo de trabalho que não pude remover daqui).

## Agora: etapa 3, passo 4 (a bateria)
Modelo: **Opus** (é o maior corte: ~3.900 linhas, ~90 nomes de fora e ~200 usados fora). Conversa nova, com a pasta do Fretta conectada:

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md e docs/MODULOS-PLANO.md (inclusive "Passo 2 feito" e "Passo 3 feito"). Faça o passo 4: a bateria em bateria/dados.js (tabelas DRL, DM, DPRE, DIC, DRVERB já foi para o audio.js…), bateria/motor.js (Dru, tocar, gravar) e bateria/telas.js (o resto do bloco). Leve junto drBox e drBoxClose e os ~15 nomes reatribuídos fora (dOpen, drChordPaint, dCols…), como propriedade de objeto ou função setX. A FrettaAPI passa a importar da bateria. Se ficar grande, divida em dados + motor nesta conversa e telas na seguinte. Nomes no import map, em SHELL e em CAMADAS do tools/teste-modulos.mjs (bateria/dados 3, motor 4, telas 5). As linhas do plano são da 0.142.2: ache de novo com grep -n e confira cada faixa com node tools/deps-app.mjs; não leia o app.js inteiro. Sobe para 0.146.0. Commit no fim, sem push, e atualize o docs/PROXIMO.md.

Lembretes para quem fizer o passo 4:
- **Como cortar (funcionou no passo 3):** um script que confere a primeira e a última linha de cada faixa, corta de baixo para cima e monta o módulo (sem redigitar). Um verificador de variáveis livres com `acorn` (escopo de verdade) achou tudo o que faltava importar; vale refazer (ou promover a `tools/`).
- **Ordem de carga:** o módulo roda antes do `app.js`. Código em nível de módulo não pode ler estado que o `app.js` monta depois (`S.*` ainda vazio, elementos criados pelo app). `grep -n readyState app/js/*.js` antes de cortar.
- **Ganchos no lugar de ciclo:** a bateria não importa o `app.js`. O que ela usa de cima (`hear`, `BT`, `Met`, `Rit`, janelas) entra por objeto de ligação, como `Fora` e `MIDIG`. `Fora.ocupado()` e `Fora.drOn()` hoje leem `Dru`: quando `Dru` descer, passam a ser só `Dru.isOn()` direto.
- **`cadHit` e as funções das Cadências que usam `drChoke`, `DRTRIM`, `DRSTU`, `DRB`** ficam nas Cadências (fora desta etapa) e passam a importar da bateria.
- `drBox`/`drBoxClose` usam `Dru`, `dBx`, `dLv`, `DM`, `sampWarm` e uns 20 nomes da bateria; `drBoxClose` é reatribuído fora.
- Regenerar `mcp/tools.json` só se a `FrettaAPI` mudar (não deve).

Aviso para quem roda aqui: os comandos desta máquina têm limite de 3 min e não deixam processo em segundo plano; para os testes de navegador usar `PLAYWRIGHT_BROWSERS_PATH=$HOME/pw` (instalar com `npx playwright install chromium`) e rodar em lotes de 3 a 5 (`node tools/rodar-testes.mjs a b c`). Os comandos `rm` em pasta conectada pedem permissão.

Passos seguintes (um por conversa): 5 README (Sonnet).

## Fila

| Ordem | O quê | Modelo | Plano |
|---|---|---|---|
| 1 | Portfólio, etapa 3: dividir o `app.js` (passos 4 e 5) | Opus no passo 4; Sonnet no 5 | `MODULOS-PLANO.md` |
| 2 | Ajustes do Início depois do uso (anotar antes o que incomodou) | Sonnet | `TELA-INICIAL-PLANO.md`, etapa 3 |
| 3 | Backing tracks em "Tocar junto" (tocador antigo desligado em `app.js`, `BT`) | Opus | sem plano |
| 4 | Portfólio, etapa 4: RAG | Opus | `PORTFOLIO-PLANO.md` |
