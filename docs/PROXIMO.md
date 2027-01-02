# Próximo passo

Atualizado em 01/01/2027, na v0.143.0. Este arquivo é reescrito no fim de cada pedido: diz o que acabou, o que vem agora e o prompt pronto.

## Acabou de ficar pronto
- **Etapa 3, passo 1 (0.143.0): o app carrega por módulos.**
  - `app/index.html`: import map (`fretta/app`, `fretta/ponte`), `js/ponte.js` como entrada `type="module"`, `defer` em `voz`, `celular-menu`, `cadencias-tela`, `toque-acordes`, `celular`, `inicio`, `usuario`, `claude` e `dock`. Os 7 `<script>` inline do meio do HTML viraram `type="module"` (para rodar depois do app, na ordem de antes); só o registro do service worker ficou clássico.
  - `app/js/ponte.js`: importa o app e guarda a tabela `JANELA` com os 24 `window.*` (quem usa e quais nascem tarde). Por enquanto só confere; quem cria os nomes ainda é o fechamento (ver `MODULOS-PLANO.md`, "Passo 1 feito").
  - **Conserto necessário:** o `boot` do `app.js` (`readyState === 'loading'`) rodava no meio do fechamento quando o script vira módulo (o `readyState` já é `interactive`) e a página quebrava. Agora espera sempre o `DOMContentLoaded`.
  - `app/sw.js`: `js/ponte.js` entrou em `SHELL`. `README.md` e `docs/PUBLICACAO.md` explicam o servidor local (`python3 -m http.server -d app 8000`): **`app/index.html` não abre mais por `file://`**.
  - Testes novos, já no `test:ci`: `tools/teste-modulos.mjs` (import map, `SHELL`, camadas, ordem de carga, inline, tabela da ponte) e `tools/teste-carga.mjs` (sem erro, cada `.js` pedido uma vez, abre offline pelo service worker).

## Testes do passo 1 (nesta máquina, 01/01/2027)
37 de 42 passaram sem nenhuma falha nova, incluindo `modulos` e `carga`.
- **Reprova igual ao código anterior:** `teste-teclado` (celular 360×640 e às vezes 375×812: a altura passa 0,3 a 1 px; reprova também na 0.142.4, copia do `HEAD`, e varia de uma rodada para outra; parece fonte desta máquina Linux).
- **Não couberam no limite de 3 min por comando daqui** (rodaram sem nenhum `REPROVOU` até serem cortados, mas não terminaram): `teste-arpejo-tablatura`, `teste-baixo`, `teste-estudo`, `teste-passada`.
- **Não rodam aqui:** os testes do `remoto/` (o `workerd` em `remoto/node_modules` foi instalado para outra plataforma).

## No Mac (você)
1. Abrir o app por servidor, não por duplo clique: `npm run servir` e `http://localhost:8000`. Ver se a tela Início, o som e a bateria se comportam como antes.
2. Rodar: `npm run test:pendentes` (o mesmo que `npm test -- arpejo-tablatura baixo estudo passada teclado remoto`). Se `teclado` reprovar aí também, diga (é o ponto de dúvida desde o passo 0).
3. Testar o offline de verdade no Chrome: abrir, esperar uns segundos, desligar a rede, recarregar. O `teste-carga` já faz isso, mas vale uma vez com os olhos.
4. `git push` (os commits dos passos 0 e 1 estão locais). Depois do push, o Pages serve o `?v=0.143.0`; conferir o rodapé.

## Agora: etapa 3, passo 2 (base: `nucleo.js`, `relogio.js`, `paradas.js`)
Modelo: **Sonnet**. Conversa nova, com a pasta do Fretta conectada:

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md e docs/MODULOS-PLANO.md. Faça o passo 2: nucleo.js (linhas 1–72 do fechamento, mais mark, hx, fit e drBox/drBoxClose se só dependerem da base), relogio.js (mkClock) e paradas.js (aoParar e pararTudo), com os nomes no import map, em SHELL e em CAMADAS do tools/teste-modulos.mjs. Use node tools/deps-app.mjs para conferir o que cada faixa usa de fora; não leia o app.js inteiro. Sobe para 0.144.0. Commit no fim, sem push, e atualize o docs/PROXIMO.md.

Lembretes para quem fizer o passo 2:
- O fechamento ainda é um só; `import` de um módulo novo para dentro dele vira `import` no topo do `app.js` (já é módulo). Os módulos importam só por nome do import map, nunca por caminho com `?v=`.
- `grep -n readyState app/js/*.js` antes de cortar: qualquer código que decide "já carregou?" se comporta diferente em módulo.
- `tools/versao.py` sobe o `?v=` do import map sozinho; o `teste-modulos` reprova se o `SHELL` divergir.
- Os 15 nomes da bateria reatribuídos fora dela (`dOpen`, `drChordPaint`, `dCols`…) ficam para o passo 4.

Aviso para quem roda aqui: os comandos desta máquina têm limite de 3 min e não deixam processo em segundo plano; para os testes usar `PLAYWRIGHT_BROWSERS_PATH=$HOME/pw` (instalar com `npx playwright install chromium`) e rodar em lotes. Os comandos `rm` em pasta conectada pedem permissão.

Passos seguintes (um por conversa): 3 áudio e MIDI (Sonnet), 4 bateria (Opus), 5 README (Sonnet).

## Fila

| Ordem | O quê | Modelo | Plano |
|---|---|---|---|
| 1 | Portfólio, etapa 3: dividir o `app.js` (passos 2 a 5) | Sonnet; Opus no passo 4 | `MODULOS-PLANO.md` |
| 2 | Ajustes do Início depois do uso (anotar antes o que incomodou) | Sonnet | `TELA-INICIAL-PLANO.md`, etapa 3 |
| 3 | Backing tracks em "Tocar junto" (tocador antigo desligado em `app.js`, `BT`) | Opus | sem plano |
| 4 | Portfólio, etapa 4: RAG | Opus | `PORTFOLIO-PLANO.md` |
