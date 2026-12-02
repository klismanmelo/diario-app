#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/40bafe5648e4438a5e23630bcb95538846a2dceaf0832624b3119966eaa2b9ea/contract';
import endContract from '../../snapshots/40bafe5648e4438a5e23630bcb95538846a2dceaf0832624b3119966eaa2b9ea/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/9609c0bdeb0ecfab4528aa27b51b194535dbb855747c4eb8817e7832bd30df66/contract';
import startContract from '../../snapshots/9609c0bdeb0ecfab4528aa27b51b194535dbb855747c4eb8817e7832bd30df66/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'TipoPensamento',
        members: ['introspeccao', 'ideias', 'leituras', 'criatividade'],
      }),
      this.addColumn({
        schema: 'public',
        table: 'Entry',
        column: col('tipo', '"TipoPensamento"', {
          codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'TipoPensamento' } },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
