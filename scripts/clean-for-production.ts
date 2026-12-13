// scripts/clean-for-production.ts
// Removes all test/sample operational rows from PostgreSQL while preserving AdminAccount and SystemConfig,
// and purges any leftover temporary .quarantine files before deploying to production.

import fs from 'node:fs/promises'
import path from 'node:path'
import prisma from '../lib/prisma'
import { getQuarantineDir } from '../lib/file-scanner'

async function cleanQuarantineFiles(): Promise<number> {
  const qDir = getQuarantineDir()
  let removed = 0
  try {
    const entries = await fs.readdir(qDir)
    for (const name of entries) {
      if (name.endsWith('.quarantine')) {
        await fs.rm(path.join(qDir, name), { force: true })
        removed++
      }
    }
  } catch {
    // Quarantine directory does not exist yet
  }
  return removed
}

async function main() {
  if (!process.argv.includes('--confirm')) {
    console.error('Cần truyền cờ --confirm để xác nhận xóa dữ liệu test trước khi deploy.')
    console.error('Ví dụ: npm run db:clean-prod')
    process.exit(1)
  }

  const dbUrl = process.env.DATABASE_URL || ''
  const isDbConfigured = Boolean(dbUrl) && !dbUrl.includes('placeholder')

  if (!isDbConfigured) {
    console.log('Bỏ qua dọn DB (chưa cấu hình DATABASE_URL)')
  } else {
    console.log('Đang dọn sạch toàn bộ dữ liệu test trong PostgreSQL (giữ lại AdminAccount & SystemConfig)...')
    const [
      liveThreatEvents,
      threatScans,
      scamArticles,
      verifiedIndicators,
      securityLogs,
      blockedIps,
      adminDevices,
      watchlistSubscribers,
    ] = await Promise.all([
      prisma.liveThreatEvent.deleteMany(),
      prisma.threatScan.deleteMany(),
      prisma.scamArticle.deleteMany(),
      prisma.verifiedIndicator.deleteMany(),
      prisma.securityLog.deleteMany(),
      prisma.blockedIp.deleteMany(),
      prisma.adminDevice.deleteMany(),
      prisma.watchlistSubscriber.deleteMany(),
    ])

    console.log('Kết quả xóa bản ghi:')
    console.log(`  - LiveThreatEvent: ${liveThreatEvents.count}`)
    console.log(`  - ThreatScan: ${threatScans.count}`)
    console.log(`  - ScamArticle: ${scamArticles.count}`)
    console.log(`  - VerifiedIndicator: ${verifiedIndicators.count}`)
    console.log(`  - SecurityLog: ${securityLogs.count}`)
    console.log(`  - BlockedIp: ${blockedIps.count}`)
    console.log(`  - AdminDevice: ${adminDevices.count}`)
    console.log(`  - WatchlistSubscriber: ${watchlistSubscribers.count}`)
    await prisma.$disconnect()
  }

  const deletedQuarantine = await cleanQuarantineFiles()
  console.log(`Đã dọn tệp tạm .quarantine: ${deletedQuarantine}`)
  console.log('Hoàn tất dọn sạch môi trường chuẩn bị Production.')
}

main().catch((err) => {
  console.error('Lỗi khi chạy clean-for-production:', err)
  process.exit(1)
})
