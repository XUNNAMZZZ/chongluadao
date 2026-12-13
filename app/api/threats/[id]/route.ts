import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { mockStore } from '@/lib/mock-store'
import { dbEventToThreat, isDatabaseConfigured } from '@/lib/threat-ingestor'

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  if (isDatabaseConfigured()) {
    try {
      const threat = await prisma.liveThreatEvent.findUnique({ where: { id } })
      if (!threat) {
        return NextResponse.json({ error: 'Không tìm thấy chỉ số đe dọa' }, { status: 404 })
      }
      const linked = Array.isArray(threat.linkedIndicators) ? (threat.linkedIndicators as string[]) : []
      const relatedIndicators = await prisma.verifiedIndicator.findMany({
        where: { OR: [{ value: { contains: threat.indicator } }, ...linked.map((v) => ({ value: v }))] },
        take: 10,
      })
      return NextResponse.json({ ...dbEventToThreat(threat), relatedIndicators })
    } catch (e) {
      console.warn('[ThreatDetail] DB error, checking memory store:', e)
    }
  }

  const threat = mockStore.threats.find((t) => t.id === id)
  if (!threat) {
    return NextResponse.json({ error: 'Không tìm thấy chỉ số đe dọa' }, { status: 404 })
  }

  const relatedIndicators = mockStore.verifiedBlacklist
    .filter((b) => b.value.toLowerCase().includes(threat.indicator.toLowerCase()))
    .map((b, i) => ({
      id: `rel-${i}`,
      type: b.type,
      value: b.value,
      bankName: b.bank ?? null,
      accountHolder: b.holder ?? null,
      sourceTitle: b.note ?? null,
      sourceUrl: null,
    }))

  return NextResponse.json({
    ...threat,
    relatedIndicators,
  })
}
