# Publicação do Fretta e do MCP (para depois)

**Nada aqui deve ser executado agora.** É a lista do que resolver antes de publicar o MCP para outras pessoas.

## Onde está o que já foi feito

- Histórico por versão: `CHANGELOG.md`
- Última sessão, pendências de teste e plano do RAG: `docs/PASSAGEM-2026-12-21.md`
- Decisões e próximas etapas: `docs/ROADMAP.md`
- Comandos do MCP: `docs/MCP.md`

## Servidor local e módulos (desde a 0.143.0)

O app carrega o JavaScript como módulos ES (import map + `<script type="module">`). Consequências para publicar e testar:

- **`file://` não funciona.** Para ver o app no computador: `python3 -m http.server -d app 8000` (ou `npx serve app`) e abrir `http://localhost:8000`. Os testes de navegador já sobem o próprio servidor em `127.0.0.1`.
- **O GitHub Pages serve como está**, sem mudança: é servidor de verdade. O caminho de publicação continua o mesmo.
- **Artefato de arquivo único no claude.ai deixa de servir** ao app: módulos e import map precisam dos arquivos separados. O caminho é o Pages.
- **Versão nova = `python3 tools/versao.py X.Y.Z`.** Ela troca o `?v=` do import map, de `index.html` e de `sw.js`; o `tools/teste-modulos.mjs` reprova se o import map e o `SHELL` do service worker divergirem (foi o que faria o offline quebrar sem erro).
- **Módulo novo:** entra no import map, em `SHELL` (`app/sw.js`, mesmo endereço) e na tabela `CAMADAS` do `teste-modulos.mjs`.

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
