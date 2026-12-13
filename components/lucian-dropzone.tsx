'use client'

import { useRef, useState, useCallback } from 'react'

interface LucianDropzoneProps {
  onFileSelect: (file: File) => void
  accept?: string
  maxSizeBytes?: number
  currentFile?: File | null
  onClear?: () => void
  disabled?: boolean
  label?: string
  sublabel?: string
}

const EXT_COLORS: Record<string, string> = {
  exe: '#D93A55',
  apk: '#119C72',
  zip: '#D6731E',
  rar: '#D6731E',
  '7z': '#D6731E',
  pdf: '#E5484D',
  doc: '#2F8FE0',
  docx: '#2F8FE0',
  xls: '#119C72',
  xlsx: '#119C72',
  bat: '#6A57F2',
  ps1: '#6A57F2',
  vbs: '#6A57F2',
  js: '#F59E0B',
  png: '#8E4EC6',
  jpg: '#0090FF',
  jpeg: '#0090FF',
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * LucianDropzone — Lucian UX/UI #432
 * Interactive dropzone with SVG progress ring, animated document drop, and extension badge.
 */
export function LucianDropzone({
  onFileSelect,
  accept,
  maxSizeBytes = 25 * 1024 * 1024,
  currentFile,
  onClear,
  disabled = false,
  label = 'Kéo thả tệp vào đây',
  sublabel = 'hoặc bấm để chọn tệp từ thiết bị',
}: LucianDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const [uploadPercent, setUploadPercent] = useState<number>(currentFile ? 100 : 0)

  const handleFileDrop = useCallback(
    (f: File) => {
      onFileSelect(f)
      setUploadPercent(100)
    },
    [onFileSelect]
  )

  const ext = currentFile ? (currentFile.name.split('.').pop() || 'bin').toLowerCase() : ''
  const tagColor = EXT_COLORS[ext] || '#6B7280'
  const isOverSize = Boolean(currentFile && currentFile.size > maxSizeBytes)

  return (
    <div
      onDragEnter={(e) => {
        e.preventDefault()
        if (!disabled) setIsDragOver(true)
      }}
      onDragOver={(e) => {
        e.preventDefault()
        if (!disabled) setIsDragOver(true)
      }}
      onDragLeave={(e) => {
        e.preventDefault()
        setIsDragOver(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        setIsDragOver(false)
        if (disabled) return
        const f = e.dataTransfer.files?.[0]
        if (f) handleFileDrop(f)
      }}
      className={`relative w-full rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center text-center transition-all duration-300 select-none ${
        isDragOver ? 'scale-[1.02]' : ''
      }`}
      style={{
        background: isDragOver ? 'var(--ux-accent-soft)' : 'var(--ux-surface-2)',
        border: `2px dashed ${isDragOver ? 'var(--brand-purple)' : 'var(--ux-line-2)'}`,
        boxShadow: isDragOver
          ? '0 12px 32px -8px var(--ux-shadow-strong)'
          : 'inset 0 1px 2px var(--ux-shadow)',
        minHeight: 220,
        cursor: disabled ? 'default' : 'pointer',
      }}
      onClick={() => {
        if (!disabled && !currentFile) {
          inputRef.current?.click()
        }
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) handleFileDrop(f)
          e.target.value = ''
        }}
      />

      {currentFile ? (
        /* Dropped Document State */
        <div className="flex flex-col items-center gap-3 animate-[fadeSlideUp_.4s_cubic-bezier(.2,.8,.2,1)_both]">
          {/* Animated SVG doc + ring */}
          <div className="relative w-24 h-24 flex items-center justify-center">
            {/* SVG Progress Ring */}
            <svg className="absolute inset-0 w-24 h-24 rotate-[-90deg]" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="44" fill="none" stroke="var(--ux-line-2)" strokeWidth="4" />
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke={isOverSize ? 'var(--brand-red)' : 'var(--ux-mint)'}
                strokeWidth="4"
                strokeDasharray="276"
                strokeDashoffset={276 - (276 * uploadPercent) / 100}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset .5s ease' }}
              />
            </svg>

            {/* Document silhouette icon */}
            <svg
              className="w-12 h-14"
              viewBox="0 0 50 62"
              fill="none"
              style={{
                filter: 'drop-shadow(0 4px 10px rgba(0,0,0,.15))',
                animation: 'u432-drop .6s cubic-bezier(.3,1.2,.5,1) both',
              }}
            >
              <path
                d="M6 1h26l15 15v39a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6V7a6 6 0 0 1 6-6z"
                fill="var(--ux-surface)"
                stroke="var(--ux-line-2)"
                strokeWidth="1.6"
              />
              <path d="M32 1v10a5 5 0 0 0 5 5h10z" fill="var(--ux-surface-3)" />
              <rect x="9" y="22" width="24" height="3" rx="1.5" fill="var(--ux-line-2)" />
              <rect x="9" y="29" width="30" height="3" rx="1.5" fill="var(--ux-line-2)" />
              {/* Colored extension tag */}
              <rect x="-3" y="40" width="28" height="14" rx="3.5" fill={tagColor} />
              <text x="11" y="50" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="800" fontFamily="monospace">
                {ext.slice(0, 4).toUpperCase()}
              </text>
            </svg>

            {/* Success check badge */}
            <span
              className="absolute right-0 bottom-0 w-7 h-7 rounded-full flex items-center justify-center text-white shadow-md animate-[popIn_.45s_cubic-bezier(.3,1.9,.5,1)]"
              style={{ background: isOverSize ? 'var(--brand-red)' : 'var(--ux-mint)' }}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="m5 12.5 4.5 4.5L19 7.5" />
              </svg>
            </span>
          </div>

          <div className="space-y-0.5">
            <p className="font-bold text-sm truncate max-w-xs" style={{ color: 'var(--ux-ink)' }}>
              {currentFile.name}
            </p>
            <p className="text-xs font-mono" style={{ color: isOverSize ? 'var(--brand-red)' : 'var(--ux-ink-3)' }}>
              {formatBytes(currentFile.size)} {isOverSize ? '· Vượt ngưỡng 25 MB (Smart Scan)' : '· Đã nạp thành công'}
            </p>
          </div>

          {onClear && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onClear()
              }}
              className="text-xs font-semibold px-3 py-1 rounded-full border transition-colors mt-1"
              style={{
                borderColor: 'var(--ux-line-2)',
                color: 'var(--ux-ink-3)',
                background: 'var(--ux-surface)',
              }}
            >
              Đổi tệp khác
            </button>
          )}
        </div>
      ) : (
        /* Empty Idle State */
        <div className="flex flex-col items-center gap-3">
          {/* Floating animated icon */}
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-md transition-transform duration-300 animate-[float_4s_ease-in-out_infinite]"
            style={{
              background: 'var(--ux-surface)',
              border: '1px solid var(--ux-line)',
              color: isDragOver ? 'var(--brand-purple)' : 'var(--ux-ink-2)',
            }}
          >
            <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 16V5M7 9.5 12 4.5l5 5" />
              <path d="M5 15v2.5A2.5 2.5 0 0 0 7.5 20h9a2.5 2.5 0 0 0 2.5-2.5V15" />
            </svg>
          </div>

          <div className="space-y-1">
            <p className="font-extrabold text-base" style={{ color: 'var(--ux-ink)' }}>
              {isDragOver ? 'Thả tệp ngay vào đây!' : label}
            </p>
            <p className="text-xs" style={{ color: 'var(--ux-ink-3)' }}>
              {sublabel}
            </p>
          </div>

          <span
            className="inline-flex items-center gap-1.5 text-xs font-bold underline underline-offset-4"
            style={{ color: 'var(--brand-purple)' }}
          >
            Chọn từ máy tính
          </span>
        </div>
      )}
    </div>
  )
}
