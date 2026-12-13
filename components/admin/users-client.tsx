'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  Users, ShieldAlert, ShieldCheck, UserCheck, Search,
  Plus, Unlock, Lock, Loader2, RefreshCw
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface Contributor {
  name: string
  totalSubmissions: number
  published: number
  pending: number
  rejected: number
  isAdmin: boolean
  lastActive: string
}

interface BlockedIp {
  id: string
  ipAddress: string
  reason: string
  blockedBy: string
  isActive: boolean
  createdAt: string
}

interface UserData {
  contributors: Contributor[]
  blockedIps: BlockedIp[]
  stats: {
    totalContributors: number
    totalReports: number
    totalBlockedIps: number
  }
}

export function UsersClient() {
  const [data, setData] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'contributors' | 'blocked_ips'>('contributors')
  const [searchQuery, setSearchQuery] = useState('')
  const [newIp, setNewIp] = useState('')
  const [newReason, setNewReason] = useState('')
  const [blocking, setBlocking] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/users')
      if (res.ok) {
        setData(await res.json())
      }
    } catch (e) {
      console.error('Failed to load user data:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let ignore = false
    const fetchData = async () => {
      try {
        const res = await fetch('/api/admin/users')
        if (res.ok && !ignore) {
          setData(await res.json())
        }
      } catch (e) {
        console.error('Failed to load user data:', e)
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    fetchData()
    return () => { ignore = true }
  }, [])

  const handleBlockIp = async () => {
    if (!newIp.trim()) return
    setBlocking(true)
    try {
      const res = await fetch('/api/admin/blocked-ips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ipAddress: newIp.trim(), reason: newReason.trim() }),
      })
      if (res.ok) {
        setNewIp('')
        setNewReason('')
        loadData()
      }
    } finally {
      setBlocking(false)
    }
  }

  const handleToggleIp = async (id: string, currentStatus: boolean) => {
    setActionLoading(id)
    try {
      const res = await fetch('/api/admin/blocked-ips', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isActive: !currentStatus }),
      })
      if (res.ok) {
        loadData()
      }
    } finally {
      setActionLoading(null)
    }
  }

  const filteredContributors = (data?.contributors || []).filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredIps = (data?.blockedIps || []).filter(
    (b) => b.ipAddress.includes(searchQuery) || b.reason.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#21262D] pb-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#F0F6FC]">Quản lý Người Dùng & IP Blacklist</h1>
          <p className="text-xs text-[#8B949E] font-mono mt-0.5">
            Theo dõi danh sách cộng tác viên, tỷ lệ phê duyệt & công cụ cưỡng chế khóa IP
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadData}
          disabled={loading}
          className="self-start sm:self-auto h-8 text-xs font-mono border-[#21262D] bg-[#161B22] text-[#8B949E] hover:text-[#F0F6FC] hover:border-[#00C896]/40 rounded-[6px]"
        >
          <RefreshCw className={cn('h-3.5 w-3.5 mr-1.5', loading && 'animate-spin text-[#00C896]')} strokeWidth={1.5} />
          ĐỒNG BỘ
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-[6px] border border-[#21262D] bg-[#161B22] space-y-1">
          <div className="flex items-center justify-between text-xs font-mono text-[#8B949E] uppercase">
            <span>Người đóng góp</span>
            <Users className="h-4 w-4 text-[#00C896]" strokeWidth={1.5} />
          </div>
          <p className="text-2xl font-bold font-mono text-[#00C896] tabular-nums">
            {data?.stats.totalContributors ?? 0}
          </p>
          <p className="text-[11px] font-mono text-[#484F58]">Tổng số {data?.stats.totalReports ?? 0} lượt gửi báo cáo</p>
        </div>

        <div className="p-4 rounded-[6px] border border-[#21262D] bg-[#161B22] space-y-1">
          <div className="flex items-center justify-between text-xs font-mono text-[#8B949E] uppercase">
            <span>IP Đang bị khóa</span>
            <ShieldAlert className="h-4 w-4 text-[#EF4444]" strokeWidth={1.5} />
          </div>
          <p className="text-2xl font-bold font-mono text-[#EF4444] tabular-nums">
            {data?.stats.totalBlockedIps ?? 0}
          </p>
          <p className="text-[11px] font-mono text-[#484F58]">Chặn ở tầng Middleware WAF</p>
        </div>

        <div className="p-4 rounded-[6px] border border-[#21262D] bg-[#161B22] space-y-1">
          <div className="flex items-center justify-between text-xs font-mono text-[#8B949E] uppercase">
            <span>Chính sách kiểm duyệt</span>
            <ShieldCheck className="h-4 w-4 text-[#F97316]" strokeWidth={1.5} />
          </div>
          <p className="text-2xl font-bold font-mono text-[#F97316]">2-Tier</p>
          <p className="text-[11px] font-mono text-[#484F58]">AI tiền kiểm + Admin phê duyệt</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-[#21262D] gap-4">
        <button
          onClick={() => { setActiveTab('contributors'); setSearchQuery('') }}
          className={cn(
            'pb-3 text-xs font-mono uppercase tracking-wider transition-colors border-b-2 -mb-px flex items-center gap-2',
            activeTab === 'contributors'
              ? 'border-[#00C896] text-[#00C896] font-semibold'
              : 'border-transparent text-[#8B949E] hover:text-[#F0F6FC]'
          )}
        >
          <UserCheck className="h-4 w-4" strokeWidth={1.5} />
          Cộng tác viên ({data?.contributors.length || 0})
        </button>
        <button
          onClick={() => { setActiveTab('blocked_ips'); setSearchQuery('') }}
          className={cn(
            'pb-3 text-xs font-mono uppercase tracking-wider transition-colors border-b-2 -mb-px flex items-center gap-2',
            activeTab === 'blocked_ips'
              ? 'border-[#EF4444] text-[#EF4444] font-semibold'
              : 'border-transparent text-[#8B949E] hover:text-[#F0F6FC]'
          )}
        >
          <ShieldAlert className="h-4 w-4" strokeWidth={1.5} />
          Danh sách IP bị khóa ({data?.blockedIps.length || 0})
        </button>
      </div>

      {/* Search Input */}
      <div className="flex items-center gap-2 max-w-sm">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8B949E]" strokeWidth={1.5} />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={activeTab === 'contributors' ? 'Tìm theo tên người dùng...' : 'Tìm theo IP hoặc lý do...'}
            className="pl-8 h-8 text-xs bg-[#0D1117] border-[#21262D] text-[#F0F6FC] placeholder:text-[#484F58] focus-visible:border-[#00C896] rounded-[6px]"
          />
        </div>
      </div>

      {/* TAB 1: CONTRIBUTORS */}
      {activeTab === 'contributors' && (
        <div className="rounded-[6px] border border-[#21262D] bg-[#161B22] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="border-b border-[#21262D] bg-[#0D1117]">
                <tr>
                  <th className="px-4 py-2.5 text-left font-mono text-[#8B949E] uppercase tracking-wider">Người đóng góp</th>
                  <th className="px-4 py-2.5 text-center font-mono text-[#8B949E] uppercase tracking-wider">Tổng bài</th>
                  <th className="px-4 py-2.5 text-center font-mono text-[#8B949E] uppercase tracking-wider">Đã xuất bản</th>
                  <th className="px-4 py-2.5 text-center font-mono text-[#8B949E] uppercase tracking-wider">Chờ duyệt</th>
                  <th className="px-4 py-2.5 text-center font-mono text-[#8B949E] uppercase tracking-wider">Từ chối</th>
                  <th className="px-4 py-2.5 text-center font-mono text-[#8B949E] uppercase tracking-wider">Tỷ lệ duyệt</th>
                  <th className="px-4 py-2.5 text-right font-mono text-[#8B949E] uppercase tracking-wider">Hoạt động cuối</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#21262D]">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center">
                      <Loader2 className="h-5 w-5 animate-spin mx-auto text-[#00C896]" strokeWidth={1.5} />
                    </td>
                  </tr>
                ) : filteredContributors.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-[#8B949E] font-mono">
                      KHÔNG TÌM THẤY NGƯỜI ĐÓNG GÓP NÀO
                    </td>
                  </tr>
                ) : (
                  filteredContributors.map((c) => {
                    const approvalRate = c.totalSubmissions > 0 ? Math.round((c.published / c.totalSubmissions) * 100) : 0
                    return (
                      <tr key={c.name} className="hover:bg-[#0D1117]/60 transition-colors font-mono">
                        <td className="px-4 py-3 font-medium text-[#F0F6FC] flex items-center gap-2">
                          <span>{c.name}</span>
                          {c.isAdmin && (
                            <span className="px-2 py-0.5 rounded-[4px] border border-[#00C896]/30 bg-[#00C896]/10 text-[#00C896] text-[10px]">
                              ADMIN
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center text-[#8B949E]">{c.totalSubmissions}</td>
                        <td className="px-4 py-3 text-center text-[#00C896] font-semibold">{c.published}</td>
                        <td className="px-4 py-3 text-center text-[#F97316]">{c.pending}</td>
                        <td className="px-4 py-3 text-center text-[#EF4444]">{c.rejected}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={cn(
                            'px-1.5 py-0.5 rounded-[4px] text-[10px] font-mono font-bold',
                            approvalRate >= 70 ? 'bg-[#00C896]/10 text-[#00C896]' : approvalRate >= 40 ? 'bg-[#F97316]/10 text-[#F97316]' : 'bg-[#EF4444]/10 text-[#EF4444]'
                          )}>
                            {approvalRate}%
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-[#484F58] whitespace-nowrap">
                          {new Date(c.lastActive).toLocaleDateString('vi-VN')}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: BLOCKED IPS */}
      {activeTab === 'blocked_ips' && (
        <div className="space-y-4">
          {/* Add IP Form */}
          <div className="p-4 rounded-[6px] border border-[#21262D] bg-[#161B22] space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider font-mono text-[#F0F6FC] flex items-center gap-1.5">
              <Plus className="h-3.5 w-3.5 text-[#EF4444]" strokeWidth={1.5} />
              Thêm IP vào danh sách đen (Blacklist WAF)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                value={newIp}
                onChange={(e) => setNewIp(e.target.value)}
                placeholder="Địa chỉ IP (VD: 14.162.12.8)"
                className="font-mono text-xs h-8 bg-[#0D1117] border-[#21262D] text-[#F0F6FC] placeholder:text-[#484F58] focus-visible:border-[#00C896] rounded-[6px]"
              />
              <Input
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                placeholder="Lý do khóa (VD: Spam link lừa đảo, DDoS)"
                className="text-xs h-8 bg-[#0D1117] border-[#21262D] text-[#F0F6FC] placeholder:text-[#484F58] focus-visible:border-[#00C896] rounded-[6px]"
              />
              <Button
                onClick={handleBlockIp}
                disabled={blocking || !newIp.trim()}
                className="bg-[#EF4444] hover:bg-[#EF4444]/90 text-[#0D1117] font-semibold text-xs h-8 rounded-[6px] font-mono tracking-wider uppercase"
              >
                {blocking ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" strokeWidth={1.5} />
                ) : (
                  <Lock className="h-3.5 w-3.5 mr-1.5" strokeWidth={1.5} />
                )}
                KHÓA IP NÀY
              </Button>
            </div>
          </div>

          {/* Blocked IPs Table */}
          <div className="rounded-[6px] border border-[#21262D] bg-[#161B22] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="border-b border-[#21262D] bg-[#0D1117]">
                  <tr>
                    <th className="px-4 py-2.5 text-left font-mono text-[#8B949E] uppercase tracking-wider">Địa chỉ IP</th>
                    <th className="px-4 py-2.5 text-left font-mono text-[#8B949E] uppercase tracking-wider">Lý do khóa</th>
                    <th className="px-4 py-2.5 text-left font-mono text-[#8B949E] uppercase tracking-wider">Người khóa</th>
                    <th className="px-4 py-2.5 text-center font-mono text-[#8B949E] uppercase tracking-wider">Trạng thái</th>
                    <th className="px-4 py-2.5 text-center font-mono text-[#8B949E] uppercase tracking-wider">Thời gian</th>
                    <th className="px-4 py-2.5 text-right font-mono text-[#8B949E] uppercase tracking-wider">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#21262D]">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center">
                        <Loader2 className="h-5 w-5 animate-spin mx-auto text-[#00C896]" strokeWidth={1.5} />
                      </td>
                    </tr>
                  ) : filteredIps.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-[#8B949E] font-mono">
                        KHÔNG CÓ IP NÀO TRONG DANH SÁCH ĐEN
                      </td>
                    </tr>
                  ) : (
                    filteredIps.map((b) => (
                      <tr key={b.id} className="hover:bg-[#0D1117]/60 transition-colors font-mono">
                        <td className="px-4 py-3 font-semibold text-[#EF4444]">
                          {b.ipAddress}
                        </td>
                        <td className="px-4 py-3 text-[#8B949E] max-w-xs truncate">{b.reason}</td>
                        <td className="px-4 py-3 text-[#8B949E]">{b.blockedBy}</td>
                        <td className="px-4 py-3 text-center">
                          <span
                            className={cn(
                              'text-[10px] px-2 py-0.5 rounded-[4px] border font-bold',
                              b.isActive
                                ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                                : 'bg-[#21262D] text-[#8B949E] border-[#21262D]'
                            )}
                          >
                            {b.isActive ? 'ĐANG KHÓA' : 'ĐÃ GỠ'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center text-[#484F58] whitespace-nowrap">
                          {new Date(b.createdAt).toLocaleDateString('vi-VN')}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs rounded-[6px]"
                            onClick={() => handleToggleIp(b.id, b.isActive)}
                            disabled={actionLoading === b.id}
                          >
                            {b.isActive ? (
                              <span className="flex items-center text-[#00C896] hover:text-[#00C896]/80">
                                <Unlock className="h-3 w-3 mr-1" strokeWidth={1.5} />
                                Mở khóa
                              </span>
                            ) : (
                              <span className="flex items-center text-[#EF4444] hover:text-[#EF4444]/80">
                                <Lock className="h-3 w-3 mr-1" strokeWidth={1.5} />
                                Khóa lại
                              </span>
                            )}
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
