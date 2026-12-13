'use client'

import { useState, useEffect } from 'react'
import { Save, Eye, EyeOff, Loader2, Sliders, KeyRound, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

interface Config {
  featureFlags: Record<string, boolean>
  maskedApiKeys: Record<string, string>
  antiDdosThreshold: number
  updatedAt: string
}

const FLAG_LABELS: Record<string, { title: string; desc: string }> = {
  aiScanEnabled: {
    title: 'AI Scan Engine (GPT-4o-mini)',
    desc: 'Bật/tắt phân tích tự động thông minh bằng AI cho toàn bộ hệ thống'
  },
  aiVisionEnabled: {
    title: 'AI Vision OCR Engine',
    desc: 'Phân tích văn bản trên ảnh chụp màn hình bằng Vision API (tiết kiệm quota khi tắt)'
  },
  communityReportsEnabled: {
    title: 'Cổng tiếp nhận Tố cáo Cộng đồng',
    desc: 'Cho phép người dùng gửi bằng chứng và link nghi vấn ẩn danh lên hệ thống'
  },
  antiDdosStrict: {
    title: 'Chế độ phòng vệ Anti-DDoS nghiêm ngặt',
    desc: 'Kích hoạt ngưỡng siết chặt rate-limit và chặn triệt để hành vi quét tự động'
  },
  maintenanceMode: {
    title: 'Chế độ bảo trì hệ thống (Maintenance Mode)',
    desc: 'Tạm dừng toàn bộ API công khai ngoại trừ bảng điều khiển quản trị'
  },
}

export function FeatureFlagsClient() {
  const [config, setConfig] = useState<Config | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [newKey, setNewKey] = useState({ name: '', value: '' })
  const [showKeyValue, setShowKeyValue] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')

  useEffect(() => {
    fetch('/api/admin/config')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: Config) => setConfig(d))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const toggleFlag = async (key: string) => {
    if (!config) return
    const newFlags = { ...config.featureFlags, [key]: !config.featureFlags[key] }
    setConfig((prev) => (prev ? { ...prev, featureFlags: newFlags } : prev))
    await fetch('/api/admin/config', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ featureFlags: { [key]: newFlags[key] } }),
    })
  }

  const saveApiKey = async () => {
    if (!newKey.name || !newKey.value) return
    setSaving(true)
    try {
      const r = await fetch('/api/admin/config', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: newKey }),
      })
      if (r.ok) {
        setSaveMsg('API Key đã được mã hóa AES-256 và lưu an toàn vào cơ sở dữ liệu')
        setNewKey({ name: '', value: '' })
        setTimeout(() => setSaveMsg(''), 4000)
        const updated = await fetch('/api/admin/config').then((res) => res.json() as Promise<Config>)
        setConfig(updated)
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-[#00C896]" strokeWidth={1.5} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#21262D] pb-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#F0F6FC]">Feature Flags & Quản lý API Keys</h1>
          <p className="text-xs text-[#8B949E] font-mono mt-0.5">
            {config?.updatedAt ? `Cập nhật cấu hình: ${new Date(config.updatedAt).toLocaleString('vi-VN')}` : 'Cấu hình thời gian thực'}
          </p>
        </div>
      </div>

      {/* Feature Flags */}
      <div className="p-5 rounded-[6px] border border-[#21262D] bg-[#161B22] space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-[#21262D]">
          <Sliders className="h-4 w-4 text-[#00C896]" strokeWidth={1.5} />
          <h2 className="text-xs font-semibold uppercase tracking-wider font-mono text-[#F0F6FC]">
            Bật / Tắt nóng tính năng (Hot Toggle)
          </h2>
        </div>

        <div className="space-y-2">
          {Object.entries(config?.featureFlags || {}).map(([key, value]) => {
            const meta = FLAG_LABELS[key] || { title: key, desc: 'Cờ điều khiển tính năng hệ thống' }
            return (
              <div
                key={key}
                className="flex items-center justify-between p-3.5 rounded-[6px] border border-[#21262D] bg-[#0D1117] hover:border-[#00C896]/30 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold text-[#F0F6FC]">{meta.title}</p>
                    <span className="text-[10px] text-[#484F58] font-mono">[{key}]</span>
                  </div>
                  <p className="text-xs text-[#8B949E] mt-0.5">{meta.desc}</p>
                </div>
                <button
                  onClick={() => toggleFlag(key)}
                  className={cn(
                    'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none',
                    value ? 'bg-[#00C896]' : 'bg-[#21262D]'
                  )}
                  aria-checked={value}
                  role="switch"
                >
                  <span
                    className={cn(
                      'inline-block h-4 w-4 transform rounded-full bg-[#0D1117] transition-transform',
                      value ? 'translate-x-6' : 'translate-x-1'
                    )}
                  />
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* API Keys */}
      <div className="p-5 rounded-[6px] border border-[#21262D] bg-[#161B22] space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-[#21262D]">
          <KeyRound className="h-4 w-4 text-[#00C896]" strokeWidth={1.5} />
          <h2 className="text-xs font-semibold uppercase tracking-wider font-mono text-[#F0F6FC]">
            Quản trị & Xoay vòng API Keys (Mã hóa AES-256)
          </h2>
        </div>

        {/* Current keys */}
        {Object.entries(config?.maskedApiKeys || {}).length > 0 && (
          <div className="space-y-2">
            <Label className="text-xs font-mono text-[#8B949E] uppercase tracking-wider">
              Keys đang được kích hoạt trong Database (Fallback .env khi trống)
            </Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {Object.entries(config?.maskedApiKeys || {}).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between p-2.5 rounded-[6px] bg-[#0D1117] border border-[#21262D] text-xs font-mono">
                  <span className="font-semibold text-[#00C896]">{k}</span>
                  <code className="text-[#8B949E]">{v}</code>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add/update key */}
        <div className="space-y-3 pt-3 border-t border-[#21262D]">
          <h3 className="text-xs font-semibold text-[#F0F6FC] font-mono uppercase tracking-wider">
            Thêm hoặc Xoay vòng Key Mới
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-mono text-[#8B949E] uppercase tracking-wider">Tên Provider Key</Label>
              <select
                value={newKey.name}
                onChange={(e) => setNewKey((p) => ({ ...p, name: e.target.value }))}
                className="w-full px-3 py-2 text-xs rounded-[6px] border border-[#21262D] bg-[#0D1117] text-[#F0F6FC] focus:outline-none focus:border-[#00C896] font-mono h-9"
              >
                <option value="" className="bg-[#161B22] text-[#8B949E]">-- Chọn định danh API Key --</option>
                {['OPENAI_API_KEY', 'IMGBB_API_KEY', 'VIRUSTOTAL_API_KEY'].map((k) => (
                  <option key={k} value={k} className="bg-[#161B22] text-[#F0F6FC]">
                    {k}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-mono text-[#8B949E] uppercase tracking-wider">Giá trị Key Bảo Mật</Label>
              <div className="relative">
                <Input
                  type={showKeyValue ? 'text' : 'password'}
                  value={newKey.value}
                  onChange={(e) => setNewKey((p) => ({ ...p, value: e.target.value }))}
                  placeholder="Nhập chuỗi API Key bí mật..."
                  className="pr-10 font-mono text-xs bg-[#0D1117] border-[#21262D] text-[#F0F6FC] placeholder:text-[#484F58] focus-visible:border-[#00C896] rounded-[6px] h-9"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B949E] hover:text-[#F0F6FC]"
                  onClick={() => setShowKeyValue(!showKeyValue)}
                >
                  {showKeyValue ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.5} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.5} />
                  )}
                </button>
              </div>
            </div>
          </div>

          {saveMsg && (
            <div className="p-2.5 rounded-[6px] bg-[#00C896]/10 border border-[#00C896]/30 text-xs text-[#00C896] font-mono flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.5} />
              {saveMsg}
            </div>
          )}

          <Button
            onClick={saveApiKey}
            disabled={saving || !newKey.name || !newKey.value}
            size="sm"
            className="bg-[#00C896] hover:bg-[#00C896]/90 text-[#0D1117] font-semibold text-xs tracking-wider uppercase h-9 rounded-[6px]"
          >
            {saving ? (
              <>
                <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" strokeWidth={1.5} />
                ĐANG MÃ HÓA & LƯU TRỮ...
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5 mr-1.5" strokeWidth={1.5} />
                LƯU MÃ HÓA KEY (AES-256)
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
