// lib/security.ts
import { sha256 } from './hash'
import prisma from './prisma'
import type { Prisma } from '@prisma/client'

export interface AdminSession {
  adminId: string
  username: string
  deviceHash: string
  createdAt: number
}

export function createSessionCookie(session: AdminSession): string {
  const secret = process.env.ADMIN_SESSION_SECRET || 'placeholder-secret'
  const payload = JSON.stringify(session)
  const signature = sha256(payload + secret)
  return Buffer.from(payload).toString('base64') + '.' + signature
}

export function verifySessionCookie(cookie: string): AdminSession | null {
  try {
    const secret = process.env.ADMIN_SESSION_SECRET || 'placeholder-secret'
    const dotIdx = cookie.lastIndexOf('.')
    if (dotIdx === -1) return null
    const payloadB64 = cookie.substring(0, dotIdx)
    const signature = cookie.substring(dotIdx + 1)
    const payload = Buffer.from(payloadB64, 'base64').toString('utf8')
    if (sha256(payload + secret) !== signature) return null
    const session = JSON.parse(payload) as AdminSession
    if (Date.now() - session.createdAt > 24 * 60 * 60 * 1000) return null
    return session
  } catch {
    return null
  }
}

export function parseDeviceName(ua: string): string {
  if (ua.includes('iPhone')) return 'iPhone'
  if (ua.includes('iPad')) return 'iPad'
  if (ua.includes('Android')) return 'Android Device'
  if (ua.includes('Windows')) return 'Windows PC'
  if (ua.includes('Mac')) return 'Mac'
  if (ua.includes('Linux')) return 'Linux'
  return 'Unknown Device'
}

export async function logSecurityEvent(
  eventType: string,
  severity: 'INFO' | 'WARNING' | 'CRITICAL',
  ipAddress?: string,
  details?: Record<string, unknown>
) {
  try {
    await prisma.securityLog.create({
      data: { severity, eventType, ipAddress: ipAddress ?? null, details: (details ?? {}) as Prisma.JsonObject },
    })
  } catch (err) {
    console.error('[SecurityLog] Failed:', err)
  }
}
