import { appRoot } from '@prisma/composer';
import { postgres } from '@prisma/composer-prisma-cloud/orm';
import { diarioData } from './composer/data';
import web from './composer/web';

export default appRoot('diario', ({ provision }) => {
  const db = provision(
    postgres({
      name: 'database',
      contract: diarioData,
      config: './prisma.config.ts',
      targetRef: 'dev',
    }),
    { id: 'database' },
  );
  provision(web, { id: 'web', deps: { db } });
});
