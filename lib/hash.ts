// lib/hash.ts
import bcrypt from 'bcryptjs'
import { createHash, createCipheriv, createDecipheriv, randomBytes } from 'crypto'

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export function sha256(input: string): string {
  return createHash('sha256').update(input, 'utf8').digest('hex')
}

export function encryptSecret(plaintext: string, key?: string): string {
  const encKey = (key || process.env.AES_ENCRYPTION_KEY || 'placeholder-32-char-key-xxxxxxxx')
    .padEnd(32, '0').substring(0, 32)
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(encKey, 'utf8'), iv)
  let encrypted = cipher.update(plaintext, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  const authTag = cipher.getAuthTag()
  return iv.toString('hex') + ':' + authTag.toString('hex') + ':' + encrypted
}

export function decryptSecret(ciphertext: string, key?: string): string {
  try {
    const encKey = (key || process.env.AES_ENCRYPTION_KEY || 'placeholder-32-char-key-xxxxxxxx')
      .padEnd(32, '0').substring(0, 32)
    const parts = ciphertext.split(':')
    if (parts.length < 3) return ''
    const [ivHex, authTagHex, ...rest] = parts
    const encrypted = rest.join(':')
    if (!ivHex || !authTagHex || !encrypted) return ''
    const iv = Buffer.from(ivHex, 'hex')
    const authTag = Buffer.from(authTagHex, 'hex')
    const decipher = createDecipheriv('aes-256-gcm', Buffer.from(encKey, 'utf8'), iv)
    decipher.setAuthTag(authTag)
    let decrypted = decipher.update(encrypted, 'hex', 'utf8')
    decrypted += decipher.final('utf8')
    return decrypted
  } catch {
    return ''
  }
}

export function generateSessionToken(): string {
  return randomBytes(32).toString('hex')
}
