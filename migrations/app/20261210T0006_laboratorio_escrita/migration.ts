#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/40bafe5648e4438a5e23630bcb95538846a2dceaf0832624b3119966eaa2b9ea/contract';
import startContract from '../../snapshots/40bafe5648e4438a5e23630bcb95538846a2dceaf0832624b3119966eaa2b9ea/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/7a5f1ef2199b474d8a80d39a7f9bcbcb31ce5a3c4f9d736ff0ba3a0ee116ec66/contract';
import endContract from '../../snapshots/7a5f1ef2199b474d8a80d39a7f9bcbcb31ce5a3c4f9d736ff0ba3a0ee116ec66/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'CategoriaExercicio',
        members: [
          'filosofia',
          'sociologia',
          'psicologia',
          'tecnologia',
          'ciencia',
          'historia',
          'politica',
          'criatividade',
          'literatura',
          'educacao',
          'cultura',
        ],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'NivelDificuldade',
        members: ['exploracao', 'aprofundamento', 'desafio'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'OrigemReferencia',
        members: ['original', 'sintese'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'StatusExercicio',
        members: ['disponivel', 'em_andamento', 'concluido'],
      }),
      this.createTable({
        schema: 'public',
        table: 'ReferenceText',
        columns: [
          col('author', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('consultedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('content', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('exerciseId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('materialType', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('position', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('publishedAt', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('referenceType', '"OrigemReferencia"', {
            notNull: true,
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'OrigemReferencia' } },
          }),
          col('sourceName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('sourceUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'WritingExercise',
        columns: [
          col('category', '"CategoriaExercicio"', {
            notNull: true,
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'CategoriaExercicio' } },
          }),
          col('centralQuestion', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('completedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('context', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('difficulty', '"NivelDificuldade"', {
            notNull: true,
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'NivelDificuldade' } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('objective', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('status', '"StatusExercicio"', {
            notNull: true,
            default: lit('disponivel'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'StatusExercicio' } },
          }),
          col('theme', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'WritingResponse',
        columns: [
          col('completedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('content', 'text', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('exerciseId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('startedAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('writingSeconds', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'ReferenceText',
        constraint: 'ReferenceText_exerciseId_position_key',
        columns: ['exerciseId', 'position'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'WritingResponse',
        constraint: 'WritingResponse_exerciseId_key',
        columns: ['exerciseId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ReferenceText',
        index: 'ReferenceText_exerciseId_idx_3c45a784',
        columns: ['exerciseId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'WritingExercise',
        index: 'WritingExercise_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'WritingExercise',
        index: 'WritingExercise_userId_status_idx_e4a128ba',
        columns: ['userId', 'status'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ReferenceText',
        foreignKey: {
          name: 'ReferenceText_exerciseId_fkey',
          columns: ['exerciseId'],
          references: { schema: 'public', table: 'WritingExercise', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'WritingExercise',
        foreignKey: {
          name: 'WritingExercise_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'WritingResponse',
        foreignKey: {
          name: 'WritingResponse_exerciseId_fkey',
          columns: ['exerciseId'],
          references: { schema: 'public', table: 'WritingExercise', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
