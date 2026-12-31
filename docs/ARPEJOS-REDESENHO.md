# Redesenho da aba Arpejos

Situação: **feito na 0.103.0 (31/12/2026).**
Protótipo: `docs/prototipos/arpejos.dc.html`. Segue o padrão de Acorde × escala (0.102.0).

## O que muda
1. **Frase no topo:** "Sobre C7M toque o arpejo de C7M". O segundo campo abre as sobreposições (hoje a linha "Sobrepor"). Tônica sempre visível embaixo.
2. **À direita, no computador:** Braço todo, Mostrar dedos, tipo de desenho e o desenho do acorde. No celular isso vai para baixo do braço.
3. **Régua de formas** sobre o braço, no lugar da linha "Posição".
4. **"O que cada nota faz":** uma lista clicável no lugar das quatro repetições das notas.
5. **"Ouvir e praticar":** Base para solar, Só o arpejo, Só o acorde, com um play só.
6. **Cores por grau** (paleta B, escolhida pelo Marcus): tônica marinho, 3ª azul, 5ª azul claro, 7ª violeta, tensão âmbar. Tônica e tensão são as mesmas de Acorde × escala.
7. **Ícones** em Intervalos e Notas, em todas as abas.

## Para onde vai cada função
| Hoje | Depois |
|---|---|
| Sobrepor | Segundo campo da frase |
| Desenho (CAGED, a partir da tônica) | Seletor no topo |
| Dividir em posições | Interruptor "Braço todo" |
| Região (casas) | Seletor que aparece com "Braço todo" ligado |
| Posição | Régua de formas |
| Mostrar o acorde base | "Mostrar o C7M junto", só com sobreposição |
| Dedos (cabeçalho) | "Mostrar dedos", só nos desenhos CAGED |
| Tocar a base, Ouvir o arpejo, Tocar acorde | Ouvir e praticar |

## Setas ao lado do braço (corrigido)
Em Acorde × escala, a seta da esquerda levava para a forma da direita. Agora, em Arpejos e Acorde × escala, elas seguem a ordem da régua e param nas pontas.
