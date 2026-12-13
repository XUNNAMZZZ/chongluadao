// app/api/scan/file/route.ts
// Secure Multi-Layer File Malware, Botnet, Suspicious Command & Pirated Crack Scanner Endpoint
// Enforces strict extension whitelist (anti-RCE), 25MB binary limit (+2GB smart chunk scan), and instant post-scan file deletion.

import { NextRequest, NextResponse } from 'next/server'
import {
  MAX_FULL_UPLOAD_BYTES,
  MAX_SMART_SCAN_FILE_BYTES,
  validateFileExtensionSecurity,
  quarantineAndScanBuffer,
} from '@/lib/file-scanner'
import { analyzeInput } from '@/lib/ai'
import { getClientIP } from '@/lib/waf'
import { mockStore } from '@/lib/mock-store'

export async function POST(request: NextRequest) {
  const start = Date.now()
  const ip = getClientIP(request.headers)

  if (mockStore.featureFlags.maintenanceMode) {
    return NextResponse.json(
      { error: 'Hệ thống đang bảo trì nâng cấp bảo mật. Vui lòng thử lại sau.', code: 'MAINTENANCE_MODE' },
      { status: 503 }
    )
  }

  const isMockBlocked = mockStore.blockedIps.find((b) => b.ipAddress === ip && b.isActive)
  if (isMockBlocked) {
    return NextResponse.json(
      { error: 'Địa chỉ IP của bạn đã bị khóa do vi phạm chính sách bảo mật.', code: 'IP_BLOCKED' },
      { status: 403 }
    )
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json(
      { error: 'Yêu cầu tải tệp không hợp lệ (cần định dạng multipart/form-data).' },
      { status: 400 }
    )
  }

  const mode = (formData.get('mode') as string) || 'full'
  let scanBuffer: Buffer
  let originalFileName = ''
  let declaredFileSize = 0
  let clientSha256: string | undefined
  let scanMode: 'FULL_BINARY' | 'SMART_CHUNK_HASH' = 'FULL_BINARY'

  if (mode === 'smart_chunk') {
    // Smart scan mode for large files (25 MB -> 2 GB): client sends head + tail chunks + SHA-256
    scanMode = 'SMART_CHUNK_HASH'
    originalFileName = ((formData.get('fileName') as string) || '').trim()
    declaredFileSize = Number(formData.get('fileSize') || 0)
    clientSha256 = ((formData.get('clientSha256') as string) || '').trim() || undefined

    if (declaredFileSize > MAX_SMART_SCAN_FILE_BYTES) {
      return NextResponse.json(
        { error: 'Dung lượng tệp vượt quá ngưỡng hỗ trợ tối đa (2 GB).' },
        { status: 400 }
      )
    }

    const headBlob = formData.get('headChunk') as File | null
    const tailBlob = formData.get('tailChunk') as File | null
    if (!headBlob || !originalFileName) {
      return NextResponse.json({ error: 'Thiếu dữ liệu phân đoạn tệp để quét.' }, { status: 400 })
    }

    const headBuf = Buffer.from(await headBlob.arrayBuffer())
    const tailBuf = tailBlob ? Buffer.from(await tailBlob.arrayBuffer()) : Buffer.alloc(0)
    if (headBuf.length + tailBuf.length > MAX_FULL_UPLOAD_BYTES) {
      return NextResponse.json({ error: 'Phân đoạn dữ liệu vượt quá giới hạn cho phép.' }, { status: 400 })
    }
    scanBuffer = Buffer.concat([headBuf, Buffer.from('\n---CHUNK_BOUNDARY---\n'), tailBuf])
  } else {
    const uploaded = formData.get('file') as File | null
    if (!uploaded) {
      return NextResponse.json({ error: 'Vui lòng chọn tệp tin cần kiểm tra mã độc.' }, { status: 400 })
    }
    originalFileName = uploaded.name
    declaredFileSize = uploaded.size

    if (declaredFileSize === 0) {
      return NextResponse.json({ error: 'Tệp tin rỗng (0 byte), không có dữ liệu để quét.' }, { status: 400 })
    }

    if (declaredFileSize > MAX_FULL_UPLOAD_BYTES) {
      return NextResponse.json(
        {
          error: `Tệp vượt quá giới hạn tải trực tiếp 25 MB (${(declaredFileSize / (1024 * 1024)).toFixed(1)} MB). Hãy dùng chế độ Quét Thông Minh trên giao diện.`,
          code: 'FILE_TOO_LARGE',
        },
        { status: 413 }
      )
    }

    scanBuffer = Buffer.from(await uploaded.arrayBuffer())
  }

  // Strict Anti-RCE / Web-Shell Whitelist Check BEFORE touching disk
  const securityValidation = validateFileExtensionSecurity(originalFileName)
  if (!securityValidation.valid) {
    return NextResponse.json(
      {
        error: securityValidation.reason || 'Loại tệp không được phép tải lên.',
        code: 'EXTENSION_BLOCKED',
      },
      { status: 400 }
    )
  }

  // Run Quarantine Static Scanner (guaranteed file deletion inside finally block)
  const forensics = await quarantineAndScanBuffer({
    buffer: scanBuffer,
    originalFileName: securityValidation.sanitizedDisplayName,
    declaredFileSize,
    clientSha256,
    scanMode,
  })

  // Build sanitized telemetry summary for OpenAI analysis (never sending raw executable bytes)
  const telemetrySummary = [
    `- Tên tệp: ${forensics.fileName} (${(forensics.fileSize / 1024).toFixed(1)} KB)`,
    `- Định dạng thực tế (Magic Bytes): ${forensics.detectedMagicFormat}`,
    `- SHA-256: ${forensics.sha256}`,
    `- Độ hỗn loạn Shannon Entropy: ${forensics.entropy}/8.0`,
    `- Phát hiện giả mạo đuôi tệp: ${forensics.extensionSpoofed ? 'CÓ (NGUY HIỂM)' : 'Không'}`,
    `- Chữ ký Virus/Trojan: ${forensics.virusIndicators.length ? forensics.virusIndicators.join('; ') : 'Không phát hiện'}`,
    `- Dấu hiệu Botnet/RAT/C2: ${forensics.botnetIndicators.length ? forensics.botnetIndicators.join('; ') : 'Không phát hiện'}`,
    `- Tệp lệnh lạ / Macro độc hại: ${forensics.suspiciousCommands.length ? forensics.suspiciousCommands.join('; ') : 'Không phát hiện'}`,
    `- Dấu hiệu Phần mềm Crack / Game Crack lậu: ${forensics.crackWarning.detected ? forensics.crackWarning.matchedTools.join(', ') : 'Không'}`,
    `- Đã tự động xóa tệp tạm sau khi quét: ${forensics.quarantineDeleted ? 'ĐÃ XÓA VĨNH VIỄN' : 'Cảnh báo'}`,
  ].join('\n')

  const hasRealOpenAiKey =
    Boolean(process.env.OPENAI_API_KEY) && !process.env.OPENAI_API_KEY?.includes('placeholder')

  const baseWhoisData: Record<string, string> = {
    'Tên tệp kiểm tra': forensics.fileName,
    'Kích thước tệp': `${(forensics.fileSize / 1024).toFixed(2)} KB`,
    'Định dạng Magic Bytes': forensics.detectedMagicFormat,
    'Mã băm SHA-256': forensics.sha256,
    'Mã băm MD5': forensics.md5,
    'Shannon Entropy': `${forensics.entropy} / 8.0`,
    'Cơ chế lưu trữ Server': forensics.quarantineDeleted
      ? `Đã tự động xóa vĩnh viễn sau ${forensics.quarantineRetentionMs}ms (0 byte tồn đọng)`
      : 'Đã cô lập trong bộ nhớ tạm',
  }

  if (hasRealOpenAiKey) {
    try {
      const aiResult = await analyzeInput('FILE', forensics.fileName, {
        fileTelemetrySummary: telemetrySummary,
      })

      // Enforce hard deterministic security floors so malware or crack warnings can never be downgraded
      const finalVerdict =
        forensics.verdict === 'DANGEROUS'
          ? 'DANGEROUS'
          : aiResult.verdict

      const finalRiskScore =
        forensics.verdict === 'DANGEROUS'
          ? Math.max(forensics.computedRiskScore, aiResult.riskScore)
          : aiResult.riskScore

      const finalCategory = forensics.crackWarning.detected && forensics.virusIndicators.length === 0 && forensics.botnetIndicators.length === 0
        ? 'PIRATED_SOFTWARE'
        : forensics.verdict === 'DANGEROUS'
        ? 'MALWARE'
        : aiResult.scamCategory

      return NextResponse.json({
        ...aiResult,
        verdict: finalVerdict,
        riskScore: finalRiskScore,
        scamCategory: finalCategory,
        technicalDetails: {
          ...aiResult.technicalDetails,
          inputType: 'FILE',
          sha256: forensics.sha256,
          whoisData: {
            ...baseWhoisData,
            ...aiResult.technicalDetails.whoisData,
          },
        },
        fileForensics: forensics,
        cached: false,
        latencyMs: Math.max(120, Date.now() - start),
        inputType: 'FILE',
        engine: 'OPENAI_AI',
      })
    } catch (e) {
      console.warn('[FileScanner AI] Fallback to deterministic malware report:', e)
    }
  }

  // Deterministic Fallback Report when OpenAI is unreachable
  const isMalware =
    forensics.virusIndicators.length > 0 ||
    forensics.botnetIndicators.length > 0 ||
    forensics.suspiciousCommands.length > 0

  const isCrack = forensics.crackWarning.detected

  const headline = isMalware
    ? `⛔ NGUY HIỂM CAO: Phát hiện ${forensics.findings[0]?.title || 'mã độc / virus / tệp lệnh nguy hiểm'}!`
    : isCrack
    ? '⚠️ CẢNH BÁO RỦI RO CAO: Phát hiện tệp Phần mềm Crack / Game lậu tiềm ẩn nguy cơ lộ dữ liệu!'
    : '✓ Tệp tin sạch: Chưa phát hiện mã độc, virus, botnet hay lệnh bất thường'

  const twoLineSummary = isMalware
    ? `Hệ thống phát hiện ${forensics.findings.length} dấu hiệu nguy hiểm (${forensics.findings.map((f) => f.title).slice(0, 2).join('; ')}). Tuyệt đối không mở hoặc chạy tệp này trên thiết bị!`
    : isCrack
    ? `Tệp mang dấu hiệu công cụ bẻ khóa bản quyền (${forensics.crackWarning.matchedTools.join(', ')}). Phần mềm lậu thường bị tin tặc chèn ngầm Info-Stealer đánh cắp mật khẩu, cookie mạng xã hội và tài khoản ngân hàng.`
    : 'Đã kiểm tra cấu trúc nhị phân Magic Bytes, độ hỗn loạn Entropy, chữ ký Virus/Botnet và tệp lệnh tĩnh. Tệp tạm đã được xóa khỏi máy chủ.'

  const actionItems = isMalware
    ? [
        'Xóa vĩnh viễn tệp này khỏi máy tính/điện thoại ngay lập tức (Shift + Delete), tuyệt đối KHÔNG mở tệp',
        'Nếu đã lỡ chạy tệp: Ngắt kết nối mạng Internet ngay, bật Windows Defender Offline Scan và đổi mật khẩu ngân hàng/email trên một thiết bị sạch khác',
        'Kiểm tra và gỡ bỏ các quyền Trợ năng (Accessibility) lạ nếu bạn đang dùng điện thoại Android',
      ]
    : isCrack
    ? [
        'Không tắt Windows Defender theo hướng dẫn của các trang tải game/phần mềm crack',
        'Xóa tệp crack/keygen để tránh bị cài ngầm mã độc lấy cắp cookie Facebook, Zalo và mật khẩu trình duyệt',
        'Sử dụng phần mềm bản quyền hoặc các phần mềm mã nguồn mở miễn phí an toàn thay thế',
      ]
    : [
        'Chỉ mở tệp khi bạn xác nhận rõ người gửi và nguồn tải về chính thống',
        'Luôn duy trì bật trình bảo vệ thời gian thực (Windows Security / Antivirus)',
        'Không cấp quyền quản trị viên (Run as Administrator) cho các ứng dụng không rõ nguồn gốc',
      ]

  return NextResponse.json({
    verdict: forensics.verdict,
    riskScore: forensics.computedRiskScore,
    simpleSummary: {
      headline,
      twoLineSummary,
      actionItems,
    },
    technicalDetails: {
      inputType: 'FILE',
      redirectChain: [],
      sha256: forensics.sha256,
      whoisData: baseWhoisData,
    },
    contextMismatch: {
      detected: forensics.extensionSpoofed || isCrack,
      claimedIdentity: isCrack ? 'Bản cài đặt phần mềm / trò chơi' : undefined,
      mismatchExplanation: isCrack
        ? 'Tệp cài đặt không có chữ ký số gốc của nhà phát hành, đã bị can thiệp bởi công cụ bẻ khóa lậu.'
        : undefined,
      newsEvidence: [],
    },
    scamCategory: isMalware ? 'MALWARE' : isCrack ? 'PIRATED_SOFTWARE' : 'UNKNOWN',
    fileForensics: forensics,
    cached: false,
    latencyMs: Math.max(120, Date.now() - start),
    inputType: 'FILE',
    engine: 'HEURISTIC_FALLBACK',
  })
}
