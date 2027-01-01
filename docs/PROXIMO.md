# Próximo passo

Atualizado em 01/01/2027, na v0.142.4. Este arquivo é reescrito no fim de cada pedido: diz o que acabou, o que vem agora e o prompt pronto.

## Acabou de ficar pronto
- **Etapa 3, passo 0 (0.142.4):**
  - `tools/deps-app.mjs` (usa `acorn`, agora devDependency): `node tools/deps-app.mjs 5071 5756` mostra o que a faixa declara, usa de fora e é usado fora; `--janela` lista os `window.X`; `--info` dá o tamanho do fechamento e o modo estrito. Bate com as tabelas do plano (Au 131, sampWarm 48, auKill 38, pluck 26).
  - `'use strict'` na primeira linha do fechamento do `app.js` (ainda script clássico). A busca estática não achou atribuição a variável não declarada.
  - `tools/versao.py` agora usa `rglob` (pega `app/js/bateria/*.js` e afins).
- **Achados para os próximos passos:**
  - São **24** `window.X` criados no fechamento, não 21: além dos do plano há `GravaVoz`, `FrettaStudy`, `drPselSync`, `drPselFill` e os internos `__vkey`, `_tp*`. Só `GravaVoz` (testes) é usado fora sem estar na lista do plano; ir no `ponte.js` do passo 1 (`node tools/deps-app.mjs --janela`).
  - Na faixa da bateria (8456–12401), **15 nomes são reatribuídos fora dela** e não podem virar `import` simples: `dOpen, drChordPaint, dCols, dHead, dCell, dPrev, dChord, dBassEl, dKHold, dKTm, dTabs, DUSR, DFAV, dStar, BSQ`. Tratar no passo 4 (objeto de estado ou `setX`).

## Testes do passo 0 (nesta máquina, 01/01/2027)
35 de 40 passaram; 1 reprovou; 4 não couberam no limite de 3 min por comando daqui.
- **Reprovou:** `teste-teclado` (celular 375×812 e 360×640: a altura passa 1–2 px). Reprova igual sem o `'use strict'` e varia de uma rodada para outra, então parece diferença de fonte desta máquina Linux.
- **Não rodaram aqui:** `teste-arpejo-tablatura`, `teste-baixo`, `teste-estudo`, `teste-passada`. Os testes do `remoto/` também não.

## No Mac (você)
1. Rodar: `npm test -- arpejo-tablatura baixo estudo passada teclado` e ver se passam. Se `teclado` reprovar aí também, diga (foi o único ponto de dúvida).
2. `git push` (o commit do passo 0 está local).

## Agora: etapa 3, passo 1 (carga e import map)
Modelo: **Sonnet**. Conversa nova, com a pasta do Fretta conectada:

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md e docs/MODULOS-PLANO.md. Faça o passo 1: import map, app.js como type="module" (o fechamento inteiro, sem dividir ainda), defer nos scripts clássicos de depois, conferência dos scripts inline, ponte.js com os window.* (use node tools/deps-app.mjs --janela; são 24), tools/teste-modulos.mjs, README e PUBLICACAO.md sobre o servidor local. Sobe para 0.143.0. Não leia o app.js inteiro. Commit no fim, sem push, e atualize o docs/PROXIMO.md.

Aviso para quem roda aqui: os comandos desta máquina têm limite de 3 min e não deixam processo em segundo plano; para os testes usar `PLAYWRIGHT_BROWSERS_PATH=$HOME/pw` (instalar com `npx playwright install chromium`) e rodar em lotes.

Passos seguintes (um por conversa): 2 base (Sonnet), 3 áudio e MIDI (Sonnet), 4 bateria (Opus), 5 README (Sonnet).

## Fila

| Ordem | O quê | Modelo | Plano |
|---|---|---|---|
| 1 | Portfólio, etapa 3: dividir o `app.js` (passos 1 a 5) | Sonnet; Opus no passo 4 | `MODULOS-PLANO.md` |
| 2 | Ajustes do Início depois do uso (anotar antes o que incomodou) | Sonnet | `TELA-INICIAL-PLANO.md`, etapa 3 |
| 3 | Backing tracks em "Tocar junto" (tocador antigo desligado em `app.js`, `BT`) | Opus | sem plano |
| 4 | Portfólio, etapa 4: RAG | Opus | `PORTFOLIO-PLANO.md` |
