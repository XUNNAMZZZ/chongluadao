'use client'

import { useTheme } from 'next-themes'
import { useSyncExternalStore, useCallback } from 'react'

/** Minimal stable subscriptions for hydration-safe mounted detection */
const subscribe = () => () => {}
const getSnapshot = () => true
const getServerSnapshot = () => false

/**
 * CelestialThemeToggle — Fluid Celestial Toggle (78px x 34px)
 * Sun ↔ Moon astronomical switch with crater detail, drifting clouds, twinkling stars,
 * and buttery-smooth spring physics transition.
 */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const toggle = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }, [theme, setTheme])

  if (!mounted) {
    return <div className="w-[78px] h-[34px] rounded-full bg-sky-400/30 animate-pulse shrink-0" />
  }

  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Chuyển sang chế độ Sáng' : 'Chuyển sang chế độ Tối'}
      onClick={toggle}
      className="celestial-toggle group select-none"
      title={isDark ? 'Chế độ Tối (Bấm để chuyển Sáng)' : 'Chế độ Sáng (Bấm để chuyển Tối)'}
    >
      {/* 1. Day Sky Gradient */}
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full"
        style={{
          background: 'linear-gradient(135deg, #3E97EC 0%, #6AB4F8 50%, #9BD0FF 100%)',
          opacity: isDark ? 0 : 1,
          transition: 'opacity 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      />

      {/* 2. Night Sky Gradient */}
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full"
        style={{
          background: 'linear-gradient(135deg, #0B0E23 0%, #171B3E 50%, #2A2F65 100%)',
          opacity: isDark ? 1 : 0,
          transition: 'opacity 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      />

      {/* 3. Cosmic Stars — smoothly glide and twinkle in dark mode */}
      <svg
        aria-hidden="true"
        className="absolute"
        style={{
          left: 8,
          top: 4,
          width: 44,
          height: 26,
          opacity: isDark ? 1 : 0,
          transform: isDark ? 'translateY(0) scale(1)' : 'translateY(-16px) scale(0.7)',
          transition: 'transform 0.52s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.4s ease',
          pointerEvents: 'none',
        }}
        viewBox="0 0 90 58"
      >
        <path fill="#FFFFFF" d="M14 9Q14 14 19 14Q14 14 14 19Q14 14 9 14Q14 14 14 9Z" style={{ animation: isDark ? 'twinkle 2.4s ease-in-out infinite' : 'none' }} />
        <path fill="#FFFFFF" d="M42 6Q42 10 46 10Q42 10 42 14Q42 10 38 10Q42 10 42 6Z" style={{ animation: isDark ? 'twinkle 2.4s ease-in-out -.8s infinite' : 'none' }} />
        <path fill="#FFFFFF" d="M28 31Q28 35 32 35Q28 35 28 39Q28 35 24 35Q28 35 28 31Z" style={{ animation: isDark ? 'twinkle 2.4s ease-in-out -1.6s infinite' : 'none' }} />
        <path fill="#FFFFFF" d="M60 23Q60 26 63 26Q60 26 60 29Q60 26 57 26Q60 26 60 23Z" style={{ animation: isDark ? 'twinkle 2.4s ease-in-out -.4s infinite' : 'none' }} />
        <circle fill="#FFFFFF" cx="7" cy="31" r="1.3" style={{ animation: isDark ? 'twinkle 2.4s ease-in-out -1.2s infinite' : 'none' }} />
        <circle fill="#FFFFFF" cx="68" cy="10" r="1.3" style={{ animation: isDark ? 'twinkle 2.4s ease-in-out -.6s infinite' : 'none' }} />
      </svg>

      {/* 4. Fluid Halos / Corona around the orb */}
      <span
        aria-hidden="true"
        className="absolute pointer-events-none"
        style={{
          left: 3,
          top: 3,
          width: 28,
          height: 28,
          transform: isDark ? 'translateX(44px)' : 'translateX(0)',
          transition: 'transform 0.55s cubic-bezier(0.34, 1.25, 0.64, 1)',
        }}
      >
        <span
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            borderRadius: '50%',
            background: isDark ? 'rgba(255,255,255,.08)' : 'rgba(255,220,100,.22)',
            transform: 'translate(-50%,-50%)',
            width: 44,
            height: 44,
            transition: 'background 0.4s ease',
          }}
        />
        <span
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            borderRadius: '50%',
            background: isDark ? 'rgba(255,255,255,.04)' : 'rgba(255,220,100,.12)',
            transform: 'translate(-50%,-50%)',
            width: 60,
            height: 60,
            transition: 'background 0.4s ease',
          }}
        />
      </span>

      {/* 5. Daytime Fluffy Clouds — smoothly glide out downward in dark mode */}
      <svg
        aria-hidden="true"
        className="absolute pointer-events-none"
        style={{
          right: -8,
          bottom: -9,
          width: 66,
          height: 33,
          transform: isDark ? 'translateY(28px) scale(0.85)' : 'translateY(0) scale(1)',
          opacity: isDark ? 0 : 1,
          transition: 'transform 0.52s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.4s ease',
        }}
        viewBox="0 0 136 68"
      >
        <g fill="#CFE7FF">
          <circle cx="34" cy="46" r="18" /><circle cx="58" cy="36" r="20" />
          <circle cx="86" cy="40" r="18" /><circle cx="110" cy="28" r="21" />
          <circle cx="132" cy="40" r="18" />
        </g>
        <g fill="#FFFFFF">
          <circle cx="22" cy="60" r="16" /><circle cx="46" cy="52" r="18" />
          <circle cx="74" cy="56" r="18" /><circle cx="98" cy="46" r="19" />
          <circle cx="124" cy="54" r="19" />
        </g>
      </svg>

      {/* 6. Spherical Celestial Orb — Sun (Light) ↔ Moon (Dark) with smooth rolling motion */}
      <span
        aria-hidden="true"
        className="absolute pointer-events-none orb-sphere"
        style={{
          left: 3,
          top: 3,
          width: 28,
          height: 28,
          borderRadius: '50%',
          background: isDark
            ? 'radial-gradient(circle at 35% 30%, #F5F4FA, #D7D4E7 60%, #B6B2CF 100%)'
            : 'radial-gradient(circle at 35% 30%, #FFF08A, #FFB900 65%, #EA8E00 100%)',
          boxShadow: isDark
            ? '0 2px 8px rgba(0,0,0,0.5), inset -2px -2px 4px rgba(70,64,110,.35), inset 2px 2px 3px rgba(255,255,255,.7)'
            : '0 2px 8px rgba(255,185,0,0.45), inset -2px -2px 4px rgba(190,110,0,.4), inset 2px 2px 3px rgba(255,255,255,.6)',
          transform: isDark ? 'translateX(44px) rotate(180deg)' : 'translateX(0) rotate(0deg)',
          transition: 'transform 0.55s cubic-bezier(0.34, 1.25, 0.64, 1), background 0.4s ease, box-shadow 0.4s ease',
        }}
      >
        {/* Moon craters SVG */}
        <svg viewBox="0 0 62 62" width="28" height="28" aria-hidden="true" className="w-full h-full">
          <circle
            cx="22" cy="24" r="6.5"
            fill="#A9A4C4"
            style={{
              opacity: isDark ? 1 : 0,
              transform: isDark ? 'scale(1)' : 'scale(0)',
              transition: 'opacity .25s ease, transform .45s cubic-bezier(.34,1.45,.64,1)',
              transitionDelay: isDark ? '.18s' : '0s',
              transformBox: 'fill-box',
              transformOrigin: 'center',
            }}
          />
          <circle
            cx="40" cy="38" r="8"
            fill="#A9A4C4"
            style={{
              opacity: isDark ? 1 : 0,
              transform: isDark ? 'scale(1)' : 'scale(0)',
              transition: 'opacity .25s ease, transform .45s cubic-bezier(.34,1.45,.64,1)',
              transitionDelay: isDark ? '.22s' : '0s',
              transformBox: 'fill-box',
              transformOrigin: 'center',
            }}
          />
          <circle
            cx="39" cy="18" r="3.6"
            fill="#A9A4C4"
            style={{
              opacity: isDark ? 1 : 0,
              transform: isDark ? 'scale(1)' : 'scale(0)',
              transition: 'opacity .25s ease, transform .45s cubic-bezier(.34,1.45,.64,1)',
              transitionDelay: isDark ? '.26s' : '0s',
              transformBox: 'fill-box',
              transformOrigin: 'center',
            }}
          />
        </svg>
      </span>

      <style jsx>{`
        .celestial-toggle {
          position: relative;
          width: 78px;
          height: 34px;
          padding: 0;
          border: 0;
          border-radius: 17px;
          overflow: hidden;
          cursor: pointer;
          flex-shrink: 0;
          background: #4FA8F7;
          box-shadow: inset 0 2px 4px rgba(0,0,0,.25), inset 0 -1px 2px rgba(255,255,255,.25), 0 0 0 1px rgba(0,0,0,.08), 0 3px 8px -2px rgba(20,40,90,.35);
          transition: transform 0.25s cubic-bezier(0.34, 1.3, 0.64, 1), box-shadow 0.25s ease;
        }
        .celestial-toggle:hover {
          transform: scale(1.04);
          box-shadow: inset 0 2px 4px rgba(0,0,0,.25), inset 0 -1px 2px rgba(255,255,255,.25), 0 0 0 1px rgba(255,255,255,.2), 0 5px 12px -2px rgba(20,40,90,.45);
        }
        .celestial-toggle:active {
          transform: scale(0.95);
        }
        @keyframes twinkle {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%      { opacity: .35; transform: scale(.65); }
        }
      `}</style>
    </button>
  )
}
