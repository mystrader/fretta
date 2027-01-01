# Fretta

App de estudo de música (braço, acordes, escalas, bateria, cadências), em JavaScript puro. Responder em português.

## Antes de começar

**Qualquer mudança de tela:** ler `docs/DESIGN.md` (gosto e regras do Marcus) e `docs/PADRAO-DAS-SECOES.md`.

**O que fazer agora:** `docs/PROXIMO.md`.

**Testes que dependem do Marcus:** `docs/TESTES-PENDENTES.md`. Acrescentar itens ali, não no `PROXIMO.md`.

**Tablatura e exercícios:** `docs/TABLATURA-PLANO.md` (Escalas), `docs/ARPEJOS-EXERCICIOS-PLANO.md` (Arpejos) e `docs/TABLATURA-MELODIA-PLANO.md` (Melodia da Bateria).

Para "etapa N" dos acordes, ler `docs/ACORDES-ETAPAS.md` (etapas 2 a 4; não pedir anexo). Para as ferramentas do Claude, `docs/PLANO-FERRAMENTAS.md`. Para o redesenho da aba Acorde × escala, `docs/ACORDE-ESCALA-REDESENHO.md`. Para dividir o `app.js` em módulos, `docs/MODULOS-PLANO.md`. Ler `docs/ROADMAP.md` (decisões e próximas etapas) e a passagem mais recente em `docs/PASSAGEM-*.md` (estado, pendências de teste, plano do RAG). Conferir o `git log`, porque os documentos podem estar atrasados.

## Onde está cada coisa

- `index.html`: landing page. `assets/`: imagens dela.
- `app/index.html`: o HTML do app e alguns blocos pequenos de CSS e script.
- `app/js/`: `app.js` (quase todo o código, ~1,2 MB), `modelo-caged.js` (notas, acordes, escalas), `sequencias.js` (exercícios em tablatura), `tablatura-melodia.js` (em que corda e casa tocar a melodia da Bateria), `smplr.js` (biblioteca minificada), `inicio.js` (tela Início; os dados vêm de `Plan.inicio()` e as notas do braço, de `InicioBraco`) e arquivos menores das telas. **Não ler `app.js` inteiro**: buscar e cortar só o trecho.
- `app/css/`: `base.css` é o principal; os outros são ajustes por assunto. A ordem dos `<link>` no HTML decide o que vale, não mude.
- `app/sw.js`: service worker (`VERSION` e lista `SHELL`).
- `app/sounds/`: samples, com licença em cada `CREDITS.md`.
- `mcp/`: servidor MCP local (stdio + WebSocket em `127.0.0.1:8787`); a página conecta com `?mcp`. Ver `mcp/README.md`.
- `remoto/`: o mesmo MCP por HTTP, para a Cloudflare (Worker + Durable Object). Endereço: `fretta-mcp.mystrader.workers.dev`. Ver `remoto/README.md`.
- `mcp/ferramentas.mjs`: ferramentas e atalhos, comuns aos dois servidores.
- `assets/MATERIAL/`: acervo de cifras para o RAG. Fora do git.

Publicação: GitHub Pages em `mystrader.github.io/fretta/` (app em `/app/`).

## Onde procurar no código

Usar `grep -n` em `app/js/` e `app/css/` pelos nomes: `function setTab` (abas), `var Au` (áudio), `var Cad` (cadências), `var DRL` e `var Dru` (bateria), `window.FrettaAPI`, `ws.onopen` (ponte MCP).

Para não gastar contexto:

- Não abrir `app/js/smplr.js`, nem `mcp/node_modules/`, `package-lock.json` ou `assets/MATERIAL/`.
- Cortar linhas longas na saída (`| cut -c1-160`).
- No `CHANGELOG.md`, ler só o começo.

## A cada rodada de mudanças

1. Checar a sintaxe de cada `<script>` alterado (extrair o bloco e rodar `node --check`).
2. Subir a versão com `python3 tools/versao.py X.Y.Z` (rodapé, `?v=` dos arquivos e `sw.js`) e escrever no `CHANGELOG.md`.
3. Arquivo novo do app entra em `SHELL` com o mesmo `?v=` usado no HTML, senão o modo offline quebra.
4. Atualizar `docs/ROADMAP.md` se uma etapa mudou.
5. Commit ao fechar cada funcionalidade, sem esperar pedido. **O push é o Marcus que dá.** Commitar com o autor do `git config` do repositório (o Marcus), nunca como Claude. Não incluir arquivos soltos que já estavam fora do git.
6. No fim de cada pedido, reescrever `docs/PROXIMO.md` (o que acabou, o próximo passo, o modelo e o prompt pronto) e mandar o arquivo ao Marcus, para ele não se perder.
7. Se a `FrettaAPI` mudar, regenerar `mcp/tools.json` com `FrettaAPI.describe()`.

## Testes

`npm test` roda tudo, um por vez (cerca de 40 min); `npm test -- baixo` roda só os que têm esse trecho no nome. Antes, uma vez: `npm run preparar`. O GitHub Actions (`.github/workflows/publicar.yml`) roda só `npm run test:ci` (os rápidos) e só publica o site se passarem.

`tools/teste-*.mjs` abrem o app num navegador simulado (`tools/app-simulado.mjs`, precisa do Playwright: `NODE_PATH=/pasta/node_modules node tools/teste-abas.mjs`). Rodar os do assunto mexido. Falha aparece na linha `FALHOU` ou `REPROVOU`, mesmo com "Tudo certo" no fim.

## Regras

- Manter JavaScript puro; não trocar framework nem arquitetura sem decisão.
- Cor primária azul-escuro, nunca preto. Interruptores: desligado cinza (`--sw0`), ligado verde.
- No desktop, containers lado a lado têm a mesma altura.
- Cifras são protegidas por direito autoral: nunca versionar nem publicar o acervo, letras ou cifras completas. Só acordes e progressões extraídas.
- Samples: só CC0, ou licença com atribuição registrada em `CREDITS.md`. Não copiar código GPL do firmware do sloop-dub-fm1.

## Próximo passo (RAG)

O parser está pronto e o acervo inteiro já foi processado (55.612 músicas). **Não refazer nem estimar a limpeza.** Antes de planejar, ler "RAG: parser" em `docs/ROADMAP.md` e olhar `rag/`. Falta: conferir a precisão, melhorar o tom estimado, carregar no banco, a ferramenta no MCP e a avaliação. A saída em `rag/saida/` tem letra: não publicar.
