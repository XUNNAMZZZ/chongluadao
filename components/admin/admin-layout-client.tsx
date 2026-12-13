'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  ShieldCheck, LayoutDashboard, FileText, AlertTriangle,
  Settings, LogOut, Monitor, Users, ChevronRight, Menu, X, ArrowLeft
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface AdminInfo {
  username: string
  isTrusted: boolean
  isNewDevice?: boolean
  recoveryEmail?: string
}

const NAV_ITEMS = [
  { href: '/admin', label: 'Tổng quan SOC', icon: LayoutDashboard },
  { href: '/admin/articles', label: 'Duyệt & Đăng bài', icon: FileText },
  { href: '/admin/security-logs', label: 'Nhật ký An ninh', icon: AlertTriangle },
  { href: '/admin/devices', label: 'Thiết bị Tin cậy', icon: Monitor },
  { href: '/admin/users', label: 'Người dùng & Chặn IP', icon: Users },
  { href: '/admin/feature-flags', label: 'Feature Flags & Keys', icon: Settings },
]

interface SidebarContentProps {
  admin: AdminInfo | null
  pathname: string
  onClose: () => void
  onLogout: () => void
}

function SidebarContent({ admin, pathname, onClose, onLogout }: SidebarContentProps) {
  return (
    <div className="flex flex-col h-full bg-[#1A1F2E] text-[#F9FAFB]">
      {/* Brand Header */}
      <div className="p-4 border-b border-[#333C4D] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-[#EA580C] flex items-center justify-center border border-orange-500/20">
            <ShieldCheck className="h-5 w-5" strokeWidth={2} />
          </div>
          <div>
            <p className="text-xs font-black tracking-tight text-[#F9FAFB] uppercase">Lá Chắn Số</p>
            <p className="text-[10px] text-[#9CA3AF] font-mono tracking-wider">SOC Command Center</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden h-7 w-7 text-[#9CA3AF] hover:text-white"
          onClick={onClose}
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </Button>
      </div>

      {/* Untrusted device warning */}
      {admin && !admin.isTrusted && (
        <div className="mx-3 mt-3 p-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10">
          <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            Thiết bị mới
          </div>
          <p className="text-[11px] text-[#9CA3AF] mt-0.5">Một số quyền hạn nâng cao đang bị hạn chế.</p>
        </div>
      )}

      {/* Nav List */}
      <nav className="flex-1 p-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                'flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs transition-all font-semibold',
                active
                  ? 'bg-[#EA580C]/20 text-[#EA580C] border-l-2 border-[#EA580C]'
                  : 'text-[#9CA3AF] hover:bg-[#242938] hover:text-[#F9FAFB]'
              )}
            >
              <div className="flex items-center gap-2.5">
                <item.icon className="h-4 w-4" strokeWidth={1.75} />
                <span>{item.label}</span>
              </div>
              {active && <ChevronRight className="h-3.5 w-3.5 text-[#EA580C]" strokeWidth={2} />}
            </Link>
          )
        })}

        <div className="pt-3 border-t border-[#333C4D]/60 my-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-[#9CA3AF] hover:text-white hover:bg-[#242938] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Mở Trang Chủ Công Khai</span>
          </a>
        </div>
      </nav>

      {/* Admin Info & Logout */}
      <div className="p-3 border-t border-[#333C4D]">
        {admin && (
          <div className="mb-2 px-3 py-2 rounded-xl bg-[#242938] border border-[#333C4D]">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="w-7 h-7 rounded-full bg-orange-500/20 text-[#EA580C] flex items-center justify-center font-bold text-xs">
                  {admin.username[0]?.toUpperCase()}
                </div>
                <span
                  className={cn(
                    'absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-[#1A1F2E]',
                    admin.isTrusted ? 'bg-emerald-500' : 'bg-amber-500'
                  )}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#F9FAFB] truncate font-mono">{admin.username}</p>
                <p className="text-[10px] text-emerald-400 font-medium">
                  {admin.isTrusted ? '● Đã xác thực' : '▲ Chưa tin cậy'}
                </p>
              </div>
            </div>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-[#9CA3AF] hover:text-red-400 hover:bg-red-500/10 h-8 text-xs rounded-xl"
          onClick={onLogout}
        >
          <LogOut className="h-3.5 w-3.5 mr-2" strokeWidth={1.5} />
          Đăng xuất hệ thống
        </Button>
      </div>
    </div>
  )
}

export function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [admin, setAdmin] = useState<AdminInfo | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    fetch('/api/admin/auth/me')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: AdminInfo) => setAdmin(d))
      .catch(() => router.push('/admin/login'))
  }, [router])

  const handleLogout = async () => {
    await fetch('/api/admin/auth/logout', { method: 'POST' })
    router.push('/admin/login')
  }

  if (pathname === '/admin/login') return <>{children}</>

  return (
    <div className="min-h-screen flex bg-[#1A1F2E] text-[#F9FAFB]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r border-[#333C4D] bg-[#1A1F2E]">
        <SidebarContent
          admin={admin}
          pathname={pathname}
          onClose={() => setSidebarOpen(false)}
          onLogout={handleLogout}
        />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 bg-[#1A1F2E] border-r border-[#333C4D] flex flex-col z-10">
            <SidebarContent
              admin={admin}
              pathname={pathname}
              onClose={() => setSidebarOpen(false)}
              onLogout={handleLogout}
            />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center justify-between p-4 border-b border-[#333C4D] bg-[#1A1F2E]">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-[#9CA3AF] hover:text-white"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            </Button>
            <span className="text-xs font-bold text-[#F9FAFB] tracking-wider uppercase">
              Lá Chắn Số SOC
            </span>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-[10px] font-mono text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            ONLINE
          </div>
        </div>

        <main className="flex-1 p-4 lg:p-7 overflow-auto bg-[#1A1F2E]">
          {children}
        </main>
      </div>
    </div>
  )
}
