import Link from 'next/link'
import { OmniScanner } from '@/components/omni-scanner'
import { FeatureRollingStats } from '@/components/feature-rolling-stats'
import {
  Globe, ArrowRight, BookOpen, Lock, Eye,
  Radio, CheckCircle2,
  Terminal, CreditCard, MessageSquare, Smartphone, HeartHandshake, ShieldCheck
} from 'lucide-react'
import {
  Padlock3DProp,
  Key3DProp,
  Terminal3DProp,
  CodeLogProp,
  RedMaliciousLinkProp,
} from '@/components/cyber-floating-props'

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">

      {/* 1. HERO SECTION EMERALD (#1F8A65 / Dark #091E17) + LƯỚI 40PX + 3D FLOATING PROPS */}
      <section className="relative pt-12 sm:pt-16 pb-16 px-4 sm:px-6 overflow-hidden bg-section-emerald border-b border-white/20">
        {/* Depth radial vignette */}
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, rgba(255,255,255,0.08) 0%, rgba(6,78,59,0.35) 100%)',
          }}
        />

        {/* 3D Floating Cyber Props along Hero Edges */}
        <Padlock3DProp className="hidden 2xl:flex absolute top-20 left-10" delay="0s" />
        <RedMaliciousLinkProp className="hidden 2xl:flex absolute top-24 right-10" delay="1.2s" />
        <Terminal3DProp className="hidden 2xl:flex absolute bottom-44 left-8" delay="1.9s" />
        <CodeLogProp className="hidden 2xl:flex absolute bottom-40 right-8" delay="0.7s" />

        <div className="relative z-10 max-w-6xl mx-auto space-y-10">
          {/* Hero Headlines */}
          <div className="space-y-5 max-w-3xl">
            {/* Hashtag Pill Badge (WCAG AA Dark Green on Acid Lime) */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#BEF264] border-2 border-[#064E3B] text-xs sm:text-sm font-black tracking-[0.18em] text-[#064E3B] uppercase shadow-[0_3px_0_#064E3B]">
              <Radio className="h-4 w-4 animate-pulse text-[#064E3B]" />
              <span>#PHONGCHONGLUADAO</span>
            </div>

            {/* Giant 3D Title */}
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight leading-[1.06] text-white drop-shadow-[0_6px_0_#064E3B]">
              PHÒNG TRÁNH{' '}
              <span className="text-[#BEF264] drop-shadow-[0_6px_0_#064E3B] block sm:inline">
                LỪA ĐẢO
              </span>
            </h1>

            {/* Sub-headline slogan */}
            <p className="text-2xl sm:text-3xl font-black tracking-tight text-white drop-shadow-[0_3px_0_#064E3B]">
              Kiểm chứng <span className="bg-[#BEF264] text-[#064E3B] px-2.5 py-0.5 rounded-xl inline-block">để an toàn</span>
            </p>

            {/* Mission Statement */}
            <p className="text-base sm:text-lg leading-relaxed max-w-2xl font-medium text-emerald-50">
              &ldquo;chúng tôi có mặt với sứ mệnh giúp nhận diện và phòng tránh bị dính vào các bẫy lừa đảo của tội phạm sử dụng công nghệ cao&rdquo;
            </p>

            {/* Neo-Glass & Pill Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#scanner"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#064E3B] font-black text-sm shadow-[0_5px_0_#064E3B] hover:-translate-y-1 active:scale-95 transition-all"
              >
                <span>Kiểm tra an toàn ngay</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
              </a>

              <Link
                href="/advisories"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#BEF264] text-[#064E3B] border-2 border-[#064E3B] font-black text-sm shadow-[0_5px_0_#064E3B] hover:-translate-y-1 active:scale-95 transition-all"
              >
                <Eye className="h-4 w-4 stroke-[2.5]" />
                <span>Kiểm chứng nào!</span>
              </Link>

              <Link
                href="/family-shield"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#064E3B]/75 hover:bg-[#064E3B] backdrop-blur-md border-2 border-white/75 text-white font-bold text-sm shadow-[0_5px_0_#042f24] hover:-translate-y-1 active:scale-95 transition-all"
              >
                <BookOpen className="h-4 w-4 text-[#BEF264]" />
                <span>Lá chắn gia đình</span>
              </Link>
            </div>
          </div>

          {/* 2. ROLLING STATS LUCIAN #426 (5 nổi bật) */}
          <div className="pt-2">
            <FeatureRollingStats />
          </div>

          {/* 3. OMNISCANNER DECK */}
          <div id="scanner" className="pt-2 scroll-mt-20">
            <OmniScanner />
          </div>
        </div>
      </section>

      {/* 4. THREAT MAP PREVIEW BANNER (TECHNICAL WHITE GRID 40PX) */}
      <section className="relative py-16 px-4 sm:px-6 bg-section-tech border-b border-[var(--border-subtle)] overflow-hidden">
        <Key3DProp className="hidden xl:flex absolute top-12 right-14" delay="0.6s" />

        <div className="relative z-10 max-w-4xl mx-auto space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#BEF264] border border-[#064E3B] text-[#064E3B] text-xs font-mono font-black uppercase shadow-[0_3px_0_#064E3B]">
            <Globe className="h-3.5 w-3.5" />
            <span>BẢN ĐỒ ĐỊA HÌNH 2D THỜI GIAN THỰC</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-[var(--text-primary)] drop-shadow-[0_4px_0_rgba(6,78,59,0.2)]">
            BẢN ĐỒ GIÁM SÁT <span className="bg-[#BEF264] text-[#064E3B] px-2.5 py-0.5 rounded-xl inline-block">TẤN CÔNG MẠNG</span> &amp; MÁY CHỦ ĐỘC HẠI
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
            Bản đồ thế giới hình phẳng 2D nổi địa hình khẳng định chủ quyền lãnh thổ Việt Nam (bao gồm đầy đủ Quần đảo Hoàng Sa và Quần đảo Trường Sa), trực quan hóa chấm đỏ máy chủ lừa đảo, cờ bạc lậu, icon hacker và luồng tấn công xuyên biên giới cập nhật mỗi 30 giây.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <Link
              href="/threat-map"
              className="btn-consumer-primary inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-black text-sm shadow-lg hover:-translate-y-1 active:scale-95"
            >
              <span>Mở Bản Đồ Tấn Công Mạng</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <span className="text-xs flex items-center gap-1.5 font-mono font-bold text-[var(--text-secondary)]">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Dữ liệu trực tiếp thời gian thực (Cập nhật 30s)
            </span>
          </div>
        </div>
      </section>

      {/* 5. CYBER DEFENSE PILLARS (EMERALD SECTION 40PX GRID) */}
      <section className="relative py-16 sm:py-24 px-4 sm:px-6 bg-section-emerald overflow-hidden border-b border-white/20">
        <RedMaliciousLinkProp className="hidden xl:flex absolute top-14 left-10" delay="1.4s" />
        <Padlock3DProp className="hidden xl:flex absolute bottom-14 right-10" delay="0.5s" />

        <div className="relative z-10 max-w-6xl mx-auto space-y-12">
          <div className="space-y-3 text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#BEF264] border border-[#064E3B] text-[#064E3B] text-xs font-black uppercase tracking-wider font-mono shadow-[0_3px_0_#064E3B]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>KIẾN TRÚC PHÒNG THỦ ĐA TẦNG</span>
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-white drop-shadow-[0_4px_0_#064E3B]">
              4 TRỤ CỘT GIÚP BẠN <span className="text-[#BEF264]">LUÔN AN TOÀN</span>
            </h2>
            <p className="text-sm sm:text-base text-emerald-50">
              Kết hợp đối soát mã nguồn tự động, trí tuệ nhân tạo và kho dữ liệu lừa đảo quốc tế.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-7 rounded-3xl card-consumer-hover space-y-4 flex flex-col justify-between bg-[var(--bg-surface)] text-[var(--text-primary)] border-2 border-emerald-900/15 dark:border-emerald-500/35 shadow-xl">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center pastel-card-coral border">
                  <Terminal className="h-6 w-6" strokeWidth={2} />
                </div>
                <h3 className="text-xl font-black text-[var(--text-primary)]">Bóc Tách Tên Miền &amp; Cờ Bạc Vi Phạm Pháp Luật</h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  Tự động giải phẫu cấu trúc URL: nhận diện 114+ hãng cờ bạc lậu (clzl, chanlemomo, sunwin, go88, kubet, f88zd), phát hiện các đuôi tên miền rủi ro giá rẻ và kiểm tra trang Clone nhái thương hiệu lớn.
                </p>
              </div>
              <a href="#scanner" className="text-xs font-black hover:underline inline-flex items-center gap-1 self-start pt-2 text-[#EF4444]">
                <span>Kiểm tra tên miền</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="p-7 rounded-3xl card-consumer-hover space-y-4 flex flex-col justify-between bg-[var(--bg-surface)] text-[var(--text-primary)] border-2 border-emerald-900/15 dark:border-emerald-500/35 shadow-xl">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center pastel-card-blue border">
                  <CreditCard className="h-6 w-6" strokeWidth={2} />
                </div>
                <h3 className="text-xl font-black text-[var(--text-primary)]">Đối Soát Số Tài Khoản Lừa Đảo Chuyên Sâu</h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  Kiểm tra số tài khoản thụ hưởng với hồ sơ cảnh báo Bộ Công An và NCSC. Cảnh báo các tài khoản rác thuê mượn để nhận tiền cọc nhà trọ, việc làm online và mua hàng giả mạo.
                </p>
              </div>
              <a href="#scanner" className="text-xs font-black hover:underline inline-flex items-center gap-1 self-start pt-2 text-[#0284C7] dark:text-[#38BDF8]">
                <span>Kiểm tra số tài khoản</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="p-7 rounded-3xl card-consumer-hover space-y-4 flex flex-col justify-between bg-[var(--bg-surface)] text-[var(--text-primary)] border-2 border-emerald-900/15 dark:border-emerald-500/35 shadow-xl">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center pastel-card-amber border">
                  <MessageSquare className="h-6 w-6" strokeWidth={2} />
                </div>
                <h3 className="text-xl font-black text-[var(--text-primary)]">AI Bóc Tách Bẫy Thao Túng Tâm Lý &amp; Ảnh OCR</h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  OpenAI GPT-4o-mini Vision đọc từng dòng chữ trong ảnh chụp màn hình tin nhắn SMS, hóa đơn chuyển tiền, phát hiện bẫy dọa cắt điện EVN, dọa phạt nguội CSGT hay tuyển cộng tác viên đơn hàng ảo.
                </p>
              </div>
              <a href="#scanner" className="text-xs font-black hover:underline inline-flex items-center gap-1 self-start pt-2 text-[#D97706] dark:text-[#FBBF24]">
                <span>Quét ảnh &amp; tin nhắn</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="p-7 rounded-3xl card-consumer-hover space-y-4 flex flex-col justify-between bg-[var(--bg-surface)] text-[var(--text-primary)] border-2 border-emerald-900/15 dark:border-emerald-500/35 shadow-xl">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center pastel-card-emerald border">
                  <Smartphone className="h-6 w-6" strokeWidth={2} />
                </div>
                <h3 className="text-xl font-black text-[var(--text-primary)]">Lá Chắn Số Gia Đình &amp; Quét Tệp Virus</h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  Cấu hình bảo vệ qua DNS sạch bảo vệ người lớn tuổi và trẻ nhỏ. Tính năng Quét Tệp phát hiện mã độc, Botnet C2 và đưa ra cảnh báo nguy cơ lộ dữ liệu từ các tệp Game Crack lậu.
                </p>
              </div>
              <Link href="/family-shield" className="text-xs font-black hover:underline inline-flex items-center gap-1 self-start pt-2 text-[#1F8A65] dark:text-[#34D399]">
                <span>Xem giải pháp gia đình</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. 3-STEP GUIDE FOR CITIZENS (TECHNICAL WHITE GRID 40PX) */}
      <section className="relative py-16 sm:py-20 px-4 sm:px-6 bg-section-tech border-b border-[var(--border-subtle)] overflow-hidden">
        <Terminal3DProp className="hidden xl:flex absolute top-14 left-8" delay="0.9s" />

        <div className="relative z-10 max-w-5xl mx-auto space-y-10">
          <div className="text-center space-y-3">
            <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-[#BEF264] border border-[#064E3B] text-[#064E3B] font-mono text-xs font-black uppercase shadow-[0_3px_0_#064E3B]">
              <span>HƯỚNG DẪN SỬ DỤNG NHANH</span>
            </span>
            <h2 className="text-3xl sm:text-4xl font-black uppercase text-[var(--text-primary)] drop-shadow-[0_4px_0_rgba(6,78,59,0.2)]">
              3 BƯỚC ĐƠN GIẢN <span className="bg-[#BEF264] text-[#064E3B] px-2.5 py-0.5 rounded-xl inline-block">KHÔNG MẮC BẪY</span>
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Quy tắc vàng 5 giây kiểm chứng trước khi chuyển tiền hoặc click vào link bất kỳ
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="p-7 rounded-3xl text-center space-y-3 card-consumer-hover bg-[var(--bg-surface)] border-2 border-emerald-900/10 dark:border-emerald-500/30 shadow-lg">
              <div className="w-12 h-12 rounded-full font-black text-xl flex items-center justify-center mx-auto bg-[#BEF264] text-[#064E3B] border-2 border-[#064E3B] shadow-sm">
                1
              </div>
              <h3 className="font-black text-base text-[var(--text-primary)]">Sao Chép Thông Tin</h3>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Khi nhận được tin nhắn dọa nợ tiền điện, yêu cầu chuyển khoản gấp hoặc đường link lạ, hãy nhấn giữ để sao chép nội dung hoặc STK.
              </p>
            </div>

            <div className="p-7 rounded-3xl text-center space-y-3 card-consumer-hover bg-[var(--bg-surface)] border-2 border-emerald-900/10 dark:border-emerald-500/30 shadow-lg">
              <div className="w-12 h-12 rounded-full font-black text-xl flex items-center justify-center mx-auto bg-[#1F8A65] text-white shadow-sm">
                2
              </div>
              <h3 className="font-black text-base text-[var(--text-primary)]">Dán Vào Kiểm Chứng</h3>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Mở web Phòng tránh lừa đảo, dán thông tin hoặc tải tệp/ảnh vào ô kiểm tra và hệ thống sẽ tự động kích hoạt kiểm chứng an toàn.
              </p>
            </div>

            <div className="p-7 rounded-3xl text-center space-y-3 card-consumer-hover bg-[var(--bg-surface)] border-2 border-emerald-900/10 dark:border-emerald-500/30 shadow-lg">
              <div className="w-12 h-12 rounded-full font-black text-xl flex items-center justify-center mx-auto bg-[#EF4444] text-white shadow-sm">
                3
              </div>
              <h3 className="font-black text-base text-[var(--text-primary)]">Xem Điểm &amp; Hành Động</h3>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Xanh lá = An toàn. Vàng cam = Cẩn trọng đối chiếu. Đỏ rực = Tuyệt đối dừng giao dịch, chặn số và cảnh báo cho người thân ngay!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. EMERGENCY CALLOUT (EMERALD SECTION 40PX GRID) */}
      <section className="py-16 px-4 sm:px-6 text-white bg-section-emerald border-t border-white/20">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#BEF264] border border-[#064E3B] text-[#064E3B] text-xs font-black uppercase shadow-[0_3px_0_#064E3B]">
            <HeartHandshake className="h-4 w-4" />
            <span>Chung tay xây dựng không gian mạng Việt Nam văn minh &amp; an toàn</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight leading-snug drop-shadow-[0_4px_0_#064E3B]">
            KIỂM CHỨNG TRƯỚC KHI CHUYỂN TIỀN — <span className="text-[#BEF264]">GIẢM 99% RỦI RO</span>
          </h2>
          <p className="text-sm sm:text-base text-emerald-50 max-w-2xl mx-auto font-medium">
            Hãy lan tỏa Phòng tránh lừa đảo tới gia đình, bạn bè để không ai trở thành nạn nhân tiếp theo của các bẫy lừa đảo công nghệ cao.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#scanner"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#064E3B] font-black text-sm shadow-[0_5px_0_#064E3B] hover:-translate-y-1 active:scale-95 transition-all"
            >
              <Lock className="h-4 w-4 stroke-[2.5]" />
              <span>Kiểm chứng đối soát ngay bây giờ</span>
            </a>
            <Link
              href="/advisories"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#BEF264] text-[#064E3B] border-2 border-[#064E3B] font-black text-sm shadow-[0_5px_0_#064E3B] hover:-translate-y-1 active:scale-95 transition-all"
            >
              <Eye className="h-4 w-4 stroke-[2.5]" />
              <span>Khám phá Kiểm chứng nào!</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
