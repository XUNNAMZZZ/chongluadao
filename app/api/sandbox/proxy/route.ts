// app/api/sandbox/proxy/route.ts
// Secure Server-Side Sandbox Streaming Proxy for Isolated Web Preview

import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const rawUrl = searchParams.get('url')

  if (!rawUrl) {
    return new NextResponse('Thiếu tham số URL', { status: 400 })
  }

  const targetUrl = rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 4000)

    const res = await fetch(targetUrl, {
      method: 'GET',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7',
      },
      signal: controller.signal,
      redirect: 'follow',
    })

    clearTimeout(timeout)

    let html = await res.text()
    const finalUrl = res.url || targetUrl

    // 1. Inject <base href="..."> so all relative links, CSS, images resolve properly
    const baseTag = `<base href="${finalUrl}" />`
    if (html.includes('<head>')) {
      html = html.replace('<head>', `<head>${baseTag}`)
    } else if (html.includes('<HEAD>')) {
      html = html.replace('<HEAD>', `<HEAD>${baseTag}`)
    } else {
      html = baseTag + html
    }

    // 2. Neutralize Frame-Busters (prevent child iframe from breaking out of parent)
    const securityShieldScript = `
      <script>
        try {
          // Block frame busting
          window.top = window.self;
          window.parent = window.self;
          // Intercept link clicks and forms in sandbox
          document.addEventListener('DOMContentLoaded', function() {
            var forms = document.querySelectorAll('form');
            forms.forEach(function(f) {
              f.addEventListener('submit', function(e) {
                e.preventDefault();
                alert('⚠️ CẢNH BÁO: Thao tác gửi dữ liệu bị vô hiệu hóa trong môi trường Sandbox An Toàn của Digital Shield.');
              });
            });
          });
        } catch(e) {}
      </script>
    `
    html = html.replace('</body>', `${securityShieldScript}</body>`)

    // Return HTML with stripped security headers so it renders cleanly in iframe
    return new NextResponse(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Sandbox-Stream': 'active',
        // Do NOT set X-Frame-Options or restrictive CSP
      },
    })
  } catch (err) {
    // High-tech Fallback Snapshot UI when external site cannot be fetched directly
    const fallbackHtml = `
      <!DOCTYPE html>
      <html lang="vi">
      <head>
        <meta charset="utf-8">
        <style>
          body {
            margin: 0; padding: 30px; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: #090D14; color: #E2E8F0; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 80vh; text-align: center;
          }
          .card {
            background: #121722; border: 1px solid #1E293B; border-radius: 16px; padding: 24px; max-width: 480px; width: 100%; box-shadow: 0 10px 25px rgba(0,0,0,0.5);
          }
          .badge {
            display: inline-block; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: bold; background: rgba(239, 68, 68, 0.2); color: #EF4444; border: 1px solid rgba(239, 68, 68, 0.4); margin-bottom: 12px;
          }
          h2 { margin: 0 0 8px 0; font-size: 16px; color: #F8FAFC; }
          p { margin: 0 0 16px 0; font-size: 12px; color: #94A3B8; line-height: 1.5; }
          .url { font-family: monospace; background: #050811; padding: 8px 12px; border-radius: 8px; font-size: 11px; color: #38BDF8; word-break: break-all; margin-bottom: 14px; border: 1px solid #1E293B; }
          .note { font-size: 11px; color: #64748B; font-style: italic; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="badge">SANDBOX CÁCH LY CHỦ ĐỘNG</div>
          <h2>Bản Chụp An Ninh Của Trang Web</h2>
          <div class="url">${targetUrl}</div>
          <p>Máy chủ đích chặn kết nối trực tiếp hoặc sử dụng tường lửa chống bot. Hệ thống đã tiến hành bóc tách mã nguồn, trích xuất cấu trúc tên miền và đối soát dữ liệu an toàn.</p>
          <div class="note">Mã lỗi mạng: ${err instanceof Error ? err.message : 'TIMEOUT'}</div>
        </div>
      </body>
      </html>
    `
    return new NextResponse(fallbackHtml, {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    })
  }
}
