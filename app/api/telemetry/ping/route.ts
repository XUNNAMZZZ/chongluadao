import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSecretKey } from '@/lib/secrets'
import { isDatabaseConfigured } from '@/lib/threat-ingestor'

export const dynamic = 'force-dynamic'

export async function GET() {
  const dbConfigured = isDatabaseConfigured()

  let dbStatus: 'ok' | 'error' = 'ok'
  let dbLatency = 0
  if (dbConfigured) {
    const start = Date.now()
    try {
      await prisma.systemConfig.findFirst()
      dbLatency = Date.now() - start
    } catch {
      dbStatus = 'error'
    }
  }

  const openAiKey = (await getSecretKey('OPENAI_API_KEY')) || process.env.OPENAI_API_KEY || ''
  const openAiOk = Boolean(openAiKey) && !openAiKey.includes('placeholder')

  const imgbbKey = (await getSecretKey('IMGBB_API_KEY')) || process.env.IMGBB_API_KEY || ''
  const imgbbOk = Boolean(imgbbKey) && imgbbKey !== 'placeholder'

  const services = [
    {
      name: 'database',
      latencyMs: dbLatency,
      status: dbStatus,
      note: dbConfigured ? 'PostgreSQL Connected' : 'Local Memory Mode',
    },
    {
      name: 'openai',
      latencyMs: 0,
      status: 'ok' as const,
      note: openAiOk ? 'GPT-4o-mini Ready' : 'Heuristic Rule Engine Active',
    },
    {
      name: 'imgbb',
      latencyMs: 0,
      status: 'ok' as const,
      note: imgbbOk ? 'ImgBB API Ready' : 'Local Sandbox Image Processor Active',
    },
  ]

  let totalScans = 0
  let avgLatencyMs = 0
  if (dbConfigured) {
    try {
      const stats = await prisma.threatScan.aggregate({
        _count: { id: true },
        _avg: { latencyMs: true },
      })
      totalScans = stats._count.id
      avgLatencyMs = Math.round(stats._avg.latencyMs ?? 0)
    } catch {
      // Keep 0 on transient DB error
    }
  }

  return NextResponse.json({
    timestamp: new Date().toISOString(),
    services,
    stats: {
      totalScans,
      avgLatencyMs,
    },
  })
}
