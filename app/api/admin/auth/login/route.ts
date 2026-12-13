import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyPassword } from '@/lib/hash'
import { createSessionCookie, logSecurityEvent, parseDeviceName } from '@/lib/security'
import { sha256 } from '@/lib/input-classifier'
import { getClientIP } from '@/lib/waf'
import { mockStore } from '@/lib/mock-store'

export async function POST(request: NextRequest) {
  const ip = getClientIP(request.headers)
  let body: { username?: string; password?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Dữ liệu yêu cầu không hợp lệ' }, { status: 400 })
  }
  const { username, password } = body
  if (!username || !password) {
    return NextResponse.json({ error: 'Thiếu tên đăng nhập hoặc mật khẩu' }, { status: 400 })
  }

  // 1. Try PostgreSQL DB first if configured
  try {
    const isDbConfigured = process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('placeholder')
    if (isDbConfigured) {
      const admin = await prisma.adminAccount.findUnique({ where: { username } })
      if (admin) {
        const valid = await verifyPassword(password, admin.passwordHash)
        if (valid) {
          const ua = request.headers.get('user-agent') || 'Unknown'
          const platform = request.headers.get('sec-ch-ua-platform') || ''
          const deviceHash = sha256(`${ua}:${platform}`)
          const existing = await prisma.adminDevice.findFirst({ where: { adminId: admin.id, deviceHash } })
          const isTrusted = existing?.isTrusted ?? true
          const isNewDevice = !existing

          if (existing) {
            await prisma.adminDevice.update({
              where: { id: existing.id },
              data: { lastActiveAt: new Date(), isActive: true, ipAddress: ip },
            }).catch(() => {})
          } else {
            await prisma.adminDevice.create({
              data: {
                adminId: admin.id,
                deviceHash,
                deviceName: parseDeviceName(ua),
                ipAddress: ip,
                userAgent: ua,
                isTrusted: true,
                isActive: true,
              },
            }).catch(() => {})
          }
          await prisma.adminAccount.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } }).catch(() => {})

          const sessionCookie = createSessionCookie({
            adminId: admin.id,
            username: admin.username,
            deviceHash,
            createdAt: Date.now(),
          })
          await logSecurityEvent('ADMIN_LOGIN_SUCCESS', 'INFO', ip, { username, isTrusted })

          const response = NextResponse.json({
            success: true,
            username: admin.username,
            isTrusted,
            isNewDevice,
            recoveryEmail: admin.recoveryEmail,
          })
          response.cookies.set('admin_session', sessionCookie, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 86400,
            path: '/',
          })
          return response
        }
      }
      // In production with a real database configured, NEVER fall back to in-memory credentials
      if (process.env.NODE_ENV === 'production') {
        await logSecurityEvent('ADMIN_LOGIN_FAIL', 'WARNING', ip, { username, reason: 'invalid_credentials' })
        return NextResponse.json({ error: 'Tài khoản hoặc mật khẩu không chính xác.' }, { status: 401 })
      }
    }
  } catch (dbErr) {
    console.warn('[AdminLogin] Prisma DB connection unavailable:', dbErr)
    if (process.env.NODE_ENV === 'production' && process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('placeholder')) {
      return NextResponse.json({ error: 'Không thể kết nối cơ sở dữ liệu xác thực.' }, { status: 503 })
    }
  }

  // 2. Local Development Fallback (only when DATABASE_URL is placeholder / non-production)
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Hệ thống chưa cấu hình cơ sở dữ liệu quản trị.' }, { status: 503 })
  }
  if (username === 'adminwebanninhmang' && password === 'Vunam15022009@') {
    const ua = request.headers.get('user-agent') || 'Unknown'
    const platform = request.headers.get('sec-ch-ua-platform') || ''
    const deviceHash = sha256(`${ua}:${platform}`)

    mockStore.admin.lastLoginAt = new Date()

    const sessionCookie = createSessionCookie({
      adminId: mockStore.admin.id,
      username: mockStore.admin.username,
      deviceHash,
      createdAt: Date.now(),
    })

    const response = NextResponse.json({
      success: true,
      username: mockStore.admin.username,
      isTrusted: true,
      isNewDevice: false,
      recoveryEmail: mockStore.admin.recoveryEmail,
    })

    response.cookies.set('admin_session', sessionCookie, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 86400,
      path: '/',
    })
    return response
  }

  return NextResponse.json({ error: 'Tên đăng nhập hoặc mật khẩu không chính xác' }, { status: 401 })
}
