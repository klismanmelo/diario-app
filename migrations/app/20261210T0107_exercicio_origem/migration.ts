#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/21df9ca086593e2fb69df3615c84ddb98546b7af914fd3ef352a9e2b4b9681ca/contract';
import endContract from '../../snapshots/21df9ca086593e2fb69df3615c84ddb98546b7af914fd3ef352a9e2b4b9681ca/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/7a5f1ef2199b474d8a80d39a7f9bcbcb31ce5a3c4f9d736ff0ba3a0ee116ec66/contract';
import startContract from '../../snapshots/7a5f1ef2199b474d8a80d39a7f9bcbcb31ce5a3c4f9d736ff0ba3a0ee116ec66/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'OrigemExercicio',
        members: ['manual', 'ia'],
      }),
      this.addColumn({
        schema: 'public',
        table: 'WritingExercise',
        column: col('origin', '"OrigemExercicio"', {
          notNull: true,
          default: lit('manual'),
          codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'OrigemExercicio' } },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
