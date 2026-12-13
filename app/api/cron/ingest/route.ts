import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { generateWeeklyInsight } from '@/lib/ai'
import { ingestLiveThreats, isDatabaseConfigured } from '@/lib/threat-ingestor'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// Vercel Cron Job — runs on a schedule (configured in vercel.json)
// Ingests genuine live threats (OpenPhish + URLhaus + DNS/GeoIP), aggregates stats, and cleans expired records.
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  const cronSecret = process.env.CRON_SECRET || ''
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const results: Record<string, unknown> = {}

  // 0. Live Threat Intelligence Ingestion (real OpenPhish + URLhaus + real DNS & GeoIP)
  try {
    const fresh = await ingestLiveThreats(true)
    results.ingested = fresh.length
  } catch (e) {
    console.error('[Cron] Live threat ingestion failed:', e)
    results.ingested = 0
    results.ingestError = e instanceof Error ? e.message : 'Unknown'
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      dbMode: 'memory_only',
      ...results,
    })
  }

  // 1. Aggregate threat stats for weekly insight
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 86400000)
    const [totalThreats, newThreats] = await Promise.all([
      prisma.liveThreatEvent.count(),
      prisma.liveThreatEvent.count({ where: { detectedAt: { gte: sevenDaysAgo } } }),
    ])

    const brandEvents = await prisma.liveThreatEvent.findMany({
      where: { targetedBrand: { not: null } },
      select: { targetedBrand: true },
      take: 500,
    })
    const brandCount = new Map<string, number>()
    for (const e of brandEvents) {
      if (e.targetedBrand) brandCount.set(e.targetedBrand, (brandCount.get(e.targetedBrand) || 0) + 1)
    }
    const topBrands = [...brandCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([b]) => b)

    const tldEvents = await prisma.liveThreatEvent.findMany({
      where: { tld: { not: null } },
      select: { tld: true },
      take: 500,
    })
    const tldCount = new Map<string, number>()
    for (const e of tldEvents) {
      if (e.tld) tldCount.set(e.tld, (tldCount.get(e.tld) || 0) + 1)
    }
    const topTLDs = [...tldCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t]) => t)

    const hasOpenAI = process.env.OPENAI_API_KEY && !process.env.OPENAI_API_KEY.includes('placeholder')
    if (hasOpenAI && totalThreats > 0) {
      try {
        const insight = await generateWeeklyInsight({ totalThreats, newThreats, topBrands, topTLDs })
        results.weeklyInsight = insight
      } catch (e) {
        console.error('[Cron] Weekly insight generation failed:', e)
        results.weeklyInsightError = e instanceof Error ? e.message : 'Unknown'
      }
    }

    results.stats = { totalThreats, newThreats, topBrands, topTLDs }
  } catch (e) {
    console.error('[Cron] Stats aggregation failed:', e)
    results.statsError = e instanceof Error ? e.message : 'Unknown'
  }

  // 2. Expire old threat events (mark as EXPIRED after 30 days)
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000)
    const expired = await prisma.liveThreatEvent.updateMany({
      where: { status: 'ACTIVE', detectedAt: { lt: thirtyDaysAgo } },
      data: { status: 'EXPIRED' },
    })
    results.expiredThreats = expired.count
  } catch (e) {
    console.error('[Cron] Expire threats failed:', e)
    results.expireError = e instanceof Error ? e.message : 'Unknown'
  }

  // 3. Clean up old scan cache (older than 7 days)
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 86400000)
    const deleted = await prisma.threatScan.deleteMany({
      where: { createdAt: { lt: sevenDaysAgo } },
    })
    results.deletedScans = deleted.count
  } catch (e) {
    console.error('[Cron] Cache cleanup failed:', e)
    results.cacheCleanupError = e instanceof Error ? e.message : 'Unknown'
  }

  return NextResponse.json({
    success: true,
    timestamp: new Date().toISOString(),
    ...results,
  })
}
