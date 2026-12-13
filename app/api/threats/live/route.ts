import { NextRequest, NextResponse, after } from 'next/server'
import prisma from '@/lib/prisma'
import { mockStore, MockThreat } from '@/lib/mock-store'
import {
  ingestLiveThreats,
  isIngestStale,
  getThreatSyncMeta,
  isDatabaseConfigured,
  dbEventToThreat,
} from '@/lib/threat-ingestor'
import { classifyThreatDomain, ThreatGroup } from '@/lib/brand-taxonomy'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10))
  const limit = Math.min(80, Math.max(1, parseInt(searchParams.get('limit') || '40', 10)))
  const brand = searchParams.get('brand') || undefined
  const groupParam = searchParams.get('group') as ThreatGroup | 'ALL' | null
  const status = searchParams.get('status') || undefined
  const tld = searchParams.get('tld') || undefined
  const refresh = searchParams.get('refresh') === 'true'

  const useDb = isDatabaseConfigured()
  let allThreats: MockThreat[] = []
  let kpi = { today: 0, thisWeek: 0, thisMonth: 0, allTime: 0 }

  if (useDb) {
    try {
      const existingCount = await prisma.liveThreatEvent.count()
      if (refresh || existingCount === 0) {
        await ingestLiveThreats(true)
      } else if (isIngestStale()) {
        after(async () => {
          try {
            await ingestLiveThreats(false)
          } catch (e) {
            console.error('[LiveThreats] Background sync error:', e)
          }
        })
      }

      const now = Date.now()
      const dayAgo = new Date(now - 86_400_000)
      const weekAgo = new Date(now - 7 * 86_400_000)
      const monthAgo = new Date(now - 30 * 86_400_000)

      const [rows, todayCount, weekCount, monthCount, allCount] = await Promise.all([
        prisma.liveThreatEvent.findMany({
          where: { status: { in: ['ACTIVE', 'BLOCKED'] } },
          orderBy: { detectedAt: 'desc' },
          take: 300,
        }),
        prisma.liveThreatEvent.count({ where: { detectedAt: { gte: dayAgo } } }),
        prisma.liveThreatEvent.count({ where: { detectedAt: { gte: weekAgo } } }),
        prisma.liveThreatEvent.count({ where: { detectedAt: { gte: monthAgo } } }),
        prisma.liveThreatEvent.count(),
      ])

      allThreats = rows.map((row) => dbEventToThreat(row))
      kpi = {
        today: todayCount,
        thisWeek: weekCount,
        thisMonth: monthCount,
        allTime: allCount,
      }
    } catch (err) {
      console.error('[LiveThreats] DB query failed, falling back to memory:', err)
    }
  }

  if (!useDb || allThreats.length === 0) {
    if (refresh || isIngestStale() || mockStore.threats.length === 0) {
      try {
        await ingestLiveThreats(refresh || mockStore.threats.length === 0)
      } catch (e) {
        console.warn('[LiveThreats] Auto-sync warning:', e)
      }
    }
    allThreats = mockStore.threats

    const now = Date.now()
    const dayAgo = now - 86_400_000
    const weekAgo = now - 7 * 86_400_000
    const monthAgo = now - 30 * 86_400_000

    let today = 0
    let thisWeek = 0
    let thisMonth = 0
    for (const t of allThreats) {
      const ts = new Date(t.detectedAt).getTime()
      if (Number.isNaN(ts)) continue
      if (ts >= dayAgo) today++
      if (ts >= weekAgo) thisWeek++
      if (ts >= monthAgo) thisMonth++
    }
    kpi = {
      today,
      thisWeek,
      thisMonth,
      allTime: allThreats.length,
    }
  }

  // Ensure every threat item carries an accurate 3-group classification
  const enrichedAll = allThreats.map((t) => {
    if (t.threatGroup && t.targetedBrand) return t
    const classified = classifyThreatDomain(t.indicator)
    return {
      ...t,
      threatGroup: t.threatGroup || classified.group,
      targetedBrand: t.targetedBrand || classified.label,
    }
  })

  // Compute the 3 distinct distributions (NEVER mixing Gambling into Impersonated Authorities)
  const gamblingMap = new Map<string, number>()
  const cloneMap = new Map<string, number>()
  const impersonatedMap = new Map<string, number>()
  const tldMap = new Map<string, number>()

  for (const t of enrichedAll) {
    if (t.tld) {
      tldMap.set(t.tld, (tldMap.get(t.tld) || 0) + 1)
    }
    const label = t.targetedBrand || 'Chưa xác định'
    if (t.threatGroup === 'GAMBLING_BRAND') {
      gamblingMap.set(label, (gamblingMap.get(label) || 0) + 1)
    } else if (t.threatGroup === 'CLONE_PLATFORM') {
      cloneMap.set(label, (cloneMap.get(label) || 0) + 1)
    } else {
      impersonatedMap.set(label, (impersonatedMap.get(label) || 0) + 1)
    }
  }

  const toSortedList = (map: Map<string, number>, maxItems = 8) =>
    [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, maxItems)
      .map(([brandName, count]) => ({ brand: brandName, count }))

  const gamblingDistribution = toSortedList(gamblingMap, 8)
  const cloneDistribution = toSortedList(cloneMap, 8)
  const impersonatedDistribution = toSortedList(impersonatedMap, 8)

  const tldDistribution = [...tldMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([tldName, count]) => ({ tld: tldName, count }))

  // Apply filters for the table view
  let filtered = enrichedAll
  if (groupParam && groupParam !== 'ALL') {
    filtered = filtered.filter((t) => t.threatGroup === groupParam)
  }
  if (brand && brand !== 'Tất cả') {
    filtered = filtered.filter((t) => t.targetedBrand?.toLowerCase().includes(brand.toLowerCase()))
  }
  if (status) {
    filtered = filtered.filter((t) => t.status === status)
  }
  if (tld) {
    filtered = filtered.filter((t) => t.tld === tld)
  }

  const total = filtered.length
  const paginated = filtered.slice((page - 1) * limit, page * limit)
  const syncMeta = getThreatSyncMeta()

  return NextResponse.json({
    threats: paginated,
    mapThreats: enrichedAll.slice(0, 45),
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    kpi,
    tldDistribution,
    gamblingDistribution,
    cloneDistribution,
    impersonatedDistribution,
    brandDistribution: impersonatedDistribution,
    categoryTotals: {
      gambling: enrichedAll.filter((t) => t.threatGroup === 'GAMBLING_BRAND').length,
      clone: enrichedAll.filter((t) => t.threatGroup === 'CLONE_PLATFORM').length,
      impersonated: enrichedAll.filter((t) => t.threatGroup === 'IMPERSONATED_AUTHORITY').length,
    },
    syncMeta,
  })
}
