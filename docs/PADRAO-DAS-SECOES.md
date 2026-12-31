# Padrão das seções de estudo

Referência: **Acorde × escala** (0.105.0) e **Arpejos** (0.105.0). Planos: `ACORDE-ESCALA-REDESENHO.md` e `ARPEJOS-REDESENHO.md`.

## Hierarquia, nesta ordem
1. **Escolher:** frase de controle ("Sobre C7M toque…"), com um painel aberto por vez e a tônica sempre visível.
2. **Ver:** régua de formas e braço na largura toda, com a legenda embaixo mostrando só o que está na tela.
3. **Fazer:** dois blocos da mesma altura, um que explica e outro que toca, com um play só (verde, à direita).
4. **Aprofundar:** blocos fechados no fim, com ícone e título que diga o que há dentro.

A tarefa principal muda em cada seção. Copiar a hierarquia, não a frase nem os blocos.

## Regras
- O sub-header (título, ícones, Intervalos/Notas) não muda: é a identidade comum.
- Nenhuma função some. Antes de mexer, fazer a tabela "hoje → depois" de cada controle.
- Opção que só vale às vezes aparece só quando vale (ex.: Mostrar dedos).
- Tônica marinho, 3ª azul, 5ª azul claro, 7ª violeta, tensão âmbar, evitar contorno vermelho. Seleção em `--pri`.
- **Cor com significado** (pedido do Marcus em 31/12): `--k-esc` escala, `--k-pen` pentatônica, `--k-arp` arpejo e sequência, `--k-aco` acorde, `--k-bas` base e dica, `--k-tem` ritmo. Vai no ícone, na etiqueta e num fundo bem leve. Botões e fundos seguem neutros, para a cor direcionar o olhar.
- Na régua, o que distingue um botão do outro leva mais peso: Forma **C**, **1ª** inversão.
- Um nível de cartão só. Ícone em todo botão de ação.
- Opções do braço e desenho do acorde: topo à direita a partir de 1280 px; abaixo disso, junto do braço.
- As setas ao lado do braço seguem a ordem da régua e param nas pontas.

## Peças prontas
- JS: `csShow`, `regua`, `reguaSetas`, `OUVIR`, `arpDesenho`, `vozCompacta`, `ideias`.
- CSS (`base.css`): `.csbar`, `.cst`, `.csp`, `.csunder`, `.cs-sw`, `.cs-sel`, `.cs-duo`, `.cs-box`, `.cs-modos`, `.cs-tocar`, `.cs-mais`, `.pq`, `.ideias`.

## Conferir antes do commit
- Olhar a tela de verdade: claro e escuro, 1440, 1100 e 375 px, **com todos os painéis e blocos abertos**.
- Posição sem nota invisível no braço; contraste de 4,5 ou mais; nada cortado; sem rolagem lateral.
- Testar vários acordes e tônicas, não só C7M.

## Ordem sugerida
1. **Inversões:** feita na 0.106.0.
2. **Acordes:** feita na 0.107.0.
3. **Progressões:** feita na 0.108.0. A régua virou a trilha dos acordes, colorida pela função (repouso, afasta, tensão).
4. **Escalas:** feita na 0.109.0. A régua são as posições; blocos: fórmula, ouvir, acordes que nascem dela, tocar junto e modos.
5. **Treino:** Metrônomo, Ritmos, Partitura, Intervalos e Harmonia na 0.110.0; Cadências na 0.111.0 e 0.115.0; Montador na 0.112.0; Capotraste e Afinador na 0.113.0; estilos da Bateria (só a parte de baixo) na 0.115.0. O exercício vem primeiro e os ajustes ficam juntos depois (`.t-aj`, `.t-g`): cada ajuste é um controle só, não uma fila de botões.
6. **Dicionário:** feito na 0.114.0. Fora do braço, as cores por grau vêm da classe `.g-cor` no bloco e de `grauDe(iv, nome)` no JS.

Atenção: o tema claro não põe `data-theme` na página. Regra que vale nos dois temas não pode depender de `html[data-theme]`; conferir sempre claro e escuro.
