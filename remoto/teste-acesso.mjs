/* Lista de quem pode usar o Fretta pelo Claude: mexe num .dev.vars de mentira e não fala com a Cloudflare. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ler, mudar } from './acesso.mjs';

const BASE = 'FRETTA_CODE=abc\nGOOGLE_CLIENT_SECRET=segredo\nEMAILS_LIBERADOS=dono@gmail.com\n';
test('inclui com nome, sem tocar nas outras linhas', () => {
  const t = mudar(BASE, 'incluir', 'Ana@Gmail.com', 'Ana Souza');
  assert.deepEqual(ler(t), [{ email: 'dono@gmail.com', nome: '' }, { email: 'ana@gmail.com', nome: 'Ana Souza' }]);
  assert.match(t, /^GOOGLE_CLIENT_SECRET=segredo$/m); assert.match(t, /^FRETTA_CODE=abc$/m);
  assert.match(t, /^EMAILS_LIBERADOS=dono@gmail.com,ana@gmail.com$/m);
});
test('incluir de novo não duplica e atualiza o nome', () => {
  const t = mudar(mudar(BASE, 'incluir', 'ana@gmail.com', 'Ana'), 'incluir', 'ana@gmail.com', 'Ana Lima');
  assert.deepEqual(ler(t).filter(p => p.email === 'ana@gmail.com'), [{ email: 'ana@gmail.com', nome: 'Ana Lima' }]);
});
test('tira a pessoa e o nome dela', () => {
  const t = mudar(mudar(BASE, 'incluir', 'ana@gmail.com', 'Ana'), 'tirar', 'ANA@gmail.com');
  assert.deepEqual(ler(t), [{ email: 'dono@gmail.com', nome: '' }]); assert.doesNotMatch(t, /Ana/);
});
test('recusa e-mail inválido, quem não está na lista e lista vazia', () => {
  for (const e of ['ana', 'ana@', 'a b@c.com', 'a@b.com,c@d.com', 'a@b.com\nX=1', undefined]) assert.throws(() => mudar(BASE, 'incluir', e), /e-mail/);
  assert.throws(() => mudar(BASE, 'tirar', 'x@y.com'), /não está/);
  assert.throws(() => mudar(BASE, 'tirar', 'dono@gmail.com'), /ninguém/);
});
test('nome não quebra o arquivo, e funciona sem a linha existir', () => {
  assert.doesNotMatch(mudar(BASE, 'incluir', 'a@b.com', 'X\nGOOGLE_CLIENT_ID=mal'), /^GOOGLE_CLIENT_ID/m);
  assert.deepEqual(ler(mudar('FRETTA_CODE=abc\n', 'incluir', 'a@b.com')), [{ email: 'a@b.com', nome: '' }]);
});
