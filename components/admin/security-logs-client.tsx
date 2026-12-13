'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  RefreshCw, AlertTriangle, ShieldCheck,
  Zap, Lock, Check, Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface SecurityLog {
  id: string
  severity: string
  eventType: string
  ipAddress: string | null
  details: Record<string, unknown>
  isResolved: boolean
  createdAt: string
}

interface AnomalyReport {
  id: string
  type: string
  severity: 'WARNING' | 'CRITICAL_ATTACK'
  title: string
  description: string
  offendingIp?: string
  count: number
  detectedAt: string
  recommendedAction: string
}

interface AnomalyDetectionResult {
  threatLevel: 'NORMAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL_ATTACK'
  activeAnomalies: AnomalyReport[]
  stats: {
    failedLogins1h: number
    wafBlocks1h: number
    rateLimits1h: number
    totalEvents1h: number
  }
}

interface ApiResponse {
  logs: SecurityLog[]
  pagination: { total: number }
  anomalyDetection?: AnomalyDetectionResult
}

export function SecurityLogsClient() {
  const [logs, setLogs] = useState<SecurityLog[]>([])
  const [anomalyData, setAnomalyData] = useState<AnomalyDetectionResult | null>(null)
  const [severity, setSeverity] = useState('')
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [blockingIp, setBlockingIp] = useState<string | null>(null)
  const [blockedSuccess, setBlockedSuccess] = useState<string | null>(null)

  const load = useCallback(async (sev?: string) => {
    try {
      const params = new URLSearchParams({ limit: '50' })
      if (sev) params.set('severity', sev)
      const res = await fetch(`/api/admin/security-logs?${params}`)
      if (res.ok) {
        const data: ApiResponse = await res.json()
        setLogs(data.logs || [])
        setTotal(data.pagination?.total || 0)
        if (data.anomalyDetection) {
          setAnomalyData(data.anomalyDetection)
        }
      }
    } catch (e) {
      console.error('Failed to load security logs:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let ignore = false
    const fetchData = async () => {
      try {
        const params = new URLSearchParams({ limit: '50' })
        if (severity) params.set('severity', severity)
        const res = await fetch(`/api/admin/security-logs?${params}`)
        if (res.ok && !ignore) {
          const data: ApiResponse = await res.json()
          setLogs(data.logs || [])
          setTotal(data.pagination?.total || 0)
          if (data.anomalyDetection) {
            setAnomalyData(data.anomalyDetection)
          }
        }
      } catch (e) {
        console.error('Failed to load security logs:', e)
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    fetchData()
    const interval = setInterval(fetchData, 20000)
    return () => {
      ignore = true
      clearInterval(interval)
    }
  }, [severity])

  const handleQuickBlock = async (ip: string, reason: string) => {
    setBlockingIp(ip)
    try {
      const res = await fetch('/api/admin/blocked-ips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ipAddress: ip, reason: `Anomaly Detector: ${reason}` }),
      })
      if (res.ok) {
        setBlockedSuccess(ip)
        setTimeout(() => setBlockedSuccess(null), 3000)
        load(severity)
      }
    } finally {
      setBlockingIp(null)
    }
  }

  const threatLevel = anomalyData?.threatLevel || 'NORMAL'
  const isAttackActive = threatLevel === 'CRITICAL_ATTACK' || threatLevel === 'HIGH'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#21262D] pb-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#F0F6FC]">Trung Tâm Nhật Ký An Ninh & SIEM Audit Logs</h1>
          <p className="text-xs text-[#8B949E] font-mono mt-0.5">
            Giám sát vi phạm WAF, Rate-limit, Brute-force & Phát hiện bất thường thời gian thực · {total.toLocaleString('vi-VN')} bản ghi
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => load(severity)}
          disabled={loading}
          className="self-start sm:self-auto h-8 text-xs font-mono border-[#21262D] bg-[#161B22] text-[#8B949E] hover:text-[#F0F6FC] hover:border-[#00C896]/40 rounded-[6px]"
        >
          <RefreshCw className={cn('h-3.5 w-3.5 mr-1.5', loading && 'animate-spin text-[#00C896]')} strokeWidth={1.5} />
          ĐỒNG BỘ
        </Button>
      </div>

      {/* ANOMALY LOG DETECTOR - TACTICAL C4ISR BANNER */}
      <div
        className={cn(
          'p-5 rounded-[6px] border transition-all space-y-4 bg-[#161B22]',
          isAttackActive
            ? 'border-[#EF4444]/60 bg-[#EF4444]/10'
            : threatLevel === 'ELEVATED'
            ? 'border-[#F97316]/50 bg-[#F97316]/10'
            : 'border-[#21262D]'
        )}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-3 w-3">
              <span
                className={cn(
                  'animate-ping absolute inline-flex h-full w-full rounded-full opacity-75',
                  isAttackActive ? 'bg-[#EF4444]' : threatLevel === 'ELEVATED' ? 'bg-[#F97316]' : 'bg-[#00C896]'
                )}
              />
              <span
                className={cn(
                  'relative inline-flex rounded-full h-3 w-3',
                  isAttackActive ? 'bg-[#EF4444]' : threatLevel === 'ELEVATED' ? 'bg-[#F97316]' : 'bg-[#00C896]'
                )}
              />
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider font-mono text-[#8B949E]">
              Hệ thống phát hiện bất thường tự động (Anomaly Detector Engine)
            </span>
          </div>

          <span
            className={cn(
              'text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-[4px]',
              isAttackActive
                ? 'bg-[#EF4444] text-[#0D1117] animate-pulse'
                : threatLevel === 'ELEVATED'
                ? 'bg-[#F97316] text-[#0D1117]'
                : 'bg-[#00C896]/20 text-[#00C896] border border-[#00C896]/40'
            )}
          >
            MỨC ĐỘ NGUY CƠ: {threatLevel}
          </span>
        </div>

        {/* Tactical Metrics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1 border-t border-[#21262D]">
          <div className="p-2.5 rounded-[4px] bg-[#0D1117] border border-[#21262D] space-y-1">
            <p className="text-[#8B949E] text-[11px] font-mono">Đăng nhập sai (1h)</p>
            <p className="font-mono text-base font-bold text-[#F97316] tabular-nums">
              {anomalyData?.stats.failedLogins1h ?? 0}
            </p>
          </div>
          <div className="p-2.5 rounded-[4px] bg-[#0D1117] border border-[#21262D] space-y-1">
            <p className="text-[#8B949E] text-[11px] font-mono">Chặn WAF (SQLi/SSRF)</p>
            <p className="font-mono text-base font-bold text-[#EF4444] tabular-nums">
              {anomalyData?.stats.wafBlocks1h ?? 0}
            </p>
          </div>
          <div className="p-2.5 rounded-[4px] bg-[#0D1117] border border-[#21262D] space-y-1">
            <p className="text-[#8B949E] text-[11px] font-mono">Chặn Flood Rate-limit</p>
            <p className="font-mono text-base font-bold text-[#F97316] tabular-nums">
              {anomalyData?.stats.rateLimits1h ?? 0}
            </p>
          </div>
          <div className="p-2.5 rounded-[4px] bg-[#0D1117] border border-[#21262D] space-y-1">
            <p className="text-[#8B949E] text-[11px] font-mono">Tổng sự kiện (60m)</p>
            <p className="font-mono text-base font-bold text-[#00C896] tabular-nums">
              {anomalyData?.stats.totalEvents1h ?? 0}
            </p>
          </div>
        </div>

        {/* Active Anomalies List */}
        {anomalyData && anomalyData.activeAnomalies.length > 0 ? (
          <div className="space-y-2 pt-2">
            <p className="text-xs font-bold text-[#EF4444] uppercase tracking-wider font-mono flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4" strokeWidth={1.5} />
              Phát hiện {anomalyData.activeAnomalies.length} mối đe dọa bất thường:
            </p>
            {anomalyData.activeAnomalies.map((anom) => (
              <div
                key={anom.id}
                className="p-3.5 rounded-[6px] border border-[#EF4444]/40 bg-[#0D1117] text-xs space-y-2"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="font-bold text-[#EF4444] font-mono">{anom.title}</p>
                    <p className="text-[#8B949E]">{anom.description}</p>
                  </div>
                  {anom.offendingIp && (
                    <Button
                      size="sm"
                      onClick={() => handleQuickBlock(anom.offendingIp!, anom.title)}
                      disabled={blockingIp === anom.offendingIp || blockedSuccess === anom.offendingIp}
                      className="shrink-0 bg-[#EF4444] hover:bg-[#EF4444]/90 text-[#0D1117] font-semibold text-xs h-7 rounded-[6px] font-mono"
                    >
                      {blockedSuccess === anom.offendingIp ? (
                        <>
                          <Check className="h-3 w-3 mr-1" strokeWidth={1.5} />
                          ĐÃ KHÓA IP!
                        </>
                      ) : blockingIp === anom.offendingIp ? (
                        <Loader2 className="h-3 w-3 animate-spin mr-1" strokeWidth={1.5} />
                      ) : (
                        <>
                          <Lock className="h-3 w-3 mr-1" strokeWidth={1.5} />
                          KHÓA IP {anom.offendingIp}
                        </>
                      )}
                    </Button>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-[#8B949E] italic font-mono">
                  <Zap className="h-3 w-3 text-[#F97316]" strokeWidth={1.5} />
                  <span>Khuyến nghị xử lý: {anom.recommendedAction}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-[#00C896] pt-1 font-mono">
            <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            <span>HỆ THỐNG AN TOÀN: Không phát hiện dấu hiệu tấn công bất thường trong 60 phút qua.</span>
          </div>
        )}
      </div>

      {/* FILTER BUTTONS */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-[#8B949E] font-mono mr-1">Bộ lọc mức độ:</span>
        {[
          { label: 'TẤT CẢ', value: '' },
          { label: 'INFO', value: 'INFO' },
          { label: 'WARNING', value: 'WARNING' },
          { label: 'CRITICAL_ATTACK', value: 'CRITICAL_ATTACK' },
        ].map((f) => {
          const active = severity === f.value
          return (
            <button
              key={f.value}
              onClick={() => setSeverity(f.value)}
              className={cn(
                'px-3 py-1 rounded-[4px] text-xs font-mono transition-colors border',
                active
                  ? f.value === 'CRITICAL_ATTACK'
                    ? 'border-[#EF4444] bg-[#EF4444]/20 text-[#EF4444] font-bold'
                    : f.value === 'WARNING'
                    ? 'border-[#F97316] bg-[#F97316]/20 text-[#F97316] font-bold'
                    : 'border-[#00C896] bg-[#00C896]/20 text-[#00C896] font-bold'
                  : 'border-[#21262D] text-[#8B949E] hover:text-[#F0F6FC] hover:border-[#00C896]/40'
              )}
            >
              {f.label}
            </button>
          )
        })}
      </div>

      {/* LOG TABLE */}
      <div className="rounded-[6px] border border-[#21262D] bg-[#161B22] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="border-b border-[#21262D] bg-[#0D1117]">
              <tr>
                <th className="px-4 py-2.5 text-left font-mono text-[#8B949E] uppercase tracking-wider">Mức độ</th>
                <th className="px-4 py-2.5 text-left font-mono text-[#8B949E] uppercase tracking-wider">Sự kiện (Event)</th>
                <th className="px-4 py-2.5 text-left font-mono text-[#8B949E] uppercase tracking-wider">IP Nguồn</th>
                <th className="px-4 py-2.5 text-left font-mono text-[#8B949E] uppercase tracking-wider">Chi tiết cảnh báo</th>
                <th className="px-4 py-2.5 text-right font-mono text-[#8B949E] uppercase tracking-wider">Thời gian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#21262D]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center">
                    <Loader2 className="h-5 w-5 animate-spin mx-auto text-[#00C896]" strokeWidth={1.5} />
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[#8B949E] font-mono">
                    KHÔNG CÓ LOG NÀO PHÙ HỢP VỚI BỘ LỌC
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const isCrit = log.severity === 'CRITICAL' || log.severity === 'CRITICAL_ATTACK'
                  const isWarn = log.severity === 'WARNING'
                  return (
                    <tr
                      key={log.id}
                      className={cn(
                        'transition-colors font-mono',
                        isCrit ? 'bg-[#EF4444]/10' : isWarn ? 'hover:bg-[#F97316]/5' : 'hover:bg-[#0D1117]/60'
                      )}
                    >
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'text-[10px] px-2 py-0.5 rounded-[4px] border font-bold',
                            isCrit
                              ? 'bg-[#EF4444]/20 text-[#EF4444] border-[#EF4444]/40'
                              : isWarn
                              ? 'bg-[#F97316]/20 text-[#F97316] border-[#F97316]/40'
                              : 'bg-[#00C896]/20 text-[#00C896] border-[#00C896]/40'
                          )}
                        >
                          {isCrit ? 'CRITICAL_ATTACK' : log.severity}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#F0F6FC] font-semibold">{log.eventType}</td>
                      <td className="px-4 py-3 text-[#8B949E]">{log.ipAddress || '127.0.0.1'}</td>
                      <td className="px-4 py-3 max-w-sm truncate text-[#8B949E]">
                        {typeof log.details === 'object' ? JSON.stringify(log.details) : String(log.details)}
                      </td>
                      <td className="px-4 py-3 text-[#484F58] text-right whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString('vi-VN')}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
