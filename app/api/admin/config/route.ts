import { NextRequest, NextResponse } from 'next/server'
import { verifySessionCookie } from '@/lib/security'
import prisma from '@/lib/prisma'
import { encryptSecret, decryptSecret } from '@/lib/hash'
import { clearKeyCache } from '@/lib/secrets'
import { mockStore } from '@/lib/mock-store'

function auth(req: NextRequest) {
  const c = req.cookies.get('admin_session')?.value
  return c ? verifySessionCookie(c) : null
}

export async function GET(request: NextRequest) {
  if (!auth(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const isDbConfigured = process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('placeholder')
    if (isDbConfigured) {
      const config = await prisma.systemConfig.findFirst()
      if (config) {
        const enc = config.encryptedApiKeys as Record<string, string>
        const masked: Record<string, string> = {}
        for (const [k, v] of Object.entries(enc)) {
          if (v) {
            const d = decryptSecret(v)
            masked[k] = d ? '***' + d.substring(d.length - 4) : '(not set)'
          }
        }
        return NextResponse.json({
          featureFlags: config.featureFlags,
          maskedApiKeys: masked,
          antiDdosThreshold: config.antiDdosThreshold,
          updatedAt: config.updatedAt,
        })
      }
    }
  } catch (e) {
    console.warn('[Config] Using fallback store:', e)
  }

  return NextResponse.json({
    featureFlags: mockStore.featureFlags,
    maskedApiKeys: mockStore.maskedApiKeys,
    antiDdosThreshold: 100,
    updatedAt: new Date().toISOString(),
  })
}

export async function PATCH(request: NextRequest) {
  if (!auth(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  let body: {
    featureFlags?: Record<string, boolean>
    apiKey?: { name: string; value: string }
    antiDdosThreshold?: number
  }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  try {
    const isDbConfigured = process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('placeholder')
    if (isDbConfigured) {
      const config = await prisma.systemConfig.findFirst()
      if (config) {
        const updates: Record<string, unknown> = {}
        if (body.featureFlags) updates.featureFlags = { ...(config.featureFlags as object), ...body.featureFlags }
        if (body.apiKey)
          updates.encryptedApiKeys = {
            ...(config.encryptedApiKeys as object),
            [body.apiKey.name]: encryptSecret(body.apiKey.value),
          }
        if (body.antiDdosThreshold !== undefined) updates.antiDdosThreshold = body.antiDdosThreshold
        const updated = await prisma.systemConfig.update({ where: { id: config.id }, data: updates })
        clearKeyCache()
        return NextResponse.json({ success: true, updatedAt: updated.updatedAt })
      }
    }
  } catch (e) {
    console.warn('[Config PATCH] Using fallback store:', e)
  }

  if (body.featureFlags) {
    mockStore.featureFlags = { ...mockStore.featureFlags, ...body.featureFlags }
  }
  if (body.apiKey) {
    mockStore.maskedApiKeys[body.apiKey.name] = '***' + body.apiKey.value.substring(Math.max(0, body.apiKey.value.length - 4))
  }
  return NextResponse.json({ success: true, updatedAt: new Date().toISOString() })
}
