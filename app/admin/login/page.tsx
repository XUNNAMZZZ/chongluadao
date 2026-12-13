import { AdminLoginClient } from '@/components/admin/login-client'

export const metadata = { title: 'Đăng nhập Quản trị viên | Lá Chắn Số' }

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-4">
      <AdminLoginClient />
    </div>
  )
}
