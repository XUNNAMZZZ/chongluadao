import { NextRequest, NextResponse } from 'next/server'
import { verifySessionCookie, logSecurityEvent } from '@/lib/security'
import prisma from '@/lib/prisma'
import { getClientIP } from '@/lib/waf'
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
      const list = await prisma.blockedIp.findMany({ orderBy: { createdAt: 'desc' } })
      return NextResponse.json({ blockedIps: list })
    }
  } catch (error) {
    console.warn('[GetBlockedIps] Using fallback store:', error)
  }

  return NextResponse.json({ blockedIps: mockStore.blockedIps })
}

export async function POST(request: NextRequest) {
  const session = auth(request)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const callerIp = getClientIP(request.headers)
  let body: { ipAddress?: string; reason?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { ipAddress, reason } = body
  if (!ipAddress || ipAddress.trim().length < 7) {
    return NextResponse.json({ error: 'Địa chỉ IP không hợp lệ' }, { status: 400 })
  }

  try {
    const isDbConfigured = process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('placeholder')
    if (isDbConfigured) {
      const blocked = await prisma.blockedIp.upsert({
        where: { ipAddress: ipAddress.trim() },
        update: {
          reason: reason || 'Khóa thủ công bởi Admin',
          isActive: true,
          blockedBy: session.username,
          createdAt: new Date(),
        },
        create: {
          ipAddress: ipAddress.trim(),
          reason: reason || 'Khóa thủ công bởi Admin',
          isActive: true,
          blockedBy: session.username,
        },
      })

      await logSecurityEvent('ADMIN_BLOCK_IP', 'WARNING', callerIp, {
        blockedIp: ipAddress.trim(),
        reason: reason || 'Khóa thủ công',
        by: session.username,
      })

      return NextResponse.json({ success: true, blocked })
    }
  } catch (error) {
    console.warn('[BlockIP POST] Using fallback store:', error)
  }

  const existing = mockStore.blockedIps.find((b) => b.ipAddress === ipAddress.trim())
  if (existing) {
    existing.isActive = true
    existing.reason = reason || existing.reason
    return NextResponse.json({ success: true, blocked: existing })
  }

  const newBlock = {
    id: `blk-${Date.now()}`,
    ipAddress: ipAddress.trim(),
    reason: reason || 'Khóa thủ công bởi Admin',
    blockedBy: session.username,
    isActive: true,
    createdAt: new Date().toISOString(),
  }
  mockStore.blockedIps.unshift(newBlock)
  return NextResponse.json({ success: true, blocked: newBlock })
}

export async function PATCH(request: NextRequest) {
  const session = auth(request)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: { id?: string; isActive?: boolean }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { id, isActive } = body
  if (!id) return NextResponse.json({ error: 'Thiếu ID' }, { status: 400 })

  try {
    const isDbConfigured = process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('placeholder')
    if (isDbConfigured) {
      const updated = await prisma.blockedIp.update({
        where: { id },
        data: { isActive: isActive ?? false },
      })
      return NextResponse.json({ success: true, updated })
    }
  } catch (error) {
    console.warn('[ToggleBlockIP] Using fallback store:', error)
  }

  const item = mockStore.blockedIps.find((b) => b.id === id)
  if (item) {
    item.isActive = isActive ?? !item.isActive
  }
  return NextResponse.json({ success: true, updated: item })
}
