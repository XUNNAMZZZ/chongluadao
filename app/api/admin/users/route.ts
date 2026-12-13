import { NextRequest, NextResponse } from 'next/server'
import { verifySessionCookie } from '@/lib/security'
import prisma from '@/lib/prisma'
import { mockStore } from '@/lib/mock-store'
import { isDatabaseConfigured } from '@/lib/threat-ingestor'

function auth(req: NextRequest) {
  const c = req.cookies.get('admin_session')?.value
  return c ? verifySessionCookie(c) : null
}

interface ArticleSummaryRow {
  authorName: string | null
  status: string
  createdAt: Date | string
  isOfficialAdmin: boolean
}

function aggregateContributors(articles: ArticleSummaryRow[]) {
  const contributorMap = new Map<
    string,
    {
      name: string
      totalSubmissions: number
      published: number
      pending: number
      rejected: number
      isAdmin: boolean
      lastActive: Date
    }
  >()

  for (const art of articles) {
    const name = art.authorName || 'Ẩn danh'
    const createdDate = art.createdAt instanceof Date ? art.createdAt : new Date(art.createdAt)
    const existing = contributorMap.get(name) || {
      name,
      totalSubmissions: 0,
      published: 0,
      pending: 0,
      rejected: 0,
      isAdmin: art.isOfficialAdmin,
      lastActive: createdDate,
    }

    existing.totalSubmissions++
    if (art.status === 'PUBLISHED') existing.published++
    else if (art.status === 'PENDING_ADMIN') existing.pending++
    else if (art.status === 'REJECTED') existing.rejected++

    if (createdDate > existing.lastActive) existing.lastActive = createdDate
    contributorMap.set(name, existing)
  }

  return Array.from(contributorMap.values()).sort((a, b) => b.totalSubmissions - a.totalSubmissions)
}

export async function GET(request: NextRequest) {
  if (!auth(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    if (isDatabaseConfigured()) {
      const [articles, blockedIps] = await Promise.all([
        prisma.scamArticle.findMany({
          select: {
            authorName: true,
            status: true,
            createdAt: true,
            isOfficialAdmin: true,
          },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.blockedIp.findMany({
          orderBy: { createdAt: 'desc' },
        }),
      ])

      const contributors = aggregateContributors(articles)

      return NextResponse.json({
        contributors,
        blockedIps,
        stats: {
          totalContributors: contributors.length,
          totalReports: articles.length,
          totalBlockedIps: blockedIps.filter((b) => b.isActive).length,
        },
      })
    }
  } catch (error) {
    console.warn('[AdminUsers] Using fallback store:', error)
  }

  // Fallback computes strictly from real in-memory articles (zero hardcoded mock contributors)
  const contributors = aggregateContributors(mockStore.articles)

  return NextResponse.json({
    contributors,
    blockedIps: mockStore.blockedIps,
    stats: {
      totalContributors: contributors.length,
      totalReports: mockStore.articles.length,
      totalBlockedIps: mockStore.blockedIps.filter((b) => b.isActive).length,
    },
  })
}
