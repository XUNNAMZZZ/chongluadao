import { NextRequest, NextResponse } from 'next/server'
import { verifySessionCookie } from '@/lib/security'
import prisma from '@/lib/prisma'
import { mockStore } from '@/lib/mock-store'

function auth(req: NextRequest) {
  const c = req.cookies.get('admin_session')?.value
  return c ? verifySessionCookie(c) : null
}

export async function GET(request: NextRequest) {
  const session = auth(request)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const isDbConfigured = process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('placeholder')
    if (isDbConfigured) {
      const devices = await prisma.adminDevice.findMany({
        where: { adminId: session.adminId },
        orderBy: { lastActiveAt: 'desc' },
      })
      return NextResponse.json({ devices })
    }
  } catch (e) {
    console.warn('[Devices] Using fallback store:', e)
  }

  return NextResponse.json({ devices: mockStore.devices })
}
