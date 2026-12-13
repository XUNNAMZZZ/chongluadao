import bcrypt from 'bcryptjs'
import prisma from '../lib/prisma'

const MIN_PASSWORD_LENGTH = 12

async function main() {
  const username = (process.env.ADMIN_USERNAME || 'adminwebanninhmang').trim()
  const initialPassword = (process.env.ADMIN_INITIAL_PASSWORD || '').trim()
  const recoveryEmail = (process.env.ADMIN_RECOVERY_EMAIL || '').trim() || null

  if (!initialPassword || initialPassword.length < MIN_PASSWORD_LENGTH) {
    throw new Error(
      `ADMIN_INITIAL_PASSWORD là bắt buộc và phải có tối thiểu ${MIN_PASSWORD_LENGTH} ký tự trước khi chạy db:seed.`
    )
  }

  console.log('Khởi tạo bản ghi hệ thống sạch cho Production...')

  const passwordHash = await bcrypt.hash(initialPassword, 12)
  const admin = await prisma.adminAccount.upsert({
    where: { username },
    update: {
      passwordHash,
      recoveryEmail,
    },
    create: {
      username,
      passwordHash,
      recoveryEmail,
    },
  })
  console.log(`Đã cấu hình tài khoản quản trị: ${admin.username}`)

  await prisma.systemConfig.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      featureFlags: {
        aiScanEnabled: true,
        aiVisionEnabled: true,
        communityReportsEnabled: true,
        antiDdosStrict: false,
        maintenanceMode: false,
      },
      encryptedApiKeys: {},
      antiDdosThreshold: 100,
    },
  })
  console.log('Đã cấu hình SystemConfig mặc định (không seed dữ liệu test/mẫu).')
}

main()
  .catch((err) => {
    console.error('Lỗi seed production:', err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
