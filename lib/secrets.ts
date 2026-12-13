// lib/secrets.ts
import prisma from './prisma'
import { decryptSecret } from './hash'

interface KeyCache {
  keys: Record<string, string>
  cachedAt: number
}

let keyCache: KeyCache | null = null
const CACHE_TTL = 30000 // 30 seconds cache to avoid querying DB on every request

export async function getSecretKey(name: string): Promise<string> {
  const dbUrl = process.env.DATABASE_URL || ''
  const isDbConfigured = Boolean(dbUrl) && !dbUrl.includes('placeholder')
  if (!isDbConfigured) {
    return process.env[name] || ''
  }

  const now = Date.now()

  if (keyCache && now - keyCache.cachedAt < CACHE_TTL) {
    if (keyCache.keys[name]) {
      return keyCache.keys[name]
    }
  }

  try {
    const config = await prisma.systemConfig.findFirst({
      select: { encryptedApiKeys: true },
    })

    if (config?.encryptedApiKeys && typeof config.encryptedApiKeys === 'object') {
      const encryptedObj = config.encryptedApiKeys as Record<string, string>
      const decryptedKeys: Record<string, string> = {}

      for (const [k, v] of Object.entries(encryptedObj)) {
        if (v && typeof v === 'string') {
          const decrypted = decryptSecret(v)
          if (decrypted) {
            decryptedKeys[k] = decrypted
          }
        }
      }

      keyCache = {
        keys: decryptedKeys,
        cachedAt: now,
      }

      if (decryptedKeys[name]) {
        return decryptedKeys[name]
      }
    }
  } catch (error) {
    console.warn(`[getSecretKey] Failed to read ${name} from DB, fallback to env:`, error)
  }

  // Fallback to process.env
  return process.env[name] || ''
}

export function clearKeyCache() {
  keyCache = null
}
