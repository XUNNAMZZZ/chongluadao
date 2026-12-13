import { PrismaClient } from '@prisma/client'
import { PrismaNeonHttp } from '@prisma/adapter-neon'
import { neonConfig } from '@neondatabase/serverless'

// In Node.js environments, neon needs ws
if (typeof WebSocket === 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  neonConfig.webSocketConstructor = require('ws')
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL ?? ''

  if (connectionString && !connectionString.includes('placeholder')) {
    // Use Neon HTTP adapter for production (Vercel/Neon)
    const adapter = new PrismaNeonHttp(connectionString, {
      arrayMode: false,
      fullResults: true,
    })
    return new PrismaClient({
      adapter,
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    } as ConstructorParameters<typeof PrismaClient>[0])
  }

  // Fallback for local development without real DB (placeholder)
  // Use adapter-less client only when DATABASE_URL is a placeholder
  // In production this branch should never be hit
  const adapter = new PrismaNeonHttp('postgresql://placeholder:placeholder@localhost/placeholder', {
    arrayMode: false,
    fullResults: true,
  })
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  } as ConstructorParameters<typeof PrismaClient>[0])
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export default prisma
