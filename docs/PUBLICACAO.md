# Publicação do Fretta e do MCP (para depois)

**Nada aqui deve ser executado agora.** É a lista do que resolver antes de publicar o MCP para outras pessoas.

## Onde está o que já foi feito

- Histórico por versão: `CHANGELOG.md`
- Última sessão, pendências de teste e plano do RAG: `docs/PASSAGEM-2026-12-21.md`
- Decisões e próximas etapas: `docs/ROADMAP.md`
- Comandos do MCP: `docs/MCP.md`

## Situação hoje

- O app já está no ar pelo GitHub Pages.
- O MCP roda só local, instalado a partir deste repositório. O pacote está como `private`, versão `0.1.0`.

## Decidir

1. **Forma de distribuição:** pacote npm instalado na máquina de cada pessoa (mais simples) ou servidor MCP remoto com conta (exige backend).
2. **Separação dos arquivos:** código, samples e acervo.
3. **Quais ferramentas são grátis** e quais dependem de plano.

## Segurança, antes de publicar

- Feito na 0.14.6: a ponte local exige código de pareamento da página e dos relés.
- Com servidor remoto: autenticação por usuário e plano validado no servidor.

## Conteúdo e licenças

- Acervo de cifras nunca vai ao repositório nem ao servidor público. Publicar só acordes e progressões extraídos.
- Manter os `CREDITS.md` dos samples.
- Definir a licença do projeto.

## Roteiro do pacote local, se for esse o caminho

1. Tirar `private` e revisar `name`, `version`, `files` e `license` em `mcp/package.json`.
2. Testar a instalação em uma máquina limpa.
3. Publicar no npm e atualizar `mcp/README.md`.
4. Testar todas as ferramentas pelo MCP Inspector.
