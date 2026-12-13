'use client'

import { useRef, useEffect, useState, useMemo, useCallback } from 'react'
import { geoMercator, geoPath, geoGraticule10 } from 'd3-geo'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import type { FeatureCollection, Geometry } from 'geojson'
import worldCountries110m from 'world-atlas/countries-110m.json'
import { ZoomIn, ZoomOut, Compass, Globe2, Server, ShieldAlert, Crosshair, Move } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export interface ThreatMapNode {
  id: string
  indicator: string
  tld?: string | null
  targetedBrand?: string | null
  threatGroup?: 'GAMBLING_BRAND' | 'CLONE_PLATFORM' | 'IMPERSONATED_AUTHORITY'
  sourceFeed?: string
  status?: string
  sourceCountry?: string | null
  sourceCoords?: { lat: number; lng: number } | null
  targetProvince?: string | null
  targetCoords?: { lat: number; lng: number } | null
  serverIp?: string | null
  asn?: string | null
  attackType?: 'PHISHING' | 'GAMBLING' | 'MALWARE_C2' | 'DDOS_BOTNET' | 'CLONE_SCAM'
  ddosRps?: number
  detectedAt?: string
}

interface ThreatFlatMapProps {
  threats: ThreatMapNode[]
  onSelectThreat?: (threat: ThreatMapNode) => void
}

interface ProjectedServerHit {
  x: number
  y: number
  node: ThreatMapNode
}

// Sovereign Islands & Archipelagos of Vietnam (Hoàng Sa & Trường Sa — Lãnh thổ thiêng liêng không thể tách rời của Việt Nam)
const HOANG_SA_ISLANDS: Array<{ name: string; lng: number; lat: number }> = [
  { name: 'Đảo Phú Lâm', lng: 112.33, lat: 16.83 },
  { name: 'Đảo Hoàng Sa', lng: 111.6, lat: 16.53 },
  { name: 'Đảo Tri Tôn', lng: 111.2, lat: 15.78 },
  { name: 'Đảo Linh Côn', lng: 112.73, lat: 16.67 },
  { name: 'Đá Bắc', lng: 111.5, lat: 17.1 },
  { name: 'Cụm Lưỡi Liềm', lng: 111.75, lat: 16.45 },
]

const TRUONG_SA_ISLANDS: Array<{ name: string; lng: number; lat: number }> = [
  { name: 'Đảo Trường Sa Lớn', lng: 111.92, lat: 8.64 },
  { name: 'Đảo Song Tử Tây', lng: 114.33, lat: 11.43 },
  { name: 'Đảo Sinh Tồn', lng: 114.33, lat: 9.88 },
  { name: 'Đảo Nam Yết', lng: 114.36, lat: 10.18 },
  { name: 'Đảo Sơn Ca', lng: 114.48, lat: 10.38 },
  { name: 'Đảo Phan Vinh', lng: 114.69, lat: 8.97 },
  { name: 'Đảo An Bang', lng: 112.9, lat: 7.89 },
  { name: 'Đá Tây', lng: 112.21, lat: 8.86 },
  { name: 'Đá Tiên Nữ', lng: 116.55, lat: 8.85 },
]

const VIETNAM_COASTAL_ISLANDS: Array<{ name: string; lng: number; lat: number }> = [
  { name: 'Đảo Phú Quốc', lng: 103.98, lat: 10.22 },
  { name: 'Côn Đảo', lng: 106.6, lat: 8.68 },
  { name: 'Đảo Bạch Long Vĩ', lng: 107.73, lat: 20.13 },
  { name: 'Đảo Lý Sơn', lng: 109.12, lat: 15.38 },
]

// Global & Vietnam Defense Target Cities (Mục tiêu và Điểm phòng thủ toàn cầu)
export const GLOBAL_AND_VN_DEFENSE_TARGETS = [
  // Việt Nam
  { name: 'Thủ đô Hà Nội', country: 'Việt Nam', lng: 105.8542, lat: 21.0285, isVietnam: true, isCapital: true },
  { name: 'TP.HCM', country: 'Việt Nam', lng: 106.6297, lat: 10.8231, isVietnam: true, isCapital: false },
  { name: 'Đà Nẵng', country: 'Việt Nam', lng: 108.2068, lat: 16.0471, isVietnam: true, isCapital: false },
  { name: 'Hải Phòng', country: 'Việt Nam', lng: 106.6881, lat: 20.8449, isVietnam: true, isCapital: false },
  { name: 'Cần Thơ', country: 'Việt Nam', lng: 105.7469, lat: 10.0452, isVietnam: true, isCapital: false },
  // Quốc tế (Global Tech, Financial & Defense Hubs)
  { name: 'New York', country: 'Mỹ', lng: -74.006, lat: 40.7128, isVietnam: false, isCapital: false },
  { name: 'Silicon Valley', country: 'Mỹ', lng: -122.4194, lat: 37.7749, isVietnam: false, isCapital: false },
  { name: 'London', country: 'Anh', lng: -0.1278, lat: 51.5074, isVietnam: false, isCapital: false },
  { name: 'Frankfurt', country: 'Đức', lng: 8.6821, lat: 50.1109, isVietnam: false, isCapital: false },
  { name: 'Tokyo', country: 'Nhật Bản', lng: 139.6917, lat: 35.6895, isVietnam: false, isCapital: false },
  { name: 'Seoul', country: 'Hàn Quốc', lng: 126.978, lat: 37.5665, isVietnam: false, isCapital: false },
  { name: 'Singapore', country: 'Singapore', lng: 103.8198, lat: 1.3521, isVietnam: false, isCapital: false },
  { name: 'Sydney', country: 'Úc', lng: 151.2093, lat: -33.8688, isVietnam: false, isCapital: false },
  { name: 'Paris', country: 'Pháp', lng: 2.3522, lat: 48.8566, isVietnam: false, isCapital: false },
]

const WORLD_COUNTRY_LABELS: Array<{ name: string; lng: number; lat: number; minZoom: number; isVietnam?: boolean }> = [
  { name: 'VIỆT NAM', lng: 106.1, lat: 16.2, minZoom: 1, isVietnam: true },
  { name: 'TRUNG QUỐC', lng: 104.1, lat: 35.5, minZoom: 1 },
  { name: 'LÀO', lng: 102.5, lat: 19.5, minZoom: 1.8 },
  { name: 'CAMPUCHIA', lng: 104.9, lat: 12.7, minZoom: 1.6 },
  { name: 'THÁI LAN', lng: 101.0, lat: 15.5, minZoom: 1.3 },
  { name: 'MYANMAR', lng: 96.5, lat: 21.0, minZoom: 1.4 },
  { name: 'PHILIPPINES', lng: 122.0, lat: 12.5, minZoom: 1.2 },
  { name: 'MALAYSIA', lng: 109.5, lat: 3.5, minZoom: 1.6 },
  { name: 'SINGAPORE', lng: 103.8, lat: 1.35, minZoom: 2.0 },
  { name: 'INDONESIA', lng: 115.0, lat: -2.2, minZoom: 1 },
  { name: 'NHẬT BẢN', lng: 138.2, lat: 36.5, minZoom: 1 },
  { name: 'HÀN QUỐC', lng: 127.8, lat: 36.2, minZoom: 1.4 },
  { name: 'ẤN ĐỘ', lng: 78.9, lat: 21.5, minZoom: 1 },
  { name: 'NGA', lng: 92.0, lat: 60.0, minZoom: 1 },
  { name: 'ĐỨC', lng: 10.4, lat: 51.1, minZoom: 1.4 },
  { name: 'PHÁP', lng: 2.2, lat: 46.5, minZoom: 1.4 },
  { name: 'ANH', lng: -2.0, lat: 54.0, minZoom: 1.5 },
  { name: 'ÚC', lng: 134.0, lat: -25.0, minZoom: 1 },
  { name: 'HOA KỲ', lng: -98.5, lat: 39.5, minZoom: 1 },
  { name: 'CANADA', lng: -106.0, lat: 56.0, minZoom: 1 },
  { name: 'BRAZIL', lng: -52.0, lat: -10.0, minZoom: 1 },
]

// 2D Relief Topographic Mountain Ridges (Dãy núi nổi & nếp nhăn địa hình như ảnh 2)
const MOUNTAIN_RELIEF_RIDGES = [
  // Himalaya & Tibetan Plateau
  { start: [76.0, 35.0], end: [95.0, 28.5], label: 'Himalayas' },
  { start: [78.0, 31.0], end: [90.0, 32.0], label: 'Tibet' },
  // Dãy Trường Sơn & Hoàng Liên Sơn (Việt Nam)
  { start: [103.5, 22.4], end: [105.8, 20.8], label: 'Hoàng Liên Sơn' },
  { start: [106.2, 18.5], end: [108.5, 14.2], label: 'Dãy Trường Sơn' },
  // Rocky Mountains (Bắc Mỹ)
  { start: [-124.0, 54.0], end: [-106.0, 36.0], label: 'Rockies' },
  // Andes Mountains (Nam Mỹ)
  { start: [-74.0, 10.0], end: [-68.0, -50.0], label: 'Andes' },
  // Alps (Châu Âu)
  { start: [6.0, 45.0], end: [14.0, 47.0], label: 'Alps' },
  // Great Dividing Range (Úc)
  { start: [145.0, -18.0], end: [149.0, -36.0], label: 'Great Dividing' },
]

const MIN_ZOOM = 1.0
const MAX_ZOOM = 9.0
const CANVAS_W = 1120
const CANVAS_H = 580

function drawHackerIcon(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)

  // Tactical badge background
  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)'
  ctx.strokeStyle = '#F59E0B'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.arc(0, 0, 10, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  // Hacker hood silhouette
  ctx.fillStyle = '#F8FAFC'
  ctx.beginPath()
  ctx.moveTo(-6, 5.5)
  ctx.quadraticCurveTo(-6.5, -2.8, 0, -6.8)
  ctx.quadraticCurveTo(6.5, -2.8, 6, 5.5)
  ctx.closePath()
  ctx.fill()

  // Inner shadow face void
  ctx.fillStyle = '#090D16'
  ctx.beginPath()
  ctx.arc(0, -0.5, 3.8, 0, Math.PI * 2)
  ctx.fill()

  // Glowing cyber visor
  ctx.fillStyle = '#EF4444'
  ctx.fillRect(-2.5, -1.3, 1.9, 1.2)
  ctx.fillRect(0.6, -1.3, 1.9, 1.2)

  // Laptop bar
  ctx.fillStyle = '#FACC15'
  ctx.fillRect(-4.5, 4.2, 9, 1.8)

  ctx.restore()
}

function getGroupLabelVi(group?: ThreatMapNode['threatGroup']): { text: string; colorClass: string } {
  if (group === 'GAMBLING_BRAND') {
    return { text: 'Thương hiệu cờ bạc vi phạm pháp luật', colorClass: 'bg-red-600/25 text-red-300 border-red-500/50' }
  }
  if (group === 'CLONE_PLATFORM') {
    return { text: 'Clone web chính thống', colorClass: 'bg-purple-600/25 text-purple-300 border-purple-500/50' }
  }
  return { text: 'Giả mạo thương hiệu & cơ quan', colorClass: 'bg-amber-600/25 text-amber-300 border-amber-500/50' }
}

export function ThreatFlatMap({ threats, onSelectThreat }: ThreatFlatMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Centered comfortably on Eurasia & Pacific / Vietnam while supporting global view
  const [zoom, setZoom] = useState<number>(2.0)
  const [pan, setPan] = useState<[number, number]>([-260, -35])
  const [hoveredHit, setHoveredHit] = useState<{
    node: ThreatMapNode
    screenX: number
    screenY: number
  } | null>(null)

  const isDraggingRef = useRef(false)
  const dragStartRef = useRef<[number, number]>([0, 0])
  const panStartRef = useRef<[number, number]>([0, 0])
  const projectedServersRef = useRef<ProjectedServerHit[]>([])
  const tickRef = useRef(0)
  const animRef = useRef<number | null>(null)

  // Decode world countries GeoJSON once
  const countriesGeo = useMemo(() => {
    const topo = worldCountries110m as unknown as Topology<{ countries: GeometryCollection }>
    return feature(topo, topo.objects.countries) as FeatureCollection<Geometry>
  }, [])

  // Active nodes derived strictly from real scanned / ingested threats with resolved GeoIP coordinates
  const activeNodes = useMemo<ThreatMapNode[]>(() => {
    if (threats && threats.length > 0) {
      return threats.filter((t) => t.sourceCoords).slice(0, 45)
    }
    return []
  }, [threats])

  const clampPan = useCallback((nextPan: [number, number], z: number): [number, number] => {
    const maxOffsetX = CANVAS_W * z * 0.75
    const maxOffsetY = CANVAS_H * z * 0.7
    return [
      Math.max(-maxOffsetX, Math.min(maxOffsetX, nextPan[0])),
      Math.max(-maxOffsetY, Math.min(maxOffsetY, nextPan[1])),
    ]
  }, [])

  // Non-passive mouse wheel zoom centered on cursor
  useEffect(() => {
    const el = canvasRef.current
    if (!el) return

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const rect = el.getBoundingClientRect()
      const relX = ((e.clientX - rect.left) / rect.width) * CANVAS_W - CANVAS_W / 2
      const relY = ((e.clientY - rect.top) / rect.height) * CANVAS_H - CANVAS_H / 2

      setZoom((prevZoom) => {
        const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18
        const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number((prevZoom * factor).toFixed(3))))
        const ratio = nextZoom / prevZoom
        setPan((prevPan) =>
          clampPan(
            [
              relX - (relX - prevPan[0]) * ratio,
              relY - (relY - prevPan[1]) * ratio,
            ],
            nextZoom
          )
        )
        return nextZoom
      })
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [clampPan])

  const renderFlatTopographicMap = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    tickRef.current += 1
    const tick = tickRef.current

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H)

    // Setup Flat 2D Mercator Projection
    const baseScale = 168 * zoom
    const projection = geoMercator()
      .center([25, 18])
      .scale(baseScale)
      .translate([CANVAS_W / 2 + pan[0], CANVAS_H / 2 + pan[1]])

    const pathGenerator = geoPath(projection, ctx)

    // 1. DEEP OCEAN TEAL / CYAN BATHYMETRY GRADIENT (Chuẩn 2D nổi địa hình như Ảnh 2)
    const oceanGrad = ctx.createRadialGradient(
      CANVAS_W / 2 + pan[0] * 0.35,
      CANVAS_H / 2 + pan[1] * 0.35,
      40 * zoom,
      CANVAS_W / 2 + pan[0] * 0.35,
      CANVAS_H / 2 + pan[1] * 0.35,
      CANVAS_W * 0.9 * Math.max(1, zoom * 0.7)
    )
    oceanGrad.addColorStop(0, '#154E5B') // Luminous shallow ocean
    oceanGrad.addColorStop(0.35, '#0E3D48') // Vibrant oceanic teal
    oceanGrad.addColorStop(0.75, '#0A2B33') // Deep bathymetric sea
    oceanGrad.addColorStop(1, '#051A20') // Abyssal edge
    ctx.fillStyle = oceanGrad
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)

    // 2. Continental Shelf Glow & Bathymetry Contours around East Sea / Pacific
    const eastSeaCenter = projection([112.5, 13.5])
    if (eastSeaCenter) {
      ctx.save()
      const shelfGrad = ctx.createRadialGradient(
        eastSeaCenter[0],
        eastSeaCenter[1],
        10 * zoom,
        eastSeaCenter[0],
        eastSeaCenter[1],
        120 * zoom
      )
      shelfGrad.addColorStop(0, 'rgba(21, 128, 148, 0.28)')
      shelfGrad.addColorStop(0.5, 'rgba(14, 80, 95, 0.16)')
      shelfGrad.addColorStop(1, 'rgba(10, 43, 51, 0)')
      ctx.fillStyle = shelfGrad
      ctx.beginPath()
      ctx.arc(eastSeaCenter[0], eastSeaCenter[1], 120 * zoom, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    // 3. Subtle Latitude / Longitude Graticule Grid
    ctx.save()
    ctx.strokeStyle = 'rgba(78, 195, 218, 0.08)'
    ctx.lineWidth = 0.65
    ctx.beginPath()
    pathGenerator(geoGraticule10())
    ctx.stroke()
    ctx.restore()

    // 4. DRAW 2D RAISED RELIEF CONTINENTS (Lục địa 2D nổi địa hình như ảnh 2)
    // Pass 1: Physical Drop Shadow underneath landmasses for 3D raised tactile look
    ctx.save()
    ctx.shadowColor = 'rgba(0, 16, 22, 0.68)'
    ctx.shadowBlur = 10
    ctx.shadowOffsetY = 5
    ctx.shadowOffsetX = 1

    for (const countryFeature of countriesGeo.features) {
      ctx.beginPath()
      pathGenerator(countryFeature)
      ctx.fillStyle = '#08252C'
      ctx.fill()
    }
    ctx.restore()

    // Pass 2: Base Relief Elevation Surface Fill
    // Palette: Greenland snow-white, deserts warm sand, plains sage-green, mountains terra-cotta
    for (const countryFeature of countriesGeo.features) {
      const countryId = String(countryFeature.id)
      const isVietnamMainland = countryId === '704'
      const isGreenland = countryId === '304' // Greenland ice cap
      const isAustralia = countryId === '036'
      const isEgyptOrArabia = ['818', '682'].includes(countryId)

      ctx.save()
      ctx.beginPath()
      pathGenerator(countryFeature)

      if (isVietnamMainland) {
        // Vietnam: Rich vibrant emerald green relief with glowing sovereign border
        const vnGrad = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H)
        vnGrad.addColorStop(0, '#065F46')
        vnGrad.addColorStop(0.5, '#059669')
        vnGrad.addColorStop(1, '#10B981')
        ctx.fillStyle = vnGrad
        ctx.fill()
        ctx.strokeStyle = '#34D399'
        ctx.lineWidth = Math.max(1.4, 0.95 * Math.sqrt(zoom))
        ctx.stroke()
      } else if (isGreenland) {
        // Greenland: Crisp polar white dome standing out against teal ocean (như ảnh 2)
        const iceGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H)
        iceGrad.addColorStop(0, '#FFFFFF')
        iceGrad.addColorStop(0.8, '#F1F5F9')
        iceGrad.addColorStop(1, '#E2E8F0')
        ctx.fillStyle = iceGrad
        ctx.fill()
        ctx.strokeStyle = '#CBD5E1'
        ctx.lineWidth = 0.8
        ctx.stroke()
      } else if (isAustralia || isEgyptOrArabia) {
        // Desert regions: Warm terracotta / sand ochre (như sa mạc Úc và Sahara trong ảnh 2)
        const desertGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H)
        desertGrad.addColorStop(0, '#D4B28C')
        desertGrad.addColorStop(0.6, '#C29B72')
        desertGrad.addColorStop(1, '#9E7650')
        ctx.fillStyle = desertGrad
        ctx.fill()
        ctx.strokeStyle = 'rgba(138, 98, 62, 0.45)'
        ctx.lineWidth = 0.75
        ctx.stroke()
      } else {
        // General Continents: Tactile sage-green relief with warm highland undertones
        const landGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H)
        landGrad.addColorStop(0, '#47705C')
        landGrad.addColorStop(0.4, '#58826D')
        landGrad.addColorStop(0.8, '#6B8E7B')
        landGrad.addColorStop(1, '#4A6F5C')
        ctx.fillStyle = landGrad
        ctx.fill()
        ctx.strokeStyle = 'rgba(148, 175, 162, 0.38)'
        ctx.lineWidth = 0.75
        ctx.stroke()
      }
      ctx.restore()
    }

    // 5. TOPOGRAPHIC MOUNTAIN RIDGES (Gân đồi núi đất son / sườn bóng đổ như ảnh 2)
    ctx.save()
    for (const ridge of MOUNTAIN_RELIEF_RIDGES) {
      const p1 = projection(ridge.start as [number, number])
      const p2 = projection(ridge.end as [number, number])
      if (!p1 || !p2) continue

      // Dark mountain shadow on south slope
      ctx.strokeStyle = 'rgba(68, 42, 32, 0.45)'
      ctx.lineWidth = Math.max(1.8, 1.2 * zoom)
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(p1[0], p1[1] + 1.5)
      ctx.lineTo(p2[0], p2[1] + 1.5)
      ctx.stroke()

      // Bright mountain crest highlight on north slope
      ctx.strokeStyle = 'rgba(235, 214, 185, 0.65)'
      ctx.lineWidth = Math.max(1.0, 0.75 * zoom)
      ctx.beginPath()
      ctx.moveTo(p1[0], p1[1] - 0.5)
      ctx.lineTo(p2[0], p2[1] - 0.5)
      ctx.stroke()
    }
    ctx.restore()

    // 6. FULL VIETNAM SOVEREIGNTY: Quần đảo Hoàng Sa, Quần đảo Trường Sa & Các đảo ven bờ
    // 6A. Coastal islands (Phú Quốc, Côn Đảo, Bạch Long Vĩ, Lý Sơn)
    for (const isl of VIETNAM_COASTAL_ISLANDS) {
      const pt = projection([isl.lng, isl.lat])
      if (!pt) continue
      ctx.save()
      ctx.fillStyle = '#10B981'
      ctx.strokeStyle = '#6EE7B7'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.arc(pt[0], pt[1], Math.max(2.2, 1.6 * Math.sqrt(zoom)), 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      if (zoom >= 2.8) {
        ctx.font = '600 9px sans-serif'
        ctx.fillStyle = '#D1FAE5'
        ctx.fillText(isl.name, pt[0] + 5, pt[1] + 3)
      }
      ctx.restore()
    }

    // 6B. Quần đảo Hoàng Sa (TP. Đà Nẵng — Việt Nam)
    const hoangSaCenter = projection([112.0, 16.5])
    if (hoangSaCenter) {
      ctx.save()
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.75)'
      ctx.fillStyle = 'rgba(16, 185, 129, 0.16)'
      ctx.lineWidth = 1.2
      ctx.setLineDash([4, 3])
      ctx.beginPath()
      ctx.ellipse(hoangSaCenter[0], hoangSaCenter[1], Math.max(12, 6.8 * zoom), Math.max(8.5, 5 * zoom), 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.setLineDash([])

      for (const island of HOANG_SA_ISLANDS) {
        const p = projection([island.lng, island.lat])
        if (!p) continue
        ctx.fillStyle = '#34D399'
        ctx.beginPath()
        ctx.arc(p[0], p[1], Math.max(2, 1.25 * Math.sqrt(zoom)), 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.font = `bold ${Math.min(12.5, Math.max(9, 7.8 + zoom * 0.75))}px sans-serif`
      ctx.fillStyle = '#A7F3D0'
      ctx.textAlign = 'left'
      ctx.fillText('★ QĐ. Hoàng Sa (Việt Nam)', hoangSaCenter[0] + Math.max(12, 6 * zoom), hoangSaCenter[1] + 2)
      ctx.restore()
    }

    // 6C. Quần đảo Trường Sa (Tỉnh Khánh Hòa — Việt Nam)
    const truongSaCenter = projection([114.0, 9.8])
    if (truongSaCenter) {
      ctx.save()
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.75)'
      ctx.fillStyle = 'rgba(16, 185, 129, 0.16)'
      ctx.lineWidth = 1.2
      ctx.setLineDash([4, 3])
      ctx.beginPath()
      ctx.ellipse(truongSaCenter[0], truongSaCenter[1], Math.max(17, 11 * zoom), Math.max(12, 7.5 * zoom), -0.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.setLineDash([])

      for (const island of TRUONG_SA_ISLANDS) {
        const p = projection([island.lng, island.lat])
        if (!p) continue
        ctx.fillStyle = '#34D399'
        ctx.beginPath()
        ctx.arc(p[0], p[1], Math.max(2, 1.25 * Math.sqrt(zoom)), 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.font = `bold ${Math.min(12.5, Math.max(9, 7.8 + zoom * 0.75))}px sans-serif`
      ctx.fillStyle = '#A7F3D0'
      ctx.textAlign = 'left'
      ctx.fillText('★ QĐ. Trường Sa (Việt Nam)', truongSaCenter[0] + Math.max(15, 8 * zoom), truongSaCenter[1] + 4)
      ctx.restore()
    }

    // East Sea label
    const bienDongPt = projection([111.5, 13.5])
    if (bienDongPt && zoom >= 1.4) {
      ctx.save()
      ctx.font = `italic bold ${Math.min(13, Math.max(9, 8 + zoom))}px sans-serif`
      ctx.fillStyle = 'rgba(147, 222, 245, 0.75)'
      ctx.textAlign = 'center'
      ctx.fillText('BIỂN ĐÔNG', bienDongPt[0], bienDongPt[1])
      ctx.restore()
    }

    // 7. Country Labels
    for (const c of WORLD_COUNTRY_LABELS) {
      if (zoom < c.minZoom) continue
      const pt = projection([c.lng, c.lat])
      if (!pt) continue
      if (pt[0] < -40 || pt[0] > CANVAS_W + 40 || pt[1] < -20 || pt[1] > CANVAS_H + 20) continue
      ctx.save()
      ctx.textAlign = 'center'
      if (c.isVietnam) {
        ctx.font = `900 ${Math.min(14.5, Math.max(10.5, 9 + zoom * 0.95))}px sans-serif`
        ctx.fillStyle = '#ECFDF5'
        ctx.shadowColor = '#059669'
        ctx.shadowBlur = 6
      } else {
        ctx.font = `700 ${Math.min(11, Math.max(8, 7.2 + zoom * 0.45))}px sans-serif`
        ctx.fillStyle = 'rgba(241, 245, 249, 0.72)'
      }
      ctx.fillText(c.name, pt[0], pt[1])
      ctx.restore()
    }

    // 8. DEFENSE TARGETS (Mục tiêu Việt Nam & Mục tiêu toàn cầu)
    for (const target of GLOBAL_AND_VN_DEFENSE_TARGETS) {
      const pt = projection([target.lng, target.lat])
      if (!pt) continue
      ctx.save()

      if (target.isCapital) {
        // Hà Nội (Thủ đô) — Golden Star Pulse
        ctx.fillStyle = '#F59E0B'
        ctx.strokeStyle = '#FEF08A'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.arc(pt[0], pt[1], 4.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()

        ctx.font = 'bold 9.5px sans-serif'
        ctx.fillStyle = '#FEF08A'
        ctx.textAlign = 'right'
        ctx.fillText(target.name, pt[0] - 6, pt[1] + 3)
      } else if (target.isVietnam) {
        // Other Vietnam cities — Vibrant Emerald/Cyan Target
        ctx.fillStyle = '#10B981'
        ctx.beginPath()
        ctx.arc(pt[0], pt[1], 3.2, 0, Math.PI * 2)
        ctx.fill()

        if (zoom >= 2.0) {
          ctx.font = 'bold 9px sans-serif'
          ctx.fillStyle = '#A7F3D0'
          ctx.textAlign = 'right'
          ctx.fillText(target.name, pt[0] - 5, pt[1] + 3)
        }
      } else {
        // Global cities (New York, Silicon Valley, London, Frankfurt, Tokyo, Singapore...)
        ctx.fillStyle = '#38BDF8'
        ctx.strokeStyle = '#BAE6FD'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(pt[0], pt[1], 3.0, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()

        if (zoom >= 1.6) {
          ctx.font = '600 8.5px sans-serif'
          ctx.fillStyle = '#E0F2FE'
          ctx.textAlign = 'left'
          ctx.fillText(target.name, pt[0] + 5, pt[1] + 3)
        }
      }
      ctx.restore()
    }

    // 9. ELEGANT GLOWING ATTACK ARC LINES & SLOW PROJECTILE TRACERS (Đạn bay chậm, không gây rối mắt)
    const nextProjectedHits: ProjectedServerHit[] = []

    for (let i = 0; i < activeNodes.length; i++) {
      const node = activeNodes[i]
      if (!node.sourceCoords) continue

      const src = projection([node.sourceCoords.lng, node.sourceCoords.lat])
      if (!src) continue

      nextProjectedHits.push({ x: src[0], y: src[1], node })

      // Only draw ballistic attack arc & comet when node has a genuine target coordinate
      if (!node.targetCoords) continue
      const tgt = projection([node.targetCoords.lng, node.targetCoords.lat])
      if (!tgt) continue

      // Quadratic Bezier elevated ballistic curve
      const midX = (src[0] + tgt[0]) / 2
      const midY = (src[1] + tgt[1]) / 2
      const distPx = Math.hypot(tgt[0] - src[0], tgt[1] - src[1])
      const ctrlX = midX
      const ctrlY = midY - Math.min(120, distPx * 0.22)

      // 9A. Smooth Glowing Guide Line (Thanh thoát, dịu mắt)
      ctx.save()
      ctx.strokeStyle =
        node.threatGroup === 'GAMBLING_BRAND'
          ? 'rgba(239, 68, 68, 0.26)'
          : node.threatGroup === 'CLONE_PLATFORM'
          ? 'rgba(168, 85, 247, 0.26)'
          : 'rgba(245, 158, 11, 0.26)'
      ctx.lineWidth = 1.1
      ctx.setLineDash([4, 4])
      ctx.beginPath()
      ctx.moveTo(src[0], src[1])
      ctx.quadraticCurveTo(ctrlX, ctrlY, tgt[0], tgt[1])
      ctx.stroke()
      ctx.restore()

      // 9B. Slow, Graceful Single Glowing Attack Comet Pulse (Tốc độ chậm hơn 4-5 lần để không gây rối mắt)
      const bulletsCount = 1
      for (let b = 0; b < bulletsCount; b++) {
        const speed = 0.0055 + (i % 3) * 0.001
        const t = (tick * speed + i * 0.16 + b) % 1
        const tTail = Math.max(0, t - 0.12)

        // Head position
        const bx = (1 - t) * (1 - t) * src[0] + 2 * (1 - t) * t * ctrlX + t * t * tgt[0]
        const by = (1 - t) * (1 - t) * src[1] + 2 * (1 - t) * t * ctrlY + t * t * tgt[1]

        // Tail position
        const tx = (1 - tTail) * (1 - tTail) * src[0] + 2 * (1 - tTail) * tTail * ctrlX + tTail * tTail * tgt[0]
        const ty = (1 - tTail) * (1 - tTail) * src[1] + 2 * (1 - tTail) * tTail * ctrlY + tTail * tTail * tgt[1]

        ctx.save()
        const cometGrad = ctx.createLinearGradient(tx, ty, bx, by)
        cometGrad.addColorStop(0, 'rgba(255, 255, 255, 0)')
        cometGrad.addColorStop(0.65, node.threatGroup === 'GAMBLING_BRAND' ? 'rgba(239, 68, 68, 0.65)' : 'rgba(251, 191, 36, 0.65)')
        cometGrad.addColorStop(1, '#FFFBEB')

        ctx.strokeStyle = cometGrad
        ctx.lineWidth = 2.0
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(bx, by)
        ctx.stroke()

        // Glowing soft comet head
        ctx.fillStyle = '#FEF08A'
        ctx.shadowColor = '#F59E0B'
        ctx.shadowBlur = 6
        ctx.beginPath()
        ctx.arc(bx, by, 2.0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
    }

    // 10. RED DOTS (Scam / Gambling Servers) & HACKER ORIGINS
    // Smooth breathing pulse (slower, gentle 60 ticks pulse)
    const pulsePhase = (tick % 60) / 60
    const pulseRadius = 5 + pulsePhase * 10
    const pulseAlpha = Math.max(0, 0.55 - pulsePhase * 0.55)

    nextProjectedHits.forEach((hit, idx) => {
      const isHovered = hoveredHit?.node.id === hit.node.id

      ctx.save()
      // Outer breathing radar pulse
      ctx.strokeStyle = `rgba(239, 68, 68, ${pulseAlpha})`
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.arc(hit.x, hit.y, isHovered ? pulseRadius + 6 : pulseRadius, 0, Math.PI * 2)
      ctx.stroke()

      // Soft glow aura
      ctx.fillStyle = isHovered ? 'rgba(239, 68, 68, 0.45)' : 'rgba(239, 68, 68, 0.22)'
      ctx.beginPath()
      ctx.arc(hit.x, hit.y, isHovered ? 10 : 7, 0, Math.PI * 2)
      ctx.fill()

      // Solid red server dot
      ctx.fillStyle = isHovered ? '#FCA5A5' : '#EF4444'
      ctx.strokeStyle = '#FFFFFF'
      ctx.lineWidth = isHovered ? 1.8 : 1.1
      ctx.beginPath()
      ctx.arc(hit.x, hit.y, isHovered ? 5.5 : 4.0, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.restore()

      // Hacker icon at key botnet/C2 hubs
      const isHackerOrigin =
        hit.node.attackType === 'DDOS_BOTNET' ||
        hit.node.attackType === 'MALWARE_C2' ||
        idx % 3 === 0

      if (isHackerOrigin && idx < 12) {
        drawHackerIcon(ctx, hit.x - 12, hit.y - 12, isHovered ? 0.95 : 0.82)
      }
    })

    projectedServersRef.current = nextProjectedHits
  }, [countriesGeo, activeNodes, zoom, pan, hoveredHit])

  // Continuous 60fps animation loop
  useEffect(() => {
    const animate = () => {
      renderFlatTopographicMap()
      animRef.current = requestAnimationFrame(animate)
    }
    animRef.current = requestAnimationFrame(animate)
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current)
    }
  }, [renderFlatTopographicMap])

  const getCanvasCoords = (clientX: number, clientY: number): { cx: number; cy: number; relLeft: number; relTop: number } | null => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    return {
      cx: ((clientX - rect.left) / rect.width) * CANVAS_W,
      cy: ((clientY - rect.top) / rect.height) * CANVAS_H,
      relLeft: clientX - rect.left,
      relTop: clientY - rect.top,
    }
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = true
    dragStartRef.current = [e.clientX, e.clientY]
    panStartRef.current = [...pan]
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getCanvasCoords(e.clientX, e.clientY)
    if (!coords) return

    if (isDraggingRef.current) {
      const canvas = canvasRef.current
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      const scaleX = CANVAS_W / rect.width
      const scaleY = CANVAS_H / rect.height
      const dx = (e.clientX - dragStartRef.current[0]) * scaleX
      const dy = (e.clientY - dragStartRef.current[1]) * scaleY
      setPan(clampPan([panStartRef.current[0] + dx, panStartRef.current[1] + dy], zoom))
      setHoveredHit(null)
      return
    }

    // Hit-test red server dots
    let best: ProjectedServerHit | null = null
    let bestDist = 14
    for (const item of projectedServersRef.current) {
      const d = Math.hypot(coords.cx - item.x, coords.cy - item.y)
      if (d < bestDist) {
        bestDist = d
        best = item
      }
    }

    if (best) {
      setHoveredHit({
        node: best.node,
        screenX: coords.relLeft,
        screenY: coords.relTop,
      })
    } else if (hoveredHit) {
      setHoveredHit(null)
    }
  }

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const movedDist = Math.hypot(e.clientX - dragStartRef.current[0], e.clientY - dragStartRef.current[1])
    isDraggingRef.current = false
    if (movedDist < 5 && hoveredHit && onSelectThreat) {
      onSelectThreat(hoveredHit.node)
    }
  }

  const adjustZoom = (multiplier: number) => {
    setZoom((prev) => {
      const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number((prev * multiplier).toFixed(2))))
      setPan((prevPan) => clampPan([prevPan[0] * (next / prev), prevPan[1] * (next / prev)], next))
      return next
    })
  }

  const focusVietnamAndEastSea = () => {
    setZoom(3.8)
    setPan([-840, -30])
  }

  const focusGlobalMap = () => {
    setZoom(1.08)
    setPan([15, 25])
  }

  const focusAsiaEurope = () => {
    setZoom(2.0)
    setPan([-260, -35])
  }

  return (
    <div ref={containerRef} className="rounded-2xl border border-border bg-card shadow-xl overflow-hidden">
      {/* Top Map Control Bar */}
      <div className="p-4 sm:p-5 border-b border-border flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 bg-muted/30">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-red-600/15 text-[#DC2626] flex items-center justify-center shrink-0">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-foreground flex items-center gap-2 flex-wrap">
              <span>Bản Đồ Nổi Địa Hình 2D Giám Sát Tấn Công Mạng Toàn Cầu &amp; Việt Nam</span>
              <Badge className="bg-emerald-600 text-white font-mono text-[10px] px-2 py-0.5">
                2D RELIEF SOC
              </Badge>
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Địa hình 2D nổi theo độ cao thực tế; tia tấn công chuyển động êm dịu theo dõi máy chủ cờ bạc, lừa đảo xuyên biên giới
            </p>
          </div>
        </div>

        {/* Pan & Zoom Presets */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => adjustZoom(1.3)}
            className="h-8 px-2.5 text-xs font-semibold gap-1"
            title="Phóng to bản đồ (Zoom In)"
          >
            <ZoomIn className="h-3.5 w-3.5 text-emerald-600" />
            <span>Zoom +</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => adjustZoom(1 / 1.3)}
            className="h-8 px-2.5 text-xs font-semibold gap-1"
            title="Thu nhỏ bản đồ (Zoom Out)"
          >
            <ZoomOut className="h-3.5 w-3.5 text-amber-600" />
            <span>Zoom -</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={focusVietnamAndEastSea}
            className="h-8 px-3 text-xs font-bold gap-1.5 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 bg-emerald-50/60 dark:bg-emerald-950/30"
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>Việt Nam (Hoàng Sa - Trường Sa)</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={focusAsiaEurope}
            className="h-8 px-2.5 text-xs font-semibold"
          >
            Châu Á - Âu
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={focusGlobalMap}
            className="h-8 px-2.5 text-xs font-semibold gap-1"
          >
            <Globe2 className="h-3.5 w-3.5" />
            <span>Toàn Cầu</span>
          </Button>
        </div>
      </div>

      {/* Topographic 2D Relief Viewport */}
      <div className="relative w-full aspect-[16/9] min-h-[430px] max-h-[600px] bg-[#0A2B33] select-none overflow-hidden">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={() => {
            isDraggingRef.current = false
            setHoveredHit(null)
          }}
          className={
            hoveredHit
              ? 'w-full h-full cursor-pointer'
              : 'w-full h-full cursor-grab active:cursor-grabbing'
          }
        />

        {/* Empty State Overlay when first live scan is loading */}
        {activeNodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
            <div className="px-5 py-3 rounded-2xl bg-slate-950/85 border border-emerald-500/40 text-xs sm:text-sm font-semibold text-emerald-300 shadow-xl backdrop-blur-md">
              Đang nạp dữ liệu quét thật từ OpenPhish &amp; URLhaus…
            </div>
          </div>
        )}

        {/* Zoom Level HUD Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/85 border border-slate-800 text-[11px] font-mono text-slate-200 pointer-events-none shadow-md">
          <Move className="h-3.5 w-3.5 text-sky-400" />
          <span>Độ phóng đại: <strong>{zoom.toFixed(1)}x</strong></span>
          <span className="text-slate-600">|</span>
          <span className="text-emerald-400 font-semibold">{activeNodes.length} Máy chủ trinh sát</span>
        </div>

        {/* Hover Tooltip on Red Server Dots */}
        {hoveredHit && (
          <div
            className="absolute z-30 w-72 sm:w-80 p-3.5 rounded-xl bg-slate-950/95 border border-red-500/60 text-slate-100 shadow-2xl pointer-events-none space-y-2 backdrop-blur-md"
            style={{
              left: Math.min(Math.max(12, hoveredHit.screenX + 16), 620),
              top: Math.max(12, hoveredHit.screenY - 90),
            }}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping shrink-0" />
                <code className="font-mono text-xs font-extrabold text-red-400 truncate">
                  {hoveredHit.node.indicator}
                </code>
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-950 text-red-300 border border-red-800 shrink-0">
                {hoveredHit.node.sourceFeed || 'LIVE'}
              </span>
            </div>

            <div className="space-y-1 text-[11px]">
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Địa chỉ IP máy chủ:</span>
                <code className="font-mono font-bold text-amber-300">
                  {hoveredHit.node.serverIp || '—'}
                </code>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Vị trí đặt Server:</span>
                <span className="font-semibold text-slate-200 text-right truncate">
                  {hoveredHit.node.sourceCountry || 'Chưa xác định'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Mạng / ASN:</span>
                <span className="font-mono text-[10px] text-sky-300 truncate max-w-[175px]">
                  {hoveredHit.node.asn || '—'}
                </span>
              </div>
              {hoveredHit.node.targetProvince && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Khu vực ảnh hưởng:</span>
                  <span className="font-bold text-emerald-400 text-right truncate max-w-[175px]">
                    {hoveredHit.node.targetProvince}
                  </span>
                </div>
              )}
              {typeof hoveredHit.node.ddosRps === 'number' && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Lưu lượng DDoS:</span>
                  <span className="font-mono font-bold text-yellow-300">
                    {hoveredHit.node.ddosRps.toLocaleString('vi-VN')} req/s
                  </span>
                </div>
              )}
            </div>

            <div className="pt-1 flex items-center justify-between gap-2">
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                  getGroupLabelVi(hoveredHit.node.threatGroup).colorClass
                }`}
              >
                {getGroupLabelVi(hoveredHit.node.threatGroup).text}
              </span>
              <span className="text-[10px] text-slate-400 italic">Click để xem chứng cứ</span>
            </div>
          </div>
        )}

        {/* Map Visual Legend (Bottom Left) */}
        <div className="absolute bottom-3 left-3 p-3 rounded-xl bg-slate-950/90 backdrop-blur-md border border-slate-800 text-[11px] space-y-1.5 shadow-xl pointer-events-none">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500 border border-white shadow-sm shadow-red-500/70 shrink-0" />
            <span className="text-slate-200 font-medium">Chấm đỏ: Máy chủ lừa đảo / cờ bạc / phát tán mã độc</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-sky-400 border border-white shrink-0" />
            <span className="text-sky-200 font-medium">Chấm xanh: Mục tiêu toàn cầu &amp; Việt Nam</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-1 rounded-full bg-gradient-to-r from-yellow-500/20 via-yellow-400 to-yellow-200 shrink-0" />
            <span className="text-yellow-300 font-medium">Tia sáng êm dịu: Luồng dữ liệu tấn công xuyên biên giới</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500 border border-emerald-200 shrink-0" />
            <span className="text-emerald-300 font-semibold">Chủ quyền Việt Nam (Quần đảo Hoàng Sa &amp; Trường Sa)</span>
          </div>
        </div>
      </div>

      {/* Bottom Status Telemetry Bar */}
      <div className="px-4 py-3 bg-muted/30 border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Server className="h-4 w-4 text-[#DC2626] shrink-0" />
          <span>
            Bản đồ 2D nổi địa hình giám sát mạng lưới máy chủ độc hại toàn cầu đối soát thời gian thực từ OpenPhish &amp; URLhaus.
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <ShieldAlert className="h-3.5 w-3.5 text-emerald-600" />
          <span className="font-mono text-[11px] font-semibold text-foreground">
            LÃNH THỔ &amp; CHỦ QUYỀN SỐ TOÀN VẸN
          </span>
        </div>
      </div>
    </div>
  )
}
