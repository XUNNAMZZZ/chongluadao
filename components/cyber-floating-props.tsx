'use client'

import React from 'react'
import { AlertTriangle, ShieldAlert } from 'lucide-react'

/**
 * 1. Ổ Khóa 3D (3D Metallic Padlock SVG with Emerald/Lime Glassy Bevel)
 */
export function Padlock3DProp({
  className = '',
  delay = '0s',
}: {
  className?: string
  delay?: string
}) {
  return (
    <div
      className={`hidden lg:flex flex-col items-center pointer-events-none z-0 select-none animate-bob-equilibrium ${className}`}
      style={{ animationDelay: delay }}
      aria-hidden="true"
    >
      <div className="relative drop-shadow-[0_18px_24px_rgba(6,78,59,0.45)]">
        <svg width="96" height="110" viewBox="0 0 96 110" fill="none">
          <defs>
            <linearGradient id="shackleChrome" x1="26" y1="8" x2="70" y2="50" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="45%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <linearGradient id="lockBodyFront" x1="16" y1="42" x2="78" y2="98" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="50%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
            <linearGradient id="lockBodySide" x1="72" y1="42" x2="86" y2="98" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#065F46" />
              <stop offset="100%" stopColor="#022C22" />
            </linearGradient>
          </defs>

          {/* 3D Shackle */}
          <path
            d="M 30 48 V 30 C 30 17.8 38.1 10 48 10 C 57.9 10 66 17.8 66 30 V 48"
            stroke="url(#shackleChrome)"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M 28 46 V 30 C 28 19 36 12 46 12"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* 3D Extruded Side Depth */}
          <path
            d="M 68 44 L 82 50 C 84 51 85 53 85 56 V 92 C 85 96 82 99 78 100 L 66 102 Z"
            fill="url(#lockBodySide)"
          />

          {/* 3D Front Lock Body */}
          <rect
            x="14"
            y="44"
            width="60"
            height="58"
            rx="14"
            fill="url(#lockBodyFront)"
            stroke="#BEF264"
            strokeWidth="2"
          />

          {/* Top Glossy Specular Strip */}
          <rect x="20" y="49" width="48" height="10" rx="5" fill="#FFFFFF" opacity="0.28" />

          {/* Glowing Acid-Lime Keyhole */}
          <circle cx="44" cy="68" r="7" fill="#064E3B" stroke="#BEF264" strokeWidth="1.5" />
          <path d="M 41 72 L 39 86 H 49 L 47 72 Z" fill="#064E3B" stroke="#BEF264" strokeWidth="1.2" />
          <circle cx="44" cy="68" r="3" fill="#BEF264" />
        </svg>
      </div>
    </div>
  )
}

/**
 * 2. Chìa Khóa 3D (3D Golden/Lime Metallic Key)
 */
export function Key3DProp({
  className = '',
  delay = '1.1s',
}: {
  className?: string
  delay?: string
}) {
  return (
    <div
      className={`hidden lg:flex flex-col items-center pointer-events-none z-0 select-none animate-bob-equilibrium ${className}`}
      style={{ animationDelay: delay }}
      aria-hidden="true"
    >
      <div className="relative drop-shadow-[0_16px_22px_rgba(6,78,59,0.45)] -rotate-12">
        <svg width="108" height="68" viewBox="0 0 108 68" fill="none">
          <defs>
            <linearGradient id="keyGoldGrad" x1="8" y1="12" x2="96" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="45%" stopColor="#BEF264" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
            <linearGradient id="keyDepth" x1="8" y1="20" x2="96" y2="62" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#92400E" />
              <stop offset="100%" stopColor="#064E3B" />
            </linearGradient>
          </defs>

          {/* 3D Drop Shadow Extrusion */}
          <g transform="translate(3, 4)">
            <circle cx="28" cy="32" r="18" fill="url(#keyDepth)" />
            <rect x="42" y="27" width="54" height="10" rx="4" fill="url(#keyDepth)" />
            <rect x="74" y="36" width="8" height="12" rx="2" fill="url(#keyDepth)" />
            <rect x="88" y="36" width="8" height="15" rx="2" fill="url(#keyDepth)" />
          </g>

          {/* Front 3D Key */}
          <circle
            cx="28"
            cy="32"
            r="18"
            fill="url(#keyGoldGrad)"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <circle cx="26" cy="32" r="7" fill="#064E3B" stroke="#FEF08A" strokeWidth="1.5" />
          <rect
            x="42"
            y="27"
            width="54"
            height="10"
            rx="4"
            fill="url(#keyGoldGrad)"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          {/* Key Teeth */}
          <rect x="74" y="36" width="8" height="12" rx="2" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1" />
          <rect x="88" y="36" width="8" height="15" rx="2" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1" />
          {/* Specular Reflection */}
          <path d="M 46 30 H 90" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
        </svg>
      </div>
    </div>
  )
}

/**
 * 3. Biểu Tượng Terminal 3D (Sleek Cyber Terminal Window)
 */
export function Terminal3DProp({
  className = '',
  delay = '1.8s',
}: {
  className?: string
  delay?: string
}) {
  return (
    <div
      className={`hidden lg:flex flex-col items-center pointer-events-none z-0 select-none animate-bob-equilibrium ${className}`}
      style={{ animationDelay: delay }}
      aria-hidden="true"
    >
      <div className="w-44 rounded-2xl bg-[#0B1220] border-2 border-[#34D399]/60 shadow-[0_16px_32px_rgba(6,78,59,0.5)] overflow-hidden rotate-3">
        {/* Window Titlebar */}
        <div className="px-3 py-2 bg-[#162033] border-b border-slate-700/80 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
          </div>
          <span className="text-[9px] font-mono text-slate-400 font-bold">shield-cli</span>
        </div>

        {/* Terminal Content */}
        <div className="p-3 font-mono text-[11px] space-y-1 text-left">
          <div className="flex items-center gap-1.5 text-[#BEF264] font-bold">
            <span>&gt;_</span>
            <span className="text-white">scan --deep</span>
          </div>
          <div className="text-emerald-400 text-[10px]">
            ✓ SSL: Verified
          </div>
          <div className="text-amber-300 text-[10px] flex items-center gap-1">
            <span>Firewall: ACTIVE</span>
            <span className="inline-block w-1.5 h-3 bg-[#BEF264] animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * 4. Đoạn Log Mã Kỹ Thuật (Syntax-Highlighted Security Log Snippet)
 */
export function CodeLogProp({
  className = '',
  delay = '0.6s',
}: {
  className?: string
  delay?: string
}) {
  return (
    <div
      className={`hidden lg:flex flex-col items-start pointer-events-none z-0 select-none animate-bob-equilibrium ${className}`}
      style={{ animationDelay: delay }}
      aria-hidden="true"
    >
      <div className="w-56 rounded-2xl bg-[#09131C]/95 backdrop-blur-md border-2 border-[#BEF264]/55 p-3 shadow-[0_14px_28px_rgba(0,0,0,0.45)] -rotate-3 font-mono text-[10px] leading-relaxed text-left">
        <div className="flex items-center justify-between border-b border-slate-700/70 pb-1.5 mb-1.5">
          <span className="text-[#BEF264] font-black">LOG://INSPECT</span>
          <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">
            200 OK
          </span>
        </div>
        <div className="text-sky-300">
          <span className="text-slate-400">01</span> hash: <span className="text-amber-300">&quot;9f8a..c2e&quot;</span>
        </div>
        <div className="text-rose-400 font-bold">
          <span className="text-slate-400 font-normal">02</span> risk: <span className="text-red-300">HIGH_PHISH</span>
        </div>
        <div className="text-emerald-300">
          <span className="text-slate-400">03</span> action: <span className="text-[#BEF264] font-bold">QUARANTINED</span>
        </div>
      </div>
    </div>
  )
}

/**
 * 5. Đoạn Link "luadao.org" Bôi Đỏ Nổi Bật Trôi Dọc Theo Trang
 */
export function RedMaliciousLinkProp({
  className = '',
  delay = '2.3s',
}: {
  className?: string
  delay?: string
}) {
  return (
    <div
      className={`hidden lg:flex flex-col items-center pointer-events-none z-0 select-none animate-bob-equilibrium ${className}`}
      style={{ animationDelay: delay }}
      aria-hidden="true"
    >
      <div className="relative group flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#FEF2F2] dark:bg-[#2A0E12] border-2 border-[#EF4444] shadow-[0_12px_26px_rgba(239,68,68,0.4)] rotate-2">
        <div className="w-7 h-7 rounded-xl bg-[#EF4444] flex items-center justify-center shrink-0 shadow-sm">
          <ShieldAlert className="w-4 h-4 text-white" strokeWidth={2.5} />
        </div>
        <div className="flex flex-col text-left">
          <div className="flex items-center gap-1">
            <span className="text-[9px] font-mono font-black uppercase tracking-wider text-[#991B1B] dark:text-red-300">
              CẢNH BÁO LINK ĐỘC
            </span>
            <AlertTriangle className="w-3 h-3 text-[#EF4444]" />
          </div>
          {/* Highlighted red link pill */}
          <div className="mt-0.5 px-2 py-0.5 rounded bg-[#EF4444] text-white font-mono text-xs font-black tracking-tight shadow-xs flex items-center gap-1">
            <span className="line-through opacity-80 text-[10px]">http://</span>
            <span>luadao.org</span>
          </div>
        </div>
      </div>
    </div>
  )
}
