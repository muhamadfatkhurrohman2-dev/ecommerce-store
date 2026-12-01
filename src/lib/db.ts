import { PrismaClient } from '@prisma/client'
import { PrismaD1 } from '@prisma/adapter-d1'

declare global {
  var prisma: PrismaClient | undefined
  var __DB_BINDING__: D1Database | undefined
}

function getD1Database(): D1Database {
  if (typeof window !== 'undefined') {
    throw new Error('Database access not available in browser')
  }

  if (process.env.NODE_ENV === 'production') {
    if (!globalThis.__DB_BINDING__) {
      throw new Error('D1 database binding not available. Make sure wrangler.toml has the D1 binding configured.')
    }
    return globalThis.__DB_BINDING__
  }

  // Development: use local D1 or fallback to file-based SQLite
  if (globalThis.__DB_BINDING__) {
    return globalThis.__DB_BINDING__
  }

  throw new Error('D1 database binding not available. Run with "wrangler dev" or set up local D1.')
}

function createPrismaClient(): PrismaClient {
  const adapter = new PrismaD1(getD1Database())
  return new PrismaClient({ adapter })
}

export const prisma = globalThis.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalThis.prisma = prisma
}

export function setD1Database(db: D1Database) {
  globalThis.__DB_BINDING__ = db
}

export default prisma