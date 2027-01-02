/* Fretta · ponte.js: porta de entrada dos módulos e contrato dos `window.*`.
   O HTML carrega só este arquivo (<script type="module">); ele importa o app pelo nome do import map
   (`fretta/app`, ver app/index.html). Nada aqui usa `?v=`: a versão mora só no import map e em SHELL (sw.js).

   Por que existe: os scripts clássicos que vêm depois (inicio.js, dock.js, claude.js, toque-acordes.js, voz.js), os
   atributos do HTML e os testes falam com o app por `window.X`. Enquanto o app.js for um fechamento só (passo 1),
   é ele que cria esses nomes. A cada passo seguinte, quem sair do fechamento passa a ser importado aqui e
   atribuído a `window` por esta lista. A tabela abaixo é o contrato: o `tools/teste-modulos.mjs` confere que ela
   bate com `node tools/deps-app.mjs --janela` (os 24 nomes que o fechamento cria).

   usado: quem lê o nome de fora do app.js ("" = só o próprio app, por atributo de HTML ou por outro pedaço dele)
   tardio: o nome só nasce quando a tela é usada; não existe logo após o carregamento. */
import 'fretta/app';

export const JANELA = {
  FrettaAPI:       { usado: 'claude.js, ponte MCP, testes' },
  Plan:            { usado: 'inicio.js, testes' },
  PlanBase:        { usado: 'dock.js' },
  FrettaAba:       { usado: 'inicio.js, testes' },
  InicioBraco:     { usado: 'inicio.js' },
  FrettaTx:        { usado: 'toque-acordes.js' },
  frettaKw:        { usado: 'dock.js' },
  Tun:             { usado: 'voz.js, testes' },
  Idf:             { usado: 'testes' },
  GravaVoz:        { usado: 'testes' },
  Cap:             { usado: '' },
  SEC_H:           { usado: '' },
  qTabsSync:       { usado: '' },
  kTabsSync:       { usado: '' },
  trainTabUI:      { usado: '' },
  frettaRangeFill: { usado: '' },
  FrettaStudy:     { usado: '' },
  drPselSync:      { usado: '' },
  drPselFill:      { usado: '' },
  __vkey:          { usado: '', tardio: true },
  _tpRO:           { usado: '', tardio: true },
  _tpMO:           { usado: '', tardio: true },
  _tpResize:       { usado: '', tardio: true },
  _tpPlace:        { usado: '', tardio: true },
};

/* confere depois do DOMContentLoaded: alguns nomes (SEC_H, kTabsSync...) nascem no boot do app, que também roda nesse evento */
function conferir() {
  const faltam = Object.keys(JANELA).filter((n) => !JANELA[n].tardio && !(n in window));
  if (faltam.length) console.error('Fretta: o app não criou window.' + faltam.join(', window.'));
}
if (document.readyState === 'complete') conferir(); else document.addEventListener('DOMContentLoaded', conferir, { once: true });
