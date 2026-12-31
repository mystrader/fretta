# Fretta: redesenho da aba Acorde × escala

Proposta feita em 30/12/2026. O protótipo está em `docs/prototipos/acorde-escala.dc.html` (referência de estrutura, medidas e textos) e, para clicar, em https://claude.ai/artifact/VdrmY5rY7YnWb2rFXeC5kv.

O arquivo do protótipo só abre dentro do canvas de design. Ler como referência; **não copiar a lógica dele para o app**: lá as escalas e as notas a evitar são calculadas de forma simplificada. No app valem os dados que já existem (`CHORD_SCALES`, `analyzeChordScale`, `instances`, `voicingAt`).

## Problema

- Cerca de 40 botões com o mesmo peso, todos abertos ao mesmo tempo.
- As notas aparecem repetidas: teclas, cartões do Raciocínio e resumo ao lado do braço.
- Tocar está em três lugares: "Tocar a base", "Ouvir" e "Tocar acorde".
- Tensão é verde no braço e amarela no cartão.

## Estrutura nova, de cima para baixo

1. **Frase de controle:** "Sobre `C7M` toque `Maior (Jônio)`". Cada nome é um botão que abre um painel logo abaixo. Só um painel aberto por vez.
   - Painel do acorde: tônicas, famílias (Maiores, Menores, Dominantes) e tipos.
   - Painel da escala: um cartão por escala, com o nome e a nota a evitar. Escolher fecha o painel.
2. **Braço na largura toda**, com a régua de formas em cima (Forma C, A, G, E, D, C), cada uma na região onde fica. Substitui a linha "Vista".
3. **Linha discreta sob o braço:** legenda do contorno (forma do acorde), "Braço todo" (interruptor), "Digitação" e "Mostrar" (Intervalos ou Notas). **Feita na 0.99.0.**
4. **Duas colunas de mesma altura:**
   - **Onde pousar:** uma barra por nota da escala. Alta = nota do acorde, média = tensão, baixa = evitar. Clicar destaca a nota no braço, apaga as outras e troca a explicação. Substitui as teclas, os cartões do Raciocínio e o resumo.
   - **Ouvir e praticar:** Base para solar, Só o acorde, Só a escala, Escala no acorde. Um só play, verde, à direita.
5. **Fechados no fim:** Por que essa escala combina, Outras ideias para o acorde, Dicas de estudo.

## Cores, iguais no braço e no texto

| Papel | Cor no protótipo (tema claro) |
|---|---|
| Tônica | `#1B2F5B`, texto branco |
| Nota do acorde | `#3E66B5`, texto branco |
| Tensão | fundo `#F4DFA8`, linha `#C79A2B`, texto `#553B00` |
| Evitar | fundo branco, linha `#C2402F`, texto `#A62F20` |
| Seleção ativa | `--pri` (azul-escuro) |
| Tocar | `#1f7a45` |

O tema escuro não foi desenhado: definir as versões e conferir o contraste. Esta aba deixa de usar a cor por tipo de acorde (`--q`).

## O que o protótipo não tem e não pode sumir

| Função de hoje | Lugar sugerido |
|---|---|
| Repetir | Interruptor em "Ouvir e praticar", ao lado do Som |
| Ajustar guitarra | Botão com ícone ao lado do Som, só quando o som é guitarra |
| Cartão do diagrama ("1 de 3") | Na linha sob o braço, junto da legenda do contorno |
| Ver a escala completa | No fim do bloco "Por que essa escala combina" |
| Menu "Destacar" (`g-kav`), que já tem um item "Onde pousar" | Juntar com as barras, para não haver dois recursos com o mesmo nome |
| Contorno do acorde nas formas C, G e D | Usar as formas do app; o protótipo só tem E e A |
| Passos do Praticar (`k-study`) | Texto de apoio de "Base para solar" |

## Decisão tomada

A tônica fica sempre visível, numa linha fina abaixo da frase (Marcus, 30/12/2026). O cabeçalho da seção (título, ícones e Intervalos/Notas) não muda: é o padrão das outras páginas.

## Etapas

Um commit por etapa, com versão nova e teste só do que mudou.

1. Frase de controle com os dois painéis. **Feita na 0.97.0.**
2. Régua de formas em cima do braço e linha sob ele. **Feita na 0.98.0.**
3. "Onde pousar" e as cores novas, nos dois temas. **Feita na 0.99.0.**
4. "Ouvir e praticar" num bloco só e os blocos fechados no fim. **Feita na 0.100.0.**
5. Celular (375 px): o braço rola de lado e já abre na forma escolhida, sem rolagem lateral na página. Revisão geral. **Feita na 0.101.0.**

## Onde mexer

- HTML: `panel-cs` em `app/index.html`.
- `app/js/app.js`: os botões começam em `buildSeg('g-kroot'` e o desenho da aba em `var sb = $('g-ks')`. Procurar com `grep -n`, sem ler o arquivo inteiro.
- CSS: regras `body[data-tab="cs"]` e `#panel-cs` em `app/css/base.css`.
- O braço e o cartão ao lado são os mesmos das outras abas: mudar só em `cs`.
- Claude: conferir se `openTab`, `suggestScale` e `pinScale` continuam funcionando com a aba nova.
- Teste que já cobre a aba: `tools/teste-abas.mjs`.
