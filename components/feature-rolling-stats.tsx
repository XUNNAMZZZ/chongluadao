'use client'

import { useRef, useEffect, useState, useCallback } from 'react'

interface FeatureStat {
  value: string
  label: string
  desc: string
  badge?: string
}

const STATS_DATA: FeatureStat[] = [
  {
    value: '9',
    badge: 'LỚP AI',
    label: 'Tích hợp AI phân tích',
    desc: 'Bóc tách ngữ nghĩa, kịch bản tâm lý & mã nguồn HTML',
  },
  {
    value: '100%',
    badge: 'ZERO-RETENTION',
    label: 'Bảo mật & riêng tư tuyệt đối',
    desc: 'Không lưu mật khẩu, tự động hủy tệp quét tức thì',
  },
  {
    value: '24/7',
    badge: 'FAMILY SHIELD',
    label: 'DNS cấu hình riêng bảo vệ cả gia đình',
    desc: 'Chặn mã độc và web cờ bạc ngay từ tầng mạng Router',
  },
  {
    value: '100+',
    badge: 'RADAR VIỆT NAM',
    label: 'Nhận diện 100+ kịch bản lừa đảo',
    desc: 'Dọa cắt điện, mạo danh VNeID, phạt nguội & đầu tư ảo',
  },
  {
    value: '0B',
    badge: 'QUARANTINE',
    label: 'Cảnh báo tệp crack & mã độc',
    desc: 'Phát hiện Botnet, Keygen & nguy cơ lộ dữ liệu cá nhân',
  },
]

/**
 * FeatureRollingStats — Lucian UX/UI #426
 * Mechanical rolling number columns with 3D perspective, smooth easing, and intersection trigger.
 */
export function FeatureRollingStats() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [revealed, setRevealed] = useState(false)
  const [rollKey, setRollKey] = useState(0)

  // IntersectionObserver triggers initial roll when scrolled into view
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setRevealed(true)
          observer.disconnect()
        }
      },
      { threshold: 0.25 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const handleItemHover = useCallback(() => {
    setRollKey((k) => k + 1)
  }, [])

  return (
    <div ref={rootRef} className="w-full">
      <ul
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-3 rounded-3xl"
        style={{
          background: 'var(--ux-surface)',
          border: '1px solid var(--ux-line)',
          boxShadow: '0 0 0 1px var(--ux-line), 0 1px 2px var(--ux-shadow), 0 20px 40px -26px var(--ux-shadow-strong)',
        }}
      >
        {STATS_DATA.map((item, idx) => {
          return (
            <li
              key={idx}
              onMouseEnter={handleItemHover}
              className="group relative flex flex-col items-center text-center p-4 rounded-2xl transition-all cursor-default"
              style={{
                background: 'var(--ux-surface-2)',
                border: '1px solid var(--ux-line)',
              }}
            >
              {/* Badge */}
              {item.badge && (
                <span
                  className="text-[9.5px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2 shadow-xs"
                  style={{
                    background:
                      idx === 0
                        ? '#BEF264'
                        : idx === 1
                        ? '#1F8A65'
                        : idx === 2
                        ? '#0284C7'
                        : idx === 3
                        ? '#D97706'
                        : '#EF4444',
                    color: idx === 0 ? '#064E3B' : '#FFFFFF',
                  }}
                >
                  {item.badge}
                </span>
              )}

              {/* Rolling Number */}
              <div
                className="flex items-center justify-center h-9 font-mono font-black text-2xl tracking-tight"
                style={{ color: 'var(--text-primary)' }}
                aria-label={item.value}
              >
                <RollingDigit value={item.value} revealed={revealed} rollKey={rollKey} />
              </div>

              {/* Label */}
              <p className="text-xs font-bold mt-1.5 leading-snug" style={{ color: 'var(--text-primary)' }}>
                {item.label}
              </p>

              {/* Description */}
              <p className="text-[11px] mt-1 leading-relaxed line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                {item.desc}
              </p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** Individual character roller for Lucian #426 */
function RollingDigit({
  value,
  revealed,
  rollKey,
}: {
  value: string
  revealed: boolean
  rollKey: number
}) {
  const chars = value.split('')
  const digits = '01234567890123456789'.split('')

  return (
    <span className="inline-flex items-center">
      {chars.map((ch, i) => {
        const isNum = /\d/.test(ch)
        if (!isNum) {
          return (
            <i key={i} className="not-italic text-lg font-bold" style={{ color: 'var(--brand-purple)' }}>
              {ch}
            </i>
          )
        }
        const targetDigit = parseInt(ch, 10)
        // Shift by targetDigit + 10 when revealed
        const translateY = revealed ? (targetDigit + 10) * -36 : 0

        return (
          <span
            key={`${i}-${rollKey}`}
            className="inline-block h-9 overflow-hidden"
            style={{ width: '0.62em' }}
          >
            <span
              className="flex flex-col"
              style={{
                transform: `translateY(${translateY}px)`,
                transition: `transform 1.25s cubic-bezier(.25,1.12,.4,1)`,
                transitionDelay: `${i * 75}ms`,
              }}
            >
              {digits.map((d, di) => (
                <b
                  key={di}
                  className="block h-9 text-center font-bold"
                  style={{ lineHeight: '36px' }}
                >
                  {d}
                </b>
              ))}
            </span>
          </span>
        )
      })}
    </span>
  )
}
