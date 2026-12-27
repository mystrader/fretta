# Fretta MCP remoto

O mesmo MCP de `../mcp`, só que por HTTP, para rodar na Cloudflare. **Hoje roda só no Mac; não publicar antes do login** (`docs/PLANO-LOGIN.md`).

```
cliente MCP ──HTTP /mcp──▶ Worker ──▶ Durable Object "Ponte" ◀──WebSocket /ponte── página do Fretta
```

As ferramentas vêm de `../mcp/ferramentas.mjs` e `../mcp/tools.json`, os mesmos do servidor local.

## Rodar

1. `cd remoto && npm install` (uma vez; `../mcp` também precisa do `npm install`)
2. `npm run dev` sobe em `http://127.0.0.1:8788`. Usa o mesmo código de pareamento do servidor local, gravado em `.dev.vars` (fora do git).
3. No navegador já pareado, abra `https://mystrader.github.io/fretta/app/?mcp=ws://127.0.0.1:8788/ponte`. Em navegador novo, falta o código: `node preparar.mjs --mostrar` traz o endereço completo.
4. Claude Code: o mesmo `node preparar.mjs --mostrar` traz o comando `claude mcp add` pronto.

Para a página voltar ao servidor local, abra com `?mcp`.

`npm test` sobe o Worker e testa a ponte com uma página de mentira.

## Diferença para o servidor local

Com várias abas abertas, vale a que conectou por último, e as outras continuam ligadas.
