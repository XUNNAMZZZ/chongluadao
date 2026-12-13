// scripts/test-admin-desktop-security.ts
import fs from 'fs'
import path from 'path'

interface CheckResult {
  name: string
  pass: boolean
  detail: string
}

function readDesktopToken(): string {
  const envToken = process.env.ADMIN_DESKTOP_TOKEN?.trim()
  if (envToken) return envToken
  const envLocalPath = path.join(process.cwd(), '.env.local')
  if (fs.existsSync(envLocalPath)) {
    const content = fs.readFileSync(envLocalPath, 'utf8')
    const match = content.match(/^ADMIN_DESKTOP_TOKEN="?([^"\r\n]+)"?/m)
    if (match?.[1]) return match[1].trim()
  }
  throw new Error('ADMIN_DESKTOP_TOKEN not found in environment or .env.local')
}

async function runAdminDesktopSecurityTests() {
  const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:3000'
  const token = readDesktopToken()
  const results: CheckResult[] = []

  // 1. Public web request to /admin and /admin/login MUST return 404
  for (const route of ['/admin', '/admin/login', '/admin/articles']) {
    const res = await fetch(`${baseUrl}${route}`, { redirect: 'manual' })
    results.push({
      name: `Web lockdown ${route} returns 404 without token`,
      pass: res.status === 404,
      detail: `HTTP ${res.status}`,
    })
  }

  // 2. Public web request to /api/admin/* MUST return 403 without token
  for (const apiRoute of ['/api/admin/auth/me', '/api/admin/articles', '/api/admin/config']) {
    const res = await fetch(`${baseUrl}${apiRoute}`, { redirect: 'manual' })
    results.push({
      name: `API lockdown ${apiRoute} returns 403 without token`,
      pass: res.status === 403,
      detail: `HTTP ${res.status}`,
    })
  }

  // 3. Invalid token edge case MUST still be rejected
  const badTokenRes = await fetch(`${baseUrl}/admin/login`, {
    headers: { 'x-admin-desktop-token': 'invalid-forged-token-0000' },
    redirect: 'manual',
  })
  results.push({
    name: 'Invalid x-admin-desktop-token rejected (404)',
    pass: badTokenRes.status === 404,
    detail: `HTTP ${badTokenRes.status}`,
  })

  // 4. Public homepage does not leak /admin links
  const homeRes = await fetch(`${baseUrl}/`)
  const homeHtml = await homeRes.text()
  const leaksAdminHref = /href=["']\/admin(\/login)?["']/.test(homeHtml)
  results.push({
    name: 'Public homepage contains zero /admin links',
    pass: homeRes.status === 200 && !leaksAdminHref,
    detail: `HTTP ${homeRes.status}, leaksAdminHref=${leaksAdminHref}`,
  })

  // 5. Desktop client loads /admin/login (200) and unauthenticated /admin redirects to /admin/login
  const desktopLoginPage = await fetch(`${baseUrl}/admin/login`, {
    headers: { 'x-admin-desktop-token': token },
    redirect: 'manual',
  })
  results.push({
    name: 'Desktop client reaches /admin/login (200)',
    pass: desktopLoginPage.status === 200,
    detail: `HTTP ${desktopLoginPage.status}`,
  })

  const desktopUnauthAdmin = await fetch(`${baseUrl}/admin`, {
    headers: { 'x-admin-desktop-token': token },
    redirect: 'manual',
  })
  results.push({
    name: 'Unauthenticated Desktop client /admin redirects to /admin/login',
    pass: desktopUnauthAdmin.status === 307 && (desktopUnauthAdmin.headers.get('location') || '').includes('/admin/login'),
    detail: `HTTP ${desktopUnauthAdmin.status}, location=${desktopUnauthAdmin.headers.get('location')}`,
  })

  // 6. Wrong password MUST return 401 even with valid desktop token
  const wrongLoginRes = await fetch(`${baseUrl}/api/admin/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-desktop-token': token,
    },
    body: JSON.stringify({ username: 'adminwebanninhmang', password: 'WrongPassword!' }),
  })
  results.push({
    name: 'Desktop client rejects invalid password (401)',
    pass: wrongLoginRes.status === 401,
    detail: `HTTP ${wrongLoginRes.status}`,
  })

  // 7. Valid login issues admin_session cookie and unlocks all Admin dashboard routes/APIs
  const loginRes = await fetch(`${baseUrl}/api/admin/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-desktop-token': token,
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) DigitalShield-AdminDesktop/1.0',
    },
    body: JSON.stringify({ username: 'adminwebanninhmang', password: 'Vunam15022009@' }),
  })
  const setCookie = loginRes.headers.get('set-cookie') || ''
  const sessionCookiePair = setCookie.split(';')[0]
  results.push({
    name: 'Desktop client login succeeds & sets admin_session cookie',
    pass: loginRes.status === 200 && sessionCookiePair.startsWith('admin_session='),
    detail: `HTTP ${loginRes.status}, cookiePresent=${sessionCookiePair.startsWith('admin_session=')}`,
  })

  if (sessionCookiePair.startsWith('admin_session=')) {
    const authHeaders = {
      'x-admin-desktop-token': token,
      Cookie: sessionCookiePair,
    }
    const adminEndpoints = [
      '/admin',
      '/admin/articles',
      '/admin/security-logs',
      '/admin/devices',
      '/admin/users',
      '/admin/feature-flags',
      '/api/admin/auth/me',
      '/api/admin/articles',
      '/api/admin/security-logs',
      '/api/admin/devices',
      '/api/admin/users',
      '/api/admin/config',
    ]
    for (const ep of adminEndpoints) {
      const res = await fetch(`${baseUrl}${ep}`, { headers: authHeaders, redirect: 'manual' })
      results.push({
        name: `Authenticated Desktop client accesses ${ep}`,
        pass: res.status === 200,
        detail: `HTTP ${res.status}`,
      })
    }
  }

  console.log('================================================================')
  console.log('ADMIN DESKTOP SECURITY & PARITY TEST SUITE')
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

runAdminDesktopSecurityTests().catch((err) => {
  console.error('Fatal test error:', err)
  process.exit(1)
})
