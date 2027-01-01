# Próximo passo

Atualizado em 01/01/2027, na v0.142.2. Este arquivo é reescrito no fim de cada pedido: diz o que acabou, o que vem agora e o prompt pronto.

## Acabou de ficar pronto (0.142.2)
- `teste-baixo` verde (`npm test -- baixo`, 2 de 2). Fecha a pendência da etapa 1.
- As 52 formas "não cabem na mão" eram erro do **teste**: media uma posição com a pestana desenhada em outra. Agora mede só a posição que está no braço e cobra que toda posição tenha botão.
- Mais à frente o teste parava num seletor fechado (consertado) e revelou um erro do **app**: no celular, o seletor "com o baixo" da aba Acordes passava da largura da tela (consertado).
- `teste-baixo.mjs` leva cerca de 8 min (na nuvem, 2 núcleos): o limite por teste subiu de 5 para 10 min. Ele não está no `test:ci`, então não roda no GitHub.
- Rodei só os testes do baixo.
- Etapa 2 do portfólio (README com diagrama) já estava pronta.

## No GitHub (você)
1. `git push`.
2. Se ainda não fez: github.com/mystrader/fretta/settings/pages > Source: **GitHub Actions**.
3. github.com/mystrader/fretta/actions: conferir "Testar e publicar" e depois `/fretta/` e `/fretta/app/`.
4. No celular, aba Acordes > "com o baixo" > "Outra nota": as notas devem caber em seis colunas.

## Agora: ajustes do Início
Modelo: **Sonnet**. Antes, anotar o que incomodou no uso. Conversa nova, com a pasta do Fretta conectada:

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md, docs/DESIGN.md e a etapa 3 de docs/TELA-INICIAL-PLANO.md. Ajuste o Início: [escrever aqui o que incomodou]. Considere o celular. Commit no fim, sem push, e atualize o docs/PROXIMO.md.

Se não houver nada a ajustar, ir para a etapa 3 do portfólio (modelo: **Opus**, só o plano):

> Projeto Fretta, na pasta conectada. Leia CLAUDE.md, docs/PROXIMO.md e docs/PORTFOLIO-PLANO.md. Planeje a etapa 3 (dividir o app.js em módulos ES, sem framework nem build), cobrindo scripts clássicos e o sw.js. Não leia o app.js inteiro e não mude código. Salve o plano em docs/, commit sem push e atualize o docs/PROXIMO.md.

## Fila

| Ordem | O quê | Modelo | Plano |
|---|---|---|---|
| 1 | Ajustes do Início depois do uso (anotar antes o que incomodou) | Sonnet | `TELA-INICIAL-PLANO.md`, etapa 3 |
| 2 | Portfólio, etapa 3: dividir o `app.js` | Opus e Sonnet | `PORTFOLIO-PLANO.md` |
| 3 | Backing tracks em "Tocar junto" (tocador antigo desligado em `app.js`, `BT`) | Opus | sem plano |
| 4 | Portfólio, etapa 4: RAG | Opus | `PORTFOLIO-PLANO.md` |

Baixo em tablatura saiu da fila: só para leitura, o ganho é pequeno.
