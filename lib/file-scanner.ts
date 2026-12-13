// lib/file-scanner.ts
// Multi-Layer Static Malware, Virus, Botnet, Suspicious Command & Crack Scanner
// SECURITY INVARIANT: Never executes, evals, or spawns any uploaded file.
// Uses isolated 0o600 UUID quarantine storage with guaranteed try/finally auto-deletion.

import crypto from 'crypto'
import fs from 'fs/promises'
import os from 'os'
import path from 'path'

export const MAX_FULL_UPLOAD_BYTES = 25 * 1024 * 1024 // 25 MB optimal binary upload limit for server stability
export const MAX_SMART_SCAN_FILE_BYTES = 2 * 1024 * 1024 * 1024 // 2 GB client-assisted hash + header/tail chunk scan
export const QUARANTINE_MAX_AGE_MS = 60_000 // Purge any orphan file > 60s
const HIGH_ENTROPY_THRESHOLD = 7.25
const MAX_STRING_SCAN_BYTES = 2 * 1024 * 1024 // Inspect up to 2 MB of ASCII/UTF-16 strings quickly

export const BLOCKED_SERVER_EXEC_EXTENSIONS = [
  '.php', '.phtml', '.php3', '.php4', '.php5', '.phar',
  '.jsp', '.jspx', '.asp', '.aspx', '.ashx', '.asmx',
  '.cgi', '.pl', '.htaccess', '.htpasswd', '.env', '.config',
  '.sh', '.bash', '.csh', '.ksh', '.pyw', '.wsgi',
] as const

export const ALLOWED_SCAN_EXTENSIONS = [
  '.exe', '.msi', '.dll', '.sys', '.apk', '.ipa',
  '.zip', '.rar', '.7z', '.gz', '.tar', '.iso', '.dmg',
  '.pdf', '.doc', '.docx', '.docm', '.xls', '.xlsx', '.xlsm', '.ppt', '.pptx',
  '.txt', '.log', '.csv', '.json', '.xml',
  '.js', '.vbs', '.bat', '.cmd', '.ps1', '.jar', '.scr', '.lnk',
] as const

export interface FileThreatFinding {
  id: string
  category: 'VIRUS_MALWARE' | 'BOTNET_C2' | 'SUSPICIOUS_COMMAND' | 'SPOOFING' | 'PIRATED_CRACK'
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM'
  title: string
  description: string
  matchedIndicator: string
}

export interface CrackWarningReport {
  detected: boolean
  matchedTools: string[]
  warningHeadline: string
  dataLeakRisks: string[]
}

export interface FileForensicsReport {
  fileName: string
  fileExtension: string
  fileSize: number
  scanMode: 'FULL_BINARY' | 'SMART_CHUNK_HASH'
  sha256: string
  md5: string
  detectedMagicFormat: string
  entropy: number
  extensionSpoofed: boolean
  quarantineDeleted: boolean
  quarantineRetentionMs: number
  malwareBazaarMatch?: {
    matched: boolean
    signature?: string
    tags?: string[]
  }
  findings: FileThreatFinding[]
  virusIndicators: string[]
  botnetIndicators: string[]
  suspiciousCommands: string[]
  crackWarning: CrackWarningReport
  computedRiskScore: number
  verdict: 'SAFE' | 'SUSPICIOUS' | 'DANGEROUS'
}

export function getQuarantineDir(): string {
  return path.join(os.tmpdir(), 'digital-shield-quarantine')
}

export function validateFileExtensionSecurity(rawFileName: string): {
  valid: boolean
  sanitizedDisplayName: string
  extension: string
  reason?: string
} {
  if (!rawFileName || rawFileName.includes('\0')) {
    return {
      valid: false,
      sanitizedDisplayName: 'invalid',
      extension: '',
      reason: 'Tên tệp không hợp lệ hoặc chứa ký tự điều khiển độc hại.',
    }
  }

  const baseName = path.basename(rawFileName).replace(/[^\w.\- ()[\]\u00C0-\u1EF9]/g, '_')
  const lower = baseName.toLowerCase()
  const ext = path.extname(lower)

  if (!ext) {
    return {
      valid: false,
      sanitizedDisplayName: baseName,
      extension: '',
      reason: 'Tệp không có phần mở rộng rõ ràng. Vui lòng chỉ tải lên các định dạng được phép kiểm tra.',
    }
  }

  // Block server-side web-shells / RCE scripts (even embedded in multi-extensions like shell.php.jpg or cmd.jsp)
  for (const blocked of BLOCKED_SERVER_EXEC_EXTENSIONS) {
    if (lower.endsWith(blocked) || lower.includes(`${blocked}.`)) {
      return {
        valid: false,
        sanitizedDisplayName: baseName,
        extension: ext,
        reason: `Định dạng máy chủ "${blocked}" bị chặn nghiêm ngặt bởi tường lửa chống Web-Shell / thực thi lệnh từ xa (Anti-RCE).`,
      }
    }
  }

  const isAllowed = (ALLOWED_SCAN_EXTENSIONS as readonly string[]).includes(ext)
  if (!isAllowed) {
    return {
      valid: false,
      sanitizedDisplayName: baseName,
      extension: ext,
      reason: `Định dạng "${ext}" nằm ngoài danh sách cho phép quét an toàn. Hỗ trợ: .exe, .apk, .zip, .rar, .7z, .pdf, .docx, .xlsx, .txt, .bat, .ps1, .js, .dll, .msi, .iso.`,
    }
  }

  return {
    valid: true,
    sanitizedDisplayName: baseName.slice(0, 140),
    extension: ext,
  }
}

export function detectMagicBytesFormat(buf: Buffer): string {
  if (buf.length >= 2 && buf[0] === 0x4d && buf[1] === 0x5a) {
    return 'PE32/PE64 Windows Executable (MZ)'
  }
  if (buf.length >= 4 && buf[0] === 0x7f && buf[1] === 0x45 && buf[2] === 0x4c && buf[3] === 0x46) {
    return 'Linux ELF Executable'
  }
  if (buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04) {
    return 'ZIP / APK / Office OpenXML Archive (PK)'
  }
  if (buf.length >= 4 && buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46) {
    return 'PDF Document (%PDF)'
  }
  if (buf.length >= 6 && buf[0] === 0x52 && buf[1] === 0x61 && buf[2] === 0x72 && buf[3] === 0x21) {
    return 'RAR Compressed Archive'
  }
  if (buf.length >= 6 && buf[0] === 0x37 && buf[1] === 0x7a && buf[2] === 0xbc && buf[3] === 0xaf) {
    return '7-Zip Archive (7z)'
  }
  if (buf.length >= 8 && buf[0] === 0xd0 && buf[1] === 0xcf && buf[2] === 0x11 && buf[3] === 0xe0) {
    return 'MS Office Legacy OLE2 Compound Document'
  }
  return 'Plain Text / Script / Data Stream'
}

export function computeShannonEntropy(buf: Buffer): number {
  if (buf.length === 0) return 0
  const sample = buf.length > 512 * 1024 ? buf.subarray(0, 512 * 1024) : buf
  const counts = new Uint32Array(256)
  for (let i = 0; i < sample.length; i++) {
    counts[sample[i]]++
  }
  let entropy = 0
  const len = sample.length
  for (let i = 0; i < 256; i++) {
    if (counts[i] > 0) {
      const p = counts[i] / len
      entropy -= p * Math.log2(p)
    }
  }
  return Number(entropy.toFixed(2))
}

function extractSearchableStrings(buf: Buffer): string {
  const slice = buf.length > MAX_STRING_SCAN_BYTES ? buf.subarray(0, MAX_STRING_SCAN_BYTES) : buf
  // Combine Latin1 raw view + UTF-16LE stripped nulls so wide-char PE strings are also matched
  const rawAscii = slice.toString('latin1')
  const deNulled = rawAscii.replace(/\0/g, '')
  return `${rawAscii}\n${deNulled}`
}

function detectSpoofingFindings(fileName: string, ext: string, magic: string): FileThreatFinding[] {
  const findings: FileThreatFinding[] = []
  const lower = fileName.toLowerCase()

  // Double extension trap: e.g. hoadon.pdf.exe, anh-can-cuoc.jpg.scr, bienlai.docx.bat
  if (/\.(pdf|doc|docx|xls|xlsx|jpg|jpeg|png|mp4|txt)\.(exe|scr|bat|cmd|vbs|ps1|js|lnk)$/i.test(lower)) {
    findings.push({
      id: 'double_ext_spoof',
      category: 'SPOOFING',
      severity: 'CRITICAL',
      title: 'Ngụy trang hai đuôi tệp để lừa người dùng click chạy mã độc',
      description: `Tên tệp "${fileName}" giả vờ là tài liệu/hình ảnh nhưng thực chất là tệp thực thi (${ext}).`,
      matchedIndicator: fileName,
    })
  }

  // Document extension hiding real Windows PE executable (MZ header)
  const docExts = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.txt', '.csv', '.json']
  if (docExts.includes(ext) && magic.includes('MZ')) {
    findings.push({
      id: 'magic_mismatch_mz',
      category: 'SPOOFING',
      severity: 'CRITICAL',
      title: 'Giả mạo định dạng: Ruột là tệp thực thi .EXE (MZ) ẩn dưới vỏ tài liệu',
      description: `Đuôi tệp là "${ext}" nhưng cấu trúc nhị phân Magic Bytes bên trong là chương trình thực thi Windows PE.`,
      matchedIndicator: `${ext} != ${magic}`,
    })
  }

  return findings
}

function scanVirusAndTrojanFindings(content: string, magic: string, entropy: number, ext: string): FileThreatFinding[] {
  const findings: FileThreatFinding[] = []

  if (content.includes('EICAR-STANDARD-ANTIVIRUS-TEST-FILE')) {
    findings.push({
      id: 'eicar_test_virus',
      category: 'VIRUS_MALWARE',
      severity: 'CRITICAL',
      title: 'Phát hiện mẫu chữ ký Virus chuẩn quốc tế (EICAR Antivirus Signature)',
      description: 'Tệp chứa chuỗi kiểm thử nhận diện Virus tiêu chuẩn EICAR, xác nhận động cơ diệt virus hoạt động chính xác.',
      matchedIndicator: 'EICAR-STANDARD-ANTIVIRUS-TEST-FILE',
    })
  }

  const trojanApis: Array<{ pattern: RegExp; label: string; desc: string }> = [
    {
      pattern: /VirtualAllocEx[\s\S]{0,400}WriteProcessMemory|CreateRemoteThread|NtUnmapViewOfSection/i,
      label: 'Kỹ thuật tiêm mã độc vào tiến trình (Process Injection / Hollowing)',
      desc: 'Tệp gọi chuỗi API cấp thấp dùng để cấy Trojan ẩn vào tiến trình hệ thống Windows.',
    },
    {
      pattern: /SetWindowsHookEx|GetAsyncKeyState/i,
      label: 'Dấu hiệu Keylogger theo dõi thao tác bàn phím',
      desc: 'Phát hiện hàm bắt phím gõ ngầm, có nguy cơ đánh cắp mật khẩu ngân hàng và tài khoản cá nhân.',
    },
    {
      pattern: /BIND_ACCESSIBILITY_SERVICE[\s\S]{0,600}(READ_SMS|RECEIVE_SMS)|android\.accessibilityservice/i,
      label: 'Mã độc Android APK chiếm quyền Trợ năng & đọc trộm mã OTP (Bẫy VNeID/Ngân hàng giả)',
      desc: 'Tệp cài đặt Android yêu cầu quyền Accessibility và đọc SMS để tự động chiếm quyền điều khiển điện thoại và rút tiền.',
    },
    {
      pattern: /UPX0|UPX1|Themida|VMProtect/i,
      label: 'Tệp thực thi bị nén / che giấu mã nguồn (Packer Obfuscation)',
      desc: 'Chương trình sử dụng bộ đóng gói che giấu chữ ký thường gặp ở mã độc hoặc công cụ can thiệp bất hợp pháp.',
    },
  ]

  for (const rule of trojanApis) {
    const match = content.match(rule.pattern)
    if (match) {
      findings.push({
        id: `virus_${rule.label.slice(0, 18)}`,
        category: 'VIRUS_MALWARE',
        severity: 'HIGH',
        title: rule.label,
        description: rule.desc,
        matchedIndicator: match[0].slice(0, 48),
      })
    }
  }

  if (magic.includes('MZ') && entropy >= HIGH_ENTROPY_THRESHOLD && ['.exe', '.dll', '.scr'].includes(ext)) {
    findings.push({
      id: 'high_entropy_packed_pe',
      category: 'VIRUS_MALWARE',
      severity: 'MEDIUM',
      title: `Độ hỗn loạn nhị phân cao bất thường (Entropy ${entropy}/8.0)`,
      description: 'Dữ liệu bên trong tệp thực thi bị mã hóa dày đặc, dấu hiệu điển hình của Crypter/Ransomware giấu mã độc.',
      matchedIndicator: `Shannon Entropy = ${entropy}`,
    })
  }

  return findings
}

function scanBotnetAndC2Findings(content: string): FileThreatFinding[] {
  const findings: FileThreatFinding[] = []
  const botnetRules: Array<{ id: string; pattern: RegExp; title: string; desc: string }> = [
    {
      id: 'rat_family',
      pattern: /\b(AsyncRAT|NjRAT|QuasarRAT|Remcos|DarkComet|NanoCore|CobaltStrike|Meterpreter|PlugX)\b/i,
      title: 'Phát hiện họ mã độc điều khiển từ xa (RAT / Backdoor C2)',
      desc: 'Tệp chứa định danh của công cụ chiếm quyền điều khiển máy tính từ xa nguy hiểm.',
    },
    {
      id: 'ddos_botnet',
      pattern: /\b(Mirai|Gafgyt|Qbot|Emotet|TrickBot|Mozi|XorDDoS)\b|udpflood|synflood|httpflood/i,
      title: 'Phát hiện mã nguồn mạng máy tính ma (Botnet DDoS)',
      desc: 'Biến thiết bị của nạn nhân thành mắt xích trong mạng lưới phát tán tấn công từ chối dịch vụ DDoS.',
    },
    {
      id: 'infostealer_family',
      pattern: /\b(RedLine|LummaC2|LummaStealer|Vidar|RaccoonStealer|AgentTesla|FormBook|Lokibot)\b|Login Data\\Local State/i,
      title: 'Phát hiện mã độc đánh cắp dữ liệu trình duyệt (Info-Stealer)',
      desc: 'Chuyên trích xuất mật khẩu lưu sẵn, Cookie đăng nhập Facebook/Zalo/Gmail và ví tiền số trên máy nạn nhân.',
    },
    {
      id: 'webhook_exfil',
      pattern: /discord(app)?\.com\/api\/webhooks\/\d+\/[A-Za-z0-9_-]+|api\.telegram\.org\/bot\d+:[A-Za-z0-9_-]+/i,
      title: 'Phát hiện kênh tuồn dữ liệu ngầm qua Discord Webhook / Telegram Bot C2',
      desc: 'Kẻ tấn công cài sẵn đường dẫn API để tự động gửi dữ liệu đánh cắp từ máy bạn về máy chủ của hacker.',
    },
    {
      id: 'cryptominer_bot',
      pattern: /stratum\+tcp:\/\/|xmrig|cryptonight|moneroocean|nanopool\.org/i,
      title: 'Phát hiện mã độc đào tiền ảo ngầm (Cryptojacking Botnet)',
      desc: 'Chiếm dụng 100% tài nguyên CPU/GPU để đào tiền mã hóa trái phép cho tin tặc.',
    },
  ]

  for (const r of botnetRules) {
    const m = content.match(r.pattern)
    if (m) {
      findings.push({
        id: r.id,
        category: 'BOTNET_C2',
        severity: 'CRITICAL',
        title: r.title,
        description: r.desc,
        matchedIndicator: m[0].slice(0, 60),
      })
    }
  }

  return findings
}

function scanSuspiciousCommandFindings(content: string): FileThreatFinding[] {
  const findings: FileThreatFinding[] = []
  const cmdRules: Array<{ id: string; pattern: RegExp; title: string; desc: string }> = [
    {
      id: 'ps_encoded_hidden',
      pattern: /powershell(\.exe)?\s+[^\n]{0,120}(-enc|-encodedcommand|-w\s+hidden|-windowstyle\s+hidden|-ep\s+bypass)/i,
      title: 'Tệp lệnh PowerShell chạy ẩn / mã hóa Base64 đáng ngờ',
      desc: 'Kỹ thuật phổ biến nhất của Dropper để tải và chạy mã độc không hiện cửa sổ trên Windows.',
    },
    {
      id: 'ps_download_exec',
      pattern: /\b(Invoke-Expression|IEX\s*\(|Net\.WebClient|DownloadString|DownloadFile|Invoke-WebRequest)\b/i,
      title: 'Lệnh tải và thực thi tập lệnh từ xa qua mạng (Fileless Dropper)',
      desc: 'Tự động kết nối máy chủ lạ để kéo payload độc hại vào bộ nhớ RAM.',
    },
    {
      id: 'lolbin_abuse',
      pattern: /\b(certutil(\.exe)?\s+-urlcache|bitsadmin\s+\/transfer|mshta(\.exe)?\s+http|regsvr32\s+\/s\s+\/n|wmic\s+process\s+call\s+create)\b/i,
      title: 'Lợi dụng công cụ hệ thống Windows (LOLBins) để vượt tường lửa',
      desc: 'Sử dụng tiện ích hệ thống hợp lệ để tải mã độc nhằm qua mặt phần mềm diệt virus.',
    },
    {
      id: 'ransomware_shadow_wiper',
      pattern: /vssadmin(\.exe)?\s+delete\s+shadows|wbadmin\s+delete\s+catalog|bcdedit\s+\/set\s+\{default\}\s+recoveryenabled\s+no/i,
      title: 'Lệnh xóa bản sao lưu hệ thống của mã độc tống tiền (Ransomware)',
      desc: 'Xóa Volume Shadow Copies để ngăn nạn nhân khôi phục tệp sau khi bị mã hóa tống tiền.',
    },
    {
      id: 'autorun_persistence',
      pattern: /CurrentVersion\\Run|schtasks(\.exe)?\s+\/create|Add-MpPreference\s+-ExclusionPath/i,
      title: 'Lệnh tự khởi động ngầm hoặc vô hiệu hóa Windows Defender',
      desc: 'Tệp cố tình thêm vùng loại trừ quét virus của Windows Defender hoặc găm vào Registry khởi động cùng máy.',
    },
    {
      id: 'macro_pdf_exploit',
      pattern: /\b(AutoOpen|Document_Open|Workbook_Open|VBA_PROJECT)\b|\/OpenAction[\s\S]{0,120}\/(JavaScript|Launch)/i,
      title: 'Phát hiện Macro tự chạy hoặc mã thực thi nhúng trong tài liệu Office/PDF',
      desc: 'Tài liệu chứa kịch bản tự động kích hoạt ngay khi người dùng mở xem văn bản.',
    },
  ]

  for (const r of cmdRules) {
    const m = content.match(r.pattern)
    if (m) {
      findings.push({
        id: r.id,
        category: 'SUSPICIOUS_COMMAND',
        severity: 'CRITICAL',
        title: r.title,
        description: r.desc,
        matchedIndicator: m[0].slice(0, 64),
      })
    }
  }

  return findings
}

function scanPiratedCrackSoftware(fileName: string, content: string): {
  crackReport: CrackWarningReport
  finding?: FileThreatFinding
} {
  const combinedTarget = `${fileName}\n${content.slice(0, 350_000)}`
  const crackPatterns: Array<{ regex: RegExp; label: string }> = [
    { regex: /\bkeygen\b/i, label: 'Keygen (Trình sinh mã kích hoạt lậu)' },
    { regex: /\b(kmspico|kmsauto|kms_vl_all)\b/i, label: 'KMSpico / KMS Activator (Bẻ khóa Windows/Office lậu)' },
    { regex: /\b(fitgirl|dodi[-_\s]?repack|codex|skidrow|empress|cpy|flt|razor1911|tenoke|rune)\b/i, label: 'Bộ cài Game Crack / Repack không bản quyền' },
    { regex: /\b(steam_api64\.dll|steam_emu|goldberg_emulator|online[-_]fix)\b/i, label: 'Thư viện giả lập bẻ khóa bản quyền Steam (Steam Crack)' },
    { regex: /\b(amtlib\.dll|adobe[-_\s]?genp|monkrus|patcher)\b/i, label: 'Công cụ Patch bẻ khóa phần mềm đồ họa' },
    { regex: /\b(crack|full[-_\s]?crack|activated[-_\s]?repack|trial[-_\s]?reset|activator)\b/i, label: 'Phần mềm Crack / Can thiệp giấy phép bản quyền' },
    { regex: /\b(cheat[-_\s]?engine|aimbot|wallhack|mod[-_\s]?menu|injector)\b/i, label: 'Công cụ Hack / Cheat Game can thiệp bộ nhớ' },
  ]

  const matchedTools: string[] = []
  for (const p of crackPatterns) {
    if (p.regex.test(combinedTarget)) {
      matchedTools.push(p.label)
    }
  }

  if (matchedTools.length === 0) {
    return {
      crackReport: {
        detected: false,
        matchedTools: [],
        warningHeadline: '',
        dataLeakRisks: [],
      },
    }
  }

  const warningHeadline =
    'CẢNH BÁO PHẦN MỀM LẬU / GAME CRACK — TIỀM ẨN RỦI RO LỘ DỮ LIỆU & CHIẾM ĐOẠT TÀI KHOẢN!'

  const dataLeakRisks = [
    'Các bản Game Crack, Keygen, KMSpico thường yêu cầu tắt Windows Defender — tạo điều kiện cho mã độc Info-Stealer (RedLine, Lumma, Vidar) âm thầm xâm nhập.',
    'Nguy cơ cực cao bị đánh cắp toàn bộ mật khẩu lưu trên Chrome/Edge/Cốc Cốc, phiên đăng nhập (Cookie) Facebook, Zalo, Gmail và tài khoản ngân hàng.',
    'Tệp thực thi đã bị chỉnh sửa chữ ký số chính hãng, có thể cài cắm cửa hậu (Backdoor) biến máy tính thành trạm phát tán Botnet hoặc mã hóa tống tiền (Ransomware).',
    'Khuyến nghị: Xóa bỏ tệp bẻ khóa lậu, bật lại Windows Defender quét toàn bộ ổ đĩa và sử dụng phần mềm chính thống / mã nguồn mở thay thế an toàn.',
  ]

  return {
    crackReport: {
      detected: true,
      matchedTools,
      warningHeadline,
      dataLeakRisks,
    },
    finding: {
      id: 'pirated_crack_software',
      category: 'PIRATED_CRACK',
      severity: 'HIGH',
      title: 'Phát hiện dấu hiệu Phần mềm Crack / Game lậu can thiệp bản quyền',
      description:
        'Phần mềm lậu đã bị can thiệp mã nhị phân không còn chữ ký bảo vệ của nhà sản xuất, tiềm ẩn nguy cơ rò rỉ dữ liệu cá nhân và cài cắm mã độc đánh cắp tài khoản.',
      matchedIndicator: matchedTools.join('; '),
    },
  }
}

async function lookupMalwareBazaarHash(sha256Hex: string): Promise<{
  matched: boolean
  signature?: string
  tags?: string[]
}> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 3000)
  try {
    const form = new URLSearchParams()
    form.set('query', 'get_info')
    form.set('hash', sha256Hex)

    const res = await fetch('https://mb-api.abuse.ch/api/v1/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
      signal: controller.signal,
    })
    if (!res.ok) return { matched: false }
    const json = (await res.json()) as {
      query_status?: string
      data?: Array<{ signature?: string; tags?: string[] }>
    }
    if (json.query_status === 'ok' && Array.isArray(json.data) && json.data.length > 0) {
      return {
        matched: true,
        signature: json.data[0].signature || 'Known Malware Sample',
        tags: json.data[0].tags || [],
      }
    }
  } catch {
    // Non-blocking external lookup
  } finally {
    clearTimeout(timeout)
  }
  return { matched: false }
}

/**
 * Sweeps and permanently removes any orphaned quarantine file older than maxAgeMs.
 */
export async function cleanupOrphanedQuarantineFiles(maxAgeMs = QUARANTINE_MAX_AGE_MS): Promise<number> {
  const dir = getQuarantineDir()
  let removed = 0
  try {
    const entries = await fs.readdir(dir)
    const now = Date.now()
    for (const entry of entries) {
      if (!entry.endsWith('.quarantine')) continue
      const fullPath = path.join(dir, entry)
      try {
        const st = await fs.stat(fullPath)
        if (now - st.mtimeMs >= maxAgeMs) {
          await fs.unlink(fullPath)
          removed++
        }
      } catch {
        // Ignore already removed file
      }
    }
  } catch {
    // Directory may not exist yet
  }
  return removed
}

/**
 * Writes uploaded bytes to an isolated, non-executable UUID `.quarantine` file,
 * performs deep static malware/botnet/command/crack inspection, and guarantees
 * immediate permanent deletion in `finally` to prevent disk bloat or RCE.
 */
export async function quarantineAndScanBuffer(params: {
  buffer: Buffer
  originalFileName: string
  declaredFileSize?: number
  clientSha256?: string
  scanMode?: 'FULL_BINARY' | 'SMART_CHUNK_HASH'
}): Promise<FileForensicsReport> {
  const { buffer, originalFileName, declaredFileSize, clientSha256, scanMode = 'FULL_BINARY' } = params
  const extCheck = validateFileExtensionSecurity(originalFileName)

  // Opportunistic sweep of any stale temp files
  void cleanupOrphanedQuarantineFiles()

  const quarantineDir = getQuarantineDir()
  await fs.mkdir(quarantineDir, { recursive: true })
  const tempUuidName = `${crypto.randomUUID()}.quarantine`
  const quarantineFilePath = path.join(quarantineDir, tempUuidName)

  const quarantineStart = Date.now()
  let quarantineDeleted = false

  let sha256 = ''
  let md5 = ''
  let detectedMagicFormat = ''
  let entropy = 0
  let findings: FileThreatFinding[] = []
  let crackReport: CrackWarningReport = {
    detected: false,
    matchedTools: [],
    warningHeadline: '',
    dataLeakRisks: [],
  }

  try {
    // Write strictly with 0o600 permissions (owner read/write only, ZERO execute permission)
    await fs.writeFile(quarantineFilePath, buffer, { mode: 0o600 })
    const safeBytes = await fs.readFile(quarantineFilePath)

    sha256 =
      clientSha256 && /^[a-f0-9]{64}$/i.test(clientSha256)
        ? clientSha256.toLowerCase()
        : crypto.createHash('sha256').update(safeBytes).digest('hex')
    md5 = crypto.createHash('md5').update(safeBytes).digest('hex')

    detectedMagicFormat = detectMagicBytesFormat(safeBytes)
    entropy = computeShannonEntropy(safeBytes)
    const searchableText = extractSearchableStrings(safeBytes)

    const spoofFindings = detectSpoofingFindings(extCheck.sanitizedDisplayName, extCheck.extension, detectedMagicFormat)
    const virusFindings = scanVirusAndTrojanFindings(searchableText, detectedMagicFormat, entropy, extCheck.extension)
    const botnetFindings = scanBotnetAndC2Findings(searchableText)
    const commandFindings = scanSuspiciousCommandFindings(searchableText)
    const crackCheck = scanPiratedCrackSoftware(extCheck.sanitizedDisplayName, searchableText)

    crackReport = crackCheck.crackReport
    findings = [
      ...spoofFindings,
      ...virusFindings,
      ...botnetFindings,
      ...commandFindings,
      ...(crackCheck.finding ? [crackCheck.finding] : []),
    ]
  } finally {
    // GUARANTEED ZERO-RETENTION FILE DELETION
    try {
      await fs.unlink(quarantineFilePath)
      quarantineDeleted = true
    } catch {
      quarantineDeleted = false
    }
  }

  const quarantineRetentionMs = Date.now() - quarantineStart
  const mbMatch = await lookupMalwareBazaarHash(sha256)

  if (mbMatch.matched) {
    findings.unshift({
      id: 'malwarebazaar_verified_hash',
      category: 'VIRUS_MALWARE',
      severity: 'CRITICAL',
      title: `Trùng khớp cơ sở dữ liệu mã độc toàn cầu Abuse.ch (${mbMatch.signature})`,
      description: 'Mã băm SHA-256 của tệp này đã được xác nhận là mã độc nguy hiểm trên hệ thống MalwareBazaar quốc tế.',
      matchedIndicator: sha256,
    })
  }

  const virusIndicators = findings
    .filter((f) => f.category === 'VIRUS_MALWARE' || f.category === 'SPOOFING')
    .map((f) => `${f.title} [${f.matchedIndicator}]`)
  const botnetIndicators = findings
    .filter((f) => f.category === 'BOTNET_C2')
    .map((f) => `${f.title} [${f.matchedIndicator}]`)
  const suspiciousCommands = findings
    .filter((f) => f.category === 'SUSPICIOUS_COMMAND')
    .map((f) => `${f.title} [${f.matchedIndicator}]`)

  const hasCriticalMalware =
    virusIndicators.length > 0 || botnetIndicators.length > 0 || suspiciousCommands.length > 0

  let computedRiskScore = 8
  let verdict: 'SAFE' | 'SUSPICIOUS' | 'DANGEROUS' = 'SAFE'

  if (hasCriticalMalware) {
    computedRiskScore = Math.min(99, 88 + findings.length * 3)
    verdict = 'DANGEROUS'
  } else if (crackReport.detected) {
    computedRiskScore = 82
    verdict = 'DANGEROUS'
  }

  return {
    fileName: extCheck.sanitizedDisplayName,
    fileExtension: extCheck.extension,
    fileSize: declaredFileSize || buffer.length,
    scanMode,
    sha256,
    md5,
    detectedMagicFormat,
    entropy,
    extensionSpoofed: findings.some((f) => f.category === 'SPOOFING'),
    quarantineDeleted,
    quarantineRetentionMs,
    malwareBazaarMatch: mbMatch,
    findings,
    virusIndicators,
    botnetIndicators,
    suspiciousCommands,
    crackWarning: crackReport,
    computedRiskScore,
    verdict,
  }
}
