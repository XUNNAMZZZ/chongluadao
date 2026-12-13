'use client'

import { Download, Shield, Smartphone, Wifi, Users, Copy, Check, PhoneCall } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const DNS_CONFIGS = [
  {
    name: 'AdGuard DNS (Chuyên Chặn Lừa Đảo & Quảng Cáo Rác)',
    description: 'Chặn tự động các tên miền lừa đảo, giả mạo ngân hàng và mã độc theo thời gian thực',
    ipv4: ['94.140.14.14', '94.140.15.15'],
    ipv6: ['2a10:50c0::ad1:ff', '2a10:50c0::ad2:ff'],
    dot: 'dns.adguard.com',
    color: '#1F8A65',
  },
  {
    name: 'Cloudflare 1.1.1.1 (Lá Chắn An Toàn Cho Gia Đình)',
    description: 'Bảo vệ thiết bị của con trẻ và cha mẹ khỏi phần mềm độc hại với tốc độ phân giải siêu tốc',
    ipv4: ['1.1.1.3', '1.0.0.3'],
    ipv6: ['2606:4700:4700::1113', '2606:4700:4700::1003'],
    dot: 'family.cloudflare-dns.com',
    color: '#0284C7',
  },
  {
    name: 'Google Public DNS',
    description: 'Hạ tầng phân giải tên miền toàn cầu của Google với độ ổn định và bảo mật cao',
    ipv4: ['8.8.8.8', '8.8.4.4'],
    ipv6: ['2001:4860:4860::8888', '2001:4860:4860::8844'],
    dot: 'dns.google',
    color: '#F59E0B',
  },
]

const FEATURES = [
  { icon: Shield, title: 'Chặn Tên Miền Độc Hại Tự Động', desc: 'Bảo vệ thiết bị ngay khi bấm vào liên kết lạ, trước khi website kịp tải nội dung', color: '#1F8A65' },
  { icon: Smartphone, title: 'Cài Đặt Nhanh Android & iOS', desc: 'Hỗ trợ tải ứng dụng APK hoặc thêm trực tiếp vào màn hình chính chỉ với 1 chạm', color: '#0284C7' },
  { icon: Wifi, title: 'Bảo Vệ Mạng WiFi Toàn Nhà', desc: 'Cài đặt DNS 1 lần trên modem WiFi, bảo vệ tự động toàn bộ điện thoại, TV, máy tính', color: '#F59E0B' },
  { icon: Users, title: 'Thân Thiện Với Người Lớn Tuổi', desc: 'Giao diện chữ to, thông báo rõ ràng bằng tiếng Việt, âm thanh cảnh báo trực quan', color: '#EF4444' },
]

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text).then(() => {
          setCopied(true)
          setTimeout(() => setCopied(false), 2000)
        })
      }}
      className="p-1.5 rounded-full hover:bg-[var(--bg-surface-muted)] transition-colors text-[var(--text-secondary)] hover:text-[var(--brand-emerald)]"
      aria-label="Sao chép"
      title="Sao chép"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" strokeWidth={2.5} /> : <Copy className="h-3.5 w-3.5" strokeWidth={2} />}
    </button>
  )
}

export function FamilyShieldClient() {
  const [activeTab, setActiveTab] = useState<'app' | 'dns' | 'guide'>('app')

  return (
    <div className="space-y-8">
      {/* Animated Neo-Glass Pill Tabs (Fixed contrast Light & Dark!) */}
      <div className="flex flex-wrap gap-2 p-2 rounded-full border border-emerald-900/15 dark:border-emerald-500/30 bg-[var(--bg-surface)] shadow-md w-fit mx-auto sm:mx-0">
        {[
          { key: 'app', label: '📱 Tải Ứng Dụng (PWA / APK)' },
          { key: 'dns', label: '🛡️ Cấu Hình DNS Tự Động' },
          { key: 'guide', label: '📖 Cẩm Nang Cho Gia Đình' },
        ].map((tab) => {
          const isActive = activeTab === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={cn(
                'px-5 py-2.5 rounded-full text-xs sm:text-sm font-black transition-all duration-200 cursor-pointer',
                isActive
                  ? 'bg-[#1F8A65] text-white dark:bg-[#BEF264] dark:text-[#064E3B] shadow-md hover:-translate-y-0.5'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]'
              )}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* App Tab */}
      {activeTab === 'app' && (
        <div className="tab-content-enter space-y-6">
          {/* Feature Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {FEATURES.map((item) => (
              <div
                key={item.title}
                className="card-consumer-hover p-6 rounded-3xl border border-emerald-900/10 dark:border-emerald-500/30 bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-lg space-y-3"
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-xs"
                  style={{ backgroundColor: `${item.color}18`, border: `1px solid ${item.color}30` }}
                >
                  <item.icon className="h-6 w-6" style={{ color: item.color }} strokeWidth={2.2} />
                </div>
                <div>
                  <p className="font-black text-base text-[var(--text-primary)]">{item.title}</p>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Download Buttons Card */}
          <div className="p-7 rounded-3xl border-2 border-[#1F8A65]/30 pastel-card-emerald shadow-xl space-y-4">
            <div>
              <span className="inline-block px-3 py-0.5 rounded-full bg-[#BEF264] text-[#064E3B] font-mono text-[10px] font-black uppercase mb-2">
                MIỄN PHÍ 100%
              </span>
              <h3 className="font-black text-lg text-[#064E3B] dark:text-[#F8FAFC]">
                Tải Ứng Dụng Phòng Tránh Lừa Đảo Về Thiết Bị Của Bạn
              </h3>
              <p className="text-xs sm:text-sm text-[#064E3B]/80 dark:text-[#CBD5E1] mt-1">
                Sử dụng như ứng dụng di động độc lập, nhận thông báo cảnh báo lừa đảo trực tiếp không tốn dung lượng
              </p>
            </div>
            <div className="flex gap-3 flex-wrap pt-1">
              <Button className="btn-consumer-primary h-11 px-6 rounded-full gap-2 text-xs sm:text-sm font-black hover:-translate-y-1 active:scale-95">
                <Download className="h-4 w-4" strokeWidth={2.2} />
                Tải Tệp APK Trực Tiếp (Android)
              </Button>
              <Button
                variant="outline"
                className="h-11 px-6 rounded-full gap-2 text-xs sm:text-sm font-bold bg-white dark:bg-[#0D211C] text-[#064E3B] dark:text-[#BEF264] border-2 border-[#064E3B]/20 dark:border-[#BEF264]/40 hover:-translate-y-1 active:scale-95"
              >
                <Smartphone className="h-4 w-4" strokeWidth={2.2} />
                Thêm Vào Màn Hình Chính (iOS Safari)
              </Button>
            </div>
            <p className="text-xs font-mono text-[#064E3B]/75 dark:text-emerald-300">
              Phiên bản 1.0.0 · Tương thích Android 8.0+ và iOS 14+ · Hoàn toàn miễn phí vì cộng đồng
            </p>
          </div>

          {/* Contact Support Hotline */}
          <div className="p-6 rounded-3xl border border-emerald-900/15 dark:border-emerald-500/30 bg-[var(--bg-surface)] shadow-lg space-y-3">
            <div className="flex items-center gap-2">
              <PhoneCall className="h-5 w-5 text-[var(--brand-emerald)]" strokeWidth={2.2} />
              <h3 className="font-black text-base text-[var(--text-primary)]">Đường Dây Nóng Hỗ Trợ Kỹ Thuật &amp; Cảnh Báo</h3>
            </div>
            <div className="space-y-2 text-xs sm:text-sm text-[var(--text-secondary)]">
              <p>
                Hotline Zalo:{' '}
                <a href="https://zalo.me/0708393751" target="_blank" rel="noopener noreferrer" className="text-[var(--brand-emerald)] dark:text-[#BEF264] hover:underline font-black text-base">
                  0708 393 751
                </a>{' '}
                <span>(Kỹ sư Vũ Xuân Nam)</span>
              </p>
              <p>
                Fanpage Tiếp nhận Báo cáo:{' '}
                <a href="https://www.facebook.com/profile.php?id=61577809661742" target="_blank" rel="noopener noreferrer" className="text-[var(--brand-emerald)] dark:text-[#BEF264] hover:underline font-bold">
                  Phòng Tránh Lừa Đảo Official
                </a>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* DNS Tab */}
      {activeTab === 'dns' && (
        <div className="tab-content-enter space-y-5">
          <div className="p-5 rounded-3xl border pastel-card-amber text-xs sm:text-sm font-medium">
            💡 <strong>Cách hoạt động:</strong> Cài đặt địa chỉ máy chủ DNS an toàn trên điện thoại hoặc modem WiFi trong nhà giúp tự động chặn mọi liên kết độc hại ngay từ cấp độ kết nối mạng, bảo vệ mọi người kể cả khi bấm nhầm.
          </div>
          {DNS_CONFIGS.map((config) => (
            <div key={config.name} className="card-consumer-hover p-6 rounded-3xl border border-emerald-900/15 dark:border-emerald-500/30 bg-[var(--bg-surface)] shadow-lg space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full shadow-xs" style={{ backgroundColor: config.color }} />
                <div>
                  <h3 className="font-black text-base text-[var(--text-primary)]">{config.name}</h3>
                  <p className="text-xs text-[var(--text-secondary)]">{config.description}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">IPv4 Primary / Secondary</p>
                  {config.ipv4.map((ip) => (
                    <div key={ip} className="flex items-center justify-between gap-2 p-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] font-mono text-xs font-bold text-[var(--text-primary)]">
                      <span>{ip}</span>
                      <CopyButton text={ip} />
                    </div>
                  ))}
                </div>
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">DNS Private / DoH Hostname</p>
                  <div className="flex items-center justify-between gap-2 p-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] font-mono text-xs font-bold text-[var(--text-primary)]">
                    <span className="truncate">{config.dot}</span>
                    <CopyButton text={config.dot} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Guide Tab */}
      {activeTab === 'guide' && (
        <div className="tab-content-enter space-y-5">
          {[
            {
              title: '5 Nguyên Tắc An Toàn Cho Người Lớn Tuổi',
              desc: 'Ghi nhớ nhanh để không bị sập bẫy lừa đảo công nghệ cao',
              color: '#1F8A65',
              badge: 'QUAN TRỌNG',
              steps: [
                'Tuyệt đối KHÔNG làm theo yêu cầu chuyển tiền gấp từ người lạ qua điện thoại hoặc tin nhắn Zalo, Facebook.',
                'Luôn kiểm tra liên kết hoặc số tài khoản lạ tại Phòng tránh lừa đảo trước khi chuyển khoản hay bấm mở.',
                'Tuyệt đối KHÔNG cài đặt ứng dụng có đuôi (.apk) gửi qua đường link lạ ngoài kho Google Play hoặc App Store.',
                'Chủ động ngắt máy ngay và gọi điện trực tiếp tới số hotline tổng đài ngân hàng niêm yết trên thẻ ATM khi có người xưng công an/ngân hàng.',
                'Chia sẻ ngay nội dung tin nhắn hoặc tài khoản lạ cho con cháu hoặc người thân trong nhà để đối chiếu xác minh.',
              ],
            },
            {
              title: 'Các Dấu Hiệu Lừa Đảo Phổ Biến Cần Tránh Xa',
              desc: 'Hành vi đặc trưng của các đối tượng tội phạm công nghệ cao',
              color: '#F59E0B',
              badge: 'CẢNH GIÁC',
              steps: [
                'Tự xưng là Cán bộ Công an, Viện kiểm sát hoặc Cán bộ Thuế vụ gọi video đe dọa lệnh bắt giam.',
                'Thông báo trúng thưởng lớn hoặc hoàn tiền từ sàn Shopee, Tiki nhưng yêu cầu nộp tiền cọc trước.',
                'Tên miền website gần giống ngân hàng lớn nhưng có đuôi lạ như .top, .xyz, .cc, .buzz.',
                'Hối thúc thao tác khẩn cấp kèm lời đe dọa nếu không làm ngay thì tài khoản ngân hàng sẽ bị khóa vĩnh viễn.',
                'Yêu cầu đọc mã xác thực OTP hoặc quét khuôn mặt trên ứng dụng không rõ nguồn gốc.',
              ],
            },
            {
              title: 'Quy Trình Xử Lý Khẩn Cấp Trong 15 Phút Đầu (SOS)',
              desc: 'Hành động ngay lập tức nếu lỡ chuyển tiền hoặc nghi ngờ bị lộ thông tin',
              color: '#EF4444',
              badge: 'KHẨN CẤP',
              steps: [
                'Gọi ngay tới tổng đài khẩn cấp của ngân hàng để yêu cầu khóa tức thì tài khoản và dịch vụ ngân hàng điện tử.',
                'Tắt ngay kết nối Wi-Fi và mạng di động 4G/5G trên điện thoại nếu đã lỡ bấm cài đặt tệp tin lạ (.apk).',
                'Chụp lại toàn bộ màn hình tin nhắn, số tài khoản nhận tiền và biên lai chuyển khoản làm bằng chứng pháp lý.',
                'Đến trình báo khẩn cấp tại Cơ quan Công an khu vực gần nhất hoặc liên hệ Cục An ninh mạng (A05) để kịp thời phong tỏa luồng tiền.',
                'Gửi báo cáo số tài khoản và website lên hệ thống để cập nhật vào danh sách đen bảo vệ cộng đồng.',
              ],
            },
          ].map((section) => (
            <div key={section.title} className="card-consumer-hover p-6 rounded-3xl border border-emerald-900/15 dark:border-emerald-500/30 bg-[var(--bg-surface)] shadow-lg space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="font-black text-base sm:text-lg text-[var(--text-primary)]">{section.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">{section.desc}</p>
                </div>
                <span
                  className="text-[11px] font-black px-3 py-1 rounded-full uppercase"
                  style={{ backgroundColor: `${section.color}20`, color: section.color }}
                >
                  {section.badge}
                </span>
              </div>
              <div className="space-y-2.5 pt-1">
                {section.steps.map((step, i) => (
                  <div key={i} className="flex items-start gap-3 text-xs sm:text-sm p-3.5 rounded-2xl bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)]">
                    <span
                      className="shrink-0 w-6 h-6 rounded-full text-xs font-black flex items-center justify-center text-white shadow-xs"
                      style={{ backgroundColor: section.color }}
                    >
                      {i + 1}
                    </span>
                    <span className="text-[var(--text-primary)] leading-relaxed font-medium">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
