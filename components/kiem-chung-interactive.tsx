'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import {
  Search, ArrowDown, AlertTriangle,
  ArrowRight, Lightbulb, Sparkles, CheckCircle2,
  ShieldCheck, PhoneOff, Ban, Lock, FileWarning,
  Clock, Eye, Flame
} from 'lucide-react'
import { AdvisoriesClient } from './advisories-client'
import { RealisticEdisonBulb } from './realistic-edison-bulb'
import { ComparisonSlider } from './comparison-slider'
import {
  Padlock3DProp,
  Key3DProp,
  Terminal3DProp,
  CodeLogProp,
  RedMaliciousLinkProp,
} from './cyber-floating-props'

/**
 * Interactive 3D Pushpin SVG for Z-pattern Polaroid cards
 */
function Pushpin3D({ color, shadow }: { color: string; shadow: string }) {
  return (
    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-30 drop-shadow-md pointer-events-none select-none">
      <svg width="28" height="32" viewBox="0 0 28 32" fill="none">
        <path d="M14 22L14 30" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="14" cy="18" rx="9" ry="4" fill={shadow} />
        <ellipse cx="14" cy="17" rx="9" ry="4" fill={color} />
        <rect x="11" y="9" width="6" height="8" fill={shadow} />
        <circle cx="14" cy="7.5" r="7" fill={color} />
        <circle cx="11.5" cy="5.5" r="2.2" fill="rgba(255,255,255,0.6)" />
      </svg>
    </div>
  )
}

/**
 * 60fps GPU-accelerated Scroll Reveal wrapper (no transform clash with inner hover tilt)
 */
function RevealSection({
  children,
  className = '',
  delay = 0,
  id,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
  id?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Immediately reveal if already near/inside viewport on mount
    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.96) {
      const t = setTimeout(() => setVisible(true), 40)
      return () => clearTimeout(t)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.04, rootMargin: '20px 0px -20px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      id={id}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0) scale(1)' : 'translate3d(0, 34px, 0) scale(0.97)',
        transition: `opacity 0.75s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform 0.75s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
        willChange: 'transform, opacity',
      }}
    >
      {children}
    </div>
  )
}

const TIMELINE_60S = [
  {
    time: '00s — 15s',
    title: 'NGẮT KẾT NỐI NGAY LẬP TỨC',
    desc: 'Bật ngay Chế độ máy bay (Airplane Mode), tắt Wi-Fi & 4G/5G để cắt đứt quyền điều khiển từ xa nếu lỡ cài tệp .apk độc hại.',
    icon: PhoneOff,
    color: '#EF4444',
  },
  {
    time: '15s — 30s',
    title: 'BÍT ĐƯỜNG TIỀN NGÂN HÀNG',
    desc: 'Gọi ngay tổng đài khẩn cấp (số in mặt sau thẻ) hoặc bấm Khóa Thẻ tạm thời trên ứng dụng Ngân hàng chính thức.',
    icon: Lock,
    color: '#F59E0B',
  },
  {
    time: '30s — 45s',
    title: 'ĐỔI MẬT KHẨU TRÊN MÁY SẠCH',
    desc: 'Mượn điện thoại người thân hoặc máy tính khác đổi mật khẩu Email, Facebook, Zalo, Ngân hàng và chọn "Đăng xuất khỏi tất cả thiết bị".',
    icon: ShieldCheck,
    color: '#38BDF8',
  },
  {
    time: '45s — 60s',
    title: 'CHỤP BẰNG CHỨNG & BÁO CÔNG AN',
    desc: 'Lưu giữ tin nhắn, số tài khoản lừa đảo, biên lai giao dịch và trình báo Công an phường/xã gần nhất để hỗ trợ truy vết.',
    icon: FileWarning,
    color: '#10B981',
  },
]

export function KiemChungInteractive() {
  const [lightOn, setLightOn] = useState(false)
  const [overlayGone, setOverlayGone] = useState(false)

  const handleTurnOnLight = () => {
    if (lightOn) return
    setLightOn(true)
    setTimeout(() => {
      setOverlayGone(true)
    }, 1350)
  }

  const handleResetLight = () => {
    setOverlayGone(false)
    setLightOn(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="relative w-full overflow-x-clip">
      {/* ===================================================================== */}
      {/* INTERACTIVE LIGHT-SWITCH OVERLAY ("ĐÈN EDISON & DÂY KÉO VẬT LÝ")     */}
      {/* ===================================================================== */}
      {!overlayGone && (
        <div
          className={`fixed inset-0 z-40 flex flex-col items-center justify-start transition-opacity duration-500 ${
            lightOn ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
          style={{
            backgroundColor: '#06120E',
            willChange: 'opacity',
          }}
        >
          {/* Expanding Circle Light Reveal Beam (0.85s GPU clip-path) */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 25%, rgba(190,242,100,0.96) 0%, rgba(31,138,101,0.98) 45%, #1F8A65 100%)',
              clipPath: lightOn ? 'circle(150% at 50% 25%)' : 'circle(0% at 50% 25%)',
              transition: 'clip-path 0.85s cubic-bezier(0.22, 1, 0.36, 1)',
              willChange: 'clip-path',
            }}
          />

          <div className="relative z-10 pt-10 sm:pt-12">
            <RealisticEdisonBulb onLightTurnOn={handleTurnOnLight} isLit={lightOn} />
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SECTION 1: HERO SECTION EMERALD (#1F8A65 / Dark #091E17) + LƯỚI 40PX */}
      {/* ===================================================================== */}
      <section className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center px-4 sm:px-6 py-16 sm:py-24 overflow-hidden bg-section-emerald">
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(255,255,255,0.08) 0%, rgba(6,78,59,0.38) 100%)',
          }}
        />

        {/* Replay Light Switch button */}
        <button
          type="button"
          onClick={handleResetLight}
          className="absolute top-4 left-4 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#064E3B]/85 hover:bg-[#064E3B] border border-white/30 text-white text-[11px] font-mono font-bold transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer shadow-sm"
          title="Tắt đèn để thử kéo dây lại"
        >
          <Lightbulb className="w-3.5 h-3.5 text-[#BEF264]" />
          <span>Tắt đèn thử lại</span>
        </button>

        {/* 3D CYBER FLOATING PROPS (Replacing old text stickers) */}
        {/* Top Left: 3D Padlock */}
        <Padlock3DProp className="absolute top-20 left-8 2xl:left-16" delay="0s" />

        {/* Top Right: Red Highlighted luadao.org Link + Hand-drawn Lime Arrow */}
        <div className="hidden lg:flex flex-col items-end absolute top-14 right-8 2xl:right-16 z-0 pointer-events-none">
          <svg
            width="58"
            height="46"
            viewBox="0 0 64 54"
            fill="none"
            className="-mb-2 mr-8 drop-shadow-[0_2px_0_#064E3B] animate-bob-equilibrium"
          >
            <path d="M52 4C30 2 14 14 26 42" stroke="#BEF264" strokeWidth="4" strokeLinecap="round" />
            <path d="M14 34L27 44L32 29" stroke="#BEF264" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <RedMaliciousLinkProp delay="0.9s" />
        </div>

        {/* Bottom Left: 3D Cyber Terminal Window */}
        <Terminal3DProp className="absolute bottom-14 left-8 2xl:left-16" delay="1.6s" />

        {/* Bottom Right: Spinning Circular Neon Stamp */}
        <div className="hidden md:flex items-center justify-center absolute bottom-12 right-10 2xl:right-24 z-0 animate-bob-equilibrium pointer-events-none select-none">
          <div className="relative w-28 h-28 rounded-full bg-[#BEF264] shadow-[0_8px_0_#064E3B] flex items-center justify-center border-2 border-[#064E3B]">
            <svg viewBox="0 0 120 120" className="w-full h-full animate-spin-slow">
              <defs>
                <path
                  id="circleTextPath"
                  d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
                />
              </defs>
              <text fill="#064E3B" fontSize="10.2" fontWeight="900" letterSpacing="1.6">
                <textPath href="#circleTextPath" startOffset="0%">
                  KIỂM TRA TRƯỚC • TIN TƯỞNG SAU •
                </textPath>
              </text>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <ArrowRight className="w-7 h-7 text-[#064E3B] -rotate-45" strokeWidth={3} />
            </div>
          </div>
        </div>

        {/* CENTER HERO TYPOGRAPHY & CTA */}
        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#BEF264] border-2 border-[#064E3B] shadow-[0_3px_0_#064E3B]">
            <Sparkles className="w-4 h-4 text-[#064E3B]" />
            <span className="font-mono text-xs sm:text-sm font-black tracking-[0.2em] text-[#064E3B] uppercase">
              #SOISANGSUTHAT • #KIEMCHUNGNAO
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight text-white leading-[1.08] drop-shadow-[0_6px_0_#064E3B] select-none">
            <span className="block">SOI KỸ TIN ĐỒN</span>
            <span className="block text-[#BEF264] drop-shadow-[0_6px_0_#064E3B]">
              CHẮN ĐỨNG LỪA ĐẢO!
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base md:text-lg font-medium text-white leading-relaxed">
            Đừng vội tin ngay những lời hù dọa hay món hời trên mạng. Hãy bật đèn kiểm chứng kỹ thuật để bảo vệ tài khoản ngân hàng và bình an của cả gia đình.
          </p>

          <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => scrollToSection('tra-cuu-nhanh')}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-[#064E3B] font-black text-sm sm:text-base shadow-[0_5px_0_#064E3B] hover:-translate-y-1 active:translate-y-0.5 active:scale-95 transition-all cursor-pointer"
            >
              <Search className="w-5 h-5 stroke-[2.5]" />
              <span>Bắt đầu kiểm tra</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('ba-chieu-tro')}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#064E3B]/80 hover:bg-[#064E3B] backdrop-blur-md border-2 border-white/80 text-white font-bold text-sm sm:text-base shadow-[0_5px_0_#042f24] hover:-translate-y-1 active:scale-95 transition-all cursor-pointer"
            >
              <span>Xem 3 chiêu trò</span>
              <ArrowDown className="w-5 h-5 stroke-[2.5] animate-bounce" />
            </button>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 2: BẢNG GHIM 3 CHIÊU TRÒ (NỀN TRẮNG LƯỚI KỸ THUẬT)            */}
      {/* ===================================================================== */}
      <section
        id="ba-chieu-tro"
        className="relative py-20 sm:py-28 px-4 sm:px-6 bg-section-tech border-t border-[var(--border-subtle)] overflow-hidden"
      >
        {/* 3D Floating Props along Section 2 edges */}
        <Key3DProp className="absolute top-28 left-6 2xl:left-14" delay="0.3s" />
        <CodeLogProp className="absolute top-1/2 right-6 2xl:right-12" delay="1.5s" />
        <RedMaliciousLinkProp className="absolute bottom-24 right-8 2xl:right-16" delay="2.1s" />

        <div className="relative z-10 max-w-5xl mx-auto space-y-16">
          <RevealSection className="text-center space-y-4 max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#BEF264] border border-[#064E3B] text-[#064E3B] font-mono text-xs font-black tracking-wider uppercase shadow-[0_3px_0_#064E3B]">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>NHẬN DIỆN BẪY LỪA ĐẢO PHỔ BIẾN</span>
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-tight leading-tight drop-shadow-[0_4px_0_rgba(6,78,59,0.2)]">
              3 CHIÊU TRÒ <span className="bg-[#BEF264] text-[#064E3B] px-2.5 py-0.5 rounded-xl inline-block">LỪA ĐẢO ONLINE</span> DỄ DÍNH NHẤT
            </h2>
            <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              Điểm mặt 3 kịch bản lừa đảo đang nhắm thẳng vào học sinh, sinh viên và người lớn tuổi hiện nay.
            </p>
          </RevealSection>

          {/* Pinned Cards Z-Pattern */}
          <div className="relative flex flex-col gap-12 lg:gap-0 lg:min-h-[1060px] items-center">
            <svg
              className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none z-0"
              viewBox="0 0 1000 1060"
              fill="none"
              preserveAspectRatio="none"
            >
              <path
                d="M 460 220 C 570 250, 560 360, 540 420"
                stroke="#94A3B8"
                strokeWidth="2.5"
                strokeDasharray="6, 6"
                className="animate-flow-down"
              />
              <path
                d="M 540 580 C 440 620, 450 720, 470 780"
                stroke="#94A3B8"
                strokeWidth="2.5"
                strokeDasharray="6, 6"
                className="animate-flow-down"
              />
            </svg>

            {/* CARD 01 */}
            <RevealSection delay={100} className="relative w-full max-w-[430px] lg:self-start lg:ml-8 lg:mt-0 z-10 hover:z-20">
              <div className="relative p-3 bg-white dark:bg-[#0D211C] rounded-3xl shadow-xl hover:shadow-2xl border border-emerald-900/15 dark:border-emerald-500/35 lg:-rotate-2 hover:rotate-0 hover:-translate-y-2 hover:scale-[1.03] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
                <Pushpin3D color="#F59E0B" shadow="#B45309" />
                <div className="rounded-2xl p-6 sm:p-7 space-y-4 pastel-card-amber border">
                  <div className="flex items-start justify-between">
                    <span className="px-3 py-1 rounded-full bg-white dark:bg-[#0D211C] text-[#B45309] dark:text-[#FBBF24] border border-[#F59E0B] font-mono text-xs font-black tracking-wider shadow-xs">
                      CHIÊU TRÒ 01
                    </span>
                    <span className="text-4xl font-black text-[#D97706] dark:text-[#FBBF24] leading-none font-mono">
                      01
                    </span>
                  </div>

                  <h3 className="text-xl font-black text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                    Giả Danh Công An, Ngân Hàng, Điện Lực
                  </h3>

                  <ul className="space-y-2.5 text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                    <li className="flex items-start gap-2">
                      <span className="text-[#D97706] dark:text-[#FBBF24] font-bold mt-0.5">•</span>
                      <span>Gọi điện hù dọa bạn dính líu đến đường dây rửa tiền, ma túy hoặc vi phạm giao thông.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#D97706] dark:text-[#FBBF24] font-bold mt-0.5">•</span>
                      <span>Yêu cầu tải ứng dụng lạ (file .apk) để &quot;xác minh định danh&quot; hoặc &quot;cập nhật hóa đơn&quot;.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#D97706] dark:text-[#FBBF24] font-bold mt-0.5">•</span>
                      <span>Dọa khóa tài khoản, bắt giữ nếu không làm theo hướng dẫn và cấm kể cho người thân.</span>
                    </li>
                  </ul>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#132E27] border border-amber-300/70 dark:border-amber-500/40 flex items-start gap-2.5 text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] shadow-xs">
                    <Lightbulb className="w-4 h-4 text-[#D97706] dark:text-[#FBBF24] shrink-0 mt-0.5" />
                    <span>
                      &quot;Cơ quan nhà nước không bao giờ làm việc hay gửi lệnh bắt qua Zalo, điện thoại.&quot;
                    </span>
                  </div>
                </div>
              </div>
            </RevealSection>

            {/* CARD 02 */}
            <RevealSection delay={220} className="relative w-full max-w-[430px] lg:self-end lg:mr-8 lg:-mt-16 z-10 hover:z-20">
              <div className="relative p-3 bg-white dark:bg-[#0D211C] rounded-3xl shadow-xl hover:shadow-2xl border border-emerald-900/15 dark:border-emerald-500/35 lg:rotate-2 hover:rotate-0 hover:-translate-y-2 hover:scale-[1.03] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
                <Pushpin3D color="#2563EB" shadow="#1E40AF" />
                <div className="rounded-2xl p-6 sm:p-7 space-y-4 pastel-card-blue border">
                  <div className="flex items-start justify-between">
                    <span className="px-3 py-1 rounded-full bg-white dark:bg-[#0D211C] text-[#1D4ED8] dark:text-[#60A5FA] border border-blue-400 font-mono text-xs font-black tracking-wider shadow-xs">
                      CHIÊU TRÒ 02
                    </span>
                    <span className="text-4xl font-black text-[#2563EB] dark:text-[#60A5FA] leading-none font-mono">
                      02
                    </span>
                  </div>

                  <h3 className="text-xl font-black text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                    Việc Nhẹ Lương Cao &amp; Săn Học Bổng Ảo
                  </h3>

                  <ul className="space-y-2.5 text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                    <li className="flex items-start gap-2">
                      <span className="text-[#2563EB] dark:text-[#60A5FA] font-bold mt-0.5">•</span>
                      <span>Mời làm cộng tác viên tại nhà: chỉ cần bấm like, xem video, chốt đơn ảo là nhận hoa hồng.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#2563EB] dark:text-[#60A5FA] font-bold mt-0.5">•</span>
                      <span>Ban đầu trả tiền thật cho các đơn nhỏ để tạo lòng tin, sau đó dụ nạp số tiền lớn mới cho rút.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#2563EB] dark:text-[#60A5FA] font-bold mt-0.5">•</span>
                      <span>Giả mạo thông báo trúng học bổng, quà tặng miễn phí nhưng bắt đóng &quot;phí hồ sơ&quot; trước.</span>
                    </li>
                  </ul>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#132E27] border border-blue-300/70 dark:border-blue-500/40 flex items-start gap-2.5 text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] shadow-xs">
                    <Lightbulb className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0 mt-0.5" />
                    <span>
                      &quot;Bất cứ công việc nào bắt nộp tiền trước mới được nhận lương đều là lừa đảo.&quot;
                    </span>
                  </div>
                </div>
              </div>
            </RevealSection>

            {/* CARD 03 */}
            <RevealSection delay={340} className="relative w-full max-w-[430px] lg:self-start lg:ml-14 lg:-mt-16 z-10 hover:z-20">
              <div className="relative p-3 bg-white dark:bg-[#0D211C] rounded-3xl shadow-xl hover:shadow-2xl border border-emerald-900/15 dark:border-emerald-500/35 lg:-rotate-[1.5deg] hover:rotate-0 hover:-translate-y-2 hover:scale-[1.03] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
                <Pushpin3D color="#7C3AED" shadow="#5B21B6" />
                <div className="rounded-2xl p-6 sm:p-7 space-y-4 pastel-card-purple border">
                  <div className="flex items-start justify-between">
                    <span className="px-3 py-1 rounded-full bg-white dark:bg-[#0D211C] text-[#6D28D9] dark:text-[#C084FC] border border-purple-400 font-mono text-xs font-black tracking-wider shadow-xs">
                      CHIÊU TRÒ 03
                    </span>
                    <span className="text-4xl font-black text-[#7C3AED] dark:text-[#C084FC] leading-none font-mono">
                      03
                    </span>
                  </div>

                  <h3 className="text-xl font-black text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                    Giả Mạo Người Thân &amp; Deepfake Video Call
                  </h3>

                  <ul className="space-y-2.5 text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                    <li className="flex items-start gap-2">
                      <span className="text-[#7C3AED] dark:text-[#C084FC] font-bold mt-0.5">•</span>
                      <span>Hack tài khoản Facebook, Zalo của người quen rồi nhắn tin hỏi mượn tiền cấp cứu, trả nợ gấp.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#7C3AED] dark:text-[#C084FC] font-bold mt-0.5">•</span>
                      <span>Gọi video call hiện rõ mặt và giọng nói người thân (dùng AI giả mạo) nhưng chập chờn rồi tắt ngay.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#7C3AED] dark:text-[#C084FC] font-bold mt-0.5">•</span>
                      <span>Hối thúc chuyển tiền ngay lập tức vào một số tài khoản lạ không trùng tên người thân.</span>
                    </li>
                  </ul>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#132E27] border border-purple-300/70 dark:border-purple-500/40 flex items-start gap-2.5 text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] shadow-xs">
                    <Lightbulb className="w-4 h-4 text-[#7C3AED] dark:text-[#C084FC] shrink-0 mt-0.5" />
                    <span>
                      &quot;Luôn tắt máy và gọi lại bằng số di động thông thường để xác nhận giọng thật.&quot;
                    </span>
                  </div>
                </div>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 3: THANH TRƯỢT SO SÁNH THẬT VS GIẢ 60FPS (EMERALD SECTION)    */}
      {/* ===================================================================== */}
      <section className="relative py-20 sm:py-28 px-4 sm:px-6 bg-section-emerald border-t border-white/20 overflow-hidden">
        <Terminal3DProp className="absolute top-16 right-8 2xl:right-14" delay="0.7s" />

        <svg
          width="74"
          height="54"
          viewBox="0 0 74 54"
          fill="none"
          className="hidden lg:block absolute top-16 left-14 z-0 pointer-events-none drop-shadow-[0_2px_0_#064E3B] animate-bob-equilibrium"
        >
          <path d="M8 8 C 20 38, 45 45, 65 28" stroke="#BEF264" strokeWidth="4" strokeLinecap="round" />
          <path d="M52 24 L 67 27 L 58 41" stroke="#BEF264" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

        <div className="relative z-10 max-w-5xl mx-auto space-y-10">
          <RevealSection className="text-center space-y-3 max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#BEF264] border border-[#064E3B] text-[#064E3B] font-mono text-xs font-black uppercase tracking-wider shadow-[0_3px_0_#064E3B]">
              <Eye className="w-3.5 h-3.5" />
              <span>THÍ NGHIỆM TRỰC QUAN 60FPS</span>
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white uppercase tracking-tight drop-shadow-[0_4px_0_#064E3B]">
              VÉN MÀN BẪY: SO SÁNH <span className="text-[#BEF264]">THẬT VS. GIẢ</span>
            </h2>
            <p className="text-sm sm:text-base text-white/95">
              Cầm con trỏ ở giữa kéo sang trái/phải để phát hiện sự khác biệt giữa Cổng Dịch Vụ Công Chính Thống và Web Phishing giả mạo.
            </p>
          </RevealSection>

          <RevealSection delay={150}>
            <ComparisonSlider />
          </RevealSection>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 4: QUY TRÌNH 3 TẦNG GIÁP & HỒ SƠ 4B (TECH LIGHT GRID)         */}
      {/* ===================================================================== */}
      <section className="relative py-20 sm:py-28 px-4 sm:px-6 bg-section-tech border-t border-[var(--border-subtle)] overflow-hidden">
        <Padlock3DProp className="absolute top-12 left-4 2xl:left-10" delay="0.6s" />
        <Key3DProp className="absolute bottom-14 right-4 2xl:right-10" delay="1.8s" />

        <div className="relative z-10 max-w-7xl mx-auto space-y-12">
          <RevealSection className="text-center space-y-3 max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#BEF264] border border-[#064E3B] text-[#064E3B] font-mono text-xs font-black uppercase tracking-wider shadow-[0_3px_0_#064E3B]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>LỘ TRÌNH PHÒNG VỆ TOÀN DIỆN</span>
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-tight drop-shadow-[0_4px_0_rgba(6,78,59,0.2)]">
              BỘ QUY TẮC VÀNG: <span className="bg-[#BEF264] text-[#064E3B] px-2.5 py-0.5 rounded-xl inline-block">3Đ • TẮC TÌM TỪ • 4B</span>
            </h2>
            <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1]">
              Từ phản xạ phòng ngừa hàng ngày đến xử lý khẩn cấp trong 60 giây đầu tiên nếu lỡ bấm nhầm link lạ.
            </p>
          </RevealSection>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr_auto_1fr] items-stretch gap-5 lg:gap-3">
            {/* BOX 1 (LEFT) */}
            <RevealSection
              delay={100}
              className="bg-white dark:bg-[#0D211C] text-[#0F172A] dark:text-[#F8FAFC] rounded-3xl p-6 sm:p-7 border-2 border-emerald-900/15 dark:border-emerald-500/40 shadow-xl flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <span className="px-3 py-1 rounded-full bg-[#BEF264] text-[#064E3B] font-mono text-xs font-black uppercase">
                    PHÒNG NGỪA MẠNG XÃ HỘI
                  </span>
                  <ShieldCheck className="w-6 h-6 text-[#1F8A65] dark:text-[#34D399]" />
                </div>
                <h3 className="text-xl font-black text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                  Quy tắc 3Đ phòng tránh lừa đảo trên mạng xã hội:
                </h3>

                <div className="space-y-4 text-xs sm:text-[13px] leading-relaxed">
                  <div className="p-3.5 rounded-2xl pastel-card-emerald border space-y-1.5 text-[#064E3B] dark:text-[#ECFDF5]">
                    <p className="font-black text-sm">1. Đừng tin ngay</p>
                    <p>• <strong>Cảnh giác cuộc gọi video:</strong> Hình ảnh, giọng nói người thân hay công an đều có thể bị làm giả bằng Deepfake.</p>
                    <p>• <strong>Xác minh chéo:</strong> Gọi điện trực tiếp qua số di động (không gọi qua app) để kiểm tra khi có người thân nhắn tin mượn tiền gấp.</p>
                    <p>• <strong>Tránh bẫy lợi nhuận:</strong> Bỏ qua các lời mời &quot;việc nhẹ lương cao&quot;, trúng thưởng hay đầu tư sinh lời bất thường.</p>
                  </div>

                  <div className="p-3.5 rounded-2xl pastel-card-emerald border space-y-1.5 text-[#064E3B] dark:text-[#ECFDF5]">
                    <p className="font-black text-sm">2. Đừng bấm bừa</p>
                    <p>• <strong>Không mở link lạ:</strong> Tránh nhấn vào liên kết gửi qua tin nhắn, email thông báo khóa tài khoản, phạt nguội hay nhận quà.</p>
                    <p>• <strong>Kiểm tra tên miền:</strong> Chú ý các trang web giả mạo có tên miền gần giống trang chính thức nhưng sai lệch vài ký tự.</p>
                    <p>• <strong>Không tải app ngoài luồng:</strong> Tuyệt đối không cài tệp .apk hoặc cấp quyền truy cập thiết bị theo hướng dẫn của người lạ.</p>
                  </div>

                  <div className="p-3.5 rounded-2xl pastel-card-emerald border space-y-1.5 text-[#064E3B] dark:text-[#ECFDF5]">
                    <p className="font-black text-sm">3. Đừng cung cấp</p>
                    <p>• <strong>Giữ kín mã OTP/Mật khẩu:</strong> Không chia sẻ mã OTP, mã PIN cho bất kỳ ai (kể cả người tự xưng là công an hay ngân hàng).</p>
                    <p>• <strong>Che thông tin nhạy cảm:</strong> Không đăng ảnh CCCD, thẻ ngân hàng, vé máy bay lên mạng xã hội ở chế độ công khai.</p>
                    <p>• <strong>Bật bảo mật 2 lớp (2FA):</strong> Kích hoạt xác thực hai yếu tố cho toàn bộ tài khoản mạng xã hội và email cá nhân.</p>
                  </div>
                </div>
              </div>
            </RevealSection>

            {/* ARROW 1 */}
            <div className="flex items-center justify-center py-2 lg:py-0">
              <div className="hidden lg:flex flex-col items-center justify-center">
                <svg width="46" height="32" viewBox="0 0 46 32" fill="none" className="animate-pulse">
                  <path d="M4 16H38" stroke="#1F8A65" strokeWidth="4.5" strokeLinecap="round" />
                  <path d="M29 6L41 16L29 26" stroke="#1F8A65" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="lg:hidden flex justify-center">
                <svg width="32" height="40" viewBox="0 0 32 40" fill="none">
                  <path d="M16 4V32" stroke="#1F8A65" strokeWidth="4" strokeLinecap="round" />
                  <path d="M7 24L16 35L25 24" stroke="#1F8A65" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>

            {/* BOX 2 (CENTER) */}
            <RevealSection
              delay={220}
              className="bg-[#064E3B] text-white rounded-3xl p-6 sm:p-7 border-4 border-[#BEF264] shadow-[0_12px_30px_rgba(6,78,59,0.35)] flex flex-col justify-between relative overflow-hidden"
            >
              <div className="space-y-5 relative z-10">
                <div className="flex items-center justify-between gap-2 border-b border-white/20 pb-3">
                  <span className="px-3 py-1 rounded-full bg-[#BEF264] text-[#064E3B] font-mono text-xs font-black uppercase">
                    CÔNG THỨC VÀNG 5 GIÂY
                  </span>
                  <Sparkles className="w-6 h-6 text-[#BEF264]" />
                </div>

                <h3 className="text-2xl font-black text-[#BEF264] leading-snug">
                  Công thức &quot;TẮC – TÌM – TỪ&quot;
                </h3>
                <p className="text-xs text-emerald-100 font-medium">
                  Ngắn gọn, vần điệu, dễ nhớ ngay lập tức khi nhận tin nhắn khả nghi:
                </p>

                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-[#043629]/80 border border-white/25 space-y-1.5 backdrop-blur-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-[#BEF264] text-[#064E3B] font-black flex items-center justify-center text-sm shrink-0">
                        1
                      </span>
                      <h4 className="font-black text-white text-base">TẮC (Tạm dừng 5 giây)</h4>
                    </div>
                    <p className="text-xs sm:text-[13px] text-emerald-50 leading-relaxed pl-9">
                      Dừng lại hít thở trước mọi tin nhắn hối thúc chuyển tiền hay đe dọa khóa tài khoản. Kẻ gian luôn đánh vào tâm lý hoảng loạn để bạn mất bình tĩnh.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#043629]/80 border border-white/25 space-y-1.5 backdrop-blur-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-[#BEF264] text-[#064E3B] font-black flex items-center justify-center text-sm shrink-0">
                        2
                      </span>
                      <h4 className="font-black text-white text-base">TÌM (Tìm cách kiểm chứng)</h4>
                    </div>
                    <p className="text-xs sm:text-[13px] text-emerald-50 leading-relaxed pl-9">
                      Gọi điện số thường cho người thân, tra cứu tên miền chính thức trên Google, hoặc hỏi ý kiến người xung quanh.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#043629]/80 border border-white/25 space-y-1.5 backdrop-blur-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-[#BEF264] text-[#064E3B] font-black flex items-center justify-center text-sm shrink-0">
                        3
                      </span>
                      <h4 className="font-black text-white text-base">TỪ (Từ chối &amp; Chặn)</h4>
                    </div>
                    <p className="text-xs sm:text-[13px] text-emerald-50 leading-relaxed pl-9">
                      Thẳng tay từ chối cung cấp mã OTP, không tải file lạ và chặn ngay tài khoản nghi vấn.
                    </p>
                  </div>
                </div>
              </div>
            </RevealSection>

            {/* ARROW 2 */}
            <div className="flex items-center justify-center py-2 lg:py-0">
              <div className="hidden lg:flex flex-col items-center justify-center">
                <svg width="46" height="32" viewBox="0 0 46 32" fill="none" className="animate-pulse">
                  <path d="M4 16H38" stroke="#1F8A65" strokeWidth="4.5" strokeLinecap="round" />
                  <path d="M29 6L41 16L29 26" stroke="#1F8A65" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="lg:hidden flex justify-center">
                <svg width="32" height="40" viewBox="0 0 32 40" fill="none">
                  <path d="M16 4V32" stroke="#1F8A65" strokeWidth="4" strokeLinecap="round" />
                  <path d="M7 24L16 35L25 24" stroke="#1F8A65" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>

            {/* BOX 3 (RIGHT) */}
            <RevealSection
              delay={340}
              className="bg-white dark:bg-[#0D211C] text-[#0F172A] dark:text-[#F8FAFC] rounded-3xl p-6 sm:p-7 border-2 border-emerald-900/15 dark:border-emerald-500/40 shadow-xl flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <span className="px-3 py-1 rounded-full pastel-card-coral border font-mono text-xs font-black uppercase">
                    ỨNG PHÓ KHẨN CẤP
                  </span>
                  <FileWarning className="w-6 h-6 text-[#EF4444]" />
                </div>
                <h3 className="text-xl font-black text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                  Bộ quy tắc &quot;4B&quot; <span className="text-sm font-semibold text-[#475569] dark:text-[#CBD5E1]">(Khi lỡ sập bẫy)</span>
                </h3>

                <div className="space-y-3 text-xs sm:text-[13px] leading-relaxed">
                  <div className="p-3.5 rounded-2xl pastel-card-coral border space-y-1 text-[#7F1D1D] dark:text-[#FEE2E2]">
                    <p className="font-black flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      B1 - Bít đường tiền (Khóa tài khoản/thẻ ngay lập tức):
                    </p>
                    <p>
                      Gọi ngay lên tổng đài ngân hàng (số in mặt sau thẻ) hoặc vào trực tiếp app ngân hàng chọn tính năng Khóa thẻ / Khóa dịch vụ ngân hàng điện tử để chặn đứng giao dịch rút tiền tiếp theo.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl pastel-card-amber border space-y-1 text-[#78350F] dark:text-[#FEF3C7]">
                    <p className="font-black flex items-center gap-1.5">
                      <PhoneOff className="w-3.5 h-3.5 shrink-0" />
                      B2 - Bẻ khóa kết nối (Ngắt mạng thiết bị):
                    </p>
                    <p>
                      Nếu lỡ cài file .apk hoặc cấp quyền lạ, hãy bật Chế độ máy bay (Airplane Mode) và tắt Wi-Fi ngay lập tức để cắt đứt quyền điều khiển điện thoại từ xa của hacker.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl pastel-card-blue border space-y-1 text-[#1E3A8A] dark:text-[#E0F2FE]">
                    <p className="font-black flex items-center gap-1.5">
                      <Ban className="w-3.5 h-3.5 shrink-0" />
                      B3 - Bảo vệ tài khoản (Đổi mật khẩu &amp; Đăng xuất):
                    </p>
                    <p>
                      Dùng một thiết bị sạch khác (máy tính hoặc điện thoại người thân) để đổi mật khẩu email, mạng xã hội, ngân hàng và bấm &quot;Đăng xuất khỏi tất cả các thiết bị&quot;.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl pastel-card-purple border space-y-1 text-[#581C87] dark:text-[#F3E8FF]">
                    <p className="font-black flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      B4 - Báo cơ quan chức năng:
                    </p>
                    <p>
                      Thu thập toàn bộ bằng chứng (ảnh chụp màn hình tin nhắn, số điện thoại, số tài khoản nhận tiền, biên lai chuyển khoản) và trình báo ngay tại cơ quan Công an phường/xã gần nhất.
                    </p>
                  </div>
                </div>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 5: TIMELINE HÀNH ĐỘNG 60 GIÂY VÀNG (EMERALD SECTION)          */}
      {/* ===================================================================== */}
      <section className="relative py-20 sm:py-28 px-4 sm:px-6 bg-section-emerald border-t border-white/20 overflow-hidden">
        <CodeLogProp className="absolute top-14 left-6 2xl:left-14" delay="0.4s" />
        <RedMaliciousLinkProp className="absolute bottom-14 right-6 2xl:right-14" delay="1.9s" />

        <div className="relative z-10 max-w-5xl mx-auto space-y-12">
          <RevealSection className="text-center space-y-3 max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#BEF264] border border-[#064E3B] text-[#064E3B] font-mono text-xs font-black uppercase tracking-wider shadow-[0_3px_0_#064E3B]">
              <Clock className="w-3.5 h-3.5" />
              <span>PHẢN ỨNG NHANH TRONG 1 PHÚT</span>
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white uppercase tracking-tight drop-shadow-[0_4px_0_#064E3B]">
              TIMELINE <span className="text-[#BEF264]">60 GIÂY VÀNG</span> NGĂN MẤT TIỀN
            </h2>
            <p className="text-sm sm:text-base text-white/95">
              Khi phát hiện dấu hiệu lừa đảo hoặc đã trót cung cấp thông tin, từng giây trôi qua đều quý giá. Làm theo đúng 4 bước dưới đây!
            </p>
          </RevealSection>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TIMELINE_60S.map((step, idx) => {
              const Icon = step.icon
              return (
                <RevealSection
                  key={step.time}
                  delay={100 + idx * 120}
                  className="h-full"
                >
                  <div className="h-full rounded-3xl p-6 bg-[#064E3B]/80 dark:bg-[#0D211C]/90 backdrop-blur-md border border-white/30 text-white shadow-xl flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1.5 hover:border-[#BEF264]/70">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 rounded-full bg-[#BEF264] text-[#064E3B] font-mono text-[11px] font-black shadow-xs">
                          {step.time}
                        </span>
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center border border-white/40 shadow-sm"
                          style={{ backgroundColor: step.color }}
                        >
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                      </div>
                      <h3 className="text-base font-black text-white leading-snug">
                        {step.title}
                      </h3>
                      <p className="text-xs text-emerald-50 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                </RevealSection>
              )
            })}
          </div>

          {/* Inline Bottom Scanner Jump Banner */}
          <RevealSection
            delay={250}
            className="rounded-3xl p-7 sm:p-9 bg-[#064E3B] border-2 border-[#BEF264] shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6"
          >
            <div className="space-y-2 text-center md:text-left">
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-[#BEF264] text-[#064E3B] font-mono text-[11px] font-black uppercase">
                <Flame className="w-3 h-3" />
                <span>CÔNG CỤ AI QUÉT MIỄN PHÍ 24/7</span>
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                Đang có Link hoặc Tin nhắn khả nghi cần giải mã ngay?
              </h3>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <Link
                href="/#scanner"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#BEF264] hover:bg-white text-[#064E3B] font-black text-sm shadow-lg hover:-translate-y-1 active:scale-95 transition-all"
              >
                <Search className="w-4 h-4 stroke-[2.5]" />
                <span>Mở Công Cụ Kiểm Tra AI</span>
              </Link>
              <button
                type="button"
                onClick={() => scrollToSection('tra-cuu-nhanh')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/50 text-white font-bold text-sm hover:-translate-y-1 active:scale-95 transition-all cursor-pointer"
              >
                <span>Tra Cứu STK Đen</span>
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 6: KHO DỮ LIỆU TRA CỨU STK / SĐT ĐEN (TECHNICAL WHITE GRID)   */}
      {/* ===================================================================== */}
      <section
        id="tra-cuu-nhanh"
        className="py-20 px-4 sm:px-6 bg-section-tech text-[#0F172A] dark:text-[#F8FAFC] border-t border-[var(--border-subtle)]"
      >
        <RevealSection className="max-w-6xl mx-auto space-y-8">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-[#BEF264] border border-[#064E3B] text-[#064E3B] font-mono text-xs font-black uppercase tracking-wider shadow-[0_3px_0_#064E3B]">
              <Search className="w-3.5 h-3.5" />
              <span>CƠ SỞ DỮ LIỆU CỘNG ĐỒNG</span>
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-tight drop-shadow-[0_4px_0_rgba(6,78,59,0.2)]">
              TRA CỨU <span className="bg-[#BEF264] text-[#064E3B] px-2.5 py-0.5 rounded-xl inline-block">SỔ ĐEN LỪA ĐẢO</span>
            </h2>
            <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">
              Đối chiếu nhanh số tài khoản ngân hàng, số điện thoại lừa đảo hoặc gửi báo cáo ngay cho Ban Quản Trị.
            </p>
          </div>
          <AdvisoriesClient />
        </RevealSection>
      </section>
    </div>
  )
}
