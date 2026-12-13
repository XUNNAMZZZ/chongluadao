import { ThreatMapClient } from '@/components/threat-map-client'
import { Map } from 'lucide-react'
import { CodeLogProp, RedMaliciousLinkProp } from '@/components/cyber-floating-props'

export const metadata = {
  title: 'Bản Đồ Địa Hình Giám Sát Tấn Công Mạng | Phòng tránh lừa đảo',
  description:
    'Bản đồ thế giới hình phẳng dạng địa hình theo dõi trực tiếp máy chủ lừa đảo, cờ bạc mạng, luồng DDoS và nguồn cấp OpenPhish mỗi 30 giây.',
}

export default function ThreatMapPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Emerald Hero Banner for Threat Map */}
      <section className="relative py-12 sm:py-16 px-4 sm:px-6 bg-section-emerald overflow-hidden border-b border-white/20">
        <CodeLogProp className="hidden 2xl:flex absolute top-8 left-10" delay="0.3s" />
        <RedMaliciousLinkProp className="hidden 2xl:flex absolute bottom-8 right-10" delay="1.4s" />

        <div className="relative z-10 max-w-6xl mx-auto space-y-3 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#BEF264] border-2 border-[#064E3B] text-xs font-mono font-black text-[#064E3B] uppercase shadow-[0_3px_0_#064E3B]">
            <Map className="h-4 w-4" />
            <span>TRUNG TÂM GIÁM SÁT ĐỊA HÌNH THỜI GIAN THỰC (30s AUTO-SYNC)</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white uppercase tracking-tight drop-shadow-[0_5px_0_#064E3B]">
            Bản Đồ Địa Hình <span className="text-[#BEF264]">Cảnh Báo Tấn Công Mạng</span>
          </h1>
          <p className="text-white/95 text-sm sm:text-base max-w-3xl leading-relaxed font-medium">
            Bản đồ phẳng 2D nổi địa hình toàn cầu khẳng định chủ quyền lãnh thổ Việt Nam (bao gồm Quần đảo Hoàng Sa và Quần đảo Trường Sa), hiển thị trực quan tọa độ máy chủ cờ bạc/lừa đảo, các điểm phát động tấn công mạng và luồng đạn DDoS cập nhật tự động mỗi 30 giây từ OpenPhish &amp; URLhaus.
          </p>
        </div>
      </section>

      {/* Main Content on Technical Grid */}
      <section className="flex-1 py-10 px-4 sm:px-6 bg-section-tech">
        <div className="max-w-7xl mx-auto">
          <ThreatMapClient />
        </div>
      </section>
    </div>
  )
}
