// lib/anomaly-detector.ts
import prisma from './prisma'

export interface AnomalyReport {
  id: string
  type: 'BRUTE_FORCE_AUTH' | 'MALICIOUS_INJECTION' | 'DDOS_FLOOD' | 'API_ERROR_SPIKE' | 'UNTRUSTED_DEVICE'
  severity: 'WARNING' | 'CRITICAL_ATTACK'
  title: string
  description: string
  offendingIp?: string
  count: number
  detectedAt: Date
  recommendedAction: string
}

export interface AnomalyDetectionResult {
  threatLevel: 'NORMAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL_ATTACK'
  activeAnomalies: AnomalyReport[]
  stats: {
    failedLogins1h: number
    wafBlocks1h: number
    rateLimits1h: number
    totalEvents1h: number
  }
}

export async function detectAnomalies(): Promise<AnomalyDetectionResult> {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)

  try {
    const recentLogs = await prisma.securityLog.findMany({
      where: {
        createdAt: { gte: oneHourAgo },
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
    })

    const activeAnomalies: AnomalyReport[] = []
    let failedLoginsCount = 0
    let wafBlocksCount = 0
    let rateLimitsCount = 0

    const ipFailedLogins = new Map<string, number>()
    const ipWafBlocks = new Map<string, number>()
    const ipRateLimits = new Map<string, number>()

    for (const log of recentLogs) {
      const ip = log.ipAddress || 'UNKNOWN'

      if (log.eventType === 'AUTH_FAIL') {
        failedLoginsCount++
        ipFailedLogins.set(ip, (ipFailedLogins.get(ip) || 0) + 1)
      } else if (['SQLI_ATTEMPT', 'WAF_BLOCK', 'SSRF_ATTEMPT'].includes(log.eventType)) {
        wafBlocksCount++
        ipWafBlocks.set(ip, (ipWafBlocks.get(ip) || 0) + 1)
      } else if (['RATE_LIMIT', 'DDOS_BLOCK', 'BLOCKED_IP_ACCESS'].includes(log.eventType)) {
        rateLimitsCount++
        ipRateLimits.set(ip, (ipRateLimits.get(ip) || 0) + 1)
      }
    }

    // Condition 1: > 5 failed admin logins
    for (const [ip, count] of ipFailedLogins.entries()) {
      if (count >= 5) {
        activeAnomalies.push({
          id: `anomaly-auth-${ip}`,
          type: 'BRUTE_FORCE_AUTH',
          severity: 'CRITICAL_ATTACK',
          title: `Cảnh báo tấn công dò mật khẩu (Brute-Force) từ IP ${ip}`,
          description: `Ghi nhận ${count} lần đăng nhập quản trị thất bại trong 1 giờ qua. Kẻ tấn công có thể đang quét từ điển mật khẩu.`,
          offendingIp: ip !== 'UNKNOWN' ? ip : undefined,
          count,
          detectedAt: new Date(),
          recommendedAction: 'Khóa địa chỉ IP vi phạm ngay lập tức và kiểm tra thiết bị quản trị.',
        })
      }
    }

    // Condition 2: Malicious Injections (SQLi / SSRF) > 2
    for (const [ip, count] of ipWafBlocks.entries()) {
      if (count >= 2) {
        activeAnomalies.push({
          id: `anomaly-waf-${ip}`,
          type: 'MALICIOUS_INJECTION',
          severity: 'CRITICAL_ATTACK',
          title: `Phát hiện hành vi tiêm mã độc (WAF SQLi / SSRF) từ IP ${ip}`,
          description: `Hệ thống WAF đã ngăn chặn ${count} nỗ lực tấn công khai thác lỗ hổng máy chủ hoặc quét dải mạng nội bộ.`,
          offendingIp: ip !== 'UNKNOWN' ? ip : undefined,
          count,
          detectedAt: new Date(),
          recommendedAction: 'Thêm IP này vào danh sách đen vĩnh viễn.',
        })
      }
    }

    // Condition 3: DDoS Flood / Rate limit blocks > 15
    for (const [ip, count] of ipRateLimits.entries()) {
      if (count >= 15) {
        activeAnomalies.push({
          id: `anomaly-ddos-${ip}`,
          type: 'DDOS_FLOOD',
          severity: 'CRITICAL_ATTACK',
          title: `Lưu lượng request tăng vọt bất thường (Nghi DDoS) từ IP ${ip}`,
          description: `Địa chỉ này đã bị chặn rate-limit ${count} lần trong vòng 60 phút qua do gửi request quá tần suất cho phép.`,
          offendingIp: ip !== 'UNKNOWN' ? ip : undefined,
          count,
          detectedAt: new Date(),
          recommendedAction: 'Bật chế độ Anti-DDoS nghiêm ngặt trong Cấu hình và khóa IP.',
        })
      }
    }

    // Determine overall threat level
    let threatLevel: AnomalyDetectionResult['threatLevel'] = 'NORMAL'
    if (activeAnomalies.some((a) => a.severity === 'CRITICAL_ATTACK')) {
      threatLevel = 'CRITICAL_ATTACK'
    } else if (failedLoginsCount > 2 || wafBlocksCount > 0 || rateLimitsCount > 5) {
      threatLevel = 'HIGH'
    } else if (recentLogs.length > 20) {
      threatLevel = 'ELEVATED'
    }

    return {
      threatLevel,
      activeAnomalies,
      stats: {
        failedLogins1h: failedLoginsCount,
        wafBlocks1h: wafBlocksCount,
        rateLimits1h: rateLimitsCount,
        totalEvents1h: recentLogs.length,
      },
    }
  } catch (error) {
    console.error('Anomaly detection error:', error)
    return {
      threatLevel: 'NORMAL',
      activeAnomalies: [],
      stats: { failedLogins1h: 0, wafBlocks1h: 0, rateLimits1h: 0, totalEvents1h: 0 },
    }
  }
}
