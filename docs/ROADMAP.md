# Roadmap do Fretta

Documento de contexto para retomar o projeto em novas conversas. Atualize quando uma etapa for concluída.

## Estado atual

- Desde a 0.67.0 o app é `app/index.html` mais `app/js/` e `app/css/` (scripts clássicos, na mesma ordem de antes, sem módulos ES).
- Service worker: `app/sw.js`. Versão exibida: ver o rodapé. Subir com `python3 tools/versao.py X.Y.Z`.
- A tela Início da 0.68.0 foi retirada na 0.68.1: o Marcus não gostou, sobretudo de um clique já sair tocando. Está no commit 03b42ea.
- Monte o acorde (0.93.0, etapa 2B): escadas em `ESCADAS` e textos em `FRASES` no `modelo-caged.js`; tela em `monteTela` no `app.js`. Teste: `tools/teste-monte.mjs`. 11ª como evitar sobre a 3ª: `ONZE_EVITAR` (0.93.1).
- Baixo no resto do app (0.94.0, etapa 3): `bassOf`, `bassPut`, `bassInfo` e `bassForms` no `app.js`; favoritos em `fretta.dictfav` são `[tônica, tipo]` ou `[tônica, tipo, baixo]`. Teste: `tools/teste-baixo-app.mjs`.
- Acordes de jazz (0.95.0, etapa 4): grupo `G_JAZ` no `modelo-caged.js`; formas só nas regiões E e A (a D só no `m6/9`). Não há D, C e G: na D sobram 4 cordas e a maioria pede 5 notas com a tônica no baixo (`m13` e `7M(13)` cabem, mas abrem 5 casas); C e G repetem a tônica das cordas 5 e 6, já cobertas por A e E. Facilitadas na 0.95.1. Botão "Sem tônica" (0.96.0): `semTonica` no modelo e `S.c.semr`; teste em `tools/teste-sem-tonica.mjs`. Etapas dos acordes em `docs/ACORDES-ETAPAS.md`, todas feitas.
- Análise de escalas (0.25.0): `cmAna` em `app/index.html` é o motor único, usado pelo mapa (`cadMap`) e pelo `suggestScale`. Papéis em `cmRole`, tom do momento em `cmKeys`.
- Digitações de acorde (0.25.0): tabela `VOICINGS`; pestanas em `barresOf`.
- Grafia das notas (0.26.0): `chRoot` (acorde solto), `scRoot` (escala), `degRoot` (acorde no tom). Não usar `ROOT_BY_PC[...].sym` direto em texto de tela.
- Toque e figuras na Bateria (0.28.0): `S.dr.cx` (acordes) e `S.dr.bx` (baixo) guardam pausa, corte ou figura; `drEvs` é o cálculo único usado pelo som, pelo MIDI e pela grade. Suingue em `S.dr.sw`, de 50 a 75.
- Levadas (0.29.0): `DLV` guarda os ritmos por compasso, `drLvEvs` aplica sobre os acordes, `S.dr.lv` é a escolhida. Montagem próxima em `drVoices`, com `S.dr.vp`.
- Reverb da guitarra (0.29.0): `gRvIn` e `gRvSet`, depois do amplificador; escolha em `Au.grv`, salva em `fretta.gtr`.
- Baixo (0.29.1): tônica em `cadBassMidi`, de 28 a 39.
- Sons gravados (0.30.0): `gSampler` serve guitarra, baixo (`mono`) e sustentados (`sus`); arquivos em `app/sounds/guitar`, `bass` e `keys`, volume em `BVOL`. O violão de nylon e o piano elétrico ainda usam o banco MusyngKite (CC BY-SA 3.0).
- Instrumento (0.30.1): trocar sempre por `instPick`, que atualiza todos os seletores e rótulos.
- Telas de som: `gtrUI(..., junto)` recolhe amplificador e reverb; `bassUI` é o seletor de baixo comum à Bateria e a Cadências.
- Controle deslizante (0.33.1): estilo único em `<style id="m-identidade">` (`--rgc`), preenchimento por `--p` calculado em todo `input[type=range]`; o mixer do computador (`.dr-fd`) tem o próprio. Toda janela da Bateria usa `drBox`, com `.dx-x` visível também no celular.
- Início do toque (0.33.2): `DQ.st` guarda o compasso marcado ao tocar; `drStep` começa nele e `S.dr.p0` devolve a marcação ao parar.
- Cortinas (0.33.3): `window.frettaSwipe(el, {close, scrim, mq})` no <head> é o gesto único de arrastar para fechar (eventos de toque, decide pela direção, distância e velocidade). Usado em `drBox` quando a janela tem `.deck` e nas cortinas de Dicas, Escalas e Dicionário.
- Saída de áudio (0.33.3): `ctxOk` cria um barramento (`actx.destination` aponta para ele); `spkRoute` liga direto à saída ou passa pelo reforço de grave (`SPK`, `fretta_spk`). `audioSess` define `navigator.audioSession.type`. Mixer: `dMv(id)` com `S.dr.vol.mx/ch/bs` (0,8 = nível normal).
- Pad (0.34.0): `S.dr.pd` (linha ligada), `S.dr.pi` (pad/organ/flute), `S.dr.pm` (acordes silenciados, chave = passo do acorde). `drPadTick` no tick do relógio, `dPadLen` mede até a próxima troca seguindo `DQ.s`; `drPadStop` no fim. MIDI no canal `MIDI.pch` (padrão 2 = canal 3). No .mid desde a 0.37.0.
- Avançado e melodia (0.35.0): `S.dr.adv` liga as faixas extras (`dPdOn`, `dMlOn`). Melodia em `S.dr.ml` ({passo: {m, l, o}}; l=0 vai até a próxima nota ou o fim do compasso; o=1, nota esticada por cima das outras, desde a 0.40.1), `mlTick`, editor `drRollBox(b)`, operações em `ML_OPS`. Pad com toque `S.dr.pq` (h, p, a). MIDI da melodia em `MIDI.mch`. Progressões: `S.p.pad` e `progPad`.
- Movimento (0.35.3): CSS `#m-motion` (`--mo1/2/3`, `--moe`) e script `#fretta-motion` (`moPulse`, `moLane`). Só opacidade e posição; nada que ande com o som.
- Arpejo por casa (0.35.4): `S.dr.ar` (acordes) e `S.dr.ab` (baixo), chave = passo, valor a/d/u. `drArpHits` devolve [nota, atraso, duração] e serve ao som, ao MIDI ao vivo e ao .mid. No MCP (0.37.0): `arpeggio` em setBatChord/setBatBass.
- Editor de melodia (0.36.0): `drRollBox(b)`, estado em `dRoll` (`len`, `lo`, `on`, `solo`, `vis`, `end`). Notas são elementos `.rl-no` sobre a grade; arrasto por pointer events. Ouvir usa `Dru` com um `S.dr.rp` temporário, devolvido no fim. Faixas: `drTrkBox`. `S.dr.adv` ficou só para migrar quem usou o modo avançado (0.35.x).
- Melodia guiada (0.38.0): `dRoll.gd` (guiado ou livre), linhas em `rows` (`setRows`), escala da música em `mlScale` (tom de `sgKey`), notas que servem por passo em `mlFit`, sorteio em `mlPick`, gerador `mlGen(jeito, compasso, casas, oitava)` com os jeitos em `ML_JEITO`. Modo e jeito ficam em `fretta_roll` no aparelho.
- Canal Bateria (0.39.0): id `dm` em `S.dr.vol`, `mute` e `solo`. O ganho entra em `drHit`; mudo e solo valem para as peças em `drAudible` (`DR_ISPC`).
- Baixo guiado (0.40.0): `drBsBox(b)`, gerador `bsGen(jeito, compasso, casas)` com ritmo em `bsRitmo`, ajustes em `BS_OPS`. Graus novos em `S.dr.bass`: `A` e `V`, meio tom abaixo e acima da tônica do próximo acorde (`drBsNext`), sempre sozinhos na casa. O próximo acorde segue a ordem da música (0.40.2): tocando, o compasso que vem em `DQ`; no .mid, `BSQ`; parado ou em trecho, a saída da parte. A busca vai só até o começo do compasso seguinte.
- Vários compassos na tela (0.41.0): `dRoll.vb` (1, 2 ou 4), bloco à vista em `rlVista(b)`, sempre dentro de uma parte. Nos editores, `n` são as casas da tela e `bn` as de um compasso; `pega()` e `poe()` leem e gravam o trecho. `mlLen` corta no fim da parte.
- Linha de reprodução (0.41.3): `rlLinha(grid, wr)`, comum à melodia e ao baixo. Acerta a posição a cada casa (`dRoll.vis`) e desliza por `requestAnimationFrame` durante `dStp()`. Com movimento reduzido, anda de casa em casa. A rolagem automática para por 2,5 s depois de um toque na grade.
- Força por nota (0.42.0): `rlForca(grid, o)`, comum à melodia e ao baixo. Guarda em `ml[k].v` e `bv[k]` um número de 10 a 100 (75 = normal, não é gravado). `bv` ainda aceita os antigos `l` e `f`. `dVm` dá o ganho, `dVp` a porcentagem e `dVc` a faixa leve/normal/forte.
- Criar acordes (0.43.0): `drHcBox()`, frases em `HC`, gerador `hcGera`, troca de um só em `hcTroca`. O acorde simples sai do rico por `HC_SIM`. `S.dr.tk` guarda o tom escolhido e só vale enquanto os acordes forem os mesmos (`tk.js`) e a música tiver uma parte só; fora disso, `drKeyNow` deduz.
- Synth (0.49.0): `synMk` (osciladores, filtro e envelope por nota), sons em `SY_P`, janela `sndBox(faixa, volta)`. Ajustes em `S.dr.sy['faixa:timbre']`; quem toca marca `Au.trk` (`ml`, `bs`, `pd`, `ch`). `syLv` iguala o volume entre ondas e brilhos e `SY_LV` ajusta por faixa. No celular são até 3 ondas por nota e 10 notas ao mesmo tempo.
- Synth, Avançado e LFO (0.51.0): campos em `SY_X`, neutros por padrão, conferidos por `SY_LIM` em `syOk`. Segunda onda e LFO entram em `os` (param junto com a nota). O glide usa `ult[faixa]`, só em `ml` e `bs`. `syCv` faz a curva do drive e devolve o volume. LFO no andamento: `SY_FIG`, com `P.lb` de 1 a 6 (0 = livre, `P.lr`). Abas em `avanc`, dentro de `sndBox`.
- Página inicial (25/12/2026): capturas em `assets/`, com versão `-m` para telas de até 720 px. Ao trocar uma, trocar as duas.
- Delay (0.52.0): um circuito por faixa em `DLB` (`dlMk`, `dlBus`), campos em `SY_DL`. O Synth e os `gSampler` mandam nota a nota; piano, violão e piano elétrico (smplr) saem por um ganho só, então `dlPorta` abre e fecha por faixa. Sai em `auMus`, então parar corta o eco.
- Som das peças (0.53.0): `S.dr.px[peça]` (só o que saiu do neutro, `PX0`), aplicado em `pxLiga`, dentro de `drPlay`. Delay do kit em `S.dr.dd`. Não vale para o som de reserva nem para a saída MIDI, e não entra no Desfazer, como o volume.
- Knobs MIDI (0.52.0): objeto `KN`; `knLiga(janela, controles)` registra até 8, na ordem. CC 1 a 8 e 70 a 77 por padrão; trocas em `fretta_knobs`.
- Gerar batida (0.47.0): jeitos em `DG`, gerador `dgGera(st, so, compassos)`, ajustes em `DG_AJ`. Nasce um compasso e uma variação do bumbo, que se alternam. `dgBars()` devolve os compassos do loop ligado ou da parte aberta.
- Loop (0.46.0): `S.dr.rp` guarda `a`/`b` (compassos) e `i`/`f` (casa em que começa e em que acaba; 0 = inteiro). `rpLo`, `rpHi` e `rpSet` convertem para casas. O relógio lê `dRp()`: com um editor aberto (`dRoll.rg`), vale o loop dentro da tela dele. Loop no meio do compasso anda casa a casa em `drStep` (`DQ.par`, `DQ.lk`). A faixa é `lpFaixa(cels, c)`, a mesma nas quatro telas. Nas Cadências, `S.cad.lp` = `[a, b, tempo inicial, tempo final]` e `S.cad.lz` lembra o trecho desligado.
- Gravar por MIDI (0.45.0): objeto `REC`. O relógio da Bateria anota a hora e a casa de cada passo em `REC.map` (`recTick`); a tecla espera em `REC.fila` até existir um passo depois dela e vai para a casa mais próxima (`recCasa`), então mudança de andamento, suingue e troca de compasso não tiram a nota do lugar. A hora da tecla sai de `getOutputTimestamp` (`recAt`). Cada editor registra `toca`, `poe` e `fim` em `recBtn`. O canal 10 (pads) é ignorado.
- Gravar cantando (0.80.0 a 0.84.1): `app/js/voz.js` (notas e microfone) e `recVoz`/`recTraco` no `app.js`; detalhes na etapa 7 do `PLANO-FERRAMENTAS.md`. Aprovado pelo Marcus em 29/12/2026.
- Timbres do Pad (0.44.0): desde a 0.48.0 ficam em `CH_INSTS` e valem no app todo (`synth`, `choir`, `bell`); `cheio()` mede o ataque de cada gravação e notas curtas ou de melodia (`Au.vivo`) começam dali. Os `.bin` são estéreo; no sintetizador e no sino, todas as parciais cabem um número inteiro de vezes na repetição, por isso não há emenda. Volumes em `BVOL`, medidos para igualar as Cordas.
- Resolvido na 0.66.1 (conferir no uso): ícones que às vezes encolhem demais na tela cheia da Bateria e no celular (relatado em 25/12/2026, ainda não investigado). Primeira suspeita: ícone sem `flex: none` ou `min-width` dentro de botão que aperta.
- Janelas da Bateria (0.36.1): `drBoxDrag(bx, bg)` arrasta pelo cabeçalho só com mouse e a partir de 721 px; usa a propriedade `translate` (`--dx`, `--dy`), sem mexer no `transform` da janela.
- Próximo na Bateria: viradas, partes A/B, repetição de trecho e compassos novos (rascunho de tela antes).
- Guitarra (0.27.0): `gSampler`, `gAmpNode` e `gtrUI` em `app/index.html`; arquivos em `app/sounds/guitar/`. Arquivo de som novo pede nome novo, porque o cache de áudio não muda com a versão.
- Centro da música em Cadências (0.26.0): `cadHome`; a escolha da pessoa fica em `S.cad.tn`.
- Passagem da última sessão: `docs/PASSAGEM-2026-12-21.md`.
- Comandos do MCP: `docs/MCP.md`. Publicação (para depois): `docs/PUBLICACAO.md`.
- Publicação: GitHub Pages em `mystrader.github.io/fretta/`, com o app em `/app/`.
- MCP: servidor local em `mcp/`, conectado ao Claude Desktop pela página com `?mcp`.
- MCP remoto (27/12/2026): publicado em `fretta-mcp.mystrader.workers.dev`, com login do Google, uma ponte por usuário, OAuth em `/mcp` e botão Claude no topo do app. O Claude já lê o Fretta aberto no navegador; falta confirmar o som pedido pelo celular. Entra só quem está em `EMAILS_LIBERADOS`.

## Decisões

1. **Manter JavaScript puro**, sem React nem Angular por enquanto. O app já funciona e a troca daria muito trabalho sem ganho claro.
2. **Separar em módulos** sem framework: CSS, motor de áudio, bateria, braço, dicionário e MCP em arquivos próprios. O comportamento não muda.
3. **Carregar sob demanda** os recursos pesados (abas pouco usadas, dicionário, montador, histórico) com `import()` dinâmico, e os samples em segundo plano.
4. **Login e planos no backend**, nunca só no front. Opções: Supabase Auth com Postgres, ou backend em Spring Boot. Recursos pagos são validados no servidor.
5. **MCP também com autenticação** por usuário, para não liberar as ferramentas para qualquer pessoa com a URL.
6. **Pagamento** com Stripe (ou Mercado Pago), atualizando o plano por webhook.
7. **RAG sobre o acervo de cifras** (~64 mil arquivos), com Postgres e pgvector rodando localmente primeiro. Só depois pensar em publicar.
8. **Fine-tuning** fica para uma fase posterior, se o RAG não atender o tom ou o formato desejado.
9. **Rust não entra** agora. Python serve para ingestão, e Spring para o backend.

## Próximas etapas

Em andamento, com passo a passo: **`docs/PLANO-FERRAMENTAS.md`** (ferramentas novas do Claude e melhorias de estudo).

1. CSS e JS já saíram do HTML (0.67.0). Falta dividir `app/js/app.js` por assunto, aos poucos.
2. Atualizar a lista `SHELL` do `sw.js` com cada novo arquivo, senão o modo offline quebra.
3. Carregamento assíncrono das abas e recursos pesados.
4. Banco local (Postgres com pgvector) e script de ingestão das cifras, começando com 100 arquivos.
5. Backend com login e plano do usuário.
6. Autenticação no MCP e bloqueio de ferramentas por plano.
7. Pagamento e webhook.
8. Publicação do backend em serviço gerenciado (VPS só se precisar de tudo sempre ligado).

## Acesso ao Fretta pelo Claude

Uma fase por vez; a seguinte só começa se a anterior tiver uso.

1. **Lista manual (hoje).** E-mails incluídos com `npm run acesso` em `remoto/`. Começar com 2 ou 3 amigos.
2. **Link de convite (beta).** `?convite=<código>`: a pessoa entra com o Google e fica liberada sozinha. Cada link com limite de pessoas e validade, e dá para cancelar o link ou o acesso de alguém. Avisar no painel que está em teste, só para convidados.
3. **Aberto.** Qualquer conta Google. Antes disso:
   - proteger `/oauth/register` contra abuso (cota diária de gravação do KV);
   - publicar a política de privacidade;
   - mostrar "Fretta" no login do Google, em vez de `mystrader.workers.dev` (pedido em 27/12/2026). Exige a verificação de marca, com página inicial e política de privacidade em domínio próprio verificado no Search Console. Ordem: comprar o domínio, pôr nele a apresentação e a política, dar ao Worker um subdomínio (muda o endereço do conector e o retorno no Google) e enviar para verificação;
   - se o app também mudar de domínio, os dados do navegador não vão junto: avisar para salvar o backup antes;
   - conferir em Audience se o app do Google está em "Testing";
   - conferir se o plano grátis da Cloudflare aguenta.
4. **Por plano.** O servidor libera quem assinou. Depende do backend com planos e do pagamento.

Também pedido: mapa da arquitetura, com explicação fácil.

## Cuidados

- Subir a versão do service worker a cada rodada de mudanças.
- Não ler o `index.html` inteiro no chat: usar scripts para cortes e buscas, e ler só o trecho necessário.
- Checar sintaxe dos scripts e fazer um teste rápido no fim, sem excesso.
- Cifras são de músicas protegidas: uso pessoal, sem publicar o acervo.
- Cor primária é azul-escuro, nunca preto. Interruptores: cinza desligado e verde ligado (mudou em 29/12/2026: azul-escuro é cor de selecionado).
- No desktop, containers lado a lado têm a mesma altura (ex.: card do acorde e card do Tom em Cadências). Vale para qualquer tela nova com essa situação.

## Acervo de cifras (análise de 21/12/2026)

Pasta local `pacote_cifras_64mil` (fora do repositório). Amostra de 400 arquivos analisada, sem processar tudo.

- 61.189 arquivos, 289 MB. Quase tudo `.txt` (61.152); sobram 18 `.rar`, 11 `.htm` e 3 `.doc`.
- Nacionais: 39.764 cifras, 877 artistas. Internacionais: 21.424 cifras, 2.429 artistas.
- Estrutura `origem/letra/artista/música.txt`: artista e origem vêm do caminho.
- Acordes em linha própria acima da letra. Pelo menos 84% dos arquivos têm 3+ linhas só de acordes (detector simples, que não reconhece `C7+`; o real deve ser maior).
- Encoding misto: ~86% UTF-8 e ~14% Latin-1, com alguns casos de texto já corrompido (`TÃ¡`).
- Notação variada (`C7+`, `C7M`, `Dm7(b5)`, `Dm7b5`): precisa de normalizador para o vocabulário do Fretta.
- Cabeçalhos e avisos de licença nos internacionais; linha `Intro:` nos nacionais.
- 5.937 nomes de arquivo repetidos: provavelmente títulos genéricos, duplicata real só comparando conteúdo.

Direção decidida: **parsear antes de embutir**. Extrair acordes, tom e funções (I, IV, V...) e guardar em Postgres. RAG com embeddings só para a camada de explicação, porque busca semântica distingue mal progressões parecidas. O `suggestNext` pode passar a usar estatística real (o que costuma vir depois de cada acorde, por gênero ou artista).

O parser já foi feito e rodado no acervo inteiro: ver "RAG: parser".

## Pendências antes do RAG

1. ~~Decidir como o MCP será publicado~~: feito em 27/12/2026, na Cloudflare. Falta a **separação dos arquivos** do projeto (código, dados, acervo).
2. Retomar o RAG em conversa nova, partindo deste arquivo.
3. Para publicar qualquer coisa: guardar só acordes e progressões extraídas, nunca a letra nem a cifra completa.

## RAG: parser (21/12)

`rag/cifra_parser.py` extrai acordes com posição, letra, tom, funções e categorias (dificuldade, progressões); `python3 rag/run.py` mede numa amostra (`-n 0` para tudo). Saída em `rag/saida/`, fora do git.

**A limpeza das cifras está feita; não entra em estimativa de tempo.** Estado em 27/12/2026:

- Acervo inteiro processado: 61.152 `.txt`, 55.612 aproveitados (90,9%) em `progressoes.jsonl`. As 5.540 falhas estão em `falhas.txt`; 4.786 não têm linha de acordes (na maioria, tablatura).
- Tom: 5.242 músicas têm tom declarado e 50.370 (90,6%) têm tom **estimado**, que acerta cerca de 75%. Tom errado gera graus errados, então este é o maior limite de qualidade.
- 22.810 músicas (41%) não têm progressão conhecida marcada, mas têm a sequência de graus.
- `estatisticas.json` já traz o grau seguinte mais comum, por modo.
- `progressoes.jsonl` tem a letra no campo `corpo` (277 MB). Sem ele são cerca de 31 MB. **Nunca carregar `corpo` em banco publicado.**

Falta, nesta ordem:

1. Conferir à mão a precisão em 10 músicas conhecidas.
2. Melhorar o tom estimado, ou marcar a confiança e usar só o que for confiável.
3. Carregar no banco, sem `corpo` (D1 ou Postgres local).
4. Ferramenta de busca no MCP.
5. Avaliação com 30 a 50 perguntas.
