import { openDb } from '../server/db/client'

const { close } = await openDb()
await close()
console.log(process.env.DATABASE_URL ? 'Migrated DATABASE_URL' : `Migrated PGlite at ${process.env.NIGHTSHIFT_PGLITE_DIR ?? '.data/pglite'}`)
