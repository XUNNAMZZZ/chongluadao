'use client'

import { useRef, useState, useCallback } from 'react'

interface LucianMagneticButtonProps {
  onClick?: () => void
  disabled?: boolean
  loading?: boolean
  label?: string
  loadingLabel?: string
  className?: string
}

/**
 * LucianMagneticButton — Lucian UX/UI #001
 * Liquid Glass Magnetic Button with pointer tracking, specular highlights, moving blobs, and sheen sweep.
 */
export function LucianMagneticButton({
  onClick,
  disabled = false,
  loading = false,
  label = 'Bắt đầu kiểm tra',
  loadingLabel = 'Đang phân tích...',
  className = '',
}: LucianMagneticButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null)
  const magRef = useRef<HTMLDivElement>(null)
  const [coords, setCoords] = useState<{ x: number; y: number }>({ x: 50, y: 0 })
  const [magOffset, setMagOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 })

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const btn = btnRef.current
    if (!btn) return
    const rect = btn.getBoundingClientRect()
    const dx = e.clientX - (rect.left + rect.width / 2)
    const dy = e.clientY - (rect.top + rect.height / 2)
    const dist = Math.hypot(dx, dy)
    const pull = Math.max(0, 1 - dist / 180)

    setMagOffset({
      x: Number((dx * 0.16 * pull).toFixed(1)),
      y: Number((dy * 0.16 * pull).toFixed(1)),
    })

    setCoords({
      x: Number((((e.clientX - rect.left) / rect.width) * 100).toFixed(1)),
      y: Number((((e.clientY - rect.top) / rect.height) * 100).toFixed(1)),
    })
  }, [])

  const handlePointerLeave = useCallback(() => {
    setMagOffset({ x: 0, y: 0 })
  }, [])

  const activeOffset = loading ? { x: 0, y: 0 } : magOffset

  return (
    <div
      onPointerMove={disabled ? undefined : handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative inline-flex items-center justify-center isolation-isolate select-none ${className}`}
      style={{ minHeight: 64 }}
    >
      {/* Background blurred color blobs */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-visible" aria-hidden="true">
        <span
          className="absolute rounded-full filter blur-xl opacity-60 animate-[blobDrift_10s_ease-in-out_infinite_alternate]"
          style={{ left: 10, top: 4, width: 80, height: 50, background: 'var(--brand-purple)' }}
        />
        <span
          className="absolute rounded-full filter blur-xl opacity-50 animate-[blobDrift_8s_ease-in-out_-3s_infinite_alternate]"
          style={{ right: 8, bottom: 4, width: 90, height: 45, background: 'var(--brand-red)' }}
        />
        <span
          className="absolute rounded-full filter blur-lg opacity-40 animate-[blobDrift_11s_ease-in-out_-6s_infinite_alternate]"
          style={{ left: '45%', top: 2, width: 50, height: 40, background: 'var(--brand-cyan)' }}
        />
      </div>

      {/* Magnetic wrapper */}
      <div
        ref={magRef}
        className="relative z-10"
        style={{
          transform: `translate3d(${activeOffset.x}px, ${activeOffset.y}px, 0)`,
          transition: 'transform 0.45s cubic-bezier(.34,1.45,.64,1)',
        }}
      >
        <button
          ref={btnRef}
          type="button"
          disabled={disabled || loading}
          onClick={onClick}
          className="relative block h-14 px-8 rounded-full font-bold text-sm tracking-tight cursor-pointer overflow-hidden transition-all duration-300"
          style={{
            background: 'linear-gradient(150deg, rgba(255,255,255,.7), rgba(255,255,255,.18) 55%, rgba(255,255,255,.45))',
            backdropFilter: 'blur(18px) saturate(180%)',
            WebkitBackdropFilter: 'blur(18px) saturate(180%)',
            boxShadow: `
              inset 0 1.5px 0 rgba(255,255,255,.95),
              inset 0 -12px 20px -14px rgba(255,255,255,.9),
              inset 0 0 0 1px rgba(255,255,255,.6),
              0 20px 40px -20px var(--ux-shadow-strong),
              0 4px 12px -3px var(--ux-shadow)
            `,
            color: 'var(--ux-ink)',
            opacity: disabled ? 0.5 : 1,
            cursor: disabled ? 'not-allowed' : loading ? 'progress' : 'pointer',
            minWidth: loading ? 140 : 200,
          }}
        >
          {/* Top specular highlight arc */}
          <span
            aria-hidden="true"
            className="absolute left-[8%] right-[8%] top-[6%] h-[40%] rounded-full pointer-events-none"
            style={{
              background: 'linear-gradient(180deg, rgba(255,255,255,.5), rgba(255,255,255,0))',
            }}
          />

          {/* Radial mouse follower highlight */}
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{
              background: `radial-gradient(110px 60px at ${coords.x}% ${coords.y}%, rgba(255,255,255,.55), transparent 70%)`,
            }}
          />

          {/* Shimmer sheen sweep on hover */}
          <span
            aria-hidden="true"
            className="absolute top-[-40%] bottom-[-40%] left-0 w-[40%] pointer-events-none transition-transform duration-1000"
            style={{
              background: 'linear-gradient(100deg, transparent, rgba(255,255,255,.5) 50%, transparent)',
              transform: 'translateX(-150%) skewX(-12deg)',
            }}
          />

          {/* Button content / loading spinner */}
          <span className="relative z-10 flex items-center justify-center gap-2.5">
            {loading ? (
              <>
                <svg className="w-5 h-5 animate-spin" viewBox="0 0 30 30" fill="none">
                  <circle cx="15" cy="15" r="10" stroke="currentColor" strokeWidth="2.5" strokeDasharray="38 19" strokeLinecap="round" />
                </svg>
                <span className="font-extrabold">{loadingLabel}</span>
              </>
            ) : (
              <>
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ background: 'var(--brand-red)' }}
                />
                <span className="font-black text-sm tracking-wide">{label}</span>
                <svg className="w-4 h-4 ml-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </>
            )}
          </span>
        </button>
      </div>
    </div>
  )
}
