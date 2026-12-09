import { compute } from '@prisma/composer-prisma-cloud';
import { postgres } from '@prisma/composer-prisma-cloud/orm';
import nextjs from '@prisma/composer/nextjs';
import { diarioData } from './data';

/** O app Next.js. Sob `prisma dev`, roda `next dev` ligado ao banco local. */
export default compute({
  name: 'web',
  deps: { db: postgres(diarioData) },
  build: nextjs({ module: import.meta.url, appDir: '..' }),
});
