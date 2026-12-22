# Fretta

App de estudo de música (braço, acordes, escalas, bateria, cadências), em JavaScript puro. Responder em português.

## Antes de começar

Ler `docs/ROADMAP.md` (decisões e próximas etapas) e a passagem mais recente em `docs/PASSAGEM-*.md` (estado, pendências de teste, plano do RAG). Conferir o `git log`, porque os documentos podem estar atrasados.

## Onde está cada coisa

- `index.html`: landing page. `assets/`: imagens dela.
- `app/index.html`: o app inteiro (CSS, JavaScript e SMPLR minificada), ~1,2 MB. **Não ler inteiro**: buscar e cortar só o trecho necessário.
- `app/sw.js`: service worker (`VERSION` e lista `SHELL`).
- `app/sounds/`: samples, com licença em cada `CREDITS.md`.
- `mcp/`: servidor MCP local (stdio + WebSocket em `127.0.0.1:8787`); a página conecta com `?mcp`. Ver `mcp/README.md`.
- `assets/MATERIAL/`: acervo de cifras para o RAG. Fora do git.

Publicação: GitHub Pages em `mystrader.github.io/fretta/` (app em `/app/`).

## Mapa do `app/index.html` (para gastar menos contexto)

Buscar pelo nome com `grep -n` e ler só o trecho. As linhas são aproximadas (v0.14.5).

| Assunto | Linha | Buscar |
|---|---|---|
| CSS principal (há outros `<style id=…>` no fim) | 16–2670 | `<style` |
| Notas, tipos de acorde, CAGED, escalas | 3356–3915 | `tipos de acorde`, `escalas` |
| Braço e botões | 3962 | `braço (estático)` |
| Abas | 4282 | `function setTab` |
| Plano de estudo | 4925 | `Plano de estudo` |
| Modos acordes, escalas, inversões, arpejos | 5506–7416 | `modo ` |
| Progressões | 7417 | `progressões` |
| Áudio | 7839 | `var Au`, `pluckSite` |
| Bateria sintetizada | 8127 | `BATERIA sintetizada` |
| MIDI (FM-1) | 8586 | `saída MIDI`, `midiEnsure` |
| Cadências | 8829 | `var Cad`, `cadPlan` |
| Metrônomo, Ritmos | 9618, 9971 | `var Met`, `var Rit` |
| Bateria (grade, kits, play) | 10044–11405 | `var DRL`, `var Dru`, `drFull` |
| `FrettaAPI` e `suggestNext` | 11406 | `window.FrettaAPI` |
| Ponte MCP (WebSocket) | 11700 | `ws.onopen` |

Para não gastar contexto:

- Não abrir a linha da SMPLR minificada, nem `mcp/node_modules/`, `package-lock.json` ou `assets/MATERIAL/`.
- Cortar linhas longas na saída (`| cut -c1-160`).
- No `CHANGELOG.md`, ler só o começo.

## A cada rodada de mudanças

1. Checar a sintaxe de cada `<script>` alterado (extrair o bloco e rodar `node --check`).
2. Subir a versão: rodapé do app, `CHANGELOG.md` e `VERSION` em `app/sw.js`.
3. Arquivo novo do app entra em `SHELL`, senão o modo offline quebra.
4. Atualizar `docs/ROADMAP.md` se uma etapa mudou.
5. Commit e push só quando pedido.
6. Se a `FrettaAPI` mudar, regenerar `mcp/tools.json` com `FrettaAPI.describe()`.

## Regras

- Manter JavaScript puro; não trocar framework nem arquitetura sem decisão.
- Cor primária azul-escuro, nunca preto. Interruptores: desligado azul-escuro, ligado verde.
- No desktop, containers lado a lado têm a mesma altura.
- Cifras são protegidas por direito autoral: nunca versionar nem publicar o acervo, letras ou cifras completas. Só acordes e progressões extraídas.
- Samples: só CC0, ou licença com atribuição registrada em `CREDITS.md`. Não copiar código GPL do firmware do sloop-dub-fm1.

## Próximo passo (RAG)

Parser em Python (encoding, linhas de acordes, normalização, tom), testado em 400 amostras antes de processar tudo. Parsear antes de embutir; Postgres + pgvector local.
