import { defineConfig } from '@prisma/config'

export default defineConfig({
  schema: './prisma/schema.prisma',
  datasource: {
    url: process.env.DATABASE_URL || 'postgresql://placeholder:placeholder@localhost/placeholder',
  },
  migrations: {
    seed: 'tsx prisma/seed.ts',
  },
})
