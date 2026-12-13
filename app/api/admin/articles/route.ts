import { NextRequest, NextResponse } from 'next/server'
import { verifySessionCookie } from '@/lib/security'
import prisma from '@/lib/prisma'
import { mockStore, type MockArticle } from '@/lib/mock-store'

function auth(req: NextRequest) {
  const c = req.cookies.get('admin_session')?.value
  return c ? verifySessionCookie(c) : null
}

export async function GET(request: NextRequest) {
  if (!auth(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { searchParams } = request.nextUrl
  const status = searchParams.get('status') || undefined
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
  const limit = Math.min(50, parseInt(searchParams.get('limit') || '20'))

  try {
    const isDbConfigured = process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('placeholder')
    if (isDbConfigured) {
      const [articles, total] = await Promise.all([
        prisma.scamArticle.findMany({
          where: status ? { status } : undefined,
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * limit,
          take: limit,
        }),
        prisma.scamArticle.count({ where: status ? { status } : undefined }),
      ])
      return NextResponse.json({ articles, pagination: { page, limit, total } })
    }
  } catch (e) {
    console.warn('[AdminArticles] Using fallback store:', e)
  }

  // Fallback to mock store
  let filtered = mockStore.articles
  if (status) {
    filtered = filtered.filter((a) => a.status === status)
  }
  const total = filtered.length
  const paginated = filtered.slice((page - 1) * limit, page * limit)
  return NextResponse.json({ articles: paginated, pagination: { page, limit, total } })
}

export async function POST(request: NextRequest) {
  if (!auth(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  let body: { title?: string; summary?: string; content?: string; category?: string; imageBase64?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }
  const { title, summary, content, category } = body
  if (!title || !summary || !content) return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })

  const slug = `${Date.now()}-${title.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').substring(0, 50)}`

  try {
    const isDbConfigured = process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('placeholder')
    if (isDbConfigured) {
      const article = await prisma.scamArticle.create({
        data: {
          title,
          slug,
          summary,
          content,
          category: category || 'GENERAL',
          isOfficialAdmin: true,
          aiReviewed: true,
          status: 'PUBLISHED',
          authorName: 'Lá Chắn Số Admin',
        },
      })
      return NextResponse.json({ success: true, article })
    }
  } catch (e) {
    console.warn('[AdminArticles POST] Using fallback store:', e)
  }

  const newArticle: MockArticle = {
    id: `art-${Date.now()}`,
    title,
    slug,
    summary,
    content,
    category: category || 'GENERAL',
    isOfficialAdmin: true,
    aiReviewed: true,
    aiReviewNote: 'Đã xuất bản bởi Ban Quản trị',
    aiConfidence: 100,
    status: 'PUBLISHED',
    authorName: 'Lá Chắn Số Admin',
    createdAt: new Date().toISOString(),
  }
  mockStore.articles.unshift(newArticle)
  return NextResponse.json({ success: true, article: newArticle })
}
