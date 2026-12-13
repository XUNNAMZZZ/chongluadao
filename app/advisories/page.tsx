import { KiemChungInteractive } from '@/components/kiem-chung-interactive'

export const metadata = {
  title: 'Kiểm Chứng Nào! — Soi Kỹ Tin Đồn, Chắn Đứng Lừa Đảo | Phòng tránh lừa đảo',
  description:
    'Trang con chuyên đề Kiểm chứng nào! với tương tác Bật đèn soi sáng sự thật, quy tắc 3Đ, công thức TẮC - TÌM - TỪ, bộ quy tắc khẩn cấp 4B và 3 chiêu trò lừa đảo online phổ biến nhất.',
}

export default function AdvisoriesPage() {
  return (
    <main className="min-h-screen w-full">
      <KiemChungInteractive />
    </main>
  )
}
