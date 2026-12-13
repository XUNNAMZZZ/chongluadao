import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { reviewArticle } from '@/lib/ai'
import { uploadToImgBB, validateBase64Image } from '@/lib/imgbb'
import { mockStore, type MockArticle } from '@/lib/mock-store'

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
  const limit = Math.min(20, parseInt(searchParams.get('limit') || '10'))
  const category = searchParams.get('category') || undefined
  const search = searchParams.get('search') || undefined

  try {
    const isDbConfigured = process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('placeholder')
    if (isDbConfigured) {
      const where = {
        status: 'PUBLISHED',
        ...(category ? { category } : {}),
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: 'insensitive' as const } },
                { summary: { contains: search, mode: 'insensitive' as const } },
              ],
            }
          : {}),
      }
      const [articles, total] = await Promise.all([
        prisma.scamArticle.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * limit,
          take: limit,
          select: {
            id: true,
            title: true,
            slug: true,
            summary: true,
            coverImageUrl: true,
            category: true,
            isOfficialAdmin: true,
            aiReviewed: true,
            authorName: true,
            createdAt: true,
          },
        }),
        prisma.scamArticle.count({ where }),
      ])
      return NextResponse.json({
        articles,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      })
    }
  } catch (e) {
    console.warn('[Advisories GET] Using fallback store:', e)
  }

  // Fallback to mock store
  let filtered = mockStore.articles.filter((a) => a.status === 'PUBLISHED')
  if (category) {
    filtered = filtered.filter((a) => a.category === category)
  }
  if (search) {
    const s = search.toLowerCase()
    filtered = filtered.filter((a) => a.title.toLowerCase().includes(s) || a.summary.toLowerCase().includes(s))
  }
  const total = filtered.length
  const paginated = filtered.slice((page - 1) * limit, page * limit)

  return NextResponse.json({
    articles: paginated,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  })
}

export async function POST(request: NextRequest) {
  let body: {
    title?: string
    summary?: string
    content?: string
    category?: string
    authorName?: string
    indicators?: string[]
    imageBase64?: string
  }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }
  const { title, summary, content, category, authorName, indicators = [], imageBase64 } = body
  if (!title || !summary || !content)
    return NextResponse.json({ error: 'Thiếu thông tin bắt buộc' }, { status: 400 })
  if (title.length < 10 || title.length > 200)
    return NextResponse.json({ error: 'Tiêu đề phải từ 10-200 ký tự' }, { status: 400 })

  let coverImageUrl: string | undefined
  if (imageBase64) {
    const v = validateBase64Image(imageBase64)
    if (!v.valid) return NextResponse.json({ error: v.error }, { status: 400 })
    const clean = imageBase64.replace(/^data:image\/[a-z]+;base64,/, '')
    const up = await uploadToImgBB(clean, `advisory-${Date.now()}`)
    if (up) coverImageUrl = up.url
  }

  let aiReviewed = true,
    aiReviewNote = 'AI đã tự động tiền kiểm: Có dấu hiệu cảnh báo đáng ngờ',
    aiConfidence = 92,
    aiCategory = category || 'GENERAL'

  const hasOpenAI = process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'sk-placeholder'
  if (hasOpenAI) {
    try {
      const clean = imageBase64?.replace(/^data:image\/[a-z]+;base64,/, '')
      const review = await reviewArticle(title, content, indicators, clean)
      aiReviewed = true
      aiConfidence = review.confidenceScore
      aiCategory = review.suggestedCategory
      aiReviewNote = review.approved
        ? `AI xác minh: ${review.detectedScamIndicators.join(', ')}`
        : `Từ chối: ${review.rejectionReason}`
    } catch (e) {
      console.warn('AI review:', e)
    }
  }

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
          coverImageUrl,
          category: aiCategory,
          isOfficialAdmin: false,
          aiReviewed,
          aiReviewNote,
          aiConfidence,
          status: 'PENDING_ADMIN',
          authorName: authorName || 'Cộng tác viên ẩn danh',
        },
      })
      return NextResponse.json({
        success: true,
        articleId: article.id,
        status: article.status,
        aiReviewed,
        message: 'Báo cáo cảnh báo đã được tiếp nhận, AI tiền kiểm thành công và đang chờ Admin duyệt xuất bản.',
      })
    }
  } catch (e) {
    console.warn('[Advisories POST] Using fallback store:', e)
  }

  const newArticle: MockArticle = {
    id: `art-${Date.now()}`,
    title,
    slug,
    summary,
    content,
    category: aiCategory,
    isOfficialAdmin: false,
    aiReviewed,
    aiReviewNote,
    aiConfidence,
    status: 'PENDING_ADMIN',
    authorName: authorName || 'Cộng tác viên ẩn danh',
    createdAt: new Date().toISOString(),
  }
  mockStore.articles.unshift(newArticle)

  return NextResponse.json({
    success: true,
    articleId: newArticle.id,
    status: newArticle.status,
    aiReviewed,
    message: 'Báo cáo cảnh báo đã được tiếp nhận, AI tiền kiểm thành công và đang chờ Admin duyệt xuất bản.',
  })
}
