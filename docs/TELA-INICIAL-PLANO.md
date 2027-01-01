# Tela inicial (plano)

Etapas 1 e 2 feitas em 31/12/2026: a tela está no app desde a 0.137.0. Falta a etapa 3, os ajustes depois do uso. Pedido do Marcus em 31/12/2026, com uma imagem de referência guardada só no Mac dele, fora do git: `Claude outputs/referencias/tela-inicial-referencia.png`.

## O pedido
O Plano deixa de ser a primeira tela. No lugar entra um **Início** que mostra, de relance, o que existe no sistema. "Inspirado" na imagem, não cópia.

## O que a imagem tem
1. Aba Início na frente de Plano, e a busca "O que você quer aprender?".
2. Faixa de boas-vindas com o nome, um botão e a foto de uma guitarra. À direita, dias seguidos e progresso do plano.
3. Continuar de onde parou: o plano em andamento, a etapa e a barra.
4. Explore o braço da guitarra: Acordes, Escalas, Progressões, Inversões, Arpejos, Acorde × escala, cada um com um desenho próprio.
5. Treine na prática: Bateria, Cadências, Metrônomo, Ritmos, Partitura, Intervalos, Harmonia, Montador, Capotraste, Afinador.
6. Rodapé com as conquistas e o link para o plano.

## O que já existe
- Nome, busca, dias seguidos (`streak`), conquistas (`st.g.ach`) e etapa atual (`st.cur`): tudo em `window.Plan`, no `app.js`. Muda de lugar, não se refaz.
- A abertura do app: `boot()`, no mesmo bloco, chama `setTab('plan')`.
- Fotos de instrumento em `assets/background/` (guitarra, violão, piano, ukulele). Conferir a origem e copiar a escolhida, leve, para dentro de `app/`: o app instalado não enxerga `assets/`.
- Os desenhos dos cartões podem ser SVG com dado de verdade (forma de C, pentatônica, II-V-I), sem imagem gerada.

## Falhas da referência, a corrigir
- **Dois botões iguais.** "Continuar estudando" e "Continuar" fazem a mesma coisa. Fica um só: a faixa de cima já é o "continuar de onde parou".
- **Quem chega agora não tem nada para continuar.** Precisa de uma versão para o primeiro acesso: por onde começar, com um caminho por nível.
- **Descrição vazia.** "Conheça as escalas" não ajuda. Dizer o que se faz lá: "Veja os desenhos e treine em tablatura".
- **O menu e os cartões repetem os mesmos nomes.** Só vale se o cartão explicar o que o menu não explica.
- **Faltam** Dicionário, Bateria com mais destaque (é a parte mais completa do app) e o Claude.
- Números inventados (50% e 14 dias): usar só o que o app mede.

## No celular
Uma coluna, com o continuar primeiro. Explore em duas colunas e Treine em grade de ícones, alvo de 44 px. O menu de baixo ganha o Início; conferir se cabe.

## Etapas
1. **Rascunho** das duas situações (primeiro acesso e quem já estuda), no computador e no celular, para o Marcus aprovar. Modelo: Opus.
2. **Tela no app**, com `setTab('home')` na abertura. O Plano continua inteiro na aba dele. Conferir o link `#explorar`, o atalho do logo e `openTab` no MCP. Modelo: Opus.
3. **Ajustes** depois do uso: textos, ordem, conquistas. Modelo: Sonnet.

## Rascunho
Privado, na conta do Marcus: https://claude.ai/artifact/TCqTxDCP3tMbeftBURzM7q

## Decidido em 31/12/2026
- **Foto e braço, os dois.** O Marcus gostou da foto (rascunho B) e do braço que toca (A). A foto fica no topo e o braço logo abaixo, na largura toda.
- **Plano:** a critério do Claude. Perdeu a saudação, a busca, os dias seguidos e o "Explorar sem plano"; as conquistas foram para o fim.
- **Cadências** saiu do menu de baixo do celular. O Marcus ainda não confirmou: se fizer falta, trocar em `MAIN`, no `celular-menu.js`.

## Como funciona
- `app/js/inicio.js` e `app/css/inicio.css`; a foto é `app/inicio.webp`, recorte de `assets/background/bkg_guitarra.jpeg`.
- O assunto do braço vem do `set` de cada etapa, rodado numa cópia do estado, para não mexer nas outras abas. Etapa sem escala nem acorde (ritmo, ouvido) mostra a pentatônica de Lá menor, com "Experimente".
- Teste: `tools/teste-inicio.mjs`.
