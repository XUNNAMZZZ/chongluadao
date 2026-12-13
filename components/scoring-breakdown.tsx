'use client'

import { ShieldCheck, AlertTriangle, Info, ShieldAlert, Cpu } from 'lucide-react'
import { ScoringCriterion } from '@/lib/domain-analyzer'
import { cn } from '@/lib/utils'

interface ScoringBreakdownProps {
  criteria: ScoringCriterion[]
  computedScore: number
}

export function ScoringBreakdown({ criteria, computedScore }: ScoringBreakdownProps) {
  // Group criteria by category
  const categories = [
    { key: 'REPUTATION', label: 'DANH TIẾNG & THƯƠNG HIỆU', sub: 'Đối chiếu với nguồn tin cậy và thương hiệu chính thống', icon: ShieldCheck },
    { key: 'GAMBLING', label: 'CỜ BẠC & RỦI RO TÀI CHÍNH', sub: 'Phát hiện các mô hình cá cược lậu, game bài tài xỉu, chẵn lẻ', icon: ShieldAlert },
    { key: 'TECHNICAL', label: 'BẢO MẬT & HẠ TẦNG KỸ THUẬT', sub: 'Kiểm tra mã hóa SSL, giao thức HTTPS, TLD và máy chủ', icon: Cpu },
    { key: 'VERIFICATION', label: 'ĐỐI CHIẾU & THAM KHẢO', sub: 'Ghi chú tham khảo và hướng dẫn kiểm tra thêm', icon: Info },
  ]

  const grouped = categories.map(cat => ({
    ...cat,
    items: criteria.filter(c => c.category === cat.key)
  })).filter(cat => cat.items.length > 0)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-border">
        <div>
          <h4 className="font-extrabold text-sm sm:text-base text-foreground flex items-center gap-2">
            <span>Bảng Tiêu Chí Chấm Điểm Tin Cậy Thực Tế</span>
            <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-semibold">
              {criteria.length} tiêu chí
            </span>
          </h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            Điểm gốc: <strong className="font-mono text-foreground">100 điểm</strong> · Điểm thực tế sau khi tính toán: <strong className={cn("font-mono font-bold text-sm", computedScore >= 80 ? "text-emerald-600" : computedScore >= 50 ? "text-amber-600" : "text-red-600")}>{computedScore}/100</strong>
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {grouped.map(group => {
          const GroupIcon = group.icon
          return (
            <div key={group.key} className="space-y-2.5">
              {/* Category Header */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 border border-border">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-card flex items-center justify-center text-foreground shadow-xs">
                    <GroupIcon className="h-3.5 w-3.5" strokeWidth={2} />
                  </div>
                  <div>
                    <h5 className="font-black text-xs tracking-wider text-foreground uppercase">{group.label}</h5>
                    <p className="text-[11px] text-muted-foreground leading-none">{group.sub}</p>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-card border border-border text-foreground">
                  {group.items.length}
                </span>
              </div>

              {/* Criteria Cards */}
              <div className="space-y-2">
                {group.items.map(item => {
                  const isSafe = item.status === 'SAFE'
                  const isDanger = item.status === 'DANGER'

                  return (
                    <div
                      key={item.id}
                      className={cn(
                        'p-3.5 sm:p-4 rounded-xl border transition-all flex items-start justify-between gap-3',
                        isSafe && 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60 text-emerald-950 dark:text-emerald-200',
                        item.status === 'WARNING' && 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/60 text-amber-950 dark:text-amber-200',
                        isDanger && 'bg-red-50/70 dark:bg-red-950/30 border-red-200 dark:border-red-900/60 text-red-950 dark:text-red-200'
                      )}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="mt-0.5 shrink-0">
                          {isSafe && <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" strokeWidth={2.2} />}
                          {item.status === 'WARNING' && <Info className="h-4 w-4 text-amber-600 dark:text-amber-400" strokeWidth={2.2} />}
                          {isDanger && <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" strokeWidth={2.2} />}
                        </div>
                        <div className="space-y-1 min-w-0">
                          <p className="font-bold text-xs sm:text-sm text-foreground leading-snug">
                            {item.name}
                          </p>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {item.detail}
                          </p>
                        </div>
                      </div>

                      {/* Point Tag Pill */}
                      {item.points !== 0 && (
                        <span
                          className={cn(
                            'shrink-0 font-mono font-black text-xs px-2.5 py-0.5 rounded-full border shadow-xs',
                            item.points > 0
                              ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                              : 'bg-red-100 dark:bg-red-900/60 text-red-700 dark:text-red-300 border-red-300 dark:border-red-800'
                          )}
                        >
                          {item.points > 0 ? `+${item.points}` : `${item.points}`}
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
