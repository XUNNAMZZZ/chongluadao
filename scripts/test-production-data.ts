// scripts/test-production-data.ts
// Verifies zero fabricated/example data in mockStore, source files, and live API responses.

import fs from 'node:fs'
import path from 'node:path'
import { mockStore } from '../lib/mock-store'

interface CaseResult {
  name: string
  pass: boolean
  detail: string
}

const FABRICATED_PATTERNS = [
  /103\.145/,
  /185\.220\.101/,
  /AS136188/,
  /Bavet/,
  /vneid-boconga/,
  /vietcombank-xacminh/,
  /momo-hoan-tien/,
  /9876543210123456/,
  /NGUYEN VAN/,
  /0901234567/,
  /fallback-/,
  /att-1/,
]

const IPV4_REGEX = /^(?:\d{1,3}\.){3}\d{1,3}$/
const ALLOWED_FEEDS = new Set(['OPENPHISH', 'URLHAUS', 'USER_SCAN'])

function walkSourceFiles(dir: string, acc: string[] = []): string[] {
  if (!fs.existsSync(dir)) return acc
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      walkSourceFiles(full, acc)
    } else if (
      (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) &&
      entry.name !== 'brand-taxonomy.ts'
    ) {
      acc.push(full)
    }
  }
  return acc
}

async function run() {
  const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:3000'
  const results: CaseResult[] = []

  // 1. Fresh mockStore arrays must all be empty
  const emptyCounts = {
    articles: mockStore.articles.length,
    blockedIps: mockStore.blockedIps.length,
    securityLogs: mockStore.securityLogs.length,
    devices: mockStore.devices.length,
    verifiedBlacklist: mockStore.verifiedBlacklist.length,
  }
  const allEmpty = Object.values(emptyCounts).every((n) => n === 0)
  results.push({
    name: '1. Fresh mockStore starts empty (zero hardcoded sample records)',
    pass: allEmpty,
    detail: JSON.stringify(emptyCounts),
  })

  // 2. Source scan across app/, components/, lib/ (excluding brand-taxonomy.ts)
  const root = process.cwd()
  const files = [
    ...walkSourceFiles(path.join(root, 'app')),
    ...walkSourceFiles(path.join(root, 'components')),
    ...walkSourceFiles(path.join(root, 'lib')),
  ]
  const hits: string[] = []
  for (const f of files) {
    const content = fs.readFileSync(f, 'utf8')
    for (const pat of FABRICATED_PATTERNS) {
      if (pat.test(content)) {
        hits.push(`${path.relative(root, f)} matched ${pat}`)
      }
    }
  }
  results.push({
    name: '2. Zero fabricated tokens in app/, components/, lib/',
    pass: hits.length === 0,
    detail: hits.length === 0 ? `Scanned ${files.length} files, 0 matches` : hits.join('; '),
  })

  // 3. GET /api/threats/live?refresh=true
  try {
    const res = await fetch(`${baseUrl}/api/threats/live?refresh=true`)
    const data = (await res.json()) as {
      threats: Array<{ sourceFeed?: string; serverIp?: string | null }>
      pagination: { total: number }
      kpi: { today: number; thisWeek: number; thisMonth: number; allTime: number }
    }
    const threats = data.threats || []
    const validFeeds = threats.length > 0 && threats.every((t) => Boolean(t.sourceFeed && ALLOWED_FEEDS.has(t.sourceFeed)))
    const validIps = threats.every((t) => t.serverIp === null || t.serverIp === undefined || IPV4_REGEX.test(t.serverIp))
    const resolvedIpCount = threats.filter((t) => Boolean(t.serverIp)).length
    const kpiExact = data.kpi?.allTime === data.pagination?.total && data.kpi?.allTime !== 142180
    results.push({
      name: '3. /api/threats/live returns genuine feeds, valid/null IPv4s, and exact KPIs',
      pass: res.status === 200 && validFeeds && validIps && kpiExact,
      detail: `HTTP=${res.status}, count=${threats.length}, resolvedIps=${resolvedIpCount}, kpi.allTime=${data.kpi?.allTime}, pagination.total=${data.pagination?.total}`,
    })
  } catch (err) {
    results.push({
      name: '3. /api/threats/live returns genuine feeds, valid/null IPv4s, and exact KPIs',
      pass: false,
      detail: String(err),
    })
  }

  // 4. GET /api/telemetry/ping
  try {
    const res = await fetch(`${baseUrl}/api/telemetry/ping`)
    const data = (await res.json()) as { stats?: { totalScans?: number; avgLatencyMs?: number } }
    const totalScans = data.stats?.totalScans
    const pass = res.status === 200 && typeof totalScans === 'number' && totalScans >= 0 && totalScans !== 1420
    results.push({
      name: '4. /api/telemetry/ping reports genuine scan count (not hardcoded 1420)',
      pass,
      detail: `HTTP=${res.status}, totalScans=${totalScans}, avgLatencyMs=${data.stats?.avgLatencyMs}`,
    })
  } catch (err) {
    results.push({
      name: '4. /api/telemetry/ping reports genuine scan count (not hardcoded 1420)',
      pass: false,
      detail: String(err),
    })
  }

  // 5. GET /api/advisories
  try {
    const res = await fetch(`${baseUrl}/api/advisories`)
    const data = (await res.json()) as { articles?: unknown[] }
    const pass = res.status === 200 && Array.isArray(data.articles)
    results.push({
      name: '5. /api/advisories returns valid articles array',
      pass,
      detail: `HTTP=${res.status}, articles=${Array.isArray(data.articles) ? data.articles.length : 'invalid'}`,
    })
  } catch (err) {
    results.push({
      name: '5. /api/advisories returns valid articles array',
      pass: false,
      detail: String(err),
    })
  }

  // 6. GET /api/threats/does-not-exist -> 404
  try {
    const res = await fetch(`${baseUrl}/api/threats/does-not-exist`)
    results.push({
      name: '6. /api/threats/does-not-exist returns 404 (no fallback threat)',
      pass: res.status === 404,
      detail: `HTTP=${res.status}`,
    })
  } catch (err) {
    results.push({
      name: '6. /api/threats/does-not-exist returns 404 (no fallback threat)',
      pass: false,
      detail: String(err),
    })
  }

  console.log('================================================================')
  console.log('PRODUCTION DATA PURITY & LIVE EXTRACTION TEST SUITE')
  console.log('================================================================')
  for (const r of results) {
    console.log(`${r.pass ? 'PASS' : 'FAIL'} | ${r.name} (${r.detail})`)
  }
  const passed = results.filter((r) => r.pass).length
  console.log('----------------------------------------------------------------')
  console.log(`TOTAL: ${passed}/${results.length} PASSED`)
  if (passed !== results.length) {
    process.exit(1)
  }
}

run().catch((err) => {
  console.error('Fatal error:', err)
  process.exit(1)
})
