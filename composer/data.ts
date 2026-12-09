import { dataContract } from '@prisma/composer-prisma-cloud/orm';
import type { Contract } from '../src/prisma/contract.d.ts';
import contractJson from '../src/prisma/contract.json' with { type: 'json' };

/** O contrato do Prisma, compartilhado pelo banco e pelo serviço web. */
export const diarioData = dataContract<Contract>(contractJson);
