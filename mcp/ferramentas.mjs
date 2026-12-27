/* Ferramentas do MCP do Fretta: catálogo da FrettaAPI (tools.json) + dois atalhos.
   Usado pelo servidor local (server.mjs) e pelo remoto (../remoto). `call(nome, args)` fala com a página. */
export function criarFerramentas(catalogo, call) {
  const num = (d, min, max) => ({ type: 'number', description: d, minimum: min, maximum: max });
  const composite = [
    {
      name: 'tocar_ritmo',
      description: 'Escolhe um padrão de bateria, ajusta o andamento e toca. Atalho para setStyle + setBpm + play.',
      inputSchema: { type: 'object', properties: { style: { type: 'string', description: "id ou nome do padrão (veja 'styles'), ex.: 'bossa', 'rock', 'baião'" }, bpm: num('andamento', 30, 240) }, required: ['style'] },
      run: async ({ style, bpm }) => {
        const s = await call('setStyle', { style }); if (!s.ok) return s;
        if (bpm != null) await call('setBpm', { bpm });
        return call('play');
      }
    },
    {
      name: 'acompanhar',
      description: 'Monta uma progressão nas Cadências (com baixo e bateria) e toca. Atalho para setChords + playChords. Cifras separadas por espaço, ex.: "Am F C G7" ou "Dm7:2 G7:2 Cmaj7:4" (número = tempos).',
      inputSchema: {
        type: 'object',
        properties: {
          chords: { type: 'string', description: 'progressão, ex.: "Dm7 G7 Cmaj7"' },
          bpm: num('andamento', 40, 200),
          meter: { type: 'string', description: 'fórmula de compasso, ex.: "44", "34"' },
          style: { type: 'string', enum: ['hold', 'beat', 'arp'], description: 'como os acordes soam: sustentado, batida ou arpejo' },
          bass: { type: 'string', enum: ['off', 'root', 'rf'], description: 'baixo: desligado, fundamental, fundamental e quinta' },
          drums: { type: 'string', description: 'bateria de acompanhamento (veja chordDrums)' },
          loop: { type: 'boolean' }
        },
        required: ['chords']
      },
      run: async ({ chords, ...options }) => {
        const r = await call('setChords', { chords, options }); if (!r.ok) return r;
        const p = await call('playChords'); return { ...p, ...(r.aviso ? { aviso: r.aviso } : {}) };
      }
    }
  ];
  const tools = [
    ...composite.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })),
    ...catalogo.filter(t => t.name !== 'describe').map(t => ({ name: t.name, description: `${t.description}${t.returns ? ' Retorna: ' + t.returns : ''}`, inputSchema: t.inputSchema }))
  ];
  const nomes = new Set(tools.map(t => t.name)), comp = new Map(composite.map(t => [t.name, t]));
  async function run(name, args = {}) {
    if (!nomes.has(name)) return { isError: true, content: [{ type: 'text', text: `ferramenta desconhecida: ${name}` }] };
    try {
      const out = comp.has(name) ? await comp.get(name).run(args) : await call(name, args);
      const bad = !!out && typeof out === 'object' && out.ok === false;
      return { isError: bad, content: [{ type: 'text', text: JSON.stringify(out, null, 2) ?? 'null' }] };
    } catch (e) { return { isError: true, content: [{ type: 'text', text: e.message }] }; }
  }
  return { tools, run };
}
