'use client'

import { useState, useEffect } from 'react'
import { Monitor, Smartphone, Shield, LogOut, Loader2, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface Device {
  id: string
  deviceHash: string
  deviceName: string
  ipAddress: string
  userAgent: string
  isTrusted: boolean
  isActive: boolean
  lastActiveAt: string
  createdAt: string
}

export function DevicesClient() {
  const [devices, setDevices] = useState<Device[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [isTrustedDevice, setIsTrustedDevice] = useState(false)

  useEffect(() => {
    const loadDevices = async () => {
      try {
        const [devRes, meRes] = await Promise.all([
          fetch('/api/admin/devices'),
          fetch('/api/admin/auth/me'),
        ])
        if (devRes.ok) setDevices(((await devRes.json()) as { devices: Device[] }).devices || [])
        if (meRes.ok) setIsTrustedDevice(((await meRes.json()) as { isTrusted: boolean }).isTrusted)
      } finally {
        setLoading(false)
      }
    }
    loadDevices()
  }, [])

  const handleTrust = async (id: string) => {
    setActionLoading(id)
    try {
      const r = await fetch(`/api/admin/devices/${id}/trust`, { method: 'POST' })
      if (r.ok) setDevices((prev) => prev.map((d) => (d.id === id ? { ...d, isTrusted: true } : d)))
    } finally {
      setActionLoading(null)
    }
  }

  const handleRevoke = async (id: string) => {
    setActionLoading(id)
    try {
      const r = await fetch(`/api/admin/devices/${id}/revoke`, { method: 'POST' })
      if (r.ok) setDevices((prev) => prev.map((d) => (d.id === id ? { ...d, isActive: false, isTrusted: false } : d)))
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-[#21262D] pb-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#F0F6FC]">Quản lý Thiết bị Tin cậy</h1>
          <p className="text-xs text-[#8B949E] font-mono mt-0.5">
            Quản trị phiên làm việc, thiết bị được ủy quyền & kiểm soát Hardware Fingerprint
          </p>
        </div>
      </div>

      {!isTrustedDevice && (
        <div className="p-4 rounded-[6px] border border-[#F97316]/40 bg-[#F97316]/10 text-xs flex gap-2.5">
          <Shield className="h-4 w-4 text-[#F97316] shrink-0 mt-0.5" strokeWidth={1.5} />
          <p className="text-[#F97316]">
            Thiết bị hiện tại chưa được xác thực tin cậy. Bạn không thể ủy quyền thêm thiết bị mới vào danh sách bảo vệ.
          </p>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-[#00C896]" strokeWidth={1.5} />
        </div>
      ) : (
        <div className="space-y-3">
          {devices.map((device) => {
            const isMobile =
              device.deviceName.includes('Phone') ||
              device.deviceName.includes('Android') ||
              device.deviceName.includes('iPhone')
            return (
              <div
                key={device.id}
                className={cn(
                  'p-4 rounded-[6px] border space-y-3 bg-[#161B22]',
                  device.isTrusted
                    ? 'border-[#00C896]/30'
                    : device.isActive
                    ? 'border-[#F97316]/30'
                    : 'border-[#21262D] opacity-60'
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        'w-10 h-10 rounded-[6px] border border-[#21262D] flex items-center justify-center bg-[#0D1117]',
                        device.isTrusted ? 'text-[#00C896]' : 'text-[#8B949E]'
                      )}
                    >
                      {isMobile ? (
                        <Smartphone className="h-5 w-5" strokeWidth={1.5} />
                      ) : (
                        <Monitor className="h-5 w-5" strokeWidth={1.5} />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-[#F0F6FC]">{device.deviceName}</span>
                        {device.isTrusted && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] border border-[#00C896]/30 bg-[#00C896]/10 text-[#00C896] text-[10px] font-mono font-semibold">
                            <Shield className="h-3 w-3 mr-1" strokeWidth={1.5} />
                            TRUSTED
                          </span>
                        )}
                        {!device.isActive && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] border border-[#21262D] bg-[#0D1117] text-[#8B949E] text-[10px] font-mono">
                            REVOKED
                          </span>
                        )}
                        {device.isActive && !device.isTrusted && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] border border-[#F97316]/30 bg-[#F97316]/10 text-[#F97316] text-[10px] font-mono">
                            UNVERIFIED
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#8B949E] font-mono mt-0.5">IP: {device.ipAddress}</p>
                    </div>
                  </div>

                  {device.isActive && (
                    <div className="flex gap-2 shrink-0">
                      {!device.isTrusted && isTrustedDevice && (
                        <Button
                          size="sm"
                          className="h-7 text-xs bg-[#00C896] hover:bg-[#00C896]/90 text-[#0D1117] font-semibold rounded-[6px]"
                          onClick={() => handleTrust(device.id)}
                          disabled={actionLoading === device.id}
                        >
                          {actionLoading === device.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" strokeWidth={1.5} />
                          ) : (
                            <CheckCircle2 className="h-3 w-3 mr-1" strokeWidth={1.5} />
                          )}
                          ỦY QUYỀN
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs border-[#EF4444]/30 text-[#EF4444] hover:bg-[#EF4444]/10 rounded-[6px]"
                        onClick={() => handleRevoke(device.id)}
                        disabled={actionLoading === device.id}
                      >
                        <LogOut className="h-3 w-3 mr-1" strokeWidth={1.5} />
                        THU HỒI
                      </Button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2 rounded-[4px] bg-[#0D1117] border border-[#21262D]">
                    <p className="text-[10px] text-[#8B949E] uppercase tracking-wider">Device Fingerprint Hash</p>
                    <code className="text-[#F0F6FC] text-[11px] mt-0.5 block truncate">{device.deviceHash}</code>
                  </div>
                  <div className="p-2 rounded-[4px] bg-[#0D1117] border border-[#21262D]">
                    <p className="text-[10px] text-[#8B949E] uppercase tracking-wider">Lần cuối hoạt động</p>
                    <p className="text-[#F0F6FC] text-[11px] mt-0.5">
                      {new Date(device.lastActiveAt).toLocaleString('vi-VN')}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}

          {devices.length === 0 && (
            <div className="py-12 text-center text-xs font-mono text-[#8B949E] border border-dashed border-[#21262D] rounded-[6px]">
              KHÔNG CÓ THIẾT BỊ NÀO ĐƯỢC GHI NHẬN
            </div>
          )}
        </div>
      )}
    </div>
  )
}
