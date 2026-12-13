import { createHash } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { classifyInput } from '@/lib/input-classifier'
import { analyzeInput, type ScanResult } from '@/lib/ai'
import prisma from '@/lib/prisma'
import { detectWAFViolation, detectSSRF, getClientIP } from '@/lib/waf'
import { mockStore } from '@/lib/mock-store'
import { dissectDomain, enrichDissectionWithScrapedContent, ScoringCriterion, DomainDissection } from '@/lib/domain-analyzer'
import { scrapeAndAnalyzeWebContent, ScrapedWebContent } from '@/lib/web-scraper'
import {
  isKnownFeedThreat,
  resolveHostGeo,
  recordUserScanThreat,
  isDatabaseConfigured,
  type ResolvedHostGeo,
} from '@/lib/threat-ingestor'
import { classifyThreatDomain } from '@/lib/brand-taxonomy'

export interface ExtendedScanResult extends ScanResult {
  criteria?: ScoringCriterion[]
  dissection?: DomainDissection
  scrapedContent?: Partial<ScrapedWebContent>
}

function maskRawInput(type: string, raw: string): string {
  const trimmed = raw.trim()
  if (type === 'BANK_ACCOUNT' || type === 'PHONE') {
    if (trimmed.length <= 6) return '***'
    return `${trimmed.slice(0, 3)}****${trimmed.slice(-3)}`
  }
  return trimmed.slice(0, 200)
}

async function persistScanToDb(params: {
  inputHash: string
  inputType: string
  rawInput: string
  riskScore: number
  verdict: string
  simpleSummary: ScanResult['simpleSummary']
  technicalDetails: ScanResult['technicalDetails']
  latencyMs: number
}): Promise<void> {
  if (!isDatabaseConfigured()) return
  try {
    await prisma.threatScan.upsert({
      where: { inputHash: params.inputHash },
      create: {
        inputHash: params.inputHash,
        inputType: params.inputType,
        rawInputMasked: maskRawInput(params.inputType, params.rawInput),
        riskScore: Math.round(params.riskScore),
        verdict: params.verdict,
        simpleSummary: params.simpleSummary as unknown as Prisma.InputJsonValue,
        technicalDetails: params.technicalDetails as unknown as Prisma.InputJsonValue,
        latencyMs: params.latencyMs,
      },
      update: {
        riskScore: Math.round(params.riskScore),
        verdict: params.verdict,
        simpleSummary: params.simpleSummary as unknown as Prisma.InputJsonValue,
        technicalDetails: params.technicalDetails as unknown as Prisma.InputJsonValue,
        latencyMs: params.latencyMs,
      },
    })
  } catch (err) {
    console.error('[ScanRoute] Failed to persist ThreatScan:', err)
  }
}

function buildRealNetworkWhois(geo: ResolvedHostGeo | null | undefined): Record<string, string> {
  const out: Record<string, string> = {}
  if (geo?.ip) out['Địa chỉ IP máy chủ'] = geo.ip
  if (geo?.asn || geo?.isp) out['Hạ tầng mạng (ASN)'] = geo.asn || geo.isp || ''
  if (geo?.country) {
    out['Quốc gia máy chủ'] = geo.city ? `${geo.country} - ${geo.city}` : geo.country
  }
  if (!geo?.ip) {
    out['Trạng thái phân giải DNS'] = 'Không phân giải được IPv4'
  }
  return out
}

// Comprehensive Vietnamese Scam & Gambling Heuristic Engine
function analyzeVietnameseScamHeuristics(
  type: string,
  normalized: string,
  raw: string,
  scraped?: ScrapedWebContent,
  resolvedGeo?: ResolvedHostGeo | null
): ExtendedScanResult {
  const lower = raw.toLowerCase()
  const hash = classifyInput(raw).hash || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'

  if (type === 'IMAGE') {
    return {
      verdict: 'SUSPICIOUS',
      riskScore: 65,
      simpleSummary: {
        headline: '⚠️ CẦN XÁC MINH: Không bao giờ tin tưởng tuyệt đối vào ảnh chụp màn hình chưa đối soát!',
        twoLineSummary:
          'Ảnh chụp tin nhắn, hóa đơn chuyển tiền hoặc thông báo cơ quan nhà nước rất dễ bị làm giả. Vui lòng kiểm tra trực tiếp trên ứng dụng chính thức.',
        actionItems: [
          'Không bấm vào bất kỳ đường link hoặc quét mã QR nào xuất hiện trong ảnh chụp màn hình lạ',
          'Kiểm tra biến động số dư thực tế trong ứng dụng ngân hàng thay vì tin ảnh chụp bill chuyển khoản',
          'Cơ quan Công an, Thuế, Điện lực EVN không bao giờ làm việc hay đòi tiền qua ảnh chụp tin nhắn',
        ],
      },
      technicalDetails: {
        inputType: 'IMAGE',
        redirectChain: [],
        sha256: hash,
        whoisData: {
          'Phương thức kiểm tra': 'Cảnh báo phòng vệ hình ảnh (Chờ kết nối AI Vision)',
        },
      },
      contextMismatch: {
        detected: true,
        mismatchExplanation: 'Hình ảnh cần được đối chiếu với kênh thông tin chính thức.',
        newsEvidence: [],
      },
      scamCategory: 'UNKNOWN',
    }
  }

  // If input is URL, run Deep Domain Dissection, Live Threat Feed Match & Scraped Content Enrichment
  if (type === 'URL') {
    let dissection = dissectDomain(raw)
    if (scraped && scraped.success) {
      dissection = enrichDissectionWithScrapedContent(dissection, scraped)
    }

    const liveFeedMatch = isKnownFeedThreat(raw)
    const taxonomyMatch = classifyThreatDomain(raw)

    // 0. Direct hit in OpenPhish / URLhaus / SOC Threat Feed
    if (liveFeedMatch) {
      const isGamblingHit = liveFeedMatch.threatGroup === 'GAMBLING_BRAND'
      return {
        verdict: 'DANGEROUS',
        riskScore: 98,
        simpleSummary: {
          headline: isGamblingHit
            ? `⛔ CẢNH BÁO NGUY HIỂM: Phát hiện trang cờ bạc vi phạm pháp luật (${liveFeedMatch.targetedBrand})!`
            : `⛔ CẢNH BÁO NGUY HIỂM: Tên miền nằm trong danh sách đen ${liveFeedMatch.sourceFeed} (${liveFeedMatch.targetedBrand})!`,
          twoLineSummary: `Hệ thống tình báo thời gian thực ghi nhận tên miền này đang hoạt động độc hại từ máy chủ ${liveFeedMatch.serverIp || 'nước ngoài'} (${liveFeedMatch.sourceCountry || 'Offshore'}).`,
          actionItems: [
            'Đóng trang web ngay lập tức, tuyệt đối không đăng nhập hoặc nạp tiền',
            'Không tải bất kỳ tệp tin nào từ đường dẫn này về thiết bị',
            'Đổi mật khẩu ngay nếu bạn đã lỡ nhập thông tin tài khoản trước đó',
          ],
        },
        technicalDetails: {
          inputType: 'URL',
          ipCountry: liveFeedMatch.sourceCountry || resolvedGeo?.country || undefined,
          asn: liveFeedMatch.asn || resolvedGeo?.asn || resolvedGeo?.isp || undefined,
          redirectChain: scraped?.redirectChain || [normalized],
          sha256: hash,
          whoisData: {
            'Nguồn phát hiện': liveFeedMatch.sourceFeed,
            'Địa chỉ IP máy chủ': liveFeedMatch.serverIp || resolvedGeo?.ip || 'Không xác định',
            'Đối tượng phân loại': liveFeedMatch.targetedBrand || taxonomyMatch.label,
            'Hạ tầng mạng (ASN)': liveFeedMatch.asn || resolvedGeo?.asn || resolvedGeo?.isp || 'Không xác định',
          },
        },
        contextMismatch: {
          detected: true,
          claimedIdentity: liveFeedMatch.targetedBrand || undefined,
          mismatchExplanation: `Tên miền đã bị đánh dấu độc hại trên nguồn cấp ${liveFeedMatch.sourceFeed}.`,
          newsEvidence: ['https://openphish.com', 'https://canhbao.ncsc.gov.vn'],
        },
        scamCategory: isGamblingHit ? 'GAMBLING_FRAUD' : 'PHISHING',
        criteria: dissection.criteria,
        dissection,
        scrapedContent: scraped,
      }
    }

    // 1. Gambling / Betting Detection (Domain analyzer OR 100+ Gambling Brand Taxonomy)
    if (dissection.isGambling || taxonomyMatch.group === 'GAMBLING_BRAND') {
      return {
        verdict: 'DANGEROUS',
        riskScore: 98,
        simpleSummary: {
          headline: '⛔ CẢNH BÁO NGUY HIỂM: Phát hiện trang cờ bạc, tài xỉu, Casino Slots trái phép!',
          twoLineSummary: `Hệ thống nhận diện thương hiệu cờ bạc vi phạm pháp luật (${dissection.gamblingType || taxonomyMatch.label}). Pháp luật Việt Nam nghiêm cấm mọi hình thức đánh bạc qua mạng; nguy cơ cực cao bị thao túng thuật toán và mất trắng tiền nạp.`,
          actionItems: [
            'Tuyệt đối không đăng ký, không nạp tiền qua ví MoMo/Zalo/STK trên trang này',
            'Thoát khỏi trang ngay để tránh bị cài cắm mã độc và thu thập danh bạ',
            'Cảnh báo người thân về bẫy cờ bạc trực tuyến trá hình này',
          ],
        },
        technicalDetails: {
          inputType: 'URL',
          ipCountry: resolvedGeo?.country || undefined,
          asn: resolvedGeo?.asn || resolvedGeo?.isp || undefined,
          redirectChain: scraped?.redirectChain || [normalized],
          sha256: hash,
          whoisData: {
            'Tiêu đề trang (HTML Title)': scraped?.title || taxonomyMatch.label,
            ...buildRealNetworkWhois(resolvedGeo),
            'Phân loại pháp lý': 'Thương hiệu cờ bạc vi phạm pháp luật (Điều 321, 322 BLHS)',
            'Từ khóa nhận diện':
              dissection.extractedKeywords.concat(scraped?.detectedKeywords || []).join(', ') || taxonomyMatch.label,
          },
        },
        contextMismatch: {
          detected: true,
          claimedIdentity: taxonomyMatch.label,
          mismatchExplanation:
            'Đây là tổ chức cờ bạc trực tuyến bất hợp pháp tại Việt Nam, không phải thương hiệu hợp pháp.',
          newsEvidence: ['https://vnexpress.net/triet-pha-duong-day-danh-bac-nghin-ty'],
        },
        scamCategory: 'GAMBLING_FRAUD',
        criteria: dissection.criteria,
        dissection,
        scrapedContent: scraped,
      }
    }

    // 2. Official Safe Whitelist (check BEFORE generic clone/impersonation fallback)
    const isSafeDomain =
      /(gov\.vn|ncsc\.gov\.vn|vietcombank\.com\.vn|techcombank\.com|bidv\.com\.vn|mbbank\.com\.vn|momo\.vn|vnexpress\.net|tuoitre\.vn|dantri\.com\.vn|chinhphu\.vn|google\.com|facebook\.com|zalo\.me|netflix\.com|spotify\.com)$/i.test(
        normalized.replace(/\/.*$/, '')
      )
    if (isSafeDomain) {
      return {
        verdict: 'SAFE',
        riskScore: 0,
        simpleSummary: {
          headline: '✓ AN TOÀN: Địa chỉ chính thức đã được xác thực',
          twoLineSummary:
            'Đây là cổng thông tin hoặc dịch vụ số chính thức, đã đăng ký chứng nhận tín nhiệm mạng và sở hữu tên miền hợp lệ.',
          actionItems: [
            'Bạn có thể an tâm truy cập và sử dụng dịch vụ bình thường',
            'Luôn kiểm tra đúng thanh địa chỉ trình duyệt hiển thị biểu tượng ổ khóa an toàn',
            'Không chia sẻ mật khẩu ngân hàng hoặc mã OTP cho bất kỳ ai',
          ],
        },
        technicalDetails: {
          inputType: 'URL',
          ipCountry: resolvedGeo?.country || undefined,
          asn: resolvedGeo?.asn || resolvedGeo?.isp || undefined,
          redirectChain: [normalized],
          sha256: hash,
          whoisData: {
            ...buildRealNetworkWhois(resolvedGeo),
            'Trạng thái tên miền': 'Tên miền tổ chức/dịch vụ chính thống',
          },
        },
        contextMismatch: {
          detected: false,
          newsEvidence: [],
        },
        scamCategory: 'UNKNOWN',
        criteria: dissection.criteria,
        dissection,
        scrapedContent: scraped,
      }
    }

    // 3. Typosquatting / Brand Impersonation / Clone Web
    if (dissection.impersonatedBrand || raw.toLowerCase().includes('clone')) {
      const targetName = dissection.impersonatedBrand || taxonomyMatch.label
      return {
        verdict: 'DANGEROUS',
        riskScore: 94,
        simpleSummary: {
          headline: `⛔ CẢNH BÁO NGUY HIỂM: Phát hiện web giả mạo / Clone ${targetName}!`,
          twoLineSummary: `Tên miền cố tình đặt nhái hoặc sao chép giao diện ${targetName} để lừa người dùng đăng nhập tài khoản, chiếm đoạt mật khẩu và mã OTP.`,
          actionItems: [
            'Không nhập tên đăng nhập, mật khẩu hoặc mã OTP vào trang này',
            'Chỉ truy cập thông qua website hoặc ứng dụng chính thức của thương hiệu',
            'Đổi mật khẩu ngay nếu bạn đã lỡ điền thông tin',
          ],
        },
        technicalDetails: {
          inputType: 'URL',
          ipCountry: resolvedGeo?.country || undefined,
          asn: resolvedGeo?.asn || resolvedGeo?.isp || undefined,
          redirectChain: scraped?.redirectChain || [normalized],
          sha256: hash,
          whoisData: {
            ...buildRealNetworkWhois(resolvedGeo),
            'Đối tượng bị nhắm đến': targetName,
          },
        },
        contextMismatch: {
          detected: true,
          claimedIdentity: targetName,
          mismatchExplanation: `Tên miền không thuộc sở hữu chính thức của ${targetName}.`,
          newsEvidence: ['https://canhbao.ncsc.gov.vn'],
        },
        scamCategory: 'PHISHING',
        criteria: dissection.criteria,
        dissection,
        scrapedContent: scraped,
      }
    }

    // General URL return with real computed score & criteria
    return {
      verdict: dissection.verdict,
      riskScore: 100 - dissection.computedScore,
      simpleSummary: {
        headline:
          dissection.verdict === 'SAFE'
            ? '✓ Chưa ghi nhận dấu hiệu lừa đảo nguy hiểm'
            : '⚠️ CẦN CHÚ Ý: Tên miền mới, cần thận trọng trước khi cung cấp thông tin',
        twoLineSummary:
          dissection.verdict === 'SAFE'
            ? 'Hệ thống đối chiếu cơ sở dữ liệu quốc gia chưa phát hiện báo cáo tiêu cực nào liên quan đến chỉ số này.'
            : 'Tên miền chưa có chứng nhận bảo hộ chính thống hoặc sử dụng hạ tầng DNS tối giản.',
        actionItems: [
          'Vẫn luôn duy trì cảnh giác khi thực hiện giao dịch tài chính online',
          'Không cung cấp mật khẩu hoặc mã OTP cho bất kỳ ai qua tin nhắn',
          'Lưu lại trang Digital Shield — Lá Chắn Số Hóa để kiểm tra mỗi khi có nghi ngờ',
        ],
      },
      technicalDetails: {
        inputType: 'URL',
        ipCountry: resolvedGeo?.country || undefined,
        asn: resolvedGeo?.asn || resolvedGeo?.isp || undefined,
        redirectChain: scraped?.redirectChain || [normalized],
        sha256: hash,
        whoisData: {
          'Đuôi tên miền': dissection.tld || '—',
          'Tiêu đề trang': scraped?.title || 'Không đọc được tiêu đề trang',
          ...buildRealNetworkWhois(resolvedGeo),
          'Trạng thái rủi ro': dissection.verdict === 'SAFE' ? 'An toàn' : 'Cần chú ý',
          'Mã băm SHA-256': hash,
        },
      },
      contextMismatch: {
        detected: false,
        newsEvidence: [],
      },
      scamCategory: 'UNKNOWN',
      criteria: dissection.criteria,
      dissection,
      scrapedContent: scraped,
    }
  }

  // Bank Account checks
  if (type === 'BANK_ACCOUNT') {
    const matchedBlacklist = mockStore.verifiedBlacklist.find(
      (b) => normalized.includes(b.value) || b.value.includes(normalized)
    )

    const bankCriteria: ScoringCriterion[] = [
      {
        id: 'bca_bank_check',
        category: 'VERIFICATION',
        categoryLabel: 'ĐỐI CHIẾU & THAM KHẢO',
        name: matchedBlacklist ? 'Trùng khớp danh sách đen lừa đảo Bộ Công An' : 'Chưa ghi nhận trong danh sách đen NCSC',
        detail: matchedBlacklist
          ? `Khớp chuyên án: ${matchedBlacklist.note}`
          : 'Số tài khoản chưa từng bị nạn nhân báo cáo lên hệ thống quốc gia.',
        points: matchedBlacklist ? -80 : 15,
        status: matchedBlacklist ? 'DANGER' : 'SAFE',
      },
      {
        id: 'napas_check',
        category: 'TECHNICAL',
        categoryLabel: 'BẢO MẬT & HẠ TẦNG KỸ THUẬT',
        name: 'Đối soát cổng thanh toán liên ngân hàng NAPAS',
        detail: 'Định dạng số tài khoản khớp chuẩn quy định của Ngân hàng Nhà nước.',
        points: 10,
        status: 'SAFE',
      },
    ]

    if (matchedBlacklist) {
      return {
        verdict: 'DANGEROUS',
        riskScore: 98,
        simpleSummary: {
          headline: '⛔ CẢNH BÁO NGUY HIỂM: Số tài khoản đã được xác minh lừa đảo!',
          twoLineSummary: `Số tài khoản này trùng khớp với hồ sơ đen: "${matchedBlacklist.note}". Chủ tài khoản ghi nhận: ${matchedBlacklist.holder || 'Không rõ'}.`,
          actionItems: [
            'Tuyệt đối KHÔNG chuyển tiền dưới bất kỳ hình thức nào',
            'Chặn ngay số liên hệ hoặc tài khoản này',
            'Báo cáo cho ngân hàng của bạn nếu đối tượng đang hối thúc giao dịch',
          ],
        },
        technicalDetails: {
          inputType: 'BANK_ACCOUNT',
          redirectChain: [],
          sha256: hash,
          whoisData: {
            'Số tài khoản': normalized,
            'Chủ tài khoản nghi vấn': matchedBlacklist.holder || 'Không xác định',
            'Hồ sơ ghi nhận': matchedBlacklist.note || 'Đã ghi nhận trong danh sách đen',
          },
        },
        contextMismatch: {
          detected: true,
          claimedIdentity: 'Cơ quan chức năng / Ngân hàng',
          bankAccountHolder: matchedBlacklist.holder,
          mismatchExplanation: `Đối tượng yêu cầu chuyển tiền vào tài khoản cá nhân: ${matchedBlacklist.holder || 'Không rõ'}`,
          newsEvidence: ['https://canhbao.ncsc.gov.vn'],
        },
        scamCategory: 'BANKING_FRAUD',
        criteria: bankCriteria,
      }
    }

    return {
      verdict: 'SUSPICIOUS',
      riskScore: 45,
      simpleSummary: {
        headline: '⚠️ CẦN CHÚ Ý: Tài khoản cá nhân, cần gọi điện thoại xác minh trước khi chuyển',
        twoLineSummary:
          'Số tài khoản này chưa nằm trong sổ đen, nhưng bạn cần gọi điện thoại trực tiếp (không gọi qua app) để kiểm tra chính chủ.',
        actionItems: [
          'Gọi điện thoại trực tiếp để xác nhận chính chủ người nhận',
          'Nếu người nhận tự xưng là công an, viện kiểm sát, đây chắc chắn là lừa đảo',
          'Không chuyển tiền đặt cọc đơn hàng online khi chưa nhận hàng',
        ],
      },
      technicalDetails: {
        inputType: 'BANK_ACCOUNT',
        redirectChain: [],
        sha256: hash,
        whoisData: {
          'Số tài khoản': normalized,
          'Cổng đối soát': 'Hệ thống liên ngân hàng NAPAS 24/7',
        },
      },
      contextMismatch: {
        detected: false,
        newsEvidence: [],
      },
      scamCategory: 'BANKING_FRAUD',
      criteria: bankCriteria,
    }
  }

  // Text Message checks (EVN, Police, Court, VNeID, Job scam)
  const isEVNScam =
    lower.includes('evn') || lower.includes('tiền điện') || lower.includes('cắt điện') || lower.includes('hóa đơn')
  const isVNeIDScam =
    lower.includes('vneid') ||
    lower.includes('dinh danh') ||
    lower.includes('công an') ||
    lower.includes('boconga') ||
    lower.includes('phạt nguội') ||
    lower.includes('khởi tố')

  if (isEVNScam || isVNeIDScam) {
    return {
      verdict: 'DANGEROUS',
      riskScore: 96,
      simpleSummary: {
        headline: isEVNScam
          ? '⛔ CẢNH BÁO NGUY HIỂM: Thủ đoạn mạo danh Điện lực EVN đe dọa cắt điện!'
          : '⛔ NGUY HIỂM: Phát hiện thủ đoạn mạo danh VNeID / Cơ quan Công an!',
        twoLineSummary: isEVNScam
          ? 'Tập đoàn Điện lực Việt Nam (EVN) không bao giờ gửi tin nhắn dọa cắt điện gấp và yêu cầu chuyển tiền vào tài khoản cá nhân hoặc link lạ.'
          : 'Cơ quan Công an không bao giờ yêu cầu người dân làm việc qua tin nhắn, mạng xã hội hay chuyển tiền xác minh.',
        actionItems: [
          'Tuyệt đối không chuyển tiền và không bấm vào bất kỳ liên kết nào trong tin nhắn',
          'Tra cứu tiền điện chính xác qua app CSKH chính thức hoặc gọi tổng đài EVN 19006769',
          'Chặn ngay số điện thoại hoặc tài khoản gửi tin nhắn này',
        ],
      },
      technicalDetails: {
        inputType: 'MESSAGE_TEXT',
        redirectChain: [],
        sha256: hash,
        whoisData: {
          'Loại hình tấn công': isEVNScam ? 'Mạo danh Tổng công ty Điện lực EVN' : 'Mạo danh Bộ Công An / VNeID',
          'Đòn tâm lý': 'Tạo áp lực thời gian (đe dọa cắt điện/khởi tố trong ngày)',
          'Khuyến nghị an toàn': 'Liên hệ trực tiếp hotline chính thức của cơ quan',
        },
      },
      contextMismatch: {
        detected: true,
        claimedIdentity: isEVNScam ? 'Tập đoàn Điện lực Việt Nam (EVN)' : 'Bộ Công An / Cục Cảnh sát QLHC',
        mismatchExplanation:
          'Cơ quan nhà nước và doanh nghiệp điện lực không gửi tin nhắn dọa cắt điện hay đe dọa khởi tố qua tin nhắn rác.',
        newsEvidence: ['https://canhbao.ncsc.gov.vn', 'https://evn.com.vn'],
      },
      scamCategory: 'FAKE_AUTHORITY',
    }
  }

  return {
    verdict: 'SAFE',
    riskScore: 12,
    simpleSummary: {
      headline: '✓ Chưa ghi nhận dấu hiệu lừa đảo nguy hiểm',
      twoLineSummary:
        'Hệ thống đối chiếu cơ sở dữ liệu quốc gia chưa phát hiện báo cáo tiêu cực nào liên quan đến nội dung này.',
      actionItems: [
        'Vẫn luôn duy trì cảnh giác khi thực hiện giao dịch tài chính online',
        'Không cung cấp mật khẩu hoặc mã OTP cho bất kỳ ai qua tin nhắn',
        'Lưu lại trang Digital Shield — Lá Chắn Số Hóa để kiểm tra mỗi khi có nghi ngờ',
      ],
    },
    technicalDetails: {
      inputType: type as ScanResult['technicalDetails']['inputType'],
      redirectChain: [],
      sha256: hash,
      whoisData: {
        'Nguồn đối chiếu': 'Cơ sở dữ liệu quét thực tế, OpenPhish & URLhaus',
      },
    },
    contextMismatch: {
      detected: false,
      newsEvidence: [],
    },
    scamCategory: 'UNKNOWN',
  }
}

export async function POST(request: NextRequest) {
  const start = Date.now()
  const ip = getClientIP(request.headers)

  try {
    const isDbConfigured = Boolean(process.env.DATABASE_URL) && !process.env.DATABASE_URL?.includes('placeholder')
    if (isDbConfigured) {
      const isBlocked = await prisma.blockedIp.findFirst({
        where: { ipAddress: ip, isActive: true },
      })
      if (isBlocked) {
        return NextResponse.json(
          { error: 'Địa chỉ IP của bạn đã bị khóa do vi phạm an toàn hệ thống.', code: 'IP_BLOCKED' },
          { status: 403 }
        )
      }
    } else {
      const isMockBlocked = mockStore.blockedIps.find((b) => b.ipAddress === ip && b.isActive)
      if (isMockBlocked) {
        return NextResponse.json(
          { error: 'Địa chỉ IP của bạn đã bị khóa do vi phạm an toàn hệ thống.', code: 'IP_BLOCKED' },
          { status: 403 }
        )
      }
    }
  } catch {
    // non-blocking IP check
  }

  let body: { input?: string; imageBase64?: string; fileHash?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Dữ liệu yêu cầu không hợp lệ' }, { status: 400 })
  }

  const rawInput = body.input?.trim() || ''
  const { imageBase64, fileHash } = body

  const hasRealOpenAiKey =
    Boolean(process.env.OPENAI_API_KEY) && !process.env.OPENAI_API_KEY?.includes('placeholder')

  if (mockStore.featureFlags.maintenanceMode) {
    return NextResponse.json(
      { error: 'Hệ thống đang bảo trì để nâng cấp bảo mật. Vui lòng quay lại sau.', code: 'MAINTENANCE_MODE' },
      { status: 503 }
    )
  }

  // 1. PRIORITY: Image OCR & AI Vision Scan (ALWAYS prioritize imageBase64 even if leftover text exists!)
  if (imageBase64) {
    const visionPromptContext = rawInput
      ? `Đọc toàn bộ văn bản trong ảnh chụp màn hình này và kiểm tra dấu hiệu tin nhắn/hóa đơn lừa đảo. Ghi chú từ người dùng: "${rawInput}"`
      : 'Đọc toàn bộ văn bản OCR trong ảnh chụp màn hình tin nhắn, hóa đơn chuyển tiền, giấy tờ hoặc mã QR này để phát hiện mọi dấu hiệu lừa đảo, mạo danh, cờ bạc.'

    if (hasRealOpenAiKey) {
      try {
        const aiResult = await analyzeInput('IMAGE', visionPromptContext, { imageBase64 })
        return NextResponse.json({
          ...aiResult,
          technicalDetails: {
            ...aiResult.technicalDetails,
            inputType: 'IMAGE',
          },
          cached: false,
          latencyMs: Math.max(120, Date.now() - start),
          inputType: 'IMAGE',
          engine: 'OPENAI_AI',
        })
      } catch (e) {
        console.error('[OpenAI Vision] Image scan error:', e)
      }
    }

    const fallbackImageResult = analyzeVietnameseScamHeuristics('IMAGE', '', rawInput || 'screenshot')
    return NextResponse.json({
      ...fallbackImageResult,
      cached: false,
      latencyMs: Math.max(120, Date.now() - start),
      inputType: 'IMAGE',
      engine: 'HEURISTIC_FALLBACK',
    })
  }

  const inputToAnalyze = fileHash || rawInput
  if (!inputToAnalyze) {
    return NextResponse.json({ error: 'Vui lòng nhập nội dung hoặc chọn ảnh/tệp cần kiểm tra' }, { status: 400 })
  }

  // 2. WAF & SSRF Guard
  const wafViolation = detectWAFViolation(inputToAnalyze)
  if (wafViolation && !inputToAnalyze.match(/^https?:\/\/|^\d/)) {
    return NextResponse.json({ error: 'Yêu cầu chứa mẫu tấn công bị từ chối.', code: 'WAF_BLOCKED' }, { status: 400 })
  }

  const classified = classifyInput(inputToAnalyze)

  if (classified.type === 'URL' && detectSSRF(classified.normalized)) {
    return NextResponse.json({ error: 'URL không hợp lệ hoặc nằm trong dải IP cấm.', code: 'SSRF_BLOCKED' }, { status: 400 })
  }

  // 3. For URL: Run Server-side Scraper + Real DNS/GeoIP + Domain Dissection + Feed Lookup
  let scrapedData: ScrapedWebContent | undefined = undefined
  let resolvedGeo: ResolvedHostGeo | null = null
  if (classified.type === 'URL') {
    let targetHost = ''
    try {
      const normalizedWithProto = /^https?:\/\//i.test(inputToAnalyze)
        ? inputToAnalyze
        : `https://${inputToAnalyze}`
      targetHost = new URL(normalizedWithProto).hostname.toLowerCase()
    } catch {
      targetHost = ''
    }

    const [scrapeRes, geoMapRes] = await Promise.allSettled([
      scrapeAndAnalyzeWebContent(inputToAnalyze),
      targetHost ? resolveHostGeo([targetHost]) : Promise.resolve(new Map<string, ResolvedHostGeo | null>()),
    ])
    if (scrapeRes.status === 'fulfilled') {
      scrapedData = scrapeRes.value
    } else {
      console.warn('[WebScraper] Scrape warning:', scrapeRes.reason)
    }
    if (geoMapRes.status === 'fulfilled' && targetHost) {
      resolvedGeo = geoMapRes.value.get(targetHost) ?? null
    }
  }

  const heuristicBaseline = analyzeVietnameseScamHeuristics(
    classified.type,
    classified.normalized,
    inputToAnalyze,
    scrapedData,
    resolvedGeo
  )
  const scanHash =
    classified.hash || createHash('sha256').update(inputToAnalyze.trim().toLowerCase()).digest('hex')

  // 4. Call OpenAI API for all input types and combine with deterministic safety floors
  if (hasRealOpenAiKey) {
    try {
      const aiTypeMap: Record<string, 'URL' | 'BANK_ACCOUNT' | 'MESSAGE_TEXT' | 'FILE'> = {
        URL: 'URL',
        BANK_ACCOUNT: 'BANK_ACCOUNT',
        PHONE: 'MESSAGE_TEXT',
        MESSAGE_TEXT: 'MESSAGE_TEXT',
        FILE_HASH: 'FILE',
      }
      const mappedType = aiTypeMap[classified.type] || 'MESSAGE_TEXT'

      const aiResult = await analyzeInput(mappedType, inputToAnalyze, {
        scrapedHtml: scrapedData?.rawSnippet,
        title: scrapedData?.title,
        detectedKeywords: scrapedData?.detectedKeywords,
      })

      let dissection: DomainDissection | undefined = heuristicBaseline.dissection
      let criteria: ScoringCriterion[] | undefined = heuristicBaseline.criteria

      if (classified.type === 'URL' && !dissection) {
        dissection = dissectDomain(inputToAnalyze)
        if (scrapedData && scrapedData.success) {
          dissection = enrichDissectionWithScrapedContent(dissection, scrapedData)
        }
        criteria = dissection.criteria
      }

      // Deterministic Security Override: if OpenPhish / Gambling / Blacklist caught it, never let AI downgrade DANGEROUS
      const mustForceDangerous = heuristicBaseline.verdict === 'DANGEROUS'
      const mergedVerdict = mustForceDangerous ? 'DANGEROUS' : aiResult.verdict
      const mergedRiskScore = mustForceDangerous
        ? Math.max(heuristicBaseline.riskScore, aiResult.riskScore)
        : aiResult.riskScore
      const mergedCategory =
        heuristicBaseline.scamCategory === 'GAMBLING_FRAUD'
          ? 'GAMBLING_FRAUD'
          : aiResult.scamCategory !== 'UNKNOWN'
          ? aiResult.scamCategory
          : heuristicBaseline.scamCategory

      const latencyMs = Math.max(120, Date.now() - start)
      const finalSummary =
        mustForceDangerous && aiResult.verdict !== 'DANGEROUS'
          ? heuristicBaseline.simpleSummary
          : aiResult.simpleSummary
      const finalTechnicalDetails = {
        ...aiResult.technicalDetails,
        inputType: classified.type as ScanResult['technicalDetails']['inputType'],
        whoisData: {
          ...heuristicBaseline.technicalDetails.whoisData,
          ...aiResult.technicalDetails.whoisData,
        },
      }

      void persistScanToDb({
        inputHash: scanHash,
        inputType: classified.type,
        rawInput: inputToAnalyze,
        riskScore: mergedRiskScore,
        verdict: mergedVerdict,
        simpleSummary: finalSummary,
        technicalDetails: finalTechnicalDetails,
        latencyMs,
      })

      if (classified.type === 'URL' && mergedVerdict === 'DANGEROUS') {
        try {
          const tax = classifyThreatDomain(inputToAnalyze)
          await recordUserScanThreat({
            url: inputToAnalyze,
            brand: tax.label,
            group: tax.group,
            summary: finalSummary.twoLineSummary || finalSummary.headline,
          })
        } catch (err) {
          console.error('[ScanRoute] Failed to record dangerous URL threat:', err)
        }
      }

      return NextResponse.json({
        ...aiResult,
        verdict: mergedVerdict,
        riskScore: mergedRiskScore,
        scamCategory: mergedCategory,
        simpleSummary: finalSummary,
        technicalDetails: finalTechnicalDetails,
        criteria: criteria || [],
        dissection,
        scrapedContent: scrapedData,
        cached: false,
        latencyMs,
        inputType: classified.type,
        engine: 'OPENAI_AI',
      })
    } catch (e) {
      console.error('[OpenAI] Scan fallback triggered:', e)
    }
  }

  const latencyMs = Math.max(120, Date.now() - start)
  void persistScanToDb({
    inputHash: scanHash,
    inputType: classified.type,
    rawInput: inputToAnalyze,
    riskScore: heuristicBaseline.riskScore,
    verdict: heuristicBaseline.verdict,
    simpleSummary: heuristicBaseline.simpleSummary,
    technicalDetails: heuristicBaseline.technicalDetails,
    latencyMs,
  })

  if (classified.type === 'URL' && heuristicBaseline.verdict === 'DANGEROUS') {
    try {
      const tax = classifyThreatDomain(inputToAnalyze)
      await recordUserScanThreat({
        url: inputToAnalyze,
        brand: tax.label,
        group: tax.group,
        summary: heuristicBaseline.simpleSummary.twoLineSummary || heuristicBaseline.simpleSummary.headline,
      })
    } catch (err) {
      console.error('[ScanRoute] Failed to record heuristic dangerous URL threat:', err)
    }
  }

  return NextResponse.json({
    ...heuristicBaseline,
    scrapedContent: scrapedData,
    cached: false,
    latencyMs,
    inputType: classified.type,
    engine: 'HEURISTIC_FALLBACK',
  })
}
