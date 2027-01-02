#!/usr/bin/env node
// Análise de escopo do fechamento do app.js (portfólio, etapa 3, passo 0).
// Para uma faixa de linhas diz: o que ela declara, o que usa de fora (do resto do fechamento)
// e o que do que ela declara é usado fora dela. Usa o parser `acorn` (devDependency).
//
// Uso:
//   node tools/deps-app.mjs 5071 5756            resumo da faixa
//   node tools/deps-app.mjs 5071 5756 --detalhe  lista todos os nomes (não só os 25 primeiros)
//   node tools/deps-app.mjs 5071 5756 --globais  inclui os globais usados (modelo-caged.js etc.)
//   node tools/deps-app.mjs 5071 5756 --json     saída em JSON
//   node tools/deps-app.mjs --janela             os window.X que o fechamento cria e quem os usa
//   node tools/deps-app.mjs --info               tamanho do fechamento e modo estrito
// Opções: --arquivo app/js/app.js (padrão), --fecho N (qual IIFE do topo; padrão a maior)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as acorn from 'acorn';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (nome, padrao) => { const i = args.indexOf(nome); return i < 0 ? padrao : args[i + 1]; };
const flag = (nome) => args.includes(nome);
const numeros = args.filter((a) => /^\d+$/.test(a)).map(Number);
const arquivo = path.resolve(RAIZ, opt('--arquivo', 'app/js/app.js'));

export function analisar(fonte, indiceFecho) {
  // o app.js agora é módulo (import no topo); um arquivo antigo, só script, também passa
  const ast = /^\s*import\s/m.test(fonte)
    ? acorn.parse(fonte, { ecmaVersion: 'latest', sourceType: 'module', locations: true })
    : acorn.parse(fonte, { ecmaVersion: 'latest', sourceType: 'script', locations: true, allowReturnOutsideFunction: true });
  const importados = new Set();
  for (const n of ast.body) if (n.type === 'ImportDeclaration') for (const s of n.specifiers) importados.add(s.local.name);
  // IIFEs do topo: (function () { ... })();
  const fechos = ast.body.filter((n) => n.type === 'ExpressionStatement' && n.expression.type === 'CallExpression'
    && /^(Function|ArrowFunction)Expression$/.test(n.expression.callee.type));
  if (!fechos.length) throw new Error('nenhuma IIFE no topo do arquivo');
  const lista = fechos.map((n) => n.expression.callee);
  const fecho = indiceFecho != null ? lista[indiceFecho]
    : lista.reduce((a, b) => (b.end - b.start > a.end - a.start ? b : a));

  const refs = [];
  const janela = [];
  const novo = (pai, tipo) => ({ pai, tipo, nomes: new Map() });
  const funcEscopo = (e) => { while (e.tipo !== 'funcao') e = e.pai; return e; };
  const declarar = (e, nome, linha) => { if (!e.nomes.has(nome)) e.nomes.set(nome, []); e.nomes.get(nome).push(linha); };

  function declPadrao(p, e, linha) {
    if (!p) return;
    switch (p.type) {
      case 'Identifier': declarar(e, p.name, linha); break;
      case 'ObjectPattern': for (const x of p.properties) {
        if (x.type === 'RestElement') declPadrao(x.argument, e, linha);
        else { if (x.computed) visitar(x.key, e); declPadrao(x.value, e, linha); }
      } break;
      case 'ArrayPattern': for (const x of p.elements) declPadrao(x, e, linha); break;
      case 'RestElement': declPadrao(p.argument, e, linha); break;
      case 'AssignmentPattern': declPadrao(p.left, e, linha); visitar(p.right, e); break;
    }
  }
  function alvo(n, e) { // lado esquerdo de uma atribuição: escrita
    if (!n) return;
    switch (n.type) {
      case 'Identifier': refs.push({ nome: n.name, linha: n.loc.start.line, escrita: true, pos: n.start, fim: n.end, e }); break;
      case 'MemberExpression': visitar(n, e); break;
      case 'ObjectPattern': for (const x of n.properties) {
        if (x.type === 'RestElement') alvo(x.argument, e); else { if (x.computed) visitar(x.key, e); alvo(x.value, e); }
      } break;
      case 'ArrayPattern': for (const x of n.elements) alvo(x, e); break;
      case 'RestElement': alvo(n.argument, e); break;
      case 'AssignmentPattern': alvo(n.left, e); visitar(n.right, e); break;
      default: visitar(n, e);
    }
  }
  function funcao(n, e) {
    const f = novo(e, 'funcao');
    if (n.type === 'FunctionExpression' && n.id) declarar(f, n.id.name, n.loc.start.line);
    for (const p of n.params) declPadrao(p, f, n.loc.start.line);
    if (n.body.type === 'BlockStatement') for (const s of n.body.body) visitar(s, f); else visitar(n.body, f);
    return f;
  }
  function filhos(n, e) {
    for (const k of Object.keys(n)) {
      if (k === 'type' || k === 'start' || k === 'end' || k === 'loc') continue;
      const v = n[k];
      if (Array.isArray(v)) { for (const x of v) if (x && typeof x.type === 'string') visitar(x, e); }
      else if (v && typeof v.type === 'string') visitar(v, e);
    }
  }
  function visitar(n, e) {
    if (!n) return;
    switch (n.type) {
      case 'Identifier': refs.push({ nome: n.name, linha: n.loc.start.line, escrita: false, pos: n.start, fim: n.end, curto: !!n.__curto, e }); return;
      case 'FunctionDeclaration': declarar(funcEscopo(e), n.id.name, n.loc.start.line); funcao(n, e); return;
      case 'FunctionExpression': case 'ArrowFunctionExpression': funcao(n, e); return;
      case 'VariableDeclaration': {
        const destino = n.kind === 'var' ? funcEscopo(e) : e;
        for (const d of n.declarations) { declPadrao(d.id, destino, d.loc.start.line); if (d.init) visitar(d.init, e); }
        return;
      }
      case 'ClassDeclaration': declarar(e, n.id.name, n.loc.start.line); if (n.superClass) visitar(n.superClass, e); visitar(n.body, e); return;
      case 'ClassExpression': { const c = novo(e, 'bloco'); if (n.id) declarar(c, n.id.name, n.loc.start.line); if (n.superClass) visitar(n.superClass, e); visitar(n.body, c); return; }
      case 'MethodDefinition': case 'PropertyDefinition': if (n.computed) visitar(n.key, e); visitar(n.value, e); return;
      case 'BlockStatement': case 'SwitchStatement': case 'ForStatement': { const b = novo(e, 'bloco'); filhos(n, b); return; }
      case 'ForInStatement': case 'ForOfStatement': {
        const b = novo(e, 'bloco');
        if (n.left.type === 'VariableDeclaration') visitar(n.left, b); else alvo(n.left, b);
        visitar(n.right, b); visitar(n.body, b); return;
      }
      case 'CatchClause': { const b = novo(e, 'bloco'); if (n.param) declPadrao(n.param, b, n.loc.start.line); visitar(n.body, b); return; }
      case 'MemberExpression': visitar(n.object, e); if (n.computed) visitar(n.property, e); return;
      case 'Property': if (n.computed) visitar(n.key, e); if (n.shorthand && n.value.type === 'Identifier') n.value.__curto = true; visitar(n.value, e); return;
      case 'AssignmentExpression':
        if (n.left.type === 'MemberExpression' && n.left.object.type === 'Identifier' && n.left.object.name === 'window' && !n.left.computed && n.left.property.type === 'Identifier')
          janela.push({ nome: n.left.property.name, linha: n.loc.start.line });
        alvo(n.left, e); visitar(n.right, e); return;
      case 'UpdateExpression': alvo(n.argument, e); return;
      case 'LabeledStatement': visitar(n.body, e); return;
      case 'BreakStatement': case 'ContinueStatement': case 'ThisExpression': case 'Super': case 'MetaProperty': return;
      default: filhos(n, e);
    }
  }

  const global = novo(null, 'funcao');
  const topo = funcao(fecho, global);
  const resolvido = refs.map((r) => {
    let e = r.e; while (e && !e.nomes.has(r.nome)) e = e.pai;
    let prof = 0; for (let x = r.e; x && x !== topo; x = x.pai) if (x.tipo === 'funcao') prof++;
    return { nome: r.nome, linha: r.linha, escrita: r.escrita, pos: r.pos, fim: r.fim, curto: r.curto, prof, onde: !e ? (importados.has(r.nome) ? 'importado' : 'global') : e === topo ? 'topo' : 'local' };
  });
  const estrito = fecho.body.body.length > 0 && fecho.body.body[0].type === 'ExpressionStatement' && fecho.body.body[0].directive === 'use strict';
  return {
    inicio: fecho.loc.start.line, fim: fecho.loc.end.line, totalLinhas: fonte.split('\n').length,
    estrito, declaracoes: topo.nomes, refs: resolvido, janela,
  };
}

export function faixa(r, de, ate) {
  const dentro = (l) => l >= de && l <= ate;
  const definidos = new Map(); // nome -> linhas declaradas na faixa
  const foraDecl = new Map();  // nome -> primeira declaração fora da faixa
  for (const [nome, linhas] of r.declaracoes) {
    const i = linhas.filter(dentro);
    if (i.length) definidos.set(nome, i);
    const f = linhas.find((l) => !dentro(l));
    if (f != null) foraDecl.set(nome, f);
  }
  const usaDeFora = new Map(), usadoFora = new Map(), globais = new Map(), escritoFora = new Map();
  const soma = (m, k, n = 1) => m.set(k, (m.get(k) || 0) + n);
  for (const x of r.refs) {
    if (dentro(x.linha)) {
      if (x.onde === 'topo' && !definidos.has(x.nome)) soma(usaDeFora, x.nome);
      else if (x.onde === 'global') soma(globais, x.nome);
    } else if (x.onde === 'topo' && definidos.has(x.nome)) {
      soma(usadoFora, x.nome);
      if (x.escrita) soma(escritoFora, x.nome);
    }
  }
  return { de, ate, definidos, usaDeFora, usadoFora, globais, escritoFora, foraDecl, declaracoes: r.declaracoes };
}

const ordenar = (m) => [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
const total = (m) => [...m.values()].reduce((a, b) => a + b, 0);

function imprimirFaixa(f, detalhe, comGlobais) {
  const corte = detalhe ? Infinity : 25;
  const bloco = (titulo, m, extra) => {
    const l = ordenar(m);
    console.log(`\n${titulo}: ${l.length} nomes, ${total(m)} usos`);
    for (const [n, c] of l.slice(0, corte)) console.log(`  ${n}  ${c}${extra ? extra(n) : ''}`);
    if (l.length > corte) console.log(`  … mais ${l.length - corte} (use --detalhe)`);
  };
  console.log(`Faixa ${f.de}–${f.ate} (${f.ate - f.de + 1} linhas): declara ${f.definidos.size} nomes do fechamento`);
  bloco('Usa de fora (vem do resto do fechamento)', f.usaDeFora, (n) => `   (declarado na linha ${f.foraDecl.get(n) ?? (f.declaracoes.get(n) || ['?'])[0]})`);
  bloco('É usado fora (declarado na faixa)', f.usadoFora, (n) => (f.escritoFora.get(n) ? `   (reatribuído fora ${f.escritoFora.get(n)}x)` : ''));
  const reat = [...f.escritoFora.keys()];
  if (reat.length) console.log(`\nAtenção: ${reat.length} nome(s) declarado(s) na faixa são reatribuídos fora dela; import não deixa: ${reat.join(', ')}`);
  const misto = [...f.definidos.keys()].filter((n) => f.foraDecl.has(n));
  if (misto.length) console.log(`Atenção: declarados dentro e fora da faixa (var repetida): ${misto.join(', ')}`);
  if (comGlobais) bloco('Globais usados (scripts clássicos, window)', f.globais);
}

function imprimirJanela(r) {
  const nomes = new Map();
  for (const j of r.janela) if (!nomes.has(j.nome)) nomes.set(j.nome, j.linha);
  const dir = path.dirname(arquivo);
  const outros = fs.readdirSync(dir).filter((f) => f.endsWith('.js') && path.join(dir, f) !== arquivo && f !== 'smplr.js');
  const testes = fs.existsSync(path.join(RAIZ, 'tools')) ? fs.readdirSync(path.join(RAIZ, 'tools')).filter((f) => f.endsWith('.mjs')) : [];
  const fontes = [...outros.map((f) => [path.join('app/js', f), path.join(dir, f)]), ...testes.map((f) => [path.join('tools', f), path.join(RAIZ, 'tools', f)])]
    .map(([n, p]) => [n, fs.readFileSync(p, 'utf8')]);
  console.log(`window.X criados dentro do fechamento: ${nomes.size}\n`);
  for (const [nome, linha] of nomes) {
    const re = new RegExp(`(^|[^\\w$.])(window\\.)?${nome.replace(/\$/g, '\\$')}\\b`);
    const quem = fontes.filter(([, t]) => re.test(t)).map(([n]) => n);
    console.log(`  ${nome}  (linha ${linha})  ${quem.length ? 'usado em: ' + quem.join(', ') : 'sem uso fora do app.js'}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const fonte = fs.readFileSync(arquivo, 'utf8');
  const fecho = opt('--fecho', null);
  const r = analisar(fonte, fecho == null ? null : Number(fecho));
  if (flag('--info')) {
    console.log(`Arquivo: ${path.relative(RAIZ, arquivo)} (${r.totalLinhas} linhas)`);
    console.log(`Fechamento: linhas ${r.inicio}–${r.fim} (${r.fim - r.inicio + 1}); declara ${r.declaracoes.size} nomes no topo`);
    console.log(`Modo estrito: ${r.estrito ? 'sim' : 'não'}`);
  } else if (flag('--janela')) imprimirJanela(r);
  else if (numeros.length === 2) {
    const f = faixa(r, numeros[0], numeros[1]);
    if (flag('--json')) {
      const m = (x) => Object.fromEntries(ordenar(x));
      console.log(JSON.stringify({ de: f.de, ate: f.ate, declara: [...f.definidos.keys()], usaDeFora: m(f.usaDeFora), usadoFora: m(f.usadoFora), reatribuidoFora: m(f.escritoFora), globais: m(f.globais) }, null, 1));
    } else imprimirFaixa(f, flag('--detalhe'), flag('--globais'));
  } else {
    console.error('Uso: node tools/deps-app.mjs <de> <até> [--detalhe] [--globais] [--json] | --janela | --info');
    process.exit(2);
  }
}
