/* Quem pode usar o Fretta pelo Claude.
     npm run acesso                                   lista
     npm run acesso -- incluir ana@gmail.com "Ana"    libera e envia à Cloudflare
     npm run acesso -- tirar ana@gmail.com            remove e envia
   Com --local só grava o arquivo. A lista fica em .dev.vars (fora do git); só ela é enviada, nunca as chaves. */
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const NOME = '# acesso ', EMAIL = /^[^\s@,=#]+@[^\s@,=#]+\.[^\s@,=#]+$/;
const linhas = (t) => t.split('\n').filter(l => l);

export function ler(texto) {
  const nomes = new Map(linhas(texto).filter(l => l.startsWith(NOME)).map(l => { const i = l.indexOf(':'); return [l.slice(NOME.length, i), l.slice(i + 1).trim()]; }));
  const lista = /^EMAILS_LIBERADOS=(.*)$/m.exec(texto)?.[1] || '';
  return lista.replace(/["']/g, '').split(',').map(e => e.trim().toLowerCase()).filter(Boolean).map(email => ({ email, nome: nomes.get(email) || '' }));
}
export function mudar(texto, acao, email, nome = '') {
  email = String(email ?? '').trim().toLowerCase();
  if (!EMAIL.test(email)) throw new Error('e-mail inválido');
  let gente = ler(texto); const tem = gente.find(p => p.email === email);
  nome = String(nome).replace(/\s+/g, ' ').trim();
  if (acao === 'incluir') { if (tem) tem.nome = nome || tem.nome; else gente.push({ email, nome }); }
  else if (acao === 'tirar') { if (!tem) throw new Error('esse e-mail não está na lista'); gente = gente.filter(p => p !== tem); if (!gente.length) throw new Error('a lista ficaria vazia e ninguém entraria, nem você'); }
  else throw new Error('use incluir ou tirar');
  const resto = linhas(texto).filter(l => !l.startsWith(NOME) && !l.startsWith('EMAILS_LIBERADOS='));
  return [...resto, ...gente.filter(p => p.nome).map(p => `${NOME}${p.email}: ${p.nome}`), 'EMAILS_LIBERADOS=' + gente.map(p => p.email).join(',')].join('\n') + '\n';
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const local = process.argv.includes('--local'), [acao, email, ...nome] = process.argv.slice(2).filter(a => a !== '--local'), arq = new URL('.dev.vars', import.meta.url);
  try {
    let t = readFileSync(arq, 'utf8');
    if (acao) { t = mudar(t, acao, email, nome.join(' ')); writeFileSync(arq, t, { mode: 0o600 }); }
    const gente = ler(t);
    console.log(gente.map(p => `  ${p.email}${p.nome ? '  ' + p.nome : ''}`).join('\n'));
    if (acao && !local) {
      const r = spawnSync('npx', ['wrangler', 'secret', 'put', 'EMAILS_LIBERADOS'], { cwd: fileURLToPath(new URL('.', import.meta.url)), input: gente.map(p => p.email).join(','), stdio: ['pipe', 'inherit', 'inherit'] });
      if (r.status !== 0) throw new Error('a lista foi gravada aqui, mas não chegou à Cloudflare. Rode de novo.');
      console.log('Lista enviada.');
    } else if (acao) console.log('Gravado só aqui. Falta enviar à Cloudflare.');
  } catch (e) { console.error('Não deu: ' + e.message); process.exitCode = 1; }
}
