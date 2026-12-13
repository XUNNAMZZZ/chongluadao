// lib/input-classifier.ts
import { createHash } from 'crypto'

export type InputType = 'URL' | 'BANK_ACCOUNT' | 'PHONE' | 'MESSAGE_TEXT' | 'FILE_HASH' | 'IMAGE'

export interface ClassifiedInput {
  type: InputType
  normalized: string
  hash: string
  masked: string
  metadata?: Record<string, string>
}

const PHONE_PATTERNS = [
  /^(0|\+84)(3[2-9]|5[6-9]|7[0-9]|8[0-9]|9[0-9])\d{7}$/,
  /^(0|\+84)(2[0-9])\d{8}$/,
]

const BANK_ACCOUNT_PATTERN = /^\d{6,20}$/
const URL_PATTERN = /^(https?:\/\/|www\.)[^\s]+\.[^\s]+/i
const DOMAIN_PATTERN = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z]{2,})+$/
const HASH_PATTERN = /^[a-fA-F0-9]{32}$|^[a-fA-F0-9]{64}$/

export function sha256(input: string): string {
  return createHash('sha256').update(input, 'utf8').digest('hex')
}

export function classifyInput(input: string): ClassifiedInput {
  const trimmed = input.trim()

  if (URL_PATTERN.test(trimmed) || DOMAIN_PATTERN.test(trimmed)) {
    let normalized = trimmed
    if (!normalized.startsWith('http')) normalized = 'https://' + normalized
    try {
      const url = new URL(normalized)
      normalized = url.href
    } catch { /* keep as-is */ }
    return {
      type: 'URL',
      normalized,
      hash: sha256(normalized.toLowerCase()),
      masked: maskUrl(normalized),
      metadata: { hostname: extractHostname(normalized) },
    }
  }

  const cleanPhone = trimmed.replace(/[\s\-.]/g, '')
  if (PHONE_PATTERNS.some((p) => p.test(cleanPhone))) {
    return {
      type: 'PHONE',
      normalized: cleanPhone,
      hash: sha256(cleanPhone),
      masked: cleanPhone.substring(0, 4) + '***' + cleanPhone.substring(cleanPhone.length - 3),
    }
  }

  const cleanBank = trimmed.replace(/\s/g, '')
  if (BANK_ACCOUNT_PATTERN.test(cleanBank)) {
    return {
      type: 'BANK_ACCOUNT',
      normalized: cleanBank,
      hash: sha256(cleanBank),
      masked: cleanBank.substring(0, 4) + '****' + cleanBank.substring(cleanBank.length - 4),
    }
  }

  if (HASH_PATTERN.test(trimmed)) {
    return {
      type: 'FILE_HASH',
      normalized: trimmed.toLowerCase(),
      hash: sha256(trimmed.toLowerCase()),
      masked: trimmed.substring(0, 8) + '...' + trimmed.substring(trimmed.length - 8),
    }
  }

  return {
    type: 'MESSAGE_TEXT',
    normalized: trimmed,
    hash: sha256(trimmed),
    masked: trimmed.substring(0, 50) + (trimmed.length > 50 ? '...' : ''),
  }
}

function maskUrl(url: string): string {
  try {
    const parsed = new URL(url)
    return `${parsed.protocol}//${parsed.hostname}/...`
  } catch {
    return url.substring(0, 30) + '...'
  }
}

function extractHostname(url: string): string {
  try { return new URL(url).hostname } catch { return url }
}

export function isPrivateIP(input: string): boolean {
  const PRIVATE = [/^127\./, /^10\./, /^192\.168\./, /^172\.(1[6-9]|2[0-9]|3[0-1])\./, /^169\.254\./]
  return PRIVATE.some((p) => p.test(input))
}
