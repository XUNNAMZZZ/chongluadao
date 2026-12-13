import { NextRequest, NextResponse } from 'next/server'
import { uploadToImgBB, validateBase64Image } from '@/lib/imgbb'

export async function POST(request: NextRequest) {
  let body: { imageBase64?: string; name?: string }
  try { body = await request.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }
  const { imageBase64, name } = body
  if (!imageBase64) return NextResponse.json({ error: 'Khong co anh' }, { status: 400 })
  const v = validateBase64Image(imageBase64)
  if (!v.valid) return NextResponse.json({ error: v.error }, { status: 400 })
  const clean = imageBase64.replace(/^data:image\/[a-z]+;base64,/, '')
  const result = await uploadToImgBB(clean, name)
  if (!result) return NextResponse.json({ error: 'Upload anh that bai' }, { status: 500 })
  return NextResponse.json({ success: true, url: result.url, deleteUrl: result.deleteUrl })
}
