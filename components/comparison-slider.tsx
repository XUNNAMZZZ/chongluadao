'use client'

import React, { useRef, useEffect, useState, useCallback } from 'react'
import {
  CheckCircle2, ShieldCheck, ShieldAlert,
  Lock, AlertTriangle, ArrowLeftRight
} from 'lucide-react'

export function ComparisonSlider() {
  const containerRef = useRef<HTMLDivElement>(null)
  const isDraggingRef = useRef(false)
  const [sliderPosPercent, setSliderPosPercent] = useState(50)
  const [isHoveringHandle, setIsHoveringHandle] = useState(false)
  const [isGrabbing, setIsGrabbing] = useState(false)
  const rafIdRef = useRef<number | null>(null)

  const updatePosition = useCallback((clientX: number) => {
    const container = containerRef.current
    if (!container) return
    const rect = container.getBoundingClientRect()
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left))
    const pct = Math.max(5, Math.min(95, (x / rect.width) * 100))

    if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current)
    rafIdRef.current = requestAnimationFrame(() => {
      container.style.setProperty('--slider-x', `${pct}%`)
      setSliderPosPercent(pct)
    })
  }, [])

  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true
    setIsGrabbing(true)
    e.currentTarget.setPointerCapture(e.pointerId)
    updatePosition(e.clientX)
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return
    updatePosition(e.clientX)
  }

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return
    isDraggingRef.current = false
    setIsGrabbing(false)
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      // safe fallback
    }
  }

  useEffect(() => {
    const container = containerRef.current
    if (container) {
      container.style.setProperty('--slider-x', '50%')
    }
    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current)
    }
  }, [])

  return (
    <div className="relative w-full max-w-4xl mx-auto space-y-4 select-none">
      {/* Interactive Helper Banner */}
      <div className="flex items-center justify-between flex-wrap gap-2 text-xs font-mono">
        <span className="flex items-center gap-1.5 text-emerald-300 font-bold">
          <CheckCircle2 className="w-4 h-4 text-[#BEF264]" />
          <span>KÉO THANH TRƯỢT ĐỂ SOI SỰ KHÁC BIỆT THỰC TẾ</span>
        </span>
        <span className="text-white/80">
          Vị trí: <strong>{Math.round(sliderPosPercent)}%</strong>
        </span>
      </div>

      {/* Main Slider Container (60fps requestAnimationFrame GPU Engine) */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative w-full h-[460px] sm:h-[420px] rounded-3xl overflow-hidden border-2 border-white/30 shadow-2xl touch-none cursor-ew-resize bg-[#071310]"
        style={
          {
            '--slider-x': '50%',
          } as React.CSSProperties
        }
      >
        {/* ================================================================= */}
        {/* LAYER A: WEBSITE THẬT / CHÍNH THỐNG (LEFT / UNDER)                */}
        {/* ================================================================= */}
        <div className="absolute inset-0 w-full h-full p-6 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-[#062C22] to-[#0D4733] text-white">
          <div className="space-y-4 max-w-md">
            {/* Top Status Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#10B981] text-[#062C22] font-mono text-xs font-black uppercase shadow-sm">
              <ShieldCheck className="w-4 h-4" />
              <span>TRANG WEB THẬT (CHÍNH THỐNG)</span>
            </div>

            {/* Browser Address Bar Simulation */}
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-black/40 border border-[#10B981]/50 font-mono text-xs text-white">
              <Lock className="w-3.5 h-3.5 text-[#34D399]" />
              <span className="text-emerald-300 font-bold">https://</span>
              <span className="text-white font-extrabold tracking-wide">dichvucong.gov.vn</span>
              <span className="ml-auto text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700 font-bold">
                EV SSL
              </span>
            </div>

            {/* Key Authentic Attributes */}
            <div className="space-y-2.5 text-xs sm:text-sm text-emerald-50 leading-relaxed pt-2">
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-[#34D399] flex items-center justify-center shrink-0 font-bold">
                  ✓
                </span>
                <span>Tên miền đuôi <strong>.gov.vn</strong> độc quyền cấp cho cơ quan Nhà nước Việt Nam.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-[#34D399] flex items-center justify-center shrink-0 font-bold">
                  ✓
                </span>
                <span>Tuyệt đối không bắt tải tệp lạ (không có file <strong>.apk</strong> hoặc <strong>.exe</strong>).</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-[#34D399] flex items-center justify-center shrink-0 font-bold">
                  ✓
                </span>
                <span>Đăng nhập an toàn qua Căn cước công dân hoặc VNeID chính thức.</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-emerald-700/40 flex items-center justify-between text-xs text-emerald-200">
            <span>Hệ thống giám sát NCSC: Đã bảo vệ</span>
            <span className="font-bold text-[#BEF264]">Độ an toàn: 100/100</span>
          </div>
        </div>

        {/* ================================================================= */}
        {/* LAYER B: WEBSITE GIẢ MẠO / LỪA ĐẢO (RIGHT / OVER WITH CLIP-PATH)  */}
        {/* ================================================================= */}
        <div
          className="absolute inset-0 w-full h-full p-6 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-[#2A0E12] to-[#450A0A] text-white"
          style={{
            clipPath: 'polygon(var(--slider-x) 0%, 100% 0%, 100% 100%, var(--slider-x) 100%)',
            willChange: 'clip-path',
          }}
        >
          <div className="space-y-4 max-w-md ml-auto text-right">
            {/* Top Status Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EF4444] text-white font-mono text-xs font-black uppercase shadow-sm">
              <ShieldAlert className="w-4 h-4" />
              <span>BẪY LỪA ĐẢO (PHISHING)</span>
            </div>

            {/* Browser Address Bar Simulation with Spoofed Domain */}
            <div className="flex items-center justify-end gap-2 px-4 py-2.5 rounded-xl bg-black/50 border border-red-500/60 font-mono text-xs text-white">
              <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
              <span className="text-red-300 font-bold">http://</span>
              <span className="text-red-400 font-extrabold line-through">dichvucong</span>
              <span className="text-yellow-300 font-black tracking-wider">-chinhphu-vn.org</span>
              <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-red-950 text-red-200 border border-red-700 font-bold shrink-0">
                KHÔNG AN TOÀN
              </span>
            </div>

            {/* Key Red-flag Indicators */}
            <div className="space-y-2.5 text-xs sm:text-sm text-red-100 leading-relaxed pt-2 text-left sm:text-right">
              <div className="flex items-start sm:justify-end gap-2">
                <span className="order-2 sm:order-1">Tên miền nhái đuôi lạ (<strong>.org, .cc, .top, .vip</strong>), mới đăng ký vài ngày.</span>
                <span className="w-5 h-5 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center shrink-0 font-bold order-1 sm:order-2">
                  ✕
                </span>
              </div>
              <div className="flex items-start sm:justify-end gap-2">
                <span className="order-2 sm:order-1">Hối thúc bấm tải file độc <strong>vneid-update.apk</strong> để chiếm quyền điện thoại.</span>
                <span className="w-5 h-5 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center shrink-0 font-bold order-1 sm:order-2">
                  ✕
                </span>
              </div>
              <div className="flex items-start sm:justify-end gap-2">
                <span className="order-2 sm:order-1">Yêu cầu nhập mật khẩu ngân hàng và mã <strong>OTP Smart OTP</strong> để rút tiền.</span>
                <span className="w-5 h-5 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center shrink-0 font-bold order-1 sm:order-2">
                  ✕
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-red-800/40 flex items-center justify-between text-xs text-red-200">
            <span className="font-bold text-red-400">RỦI RO: CỰC KỲ NGUY HIỂM</span>
            <span>Mã độc: Spyware Accessibility RAT</span>
          </div>
        </div>

        {/* ================================================================= */}
        {/* DRAGGABLE DIVIDER LINE & GRIP KNOB (60FPS TRANSFORM)              */}
        {/* ================================================================= */}
        <div
          className="absolute top-0 bottom-0 z-30 pointer-events-none"
          style={{
            left: 'var(--slider-x)',
            transform: 'translateX(-50%)',
            willChange: 'left',
          }}
        >
          {/* Vertical Glowing Line */}
          <div className="w-1 h-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)]" />

          {/* Center Grab Handle Knob with Spring Scale */}
          <div
            onMouseEnter={() => setIsHoveringHandle(true)}
            onMouseLeave={() => setIsHoveringHandle(false)}
            className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 left-1/2 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#BEF264] text-[#064E3B] border-3 border-white shadow-[0_4px_20px_rgba(0,0,0,0.6)] flex items-center justify-center transition-transform duration-200 ${
              isGrabbing || isHoveringHandle ? 'scale-115 shadow-[0_0_25px_#BEF264]' : 'scale-100'
            }`}
          >
            <ArrowLeftRight className="w-5 h-5 stroke-[2.8]" />
          </div>
        </div>
      </div>
    </div>
  )
}
