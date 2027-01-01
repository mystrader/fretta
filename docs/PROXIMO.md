# Próximo passo

Atualizado em 01/01/2027, na v0.142.3. Este arquivo é reescrito no fim de cada pedido: diz o que acabou, o que vem agora e o prompt pronto.

## Acabou de ficar pronto
- **Plano da etapa 3 do portfólio** em `docs/MODULOS-PLANO.md`: dividir o `app.js` em módulos ES em 6 passos (0 a 5), com camadas, import map para as versões, ordem de carga dos scripts clássicos, modo estrito e `sw.js`. Nenhum código mudou por causa dele.
- **0.142.3:** no Início, o nome da saudação ("Ludwig, continue de onde parou" e "Qual é o próximo plano, Ludwig?") fica em laranja `#cb6620`. O `teste-inicio` não rodou aqui (sem Playwright nesta máquina).

## No GitHub (você)
1. `git push` (2 commits).
2. Abrir o Início no claro e no escuro e conferir o nome em laranja, também no celular.

## Atenção antes do passo 1
Depois do passo 1, abrir `app/index.html` direto do disco (`file://`) deixa de funcionar: módulo ES exige servidor. Para testar local: `python3 -m http.server -d app 8000` e abrir `http://localhost:8000`.

## Agora: etapa 3, passo 0 (medir e preparar)
Modelo: **Sonnet**. Conversa nova, com a pasta do Fretta conectada:

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md e docs/MODULOS-PLANO.md. Faça o passo 0: a ferramenta tools/deps-app.mjs (com acorn), 'use strict' no fechamento do app.js ainda como script clássico, rglob no tools/versao.py e npm test inteiro. Não leia o app.js inteiro. Commit no fim, sem push, e atualize o docs/PROXIMO.md.

Passos seguintes (um por conversa): 1 carga e import map (Sonnet), 2 base (Sonnet), 3 áudio e MIDI (Sonnet), 4 bateria (Opus), 5 README (Sonnet). O prompt de cada um sai no PROXIMO.md do passo anterior.

## Fila

| Ordem | O quê | Modelo | Plano |
|---|---|---|---|
| 1 | Portfólio, etapa 3: dividir o `app.js` (passos 0 a 5) | Sonnet; Opus no passo 4 | `MODULOS-PLANO.md` |
| 2 | Ajustes do Início depois do uso (anotar antes o que incomodou) | Sonnet | `TELA-INICIAL-PLANO.md`, etapa 3 |
| 3 | Backing tracks em "Tocar junto" (tocador antigo desligado em `app.js`, `BT`) | Opus | sem plano |
| 4 | Portfólio, etapa 4: RAG | Opus | `PORTFOLIO-PLANO.md` |

Baixo em tablatura saiu da fila: só para leitura, o ganho é pequeno.
