import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
export const aleatorio = () => randomBytes(32).toString('base64url');
export const resumo = (s) => createHash('sha256').update(s).digest('base64url');
export const igual = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };
