import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { mockStore } from '@/lib/mock-store'

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')?.trim()
  if (!q || q.length < 3) return NextResponse.json({ error: 'Nhập ít nhất 3 ký tự' }, { status: 400 })

  try {
    const isDbConfigured = process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('placeholder')
    if (isDbConfigured) {
      const [indicators, articles] = await Promise.all([
        prisma.verifiedIndicator.findMany({
          where: { OR: [{ value: { contains: q } }, { accountHolder: { contains: q, mode: 'insensitive' } }] },
          take: 10,
        }),
        prisma.scamArticle.findMany({
          where: {
            status: 'PUBLISHED',
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { summary: { contains: q, mode: 'insensitive' } },
            ],
          },
          take: 5,
          select: { id: true, title: true, slug: true, category: true, createdAt: true },
        }),
      ])
      return NextResponse.json({ indicators, articles, found: indicators.length > 0 || articles.length > 0 })
    }
  } catch (e) {
    console.warn('[Lookup] Using fallback store:', e)
  }

  const indicators = mockStore.verifiedBlacklist
    .filter((b) => b.value.includes(q) || (b.holder && b.holder.toLowerCase().includes(q.toLowerCase())))
    .map((b, i) => ({
      id: `ind-${i}`,
      type: b.type,
      value: b.value,
      bankName: b.bank || 'N/A',
      accountHolder: b.holder || 'N/A',
      scamCategory: 'BANKING_FRAUD',
      sourceTitle: b.note ?? null,
      sourceUrl: null,
    }))

  const articles = mockStore.articles
    .filter(
      (a) =>
        a.status === 'PUBLISHED' &&
        (a.title.toLowerCase().includes(q.toLowerCase()) || a.summary.toLowerCase().includes(q.toLowerCase()))
    )
    .map((a) => ({
      id: a.id,
      title: a.title,
      slug: a.slug,
      category: a.category,
      createdAt: a.createdAt,
    }))

  return NextResponse.json({
    indicators,
    articles,
    found: indicators.length > 0 || articles.length > 0,
  })
}
