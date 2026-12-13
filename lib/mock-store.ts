// lib/mock-store.ts
// Clean in-memory fallback store used ONLY when DATABASE_URL is not configured in local development.
// Contains ZERO hardcoded example/sample threats, articles, blocked IPs, security logs, or blacklists.

export interface AdminUser {
  id: string
  username: string
  passwordHash: string
  recoveryEmail: string
  isTrusted: boolean
  lastLoginAt: Date
}

export interface MockArticle {
  id: string
  title: string
  slug: string
  summary: string
  content: string
  category: string
  isOfficialAdmin: boolean
  aiReviewed: boolean
  aiReviewNote: string | null
  aiConfidence: number | null
  status: 'PENDING_ADMIN' | 'PUBLISHED' | 'REJECTED'
  authorName: string
  createdAt: string
}

export interface MockThreat {
  id: string
  indicator: string
  tld: string | null
  targetedBrand: string | null
  threatGroup?: 'GAMBLING_BRAND' | 'CLONE_PLATFORM' | 'IMPERSONATED_AUTHORITY'
  sourceFeed: string
  status: string
  detectedAt: string
  isEarlyWarning: boolean
  aiAnalysis: { threat?: string; confidence?: number } | null
  screenshotUrl: string | null
  whoisData: Record<string, unknown>
  redirectChain: string[]
  sourceCountry?: string | null
  sourceCoords?: { lat: number; lng: number } | null
  targetProvince?: string | null
  targetCoords?: { lat: number; lng: number } | null
  serverIp?: string | null
  asn?: string | null
  attackType?: 'PHISHING' | 'GAMBLING' | 'MALWARE_C2' | 'DDOS_BOTNET' | 'CLONE_SCAM'
  ddosRps?: number
}

export interface MockBlockedIp {
  id: string
  ipAddress: string
  reason: string
  blockedBy: string
  isActive: boolean
  createdAt: string
}

export interface MockSecurityLog {
  id: string
  severity: string
  eventType: string
  ipAddress: string | null
  details: Record<string, unknown>
  isResolved: boolean
  createdAt: string
}

export interface MockDevice {
  id: string
  adminId: string
  deviceHash: string
  deviceName: string
  ipAddress: string
  userAgent: string
  isTrusted: boolean
  isActive: boolean
  lastActiveAt: string
  createdAt: string
}

export interface VerifiedBlacklistEntry {
  type: string
  value: string
  bank?: string
  holder?: string
  note?: string
}

class SystemStore {
  admin: AdminUser = {
    id: 'admin-master-id',
    username: 'adminwebanninhmang',
    // bcrypt hash of default local dev password (production requires Prisma AdminAccount)
    passwordHash: '$2a$12$Nq5b5/qQ25K3dK0g1Q4fRe8C1/R4Jq1rVnO07Y3.bEZyF1Hh28m5e',
    recoveryEmail: 'admin@digitalshield.vn',
    isTrusted: true,
    lastLoginAt: new Date(),
  }

  devices: MockDevice[] = []

  featureFlags: Record<string, boolean> = {
    aiScanEnabled: true,
    aiVisionEnabled: true,
    communityReportsEnabled: true,
    antiDdosStrict: false,
    maintenanceMode: false,
  }

  maskedApiKeys: Record<string, string> = {}

  articles: MockArticle[] = []

  threats: MockThreat[] = []

  blockedIps: MockBlockedIp[] = []

  securityLogs: MockSecurityLog[] = []

  verifiedBlacklist: VerifiedBlacklistEntry[] = []
}

// Global singleton for the session
const globalStore =
  (global as unknown as { __digitalShieldStore?: SystemStore }).__digitalShieldStore || new SystemStore()
if (process.env.NODE_ENV !== 'production') {
  ;(global as unknown as { __digitalShieldStore?: SystemStore }).__digitalShieldStore = globalStore
}

export const mockStore = globalStore
