'use client'

import { useEffect, useState, useCallback } from 'react'
import {
  RefreshCw, Search, AlertTriangle, ExternalLink, Calendar,
  ShieldAlert, CheckCircle2, Send
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface Advisory {
  id: string
  title: string
  summary: string
  category: string
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  sourceUrl?: string | null
  sourceTitle?: string
  publishedAt: string
  tags: string[]
}

interface RawArticleApi {
  id: string
  title: string
  summary: string
  category?: string
  createdAt?: string
  publishedAt?: string
  sourceUrl?: string | null
  sourceTitle?: string
  authorName?: string
}

interface LookupApiResponse {
  found: boolean
  indicators?: Array<{
    id?: string
    type?: string
    value?: string
    sourceTitle?: string | null
    sourceUrl?: string | null
  }>
  articles?: Array<{
    id: string
    title: string
    slug?: string
    category?: string
    createdAt?: string
  }>
  error?: string
}

function mapApiArticleToAdvisory(raw: RawArticleApi): Advisory {
  const cat = raw.category || 'GENERAL'
  const highSeverityCategories = new Set(['PHISHING', 'BANKING_FRAUD', 'MALWARE'])
  const severity: Advisory['severity'] = highSeverityCategories.has(cat) ? 'HIGH' : 'MEDIUM'
  return {
    id: raw.id,
    title: raw.title,
    summary: raw.summary,
    category: cat,
    severity,
    sourceUrl: raw.sourceUrl ?? null,
    sourceTitle: raw.sourceTitle || raw.authorName || 'Cộng đồng',
    publishedAt: raw.publishedAt || raw.createdAt || new Date().toISOString(),
    tags: [],
  }
}

interface LookupResult {
  found: boolean
  type: string
  value: string
  riskLevel: string
  reports: Array<{ title: string; url: string; date: string }>
  summary: string
}

const SEVERITY_CONFIG = {
  LOW: {
    bg: 'pastel-card-emerald !text-[#064E3B] dark:!text-[#ECFDF5]',
    label: 'RỦI RO THẤP',
  },
  MEDIUM: {
    bg: 'pastel-card-amber !text-[#92400E] dark:!text-[#FEF3C7]',
    label: 'CẦN CHÚ Ý',
  },
  HIGH: {
    bg: 'pastel-card-coral !text-[#991B1B] dark:!text-[#FEE2E2]',
    label: 'NGUY HIỂM CAO',
  },
  CRITICAL: {
    bg: 'pastel-card-coral !text-[#991B1B] dark:!text-[#FEE2E2]',
    label: 'KHẨN CẤP ĐẶC BIỆT',
  },
}

const CATEGORIES = [
  'Tất cả',
  'Giả mạo ngân hàng',
  'Lừa đảo đầu tư',
  'Giả mạo cơ quan',
  'Phần mềm độc hại',
  'Lừa đảo tình cảm',
]

export function AdvisoriesClient() {
  const [advisories, setAdvisories] = useState<Advisory[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('Tất cả')
  const [lookupQuery, setLookupQuery] = useState('')
  const [lookupResult, setLookupResult] = useState<LookupResult | null>(null)
  const [lookupLoading, setLookupLoading] = useState(false)
  const [showReportModal, setShowReportModal] = useState(false)
  const [reportTitle, setReportTitle] = useState('')
  const [reportContent, setReportContent] = useState('')
  const [reportAuthor, setReportAuthor] = useState('')
  const [reportSubmitted, setReportSubmitted] = useState(false)
  const [reportError, setReportError] = useState<string | null>(null)

  const load = useCallback(async (cat?: string) => {
    try {
      const params = new URLSearchParams({ limit: '20' })
      if (cat && cat !== 'Tất cả') params.set('category', cat)
      const res = await fetch(`/api/advisories?${params}`)
      if (res.ok) {
        const data = await res.json()
        const rawList: RawArticleApi[] = Array.isArray(data) ? data : data.articles || data.advisories || []
        setAdvisories(rawList.map(mapApiArticleToAdvisory))
      }
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let ignore = false
    const fetchAdvisories = async () => {
      try {
        const params = new URLSearchParams({ limit: '20' })
        if (category && category !== 'Tất cả') params.set('category', category)
        const res = await fetch(`/api/advisories?${params}`)
        if (res.ok) {
          const data = await res.json()
          const rawList: RawArticleApi[] = Array.isArray(data) ? data : data.articles || data.advisories || []
          if (!ignore) setAdvisories(rawList.map(mapApiArticleToAdvisory))
        }
      } catch {
        // silent
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    fetchAdvisories()
    return () => {
      ignore = true
    }
  }, [category])

  const lookup = async () => {
    const trimmed = lookupQuery.trim()
    if (!trimmed) return
    setLookupLoading(true)
    setLookupResult(null)
    try {
      const res = await fetch(`/api/advisories/lookup?q=${encodeURIComponent(trimmed)}`)
      const data = (await res.json()) as LookupApiResponse
      if (!res.ok) {
        setLookupResult({
          found: false,
          type: 'QUERY',
          value: trimmed,
          riskLevel: 'LOW',
          reports: [],
          summary: data.error || 'Vui lòng nhập tối thiểu 3 ký tự để tra cứu.',
        })
        return
      }
      const indicators = data.indicators || []
      const articles = data.articles || []
      const found = Boolean(data.found)
      const reports: Array<{ title: string; url: string; date: string }> = []
      for (const ind of indicators) {
        if (ind.sourceUrl) {
          reports.push({
            title: ind.sourceTitle || `${ind.type || 'Chỉ số'}: ${ind.value || trimmed}`,
            url: ind.sourceUrl,
            date: '',
          })
        }
      }
      for (const art of articles) {
        reports.push({
          title: art.title,
          url: '/advisories',
          date: art.createdAt || '',
        })
      }

      setLookupResult({
        found,
        type: indicators[0]?.type || 'QUERY',
        value: trimmed,
        riskLevel: found ? 'HIGH' : 'LOW',
        reports,
        summary: found
          ? `Tìm thấy ${indicators.length} đối tượng trong sổ đen và ${articles.length} bài cảnh báo liên quan.`
          : 'Chưa có ghi nhận vi phạm nào trùng khớp với từ khóa này trong cơ sở dữ liệu.',
      })
    } catch {
      setLookupResult({
        found: false,
        type: 'QUERY',
        value: trimmed,
        riskLevel: 'LOW',
        reports: [],
        summary: 'Không thể kết nối máy chủ tra cứu. Vui lòng thử lại.',
      })
    } finally {
      setLookupLoading(false)
    }
  }

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reportTitle.trim() || !reportContent.trim()) return
    setReportSubmitted(true)
    setReportError(null)
    try {
      const res = await fetch('/api/advisories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: reportTitle.trim(),
          summary: reportContent.trim().slice(0, 280),
          content: reportContent.trim(),
          authorName: reportAuthor.trim() || 'Cộng đồng',
          category: 'GENERAL',
        }),
      })
      const data = (await res.json()) as { error?: string; success?: boolean }
      if (!res.ok) {
        setReportError(data.error || 'Không thể gửi tố cáo. Vui lòng kiểm tra lại nội dung.')
        return
      }
      setReportTitle('')
      setReportContent('')
      setReportAuthor('')
      setShowReportModal(false)
      alert('Cảm ơn bạn! Thông tin tố cáo đã được gửi tới hệ thống thẩm định AI và chờ quản trị viên duyệt.')
    } catch {
      setReportError('Lỗi kết nối máy chủ khi gửi tố cáo. Vui lòng thử lại.')
    } finally {
      setReportSubmitted(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Quick Lookup Bar (Consumer-Friendly) */}
      <div className="p-5 sm:p-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
              Tra Cứu Nhanh Số Tài Khoản &amp; Số Điện Thoại Đen
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
              Đối chiếu ngay với danh sách đối tượng lừa đảo đã được cơ quan điều tra và báo chí ghi nhận
            </p>
          </div>

          <Button
            type="button"
            onClick={() => setShowReportModal(!showReportModal)}
            className="btn-consumer-danger h-9 px-5 rounded-full text-xs font-bold gap-1.5 self-start sm:self-auto shrink-0 hover:-translate-y-0.5 active:scale-95"
          >
            <ShieldAlert className="h-4 w-4" />
            <span>Gửi Tố Cáo Lừa Đảo</span>
          </Button>
        </div>

        {/* Search input */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={lookupQuery}
              onChange={(e) => setLookupQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') lookup()
              }}
              placeholder="Nhập số tài khoản ngân hàng hoặc số điện thoại cần tra cứu..."
              className="w-full h-11 pl-11 pr-4 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-emerald)]/30 focus:border-[var(--brand-emerald)] transition-all font-mono"
            />
          </div>
          <Button
            onClick={lookup}
            disabled={lookupLoading}
            className="btn-consumer-primary h-11 px-6 rounded-full text-sm font-bold shrink-0 flex items-center gap-1.5 hover:-translate-y-0.5 active:scale-95"
          >
            {lookupLoading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" strokeWidth={2.2} />
            )}
            <span>Tra Cứu Ngay</span>
          </Button>
        </div>

        {/* Lookup Result Box */}
        {lookupResult && (
          <div
            className={cn(
              'p-4 rounded-2xl border text-sm tab-content-enter space-y-2',
              lookupResult.found ? 'pastel-card-coral' : 'pastel-card-emerald'
            )}
          >
            <div className="flex items-start gap-3">
              {lookupResult.found ? (
                <AlertTriangle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1.5 min-w-0 flex-1">
                <p className="font-bold text-base">
                  {lookupResult.found
                    ? '⛔ CẢNH BÁO: Tìm thấy hồ sơ trong sổ đen an ninh mạng!'
                    : '✓ CHƯA GHI NHẬN: Không trùng khớp danh sách đen lừa đảo'}
                </p>
                <p className="text-xs sm:text-sm leading-relaxed opacity-95">{lookupResult.summary}</p>
                {lookupResult.reports?.length > 0 && (
                  <div className="pt-2 border-t border-current/15 space-y-1">
                    <p className="text-xs font-bold">Bài viết và bằng chứng liên quan:</p>
                    <ul className="space-y-1">
                      {lookupResult.reports.map((r, i) => (
                        <li key={i}>
                          <a
                            href={r.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs underline font-medium hover:opacity-80 inline-flex items-center gap-1"
                          >
                            <span>↳ {r.title}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Community Report Inline Modal */}
      {showReportModal && (
        <form
          onSubmit={handleReportSubmit}
          className="p-5 sm:p-6 rounded-3xl border pastel-card-coral shadow-md space-y-4 tab-content-enter"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-red-500" />
              <span>Gửi Tố Cáo Ẩn Danh Lừa Đảo Đến Cộng Đồng</span>
            </h3>
            <button
              type="button"
              onClick={() => setShowReportModal(false)}
              className="text-xs font-bold hover:underline opacity-80"
            >
              Đóng
            </button>
          </div>

          <div className="space-y-3 text-xs sm:text-sm">
            <div>
              <label className="font-bold block mb-1">Tiêu đề cảnh báo / Tên đối tượng lừa đảo:</label>
              <input
                required
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                placeholder="VD: Nhóm Telegram lừa làm nhiệm vụ Shopee kiếm 500k/ngày"
                className="w-full h-10 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">Chi tiết thủ đoạn &amp; Bằng chứng (STK, SĐT, Link):</label>
              <textarea
                required
                rows={3}
                value={reportContent}
                onChange={(e) => setReportContent(e.target.value)}
                placeholder="Mô tả số tiền bị chiếm đoạt, tên chủ tài khoản và phương thức tiếp cận..."
                className="w-full p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">Người gửi (Không bắt buộc):</label>
              <input
                value={reportAuthor}
                onChange={(e) => setReportAuthor(e.target.value)}
                placeholder="Cộng tác viên ẩn danh"
                className="w-full h-10 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
              />
            </div>
          </div>

          {reportError && (
            <p className="text-xs font-semibold text-red-600 dark:text-red-300">{reportError}</p>
          )}

          <Button
            type="submit"
            disabled={reportSubmitted}
            className="btn-consumer-danger h-10 px-5 rounded-xl text-xs font-bold gap-2"
          >
            {reportSubmitted ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>{reportSubmitted ? 'Đang gửi...' : 'Gửi Tố Cáo Ngay'}</span>
          </Button>
        </form>
      )}

      {/* Category Filter Pills */}
      <div className="flex gap-2 flex-wrap items-center">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setCategory(cat)
              setLoading(true)
            }}
            className={cn(
              'px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer',
              category === cat
                ? 'border-[var(--brand-emerald)] bg-[var(--brand-emerald)] text-white shadow-xs'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--brand-emerald)]'
            )}
          >
            {cat}
          </button>
        ))}
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 ml-auto text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-full"
          onClick={() => {
            setLoading(true)
            load(category)
          }}
          disabled={loading}
          aria-label="Làm mới"
        >
          <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin text-[var(--brand-emerald)]')} />
        </Button>
      </div>

      {/* Advisories Grid List */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <RefreshCw className="h-7 w-7 animate-spin text-[var(--brand-emerald)]" />
        </div>
      ) : advisories.length === 0 ? (
        <div className="text-center py-16 text-[var(--text-secondary)] text-sm border border-[var(--border-subtle)] rounded-3xl bg-[var(--bg-surface)]">
          Chưa có bài học cảnh báo trong danh mục này
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {advisories.map((item) => {
            const sev = SEVERITY_CONFIG[item.severity] || SEVERITY_CONFIG.LOW
            return (
              <div
                key={item.id}
                className="p-5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] card-consumer-hover space-y-3 flex flex-col justify-between shadow-xs"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <Badge
                      className={cn(
                        'text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border',
                        sev.bg
                      )}
                    >
                      {sev.label}
                    </Badge>
                    <span className="text-[11px] text-[var(--text-secondary)] font-medium flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {Number.isNaN(new Date(item.publishedAt).getTime())
                        ? 'Mới cập nhật'
                        : new Date(item.publishedAt).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-base text-[var(--text-primary)] group-hover:text-[var(--brand-emerald)] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-3">
                    {item.summary}
                  </p>
                </div>

                <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                  <span className="text-[11px] font-mono font-medium text-[var(--brand-emerald)]">
                    {item.category}
                  </span>
                  {item.sourceUrl && (
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[var(--text-secondary)] hover:text-[var(--brand-emerald)] transition-colors"
                    >
                      <span>Xem bài báo gốc</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
