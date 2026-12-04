import { Pool } from "pg"

let pool: Pool | undefined

export function getPool(): Pool | null {
  const url = process.env.DATABASE_URL
  if (!url) return null
  pool ??= new Pool({ connectionString: url, max: 3, ssl: { rejectUnauthorized: true } })
  return pool
}
