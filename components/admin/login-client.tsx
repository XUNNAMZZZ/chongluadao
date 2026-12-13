'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ShieldCheck, Eye, EyeOff, Loader2, AlertTriangle, KeyRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function AdminLoginClient() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [isNewDevice, setIsNewDevice] = useState(false)

  const handleLogin = async () => {
    if (!username || !password) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = (await res.json()) as { success?: boolean; error?: string; isNewDevice?: boolean }
      if (!res.ok) {
        setError(data.error || 'Đăng nhập thất bại. Kiểm tra lại thông tin.')
        return
      }
      if (data.isNewDevice) setIsNewDevice(true)
      router.push('/admin')
      router.refresh()
    } catch {
      setError('Lỗi kết nối mạng đến máy chủ')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-sm space-y-6">
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-orange-500/10 text-[#EA580C] shadow-sm">
          <ShieldCheck className="h-7 w-7" strokeWidth={2} />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-foreground tracking-tight">Trung Tâm Quản Trị SOC</h1>
          <p className="text-xs text-muted-foreground font-medium mt-0.5">Lá Chắn Số · Hệ thống điều hành an ninh mạng</p>
        </div>
      </div>

      {/* New device alert */}
      {isNewDevice && (
        <div className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs text-amber-800 dark:text-amber-200 flex gap-2.5">
          <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" strokeWidth={2} />
          <p>Phát hiện đăng nhập từ thiết bị mới. Hệ thống đã kích hoạt cơ chế bảo vệ phiên làm việc.</p>
        </div>
      )}

      {/* Form Card */}
      <div className="p-6 rounded-3xl border border-border bg-card shadow-lg shadow-black/5 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="username" className="text-xs font-bold text-foreground">
            Tài khoản quản trị viên
          </Label>
          <Input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="adminwebanninhmang"
            className="font-mono text-sm bg-background border-border rounded-xl h-10"
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            autoComplete="username"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-xs font-bold text-foreground">
            Mật khẩu xác thực
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="pr-10 font-mono text-sm bg-background border-border rounded-xl h-10"
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1"
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-900 text-xs text-red-700 dark:text-red-300 font-medium">
            {error}
          </div>
        )}

        <Button
          onClick={handleLogin}
          disabled={loading || !username || !password}
          className="w-full bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold text-xs uppercase tracking-wider h-11 rounded-xl shadow-md shadow-orange-500/20 active:scale-98 transition-all"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Đang xác thực bảo mật...
            </>
          ) : (
            <>
              <KeyRound className="h-4 w-4 mr-2" />
              Đăng Nhập Vào Bảng Điều Khiển
            </>
          )}
        </Button>
      </div>

      <div className="p-3.5 rounded-2xl bg-muted/60 border border-border text-center space-y-1">
        <p className="text-xs font-semibold text-foreground">Kết nối qua Kênh Quản Trị Desktop Mã Hóa</p>
        <p className="text-[11px] text-muted-foreground">
          Yêu cầu nhập tài khoản &amp; mật khẩu quản trị viên đã cấp để mở bảng điều khiển SOC.
        </p>
      </div>
    </div>
  )
}
