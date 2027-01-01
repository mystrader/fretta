# Tela inicial (plano)

Etapa 1 (rascunho) pronta em 31/12/2026, esperando a aprovação do Marcus. Nada mexido no app. Pedido do Marcus em 31/12/2026, com uma imagem de referência guardada só no Mac dele, fora do git: `Claude outputs/referencias/tela-inicial-referencia.png`.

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
Seis telas: já estuda (A, com braço que toca), a mesma com foto (B), primeiro acesso, as duas no celular e o Plano depois da mudança. É baixa fidelidade: vale a estrutura, a ordem e os textos, não o acabamento.

O que ele propõe:
- **Topo:** um "Continuar" só, com o plano, a etapa e os minutos. Ao lado, o braço com a escala da etapa; qualquer casa toca e "Ouvir a escala" percorre o desenho.
- **Primeiro acesso:** "Por onde você quer começar?", com um plano por nível (`caged`, `mod`, `iivi`) e "Montar meu plano". Sem a faixa de dias, que estaria zerada.
- **Dias seguidos:** faixa fina no Início, com a próxima conquista. A lista de conquistas fica só no Plano.
- **Explore o braço:** sete cartões, com o Dicionário. Escalas ocupa dois.
- **Treine na prática:** três grupos. Monte a sua base (Bateria em destaque e Cadências), Ouvido e leitura, Ferramentas.
- **Claude:** faixa no fim, com um exemplo de pedido.
- **Plano:** perde a saudação, a busca e os dias seguidos, que vão para o Início, e o "Explorar sem plano", que o Início substitui.
- **Celular:** menu de baixo com Início, Acordes, Tocar, Escalas e Mais. Cadências vai para o Mais e ganha cartão no Início. O texto de Escalas não cita tablatura, que é só do computador.

## Decidir com o Marcus
- Braço que toca (A) ou foto (B). Sugestão: A. A foto não faz nada ao clicar e ainda falta conferir a origem dela.
- Cadências pode sair do menu de baixo do celular?
- O Plano pode ficar sem a busca? Ela acha planos e ferramentas; no Início serve aos dois.
