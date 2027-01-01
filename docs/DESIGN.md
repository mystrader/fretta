# Design do Fretta

O gosto e as regras do Marcus, juntadas das conversas. Ler antes de mexer em qualquer tela. A hierarquia das seções está em `PADRAO-DAS-SECOES.md`.

## Em uma frase
App de estudo com didática forte: limpo, alinhado, com respiro, onde a cor e o ícone explicam. O sistema é uma unidade: uma mudança numa tela tem de combinar com as outras.

## Tipografia e espaço
- Fonte sem serifa, fina e legível. Hierarquia por tamanho e peso, não por caixa alta.
- "Negrito" para ele é um peso um pouco abaixo do bold (500 a 600).
- Respiro entre blocos. Rótulo, controle e ajuste no mesmo ritmo de espaço; nada colado.
- Poucas bordas. Um nível de cartão só. Efeito de vidro translúcido é bem-vindo.

## Cor
- Primária e seleção ativa: **azul-escuro, nunca preto**.
- Cor sempre com significado (função, família, dedo, grau), sem exagero: vai no ícone, na etiqueta e num fundo leve. Não deixar monocromático nem pintar por enfeite.
- Tons pastéis e tom sobre tom como base; tom forte só quando precisa chamar.
- Play verde. Favorito amarelo. Excluir em vermelho, com lixeira.
- Interruptor estilo iPhone: cinza desligado, verde ligado.
- Escuro: conferir o contraste real de texto, botão, ícone e selo. Cor escura do tema claro sobre fundo escuro é erro.

## Controles
- Ação tem cara de botão; a secundária é em contorno. Sempre com ícone.
- Play e gravar ficam à direita.
- Área clicável óbvia, inclusive a opção zero ou "nenhum".
- Sem fila de botões soltos: agrupar, dar nome ao grupo e separar por nível ou família.
- Não esconder função e não sumir com nenhuma.
- O sub-header (título, ícones, Intervalos/Notas) não muda.
- Sem bolas ou enfeites sem função.

## Didática
- Classificar: família, nível (Iniciante, Intermediário, Avançado) e para que serve.
- Nível tem cor fixa no app todo: Iniciante verde, Intermediário azul, Avançado roxo. A cor vai no fundo do grupo e no nome, não só no ícone: o Marcus precisa achar o nível de relance.
- Uma frase curta diz o que fazer; outra, por que funciona.
- O desenho mostra o movimento (setas, arcos, linha do salto). Conferir se a seta aponta para o lado certo.
- Padrão de digitação: 3 notas por corda, salvo exercício que peça outra.
- Assunto complementar (ex.: círculo de quintas) abre ao clicar, para não poluir.

## Movimento
- Animação curta e suave, para mostrar o que mudou ou guiar a navegação (marcador que desliza, painel que sobe). Nada animando sozinho.
- Respeitar "reduzir movimento". Tocando música, a tela não pisca.

## Computador e celular
- Pensar nos dois, sempre. No celular, painel que sobe de baixo ("deck") e alvo de toque de 44 px. Exceção combinada: tablatura só no computador.
- No computador, blocos lado a lado têm a mesma altura.
- O que se usa junto cabe junto na tela (braço e tablatura; acordes e play), sem rolar.

## Referências prontas no app
Início (0.137.0): foto com fundo que some, braço clicável e cartões com desenho de dado de verdade. Menu de Estilos da Bateria (0.124.0), exercícios em tablatura (0.125.0), círculo de quintas (0.117.0 a 0.123.0), Acorde × escala (0.105.0).

## Antes de entregar
Olhar a tela de verdade, no claro e no escuro, no computador e no celular quando houver. Corrigir o que a foto mostrar e só então fazer o commit.

## Como responder a ele
Português do Brasil, direto. Dizer o número da versão no fim. Ao sugerir tarefa ou prompt, dizer o modelo (Opus ou Sonnet). Apontar falha na ideia quando houver.
