import { NextRequest, NextResponse } from 'next/server'
import { verifySessionCookie } from '@/lib/security'
import prisma from '@/lib/prisma'
import { mockStore } from '@/lib/mock-store'

function auth(req: NextRequest) {
  const c = req.cookies.get('admin_session')?.value
  return c ? verifySessionCookie(c) : null
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!auth(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params

  try {
    const isDbConfigured = process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('placeholder')
    if (isDbConfigured) {
      const device = await prisma.adminDevice.update({
        where: { id },
        data: { isActive: false, isTrusted: false },
      })
      return NextResponse.json({ success: true, device })
    }
  } catch (e) {
    console.warn('[Revoke] Using fallback store:', e)
  }

  const dev = mockStore.devices.find((d) => d.id === id)
  if (dev) {
    dev.isActive = false
    dev.isTrusted = false
  }
  return NextResponse.json({ success: true, device: dev })
}
