# Changelog

Histórico do Fretta, do mais recente para o mais antigo. A lista completa vem do `git log`.

## 0.146.0 (02/01/2027)

- Por dentro, sem mudar a tela: a Bateria saiu do `app.js` (de ~15.060 para ~9.400 linhas) e virou três módulos em `app/js/bateria/`. `dados.js` (camada 3): as tabelas (`DRL`, `DM`, `DLV`, `DPRE`, `DIC`, harmonia dos estilos…) e as funções puras que as leem. `motor.js` (camada 4): `Dru`, tocar uma peça, baixo, acordes, melodia e gravação. `telas.js` (camada 5): o resto (grade, estrutura, gerar batida, rolo, acordes, ajustar som, pinos, `drBox`/`drBoxClose`).
- O corte foi feito por análise de dependência (o que o `Dru` alcança sem tocar em tela), não por faixa de linhas. Variáveis reatribuídas por outro módulo (`dOpen`, `dPrev`, `dPad`, `dCell`, `dChord`, `dBassEl`, `dTabs`, `BSQ`) viraram propriedades de `DV` (em `dados.js`). O que a Bateria usa de cima (`Met`, `Rit`, `setBpm`, `setTab`, `cadKeySym`… 30 nomes) entra por `LIG`, com `ligar(nome, pega, poe)`; o `app.js` registra esses ganchos no ponto onde o bloco começava, e `telas.js` registra `drVis`, `drPage`, `drStSync`, `drHistUI`, `drSrc` para o motor.
- Todo código solto que roda na carga e depende de ordem (restaurar a bateria salva, `drApply`, a ligação dos botões, `buildSeg`) ficou no `app.js`, na mesma ordem de antes. A `FrettaAPI` e a ponte MCP também ficaram e agora importam da Bateria.
- `teste-modulos` passou a contar os `window.X` que os módulos criam (`frettaKw`, `GravaVoz`).

## 0.145.0 (02/01/2027)

- Por dentro, sem mudar a tela: o som saiu do `app.js`. `audio.js` tem o contexto (`ctxOk`), o barramento `Au`, a guitarra, o synth, os efeitos, os samples, o metrônomo e a bateria sintetizada, mais o catálogo de instrumentos (`CH_INSTS`, `BS_INSTS`…), `OPENM2`, `DRVERB` e `rvBuf`. `midi.js` tem a saída MIDI (o motor: `MIDI`, `midiNote`, `midiPanic`, `midiEnsure`, `cadSiteOn`, `cadMidiOn`). O `mkClock` agora nasce no `audio.js`.
- `actx` virou `AC.c` (`AC` mora no `nucleo.js`, porque um `import` não pode ser reatribuído). O `app.js` se liga ao som por `Fora` (`ocupado`, `drOn`, `novoCtx`, `ctxPronto`) e à saída MIDI por `MIDIG` (`entrada`, `teclado`, `tela`): os módulos não importam quem está acima deles.
- `auKill` agora só corta o som e o MIDI. O que tocava por cima (`seqPara`, o estudo, `ipPlay`) se registra com `aoParar` no `app.js`, e quem queria "parar tudo" chama `pararTudo()` (37 chamadas trocadas). O efeito é o mesmo de antes.
- Teste novo `tools/teste-som.mjs` (no `test:ci`): o primeiro som cria o contexto com o reforço de grave, parar a Bateria corta o som, e um FM-1 simulado conecta e recebe nota. `teste-modulos` ganhou `audio` e `midi` nas camadas.

## 0.144.0 (02/01/2027)

- Por dentro, sem mudar a tela: a base saiu do `app.js` e virou três módulos. `nucleo.js` (o atalho `$`, o braço `svg`, o estado `S`, a grafia das notas, as fontes, `mark`, `hx` e `fit`), `relogio.js` (o relógio de precisão `mkClock`, agora uma fábrica que recebe o áudio por parâmetro) e `paradas.js` (`aoParar` e `pararTudo`, o "parar tudo" sem ciclo). O `auKill` se registra em `aoParar` e o relógio chama `pararTudo()`.
- O código foi movido por script, sem redigitar. `drBox` e `drBoxClose` ficaram no `app.js`: dependem da bateria (`Dru`, `dBx`, `dLv`…) e descem no passo 4.
- `tools/deps-app.mjs` passou a ler o `app.js` como módulo (aceita o `import` no topo) e separa os nomes importados dos globais.

## 0.143.0 (01/01/2027)

- Por dentro, sem mudar a tela: o app passa a carregar como módulo ES (import map + `js/ponte.js` como entrada, que importa o `app.js`). Os scripts que vêm depois ganham `defer` e os blocos `<script>` do meio do HTML viram módulos, para continuarem rodando depois do app. A `ponte.js` guarda a lista dos 24 `window.*` que o app expõe. O `app.js` continua um fechamento só; a divisão em camadas vem nos próximos passos (`docs/MODULOS-PLANO.md`).
- O boot do app passou a esperar o `DOMContentLoaded` sempre (módulo roda com o HTML já lido; antes a tela inicial abria no meio do carregamento e quebrava).
- Atenção: **`app/index.html` não abre mais direto do disco (`file://`)**; use um servidor local (README e `docs/PUBLICACAO.md`).
- Novos testes rápidos: `tools/teste-modulos.mjs` (import map, `SHELL`, camadas, ordem de carga) e `tools/teste-carga.mjs` (abre sem erro, cada arquivo pedido uma vez, abre offline).

## 0.142.4 (01/01/2027)

- Por dentro, sem mudar a tela: o código do app passa a rodar em modo estrito (preparo para dividir o `app.js` em módulos). Nova ferramenta `tools/deps-app.mjs` (o que uma faixa de linhas usa de fora e o que é usado fora). `tools/versao.py` agora também versiona arquivos em subpastas de `app/js/`.

## 0.142.3 (01/01/2027)

- Início: o nome na saudação ("Ludwig, continue de onde parou") fica em laranja (#cb6620).

## 0.142.2 (01/01/2027)

- Celular, aba Acordes: no seletor **com o baixo**, as fileiras de notas e de cordas passavam da largura da tela. Agora quebram linha, e as notas ficam em seis colunas.

## 0.142.1 (01/01/2027)

- O teclado na tela só abre pelo botão **Teclado**. Saiu o alfinete "Abrir sempre junto com o editor"; quem tinha ligado não precisa fazer nada.

## 0.142.0 (01/01/2027)

- Bateria, cinco levadas de acordes novas: **Semicolcheias** e **Salsa** (4/4), **Jazz sincopado** e **Contratempo** (4/4 ternário) e **Samba** (2/4).
- Estilos que pegavam levada emprestada abrem na deles: Rock 16, Salsa, Bebop e os três sambas. Baião e Choro seguem no 3 + 3 + 2. Música já salva não muda.
- Salsa, Jazz sincopado e Samba têm dois compassos.

## 0.141.1 (01/01/2027)

- Play de Escalas, Acorde × escala, Arpejos e Inversões: enquanto o som baixa, o botão mostra um anel girando. Tocar de novo cancela, e sair da aba também. Antes o botão ficava parado e o som começava depois, mesmo cancelado ou em outra aba.
- Régua de posições: nome que não cabe fica só com o do modo ("4ª Eólio" no lugar de "4ª Menor natural (Eóli"). O nome inteiro continua na dica. Acontecia em vários modos, não só no Lócrio.
- `teste-escalas.mjs` espera o som começar em vez de contar 250 ms, e confere internet lenta e a régua em 1280.

## 0.141.0 (01/01/2027)

- Arpejos, II-V-I: agora também no **tom menor** (Bm7(b5), E7, Am7), nos 12 tons. O estudo segue o acorde da tela: acorde menor monta o II-V-I menor. Os botões Maior e Menor trocam o acorde sem sair da região.
- No Sobreposto em tom menor, o V usa o arpejo diminuto que nasce na 3ª (G#dim7 sobre E7), que traz a b9. A dica explica de onde vem a sensível.
- Correção: em telas de 1280, o play do II-V-I caía para a segunda linha em alguns tons.

## 0.140.0 (01/01/2027)

- Melodia da Bateria: agora dá para **escrever em tablatura**. Clique numa corda e digite a casa (0 a 22). As setas andam, Shift e seta muda a duração, Enter vai para a próxima nota, Delete ou o botão direito apaga, e arrastar muda o tempo ou a corda.
- A tablatura ganhou a cara da das Escalas: números com contorno, cordas juntas e o ritmo embaixo. Tônica, nota do acorde e passagem têm desenho próprio.
- A corda escolhida fica guardada. Mexer numa nota não troca as outras de lugar.
- Correção: o menu "Gerar" saía da janela quando a barra quebrava em duas linhas. Arrastar o mouse no editor não seleciona mais os textos.

## 0.139.2 (01/01/2027)

- Melodia da Bateria: gerar por arpejo subia uma oitava a cada clique. Agora fica na mesma região.
- Na tablatura, o que se gera cai no meio do braço, e "Trazer para o braço" traz de volta, de uma vez, os compassos que estão fora dele. Nota acima da casa 24 mostra o nome, não uma casa que não existe.
- Rolo e Tablatura viraram uma chave deslizante ao lado do título, separada das ferramentas.
- O texto da tela diz logo de início que ali é só para ler e tocar.

## 0.139.1 (01/01/2027)

- Escalas: "Tocar junto" fica desativado, em cinza e com a etiqueta "Em breve". Clicar avisa que ali vão entrar backing tracks com faixas escolhidas para treino.
- Double stops: o seletor 3ª, 4ª, 5ª, 6ª e 8ª ganhou o rótulo "Intervalo", em telas a partir de 1440 px.

## 0.139.0 (01/01/2027)

- Bateria, Melodia: seletor **Rolo | Tablatura**, no computador. A tablatura mostra corda e casa de cada nota da melodia, com o cursor andando junto. Por enquanto é só para ler e ouvir.
- As cordas são escolhidas pelo caminho em que a mão anda menos. O rastro mostra quanto a nota dura, e o número entre parênteses é a nota que vem do compasso anterior.
- Nota acima da casa 15 ou mais grave que a 6ª corda aparece apagada, com aviso e, quando uma oitava resolve, um botão para mudar.

## 0.138.1 (01/01/2027)

- Exercícios em tablatura: o metrônomo agora se ouve. O clique tocava junto com a nota, mais fraco que a guitarra, e sumia embaixo dela. Ficou mais forte e mais seco.
- Ligar o metrônomo com o exercício parado dá um clique, e a dica do botão diz se ele está ligado.

## 0.138.0 (31/12/2026)

- Double stops: entram quartas, quintas e oitavas, além das terças e sextas. O intervalo escolhido mostra o nome, e a dica diz para que ele serve.
- Cada dupla leva o nome do intervalo (4J, 4A, 5J, 5d, 8J). Justa em azul; aumentada e diminuta em rosa, com um aviso quando é o trítono.
- Nas pentatônicas maior, menor e blues, a família aparece com as quartas: quatro justas e uma terça maior, no desenho da própria pentatônica.
- Quando uma dupla pede abertura grande demais e fica de fora do par de cordas, a dica avisa.

## 0.137.0 (31/12/2026)

- Tela **Início** nova, que abre primeiro. No topo, o plano em andamento com a etapa, os minutos e um "Continuar" só. Quem chega agora escolhe por onde começar, com um plano por nível.
- Braço que toca logo abaixo da foto: mostra a escala ou o acorde da etapa. Clicar em qualquer casa soa a nota, e "Ouvir a escala" percorre o desenho. Pelo teclado, as setas andam e Enter toca.
- Explore o braço e Treine na prática: cada parte do app com um desenho e uma frase dizendo o que se faz lá.
- A busca e os dias seguidos foram do Plano para o Início. O Plano fica com os planos por nível e as conquistas.
- No celular, o menu de baixo tem Início, Acordes, Escalas e Mais. Cadências está no Mais e num cartão do Início. O botão Tocar, no Início, toca o braço.
- Em telas de 1081 a 1420 px, as abas ficaram mais justas, para caber em uma linha.
- Claude: a ferramenta openTab abre também o Início (home).

## 0.136.1 (31/12/2026)

- Double stops: as etiquetas da legenda (3m, 3M, 6m, 6M) ganharam cor e respiro. Menor em violeta e maior em âmbar, e a mesma cor vai em cima de cada dupla na tablatura.

## 0.136.0 (31/12/2026)

- Escalas no computador: família "Double stops" na tablatura. Terças e sextas da escala, duas notas ao mesmo tempo no som, na tablatura e no braço. Vale nas escalas de 7 notas.
- Cinco exercícios: Em ordem, Grupos de 3, Separa e junta, Pelas cordas e Terça e sexta. Dá para escolher o intervalo e o par de cordas; as sextas pulam a corda do meio.
- Em cima de cada dupla vai o intervalo (3m, 3M, 6m, 6M), e o braço mostra só as notas do estudo.
- Correção: ao sair de Arpejos para uma pentatônica, a tablatura abria em Dedos e trocava as notas do braço. Agora abre na Reta.
- A linha de controles das Escalas ficou mais justa, para as sete famílias e o play caberem juntos.

## 0.135.0 (31/12/2026)

- Arpejos no computador: estudo "Em 2 cordas". As inversões da tríade num par de cordas vizinhas, com duas notas numa corda e uma na outra, da pestana até a casa 15.
- Quatro exercícios: Em ordem, Ida e volta, Zigue-zague e Pelas cordas. Pelas cordas leva o mesmo desenho pelos pares 6 5, 4 3 e 2 1, uma oitava acima a cada par.
- "Ligados" também em Arpejos, nesse estudo: hammer-on e pull-off dentro da forma, palheta ao trocar de corda e ao mudar de forma.
- Os controles da tablatura em Arpejos continuam numa linha só, com o play sempre à direita.

## 0.134.0 (31/12/2026)

- Arpejos no computador: estudo II-V-I em tablatura, no tom do acorde da tela. Um compasso por acorde (Dm7, G7, C7M), sem sair da região de cinco casas escolhida. Na troca, a linha anda meio tom ou um tom até uma nota do acorde novo, e é isso que faz a harmonia aparecer.
- Quatro exercícios: Em linha, Pula uma, Grupos de 3 e Salta e desce. Escolher uma forma na régua do braço leva o estudo para a mesma região.
- Botão "Sobreposto": troca cada arpejo pelo que nasce na 3ª do acorde (F7M, Bm7(b5), Em7). A cifra continua mostrando a harmonia, com o arpejo tocado em cima.
- "Ciclo" também em Arpejos, só no II-V-I: os 12 tons em quartas ou quintas, e o acorde da tela acompanha.
- Exercícios em tablatura: em tela larga, os três níveis voltaram a caber numa linha só, e a barra de rolagem não corta mais a última nota.

## 0.133.0 (31/12/2026)

- Arpejos no computador: exercícios em tablatura logo abaixo do braço. O primeiro estudo são os micro arpejos em 3 cordas: as inversões da tríade, da pestana até a casa 15, no grupo de cordas escolhido.
- Quatro exercícios: Em ordem, Ida e volta, Pula a do meio e Zigue-zague. Tocando, a forma inteira acende no braço e muda junto com a música.
- Em cima de cada forma vai a cifra com o baixo (C, C/E, C/G) e o nome da inversão. Clicar na cifra prende a forma no braço, toca, e as setas passam pelas outras do mesmo grupo de cordas.
- O exercício é sempre do arpejo que está na tela, também na sobreposição. Em acordes de quatro notas, a 7ª fica de fora, e a tela avisa.
- Exercícios em tablatura, em Escalas e Arpejos: cada nível tem a sua cor, a mesma do Plano (verde, azul e roxo), para achar Iniciante, Intermediário e Avançado de relance.

## 0.132.0 (31/12/2026)

- Exercícios em tablatura: a cifra virou botão. Passar o mouse mostra o acorde no braço e a escala recua; o clique prende o acorde, toca e abre as setas para ver as outras formas, da pestana para o corpo. Fecha no X, no Esc, ao tocar o exercício ou ao mudar de posição. Pelo teclado, Enter abre e as setas trocam a forma.
- Tudo entra e sai com animação curta, que respeita a preferência de menos movimento.

## 0.131.1 (31/12/2026)

- Braço: posições junto da pestana não pulam mais nota. Quando a nota seguinte fica abaixo da corda solta de baixo, ela continua na mesma corda (em Dó# pentatônica menor, a 6ª corda passa a ter Mi, Fá# e Sol#). O mesmo acontecia em alguns tons de outras escalas.

## 0.131.0 (31/12/2026)

- Exercícios em tablatura: botão "Ligados". Só a nota que troca de corda é palhetada; as outras ganham um arco com H (hammer-on) ou P (pull-off) e soam sem o ataque da palheta. Vale em todas as famílias, menos em Microarpejos, que treina a palheta.
- Pentatônicas: digitação "Estendida (3 por corda)", que junta duas posições vizinhas. Aparece no braço e na tablatura, também com "Pelo braço" e "Ciclo".
- Digitação: nas escalas de 5 e 6 notas, a primeira opção agora se chama "2 notas por corda", que é o que ela sempre mostrou.
- Os botões Ligados, Ciclo e Gerar ficaram mais juntos, para os exercícios continuarem numa linha só.

## 0.130.0 (31/12/2026)

- Exercícios em tablatura, Arpejos, nível Avançado: Microarpejos. Quatro tétrades descem (7-5-3-1) com as fundamentais em quartas, sobe um grau e quatro voltam subindo (1-3-5-7), sempre quatro notas em três cordas.
- O sentido da palheta aparece embaixo de cada nota. Sobe toca só a metade que sobe, Desce só a que desce, e Vai e volta as duas.
- "Pelo braço" repete o ciclo numa região mais alta até a casa 15; "Ciclo" leva o exercício pelos 12 tons.
- Uma faixa suave atrás das notas marca cada volta e até onde vale o acorde, com a cifra dentro. Ela substitui o arco, que em tablatura quer dizer ligado.
- Em todos os Arpejos, a função de cada acorde (T, S, D) aparece ao lado da cifra, na escala maior e nas menores natural, harmônica e melódica. Nos outros modos fica só a cifra.

## 0.129.0 (31/12/2026)

- Exercícios em tablatura: botão "Ciclo" leva o mesmo exercício pelos 12 tons, em quartas ou em quintas.
- Na mesma região, cada tom usa o desenho mais perto de onde a mão começou. Com "Pelo braço" ligado, a mão anda para o próximo desenho a cada tom e volta quando o braço acaba.
- O círculo de quintas ao lado da tablatura mostra o tom atual e o próximo; clicar num tom (nele ou na linha da tônica) pula para ele. Ao desligar, a tela volta ao tom de partida.

## 0.128.0 (31/12/2026)

- Tablatura com a divisão rítmica desenhada: haste em cada nota e barra juntando o tempo (uma na colcheia e na tercina, duas da semicolcheia em diante).
- Ritmo "Colcheia swing": a primeira colcheia dura mais, a segunda atrasa e leva o acento, e o metrônomo marca o 2 e o 4, como no jazz. Acima de 120 BPM o swing vai ficando mais reto.

## 0.127.0 (31/12/2026)

- Exercícios em tablatura: em Arpejos, a cifra da tríade ou tétrade aparece em cima de cada arco (C, Dm, Em...), com o nome certo para o tom.
- Em Minha célula, a cifra aparece quando a volta contém uma tríade ou tétrade, com no máximo uma nota de passagem. Quando não contém, a dica avisa.

## 0.126.0 (31/12/2026)

- Exercícios em tablatura: botão "Pelo braço" toca a mesma célula em todas as posições da escala, da primeira à última (5 na pentatônica, 7 nas escalas de 7 notas, ou as formas CAGED).
- A tablatura marca onde começa cada posição e as casas; tocando, o braço e a régua passam sozinhos para a posição seguinte. A régua e as setas levam a qualquer uma, também com a música tocando.
- Em vai e volta, uma posição sobe e a próxima desce. Cada posição entra no começo de um tempo.

## 0.125.0 (31/12/2026)

- Escalas no computador: exercícios em tablatura logo abaixo do braço, com som, cursor e a mesma nota acesa no braço.
- Seis famílias: Dedos (1-2-3-4, 1-3-2-4, aranha), Em ordem, Saltos, Ondas, Arpejos e Minha célula. Cada exercício tem nível, desenho do movimento e para que serve.
- Gerar cria um exercício novo; em Minha célula dá para montar os graus, o passo e o ritmo, e guardar até 12.
- Sobe, desce ou vai e volta; ritmo de colcheia a sextina; metrônomo; clique num número para tocar dali.

## 0.124.0 (31/12/2026)

- Bateria, menu de estilos: índice de famílias ao lado (no celular, em cima) com marcador que desliza junto com a rolagem; tocar numa família leva até ela.
- Cada parentesco musical tem uma cor, os estilos viraram cartões com nome, região, compasso e andamento, e o play fica sempre à vista.
- "Outros" foi dividido em Reggae e ska, Compassos ímpares e Mais ritmos. O menu abre já no estilo em uso.

## 0.123.0 (31/12/2026)

- Progressões no computador: play ao lado dos acordes, faixa do topo mais baixa e braço mais perto do topo. O player flutuante só aparece depois de rolar a página.
- Círculo de quintas: no blues, I7, IV7 e V7 têm explicação própria; pares ii–V de fora do campo são reconhecidos; acorde repetido não conta mais como "surpresa"; acorde que ora resolve, ora não, diz os dois casos; tons menores escritos como C#m e G#m.

## 0.122.0 (31/12/2026)

- Bateria: 12 ritmos novos na aba Brasil. Rio: Choro, Funk carioca antigo e Tamborzão. Nordeste: Xote, Arrasta-pé, Frevo e Maracatu. Mato Grosso do Sul: Chamamé, Guarânia e Polca paraguaia. Sul: Vanera e Milonga. Todos com acordes, levada e baixo.
- Os cartões da aba Brasil mostram a região (a busca de estilos também acha por ela), e a Polca em 2/4 passou a se chamar Polca europeia.
- Os passos 1, 2 e 3 do estudo ganharam cor, nos dois temas.

## 0.121.0 (31/12/2026)

- Cadências: o andamento ganhou bloco próprio, com o rótulo "Andamento" e o nome do tempo na mesma linha, e mais espaço entre Tom, Compasso e Andamento.
- No celular, o seletor de compasso não corta mais o 2/4 na borda.

## 0.120.0 (31/12/2026)

- Círculo de quintas: a explicação agora olha o acorde que vem em seguida na sequência e diz se resolveu ou se foi surpresa.
- Janela com mais respiro, legenda em pontos de cor e animações suaves ao abrir e ao tocar num acorde (desligadas com "reduzir movimento").

## 0.119.0 (31/12/2026)

- Círculo de quintas (Progressões e Cadências): tocar num acorde aceso explica em uma frase por que ele está ali (campo do tom, dominante secundário, substituição de trítono, empréstimo, diminuto), com uma linha até o acorde que ele prepara.
- Fatias apagadas continuam mudando o tom.

## 0.118.0 (31/12/2026)

- Cadências: o tom também se escolhe no círculo de quintas. Os acordes da sequência acendem na cor da função, os de fora do tom em roxo, e o que está tocando fica contornado.
- A janela do círculo abre para cima quando não há espaço embaixo.

## 0.117.0 (31/12/2026)

- O botão Tom abre o círculo de quintas (janela no computador, painel de baixo no celular), no lugar da fileira de 12 tons. Tocar numa fatia muda o tom.
- Os acordes da progressão acendem na cor da função (repouso, afasta, tensão), numerados na ordem de tocar; em volta do tom, o campo harmônico.
- Vale para progressões menores.

## 0.116.0 (31/12/2026)

- Os acordes da música viram selos ligados por elos, cada um na cor do tipo, com o nome do tipo (ou o que ele vira ao mudar o tom). Enter ou espaço cria o selo, × tira um e Limpar tira todos.
- "Sem capo" agora é um cartão clicável, e a casa escolhida ganha moldura. A melhor casa é marcada com estrela.
- A tela abre sempre sem capotraste.

## 0.115.0 (31/12/2026)

- Bateria: os estilos prontos mostram o desenho da batida (prato, caixa e bumbo), o compasso e o andamento. A grade não mudou.
- Cadências: tom, compasso e tônica em controles únicos, dica mais curta e play no verde do app também no tema claro.

## 0.114.0 (31/12/2026)

- Dicionário: tônica, 3ª, 5ª, 7ª e tensões com as mesmas cores do resto do app, no nome e nos desenhos.
- Escolhas em azul escuro (antes roxo, azul claro e laranja conforme o instrumento).
- No celular, os desenhos ficam em duas colunas.

## 0.113.0 (31/12/2026)

- Capotraste: o braço escolhe a casa e cada casa diz quantos acordes ficam fáceis; as formas mostram o que tocar e o que soa.
- Afinador: as cordas ficam embaixo do ponteiro e acendem quando são ouvidas, em verde quando afinadas.
- Corrigido: "soa" e "fácil" saíam para fora do cartão do acorde no Capotraste.

## 0.112.0 (31/12/2026)

- Montador: o braço de um lado, o nome do outro; cada nota aparece com a cor do seu grau, a mesma de Acordes e Arpejos.
- Começo sem susto: quatro acordes prontos para carregar e mudar uma nota.
- A janela "Achar o acorde" do Dicionário acompanha.

## 0.111.0 (31/12/2026)

- Cadências: ritmo, suingue, bateria, volume e baixo deixam de ser filas de botões e viram um controle por escolha.
- Selecionados em azul escuro também no modo escuro, onde o texto ficava difícil de ler; play no verde do app.

## 0.110.0 (31/12/2026)

- Partitura, Intervalos e Harmonia: o exercício abre a tela; nível, clave, tom e direção ficam em "Ajustes do treino".
- Metrônomo: andamento e play em destaque, compasso e som em dois blocos.
- Ritmos: partitura, andamento e play juntos; a escolha do ritmo ao lado do som.
- Botão de play verde em todas; no celular nada passa da largura.

## 0.109.0 (31/12/2026)

- Escalas: frase com a escala e a tônica, régua com as posições (e o modo de cada uma) e vista do braço em interruptores.
- Fórmula em tons e semitons, com a nota que dá a cor; acordes que nascem da escala com as notas coloridas por grau.
- Corrigido: "Tocar acorde" em Escalas tocava o último acorde da aba Acordes.
- Escalas sem campo harmônico mostram o desenho e o som do acorde da tônica.

## 0.108.0 (31/12/2026)

- Progressões: frase com a progressão e o tom, e a trilha dos acordes em cores de repouso, afastamento e tensão.
- Notas do acorde coloridas por grau; ritmo, velocidade, fundo e metrônomo juntos do play.
- "Para onde cada nota vai" fica visível, com a 3ª e a 7ª nas mesmas cores do braço.

## 0.107.0 (31/12/2026)

- Acordes: frase com o acorde e o baixo, régua de formas (ou de cordas do baixo) e "Monte o acorde" em degraus.
- Notas coloridas por grau no braço, no desenho e nos cartões; a nota nova em amarelo.
- "Exibir" e "Forma" viraram interruptores junto do braço.

## 0.106.0 (31/12/2026)

- Inversões: a régua sobre o braço mostra as inversões na ordem em que aparecem; lista "Qual nota fica no baixo" e "Ouvir e praticar".
- Cor com significado: escala, pentatônica, arpejo, acorde, base e ritmo têm cada um a sua, em Acorde × escala, Arpejos e Inversões.
- Régua: a letra da forma leva mais peso.

## 0.105.0 (31/12/2026)

- Régua de formas (Acorde × escala e Arpejos): cada botão fica sobre o meio da sua forma, com espaço para o nome.
- docs/PADRAO-DAS-SECOES.md: a hierarquia, as regras e as peças para levar às outras seções.

## 0.104.0 (31/12/2026)

- Cor do modo: âmbar forte e estrela grande na barra, com a mesma cor no braço e na legenda.
- Corrigido: o texto citava só uma nota como cor do modo, mesmo quando eram várias.
- "Por que essa escala combina" em duas colunas; "Outras ideias" e "Dicas de estudo" em cartões com ícone.
- A legenda mostra só o que aparece no braço.

## 0.103.0 (31/12/2026)

- Arpejos: frase no topo, régua de formas, "O que cada nota faz" clicável e "Ouvir e praticar" com um play só.
- Cores por grau: tônica, 3ª, 5ª, 7ª e tensão, nos temas claro e escuro.
- "Mostrar dedos" sai do cabeçalho e fica junto do braço, só quando se aplica.
- Intervalos e Notas ganham ícone em todas as abas.
- Corrigido: em Acorde × escala, as setas ao lado do braço andavam fora da ordem das formas.

## 0.102.0 (30/12/2026)

- Corrigido: as posições sem nota apareciam como bolas azuis no braço.
- No desktop, o desenho do acorde, "Braço todo" e a digitação ficam no topo, à direita.
- Um nível de cartão só, barras na altura do bloco, legenda numa linha e ícones nos blocos fechados.
- Desenho do acorde com as mesmas cores do braço, legível no tema escuro.

## 0.101.0 (30/12/2026)

- No celular, as barras cabem mesmo com dois sustenidos, e o braço fixo no topo mantém o nome do acorde.
- Testes da aba atualizados.

## 0.100.0 (30/12/2026)

- "Ouvir e praticar": Base para solar, Só o acorde, Só a escala e Escala no acorde, com um play verde.
- Os dois blocos ficam lado a lado, com a mesma altura.
- "Por que essa escala combina", "Outras ideias" e "Dicas de estudo" ficam fechados no fim.
- O cartão do acorde sai desta aba e o braço ocupa a largura toda.

## 0.99.0 (30/12/2026)

- Barras "Onde pousar": a altura mostra o papel da nota; tocar numa destaca no braço e explica.
- Cores por papel iguais no braço, nas barras e na legenda, nos temas claro e escuro.
- Saem as teclas de notas, os cartões de raciocínio, o resumo do cartão do acorde e os controles Destacar e Notas a evitar.

## 0.98.0 (30/12/2026)

- Acorde × escala: a régua de formas fica em cima do braço e substitui a linha "Vista".
- Sob o braço: "Braço todo" (interruptor), "Digitação" e o desenho do acorde.

## 0.97.0 (30/12/2026)

- Acorde × escala (redesenho, etapa 1): acima do braço, a frase "Sobre C7M toque Maior (Jônio)". Cada nome abre o seu painel, um por vez.
- A tônica fica sempre visível, numa linha abaixo da frase (no celular, em duas linhas de seis).
- Cada escala aparece num cartão que diz por qual nota passar sem parar. Escolher fecha o painel.

## 0.96.0 (30/12/2026)

- Acordes: botão "Sem tônica" nos acordes de jazz, abaixo de "Tocar acorde". Tira a tônica da forma e do som, e ela fica como bolinha vazia no braço. Some quando há outra nota no baixo.

## 0.95.1 (30/12/2026)

- Digitações mais fáceis, sem a 5ª: `13` e `m13` na forma A, `m13` na forma E.
- `13(#11)` ganhou digitação na forma E.
- `7(b9,b13)` na forma E: a pestana agora aparece nas três cordas agudas, e não na casa da tônica.

## 0.95.0 (30/12/2026)

- Acordes de jazz, numa aba nova "Jazz": `13(b9)`, `m13`, `7M(13)`, `7(b9,b13)`, `7(#9,b13)` (ou `7alt`), `9(#11)`, `13(#11)`, `m6/9` e `m7(b5,9)`. Valem na aba Acordes, nas Cadências, no Dicionário, na cifra e pelo Claude.
- Cada um tem escala que combina, escada e frase no "Monte o acorde".
- Vírgula dentro de parênteses não separa mais acordes na cifra.

## 0.94.0 (30/12/2026)

- Dicionário: seletor de baixo (Tônica, 3ª, 5ª, 7ª e "Outra nota") no violão e no piano, também na gaveta do celular e no dicionário flutuante. No ukulele ele fica escondido.
- Favoritos, recentes e janelas fixadas guardam o baixo. O que já estava salvo continua valendo.
- Montador: o botão para o Dicionário leva o baixo junto.
- Pelo Claude: `openTab` em Inversões abre `G/B` na 1ª inversão e avisa quando o baixo não é do acorde (`D/C`); em Arpejos, avisa que o baixo foi ignorado. `playStudy` dá os mesmos avisos.
- Monte o acorde: legendas "essencial", "opcional" e "pode somar".

## 0.93.2 (30/12/2026)

- Acordes: "Tocar acorde" agora é o botão verde de play, com ícone; o botão ao lado só escolhe o som.
- Monte o acorde: uma linha divisória só acima de "Tônica".
- Braço: corda marcada com × não recebe mais nota tracejada; a legenda diz que o tracejado é só referência.

## 0.93.1 (30/12/2026)

- A 11ª também aparece como nota a evitar no 7 com frígio dominante e com mixolídio b6, no 7(b13) com mixolídio b6 e no 7M(#5) com jônio #5.

## 0.93.0 (30/12/2026)

- Acordes: bloco novo "Monte o acorde", abaixo do braço. Uma escada de passos (ex.: C, C7M, C7M(9)) mostra a nota que entra a cada passo, acesa em amarelo no braço, mantendo a forma e o baixo.
- Cartões "Base" e "Extensões" dizem o que fica, o que pode sair, o que é novo, o que cabe e o que evitar, com a explicação de cada nota e o "Faltou dedo?".
- "Ouvir a diferença" toca o acorde sem a nota nova e depois com ela.
- 7(b9): a 11ª agora aparece como nota a evitar no frígio dominante (bloco, Acorde × escala e análise).

## 0.92.0 (30/12/2026)

- Seis tipos de acorde novos: 6/9, m(add9), m11, 7M(#11), 7sus4(9) e 5 (power chord). Valem na aba Acordes, nas Cadências, na leitura da cifra e nas respostas ao Claude.
- Cadências: o "Tipo" do acorde agora tem todos os tipos da aba Acordes, em abas. Entraram 7sus4, 7(#5), 7(b5), 7M(#5), 7M(9), 7(#11) e 7(b13). No celular as abas ficam todas à vista.
- Seletor de baixo por função da nota: Tônica, 3ª (2ª ou 4ª nos sus), 5ª e 7ª (ou 6ª). As tensões ficam em "Outra nota"; no add9, a 9ª passou para lá.
- Ao trocar o tipo do acorde, o baixo continua na mesma função (quem estava na 3ª fica na 3ª).

## 0.91.1 (30/12/2026)

- Acordes: a forma com baixo agora toca sempre as notas que definem o acorde (3ª, 7ª, tensão e 5ª alterada). Antes, `C9/Db` saía sem a 3ª. Se não couber na mão, sai primeiro a tônica e depois a 5ª justa; se nem assim couber, a tela diz "Sem forma tocável com esse baixo".
- Pelo Claude: `openTab` com `G/B` responde "G/B" e "Sol maior com baixo em Si", como está na tela.
- Cifra com extensão que o app não conhece depois da barra (`G6/9`, `C7/11`) dá erro, em vez de virar outro acorde.
- `CM6` é lido como Dó com sexta, e `CM7(9)` como Dó com sétima maior e nona. Antes viravam menores.

## 0.91.0 (30/12/2026)

- Acordes: seletor de baixo (tônica, 3ª, 5ª, 7ª nas tétrades e "Outra nota"). O nome vira G/B ou D/C, o braço mostra a forma com essa nota no grave e dá para escolher a corda do baixo. `openTab` com cifra com barra já abre assim.

## 0.90.0 (30/12/2026)

- Bateria: os acordes da grade guardam e mostram o baixo (G/B, D/C). O acorde soa com essa nota no grave, e `R` na linha de baixo toca o baixo da barra; 3, 5 e 7 continuam relativos ao acorde.
- O espelho com as Cadências e o .mid exportado levam o baixo. Projetos salvos antes abrem como estavam.

## 0.89.0 (30/12/2026)

- Cadências: acorde com baixo, como G/B, D/F# ou D/C, com qualquer nota no baixo. A cifra digitada ou pedida ao Claude guarda o baixo, que aparece nos cartões e soa como a nota mais grave. Com o baixo ligado, "Raiz" toca essa nota.
- Mudar o tom transpõe o baixo junto, com a grafia do tom.
- A 9ª escrita com barra ou parênteses (D7/9, C7M/9, Am7(9)) deixa de se perder.
- Baixo que não é nota (G/X) passa a dar erro. A Bateria ainda recebe o acorde sem o baixo, e a resposta avisa.

## 0.88.0 (30/12/2026)

- Arpejos: "Ouvir o arpejo" toca a posição que está no braço, subindo e descendo, com cada nota acendendo na casa certa. O botão vira "Parar" enquanto toca.
- Inversões: botão "Ouvir as inversões", que toca a fundamental, a 1ª, a 2ª e, nas tétrades, a 3ª, com a tela acompanhando. No fim, volta para a inversão que estava escolhida.
- Inversões: os grupos de cordas dizem em que corda fica o baixo (6ª, 5ª, 4ª ou 3ª).
- No celular, o braço rola sozinho até a forma que está soando.
- Pelo Claude: `playStudy` faz o mesmo por conversa, como "toca o arpejo de Lá menor com sétima", "toca as inversões de Dó maior" e "para".

## 0.87.0 (30/12/2026)

- Melodia e Baixo: botão "Teclado", que abre um teclado na tela. Toca com o mouse, com o dedo ou pelas letras do computador (A a Ç nas brancas, W a P nas pretas). Z e X mudam a oitava; C e V, a força.
- O Gravar funciona com ele, sem precisar de teclado MIDI. No iPhone e no iPad, o Baixo agora também grava.
- No computador, a janela arrasta pela barra, minimiza e pode ser fixada para abrir junto com o editor. No celular, fica presa embaixo e as ferramentas de edição saem da frente enquanto ela está aberta.
- Com o teclado aberto, as letras são notas: os atalhos do app voltam ao fechar.

## 0.86.0 (30/12/2026)

- Pelo Claude: `openTab` abre também as telas do Treino: Metrônomo, Ritmos, Bateria, Cadências, Intervalos, Harmonia, Partitura, Montador, Capotraste e Afinador.

## 0.85.0 (30/12/2026)

- Pelo Claude: `openTab` abre uma seção já no assunto pedido, como "me mostra Ré dórico" ou "abre o arpejo de Lá menor com sétima". Vale para Plano, Acordes, Escalas, Progressões, Inversões, Arpejos, Acorde × escala, Dicionário e o menu de treino, no computador e no celular. Não toca nem muda a música.

## 0.84.1 (29/12/2026)

- Melodia e baixo: a lixeira agora pede dois toques. O primeiro deixa o botão vermelho com "Limpar?"; o segundo apaga. Desarma sozinha em 3 s ou com um toque fora.

## 0.84.0 (29/12/2026)

- Gravar cantando: enquanto você canta, uma linha vermelha aparece na grade, na altura da nota que está chegando ao microfone, e anda junto com o cursor. É só referência: as notas de verdade saem no fim, como antes. A melodia antiga fica mais apagada enquanto isso.

## 0.83.0 (29/12/2026)

- Gravar cantando: o menu do Gravar escolhe o microfone (iPhone, interface de áudio, o do computador). A escolha fica guardada e não depende mais da barra do navegador. Se o microfone escolhido for desconectado, vale o padrão do aparelho.

## 0.82.1 (29/12/2026)

- Correção: cada gravação por voz deixava mais um ponto vermelho no botão Gravar.

## 0.82.0 (29/12/2026)

- Gravar cantando: enquanto você canta, o botão Gravar se enche de vermelho da esquerda para a direita com o volume do microfone, com a borda em onda. Se nada chegar nos primeiros 1,5 s, a dica avisa para aumentar o volume ou aproximar o microfone.
- Gravar cantando: a dica e o menu mostram o nome do microfone que está gravando.

## 0.81.0 (29/12/2026)

- Bateria: arraste um compasso para mudar a posição dele. Batidas, acordes, baixo, melodia e virada vão junto, e o Desfazer volta de uma vez. No celular, segure um instante e arraste. O loop marcado não muda.
- Bateria: a janela do compasso ganhou "Mover antes" e "Mover depois". No teclado, Alt com as setas.

## 0.79.0 (29/12/2026)

- Bateria: peça nova, a Palma, com três gravações que se alternam. Para mostrar na grade, ligue no Mixer. Vale nos três kits.
- MIDI: a palma sai e entra pela nota 39 (General MIDI), na saída ao vivo, nos pads e no arquivo `.mid`.
- Pelo Claude: `drumPieces`, `setRow` e `setDivision` aceitam a palma (`cl`).

## 0.78.0 (28/12/2026)

- Cadências: botão "Trocar" na barra do acorde, no computador e no celular. Abre só os substitutos, com os que combinam com o acorde seguinte primeiro.
- Cadências: depois da troca, uma faixa mostra o acorde antigo e o novo, com "Desfazer" e "Antes e depois", que toca a sequência original e a nova em seguida. Com um trecho em repetição que pega o acorde, compara só o trecho.
- Cadências: com o loop ligado, as sugestões do último acorde levam em conta a volta ao primeiro.
- No celular, a lâmpada de sugestões foi para os três pontinhos da barra. Os itens desse menu ganharam ícone.

## 0.77.0 (28/12/2026)

- Pelo Claude: `pinScale` fixa na tela a escala de cada acorde, ou tira. Só no computador, até 6 ao mesmo tempo.

## 0.76.0 (28/12/2026)

- Pelo Claude: `openPanel` abre o piano roll, o baixo, a harmonia, as escalas, as faixas, o mixer e o som de cada faixa.

## 0.75.0 (28/12/2026)

- Pelo Claude: `drumPieces` lista as peças da bateria. Pedir uma que não existe agora devolve a lista, em vez de cair na peça errada.

## 0.74.0 (28/12/2026)

- Pelo Claude: rearmonizar as Cadências. `suggestSwap` traz os substitutos de um acorde e diz quais combinam com o seguinte; `swapChord` troca e mantém a duração. O desfazer volta a troca.

## 0.73.1 (27/12/2026)

- Correção: o andamento da Bateria e do Metrônomo voltava ao padrão ao recarregar. Agora fica guardado, inclusive quando o Claude muda. O loop que acelera não altera o andamento guardado.

## 0.73.0 (27/12/2026)

- Painel Claude: com o Fretta aberto em mais de um aparelho, mostra onde o som sai e traz o botão "Tocar neste aparelho". No botão do topo, um anel vazio indica que o som está em outro.
- Interno (MCP remoto 0.7.0): a ponte avisa cada página onde o som sai.

## 0.72.0 (27/12/2026)

- Correção: pedidos de timbre feitos pelo Claude (`shapeSound`) davam erro, e os de gerar batida e acordes ignoravam o estilo e o tom pedidos.
- Pelo Claude: ver o timbre atual de cada faixa (`soundState`) e desfazer (`undo`), que avisa antes de apagar algo que você mudou à mão.
- Interno (MCP remoto 0.6.0): escolher em qual aparelho o som sai (`aparelhos`, `usarAparelho`), orientação para o Claude responder em uma frase, e descrições mais claras.

## 0.71.0 (27/12/2026)

- Painel Claude em dois passos: "Adicionar ao Claude" abre a tela do conector já preenchida, e os pedidos de exemplo são copiados com um toque. O endereço para colar à mão ficou recolhido.

## 0.70.0 (27/12/2026)

- Novo botão Claude, laranja, no topo do app. Abre um painel com exemplos do que pedir, o login, o endereço do conector para copiar e o sair. No celular ele sobe como deck. Um ponto verde mostra que está conectado.
- Perfil: o bloco de conexão da 0.69.0 saiu de lá.

## MCP remoto 0.5.1 (27/12/2026)

- Correção: o login mostrava "Este login expirou" se o navegador carregasse a volta do Google duas vezes ou se houvesse dois logins abertos.

## MCP remoto 0.5.0 (27/12/2026)

- Interno: pronto para publicar. Só o app do Fretta fala com o servidor, o código de pareamento vale apenas no Mac e há limite de chamadas por pessoa e por IP.

## 0.69.0 (27/12/2026)

- Perfil: novo botão "Conectar ao Claude", com login do Google. Conectado, o que você pedir no Claude toca na aba aberta. "Sair" desliga em todas as abas.
- Interno (MCP remoto 0.4.0): a página troca o token por um bilhete de uso único a cada conexão, e `POST /sair` encerra a sessão no servidor.

## MCP remoto 0.3.0 (27/12/2026)

- Interno: `/mcp` passa a usar OAuth, com tela de consentimento que mostra qual aplicativo pede acesso. O token do login da página não vale mais ali.

## MCP remoto 0.2.0 (27/12/2026)

- Interno: login com Google e uma ponte por usuário em `remoto/`, com lista de e-mails liberados. Ainda só no Mac; o app não mudou e segue na 0.68.1.

## MCP remoto 0.1.0 (27/12/2026)

- Interno: ponte do MCP por HTTP em `remoto/`, rodando só no Mac. O app não mudou e segue na 0.68.1.
- Interno: as ferramentas do MCP foram para `mcp/ferramentas.mjs`, usadas pelo servidor local e pelo remoto.

## 0.68.1 (26/12/2026)

- Início: a tela da 0.68.0 foi retirada. O app volta a abrir como antes, sem tocar nada sozinho, e o logo do Fretta volta a levar à página de apresentação. Saem junto a busca por acordes e escalas e a opção de abrir na última aba.

## 0.68.0 (26/12/2026)

- Início: tela nova ao abrir o app, com uma pergunta, a busca e três caminhos (começar, tocar por cima, procurar um acorde). Para quem já estuda, mostra o Continuar com a etapa e os dias seguidos. O logo do Fretta volta para ela.
- Busca: agora entende acordes e escalas, como "Am7", "lá menor" e "D dórico".
- Quero tocar por cima: abre Cadências já tocando, com o mapa de escalas. A cadência que a pessoa montou é mantida.
- Plano: continua completo na aba dele; dias seguidos e conquistas aparecem depois da primeira etapa.
- Ajustes: opção de abrir o app na última aba usada.

## 0.67.1 (26/12/2026)

- Escalas para esta harmonia, no tema escuro: a contagem de acordes, o nome do acorde e a seta agora são amarelos.

## 0.67.0 (26/12/2026)

- Interno: o CSS e o JavaScript saíram do `app/index.html` para as pastas `app/css` e `app/js`. O app se comporta igual.

## 0.66.1 (26/12/2026)

- Ícones que apareciam minúsculos na barra da Bateria (desfazer, refazer, limpar, mixer, escalas e opções) voltaram ao tamanho normal. Nenhum ícone encolhe mais dentro de botão.

## 0.66.0 (26/12/2026)

- Dicionário: fixar acordes na tela (só no computador). Cada cartão ganha um alfinete; a janela pode ser arrastada e fechada, passa pelas outras formas e toca o acorde. Vale para violão, piano e ukulele, até 8 acordes.
- Escalas: corrigido o vão entre as duas colunas, causado pelo botão Fixar na tela.

## 0.65.0 (25/12/2026)

- Ícones nos botões das janelas da Bateria: toque, tempo, arpejo, força, levada e som, montagem, instrumentos, timbres do baixo, kit, pratos, tamanho da virada, Limpar, Aplicar, Fechar e Cancelar.
- No celular, os cartões de instrumento crescem para o nome caber.

## 0.64.0 (25/12/2026)

- Escalas fixadas (no computador): o alfinete na varinha, ou "Fixar na tela" em Escalas, abre a escala numa janela solta. Dá para abrir várias, arrastar, alargar pelo canto e fechar. Cada uma tem tônica, escala, digitação, notas ou graus, posição e play, e volta no mesmo lugar ao recarregar.
- Varinha: passa a respeitar o tom definido para a harmonia, igual ao resto da bateria.
- Varinha: no empate, a pentatônica ou o blues da tônica do tom aparece antes da relativa.

## 0.63.0 (25/12/2026)

- Janela do baixo reorganizada em Nota, Como soa e Ritmo, com ícones; cada grau mostra o nome da nota. Ritmo fica recolhido com o resumo.
- Hammer-on e pull-off: dá para escolher de quantas casas a nota parte (1, 2 ou 3) ou ligar na anterior.
- Botão Prévia nas janelas de baixo, acorde, pad e som: silencia o som tocado a cada mudança.
- Ícones nos timbres e toques do pad; Salvar timbre em amarelo; Voltar ao original e Baixo guiado com contorno.
- Exportar .mid com seta para cima e Importar .mid com seta para baixo.

## 0.62.0 (25/12/2026)

- Importar .mid: ao lado de Exportar, traz de volta a bateria, a melodia, o compasso e o andamento de um arquivo exportado pelo Fretta. Acordes, baixo e pad não entram. Pede confirmação e Desfazer traz a grade anterior.
- Pad: passa a seguir também os acordes marcados como Só guia.
- Barra da Bateria: controle de andamento mais curto, para o play não cair para a linha de baixo.

## 0.61.1 (25/12/2026)

- Pad: casa sem acorde mostra + e abre a escolha do acorde. Antes o clique não fazia nada.
- Pad e Melodia: "Tirar a linha" em vermelho e com confirmação.

## 0.61.0 (25/12/2026)

- Melodia, modo Guiado: o piano lateral mostra as teclas pretas. As que não têm linha na grade soam e acendem, mas não escrevem.
- Pads e teclas no editor de notas aberto: só o canal 10 toca bateria; o resto toca nota.
- Modo Mapear: aviso quando o pad atribuído usa o mesmo canal das teclas.

## 0.60.0 (25/12/2026)

- Baixo com técnicas de mão esquerda, na janela da nota (botão direito ou segurar), linha Técnica:
  - **Hammer-on** e **Pull-off:** a nota sai da anterior sem novo ataque.
  - **Slide:** escorrega da nota anterior.
  - **Vibrato:** balança a altura.
  - **Abafada:** nota morta, só o golpe.
- Ao escolher uma técnica, o app toca a nota anterior e esta para você ouvir.
- A casa mostra H, P, /, ~ ou × no canto.
- Vale para o baixo gravado e para o Synth. Quando a gravação não tem mais som para esticar, a nota entra de novo sem o ataque.
- MCP: setBatBass aceita technique.

## 0.59.1 (25/12/2026)

- Afinador mais preciso:
  - Capta cordas mais longe do microfone (o corte de volume acompanha o ruído da sala).
  - Não erra a oitava nas cordas graves e tira o ronco da rede elétrica.
  - Não some quando o som não está perfeito.
  - Agulha mais estável (média das últimas leituras e troca de nota só quando três leituras concordam).
  - "Afinada" sem piscar no limite.
- Barra de sinal do microfone abaixo do medidor, e aviso de sinal fraco.

## 0.59.0 (25/12/2026)

- Mixer: cada peça da bateria tem um interruptor. Desligada, ela sai da grade e fica em silêncio, sem perder as notas; ligada, aparece mesmo vazia. Vale para todos os padrões e fica salvo.
- Kit básico de 8 peças, uma por pad do teclado MIDI: prato de ataque, prato de condução, chimbal, chimbal aberto, tom agudo, tom grave, caixa e bumbo. São as que aparecem num padrão Novo; as outras surgem quando um estilo ou uma virada usa.
- Mixer no celular: nomes e botões com mais espaço.

## 0.58.0 (25/12/2026)

- Viradas: de 4 para 12, em páginas de 4 que deslizam, com setas e pontos.
- Novos estilos: Tribal (4/4) e Tribal 6/8.
- Andamentos de partida mais calmos: os estilos rápidos agora começam entre 108 e 150 BPM. O BPM continua livre para subir.

## 0.57.0 (25/12/2026)

- Bateria: botão Novo começa um padrão em branco (4/4, um compasso, 100 BPM). Kit, timbres e volumes ficam; Desfazer traz a música de volta.
- Slice desenhado à mão, na aba Efeitos: 16 casas, a altura é o quanto o som passa. Arrastar desenha, botão direito corta, Selecionar (ou Shift) marca várias e Apagar corta todas.
- Sons prontos do Synth ganharam o ícone de sintetizador.
- Em janelas estreitas no computador, o Tocar continua na primeira linha, à direita.

## 0.56.0 (25/12/2026)
- **Pads de bateria do teclado MIDI** (MPK mini e afins): no modo Mapear, clique no nome de uma peça e bata no pad. Sem atribuir nada, o canal 10 já segue o mapa General MIDI.
- **Gravar pads**: botão vermelho ao lado do Tocar. Com ele ligado a música começa, e cada batida vai para a casa mais próxima da grade (forte vira acento, leve vira fantasma). Desfazer volta a gravação inteira.
- **16 sons prontos no Synth**, em quatro famílias: Solo, Baixo, Teclas e Pads. Alguns já vêm com eco e efeitos.
- **Salvar timbre** virou botão de verdade, com ícone; o campo do nome cabe numa linha no celular.
- **Ajustar som** agora é um botão com contorno, na largura toda.
- Perfil de demonstração com o badge **Ouro**.

## 0.55.1 (25/12/2026)
- O botão de Mapear ganha uma bolinha laranja quando há algum knob MIDI atribuído.

## 0.55.0 (25/12/2026)
- **Meus timbres**: na janela de som, "+ Salvar timbre" guarda o ajuste atual com um nome. Timbre do Synth aparece em todas as faixas; dos outros, só no mesmo instrumento. Excluir pede confirmação.
- **Aba Efeitos**: Chorus, Phaser, Tremolo e Slice. Tremolo e Slice seguem o andamento, com escolha da figura. Os knobs MIDI também mexem neles.
- Não vale para a guitarra nem para as peças da bateria. No piano, violão e piano elétrico, duas faixas usando o mesmo instrumento ao mesmo tempo podem pegar o efeito uma da outra.

## 0.54.2 (25/12/2026)

- Correção: com o volume em 0 (Bateria, Geral ou Acordes) o som saía no máximo. Zero agora é silêncio, em todos os canais.

## 0.54.1 (25/12/2026)
- **Espaço** toca e para dentro das janelas (Melodia, Baixo, Acordes, som). Antes ele fechava a janela, porque o foco ficava no botão Fechar.

## 0.54.0 (25/12/2026)
- **Modo Mapear** (botão no topo ou Ctrl+M): a tela fica acinzentada e os controles deslizantes acendem. Clique em um e gire o knob que vai mandar nele.
- A atribuição fica guardada no navegador e vale com a janela fechada, então dá para mexer no som enquanto a música toca ou enquanto grava. Um aviso curto mostra o que está mudando.
- O movimento do knob não é gravado na música: a gravação continua sendo só das notas.
- A marca do centro no Pan agora aparece atrás da bolinha.

## 0.53.2 (25/12/2026)
- **Pan** nas peças da bateria (antes Lado), com a marca do centro na barra.
- Cada peça tem um ícone ao lado do nome, alinhado ao título e à descrição.

## 0.53.1 (25/12/2026)
- **Voltar ao original** nas peças da bateria ganhou o ícone de desfazer, como o Desfazer da cadência.

## 0.53.0 (25/12/2026)
- **Som de cada peça da bateria**: clicando no nome da peça, além do volume, dá para mudar Afinação (até uma oitava para cada lado), Duração, Brilho, Lado e Delay. O intervalo e as repetições do delay valem para o kit todo.
- Os knobs do teclado MIDI também funcionam nessa janela, que no celular abre como gaveta.
- MCP: `setRow` ganhou `tune`, `decay`, `tone`, `pan` e `delay`.

## 0.52.0 (25/12/2026)
- **Delay** na janela Ajustar som, para o Synth e também para os sons gravados (violão de nylon, piano, flauta, cordas, baixo e outros). O eco segue o andamento, de 1/2 a 1/16, ou fica livre de 40 a 1200 ms, e pode alternar os lados.
- **Knobs do teclado MIDI**: os oito knobs do MPK mini mexem nos controles da janela, e a aba acompanha o que você gira. Clique no número ao lado do controle para trocar o knob.
- MCP: `shapeSound` ganhou `delay`, `delayRepeats`, `delaySync`, `delayTime` e `delayPingPong`.

## 0.51.0 (25/12/2026)
- **Synth, Avançado**: segunda onda (uma oitava abaixo, igual ou acima), oitava do som, Glide na melodia e no baixo, e Drive.
- **Synth, LFO**: balança a altura (vibrato), o brilho ou o volume (tremolo), com quatro formas. A velocidade pode ser livre ou seguir o andamento, de 1/1 a 1/16.
- A janela Ajustar som ganhou as abas Básico, Avançado e LFO. Um ponto verde mostra o que está ligado. Sons já salvos continuam iguais.
- MCP: `shapeSound` aceita os ajustes novos (`octave`, `wave2`, `glide`, `drive`, `lfoTarget` e outros). Reinicie o cliente MCP para ver.

## 0.50.1 (25/12/2026)
- Cadências no celular: **Minhas progressões** abre como gaveta, inteira na tela. Antes aparecia cortada dentro da barra de ferramentas.
- Cadências no celular: o ícone de ver a cadência inteira volta ao tamanho dos outros.

## 0.50.0 (25/12/2026)
- Melodia e Baixo: o teclado em pé toca o timbre da faixa (no mouse, deslizando entre as teclas) e as teclas acendem em tom quente durante a reprodução, a gravação MIDI e a criação de notas.
- Acordes: o cartão do acorde que está soando acende, e há um botão de **Ajustar som** na barra.
- **Gravar** e **Ouvir** passam para o canto direito nos editores de Melodia, Baixo e Acordes.
- Volume dos timbres nivelado: flauta, órgão, cordas, coral, sino, piano elétrico, violão, Synth suave e o Synth nos acordes soam mais perto do piano.
- No celular, o Baixo abre mostrando a linha da Tônica.

## 0.49.1 (25/12/2026)
- Barra da Bateria: o botão de tocar volta a ficar na mesma linha em telas a partir de 1366 px, também com nome de estilo comprido.

## 0.49.0 (25/12/2026)
- **Synth**: timbre gerado na hora, na Melodia, no Baixo, no Pad e nos Acordes da Bateria. Cinco sons prontos: Lead, Baixo gordo, Pad quente, Pluck e Órgão.
- **Ajustar som**: onda, brilho, ressonância, ataque, soltura e largura, com a curva do filtro para arrastar. Os sons gravados ganham brilho, ataque e soltura. Cada faixa guarda o seu ajuste.
- Com a janela aberta, o teclado MIDI toca o som que está sendo ajustado.
- O Sintetizador gravado passou a se chamar **Synth suave**.
- MCP: nova ferramenta `shapeSound`.

## 0.48.0 (25/12/2026)
- **Sintetizador, Coral e Sino** em todo o app: Acordes, Melodia, Cadências e o pad das Progressões, não só no Pad da Bateria.
- Em notas curtas, o Sintetizador e o Coral entram já cheios, sem perder o começo.
- Janela do timbre da melodia em três colunas, também no celular.

## 0.47.0 (25/12/2026)
- **Gerar batida**, ao lado do seletor de estilo: leve, reta, com suingue ou cheia, em qualquer compasso. Dá para gerar só o bumbo, a caixa ou os pratos.
- Mexer na batida atual: variar, pôr notas fantasma ou simplificar.
- Com o loop ligado, só os compassos dele mudam. Acordes, baixo e melodia ficam.
- MCP: nova ferramenta `createDrums`.

## 0.46.0 (25/12/2026)
- **Loop** por tempo, com uma faixa em cima dos compassos: arrastar marca o trecho, as pontas esticam, o meio move e um toque liga ou desliga. Fica no mapa da Bateria, na Melodia, no Baixo e nas Cadências.
- Botão **Loop** nas quatro telas. Desligado, o trecho fica marcado em cinza. Ligar, desligar ou esticar não para a música.
- Editor de melodia no celular com uma linha de botões a menos.
- MCP: `setLoop` aceita `fromBeat` e `toBeat`.

## 0.45.0 (25/12/2026)
- **Gravar pelo teclado MIDI** (MPK mini e outros) na Melodia e no Baixo: contagem de um compasso, metrônomo e gravação em repetição. Cada nota entra na casa mais próxima, com a duração e a força tocadas. A tomada inteira sai com um Desfazer.
- No baixo, a nota tocada vira o grau do acorde. Com o editor aberto, o teclado soa mesmo sem gravar.
- Melodia: botão direito apaga a nota; no celular, segurar apaga.
- Um teclado ligado não toma mais o lugar do FM-1 como saída preferida.

## 0.44.0 (25/12/2026)
- Pad: três timbres novos, **Sintetizador**, **Coral** (vozes reais) e **Sino**, em estéreo e no mesmo volume das Cordas.
- Janela do Pad em três colunas, com uma linha dizendo para que cada timbre serve.
- Créditos do coral (CC BY 4.0) no app e em `app/sounds/keys/CREDITS.md`.

## 0.43.0 (25/12/2026)
- **Criar acordes**: gera uma progressão por tom e clima (pop, rock, balada, soul, jazz, bossa, blues, sombrio), em maior ou menor, com acordes simples ou ricos. Fica em Faixas e na janela da linha de acordes.
- Dá para travar um acorde e gerar os outros, trocar um só, ou mudar o tom e transpor tudo. As cores mostram tônica, subdominante e dominante.
- O tom escolhido passa a valer para a melodia guiada e as escalas, em vez de ser deduzido.
- MCP: nova ferramenta `createChords`.

## 0.42.1 (25/12/2026)
- Botões "Escrever o baixo" e "Escrever a melodia" agora se chamam **Criar baixo** e **Criar melodia**.

## 0.42.0 (25/12/2026)
- Melodia e Baixo: faixa **Força** embaixo da grade, com uma barra por nota. Arraste para cima ou para baixo para mudar a intensidade; arrastando de lado, desenha a curva inteira. Dois cliques voltam ao normal.
- Em Ajustar: "Acentuar os tempos" e "Igualar a força". A melodia gerada já vem com acentos.
- A força vale também no arquivo .mid, na saída MIDI e no MCP (`velocity` em `setMelody` e `setBatBass`; `acentuar` e `igualar` em `setMelody` e `setBassLine`).
- Janela do Baixo: "Escrever o baixo" deixou de ficar colado nos timbres.

## 0.41.3 (25/12/2026)
- Melodia e Baixo: ao tocar, uma linha vertical corre pela grade no andamento, no lugar da coluna verde que pulava de casa em casa.
- No celular, a grade acompanha a linha; se você tocar ou rolar a grade, ela espera um pouco antes de voltar a acompanhar.

## 0.41.2 (25/12/2026)
- Melodia e Baixo: em celulares de 360 px, a lixeira fica na primeira linha, ao lado do Desfazer.

## 0.41.1 (25/12/2026)
- Melodia: as teclas pretas do piano lateral ganham cantos arredondados na ponta e um respiro em volta.

## 0.41.0 (25/12/2026)
- Melodia e baixo: 1, 2 ou 4 compassos na mesma tela. Ouvir, Gerar, Ajustar e Limpar valem para o que está à vista.
- Melodia: a nota estica de um compasso para o outro. Ela para no fim da parte.
- Uma nota que vem do compasso anterior aparece clara no começo da tela.

## 0.40.2 (25/12/2026)
- Baixo com partes: a nota de chegada segue a ordem da música. No fim da A, ela puxa para o acorde que vem de fato: o começo da A quando ela repete, o da B na última vez. Vale também no .mid.
- Baixo: se o acorde não muda até o próximo compasso, a chegada resolve na tônica do próprio acorde.

## 0.40.1 (25/12/2026)
- Melodia: a nota estica por cima das outras e continua soando junto. Só outra nota da mesma altura a corta.
- Melodia: dá para puxar também pela borda esquerda.
- Melodia: no Guiado, o texto avisa que sustenidos e bemóis de fora da escala ficam no Livre.

## 0.40.0 (25/12/2026)
- Baixo guiado: editor próprio, por função no acorde (tônica, 3ª, 5ª, 7ª, oitava e pausa). Se o acorde muda, o baixo acompanha.
- Gerar baixo em cinco jeitos: caminhando, reto, bossa, funk e junto com o bumbo. Toda troca de acorde começa na tônica.
- Notas novas: meio tom abaixo ou acima da tônica do próximo acorde, para chegar nele. Valem também na janela da casa.
- O editor abre pela janela da casa, pelo nome Baixo na grade ou por Faixas.
- Faixas: as chaves de Pad e Melodia abriam sempre desligadas, mesmo com a linha ligada.
- MCP: ferramenta nova `setBassLine`; `setBatBass` aceita A e V em `notes`.

## 0.39.1 (25/12/2026)
- Bateria: o Tocar foi para a ponta direita da barra, maior, e a lixeira ficou junto do Desfazer, longe dele. Vale também na tela cheia do celular.
- Player de baixo (computador): Tocar à direita, ao lado de fechar, com o andamento e o estilo à esquerda.
- Dicas da Bateria: as peças citadas ganham um peso um pouco maior.
- Mixer: o ouvir continua verde ao passar o mouse, e nomes compridos não quebram no meio.

## 0.39.0 (25/12/2026)
- Mixer: canal Bateria, ao lado de Melodia. Sobe e desce todas as peças juntas sem mexer no equilíbrio entre elas, com mudo, solo e ouvir.
- MCP: `setMix` aceita `bateria` como canal.

## 0.38.1 (25/12/2026)
- Limpar o padrão: "Tudo" passa a apagar também a melodia, e há a opção de limpar só ela.
- O aviso de Limpar dizia que não dava para desfazer. Dá: use Desfazer na barra da Bateria.

## 0.38.0 (25/12/2026)
- Melodia em dois modos: Guiado mostra só as notas da escala da música e dos acordes; Livre mostra todas. Uma nota fora da escala que já exista continua à vista no Guiado.
- Gerar: cria uma frase nova no compasso, em quatro jeitos (calma, cantada, agitada e riff). Nos tempos e na última nota usa notas do acorde; entre eles, notas da escala, com saltos curtos. Dá para gerar em todos os compassos de uma vez.
- Ajustar: preencher os vazios, sem mexer no que está escrito, e embaralhar as notas mantendo o ritmo.
- Pintar: arrastar pela grade cria várias notas; começando em cima de uma nota, apaga. Vale no celular.
- Piano na lateral, com a tônica em azul. Toque numa tecla para ouvir.
- MCP: `setMelody` aceita `idea` calma, cantada, agitada e riff, e `variation` preencher e embaralhar.

## 0.37.0 (25/12/2026)
- O arquivo .mid exportado passa a levar o pad e a melodia, cada um na sua trilha, no canal escolhido em Saída do som. Antes só saíam no som e no MIDI ao vivo.
- MCP: `setBatChord` e `setBatBass` ganharam `arpeggio` (sobe, desce, sobe-desce ou nenhum), e `gridState` informa o arpejo de cada casa. Reinicie o cliente MCP para ver o parâmetro.

## 0.36.2 (25/12/2026)
- Mixer com o aparelho deitado: M, S e ouvir voltam a ficar na tela. Num iPhone grande, a mesa de som escondia esses botões abaixo da borda; em aparelhos menores, a lista passa a ter duas colunas.
- Tela cheia da Bateria: a barra e a grade respeitam o notch e a barra de início.

## 0.36.1 (25/12/2026)
- Bateria no computador: as janelas arrastam pelo cabeçalho e o fundo clareia, para ver a grade atrás. Dois cliques no cabeçalho voltam ao centro.
- Cadências no computador: "Mapa de escalas" e as ferramentas da barra ficam na altura do Tocar, com letra maior.
- Melodia: num compasso sem acorde, a grade não aparece mais por cima da linha dos tempos.

## 0.36.0 (25/12/2026)
- Melodia: editor de notas refeito. Arrastar a nota move, puxar a borda direita estica, um toque apaga; no computador, clicar e arrastar numa casa vazia já desenha a nota no tamanho. Setas, Shift e setas e Delete fazem o mesmo no teclado.
- Melodia: botão Ouvir toca o compasso aberto em repetição, com o cursor andando e a edição ao vivo. "Só a melodia" cala o resto.
- Melodia: acordes escritos em cima dos tempos, notas do acorde pintadas, números dos tempos alinhados, ferramentas com ícones, desfazer e limpar na própria janela. A oitava à vista acompanha as notas.
- Botão Faixas, ao lado de Nova parte, liga Pad e Melodia. Substitui o modo avançado, que ficava escondido nas Opções.
- Página de apresentação: ícone, nome e manifesto do Fretta, para quem adiciona à tela de início a partir dela.

## 0.35.4 (25/12/2026)
- Bateria: arpejo por casa nos acordes e no baixo (sobe, desce, sobe e desce), na mesma janela do acorde e do baixo. Segue o andamento, respeita o Mixer, sai no FM-1 e no .mid exportado, e a casa mostra uma seta.
- No baixo, uma nota só vira tônica, terça, quinta e oitava; com duas ou mais marcadas, são elas que se alternam.
- Janelas Acorde e Baixo mais largas e com respiro entre as linhas; nomes longos, como Bm7(b5), cabem no botão.
- Correção: duplicar, inserir ou excluir compasso agora leva junto a melodia, o silêncio e a troca de acorde do pad. Desfazer também cobre o pad.

## 0.35.3 (25/12/2026)
- Movimento: passada de suavidade em todo o app, com três durações (120, 180 e 240 ms) e uma curva só. Notas que surgem no braço crescem de leve e as que continuam ficam paradas; troca de aba, troca de compasso, linhas novas e menus entram suaves; casas e botões afundam um pouco ao toque.
- Nada anda junto com o som (cursor, casas acendendo, metrônomo), e tudo respeita a opção "reduzir movimento" do aparelho.

## 0.35.2 (25/12/2026)
- MCP: 11 ferramentas novas (34 no total): setParts (ir, criar, excluir partes), setOrder, setFill (viradas), setLoop (repetir trecho e subir o andamento), setMeter, setMix (volume, mudo e solo de qualquer canal), setPad, setMelody (notas, ideias e variações), setOutput (site/FM-1 e canais MIDI), setInstruments e playFrom (tocar a partir de um compasso).
- gridState também devolve modo avançado, pad, melodia, volumes, saída e instrumentos.
- Depois de atualizar, reinicie os clientes MCP para o catálogo novo aparecer.

## 0.35.1 (25/12/2026)
- Pad: toque com Arpejo subindo, descendo e sobe e desce.
- Pad: botão direito num trecho abre um menu com silenciar, troca do acorde do pad só naquele trecho (tríade, 6, add9, sus2, sus4… conforme o acorde) e o toque. A linha de acordes não muda.
- Melodia: Ideias com arpejo subindo, descendo e sobe e desce, dentro de uma oitava.

## 0.35.0 (25/12/2026)
- Modo avançado (Opções do padrão): liga as faixas extras. Desligado, a grade fica só com acordes, baixo e bateria.
- Linha de melodia com editor de notas (rolo) por compasso: tamanho da nota (curta, média, longa, até a próxima), oitavas, notas do acorde marcadas. Ideias (tônicas, arpejo) e Variar (oitava acima/abaixo, dobrar, meio tempo, trocar algumas notas, limpar). Timbre próprio, volume no Mixer e canal MIDI da melodia.
- Pad: toque Segurar, Pulso ou Arpejo.
- Progressões: opção de pad (cordas ou órgão) segurando cada acorde.
- Ordem da música: arrastar pela alça à esquerda (setas do teclado também movem).
- Abas das partes: no computador, parar o mouse em cima mostra Duplicar e Excluir (excluir pede confirmação).
- Selo da parte ao lado do nome do estilo.
- Correção: a primeira coluna da grade ficava mais estreita nas partes B e C.
- Ícone do app instalado e da aba com o logotipo atual (fundo claro e nota laranja).

## 0.34.0 (25/12/2026)
- Bateria: linha de pad. Liga em Acordes → Som → Linha de pad. Segura cada acorde da linha de cima até a próxima troca (segue a ordem da música); tocar num trecho silencia ou religa só aquele acorde. Timbres: cordas, órgão e flauta. Tem mudo, solo e volume no Mixer.
- FM-1: canal do pad em Saída do som (padrão canal 3). Ordem padrão: notas 1, baixo 2, pad 3, bateria 10.
- Ainda não entra no .mid exportado.

## 0.33.3 (25/12/2026)
- Cortinas no celular (janelas da Bateria, Dicas, Escalas e Dicionário) agora arrastam como no iPhone: puxar para baixo em qualquer ponto fecha, desde que a lista esteja no topo; a cortina segue o dedo, fecha com um puxão rápido ou longo e volta com mola se for pouco. Rolagem da lista e chips na horizontal continuam funcionando.
- Mixer da Bateria: volume para Acordes, Baixo e um canal Geral (80 é o nível de sempre; 100 sobe um pouco). Os volumes ficam salvos.
- Reforço de grave para alto-falante: chave em Saída do som e no Mixer, desligada por padrão e lembrada por aparelho. Para celular ou tablet sem fone; desligue ao usar fone ou caixa.
- iPhone: o som toca mesmo com a chave de silencioso (sessão de áudio como música); o afinador volta ao modo automático enquanto usa o microfone.

## 0.33.2 (25/12/2026)
- Bateria: o play começa no compasso marcado (com ou sem contagem) e segue até o fim; depois volta ao começo. Ao parar, a marcação volta para o compasso de onde partiu.
- Com partes, começa na primeira vez que o compasso aparece na ordem. Com Repetir trecho ligado e o compasso fora do trecho, começa no início do trecho.
- Barra de espaço toca e para também depois de clicar num compasso.
- Acorde que começou antes do compasso marcado entra segurado.

## 0.33.1 (25/12/2026)
- Controle deslizante com a mesma cara em todo o app: linha fina e bola azul redonda; ao segurar aparece a gota com o número. No iPad e no iPhone a bola não fica mais achatada.
- Toda janela tem o botão de fechar, também no celular (Opções, Mixer, Acordes, Estilos, Virada, Compasso, Ordem).
- Bateria no iPad: os blocos dos compassos não ficam mais um por cima do outro.
- Cadências: o card Reprodução quebra a linha em vez de esconder o Clique, e o card Som não passa mais da borda.
- Cadências: o mapa de escalas começa fechado e abre pelo botão com ícone.

## 0.33.0 (24/12/2026)

- Bateria: cada estilo entra com acordes, levada e linha de baixo próprios, em quatro compassos. O que a pessoa escreveu fica: acordes e baixo só são trocados se estiverem vazios ou iguais aos do estilo anterior. Rock cadenciado e Rock cadenciado nos tons são só bateria.
- Opções: "Acordes e baixo do estilo" liga e desliga essa harmonia.
- Menu de estilos novo: colunas por grupo no computador e gaveta no celular, com busca, andamento, compasso e botão de ouvir sem fechar.
- No celular, o seletor de estilo fica acima da grade e a lista de estilos do fim da página saiu.
- Balada 12/8 agora está no compasso 12/8.

## 0.32.0 (24/12/2026)

- Bateria em partes: crie a parte B (cópia ou vazia), monte a ordem da música com repetições e veja qual parte está tocando. Com partes, escolher um estilo troca só a batida da parte aberta.
- Viradas prontas por compasso: quatro tipos, três tamanhos, prato no fim e opção de tocar só na última vez da parte. Ficam por cima da grade, sem apagar a batida, e podem passar para a grade.
- Repetir trecho: do compasso X ao Y, com andamento que sobe a cada volta. Ao parar, volta ao andamento inicial.
- Compassos novos: 7/8 (2+2+3, 2+3+2 e 3+2+2), 9/8 e 12/8, com batidas prontas. O compasso saiu das Opções e tem botão próprio na grade.
- Estilos: Rock cadenciado, Rock cadenciado nos tons e Blues lento.
- O arquivo .mid exportado segue a ordem das partes, com as viradas.
- Plano: botões da apresentação e do histórico à direita no computador e ao centro no celular.

## 0.31.0 (24/12/2026)

- Bateria: 32 padrões novos. No rock, frases de quatro compassos com variação de bumbo, notas fantasma, prato de ataque e virada no fim.
- Grupos novos de estilo: Punk e metal, Pop e dança, Hip-hop e soul, Latino. Também entram Bebop, Shuffle de blues, Funk linear, Samba no prato, Ijexá, Ska, Reggae em quatro e Country.
- Cada padrão novo tem a levada de acordes sugerida.
- Grade: nome e botões M, S e ouvir do Baixo alinhados ao centro das casas; o triângulo de ouvir agora é ícone centralizado.

## 0.30.1 (24/12/2026)

- Base de estudo ("Tocar a base"): toca com o instrumento e o baixo escolhidos. Antes era sempre piano e contrabaixo. O player mostra quem está tocando.
- O instrumento escolhido em uma aba aparece igual em todas: o rótulo "Tocar acorde" não fica mais com o nome antigo.
- Volume do baixo reduzido para equilibrar com a guitarra.

## 0.30.0 (24/12/2026)

- Baixo com gravações reais: Redondo (padrão), Firme, Rasgado e Acústico, com toque leve e forte e gravações alternadas. A nota nova apaga a anterior.
- Órgão, Cordas (antes Pad de cordas) e Flauta agora são gravações, que sustentam enquanto a nota durar.
- Saíram a guitarra Sintetizada e os seis timbres antigos do baixo. Padrões salvos passam para o timbre equivalente. O som gerado pelo app fica só como reserva enquanto uma gravação não baixa.
- Cadências: escolha do timbre do baixo, igual à da Bateria.
- Telas de som mais simples: timbre à vista, amplificador e reverb recolhidos numa linha. Na Bateria, a janela Acordes tem as abas Levada e Som.
- As amostras de som esperam a gravação baixar antes de tocar.

## 0.29.1 (24/12/2026)

- Baixo na oitava certa, na Bateria e em Cadências: a tônica vai do Mi solto do baixo ao Ré sustenido. Antes tocava uma oitava acima. O .mid exportado acompanha.

## 0.29.0 (24/12/2026)

- Bateria: levadas de acordes por compasso (Pop e balada, Bossa nova, Reggae, Funk, Charleston, Shuffle, Valsa e outras). Marque só as trocas de acorde; a levada faz o ritmo e aparece desenhada na grade.
- Levada: casas com corte, pausa, figura ou só guia valem mais que ela. "Passar a levada para a grade" transforma o ritmo em casas editáveis.
- Montagem próxima dos acordes: posições vizinhas no braço para guitarra e violão, inversões no teclado para os outros. A montagem Fundamental, de antes, continua como opção.
- Guitarra: reverb próprio (Seco, Room, Plate, Hall e Spring) com nível, em todas as abas. O afinador segue sem efeito.
- Escalas e Acorde + escala: botão "Ajustar guitarra" ao lado dos sons.
- API e MCP: nova `setLevada`; `gridState` informa a levada e a montagem.

## 0.28.0 (24/12/2026)

- Bateria, acordes e baixo: linha Toque com Toca, Corte (curto e abafado) e Pausa (silêncio até a próxima nota).
- Bateria, acordes e baixo: linha Tempo com Normal, Tercina e Sextina. Cada parte da figura pode tocar, cortar, pausar ou ligar na anterior; no baixo, cada parte tem a sua nota.
- Bateria: suingue contínuo de 50% (reto) a 75%, com 67% na tercina. Padrões salvos com Leve, Médio e Forte viram 55%, 60% e 67%.
- A linha entre os acordes da grade mostra até onde o acorde soa.
- Exportar .mid leva cortes, pausas, tercinas, sextinas e suingue de acordes e baixo.
- API e MCP: `setBatChord` e `setBatBass` aceitam `touch`, `figure` e `pattern`; `setSound` aceita `swing`.
- Tema escuro: texto de acordes e baixo, ícones das peças e botões M, S e tocar com contraste na grade.

## 0.27.0 (24/12/2026)

- Guitarra com gravações reais em todas as abas: Encorpada (padrão) e Cristalina, com toque leve e forte e gravações alternadas. A Sintetizada continua como opção e como reserva sem internet.
- Amplificador: Limpo, Crunch e Drive, guardado por guitarra e com volume igualado. Escolha na engrenagem, em Acordes, em Cadências e na Bateria.
- A nota nova apaga a anterior quando cai na mesma corda.
- Acordes: "Tocar acorde" tocava sempre a forma maior; agora toca o acorde da tela.
- Celular: a lista de sons de Acordes abre como gaveta, sem corte na lateral.
- Os sons ficam guardados no aparelho entre uma versão e outra.

## 0.26.1 (24/12/2026)

- Bossa nova: clave corrigida (a última batida cai no "e" do 3) na Bateria, em Cadências e em Ritmos, também na forma invertida.
- Bateria em 6/8: contagem de 1 a 6 e figuras com o nome certo (três colcheias, seis semicolcheias, duína).
- Bateria: os acordes seguem o suingue, junto com a bateria e o baixo.
- Bateria, baixo: a 7ª segue o tom quando o acorde não tem sétima; no sus, a 3ª vira a nota suspensa (4ª ou 2ª); no 7(#9), toca a terça maior; no dim7, a sétima diminuta.
- Exportar .mid: trilhas de bateria, acordes e baixo, com tercinas, quintinas, sextinas, flam e rufo.

## 0.26.0 (24/12/2026)

- Grafia das notas revisada em todo o app: Dó sustenido menor e Sol sustenido menor (não Ré bemol e Lá bemol menores), escalas com menos acidentes e acordes escritos pelo tom em Progressões, Inversões, Arpejos, Dicionário, Bateria e Cadências. Os botões de tônica acompanham.
- Cadências: trechos ambíguos (C Am F G, Am F C G) são lidos pelo peso dos acordes, com a pergunta "Qual soa como repouso?" para escolher entre o tom maior e a relativa menor.
- Cadências: graus, funções, sugestões e mapa usam o mesmo centro.

## 0.25.0 (24/12/2026)

- Cadências: análise de escalas refeita. Tom menor, dominante do menor, preparação, empréstimo modal, troca de tom, blues e diminuto de passagem são lidos pelo papel do acorde.
- Cadências: o mapa de escalas chegou ao celular, com as casas em uso e as opções em uma gaveta. Acordes vizinhos com a mesma escala formam uma faixa só.
- Cadências: a sugestão acompanha cada edição. Escala escolhida à mão fica no acorde e, se não couber mais, volta para a automática com aviso.
- Cadências: versão Simples (pentatônica) quando ela cabe no acorde, e "Tom do trecho" para corrigir a leitura sem transpor.
- Cadências: nomes pelo acorde tocado (Ré bemol lídio dominante) e grafia pelo tom (Dó sustenido menor em Mi maior).
- MCP: `suggestScale` usa o mesmo motor do mapa.
- Acordes: digitações de uso comum no lugar das calculadas (ex.: Cm7(b5) em 8 x 8 8 7 x), todas com a tônica no baixo e até quatro dedos. Forma sem digitação usual fica desativada.
- Acordes: pestana desenhada no braço e × nas cordas que não tocam. O Dicionário segue a mesma regra.

## 0.24.1 (24/12/2026)

- Cadências no celular: o botão de copiar a cifra voltou para a barra de ferramentas.

## 0.24.0 (24/12/2026)

- Cadências: mapa de escalas acima da sequência (só no computador). Linha do tempo por acorde, trecho ou música; a escala de cada acorde sai da análise de função; digitação 3 notas por corda com a tônica na 6ª corda; seta para o próximo acorde; "Outras digitações" fechado por padrão.
- Cadências: legenda de cores por grau (tônica, terça, quinta, sétima, passagem) no mapa.
- Cadências: no computador, as categorias do menu de acorde viram uma caixa de seleção.
- Cadências: "Copiar cifra" ao lado da cifra.
- Arpejos: "Mostrar dedos" virou a aba Dedos no seletor Intervalos / Notas (só no CAGED com divisão). Notas coloridas por grau.

## 0.23.1 (24/12/2026)

- "Novo acorde" e demais botões de adicionar: borda e sombra mais marcadas e texto mais legível.

## 0.23.0 (24/12/2026)

- Arpejos: 5 desenhos no modelo CAGED (formas C, A, G, E, D) usando as 6 cordas, como padrão.
- Arpejos: número do dedo em cada nota ("Mostrar dedos", ligado por padrão).
- Arpejos: a aba abre só com o arpejo do acorde; a sobreposição passou a ser escolha.
- Arpejos: o modo anterior continua em "A partir da tônica".

## 0.22.3 (24/12/2026)

- Removido o selo "atualizado" da aba Acorde × escala: a aba Treino deixa de ser cortada na barra.

## 0.22.2 (24/12/2026)

- Plano: novo estado de busca sem resultado, com sugestões clicáveis; lupa azul; filtros com fundo claro.

## 0.22.1 (24/12/2026)

- Plano: busca, filtros e resultados com fundo branco.

## 0.22.0 (24/12/2026)

- Arpejos: bloco Praticar (base, ouvir o arpejo, roteiro), papel de cada nota sobre o acorde e setas de posição no braço.

## 0.21.3 (24/12/2026)

- Braço fixo no topo e dock levemente translúcidos, sem atrapalhar a leitura.
- Progressões: setas no braço para passar os acordes.

## 0.21.2 (24/12/2026)

- Acorde × escala: corrigido o vazio na coluna esquerda; legenda duplicada removida; play de tocar acorde e de Progressões em verde.

## 0.21.1 (24/12/2026)

- Degradê azul suave na parte de baixo do sistema (claro e escuro); fundo passa a ser fixo também no iPhone.

## 0.21.0 (24/12/2026)

- Estilo vidro no sistema (claro e escuro): janelas translúcidas sobre manchas suaves de cor.
- Apresentação: vidro mais transparente e cartões sem piscar na rolagem.

## 0.20.0 (24/12/2026)

- Acorde × escala: base do próprio acorde em loop, três passos para praticar e legenda de cores. A base acompanha a troca de acorde.
- Escalas e Acorde × escala: setas nas laterais do braço para o desenho anterior e o próximo.

## 0.19.1 (24/12/2026)

- A faixa do plano aparece só na tela da etapa atual (antes surgia em todas, com um botão de base que não tocava).

## 0.19.0 (24/12/2026)

- Desktop: dock de reprodução no rodapé (Escalas/base, Cadências, Progressões, Bateria, Ritmos, Metrônomo) com o que toca agora, o que vem depois e uma dica.
- Botão da base agora é verde.

## 0.18.9 (24/12/2026)

- O botão da base mostra os acordes que ela toca, no tom escolhido, e destaca o que está soando.
- Escalas: passo a passo para ouvir o som do modo (base, solo, repouso na tônica).

## 0.18.8 (24/12/2026)

- Teoria das sugestões: acordes de fora do tom saíram de "Do próprio tom"; substituto de trítono e cadência de engano em menor reconhecidos; rótulos errados em "Trocar por" corrigidos.
- Textos das sugestões mais curtos, uma linha por acorde, em linguagem de guitarrista.

## 0.18.7 (24/12/2026)

- Sugestões de acordes consideram o acorde que vem depois: marcam e sobem os que resolvem nele, e avisam quando o acorde pede outro. Corrigido "Iv menor".

## 0.18.6 (24/12/2026)

- Cadências: segurar um acorde (sem arrastar) ou o Novo acorde abre o menu de sugestões; as seções viraram um carrossel.

## 0.18.5 (24/12/2026)

- Celular: abas de sugestão rolam na gaveta de Cadências; um só botão de tocar/parar; telas que abrem ganharam X.
- Celular (Plano): botões de largura total e as outras etapas fechadas.

## 0.18.4 (24/12/2026)

- Base: o botão mostra a nota do baixo.
- Escalas: a barra de modos virou a linha Estudo (sem repetir o seletor de escala) e a coluna vazia no computador foi corrigida.

## 0.18.3 (24/12/2026)

- Plano: negrito do filtro marcado mais leve (600).

## 0.18.2 (24/12/2026)

- Plano: filtro marcado em âmbar (complementar do azul) e negrito.

## 0.18.1 (24/12/2026)

- Plano: botão para excluir a anotação de uma etapa, com confirmação.

## 0.18.0 (24/12/2026)

- Base dos modos com instrumentos gravados (piano de cauda e contrabaixo acústico), com pequenas variações.
- Escalas: seletor com quatro famílias (maior, menor harmônica, menor melódica e pentatônicas), com nota característica e base.
- Cadências: botão de sugestões na barra do acorde; no celular o menu abre pelo rodapé.

## 0.17.1 (24/12/2026)

- Busca do Plano: filtros e resultados com contorno tom sobre tom, filtro ativo marcado e ícone separado do texto.

## 0.17.0 (24/12/2026)

- Plano: busca central na página inicial, que leva à etapa, ao roteiro ou à ferramenta.
- Escalas (modos): nota característica com anel no braço e nota a evitar tracejada.
- Escalas (modos): troca de modo na mesma tônica, do mais claro ao mais escuro, com a base em loop.
- Roteiro Modos gregos: etapa nova para comparar Eólio e Dórico.
- Correção: nota característica do Mixolídio é a sétima menor.

## 0.16.9 (24/12/2026)

- Plano: as lições de modos (e de frígio dominante) ganharam **Tocar a base**, um loop de dois acordes com a tônica do modo no baixo. O botão aparece na etapa e na barra do plano, sobre a aba Escalas.

## Fases

- **v0.9 (#226):** primeira publicação. Landing de apresentação como página inicial, app movido para `/app/`.
- **Landing e Plano (dez/2026):** índice lateral, alternância claro/escuro, planos agrupados por nível, gamificação leve e "Montar meu plano".
- **App mobile:** braço fixo e em tela cheia, abas com navegação lateral, dicas em cortina, Cadências redesenhadas.
- **Bateria (#243–#295):** grade editável, 17 estilos, mixer, MIDI, paginação de compassos, acordes e baixo na linha, força e segundo instrumento, compassos 6/8 e 5/4.
- **Acorde x escala e Dicionário:** desenho de acorde estilo cifra, play sustentado, sugestões de próximo acorde, achador de acordes pelas notas.
- **0.13.0 (20/12/2026):** Capotraste com mini diagramas, bateria com pratos, humanização, reverb por tipo, acorde só guia e força por subdivisão, timbres de baixo, Cadências com abas de sugestão e cifra editável, MCP para o Claude, interruptores azul-escuro/verde, combos e cor primária azul-escuro.
- **0.16.8 (23/12/2026):** barra da Bateria redesenhada no celular; o Tocar da barra só aparece na tela cheia, mais largo.
- **0.16.7 (23/12/2026):** lixeira de Cadências em vermelho.
- **0.16.6 (23/12/2026):** subtítulos do menu de acordes com hierarquia e uma linha explicando cada grupo.
- **0.16.5 (23/12/2026):** a tela não apaga enquanto algo toca; backup e restauração dos dados no perfil; menu de acordes de Cadências com cores por função harmônica e a origem ilustrada (de → entra aqui → próximo).
- **0.16.4 (23/12/2026):** botões − e + do andamento redondos; gota com o número em todos os controles deslizantes; dica no "Só guia"; sliders em azul-escuro.
- **0.16.3 (23/12/2026):** Plano: botão "Anotar" visível, anotação em destaque e contagem no card.
- **0.16.2 (23/12/2026):** opções do padrão em duas colunas no computador; seta dentro do select; ícones que faltavam.
- **0.16.1 (23/12/2026):** dica visível nos botões Duplicar e Excluir do compasso.
- **0.16.0 (23/12/2026):** Bateria: desfazer e refazer (Ctrl+Z) e contagem de um compasso antes de tocar.
- **0.15.1 (23/12/2026):** mixer sem rolagem lateral no desktop; Acordes e Baixo com fundo pastel.
- **0.15.0 (23/12/2026):** Plano: anotação pessoal em cada etapa e botão Compartilhar (para mandar ao professor).
- **0.14.11 (23/12/2026):** no Dicionário, "Favoritar" vai para o topo do acorde, com estrela e borda amarelas.
- **0.14.10 (23/12/2026):** botão "Pronto" das janelas da Bateria em verde, com ícone.
- **0.14.9 (23/12/2026):** mixer no desktop com faders de mesa digital, escala de 0 a 100 e valor editável em cada canal.
- **0.14.8 (23/12/2026):** Bateria no desktop: duplicar e excluir ao passar o mouse no compasso; mudo e solo gerais acima das colunas M e S; editor de acorde mais enxuto, com sugestões coloridas pela função harmônica.
- **0.14.7 (21/12/2026):** aviso no painel MIDI sobre o ajuste IN do SLOOP Dub, que precisa ficar em NOTES para a bateria tocar.
- **0.14.6 (21/12/2026):** a ponte MCP passou a exigir um código de pareamento, para a página e para os relés.
- **0.14.5 (21/12/2026):** baixo da Bateria com marcador de força em cada nota (barra curta = leve, média = normal, cheia = forte).
- **0.14.4 (21/12/2026):** MIDI da bateria no padrão GM (casa com o SLOOP Dub no FM-1), com notas próprias para a condução e o pedal do chimbal.
- **0.14.3 (21/12/2026):** mixer da Bateria na horizontal no desktop, como nas mesas de DAW (um canal por instrumento, fader vertical).
- **0.14.2 (21/12/2026):** prato de condução com volume padrão mais baixo (20%).
- **0.14.1 (21/12/2026):** kit Estúdio como padrão na Bateria e nas Cadências, contrabaixo pizzicato com samples e reverb separado para acordes e baixo.
- **0.14.0 (21/12/2026):** kit de bateria Estúdio com samples CC0 da Versilian Studios (via sloop-dub-fm1), no seletor Kit.
- **Ajustes recentes (#296–#300):** duplicar e excluir compasso pelo botão direito, varinha com escalas da harmonia por família, cor complementar no achador de acordes.

## Commits

- `5874807` 2026-12-16 — Fretta #300: achador de acordes com cor complementar do acento (notas marcadas e acordes encontrados)
- `edb849d` 2026-12-16 — Fretta #299: escalas da harmonia por família (maior, harmônica, melódica, penta)
- `e0eaf0b` 2026-12-16 — Fretta #298: achador de acordes pelas notas no Dicionário
- `e304b1b` 2026-12-16 — Fretta #297: varinha com as escalas que servem para a harmonia, e botão para voltar à bateria
- `c6dba52` 2026-12-16 — Fretta #296: botão direito no compasso para duplicar ou excluir
- `a0d13db` 2026-12-16 — Fretta #295: camada de segundo instrumento na linha de acordes
- `dc9f314` 2026-12-16 — Fretta #294: força (leve, normal, forte) em acordes e baixo; janelas rolam em telas baixas
- `e808b2a` 2026-12-16 — Fretta #293: compassos 6/8 e 5/4 e novos ritmos (samba suave, baião, marchinha, valsa de jazz, meio-tempo, galope, balada 6/8, 5/4)
- `94bc2be` 2026-12-16 — Fretta #292: botão direito na bateria escolhe a figura do tempo (tercina, sextina...)
- `1887232` 2026-12-16 — Fretta #291: braço fixo maior no desktop
- `9688cac` 2026-12-16 — Fretta #290: cartão do acorde sobe para o topo no braço fixo do desktop
- `f9693d7` 2026-12-16 — Fretta #289: o logo leva para a landing page
- `da7215e` 2026-12-16 — Fretta #288: alinha acordes e baixo com a bateria e separa as pistas melódicas do kit
- `3c506e6` 2026-12-16 — Fretta #287: corrige o braço fixo no desktop (espaçador #stage-ph voltou a existir)
- `9445227` 2026-12-16 — Fretta #286: barra da bateria só com ícones (estrela salva/favorita/apaga, play), compassos em blocos com progresso e limite de 7, excluir compasso, M/S/play fora do mobile, botão central verde
- `96a515e` 2026-12-15 — Fretta #285: bateria com paginação, adicionar/remover compasso e visão geral; salvar padrão de bateria em Meus padrões e favoritos; acorde atualiza em tempo real
- `783a208` 2026-12-15 — Fretta #284: Limpar com hover vermelho, Menor harmônico e melódico no Acorde, clique fora aplica em Baixo e Acorde
- `c0294f2` 2026-12-15 — Fretta #283: ícones do painel de opções, Limpar com confirmação, Bateria no fim do menu Treino
- `36f5aad` 2026-12-15 — Fretta #282: Bateria com botões de linha, ícones de bateria e mudos mais visíveis
- `2640fec` 2026-12-15 — Fretta #281: espaçamento do cabeçalho igual em todas as abas (desktop), sem vão extra do braço; mobile inalterado
- `76baa66` 2026-12-15 — Fretta #280: mixer com Acordes e Baixo, M/S e botao de ouvir em todas as linhas
- `ddf5dc3` 2026-12-15 — Fretta #279: Bateria com opcoes em janela (icone), limpar por escolha, botao direito em acordes e rotulos (mudo/solo), Acordes e Baixo como botoes, respiro do cabecalho
- `d60efa7` 2026-12-15 — Fretta #278: acordes da Bateria no FM-1; sugestoes de proximo acorde (diatonicos, dominante secundario, emprestimo modal; tom auto/maior/menor)
- `4606af8` 2026-12-15 — Fretta #277: linha de baixo na Bateria (baixo eletrico com samples, tonica no clique, mais notas no botao direito ou segurando)
- `66a58fd` 2026-12-15 — Fretta #276: placa de som so pelo seletor do navegador, com Usar padrao; remove lista que travava o audio
- `68e41d2` 2026-12-15 — Fretta #275: selo atualizado na aba, Bateria envia MIDI (canal 10) e respeita Site/FM-1, escolha de placa de som, aro mais visivel em Onde pousar, menos espaco no topo
- `9ea059e` 2026-12-15 — Acorde x escala: botoes redondos de play e destaque com 40x40 (#274)
- `4eb5b11` 2026-12-15 — Acorde x escala: play sustentado do acorde, chordVoice do desenho, evitar/pousar discretos com cor propria (#272-273)
- `282fa4b` 2026-12-15 — Acorde x escala: Destacar vira icone na cor do desenho ao lado do combo de tocar (#271)
- `0e40569` 2026-12-15 — Acorde x escala: notas do desenho do acorde em cor complementar no braco (#270)
- `97e9af0` 2026-12-15 — Acorde x escala: titulo e cartao do acorde mais compactos (#269)
- `a443aca` 2026-12-15 — Desenho do acorde: forma compacta de cifra para acordes de 4 notas (#268)
- `18c35ef` 2026-12-15 — Acorde x escala: titulo em frase, tensoes em texto e desenho do acorde recolhivel no celular (#267)
- `dace4e8` 2026-12-15 — Onde pousar: resumo logo abaixo do botao e legenda no braco (#266)
- `1326c1f` 2026-12-15 — Desenho de acorde estilo cifra no Acorde x escala, com formas na 6a, 5a e 4a corda (#265)
- `0cc7780` 2026-12-15 — Barra da Bateria no celular, tela cheia horizontal, abertura do PWA, Onde pousar e balão de nota (#260-#264)
- `61bb487` 2026-12-15 — feat: animamacao inicial e correcao do fullscreen no modo fullscreen
- `354dee8` 2026-12-15 — Selo 'novo' em Plano, Bateria e Cadências (#259)
- `16c23d3` 2026-12-15 — Bateria: tela cheia só no celular (#258)
- `c49537b` 2026-12-15 — Bateria: mixer em janela e botões da barra no celular (#257)
- `7de60da` 2026-12-15 — Bateria: tela cheia da grade no celular (#255)
- `6245c95` 2026-12-15 — Bateria: linha de acordes (seletor de raiz/qualidade, instrumento, reprodução) #254
- `bee5473` 2026-12-15 — Fretta #253: linha de acordes na Bateria, janela de acorde e janela de instrumento (volume, mudo, solo)
- `3ac2086` 2026-12-15 — Fretta #252: mixer com cor (M coral, S ambar), icone de mixer na barra da Bateria
- `4163be2` 2026-12-15 — Fretta #251: passo atual da Bateria com tom suave, sem borda grossa
- `6ac29ce` 2026-12-15 — Fretta #250: fim do tremor ao rolar (altura fixa), botoes flutuantes sem sobreposicao e descida suave
- `108b3dc` 2026-12-15 — Fretta #249: Ritmos com cartão elevado, treino de função em linhas, modos de escala em cortina com play no topo
- `1d5c53f` 2026-12-15 — Bateria: linha de andamento em laranja com coluna destacada e rotulo do tempo (#248)
- `1c64a39` 2026-12-15 — Bateria: Tocar e tempo sempre visiveis no topo, controles em duas colunas, exportar .mid junto de Padrao (#247)
- `e54aedf` 2026-12-15 — Carregamento mais rapido: fontes externas, preload, splash e prefetch na landing (#246)
- `ded9e2b` 2026-12-15 — Dicionario: acorde em cima e controles na cortina inferior no celular; corrige colisao de estado que quebrava o Dicionario (#245)
- `1b465a3` 2026-12-15 — Ritmos e Bateria com grade fixa no topo; dicas das Inversoes na lampada; braco fixo sem vao; painel do dicionario rola inteiro; exporta MIDI da Bateria (#244)
- `604f262` 2026-12-15 — Adiciona aba Bateria: grade editavel, 17 estilos, kit baquetas/vassourinhas, suingue, mixer (#243)
- `719359a` 2026-12-15 — Adiciona sons de bateria CC0 (Big Rusty Drums) em MP3 leve
- `70b82b8` 2026-12-15 — Mobile: dicas agrupadas em cortina com botão de lâmpada (#242)
- `84aa079` 2026-12-15 — Mobile: braço em tela cheia, linhas roláveis, abas com setas, menu que some ao rolar, gaveta de cadências mais fácil de arrastar, visão geral, ajustes agrupados (#241)
- `b414ba1` 2026-12-13 — App: badge de posição escuro e arredondado, com a cor da faixa (claro e escuro)
- `4b250a1` 2026-12-13 — App: ritmo vertical igualado na página (mesmo respiro em cima e embaixo)
- `7bc30b9` 2026-12-13 — App: badge de posição (ex.: 3–7 de 7) nas faixas de planos
- `c5d502b` 2026-12-13 — App: ícone de lápis também no botão Editar meu plano da home
- `5073e98` 2026-12-13 — App: ícone de lápis em Editar, apagar plano em botão outline vermelho com confirmação
- `2ad76ea` 2026-12-13 — App: planos em carrossel por nível, com setas no canto superior direito
- `6baa0a8` 2026-12-13 — App: 13 planos novos (modos gregos, inversões, acordes, arpejos, progressões, drop 2/3, swing...) e títulos de nível maiores
- `3c465a9` 2026-12-13 — App: faixas por nível em tom sobre tom, rótulos coloridos e Montar meu plano no topo
- `f4f32b3` 2026-12-13 — App: gamificação leve (sequência de dias, 11 conquistas, painel de progresso e aviso animado em CSS)
- `1ca3501` 2026-12-13 — App: Montar meu plano (escolher por nível, ordenar, tempo por dia e divisão em dias)
- `a0fd119` 2026-12-13 — Landing: tooltip do índice lateral afastado da seta, sem vazar o preto
- `77961fb` 2026-12-13 — App: cores e ícones por função na Harmonia, nível e categoria nos planos
- `b61628c` 2026-12-13 — App: Plano agrupado por nível, novos planos Ouvir intervalos e Ouvir cadências e função
- `4474ab8` 2026-12-13 — App: nova aba Harmonia (treino de ouvido de função harmônica e cadências, 4 níveis)
- `81bd0c2` 2026-12-13 — App mobile: braço fixo maior e centralizado, pop-up de tempos com alvos de 44px e sem corte
- `4c96c23` 2026-12-13 — App mobile: ferramentas da Cadências em uma linha, Minhas progressões em ícone
- `ba7c504` 2026-12-13 — App mobile: botão central de tocar no menu, barra do Plano compacta
- `16c03df` 2026-12-13 — App mobile: mais respiro no header e sem atalho flutuante do dicionário
- `e7a65a1` 2026-12-13 — Cadências redesenhada, gaveta, menu de reprodução e PWA
- `87e6c99` 2026-12-13 — Landing: barra com hambúrguer e logo centralizada; menu mobile enxuto e alinhado
- `e1b0b06` 2026-12-13 — Landing: some o índice lateral até 1319 px e mostra barra superior fixa
- `d0ab4cc` 2026-12-13 — Landing: versão compacta do índice a partir de 1600 px abaixo
- `b505c5f` 2026-12-13 — Landing: índice lateral sempre visível; rótulos só em telas largas
- `2020ce1` 2026-12-13 — Landing: índice lateral compacto, só bolas com tooltip ao passar o mouse
- `17b9b76` 2026-12-13 — Landing: afasta o emoji de Começar e adiciona balanço único
- `bb7d980` 2026-12-13 — Landing: emoji de festa animado uma vez ao lado de Começar no índice
- `2e5c0c6` 2026-12-13 — Landing: bola e anel do item atual em marrom, linha mais clara e oculta dentro do item
- `bb4d3d0` 2026-12-13 — Landing: anel do item atual afastado da bola
- `499b48a` 2026-12-13 — Landing: linha de preenchimento do índice em marrom mais claro
- `696bd02` 2026-12-13 — Landing: índice com linha mais discreta por trás dos pontos e mais respiro
- `02c5fa4` 2026-12-13 — Landing: item atual do índice com ícone da seção e anel de progresso
- `34a7155` 2026-12-13 — Landing: ponta de seta no índice acompanha o item atual e remove o balão
- `07e0157` 2026-12-13 — Landing: balão de conversa em Interações, Início com cor própria, motion em tokens
- `c6b6c26` 2026-12-13 — Landing: mais espaço entre os botões do hero
- `2cb228b` 2026-12-13 — Landing: índice lateral aparece a partir do Plano e segue até o fim
- `420edb4` 2026-12-13 — Landing: índice lateral aparece só na seção Plano, com transição suave
- `78e8387` 2026-12-13 — Landing: índice lateral em cartão arredondado e alinhamento das bolinhas
- `01679f5` 2026-12-13 — Landing: índice lateral com progresso e botão voltar ao topo
- `0ccc469` 2026-12-13 — Landing: botões primários em azul #143065
- `637bb2b` 2026-12-13 — Landing: faixa dos alternadores em cinza
- `c4d2699` 2026-12-13 — Plano: cards neutros, cor só nos ícones
- `e90a253` 2026-12-13 — App: sugestões de capo legíveis no tema escuro
- `28ac778` 2026-12-13 — Landing: texto do card Piano em duas linhas
- `4c002e4` 2026-12-13 — Landing: amostras de som nos cards e tema do alternador
- `916f05b` 2026-12-13 — Landing: alternadores do Plano e do tema sem JavaScript
- `0991e67` 2026-12-13 — Landing: Plano de estudo e alternância claro/escuro
- `90986c8` 2026-12-13 — Plano: cartões tom sobre tom com ícone em chip, progresso em segmentos e roteiro redesenhado
- `d713c6f` 2026-12-13 — Plano: ícones nos botões (ir para, marcar como feita, voltar, refazer, roteiro)
- `556fc9f` 2026-12-13 — Plano: ícone de passo concluído em verde
- `ef036aa` 2026-12-13 — Reduz o respiro entre o hero e a faixa de resumo
- `3c03d3a` 2026-12-13 — Hero termina em degradê até o branco, com espaço para a sombra do cartão
- `e93a304` 2026-12-13 — Faixas de fundo terminam em degradê até o branco; ícones das abas e pílulas em chips coloridos
- `07a0aa3` 2026-12-13 — Faixa de resumo em cartões pastel com número grande e ícone em chip
- `2a16679` 2026-12-13 — Botão Abrir o Fretta com ícone de abrir em outra página
- `6424dea` 2026-12-13 — Botão Abrir o Fretta em azul escuro, com seta e pulso constante
- `bd5d663` 2026-12-13 — Tooltip do FM-1: passo sobre o Global do aparelho (canais de notas e efeitos)
- `2d19fea` 2026-12-13 — Botão ? no card do sintetizador com tooltip de configuração do FM-1
- `8f72e80` 2026-12-13 — Tour de Cadências como slideshow: troca automática, progresso, setas, pausa e bolinhas
- `bd45949` 2026-12-13 — Ícones nas abas, pílulas, gestos e resumo; botão secundário do hero em outline
- `ecc9313` 2026-12-13 — Sintetizador em faixa pastel de largura total
- `abf2fde` 2026-12-13 — Pequenos gestos: indica a tela de Cadencias em cada card
- `94f67e8` 2026-12-13 — Pequenos gestos em faixa de largura total
- `1834aee` 2026-12-13 — Rodape com imagem de violao e novo texto de chamada
- `afdaf4d` 2026-12-13 — Demos animadas com cursor simulado, passeio de abas nas Cadências, Metrônomo e Afinador ao vivo
- `8f7aa41` 2026-12-13 — Som: cards com foto; Sintetizador: fluxo em linha do tempo
- `f5a51dc` 2026-12-13 — Apresentação: animações de entrada e de rolagem
- `759c4e4` 2026-12-13 — Aviso: piano e ukulele só no Dicionário
- `5b5ced7` 2026-12-13 — Logo azul e maior (apresentação e app)
- `c7647c7` 2026-12-13 — Logo marrom na apresentação e tema marrom na tela inicial (Plano)
- `3839988` 2026-12-13 — Hero: logo em SVG (nota + Fretta)
- `7b3bb4d` 2026-12-13 — Hero: fundo alterna entre os instrumentos com crossfade
- `897abef` 2026-12-13 — Hero: fundo em largura total
- `9889bfb` 2026-12-13 — Hero da apresentação com fundo de instrumento, radial por CSS e fade para branco
- `fce2e58` 2026-12-13 — Plano de estudo como tela inicial do app; logo volta ao início; link para a apresentação
- `e1f2875` 2026-12-13 — Página de apresentação como inicial; app movido para /app/
- `3ed49d6` 2026-12-12 — Publica Fretta v0.9 (#226)
