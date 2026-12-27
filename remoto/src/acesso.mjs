import { timingSafeEqual } from 'node:crypto';

const ORIGENS = [/^https:\/\/mystrader\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/, /^null$/];
/* clientes MCP não mandam origem; quem barra é o código */
export const origemOk = (o) => !o || ORIGENS.some(r => r.test(o));

/* sem código configurado, ninguém entra */
export function codigoOk(c, certo) {
  if (typeof c !== 'string' || !certo) return false;
  const a = Buffer.from(c), b = Buffer.from(certo);
  return a.length === b.length && timingSafeEqual(a, b);
}
