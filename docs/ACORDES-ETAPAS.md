# Fretta: acordes, etapas 2 a 4

Projeto: `~/Documents/ESTUDO/GITHUB_PESSOAL/fretta`.
**Uma etapa por conversa.** Eu digo qual: "faça a etapa 2A". Se eu não disser, ver no `git log` e no `CHANGELOG.md` qual é a próxima.
A etapa 1 (0.92.0) tem arquivo próprio e vem antes destas.

| Etapa | Versão | Modelo | Antes de começar |
|---|---|---|---|
| 1. Tipos essenciais | 0.92.0 | Sonnet 5.6 | 0.91.1 no ar |
| 2A. Extensões: rascunho | sem versão | **Opus 5.6** | etapa 1 pronta |
| 2B. Extensões: código | 0.93.0 | Sonnet 5.6 | meu ok no rascunho |
| 3. Baixo no resto do app | 0.94.0 | Sonnet 5.6 | etapa 1 pronta |
| 4. Jazz | 0.95.0 | Sonnet 5.6 | etapa 1 conferida por mim na guitarra |

Com o Sonnet: se passar de duas tentativas no mesmo erro, parar e avisar, para eu trocar para o Opus 5.6.

## Etapa 2: extensões explicadas, na aba Acordes

1. **Escada:** passos clicáveis, uma nota por vez (`C` → `C7M` → `C7M(9)`). O braço acompanha e a nota nova fica destacada.
2. **Notas em dois grupos:** base (1 3 5 7) e extensões (9 11 13), dizendo o que pode sair.
3. **Uma frase por tensão:** o que é, que som dá, onde usar. Linguagem leve, para guitarrista, com a teoria correta.
4. **Ouvir a diferença:** botão verde, à direita, toca sem e com a nota nova.
5. Reaproveitar o Acorde × escala (notas-guia, tensões, notas a evitar). Sem seção nova no menu.

**2A, rascunho:** mostrar a tela em computador e 375 px, com todas as frases escritas, e parar. Não mexer no código. Com o ok, guardar o que foi decidido num MD para a 2B.

**2B, código:** seguir o rascunho aprovado. O que pode sair do acorde tem de bater com `must` e com a regra das formas com baixo: primeiro a tônica, depois a 5ª justa; nunca a 3ª, a 7ª, a tensão nem a 5ª alterada.

## Etapa 3: baixo no Dicionário e no resto

- **Dicionário:** mesmo seletor da aba Acordes (Tônica, 3ª, 5ª, 7ª e "Outra nota"). Favoritos, recentes e janelas fixadas guardam só tônica e tipo: passar a guardar o baixo, sem perder o que já está salvo. O piano também mostra o baixo; no ukulele, esconder o seletor.
- **Montador:** o botão para o Dicionário leva o baixo junto.
- **Inversões:** `openTab` com `G/B` abre já na 1ª inversão. Com `D/C`, avisar que não é inversão.
- **Arpejos:** as notas não mudam; a resposta do `openTab` e do `playStudy` avisa que o baixo foi ignorado.
- Não precisam de nada: Capotraste (já lê), Acorde × escala, Progressões, Harmonia e Partitura.
- Teste obrigatório: abrir o app com favoritos no formato antigo e conferir que nada sumiu.

## Etapa 4: jazz

`13(b9)`, `m13`, `maj13`, `7(b9,b13)`, `7(#9,b13)`, `9(#11)`, `13(#11)`, `m6/9`, `m7(b5,9)`.
`7alt` entra como outro nome de `7(#9,b13)`. Ficam para depois: `11` puro e `13sus4`.

- Cadastrar cada tipo em todas as listas da seção 4 do `fretta-acordes-etapa-1.md`. Anexar esse arquivo junto.
- São acordes de 5 a 7 notas: definir `must` com cuidado, porque a mão não alcança tudo.
- Incluir os tipos na tabela `ESS` do `teste-baixo.mjs`, escrita à mão.
- Se a etapa 2 já saiu, cada tensão nova precisa da frase dela.

## Bateria (todas as etapas)

Nenhum botão, tipo ou explicação nova na tela da Bateria. Ela só recebe, mostra e toca os acordes que vêm das Cadências, de uma cifra ou do Claude.

## Pronto quando (todas)

- O teste confere **as notas que soam**, não só o nome.
- Projetos, favoritos e cadências salvos antes abrem iguais.
- Computador e 375 px, tema claro e escuro, com foto conferida (esperar ~1,2 s antes da foto).

## Regras

- Não ler o `app.js` inteiro; `grep` e cortar as linhas longas. Sem subagentes.
- Teste antes do código. No fim, uma vez: `teste-baixo.mjs`, `teste-estudo.mjs` e `teste-abas.mjs`.
- Primária azul escuro, nunca preto; play verde à direita; ícone nos botões de ação.
- Se a API mudar: regenerar `mcp/tools.json` com `FrettaAPI.describe()` e atualizar `docs/MCP.md`.
- `python3 tools/versao.py X.Y.Z`, entrada no `CHANGELOG.md` e data do rodapé à mão no `app/index.html`.
- Commit local ao fechar, com o autor do último commit, sem mudar a configuração do git. Precisa de permissão para apagar os próprios `.lock`.
- Não incluir `Claude outputs/`, `docs/CONVERSA-2026-12-22.md` nem `rag/stats.py`.
- **O push é meu.** No fim, lembrar: `git push` e `cd remoto && npm run publicar`.