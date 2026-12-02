#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/72c14bdf32bc715275dcbdc2bac05a69d3ad86ec865e4a0eda0a046f3798b8d9/contract';
import endContract from '../../snapshots/72c14bdf32bc715275dcbdc2bac05a69d3ad86ec865e4a0eda0a046f3798b8d9/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/9609c0bdeb0ecfab4528aa27b51b194535dbb855747c4eb8817e7832bd30df66/contract';
import startContract from '../../snapshots/9609c0bdeb0ecfab4528aa27b51b194535dbb855747c4eb8817e7832bd30df66/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, placeholder, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.alterColumnType({
        schema: 'public',
        table: 'Entry',
        column: 'id',
        type: 'int4',
        using: placeholder('Entry.id:convert'),
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'Entry',
        column: 'userId',
        type: 'int4',
        using: placeholder('Entry.userId:convert'),
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'User',
        column: 'id',
        type: 'int4',
        using: placeholder('User.id:convert'),
      }),
      this.setDefault({
        schema: 'public',
        table: 'Entry',
        column: col('id', 'int4', {
          default: fn(sql`autoincrement()`),
          codecRef: { codecId: 'pg/int4@1' },
        }),
      }),
      this.setDefault({
        schema: 'public',
        table: 'User',
        column: col('id', 'int4', {
          default: fn(sql`autoincrement()`),
          codecRef: { codecId: 'pg/int4@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
