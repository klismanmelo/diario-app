import 'dotenv/config';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };
import web from '../../composer/web';

export const contract = contractFromJson<Contract>(contractJson);

/**
 * Sob `npx prisma dev`, a URL do banco local vem do Composer (web.load()).
 * Fora dele (scripts como seed-user.ts), usa DATABASE_URL.
 */
export function databaseUrl(): string {
  try {
    return web.load().db.url;
  } catch {
    const url = process.env['DATABASE_URL'];
    if (!url) {
      throw new Error(
        'Banco não encontrado: rode o app com `npx prisma dev` ou defina DATABASE_URL.',
      );
    }
    return url;
  }
}

function createDb() {
  return postgres({ contract, url: databaseUrl() });
}

type Db = ReturnType<typeof createDb>;
let instance: Db | undefined;

/**
 * O cliente só é criado no primeiro uso (não no import), para o `next build`
 * funcionar sem banco: a URL só existe quando o app roda.
 */
export const db = new Proxy({} as Db, {
  get(_target, prop) {
    instance ??= createDb();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === 'function' ? value.bind(instance) : value;
  },
});
