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
  let body: { action?: 'approve' | 'reject' }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }
  const { action } = body
  if (!action) return NextResponse.json({ error: 'Action required' }, { status: 400 })

  const newStatus = action === 'approve' ? 'PUBLISHED' : 'REJECTED'

  try {
    const isDbConfigured = process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('placeholder')
    if (isDbConfigured) {
      const article = await prisma.scamArticle.update({
        where: { id },
        data: { status: newStatus },
      })
      return NextResponse.json({ success: true, article })
    }
  } catch (e) {
    console.warn('[Approve] Using fallback store:', e)
  }

  const art = mockStore.articles.find((a) => a.id === id)
  if (art) {
    art.status = newStatus as 'PUBLISHED' | 'REJECTED'
  }
  return NextResponse.json({ success: true, article: art })
}
