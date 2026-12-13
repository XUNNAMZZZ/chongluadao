// lib/imgbb.ts
import { getSecretKey } from './secrets'

export async function uploadToImgBB(base64Image: string, name?: string): Promise<{ url: string; deleteUrl: string } | null> {
  const apiKey = (await getSecretKey('IMGBB_API_KEY')) || process.env.IMGBB_API_KEY || ''
  if (!apiKey || apiKey === 'placeholder') return null
  const formData = new FormData()
  formData.append('image', base64Image)
  if (name) formData.append('name', name)
  formData.append('expiration', '15552000')
  const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, { method: 'POST', body: formData })
  const data = await response.json() as { success: boolean; data?: { display_url: string; delete_url: string }; error?: { message: string } }
  if (data.success && data.data) return { url: data.data.display_url, deleteUrl: data.data.delete_url }
  return null
}

export function validateBase64Image(base64: string): { valid: boolean; error?: string } {
  if (!base64) return { valid: false, error: 'No image' }
  const sizeMB = (base64.length * 0.75) / (1024 * 1024)
  if (sizeMB > 30) return { valid: false, error: `Image too large: ${sizeMB.toFixed(1)}MB` }
  return { valid: true }
}
