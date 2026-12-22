---
name: fretta-mcp-local
description: Use para ligar o servidor MCP local do Fretta ao Claude Desktop ou Claude Code, verificar a conexão e resolver erros como 'peça não encontrada'.
---

# Fretta MCP local

O servidor fica em `mcp/server.mjs` no repositório do Fretta. Ele fala com o Claude por stdio e com a página do Fretta por WebSocket em `127.0.0.1:8787`.

## Passos

1. Instalar dependências (uma vez): `cd <repo>/mcp && npm install`.
2. Conferir o caminho absoluto de `server.mjs` com `pwd` dentro de `mcp/`.
3. Configurar o cliente.
   - **Claude Desktop (macOS):** editar `~/Library/Application Support/Claude/claude_desktop_config.json` e incluir em `mcpServers`:
     `"fretta": { "command": "node", "args": ["/caminho/absoluto/para/fretta/mcp/server.mjs"] }`
   - **Claude Code:** `claude mcp add fretta -- node /caminho/absoluto/para/fretta/mcp/server.mjs`
4. Fechar o Claude Desktop por completo (Cmd+Q) e abrir de novo. Reiniciar só a janela não basta.
5. Abrir o Fretta com `?mcp` no endereço, por exemplo `https://mystrader.github.io/fretta/app/?mcp`, em Chrome ou Firefox. Safari bloqueia WebSocket local em página https.
   Pareamento (uma vez por navegador): rode `node mcp/server.mjs --codigo` e abra o endereço que ele mostrar (`?mcp&codigo=…`). O código fica em `~/.fretta-mcp/codigo`; não o publique. Depois de atualizar o servidor, reinicie os clientes MCP.
6. Confirmar o selo "MCP conectado" no canto da página.
7. Testar com `gridState` (deve devolver as linhas da Bateria).

## Erros comuns

- **`peça não encontrada: undefined`:** a página ainda roda uma versão antiga da ponte. Confirmar no console da página com `caches.keys().then(console.log)`: deve aparecer a versão atual do `sw.js`. Se aparecer uma antiga, limpar o cache, ou desregistrar o service worker em Application > Service Workers, e recarregar com `?mcp`.
- **Selo "MCP aguardando servidor":** o `server.mjs` não está rodando. Abrir o Claude Desktop ou o Inspector (`npm run inspect`) para iniciar o servidor.
- **Porta ocupada:** outro processo usa 8787. Escolher outra porta com `FRETTA_PORT=9000` no servidor e `?mcp=ws://127.0.0.1:9000` na página.
- **Ferramenta nova não aparece:** reiniciar o Claude Desktop depois de regenerar `mcp/tools.json`.

## Regras do projeto

- Não criar pasta `.claude` nem `CLAUDE.md` dentro do repositório.
- Depois de mudar a `FrettaAPI`, regenerar `tools.json` com `FrettaAPI.describe()` no console.
