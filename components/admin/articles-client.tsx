'use client'

import { useState, useEffect, useCallback } from 'react'
import { CheckCircle, XCircle, Loader2, Shield, Zap, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

interface Article {
  id: string
  title: string
  summary: string
  category: string
  isOfficialAdmin: boolean
  aiReviewed: boolean
  aiReviewNote: string | null
  aiConfidence: number | null
  status: string
  authorName: string
  createdAt: string
}

type TabType = 'PENDING_ADMIN' | 'PUBLISHED' | 'REJECTED' | 'new'

export function AdminArticlesClient() {
  const [tab, setTab] = useState<TabType>('PENDING_ADMIN')
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [newForm, setNewForm] = useState({ title: '', summary: '', content: '', category: 'GENERAL' })
  const [submitting, setSubmitting] = useState(false)

  const loadArticles = useCallback(async (status: string) => {
    try {
      const r = await fetch(`/api/admin/articles?status=${status}&limit=20`)
      if (r.ok) {
        const d = (await r.json()) as { articles: Article[] }
        setArticles(d.articles || [])
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (tab !== 'new') {
      loadArticles(tab)
    }
  }, [tab, loadArticles])

  const handleApprove = async (id: string, action: 'approve' | 'reject') => {
    setActionLoading(id)
    try {
      const r = await fetch(`/api/admin/articles/${id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      if (r.ok) setArticles((prev) => prev.filter((a) => a.id !== id))
    } finally {
      setActionLoading(null)
    }
  }

  const handleCreate = async () => {
    if (!newForm.title || !newForm.summary || !newForm.content) return
    setSubmitting(true)
    try {
      const r = await fetch('/api/admin/articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newForm),
      })
      if (r.ok) {
        setNewForm({ title: '', summary: '', content: '', category: 'GENERAL' })
        setTab('PUBLISHED')
        loadArticles('PUBLISHED')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const TABS: { key: TabType; label: string; count?: number; color?: string }[] = [
    { key: 'PENDING_ADMIN', label: 'Chờ duyệt', color: '#F97316' },
    { key: 'PUBLISHED', label: 'Đã xuất bản', color: '#00C896' },
    { key: 'REJECTED', label: 'Từ chối', color: '#EF4444' },
    { key: 'new', label: '+ Đăng bài mới', color: '#00C896' },
  ]

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-[#21262D] pb-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#F0F6FC]">Quản lý & Duyệt bài cảnh báo</h1>
          <p className="text-xs text-[#8B949E] font-mono mt-0.5">
            Duyệt tin tố cáo cộng đồng với AI verification hoặc đăng cảnh báo chính thức
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap border-b border-[#21262D] pb-3">
        {TABS.map((t) => {
          const active = tab === t.key
          return (
            <button
              key={t.key}
              onClick={() => {
                setTab(t.key)
                if (t.key !== 'new') setLoading(true)
              }}
              className={cn(
                'px-3 py-1.5 rounded-[6px] text-xs font-mono uppercase tracking-wider transition-colors',
                active
                  ? 'bg-[#161B22] border border-[#21262D] font-semibold'
                  : 'text-[#8B949E] hover:text-[#F0F6FC] hover:bg-[#161B22]/50'
              )}
              style={active ? { color: t.color || '#00C896', borderColor: t.color ? `${t.color}40` : '#21262D' } : {}}
            >
              {t.label}
            </button>
          )
        })}
      </div>

      {/* New Article Form */}
      {tab === 'new' && (
        <div className="p-5 rounded-[6px] border border-[#21262D] bg-[#161B22] space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#21262D]">
            <Plus className="h-4 w-4 text-[#00C896]" strokeWidth={1.5} />
            <h2 className="text-xs font-semibold text-[#F0F6FC] uppercase tracking-wider font-mono">
              Soạn bài cảnh báo an ninh chính thức
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-mono text-[#8B949E] uppercase tracking-wider">Tiêu đề cảnh báo *</Label>
              <Input
                value={newForm.title}
                onChange={(e) => setNewForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="VD: Cảnh báo thủ đoạn giả mạo VNeID nhằm đánh cắp thông tin cá nhân..."
                className="bg-[#0D1117] border-[#21262D] text-[#F0F6FC] placeholder:text-[#484F58] rounded-[6px] text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-mono text-[#8B949E] uppercase tracking-wider">Tóm tắt ngắn (Summary) *</Label>
              <textarea
                value={newForm.summary}
                onChange={(e) => setNewForm((p) => ({ ...p, summary: e.target.value }))}
                placeholder="Tóm tắt ngắn 1-2 câu cảnh báo chính..."
                rows={2}
                className="w-full px-3 py-2 text-sm rounded-[6px] border border-[#21262D] bg-[#0D1117] text-[#F0F6FC] placeholder:text-[#484F58] resize-none focus:outline-none focus:border-[#00C896] font-sans"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-mono text-[#8B949E] uppercase tracking-wider">Nội dung chi tiết (Markdown) *</Label>
              <textarea
                value={newForm.content}
                onChange={(e) => setNewForm((p) => ({ ...p, content: e.target.value }))}
                placeholder="Chi tiết phương thức lừa đảo, dấu hiệu nhận biết, khuyến cáo phòng tránh..."
                rows={7}
                className="w-full px-3 py-2 text-sm rounded-[6px] border border-[#21262D] bg-[#0D1117] text-[#F0F6FC] placeholder:text-[#484F58] resize-none focus:outline-none focus:border-[#00C896] font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-mono text-[#8B949E] uppercase tracking-wider">Phân loại tấn công</Label>
              <select
                value={newForm.category}
                onChange={(e) => setNewForm((p) => ({ ...p, category: e.target.value }))}
                className="w-full px-3 py-2 text-sm rounded-[6px] border border-[#21262D] bg-[#0D1117] text-[#F0F6FC] focus:outline-none focus:border-[#00C896] font-mono"
              >
                {['GENERAL', 'PHISHING', 'MALWARE', 'BANKING_FRAUD', 'FAKE_AUTHORITY', 'INVESTMENT_SCAM', 'ECOMMERCE_FRAUD'].map((c) => (
                  <option key={c} value={c} className="bg-[#161B22] text-[#F0F6FC]">{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              onClick={handleCreate}
              disabled={submitting || !newForm.title || !newForm.summary || !newForm.content}
              className="bg-[#00C896] hover:bg-[#00C896]/90 text-[#0D1117] font-semibold text-xs tracking-wider uppercase h-9 rounded-[6px]"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" strokeWidth={1.5} />
                  ĐANG XUẤT BẢN...
                </>
              ) : (
                'XUẤT BẢN CHÍNH THỨC'
              )}
            </Button>
            <Button
              variant="ghost"
              onClick={() => { setTab('PENDING_ADMIN'); setLoading(true); }}
              className="text-[#8B949E] hover:text-[#F0F6FC] hover:bg-[#21262D] text-xs h-9 rounded-[6px]"
            >
              HỦY BỎ
            </Button>
          </div>
        </div>
      )}

      {/* Article list */}
      {tab !== 'new' && (
        loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-[#00C896]" strokeWidth={1.5} />
          </div>
        ) : articles.length === 0 ? (
          <div className="py-12 text-center text-xs font-mono text-[#8B949E] border border-dashed border-[#21262D] rounded-[6px]">
            KHÔNG CÓ BÀI VIẾT NÀO TRONG MỤC NÀY
          </div>
        ) : (
          <div className="space-y-3">
            {articles.map((article) => (
              <div key={article.id} className="p-4 rounded-[6px] border border-[#21262D] bg-[#161B22] space-y-3">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {article.isOfficialAdmin && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] border border-[#00C896]/30 bg-[#00C896]/10 text-[#00C896] text-[10px] font-mono font-semibold">
                          <Shield className="h-3 w-3 mr-1" strokeWidth={1.5} />
                          ADMIN
                        </span>
                      )}
                      {article.aiReviewed && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] border border-[#00C896]/30 bg-[#00C896]/10 text-[#00C896] text-[10px] font-mono">
                          <Zap className="h-3 w-3 mr-1" strokeWidth={1.5} />
                          AI ĐÃ TIỀN KIỂM {article.aiConfidence ? `(${article.aiConfidence}%)` : ''}
                        </span>
                      )}
                      <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] border border-[#21262D] bg-[#0D1117] text-[#8B949E] text-[10px] font-mono">
                        {article.category}
                      </span>
                      <span
                        className={cn('inline-flex items-center px-2 py-0.5 rounded-[4px] text-[10px] font-mono', {
                          'border border-[#F97316]/30 bg-[#F97316]/10 text-[#F97316]': article.status === 'PENDING_ADMIN',
                          'border border-[#00C896]/30 bg-[#00C896]/10 text-[#00C896]': article.status === 'PUBLISHED',
                          'border border-[#EF4444]/30 bg-[#EF4444]/10 text-[#EF4444]': article.status === 'REJECTED',
                        })}
                      >
                        {article.status}
                      </span>
                    </div>

                    <h3 className="font-semibold text-sm text-[#F0F6FC]">{article.title}</h3>
                    <p className="text-xs text-[#8B949E] line-clamp-2">{article.summary}</p>
                    {article.aiReviewNote && (
                      <p className="text-xs text-[#00C896] font-mono bg-[#0D1117] p-2 rounded-[4px] border border-[#21262D]">
                        [AI NOTE] {article.aiReviewNote}
                      </p>
                    )}
                    <p className="text-[11px] font-mono text-[#484F58]">
                      Người gửi: {article.authorName} · Ngày: {new Date(article.createdAt).toLocaleDateString('vi-VN')}
                    </p>
                  </div>

                  {article.status === 'PENDING_ADMIN' && (
                    <div className="flex gap-2 shrink-0 pt-1">
                      <Button
                        size="sm"
                        className="h-8 bg-[#00C896] hover:bg-[#00C896]/90 text-[#0D1117] font-semibold text-xs rounded-[6px]"
                        onClick={() => handleApprove(article.id, 'approve')}
                        disabled={actionLoading === article.id}
                      >
                        {actionLoading === article.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
                        ) : (
                          <CheckCircle className="h-3.5 w-3.5 mr-1" strokeWidth={1.5} />
                        )}
                        DUYỆT
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs border-[#EF4444]/30 text-[#EF4444] hover:bg-[#EF4444]/10 rounded-[6px]"
                        onClick={() => handleApprove(article.id, 'reject')}
                        disabled={actionLoading === article.id}
                      >
                        <XCircle className="h-3.5 w-3.5 mr-1" strokeWidth={1.5} />
                        TỪ CHỐI
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  )
}
