import { NextRequest, NextResponse } from 'next/server'
import { verifySessionCookie } from '@/lib/security'
import prisma from '@/lib/prisma'
import { mockStore } from '@/lib/mock-store'

export async function GET(request: NextRequest) {
  const cookie = request.cookies.get('admin_session')?.value
  if (!cookie) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const session = verifySessionCookie(cookie)
  if (!session) return NextResponse.json({ error: 'Phiên làm việc hết hạn' }, { status: 401 })

  try {
    const isDbConfigured = process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('placeholder')
    if (isDbConfigured) {
      const admin = await prisma.adminAccount.findUnique({
        where: { id: session.adminId },
        select: { id: true, username: true, recoveryEmail: true, lastLoginAt: true },
      })
      if (admin) {
        const device = await prisma.adminDevice.findFirst({
          where: { adminId: admin.id, deviceHash: session.deviceHash },
        })
        return NextResponse.json({
          ...admin,
          isTrusted: device?.isTrusted ?? true,
          deviceHash: session.deviceHash,
        })
      }
    }
  } catch (e) {
    console.warn('[AdminMe] Prisma error, using fallback store:', e)
  }

  // Fallback to mock store
  return NextResponse.json({
    id: mockStore.admin.id,
    username: mockStore.admin.username,
    recoveryEmail: mockStore.admin.recoveryEmail,
    isTrusted: true,
    deviceHash: session.deviceHash,
    lastLoginAt: mockStore.admin.lastLoginAt,
  })
}
