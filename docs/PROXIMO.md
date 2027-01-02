# Próximo passo

Atualizado em 02/01/2027, na v0.146.0. Este arquivo é reescrito no fim de cada pedido: diz o que acabou, o que vem agora e o prompt pronto.

## Acabou de ficar pronto
- **Etapa 3, passo 4 (0.146.0): a Bateria saiu do `app.js`, inteira, numa conversa só.** Só por dentro; a tela é a mesma.
  - `app/js/bateria/dados.js` (camada 3, ~1.330 linhas): tabelas (`DRL`, `DM`, `DLV`, `DPRE`, `DIC`…) e funções puras. Também guarda `DV` (variáveis reatribuídas por mais de um módulo) e `LIG`/`ligar` (ganchos para cima).
  - `app/js/bateria/motor.js` (camada 4, ~440): `Dru`, tocar, baixo, acordes, melodia, gravação.
  - `app/js/bateria/telas.js` (camada 5, ~3.950): o resto, com `drBox` e `drBoxClose`.
  - `app.js` caiu para ~9.400 linhas. Ficaram nele a `FrettaAPI`, a ponte MCP e os executáveis de carga que dependem de ordem.
  - Detalhes e armadilhas em `docs/MODULOS-PLANO.md`, "Passo 4 feito".

## Testes do passo 4 (nesta máquina, 02/01/2027)
- Passaram: `modulos`, `carga`, `som`, `abas`, `bateria-cadencias`, `levadas`, `estilos`, `gravar`, `limpar`, `mover`, `acordes`, `baixo-app`, `progressao-topo`, `ferramentas`, `inicio`, `circulo`, `treino`.
- **Não confirmei:** `escalas` (estourou os 3 min), `remoto` (36 falhas aqui, não toca em `app/js`; conferir no Mac se falhava antes), e `progressoes`, `voz`, `regua`, `arpejo-tablatura`, `baixo`, `estudo`, `passada`, `teclado`, `levadas` já passou.

## No Mac (você)
1. `npm run servir`, abrir `http://localhost:8000` e usar a Bateria à mão: tocar/parar, trocar estilo, editar passos, baixo, acordes, melodia, rolo, gravar pelo teclado, "Ajustar som", abrir/fechar janelas, favoritos e "Salvar padrão", desfazer/refazer, importar MIDI. Ver o console: qualquer `LIG`/`DV` indefinido aparece como erro.
2. `npm test` (ou ao menos `npm test -- escalas remoto` e os pendentes do passo 3: `npm run test:pendentes`, `npm test -- progressoes voz regua`).
3. `git push` (commits dos passos 0 a 4 estão locais); conferir o rodapé `0.146.0`.
4. Apagar `_to_delete/` da raiz e `.git/stale-index-lock` (sobra de um lock que não deu para remover daqui).

## Agora: etapa 3, passo 5 (README)
Modelo: **Sonnet**. Conversa nova, pasta do Fretta conectada:

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md e docs/MODULOS-PLANO.md (inclusive "Passo 4 feito"). Faça o passo 5: README com o diagrama das camadas (nucleo/paradas 0, relogio/midi 1, audio 2, bateria dados/motor/telas 3 a 5, app 6, ponte 7), por que módulos ES sem build, o que custou (servidor local, ordem de carga, `DV`/`LIG`) e o que falta (Cadências, Progressões, Escalas, converter os clássicos). Sobe para 0.147.0. Commit no fim, sem push, e atualize o docs/PROXIMO.md.

## Fila

| Ordem | O quê | Modelo | Plano |
|---|---|---|---|
| 1 | Portfólio, etapa 3: dividir o `app.js` (passos 4 e 5) | Opus no passo 4; Sonnet no 5 | `MODULOS-PLANO.md` |
| 2 | Ajustes do Início depois do uso (anotar antes o que incomodou) | Sonnet | `TELA-INICIAL-PLANO.md`, etapa 3 |
| 3 | Backing tracks em "Tocar junto" (tocador antigo desligado em `app.js`, `BT`) | Opus | sem plano |
| 4 | Portfólio, etapa 4: RAG | Opus | `PORTFOLIO-PLANO.md` |
