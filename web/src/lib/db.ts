import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "@/generated/prisma/client"

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

/** Returns null when DATABASE_URL is not configured. */
export function getDb(): PrismaClient | null {
  const url = process.env.DATABASE_URL
  if (!url) return null
  globalForPrisma.prisma ??= new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) })
  return globalForPrisma.prisma
}
