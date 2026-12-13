'use client'

import { useEffect, useState, useCallback } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import {
  RefreshCw, Shield, AlertTriangle, TrendingUp, Globe, ExternalLink,
  Copy, Check, Zap, Dices, Layers, Landmark, Radio
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { DomainDrawer } from './domain-drawer'
import { ThreatFlatMap, ThreatMapNode } from './threat-flat-map'

interface KPI {
  today: number
  thisWeek: number
  thisMonth: number
  allTime: number
}

interface ThreatEvent extends ThreatMapNode {
  tld: string | null
  targetedBrand: string | null
  sourceFeed: string
  status: string
  detectedAt: string
  isEarlyWarning: boolean
  aiAnalysis: { threat?: string; confidence?: number } | null
  screenshotUrl: string | null
  whoisData: Record<string, unknown>
}

interface DistributionItem {
  brand: string
  count: number
}

interface ApiResponse {
  threats: ThreatEvent[]
  mapThreats?: ThreatEvent[]
  kpi: KPI
  tldDistribution: { tld: string; count: number }[]
  gamblingDistribution: DistributionItem[]
  cloneDistribution: DistributionItem[]
  impersonatedDistribution: DistributionItem[]
  categoryTotals: {
    gambling: number
    clone: number
    impersonated: number
  }
  syncMeta?: {
    intervalSeconds: number
    lastSyncedAt: string
    sources: {
      openphish: number
      urlhaus: number
      userScan: number
    }
  }
}

type GroupFilter = 'ALL' | 'GAMBLING_BRAND' | 'CLONE_PLATFORM' | 'IMPERSONATED_AUTHORITY'

const TLD_COLORS = ['#DC2626', '#F97316', '#8B5CF6', '#059669', '#0284C7', '#D97706']
const AUTO_SYNC_SECONDS = 30

function KPICard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string
  value: number
  icon: React.ComponentType<{ className?: string; strokeWidth?: number; style?: React.CSSProperties }>
  color: string
}) {
  return (
    <div className="card-consumer-hover p-4 sm:p-5 rounded-xl border border-border bg-card shadow-sm space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{label}</span>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-muted/60">
          <Icon className="h-4 w-4" style={{ color }} strokeWidth={2} />
        </div>
      </div>
      <p className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-foreground">
        {value.toLocaleString('vi-VN')}
      </p>
    </div>
  )
}

function CategoryBarCard({
  title,
  subtitle,
  badgeText,
  items,
  totalCount,
  barColor,
  borderAccent,
  icon: Icon,
  active,
  onSelect,
}: {
  title: string
  subtitle: string
  badgeText: string
  items: DistributionItem[]
  totalCount: number
  barColor: string
  borderAccent: string
  icon: React.ComponentType<{ className?: string }>
  active: boolean
  onSelect: () => void
}) {
  const maxVal = items[0]?.count || 1
  return (
    <div
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onSelect()
      }}
      className={cn(
        'p-5 rounded-2xl border bg-card shadow-sm space-y-4 transition-all cursor-pointer text-left',
        active ? `${borderAccent} ring-2 ring-offset-1 ring-red-500/30` : 'border-border hover:border-foreground/30'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Icon className="h-4 w-4 shrink-0 text-foreground" />
            <h4 className="text-sm font-extrabold text-foreground leading-snug">{title}</h4>
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">{subtitle}</p>
        </div>
        <span
          className="text-xs font-mono font-black px-2.5 py-1 rounded-lg text-white shrink-0"
          style={{ backgroundColor: barColor }}
        >
          {totalCount} IOC
        </span>
      </div>

      <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground border-b border-border pb-1.5 flex items-center justify-between">
        <span>{badgeText}</span>
        <span>Số tên miền</span>
      </div>

      <div className="space-y-2.5">
        {items.length > 0 ? (
          items.slice(0, 6).map((item) => (
            <div key={item.brand} className="space-y-1">
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="font-semibold text-foreground truncate">{item.brand}</span>
                <span className="font-mono font-bold tabular-nums text-foreground shrink-0">{item.count}</span>
              </div>
              <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.max(10, (item.count / maxVal) * 100)}%`,
                    backgroundColor: barColor,
                  }}
                />
              </div>
            </div>
          ))
        ) : (
          <p className="text-xs text-muted-foreground py-4 text-center">Đang thu thập dữ liệu...</p>
        )}
      </div>
    </div>
  )
}

export function ThreatMapClient() {
  const [data, setData] = useState<ApiResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('ALL')
  const [selectedThreat, setSelectedThreat] = useState<ThreatEvent | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [countdown, setCountdown] = useState<number>(AUTO_SYNC_SECONDS)

  const loadThreats = useCallback(async (group: GroupFilter, forceRefresh = false) => {
    if (forceRefresh) setSyncing(true)
    try {
      const params = new URLSearchParams({ limit: '50' })
      if (group !== 'ALL') params.set('group', group)
      if (forceRefresh) params.set('refresh', 'true')
      const res = await fetch(`/api/threats/live?${params.toString()}`, { cache: 'no-store' })
      if (res.ok) {
        const json = (await res.json()) as ApiResponse
        setData(json)
      }
    } finally {
      setLoading(false)
      setSyncing(false)
    }
  }, [])

  // Initial load & filter updates
  useEffect(() => {
    let ignore = false
    const run = async () => {
      try {
        const params = new URLSearchParams({ limit: '50' })
        if (groupFilter !== 'ALL') params.set('group', groupFilter)
        const res = await fetch(`/api/threats/live?${params.toString()}`, { cache: 'no-store' })
        if (res.ok && !ignore) {
          const json = (await res.json()) as ApiResponse
          setData(json)
        }
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    void run()
    return () => {
      ignore = true
    }
  }, [groupFilter])

  // 30-Second Real-Time Auto-Polling across ALL Threat Sources (OpenPhish + URLhaus + SOC VN)
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          void loadThreats(groupFilter, true)
          return AUTO_SYNC_SECONDS
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [groupFilter, loadThreats])

  const copyBlocklist = async (format: string) => {
    const res = await fetch(`/api/blocklist/${format}`)
    const text = await res.text()
    await navigator.clipboard.writeText(text)
    setCopied(format)
    setTimeout(() => setCopied(null), 2000)
  }

  const totalTldCount = (data?.tldDistribution || []).reduce((acc, curr) => acc + curr.count, 0) || 1

  const categoryComparisonData = [
    {
      name: 'Cờ bạc vi phạm PL',
      count: data?.categoryTotals?.gambling || 0,
      color: '#DC2626',
    },
    {
      name: 'Clone web chính thống',
      count: data?.categoryTotals?.clone || 0,
      color: '#7C3AED',
    },
    {
      name: 'Giả mạo cơ quan/NH',
      count: data?.categoryTotals?.impersonated || 0,
      color: '#D97706',
    },
  ]

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-7 w-7 animate-spin text-primary" strokeWidth={2} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Live 30-Second Multi-Feed Sync Banner */}
      <div className="p-3.5 sm:px-5 rounded-2xl border border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/25 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
          </span>
          <span className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-1.5">
            <Radio className="h-4 w-4 text-emerald-600" />
            Quét dữ liệu trực tiếp tất cả nguồn mỗi 30 giây:
          </span>
          <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-card border border-border text-foreground font-semibold">
            OpenPhish: {data?.syncMeta?.sources.openphish ?? 0}
          </span>
          <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-card border border-border text-foreground font-semibold">
            URLhaus: {data?.syncMeta?.sources.urlhaus ?? 0}
          </span>
          <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-card border border-border text-foreground font-semibold">
            Quét người dùng: {data?.syncMeta?.sources.userScan ?? 0}
          </span>
        </div>

        <div className="flex items-center gap-2.5 self-end md:self-auto">
          <span className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-900/50 px-3 py-1 rounded-full">
            {syncing ? 'Đang quét nguồn mới...' : `Làm mới tự động sau: ${countdown}s`}
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={syncing}
            onClick={() => {
              setCountdown(AUTO_SYNC_SECONDS)
              void loadThreats(groupFilter, true)
            }}
            className="h-8 text-xs font-bold gap-1.5 rounded-xl"
          >
            <RefreshCw className={cn('h-3.5 w-3.5', syncing && 'animate-spin')} />
            <span>Quét ngay</span>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      {data?.kpi && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <KPICard label="Lượt quét hôm nay" value={data.kpi.today} icon={TrendingUp} color="#DC2626" />
          <KPICard label="Quét tuần này" value={data.kpi.thisWeek} icon={Shield} color="#059669" />
          <KPICard label="30 ngày qua" value={data.kpi.thisMonth} icon={AlertTriangle} color="#D97706" />
          <KPICard label="Tổng IOC hệ thống" value={data.kpi.allTime} icon={Globe} color="#7C3AED" />
        </div>
      )}

      {/* 2D Flat Topographic Real-Time Attack Map (with Hoàng Sa & Trường Sa) */}
      <ThreatFlatMap
        threats={data?.mapThreats || data?.threats || []}
        onSelectThreat={(node) => {
          const found = (data?.threats || []).find((t) => t.id === node.id) || (node as ThreatEvent)
          setSelectedThreat(found)
        }}
      />

      {/* REBUILT 3-GROUP THREAT CLASSIFICATION CHARTS SYSTEM */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-foreground">
              Hệ Thống Biểu Đồ Phân Loại Chính Xác Mối Đe Dọa (3 Nhóm Độc Lập)
            </h3>
            <p className="text-xs text-muted-foreground">
              Tách biệt rõ ràng các tổ chức cờ bạc vi phạm pháp luật, các trang clone giao diện nền tảng lớn và hành vi mạo danh cơ quan/ngân hàng chính thống
            </p>
          </div>
          {groupFilter !== 'ALL' && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setGroupFilter('ALL')}
              className="h-8 text-xs font-semibold self-start sm:self-auto"
            >
              Xem tất cả 3 nhóm
            </Button>
          )}
        </div>

        {/* 3 Specialized Breakdown Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <CategoryBarCard
            title="Thương Hiệu Cờ Bạc Vi Phạm Pháp Luật"
            subtitle="Nhà cái, cổng game bài, tài xỉu, chẵn lẻ tổ chức đánh bạc trái phép (Điều 321, 322 BLHS) — KHÔNG phải thương hiệu bị giả mạo"
            badgeText="Hãng cờ bạc / Nhà cái lậu"
            items={data?.gamblingDistribution || []}
            totalCount={data?.categoryTotals?.gambling || 0}
            barColor="#DC2626"
            borderAccent="border-red-500"
            icon={Dices}
            active={groupFilter === 'GAMBLING_BRAND'}
            onSelect={() => setGroupFilter(groupFilter === 'GAMBLING_BRAND' ? 'ALL' : 'GAMBLING_BRAND')}
          />

          <CategoryBarCard
            title="Clone Web Chính Thống"
            subtitle="Tên miền chứa từ khóa 'clone' hoặc sao chép giao diện 100+ nền tảng công nghệ lớn (Netflix, Spotify, Facebook, Zalo, TikTok...)"
            badgeText="Nền tảng bị Clone giao diện"
            items={data?.cloneDistribution || []}
            totalCount={data?.categoryTotals?.clone || 0}
            barColor="#7C3AED"
            borderAccent="border-purple-500"
            icon={Layers}
            active={groupFilter === 'CLONE_PLATFORM'}
            onSelect={() => setGroupFilter(groupFilter === 'CLONE_PLATFORM' ? 'ALL' : 'CLONE_PLATFORM')}
          />

          <CategoryBarCard
            title="Thương Hiệu & Cơ Quan Bị Giả Mạo"
            subtitle="Mạo danh Bộ Công An, Chính Phủ, VNeID, Điện lực EVN, MoMo, MBBank, Vietcombank và 100+ tổ chức hợp pháp"
            badgeText="Tổ chức hợp pháp bị mạo danh"
            items={data?.impersonatedDistribution || []}
            totalCount={data?.categoryTotals?.impersonated || 0}
            barColor="#D97706"
            borderAccent="border-amber-500"
            icon={Landmark}
            active={groupFilter === 'IMPERSONATED_AUTHORITY'}
            onSelect={() =>
              setGroupFilter(groupFilter === 'IMPERSONATED_AUTHORITY' ? 'ALL' : 'IMPERSONATED_AUTHORITY')
            }
          />
        </div>
      </div>

      {/* TLD Abuse & 3-Group Overview Bar Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card-consumer-hover p-5 rounded-xl border border-border bg-card shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">Phân Bố Tên Miền Độc Hại Theo Đuôi TLD</h3>
            <span className="text-xs font-semibold text-muted-foreground">Top TLD Abuse</span>
          </div>
          <ResponsiveContainer width="100%" height={175}>
            <BarChart data={data?.tldDistribution || []} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <XAxis dataKey="tld" tick={{ fontSize: 11, fontFamily: 'monospace', fill: '#64748B' }} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: 'var(--foreground)',
                }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {(data?.tldDistribution || []).map((_, i) => (
                  <Cell key={i} fill={TLD_COLORS[i % TLD_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          <div className="pt-2 border-t border-border grid grid-cols-2 gap-2">
            {(data?.tldDistribution || []).slice(0, 4).map((item, idx) => {
              const pct = ((item.count / totalTldCount) * 100).toFixed(1)
              return (
                <div key={item.tld} className="flex items-center justify-between text-xs p-2 rounded-lg bg-muted/40 border border-border">
                  <code className="font-mono font-bold text-foreground">
                    {idx + 1}. {item.tld}
                  </code>
                  <span className="font-mono font-bold text-red-600 dark:text-red-400">{pct}%</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="card-consumer-hover p-5 rounded-xl border border-border bg-card shadow-sm space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground">Tương Quan Tỷ Trọng 3 Nhóm Vi Phạm Thời Gian Thực</h3>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">30s LIVE FEED</span>
            </div>
            <ResponsiveContainer width="100%" height={185}>
              <BarChart data={categoryComparisonData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--card)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: 'var(--foreground)',
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {categoryComparisonData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="p-3.5 rounded-lg border border-border bg-muted/30 text-xs text-muted-foreground space-y-1">
            <p className="font-bold text-foreground flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-[#DC2626]" />
              Nhận định SOC Digital Shield — Lá Chắn Số Hóa:
            </p>
            <p className="leading-relaxed">
              Nguồn cấp OpenPhish ghi nhận lượng lớn trang <strong>Clone Web</strong> triển khai nhanh trên hạ tầng đám mây miễn phí, trong khi các cụm máy chủ <strong>Cờ bạc vi phạm pháp luật</strong> tập trung cao tại khu vực biên giới Đông Nam Á.
            </p>
          </div>
        </div>
      </div>

      {/* Live IOC Table */}
      <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between flex-wrap gap-2 bg-muted/20">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-bold text-foreground">Danh Sách Mối Đe Dọa IOC Mới Nhất (OpenPhish · URLhaus · SOC)</h3>
            <div className="flex items-center gap-1 flex-wrap">
              {[
                { key: 'ALL' as const, label: 'Tất cả' },
                { key: 'GAMBLING_BRAND' as const, label: 'Cờ bạc vi phạm PL' },
                { key: 'CLONE_PLATFORM' as const, label: 'Clone web' },
                { key: 'IMPERSONATED_AUTHORITY' as const, label: 'Giả mạo cơ quan/NH' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setGroupFilter(tab.key)}
                  className={cn(
                    'px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors border',
                    groupFilter === tab.key
                      ? 'bg-[#DC2626] text-white border-[#DC2626]'
                      : 'bg-card text-muted-foreground border-border hover:text-foreground'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="outline" size="sm" className="h-8 text-xs rounded-lg" onClick={() => copyBlocklist('adguard')}>
              {copied === 'adguard' ? (
                <Check className="h-3.5 w-3.5 mr-1 text-emerald-600" strokeWidth={2} />
              ) : (
                <Copy className="h-3.5 w-3.5 mr-1 text-muted-foreground" strokeWidth={2} />
              )}
              AdGuard DNS
            </Button>
            <Button variant="outline" size="sm" className="h-8 text-xs rounded-lg" onClick={() => copyBlocklist('hosts')}>
              {copied === 'hosts' ? (
                <Check className="h-3.5 w-3.5 mr-1 text-emerald-600" strokeWidth={2} />
              ) : (
                <Copy className="h-3.5 w-3.5 mr-1 text-muted-foreground" strokeWidth={2} />
              )}
              Hosts File
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="border-b border-border bg-muted/40">
              <tr>
                {['Tên miền / IOC', 'Phân loại vi phạm', 'Đối tượng / Hãng', 'IP Máy chủ', 'Nguồn cấp', 'Thao tác'].map((h) => (
                  <th key={h} className="px-4 py-2.5 text-left font-semibold text-muted-foreground uppercase tracking-wider whitespace-nowrap text-[11px]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(data?.threats || []).map((threat) => {
                const isGambling = threat.threatGroup === 'GAMBLING_BRAND'
                const isClone = threat.threatGroup === 'CLONE_PLATFORM'
                return (
                  <tr key={threat.id} className="hover:bg-muted/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="inline-block w-2 h-2 rounded-full bg-red-600 shrink-0" />
                        <code className="font-mono text-xs font-semibold text-red-600 dark:text-red-400 break-all">
                          {threat.indicator}
                        </code>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={cn(
                          'inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border',
                          isGambling
                            ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-900'
                            : isClone
                            ? 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-900'
                            : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900'
                        )}
                      >
                        {isGambling
                          ? 'Cờ bạc vi phạm PL'
                          : isClone
                          ? 'Clone web chính thống'
                          : 'Giả mạo cơ quan / NH'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-foreground whitespace-nowrap">
                      {threat.targetedBrand || '—'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-[11px] text-muted-foreground">
                      {threat.serverIp || '—'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={cn(
                          'font-mono text-[10px] px-2 py-0.5 rounded border font-bold',
                          threat.sourceFeed === 'OPENPHISH'
                            ? 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800'
                            : threat.sourceFeed === 'URLHAUS'
                            ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
                            : 'bg-muted/60 text-muted-foreground border-border'
                        )}
                      >
                        {threat.sourceFeed}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 px-2.5 text-xs text-primary hover:text-primary hover:bg-primary/10 rounded-lg border-primary/20"
                        onClick={() => setSelectedThreat(threat)}
                      >
                        <ExternalLink className="h-3 w-3 mr-1" strokeWidth={2} />
                        Trinh sát
                      </Button>
                    </td>
                  </tr>
                )
              })}
              {(!data?.threats || data.threats.length === 0) && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-muted-foreground">
                    Không có bản ghi nào trong nhóm lọc hiện tại
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Domain Forensics Drawer */}
      {selectedThreat && (
        <DomainDrawer
          threatId={selectedThreat.id}
          indicator={selectedThreat.indicator}
          onClose={() => setSelectedThreat(null)}
        />
      )}
    </div>
  )
}
