import { PGlite } from '@electric-sql/pglite'
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite'
import { migrate as migratePglite } from 'drizzle-orm/pglite/migrator'
import { drizzle as drizzlePostgres } from 'drizzle-orm/postgres-js'
import { migrate as migratePostgres } from 'drizzle-orm/postgres-js/migrator'
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'
import postgres from 'postgres'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import * as schema from './schema'

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>

const migrationsFolder = path.join(process.cwd(), 'server/db/migrations')

export async function openDb(opts: { url?: string; dir?: string; memory?: boolean } = {}): Promise<{ db: Db; close: () => Promise<void> }> {
  const url = opts.url ?? process.env.DATABASE_URL
  if (url && !opts.memory) {
    const sql = postgres(url, { max: 5, prepare: false })
    const db = drizzlePostgres(sql, { schema })
    await migratePostgres(db, { migrationsFolder })
    return { db: db as unknown as Db, close: () => sql.end() }
  }
  const dir = opts.memory ? undefined : (opts.dir ?? process.env.NIGHTSHIFT_PGLITE_DIR ?? '.data/pglite')
  if (dir) mkdirSync(dir, { recursive: true })
  const client = dir ? new PGlite(dir) : new PGlite()
  const db = drizzlePglite(client, { schema })
  await migratePglite(db, { migrationsFolder })
  return { db: db as unknown as Db, close: () => client.close() }
}

const g = globalThis as unknown as { __nightshiftDb?: Promise<{ db: Db; close: () => Promise<void> }> }
export const getDb = async () => (await (g.__nightshiftDb ??= openDb())).db
