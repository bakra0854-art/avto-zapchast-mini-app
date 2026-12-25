import { Pool, type PoolClient } from 'pg'
import { attachDatabasePool } from '@vercel/functions'
import { SCHEMA, seed } from './schema'

const g = globalThis as unknown as { pool?: Pool; ready?: Promise<void> }

function pool() {
  if (!g.pool) {
    const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL
    if (!connectionString) throw new Error('DATABASE_URL is not set')
    g.pool = new Pool({ connectionString, max: 5, idleTimeoutMillis: 5000 })
    g.pool.on('error', (e) => console.error('pg pool', e.message))
    attachDatabasePool(g.pool)
  }
  return g.pool
}

/** Jadvallar birinchi so'rovda o'zi yaratiladi, shuning uchun alohida migratsiya buyrug'i kerak emas. */
async function migrate() {
  const c = await pool().connect()
  try {
    await c.query('BEGIN')
    await c.query('SELECT pg_advisory_xact_lock(771001)')
    const { rows } = await c.query("SELECT to_regclass('public.products') AS t")
    if (!rows[0].t) {
      await c.query(SCHEMA)
      await seed(c)
    }
    await c.query('COMMIT')
  } catch (e) {
    await c.query('ROLLBACK').catch(() => {})
    throw e
  } finally {
    c.release()
  }
}

function ready() {
  g.ready ??= migrate().catch((e) => {
    g.ready = undefined
    throw e
  })
  return g.ready
}

export async function q<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  await ready()
  return (await pool().query(text, params)).rows as T[]
}

export async function tx<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
  await ready()
  const c = await pool().connect()
  try {
    await c.query('BEGIN')
    const r = await fn(c)
    await c.query('COMMIT')
    return r
  } catch (e) {
    await c.query('ROLLBACK').catch(() => {})
    throw e
  } finally {
    c.release()
  }
}
