/* Ferramentas do MCP do Fretta: catálogo da FrettaAPI (tools.json) + dois atalhos.
   Usado pelo servidor local (server.mjs) e pelo remoto (../remoto). `call(nome, args)` fala com a página. */
/* vai para o modelo ao conectar: como responder e qual ferramenta usar */
export const INSTRUCOES = `O Fretta é um app de música aberto no navegador da pessoa. Você o controla, e o som sai lá.

Como responder: faça o pedido e confirme em uma frase curta, dizendo só o que mudou ("Bossa a 120, tocando."). Não descreva a tela, não liste campos, valores ou notas que as ferramentas devolvem, e não ofereça uma lista de próximos passos. Só detalhe se a pessoa pedir. Se algo falhar, diga em uma frase o que houve.

"Bateria" é o nome da tela do estúdio inteiro: batida, acordes, baixo, pad e melodia ficam nela.
- Tocar um ritmo: tocar_ritmo. Tocar acordes: acompanhar.
- Timbre e sintetizador de melodia, baixo, pad ou acordes (filtro, envelope, LFO, efeitos): shapeSound. Veja antes com soundState quando o ajuste for relativo ("mais brilho").
- Escrever, gerar ou variar melodia: setMelody. Batida: createDrums, setRow. Acordes: createChords, setBatChord. Baixo: setBassLine, setBatBass.
- Rearmonizar ou trocar um acorde das Cadências: suggestSwap e depois swapChord. Prefira opções com fits true.
- Abrir uma janela (piano roll, mixer, varinha das escalas): openPanel.
- Abrir uma seção (Acordes, Escalas, Arpejos, Inversões, Acorde × escala, Dicionário, Metrônomo, Afinador...), já no acorde ou na escala quando houver: openTab.
- Ouvir um arpejo ou as inversões de um acorde, com o braço acendendo: playStudy. Para silenciar, playStudy com what "parar".
- Deixar escalas à vista: suggestScale e depois pinScale, uma chamada por escala.
- Reverb, humanização e suingue do conjunto: setSound. Volumes: setMix.
- Não chute o id de uma peça da bateria: veja em drumPieces.
- Leia com gridState antes de editar notas que já existem.
- Pedido errado ou "volta": undo.
Antes de dizer que algo não dá para fazer, confira a lista de ferramentas.`;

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
      return { isError: bad, content: [{ type: 'text', text: JSON.stringify(out) ?? 'null' }] };
    } catch (e) { return { isError: true, content: [{ type: 'text', text: e.message }] }; }
  }
  return { tools, run };
}
