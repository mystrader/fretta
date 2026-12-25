# Fretta MCP

Deixa uma IA (Claude, MCP Inspector…) controlar o Fretta aberto no navegador.

```
cliente MCP ──stdio──▶ server.mjs ──WebSocket (127.0.0.1:8787)──▶ página do Fretta (?mcp)
```

Vários clientes ao mesmo tempo (Inspector, Claude Code, Claude Desktop, Cowork) funcionam: o primeiro servidor vira o *hub* (dono da porta e da conexão com a página) e os demais se ligam a ele como *relés*. Se o hub fechar, um relé assume.

O servidor só aceita conexões da própria máquina e de origens conhecidas (GitHub Pages, localhost, file).

## Usar

1. `cd mcp && npm install` (uma vez)
2. Abra o Fretta com `?mcp` no endereço, por exemplo `https://mystrader.github.io/fretta/app/?mcp`.
   O endereço fica salvo; `?mcp=off` desliga. Aparece um selo "MCP conectado" no canto.
   (Safari bloqueia WebSocket local em página https; use Chrome ou Firefox.)
3. Teste no Inspector: `npm run inspect` e abra a aba **Tools**.
4. Conecte ao Claude:
   - Claude Code: `claude mcp add fretta -- node /caminho/para/fretta/mcp/server.mjs`
   - Claude Desktop: em `claude_desktop_config.json`, `"mcpServers": { "fretta": { "command": "node", "args": ["/caminho/para/fretta/mcp/server.mjs"] } }`

Pareamento (uma vez por navegador): rode `node mcp/server.mjs --codigo` e abra o endereço que ele mostrar (`?mcp&codigo=…`). O código fica em `~/.fretta-mcp/codigo`; não o publique. Depois de atualizar o servidor, reinicie os clientes MCP.

Porta diferente: `FRETTA_PORT=9000` no servidor e `?mcp=ws://127.0.0.1:9000` na página.

## Ferramentas

- `tocar_ritmo { style, bpm? }`: escolhe o padrão de bateria e toca.
- `acompanhar { chords, bpm?, meter?, style?, bass?, drums?, loop? }`: monta a progressão (cifras como `Dm7 G7 Cmaj7`, ou `Dm7:2` para 2 tempos) e toca.
- As demais vêm do catálogo da `FrettaAPI` (`tools.json`): `styles`, `setStyle`, `setBpm`, `play`, `stop`, `state`, `setChords`, `shapeSound`, `createDrums`, `createChords`, `setChordsBpm`, `playChords`, `stopChords`, `chordsState`, `chordDrums`, `batChords`, `suggestNext`, `suggestScale`, `setSound` (reverb, nível, timbre do baixo, humanização, duração dos pratos), `setDivision` (tercina, quintina, sextina...), `setRow`, `setBatChord` (com acorde só guia), `setBatBass` (os dois com `arpeggio`), `setBassLine` (gera o baixo), `setLevada` (ritmo dos acordes e montagem), `gridState`.

Se a `FrettaAPI` ganhar funções, regenere `tools.json` com `FrettaAPI.describe()` no console.
