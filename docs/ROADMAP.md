# Roadmap do Fretta

Documento de contexto para retomar o projeto em novas conversas. Atualize quando uma etapa for concluída.

## Estado atual

- App em um único arquivo: `app/index.html` (~1,2 MB, com CSS, JavaScript e a biblioteca SMPLR minificada na linha 3273).
- Service worker: `app/sw.js`, com `VERSION` e a lista `SHELL` de arquivos em cache. Versão atual: `fretta-v127`.
- Versão exibida: 0.13.0 (rodapé e `CHANGELOG.md`).
- Publicação: GitHub Pages em `mystrader.github.io/fretta/`, com o app em `/app/`.
- MCP: servidor local em `mcp/`, conectado ao Claude Desktop pela página com `?mcp`.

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

1. Separar `app/index.html` em módulos, sem mudar o comportamento. Testar.
2. Atualizar a lista `SHELL` do `sw.js` com cada novo arquivo, senão o modo offline quebra.
3. Carregamento assíncrono das abas e recursos pesados.
4. Banco local (Postgres com pgvector) e script de ingestão das cifras, começando com 100 arquivos.
5. Backend com login e plano do usuário.
6. Autenticação no MCP e bloqueio de ferramentas por plano.
7. Pagamento e webhook.
8. Publicação do backend em serviço gerenciado (VPS só se precisar de tudo sempre ligado).

## Cuidados

- Subir a versão do service worker a cada rodada de mudanças.
- Não ler o `index.html` inteiro no chat: usar scripts para cortes e buscas, e ler só o trecho necessário.
- Checar sintaxe dos scripts e fazer um teste rápido no fim, sem excesso.
- Cifras são de músicas protegidas: uso pessoal, sem publicar o acervo.
- Cor primária é azul-escuro, nunca preto. Interruptores: azul-escuro desligado e verde ligado.
- Não colocar pasta `.claude` nem `CLAUDE.md` no repositório.
