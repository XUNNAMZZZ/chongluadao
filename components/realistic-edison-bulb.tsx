'use client'

import React, { useState, useRef, useCallback } from 'react'
import { Sparkles } from 'lucide-react'

interface RealisticEdisonBulbProps {
  onLightTurnOn: () => void
  isLit: boolean
}

/**
 * Synthetic mechanical switch click sound via Web Audio API
 */
function playMechanicalSwitchClick() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {})
    }
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(190, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(42, ctx.currentTime + 0.045)
    gain.gain.setValueAtTime(0.38, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.055)
  } catch {
    // Graceful silent fallback
  }
}

export function RealisticEdisonBulb({ onLightTurnOn, isLit }: RealisticEdisonBulbProps) {
  const [pullY, setPullY] = useState(0)
  const [tiltDeg, setTiltDeg] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [isTriggered, setIsTriggered] = useState(false)
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const currentPullYRef = useRef(0)

  const TRIGGER_THRESHOLD = 36

  const triggerActivation = useCallback(() => {
    if (isTriggered) return
    setIsTriggered(true)
    playMechanicalSwitchClick()
    setPullY(TRIGGER_THRESHOLD + 10)
    setTiltDeg(0)
    setTimeout(() => {
      setPullY(0)
      onLightTurnOn()
    }, 160)
  }, [isTriggered, onLightTurnOn])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isTriggered || isLit) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsDragging(true)
    dragStartRef.current = { x: e.clientX, y: e.clientY }
    currentPullYRef.current = 0
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || isTriggered || isLit) return
    const deltaY = Math.max(0, e.clientY - dragStartRef.current.y)
    const deltaX = e.clientX - dragStartRef.current.x

    // Natural spring tension + subtle pendulum tilt following user hand
    const stretchedY = Math.min(72, deltaY * 0.85)
    const clampedTilt = Math.max(-10, Math.min(10, -deltaX * 0.09))

    currentPullYRef.current = stretchedY
    setPullY(stretchedY)
    setTiltDeg(clampedTilt)

    if (stretchedY >= TRIGGER_THRESHOLD) {
      setIsDragging(false)
      triggerActivation()
    }
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return
    setIsDragging(false)
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      // safe fallback
    }
    if (currentPullYRef.current >= TRIGGER_THRESHOLD) {
      triggerActivation()
    } else {
      // Elastic recoil back to equilibrium
      setPullY(0)
      setTiltDeg(0)
    }
    currentPullYRef.current = 0
  }

  const pullProgress = Math.min(100, Math.round((pullY / TRIGGER_THRESHOLD) * 100))

  return (
    <div className="relative flex flex-col items-center select-none cursor-default">
      {/* 1. Ceiling Canopy Mount */}
      <div className="w-16 h-4 rounded-b-xl bg-gradient-to-b from-[#334155] via-[#1E293B] to-[#0F172A] border-x border-b border-slate-500/40 shadow-lg flex items-center justify-center z-20">
        <div className="w-5 h-1.5 rounded-full bg-[#475569]" />
      </div>

      {/* 2. Natural Swinging Pendant Fixture (Pivots realistically from ceiling mount) */}
      <div
        className={`flex flex-col items-center origin-top ${!isDragging ? 'animate-pendulum' : ''}`}
        style={{
          transform: isDragging ? `rotate(${tiltDeg}deg)` : undefined,
          transition: isDragging ? 'none' : 'transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1)',
          willChange: 'transform',
        }}
      >
        {/* Woven Braided Fabric Cable */}
        <div className="relative w-2 h-20 sm:h-28 bg-[#181E29] shadow-md overflow-hidden border-x border-slate-700/50">
          <div
            className="w-full h-full opacity-45"
            style={{
              backgroundImage:
                'repeating-linear-gradient(45deg, #64748B 0, #64748B 2px, transparent 0, transparent 5px)',
            }}
          />
        </div>

        {/* Cord Grip & Brass Strain Relief */}
        <div className="w-5 h-3.5 rounded-t-md bg-gradient-to-r from-[#785A18] via-[#D4AF37] to-[#6B4F12] border-t border-[#FDE047]/40 shadow-sm" />

        {/* Antique Ribbed Brass Socket */}
        <div className="relative flex flex-col items-center">
          <div className="w-12 h-2.5 rounded-t-lg bg-gradient-to-r from-[#8A6A1C] via-[#E5C158] to-[#735613] border-b border-[#4A3508]" />
          <div
            className="w-16 h-11 bg-gradient-to-r from-[#6B5014] via-[#D4AF37] to-[#59410E] border-y border-[#3B2B07] shadow-xl relative flex items-center justify-center"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, rgba(0,0,0,0.16) 0px, rgba(0,0,0,0.16) 2px, transparent 2px, transparent 5px)',
            }}
          >
            {/* Brass Side Rotary Key Switch */}
            <div className="absolute -right-3.5 top-3.5 flex items-center">
              <div className="w-2 h-3 bg-[#8A6A1C] border-y border-[#4A3508]" />
              <div className="w-1.5 h-5 rounded-r bg-gradient-to-b from-[#FDE047] to-[#A16207] border border-[#4A3508]" />
            </div>
            <span className="text-[7px] font-mono tracking-widest text-[#3B2B07] font-black uppercase opacity-75">
              ST64 • VINTAGE
            </span>
          </div>
          {/* Porcelain Skirt Rim */}
          <div className="w-14 h-2.5 rounded-b-md bg-gradient-to-r from-[#94A3B8] via-[#F8FAFC] to-[#64748B] shadow-inner" />
        </div>

        {/* 3. Realistic Smoked-Amber Glass ST64 Edison Bulb */}
        <div
          onClick={triggerActivation}
          className="relative -mt-0.5 cursor-pointer group"
          title="Nhấp vào bóng đèn hoặc kéo dây bên dưới để bật sáng"
        >
          {/* Multi-layered Filament Illumination Halo */}
          <div
            className="absolute -inset-20 rounded-full pointer-events-none transition-all duration-700"
            style={{
              background: isLit
                ? 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(190,242,100,0.9) 28%, rgba(31,138,101,0.75) 55%, transparent 78%)'
                : 'radial-gradient(circle, rgba(245,158,11,0.22) 0%, rgba(245,158,11,0.06) 45%, transparent 72%)',
              filter: isLit ? 'blur(26px)' : 'blur(16px)',
              transform: isLit ? 'scale(1.55)' : 'scale(1)',
            }}
          />

          <svg
            width="104"
            height="142"
            viewBox="0 0 104 142"
            fill="none"
            className="relative z-10 drop-shadow-[0_16px_28px_rgba(0,0,0,0.75)] transition-transform duration-300 group-hover:scale-[1.03]"
          >
            <defs>
              <radialGradient id="edisonGlass" cx="52" cy="76" r="48" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isLit ? '#FFFFFF' : '#2C251D'} stopOpacity={isLit ? 0.98 : 0.45} />
                <stop offset="55%" stopColor={isLit ? '#BEF264' : '#1E1B18'} stopOpacity={isLit ? 0.9 : 0.72} />
                <stop offset="100%" stopColor={isLit ? '#10B981' : '#0B0E14'} stopOpacity={isLit ? 0.85 : 0.92} />
              </radialGradient>

              <linearGradient id="glassSpecular" x1="22" y1="24" x2="46" y2="90" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isLit ? 0.95 : 0.52} />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>

              <filter id="tungstenGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation={isLit ? '5' : '1.4'} result="glow" />
                <feMerge>
                  <feMergeNode in="glow" />
                  <feMergeNode in="glow" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Edison Pear ST64 Glass Silhouette */}
            <path
              d="M 38 2 L 66 2 L 68 28 C 68 33 74 44 83 56 C 95 70 96 89 89 107 C 81 127 65 138 52 138 C 39 138 23 127 15 107 C 8 89 9 70 21 56 C 30 44 36 33 36 28 Z"
              fill="url(#edisonGlass)"
              stroke={isLit ? '#BEF264' : '#78716C'}
              strokeWidth="1.6"
            />

            {/* Internal Glass Stem & Anchor Supports */}
            <rect x="50" y="18" width="4" height="48" rx="2" fill={isLit ? '#FEF08A' : '#44403C'} opacity="0.85" />
            <path d="M 52 38 L 36 56 M 52 38 L 68 56 M 52 64 L 34 86 M 52 64 L 70 86" stroke={isLit ? '#FEF08A' : '#57534E'} strokeWidth="1" />

            {/* Intricate Squirrel-Cage Tungsten Filaments */}
            <path
              d="M 36 56 L 34 86 L 42 54 L 46 88 L 52 52 L 58 88 L 62 54 L 70 86 L 68 56"
              fill="none"
              stroke={isLit ? '#FFFFFF' : '#F59E0B'}
              strokeOpacity={isLit ? 1 : 0.45}
              strokeWidth={isLit ? '2.6' : '1.4'}
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#tungstenGlow)"
            />

            {/* Curved Primary Glass Specular Highlight */}
            <path
              d="M 24 52 C 16 66 15 86 20 104 C 21 108 25 110 26 105 C 22 87 24 68 31 54 C 32 51 28 47 24 52 Z"
              fill="url(#glassSpecular)"
            />

            {/* Secondary Rim Reflection */}
            <path
              d="M 81 58 C 86 69 87 82 84 95"
              stroke="#FFFFFF"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity={isLit ? '0.8' : '0.28'}
            />
          </svg>
        </div>

        {/* 4. WIDE INTERACTIVE DRAG ZONE FOR BALL-CHAIN PULL CORD */}
        <div
          className="relative flex flex-col items-center -mt-3 px-10 pb-4 cursor-grab active:cursor-grabbing touch-none select-none z-20"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          title="Giữ và kéo con tạ xuống để bật đèn"
        >
          {/* Continuous Metallic Ball-Chain Cord (Stretches seamlessly) */}
          <svg
            width="10"
            height={68 + pullY}
            viewBox={`0 0 10 ${68 + pullY}`}
            className="overflow-visible"
            style={{
              transition: isDragging ? 'none' : 'height 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          >
            {/* Central tension wire */}
            <line
              x1="5"
              y1="0"
              x2="5"
              y2={68 + pullY}
              stroke="#927122"
              strokeWidth="2"
            />
            {/* Evenly distributed brass chain beads */}
            {Array.from({ length: 11 }).map((_, idx) => {
              const yPos = (idx / 10) * (64 + pullY) + 2
              return (
                <circle
                  key={idx}
                  cx="5"
                  cy={yPos}
                  r="2.4"
                  fill="#EAB308"
                  stroke="#713F12"
                  strokeWidth="0.8"
                />
              )
            })}
          </svg>

          {/* Heavy Turned-Brass Teardrop Tassel Bob */}
          <div
            className={`relative group flex flex-col items-center transition-transform ${
              isDragging ? 'scale-115' : 'hover:scale-110'
            }`}
          >
            {/* Glow indicator as user drags toward threshold */}
            <div
              className="absolute -inset-3 rounded-full blur-md transition-opacity pointer-events-none"
              style={{
                backgroundColor: pullProgress >= 80 ? '#BEF264' : '#F59E0B',
                opacity: isDragging ? 0.45 + (pullProgress / 100) * 0.55 : 0.15,
              }}
            />

            <div className="relative w-7 h-10 rounded-full bg-gradient-to-b from-[#FEF08A] via-[#CA8A04] to-[#713F12] border-2 border-[#FEF9C3] shadow-[0_8px_16px_rgba(0,0,0,0.65)] flex items-center justify-center">
              <div className="w-full h-1.5 bg-[#422006] border-y border-[#FDE047]/60" />
              <div className="absolute top-1.5 left-1.5 w-1.5 h-2.5 rounded-full bg-white/70 blur-[0.4px]" />
            </div>

            {/* Live Pull Feedback Pill while dragging */}
            <div
              className={`mt-2 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-black tracking-wide transition-all pointer-events-none ${
                isDragging
                  ? 'bg-[#BEF264] text-[#064E3B] opacity-100 scale-100 shadow-md'
                  : 'bg-black/75 text-[#BEF264] border border-[#BEF264]/40 opacity-90 group-hover:opacity-100'
              }`}
            >
              {isDragging ? `KÉO XUỐNG (${pullProgress}%) ↓` : 'KÉO DÂY XUỐNG ↓'}
            </div>
          </div>
        </div>
      </div>

      {/* 5. Fallback Click Button Below Fixture */}
      <div className="mt-4 flex flex-col items-center gap-2 z-20">
        <button
          type="button"
          onClick={triggerActivation}
          className="relative group px-7 py-3 rounded-full bg-[#064E3B] hover:bg-[#BEF264] text-white hover:text-[#064E3B] border-2 border-[#BEF264] font-mono text-xs sm:text-sm font-black tracking-wider uppercase transition-all shadow-[0_0_25px_rgba(190,242,100,0.25)] hover:shadow-[0_0_40px_rgba(190,242,100,0.65)] hover:-translate-y-0.5 active:translate-y-0.5 active:scale-95 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#BEF264] group-hover:text-[#064E3B] transition-colors" />
            <span>KÉO DÂY HOẶC BẤM ĐỂ BẬT ĐÈN</span>
          </span>
        </button>
      </div>
    </div>
  )
}
