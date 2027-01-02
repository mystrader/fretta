/* Confere a carga por módulos do app (portfólio, etapa 3, passo 1), sem navegador. Ver docs/MODULOS-PLANO.md.
   1. o import map existe, vem antes do primeiro módulo, e todo `import` dos módulos usa um nome dele;
   2. cada endereço do import map e cada <script type="module" src> está em SHELL (app/sw.js) com o mesmo ?v=;
   3. o grafo de imports não tem ciclo e respeita as camadas (CAMADAS abaixo: só se importa de camada mais baixa);
   4. cada módulo é sintaxe de módulo válida (node --check);
   5. os <script> inline depois do módulo de entrada são módulos (rodam na ordem do app), sem atribuição a variável não declarada;
   6. scripts clássicos: antes da entrada, síncronos (o módulo lê os globais deles); depois dela, todos com `defer`;
   7. a tabela JANELA do ponte.js bate com `node tools/deps-app.mjs --janela` mais os `window.X =` que os módulos criam no nível de cima. */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as acorn from 'acorn';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const le = (p) => fs.readFileSync(path.join(RAIZ, p), 'utf8');
let falhas = 0;
const conferir = (nome, ok, detalhe = '') => { if (!ok) falhas++; console.log((ok ? 'ok       ' : 'REPROVOU ') + nome + (detalhe ? ' · ' + detalhe : '')); };

/* quem pode importar quem: número maior importa de número menor. Acrescentar aqui cada módulo novo. */
const CAMADAS = {
  'fretta/nucleo': 0, 'fretta/paradas': 0, 'fretta/relogio': 1, /* o relógio importa paradas */
  'fretta/midi': 1, /* o MIDI importa só o núcleo */
  'fretta/audio': 2, /* importa midi, relógio e paradas */
  'fretta/bateria/dados': 3, 'fretta/bateria/motor': 4, 'fretta/bateria/telas': 5,
  'fretta/app': 6, 'fretta/ponte': 7,
};

const html = le('app/index.html');
const sw = le('app/sw.js');

/* 1. import map */
const mapa = html.match(/<script type="importmap">([\s\S]*?)<\/script>/);
conferir('import map presente', !!mapa);
let nomes = {};
try { nomes = JSON.parse(mapa[1]).imports || {}; } catch { conferir('import map é JSON válido', false); }
const posMapa = mapa ? html.indexOf(mapa[0]) : -1;
const primeiroModulo = html.search(/<script type="module"/);
conferir('import map vem antes do primeiro módulo', posMapa >= 0 && posMapa < primeiroModulo);
const versoes = new Set(Object.values(nomes).map((v) => (v.match(/\?v=([\d.]+)$/) || [])[1]));
conferir('todo endereço do import map tem ?v= e é o mesmo', versoes.size === 1 && !versoes.has(undefined), [...versoes].join(','));
conferir('todo nome do import map está em CAMADAS', Object.keys(nomes).every((n) => n in CAMADAS), Object.keys(nomes).filter((n) => !(n in CAMADAS)).join(', '));

/* arquivo de cada nome */
const arquivo = (n) => 'app/' + nomes[n].replace(/^\.\//, '').replace(/\?.*$/, '');
const fonteDe = {};
for (const n of Object.keys(nomes)) { try { fonteDe[n] = le(arquivo(n)); } catch { conferir('arquivo de ' + n + ' existe', false, arquivo(n)); } }

/* imports de cada módulo */
const importsDe = {};
for (const [n, src] of Object.entries(fonteDe)) {
  const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module' });
  const lista = [];
  const visita = (no) => {
    if (!no || typeof no.type !== 'string') return;
    if ((no.type === 'ImportDeclaration' || (no.type === 'ExportNamedDeclaration' || no.type === 'ExportAllDeclaration') && no.source)) lista.push(no.source.value);
    if (no.type === 'ImportExpression' && no.source.type === 'Literal') lista.push(no.source.value);
    for (const k in no) { const v = no[k]; if (Array.isArray(v)) v.forEach(visita); else if (v && typeof v.type === 'string') visita(v); }
  };
  visita(ast);
  importsDe[n] = lista;
}
for (const [n, lista] of Object.entries(importsDe)) {
  const ruins = lista.filter((i) => !(i in nomes));
  conferir(`${n}: todo import usa nome do import map`, !ruins.length, ruins.join(', '));
}

/* 2. SHELL do service worker */
const shell = sw.match(/const SHELL = \[([\s\S]*?)\];/)[1];
const emShell = (end) => shell.includes("'" + end.replace(/^\.\//, '') + "'");
const enderecos = [...Object.values(nomes), ...[...html.matchAll(/<script type="module" src="([^"]+)"/g)].map((m) => m[1])];
const semShell = [...new Set(enderecos)].filter((e) => !emShell(e));
conferir('todo módulo do import map e do HTML está em SHELL (sw.js), com o mesmo ?v=', !semShell.length, semShell.join(', '));

/* 3. grafo: sem ciclo, só para baixo */
const descendo = [];
for (const [n, lista] of Object.entries(importsDe)) for (const i of lista) if (CAMADAS[i] >= CAMADAS[n]) descendo.push(`${n} → ${i}`);
conferir('imports só vão para camadas mais baixas (sem ciclo; nada importa do app, só a ponte)', !descendo.length, descendo.join('; '));
const ciclo = (n, pilha = []) => { if (pilha.includes(n)) return [...pilha, n]; for (const i of importsDe[n] || []) { const c = ciclo(i, [...pilha, n]); if (c) return c; } return null; };
const c = Object.keys(importsDe).map((n) => ciclo(n)).find(Boolean);
conferir('grafo de imports sem ciclo', !c, c ? c.join(' → ') : '');

/* 4. sintaxe de módulo (node --check lendo pela entrada) */
for (const n of Object.keys(fonteDe)) {
  const r = spawnSync(process.execPath, ['--check', '--input-type=module'], { input: fonteDe[n], encoding: 'utf8' });
  conferir(`${n}: node --check como módulo`, r.status === 0, (r.stderr || '').split('\n').find((l) => /Error/.test(l)) || '');
}

/* 5 e 6. scripts do HTML, na ordem */
const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].map((m) => ({ attrs: m[1], corpo: m[2], pos: m.index }));
const modulo = (s) => /type="module"/.test(s.attrs), importmap = (s) => /type="importmap"/.test(s.attrs), src = (s) => (s.attrs.match(/\bsrc="([^"]+)"/) || [])[1];
const entrada = scripts.findIndex((s) => modulo(s) && src(s));
conferir('há um módulo de entrada com src', entrada > 0, entrada > 0 ? src(scripts[entrada]) : '');
const antes = scripts.slice(0, entrada).filter((s) => src(s) && !importmap(s));
const batem = antes.filter((s) => /\b(defer|async)\b/.test(s.attrs));
conferir('clássicos antes da entrada são síncronos (sem defer nem async)', !batem.length, batem.map(src).join(', '));
['smplr', 'modelo-caged', 'sequencias', 'tablatura-melodia'].forEach((a) => conferir(`${a}.js carrega antes da entrada`, antes.some((s) => (src(s) || '').startsWith(`js/${a}.js`))));
const depois = scripts.slice(entrada + 1);
const semDefer = depois.filter((s) => src(s) && !modulo(s) && !/\bdefer\b/.test(s.attrs));
conferir('clássicos depois da entrada têm defer', !semDefer.length, semDefer.map(src).join(', '));
const inlineClassico = depois.filter((s) => !src(s) && !modulo(s) && !importmap(s) && !/serviceWorker/.test(s.corpo));
conferir('inline depois da entrada é módulo (só o registro do service worker fica clássico)', !inlineClassico.length, inlineClassico.length + ' inline clássico(s)');

const GLOBAIS = new Set(['window', 'document', 'undefined']);
depois.filter((s) => !src(s) && modulo(s)).forEach((s, i) => {
  const id = (s.attrs.match(/id="([^"]+)"/) || [])[1] || 'inline ' + (i + 1);
  let ast; try { ast = acorn.parse(s.corpo, { ecmaVersion: 'latest', sourceType: 'module' }); } catch (e) { conferir(`${id}: parseia como módulo`, false, e.message); return; }
  const dec = new Set(), ruins = [];
  const pat = (p) => { if (!p) return; if (p.type === 'Identifier') dec.add(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach((x) => pat(x.value || x.argument)); else if (p.type === 'ArrayPattern') p.elements.forEach(pat); else if (p.type === 'AssignmentPattern') pat(p.left); else if (p.type === 'RestElement') pat(p.argument); };
  const varre = (no, passo) => { if (!no || typeof no.type !== 'string') return; passo(no); for (const k in no) { const v = no[k]; if (Array.isArray(v)) v.forEach((x) => varre(x, passo)); else if (v && typeof v.type === 'string') varre(v, passo); } };
  varre(ast, (n) => {
    if (n.type === 'VariableDeclarator') pat(n.id);
    if ((n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression') && n.id) dec.add(n.id.name);
    if (/Function/.test(n.type)) n.params.forEach(pat);
    if (n.type === 'CatchClause' && n.param) pat(n.param);
  });
  varre(ast, (n) => {
    if (n.type === 'AssignmentExpression' && n.left.type === 'Identifier' && !dec.has(n.left.name) && !GLOBAIS.has(n.left.name)) ruins.push(n.left.name);
    if (n.type === 'UpdateExpression' && n.argument.type === 'Identifier' && !dec.has(n.argument.name)) ruins.push(n.argument.name);
  });
  conferir(`${id}: módulo sem atribuição a variável não declarada`, !ruins.length, ruins.join(', '));
});

/* 7. a tabela JANELA do ponte.js contra os window.X do fechamento */
const ponte = fonteDe['fretta/ponte'] || '';
const tabela = [];
try {
  const ast = acorn.parse(ponte, { ecmaVersion: 'latest', sourceType: 'module' });
  for (const no of ast.body) if (no.type === 'ExportNamedDeclaration' && no.declaration?.declarations?.[0]?.id.name === 'JANELA')
    for (const p of no.declaration.declarations[0].init.properties) tabela.push(p.key.name || p.key.value);
} catch { /* a sintaxe já foi cobrada acima */ }
const saida = spawnSync(process.execPath, ['tools/deps-app.mjs', '--janela'], { cwd: RAIZ, encoding: 'utf8' }).stdout;
const reais = [...saida.matchAll(/^\s{2}(\S+)\s+\(linha \d+\)/gm)].map((m) => m[1]);
/* nomes que um módulo já cria sozinho, fora do fechamento (`window.X = ...` no nível de cima do arquivo) */
for (const [n, t] of Object.entries(fonteDe)) if (n !== 'fretta/app' && n !== 'fretta/ponte') for (const m of t.matchAll(/^window\.(\w+)\s*=/gm)) if (!reais.includes(m[1])) reais.push(m[1]);
const soTabela = tabela.filter((n) => !reais.includes(n)), soReais = reais.filter((n) => !tabela.includes(n));
conferir(`JANELA do ponte.js tem os ${reais.length} window.X que o app e os módulos criam`, reais.length > 0 && !soTabela.length && !soReais.length,
  [soTabela.length ? 'só na tabela: ' + soTabela.join(', ') : '', soReais.length ? 'só no app: ' + soReais.join(', ') : ''].filter(Boolean).join(' | '));

console.log(falhas ? `\n${falhas} falha(s).` : '\nTudo certo.');
process.exit(falhas ? 1 : 0);
