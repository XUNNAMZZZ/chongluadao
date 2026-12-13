import { NextRequest, NextResponse } from 'next/server'
import { verifySessionCookie } from '@/lib/security'
import prisma from '@/lib/prisma'
import { detectAnomalies } from '@/lib/anomaly-detector'
import { mockStore } from '@/lib/mock-store'
import { isDatabaseConfigured } from '@/lib/threat-ingestor'

function auth(req: NextRequest) {
  const c = req.cookies.get('admin_session')?.value
  return c ? verifySessionCookie(c) : null
}

export async function GET(request: NextRequest) {
  if (!auth(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = request.nextUrl
  const rawSeverity = searchParams.get('severity') || undefined
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
  const limit = Math.min(100, parseInt(searchParams.get('limit') || '50'))

  let severityFilter: string | { in: string[] } | undefined = undefined
  if (rawSeverity === 'CRITICAL_ATTACK' || rawSeverity === 'CRITICAL') {
    severityFilter = { in: ['CRITICAL', 'CRITICAL_ATTACK'] }
  } else if (rawSeverity) {
    severityFilter = rawSeverity
  }

  try {
    if (isDatabaseConfigured()) {
      const [logs, total, anomalyResult] = await Promise.all([
        prisma.securityLog.findMany({
          where: severityFilter ? { severity: severityFilter } : undefined,
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * limit,
          take: limit,
        }),
        prisma.securityLog.count({
          where: severityFilter ? { severity: severityFilter } : undefined,
        }),
        detectAnomalies(),
      ])

      return NextResponse.json({
        logs,
        pagination: { page, limit, total },
        anomalyDetection: anomalyResult,
      })
    }
  } catch (error) {
    console.warn('[SecurityLogs] Using fallback store:', error)
  }

  // Fallback computes strictly from real in-memory securityLogs
  let filtered = mockStore.securityLogs
  if (rawSeverity) {
    filtered = filtered.filter((l) =>
      rawSeverity === 'CRITICAL_ATTACK'
        ? l.severity === 'CRITICAL' || l.severity === 'CRITICAL_ATTACK'
        : l.severity === rawSeverity
    )
  }
  const total = filtered.length
  const paginated = filtered.slice((page - 1) * limit, page * limit)

  const oneHourAgo = Date.now() - 3_600_000
  const recentLogs = mockStore.securityLogs.filter((l) => new Date(l.createdAt).getTime() >= oneHourAgo)
  const failedLogins1h = recentLogs.filter((l) => l.eventType.includes('LOGIN_FAIL')).length
  const wafBlocks1h = recentLogs.filter((l) => l.eventType.includes('WAF')).length
  const rateLimits1h = recentLogs.filter((l) => l.eventType.includes('RATE')).length

  return NextResponse.json({
    logs: paginated,
    pagination: { page, limit, total },
    anomalyDetection: {
      threatLevel: wafBlocks1h >= 5 || failedLogins1h >= 5 ? 'ELEVATED' : 'NORMAL',
      activeAnomalies: [],
      stats: {
        failedLogins1h,
        wafBlocks1h,
        rateLimits1h,
        totalEvents1h: recentLogs.length,
      },
    },
  })
}
