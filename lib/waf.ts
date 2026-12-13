// lib/waf.ts
// WAF utilities — separated from middleware for reuse in API routes

export const SQL_INJECTION_PATTERNS = [
  /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)/i,
  /('|(\\')|(;)|(--)|(%27)|(%3B)|(%2D%2D))/i,
  /(OR\s+1\s*=\s*1|AND\s+1\s*=\s*1)/i,
]

export const XSS_PATTERNS = [
  /<script[\s\S]*?>[\s\S]*?<\/script>/gi,
  /javascript:/gi,
  /on(load|error|click|mouse|key|focus|blur|change|submit)\s*=/gi,
]

export const PATH_TRAVERSAL_PATTERNS = [
  /\.\.\//g,
  /\.\.%2F/gi,
  /%2E%2E%2F/gi,
]

export const PRIVATE_IP_PATTERNS = [
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
  /^169\.254\./,
  /^::1$/,
  /^0\.0\.0\.0$/,
  /^localhost$/i,
  /^metadata\.google\.internal$/i,
]

export function detectWAFViolation(input: string): string | null {
  for (const pattern of SQL_INJECTION_PATTERNS) {
    if (pattern.test(input)) return 'SQL_INJECTION'
  }
  for (const pattern of XSS_PATTERNS) {
    if (pattern.test(input)) return 'XSS'
  }
  for (const pattern of PATH_TRAVERSAL_PATTERNS) {
    if (pattern.test(input)) return 'PATH_TRAVERSAL'
  }
  return null
}

export function detectSSRF(url: string): boolean {
  try {
    const parsed = new URL(url)
    const hostname = parsed.hostname
    return PRIVATE_IP_PATTERNS.some((p) => p.test(hostname))
  } catch {
    return false
  }
}

export function getClientIP(headers: Headers): string {
  return (
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headers.get('x-real-ip') ||
    '127.0.0.1'
  )
}
