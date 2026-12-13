// lib/web-scraper.ts
// Real-time server-side Web Content & Source Code Scraper for Forensic Deep-Scan

export interface ScrapedWebContent {
  success: boolean
  url: string
  finalUrl: string
  statusCode: number
  title: string
  metaDescription: string
  redirectChain: string[]
  detectedKeywords: string[]
  isGamblingContent: boolean
  isPhishingContent: boolean
  gamblingSignals: string[]
  phishingSignals: string[]
  externalScripts: string[]
  formDestinations: string[]
  serverBanner?: string
  rawSnippet: string
  error?: string
}

const GAMBLING_TERMS = [
  'casino', 'slot', 'slots', 'baccarat', 'sweet bonanza', 'aviator',
  'sportsbook', 'tài xỉu', 'tai xiu', 'chẵn lẻ', 'chan le', 'clzl',
  'xóc đĩa', 'soc dia', 'nổ hũ', 'no hu', 'bầu cua', 'bau cua',
  'cược', 'tiền cược', 'đặt cược', 'kèo bóng', 'nhà cái', 'nạp tiền cược',
  'mở tài khoản cược', 'rút tiền thắng', 'kubet', 'thabet', 'sunwin',
  'go88', 'b52', 'fb88', 'w88', 'shbet', 'new88', 'jun88', '789club',
  'game bài đổi thưởng', 'bắn cá đổi thưởng', 'live casino'
]

const PHISHING_TERMS = [
  'cập nhật sinh trắc học', 'định danh vneid', 'bộ công an thông báo',
  'phạt nguội vi phạm giao thông', 'hóa đơn tiền điện evn', 'cắt điện nếu không nộp',
  'khóa tài khoản ngân hàng', 'xác thực otp', 'nhập mật khẩu ibanking',
  'nhận quà tri ân khách hàng', 'bấm vào đây để nhận tiền', 'khoản vay ưu đãi giải ngân ngay'
]

export async function scrapeAndAnalyzeWebContent(targetUrl: string): Promise<ScrapedWebContent> {
  const normalizedUrl = targetUrl.startsWith('http') ? targetUrl : `https://${targetUrl}`
  const redirectChain: string[] = [normalizedUrl]
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 3500)

  try {
    const res = await fetch(normalizedUrl, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7',
        'Cache-Control': 'no-cache',
      },
      signal: controller.signal,
      redirect: 'follow',
    })

    clearTimeout(timeout)

    const finalUrl = res.url || normalizedUrl
    if (finalUrl !== normalizedUrl) {
      redirectChain.push(finalUrl)
    }

    const html = await res.text()
    const serverBanner = res.headers.get('server') || undefined

    // 1. Extract Title
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)
    const title = titleMatch ? titleMatch[1].trim() : ''

    // 2. Extract Meta Description
    const metaDescMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i) ||
                          html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i) ||
                          html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']*)["']/i)
    const metaDescription = metaDescMatch ? metaDescMatch[1].trim() : ''

    // 3. Extract External Scripts
    const scriptRegex = /<script[^>]+src=["']([^"']+)["']/gi
    const externalScripts: string[] = []
    let scriptMatch: RegExpExecArray | null
    while ((scriptMatch = scriptRegex.exec(html)) !== null) {
      externalScripts.push(scriptMatch[1])
      if (externalScripts.length >= 8) break
    }

    // 4. Extract Form Destinations
    const formRegex = /<form[^>]+action=["']([^"']+)["']/gi
    const formDestinations: string[] = []
    let formMatch: RegExpExecArray | null
    while ((formMatch = formRegex.exec(html)) !== null) {
      formDestinations.push(formMatch[1])
      if (formDestinations.length >= 5) break
    }

    // 5. Clean text for keyword scanning
    const cleanText = (title + ' ' + metaDescription + ' ' + html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')).toLowerCase()

    // 6. Detect Gambling Signals
    const detectedKeywords: string[] = []
    const gamblingSignals: string[] = []
    for (const term of GAMBLING_TERMS) {
      if (cleanText.includes(term)) {
        detectedKeywords.push(term)
        gamblingSignals.push(`Phát hiện từ khóa cờ bạc: "${term}"`)
      }
    }

    // 7. Detect Phishing Signals
    const phishingSignals: string[] = []
    for (const term of PHISHING_TERMS) {
      if (cleanText.includes(term)) {
        detectedKeywords.push(term)
        phishingSignals.push(`Phát hiện bẫy mạo danh: "${term}"`)
      }
    }

    const rawSnippet = cleanText.slice(0, 800)

    return {
      success: true,
      url: targetUrl,
      finalUrl,
      statusCode: res.status,
      title,
      metaDescription,
      redirectChain,
      detectedKeywords: Array.from(new Set(detectedKeywords)),
      isGamblingContent: gamblingSignals.length > 0,
      isPhishingContent: phishingSignals.length > 0,
      gamblingSignals,
      phishingSignals,
      externalScripts,
      formDestinations,
      serverBanner,
      rawSnippet,
    }
  } catch (err) {
    clearTimeout(timeout)
    return {
      success: false,
      url: targetUrl,
      finalUrl: normalizedUrl,
      statusCode: 0,
      title: '',
      metaDescription: '',
      redirectChain,
      detectedKeywords: [],
      isGamblingContent: false,
      isPhishingContent: false,
      gamblingSignals: [],
      phishingSignals: [],
      externalScripts: [],
      formDestinations: [],
      rawSnippet: '',
      error: err instanceof Error ? err.message : 'Không thể kết nối đến máy chủ trang đích',
    }
  }
}
