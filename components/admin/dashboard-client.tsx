'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import {
  Activity, Shield, AlertTriangle, Database, Zap, RefreshCw,
  CheckCircle, XCircle, Clock, FileText
} from 'lucide-react'
import { LineChart, Line, ResponsiveContainer, Tooltip } from 'recharts'
import { cn } from '@/lib/utils'

interface ServiceCheck {
  name: string
  latencyMs: number
  status: 'ok' | 'error'
  error?: string
}

interface TelemetryData {
  timestamp: string
  services: ServiceCheck[]
  stats: { totalScans: number; avgLatencyMs: number }
}

interface PendingCount {
  pending: number
  aiApproved: number
  total: number
}

interface AnomalyReport {
  id: string
  type: string
  severity: 'WARNING' | 'CRITICAL_ATTACK'
  title: string
  description: string
  offendingIp?: string
}

interface AnomalyDetectionResult {
  threatLevel: 'NORMAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL_ATTACK'
  activeAnomalies: AnomalyReport[]
}

const SERVICE_ICONS: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  database: Database,
  openai: Zap,
  imgbb: Activity,
}

function ServiceStatusCard({ service }: { service: ServiceCheck }) {
  const isOk = service.status === 'ok'
  const Icon = SERVICE_ICONS[service.name] || Activity
  return (
    <div
      className={cn(
        'p-4 rounded-[6px] border space-y-2 bg-[#161B22]',
        isOk ? 'border-[#21262D]' : 'border-[#EF4444]/40 bg-[#EF4444]/5'
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-[#8B949E]" strokeWidth={1.5} />
          <span className="text-xs font-semibold text-[#8B949E] uppercase tracking-wider font-mono">
            {service.name}
          </span>
        </div>
        <div className={cn('flex items-center gap-1.5 text-xs font-mono', isOk ? 'text-[#00C896]' : 'text-[#EF4444]')}>
          <span className={cn('w-2 h-2 rounded-full', isOk ? 'bg-[#00C896] animate-pulse' : 'bg-[#EF4444]')} />
          <span>{isOk ? 'HEALTHY' : 'DEGRADED'}</span>
        </div>
      </div>
      <div className="flex items-end justify-between pt-1">
        <span className="text-2xl font-bold font-mono tabular-nums" style={{ color: isOk ? '#00C896' : '#EF4444' }}>
          {service.latencyMs}
          <span className="text-xs font-normal text-[#8B949E] ml-1">ms</span>
        </span>
        {isOk ? (
          <CheckCircle className="h-5 w-5 text-[#00C896]" strokeWidth={1.5} />
        ) : (
          <XCircle className="h-5 w-5 text-[#EF4444]" strokeWidth={1.5} />
        )}
      </div>
      {service.error && <p className="text-xs text-[#EF4444] font-mono">{service.error}</p>}
    </div>
  )
}

export function AdminDashboardClient() {
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null)
  const [pending, setPending] = useState<PendingCount | null>(null)
  const [anomaly, setAnomaly] = useState<AnomalyDetectionResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [history, setHistory] = useState<{ t: string; avg: number }[]>([])

  const loadData = useCallback(async () => {
    try {
      const [telRes, artRes, aiRes, logRes] = await Promise.all([
        fetch('/api/telemetry/ping'),
        fetch('/api/admin/articles?status=PENDING_ADMIN&limit=1'),
        fetch('/api/admin/articles?status=AI_APPROVED&limit=1'),
        fetch('/api/admin/security-logs?limit=5'),
      ])
      if (telRes.ok) {
        const t = (await telRes.json()) as TelemetryData
        setTelemetry(t)
        setHistory((prev) => [
          ...prev.slice(-19),
          {
            t: new Date(t.timestamp).toLocaleTimeString('vi-VN', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            }),
            avg: t.stats.avgLatencyMs,
          },
        ])
      }
      if (artRes.ok) {
        const a = (await artRes.json()) as { pagination: { total: number } }
        const ai = aiRes.ok ? ((await aiRes.json()) as { pagination: { total: number } }) : { pagination: { total: 0 } }
        setPending({
          pending: a.pagination.total,
          aiApproved: ai.pagination.total,
          total: a.pagination.total + ai.pagination.total,
        })
      }
      if (logRes.ok) {
        const ld = (await logRes.json()) as { anomalyDetection?: AnomalyDetectionResult }
        if (ld.anomalyDetection) {
          setAnomaly(ld.anomalyDetection)
        }
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
    const interval = setInterval(() => {
      loadData()
    }, 30000)
    return () => clearInterval(interval)
  }, [loadData])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#21262D] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[#F0F6FC]">C4ISR Security Operations Center</h1>
            <span className="px-2 py-0.5 rounded-[4px] border border-[#21262D] bg-[#161B22] text-[10px] font-mono text-[#00C896]">
              REAL-TIME
            </span>
          </div>
          <p className="text-xs text-[#8B949E] font-mono mt-1">
            Đồng bộ telemetry: {telemetry ? new Date(telemetry.timestamp).toLocaleString('vi-VN') : '—'}
          </p>
        </div>
        <button
          onClick={() => {
            setLoading(true)
            loadData()
          }}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#21262D] bg-[#161B22] text-xs font-mono text-[#8B949E] hover:text-[#F0F6FC] hover:border-[#00C896]/40 transition-colors"
        >
          <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin text-[#00C896]')} strokeWidth={1.5} />
          ĐỒNG BỘ
        </button>
      </div>

      {/* Tactical Anomaly Alert Banner */}
      {anomaly && anomaly.activeAnomalies.length > 0 && (
        <div className="p-4 rounded-[6px] border border-[#EF4444]/60 bg-[#EF4444]/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3.5 w-3.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#EF4444] opacity-75" />
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#EF4444]" />
            </span>
            <div>
              <p className="text-xs font-semibold text-[#EF4444] uppercase tracking-wider font-mono flex items-center gap-2">
                [ALERT] Cảnh báo an ninh cấp độ {anomaly.threatLevel}
              </p>
              <p className="text-xs text-[#8B949E] mt-0.5">
                Phát hiện {anomaly.activeAnomalies.length} mối đe dọa bất thường: {anomaly.activeAnomalies.map((a) => a.title).join(' · ')}
              </p>
            </div>
          </div>
          <Link
            href="/admin/security-logs"
            className="self-start sm:self-auto px-3 py-1.5 rounded-[6px] bg-[#EF4444] text-[#0D1117] text-xs font-semibold hover:bg-[#EF4444]/90 transition-colors whitespace-nowrap font-mono"
          >
            XỬ LÝ NGAY →
          </Link>
        </div>
      )}

      {/* Alert: pending articles */}
      {pending && pending.total > 0 && (
        <div className="p-4 rounded-[6px] border border-[#F97316]/40 bg-[#F97316]/10 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-[#F97316] shrink-0" strokeWidth={1.5} />
          <div className="flex-1">
            <p className="text-xs font-semibold text-[#F97316] font-mono uppercase tracking-wide">
              {pending.total} bài cảnh báo đang chờ phê duyệt
            </p>
            <p className="text-xs text-[#8B949E] mt-0.5">
              {pending.aiApproved > 0 && `${pending.aiApproved} bài đã được AI xác minh · `}
              {pending.pending} bài chờ kiểm tra thủ công
            </p>
          </div>
          <Link
            href="/admin/articles"
            className="text-xs font-semibold font-mono text-[#F97316] hover:underline whitespace-nowrap"
          >
            DUYỆT BÀI →
          </Link>
        </div>
      )}

      {/* Service Status Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold text-[#8B949E] uppercase tracking-wider font-mono">
            Hạ tầng kết nối dịch vụ
          </h2>
          <span className="text-[11px] font-mono text-[#484F58]">POLLING: 30s</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(telemetry?.services || [
            { name: 'database', latencyMs: 0, status: 'ok' as const },
            { name: 'openai', latencyMs: 0, status: 'ok' as const },
            { name: 'imgbb', latencyMs: 0, status: 'ok' as const },
          ]).map((svc) => (
            <ServiceStatusCard key={svc.name} service={svc} />
          ))}
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Tổng lượt quét IOC', value: telemetry?.stats.totalScans ?? 0, icon: Shield, color: '#00C896' },
          { label: 'Độ trễ trung bình', value: `${telemetry?.stats.avgLatencyMs ?? 0} ms`, icon: Clock, color: '#F97316' },
          { label: 'Cảnh báo chờ duyệt', value: pending?.total ?? 0, icon: AlertTriangle, color: pending?.total ? '#F97316' : '#00C896' },
          { label: 'AI đã tiền kiểm', value: pending?.aiApproved ?? 0, icon: Zap, color: '#00C896' },
        ].map((stat) => (
          <div key={stat.label} className="p-4 rounded-[6px] border border-[#21262D] bg-[#161B22] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-[#8B949E] uppercase tracking-wide">{stat.label}</span>
              <stat.icon className="h-4 w-4 text-[#8B949E]" strokeWidth={1.5} />
            </div>
            <p className="text-2xl font-bold font-mono tabular-nums" style={{ color: stat.color }}>
              {typeof stat.value === 'number' ? stat.value.toLocaleString('vi-VN') : stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Latency heartbeat chart */}
      {history.length > 2 && (
        <div className="p-4 rounded-[6px] border border-[#21262D] bg-[#161B22] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#8B949E] uppercase tracking-wider font-mono">
              Độ trễ xử lý theo thời gian thực (Heartbeat Telemetry)
            </h3>
            <span className="flex items-center gap-1.5 text-xs font-mono text-[#00C896]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00C896] animate-pulse" />
              LIVE TELEMETRY
            </span>
          </div>
          <ResponsiveContainer width="100%" height={90}>
            <LineChart data={history}>
              <Line type="monotone" dataKey="avg" stroke="#00C896" strokeWidth={1.5} dot={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#161B22',
                  border: '1px solid #21262D',
                  borderRadius: '6px',
                  fontSize: '11px',
                  color: '#F0F6FC'
                }}
                formatter={(v: unknown) => [`${v ?? 0}ms`, 'Độ trễ']}
                labelFormatter={(l: unknown) => String(l ?? '')}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { href: '/admin/articles', label: 'Duyệt bài cảnh báo & Tố cáo', icon: FileText, color: '#F97316' },
          { href: '/admin/security-logs', label: 'Nhật ký an ninh & Audit Logs', icon: AlertTriangle, color: '#EF4444' },
          { href: '/admin/devices', label: 'Quản lý thiết bị tin cậy', icon: Shield, color: '#00C896' },
        ].map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex items-center gap-3 p-4 rounded-[6px] border border-[#21262D] bg-[#161B22] hover:border-[#00C896]/40 transition-colors"
          >
            <link.icon className="h-5 w-5 shrink-0" style={{ color: link.color }} strokeWidth={1.5} />
            <span className="text-xs font-semibold text-[#F0F6FC]">{link.label}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
