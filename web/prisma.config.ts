import { config } from "dotenv"
import { defineConfig } from "prisma/config"

// Next.js keeps secrets in .env.local; Prisma CLI does not read it by default.
config({ path: ".env.local", quiet: true })
config({ quiet: true })

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: {
    // Prefer a direct (non-pooled) connection for migrations when provided.
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
})
