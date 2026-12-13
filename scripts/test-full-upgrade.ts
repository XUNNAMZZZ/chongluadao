// scripts/test-full-upgrade.ts
import fs from 'fs/promises'
import zlib from 'zlib'
import { ILLEGAL_GAMBLING_BRANDS, CLONED_OFFICIAL_PLATFORMS, IMPERSONATED_AUTHORITIES_AND_BRANDS, classifyThreatDomain } from '../lib/brand-taxonomy'
import { getQuarantineDir } from '../lib/file-scanner'

const FONT_5X7 = { 'C':[0x0e,0x11,0x10,0x10,0x10,0x11,0x0e],'O':[0x0e,0x11,0x11,0x11,0x11,0x11,0x0e],'N':[0x11,0x19,0x15,0x13,0x11,0x11,0x11],'G':[0x0e,0x11,0x10,0x17,0x11,0x11,0x0f],'A':[0x0e,0x11,0x11,0x1f,0x11,0x11,0x11],'I':[0x0e,0x04,0x04,0x04,0x04,0x04,0x0e],' ':[0,0,0,0,0,0,0],'S':[0x0f,0x10,0x10,0x0e,0x01,0x01,0x1e],'M':[0x11,0x1b,0x15,0x15,0x11,0x11,0x11],'H':[0x11,0x11,0x11,0x1f,0x11,0x11,0x11],'P':[0x1e,0x11,0x11,0x1e,0x10,0x10,0x10],'B':[0x1e,0x11,0x11,0x1e,0x11,0x11,0x1e],'U':[0x11,0x11,0x11,0x11,0x11,0x11,0x0e],'E':[0x1f,0x10,0x10,0x1e,0x10,0x10,0x1f],'T':[0x1f,0x04,0x04,0x04,0x04,0x04,0x04],'V':[0x11,0x11,0x11,0x11,0x11,0x0a,0x04],'X':[0x11,0x11,0x0a,0x04,0x0a,0x11,0x11],'K':[0x11,0x12,0x14,0x18,0x14,0x12,0x11],'L':[0x10,0x10,0x10,0x10,0x10,0x10,0x1f],'!': [4,4,4,4,4,0,4],'5':[0x1f,0x10,0x1e,0x01,0x01,0x11,0x0e],'0':[0x0e,0x11,0x13,0x15,0x19,0x11,0x0e],'.':[0,0,0,0,0,6,6],'-':[0,0,0,0x1f,0,0,0],':':[0,4,4,0,4,4,0],'8':[0x0e,0x11,0x11,0x0e,0x11,0x11,0x0e],'9':[0x0e,0x11,0x11,0x0f,0x01,0x02,0x0c],'7':[0x1f,0x01,0x02,0x04,0x08,0x08,0x08],'6':[0x06,0x08,0x10,0x1e,0x11,0x11,0x0e] }

function crc32(buf) { let c=0xffffffff; for(let i=0;i<buf.length;i++){c^=buf[i];for(let j=0;j<8;j++)c=(c>>>1)^(c&1?0xedb88320:0)} return(c^0xffffffff)>>>0 }
function mkChunk(type, data) { const l=Buffer.alloc(4);l.writeUInt32BE(data.length,0);const t=Buffer.from(type);const cv=crc32(Buffer.concat([t,data]));const cb=Buffer.alloc(4);cb.writeUInt32BE(cv,0);return Buffer.concat([l,t,data,cb]) }
function genPng() {
  const W=400,H=160,raw=Buffer.alloc(H*(1+W*3),255)
  for(let y=0;y<H;y++) raw[y*(1+W*3)]=0
  const sp=(px,py,r,g,b)=>{if(px<0||px>=W||py<0||py>=H)return;const i=py*(1+W*3)+1+px*3;raw[i]=r;raw[i+1]=g;raw[i+2]=b}
  'EVN CAT DIEN CHUYEN TIEN KHOAN TO!'.split('').forEach((ch,ci)=>{const g=FONT_5X7[ch]||FONT_5X7[' '];for(let gy=0;gy<7;gy++)for(let gx=0;gx<5;gx++)if((g[gy]>>(4-gx))&1)for(let sy=0;sy<2;sy++)for(let sx=0;sx<2;sx++)sp(10+ci*12+gx*2+sx,8+gy*2+sy,180,20,20)})
  const ih=Buffer.alloc(13);ih.writeUInt32BE(W,0);ih.writeUInt32BE(H,4);ih[8]=8;ih[9]=2
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),mkChunk('IHDR',ih),mkChunk('IDAT',zlib.deflateSync(raw)),mkChunk('IEND',Buffer.alloc(0))]).toString('base64')
}

const BASE='http://localhost:3000'
const cases = []

async function runTests() {
  console.log('================================================================')
  console.log('DIGITAL SHIELD FULL UPGRADE SUITE')
  console.log('================================================================')

  // 1. Taxonomy
  const g=ILLEGAL_GAMBLING_BRANDS.length,c=CLONED_OFFICIAL_PLATFORMS.length,auth=IMPERSONATED_AUTHORITIES_AND_BRANDS.length
  const c1=classifyThreatDomain('sunwin-tai-xiu.vip')
  const c2=classifyThreatDomain('netflix-clonepractice.vercel.app')
  const c3=classifyThreatDomain('vneid-bocongan-capnhat.com')
  const c4=classifyThreatDomain('chanlemomo-vip88.cc')
  cases.push({name:'1. Taxonomy 300+ brands 3 groups',pass:g>=100&&c>=100&&auth>=100&&c1.group==='GAMBLING_BRAND'&&c2.group==='CLONE_PLATFORM'&&c3.group==='IMPERSONATED_AUTHORITY'&&c4.group==='GAMBLING_BRAND',detail:'Gambling='+g+',Clone='+c+',Auth='+auth+',sunwin->'+c1.group+',netflix->'+c2.group+',vneid->'+c3.group})

  // 2. OpenPhish Live
  try {
    const r=await fetch(BASE+'/api/threats/live?refresh=true&limit=50');const d=await r.json()
    const noGambling=d.impersonatedDistribution.every(x=>/sunwin|go88|kubet|casino|cờ bạc/i.test(x.brand)===false)
    const hasRealFeed = (d.syncMeta?.sources?.openphish || 0) > 0 || (d.syncMeta?.sources?.urlhaus || 0) > 0
    const distArraysOk = Array.isArray(d.gamblingDistribution) && Array.isArray(d.cloneDistribution) && Array.isArray(d.impersonatedDistribution)
    cases.push({name:'2. OpenPhish/URLhaus Live 30s sync + 3 distributions',pass:r.status===200&&d.syncMeta?.intervalSeconds===30&&hasRealFeed&&distArraysOk&&noGambling,detail:'openphish='+d.syncMeta?.sources?.openphish+',urlhaus='+d.syncMeta?.sources?.urlhaus+',interval='+d.syncMeta?.intervalSeconds+'s,noGamblingInAuth='+noGambling})
  } catch(e) { cases.push({name:'2. OpenPhish Live',pass:false,detail:String(e)}) }

  // 3. OpenAI Vision on Scam PNG
  try {
    const png=genPng()
    const r=await fetch(BASE+'/api/scan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({imageBase64:png,input:'check this image'})})
    const d=await r.json()
    cases.push({name:'3. OpenAI Vision Image Scam OCR',pass:r.status===200&&d.engine==='OPENAI_AI'&&d.inputType==='IMAGE'&&d.verdict==='DANGEROUS'&&d.riskScore>=85,detail:'Engine='+d.engine+',Verdict='+d.verdict+',Risk='+d.riskScore})
  } catch(e) { cases.push({name:'3. OpenAI Vision',pass:false,detail:String(e)}) }

  // 4A. EICAR file scan
  try {
    const eicar='X5O!P%@AP[4\\\\PZX54(P^)7CC)7}$'+'EICAR-STANDARD-ANTIVIRUS-TEST-FILE!+H*'
    const fd=new FormData();fd.set('file',new File([eicar],'eicar.txt',{type:'text/plain'}))
    const r=await fetch(BASE+'/api/scan/file',{method:'POST',body:fd});const d=await r.json()
    cases.push({name:'4A. EICAR Virus Signature + OpenAI File Lab',pass:r.status===200&&d.verdict==='DANGEROUS'&&d.engine==='OPENAI_AI'&&d.fileForensics?.quarantineDeleted===true&&d.fileForensics?.virusIndicators?.length>0,detail:'Verdict='+d.verdict+',Engine='+d.engine+',Deleted='+d.fileForensics?.quarantineDeleted+',Indicators='+d.fileForensics?.virusIndicators?.length})
  } catch(e) { cases.push({name:'4A. EICAR',pass:false,detail:String(e)}) }

  // 4B. Botnet PS1
  try {
    const ps='powershell.exe -w hidden -enc SQBFAFgA\nAsyncRAT\nhttps://discord.com/api/webhooks/999/token'
    const fd=new FormData();fd.set('file',new File([ps],'update.ps1',{type:'text/plain'}))
    const r=await fetch(BASE+'/api/scan/file',{method:'POST',body:fd});const d=await r.json()
    cases.push({name:'4B. Botnet RAT + PowerShell detection',pass:r.status===200&&d.verdict==='DANGEROUS'&&(d.fileForensics?.botnetIndicators?.length||0)>=2&&(d.fileForensics?.suspiciousCommands?.length||0)>=1&&d.fileForensics?.quarantineDeleted===true,detail:'Botnet='+d.fileForensics?.botnetIndicators?.length+',Cmd='+d.fileForensics?.suspiciousCommands?.length})
  } catch(e) { cases.push({name:'4B. Botnet',pass:false,detail:String(e)}) }

  // 4C. Spoofed PDF
  try {
    const buf=Buffer.concat([Buffer.from([0x4d,0x5a,0x90,0x00]),Buffer.from('Fake PDF EXE')])
    const fd=new FormData();fd.set('file',new File([buf],'invoice.pdf',{type:'application/pdf'}))
    const r=await fetch(BASE+'/api/scan/file',{method:'POST',body:fd});const d=await r.json()
    cases.push({name:'4C. MagicBytes spoof .pdf=MZ EXE',pass:r.status===200&&d.verdict==='DANGEROUS'&&d.fileForensics?.extensionSpoofed===true&&d.fileForensics?.quarantineDeleted===true,detail:'Verdict='+d.verdict+',Spoofed='+d.fileForensics?.extensionSpoofed})
  } catch(e) { cases.push({name:'4C. Spoof',pass:false,detail:String(e)}) }

  // 4D. Game Crack
  try {
    const buf=Buffer.concat([Buffer.from([0x4d,0x5a,0x90,0x00]),Buffer.from('FitGirl Repack Full Crack Keygen steam_api64.dll goldberg_emulator')])
    const fd=new FormData();fd.set('file',new File([buf],'GTA6_Crack_Keygen.exe',{type:'application/octet-stream'}))
    const r=await fetch(BASE+'/api/scan/file',{method:'POST',body:fd});const d=await r.json()
    cases.push({name:'4D. Game Crack / Pirated Software Warning',pass:r.status===200&&d.fileForensics?.crackWarning?.detected===true&&(d.fileForensics?.crackWarning?.dataLeakRisks?.length||0)>=3&&d.fileForensics?.quarantineDeleted===true,detail:'Detected='+d.fileForensics?.crackWarning?.detected+',Risks='+d.fileForensics?.crackWarning?.dataLeakRisks?.length})
  } catch(e) { cases.push({name:'4D. Crack',pass:false,detail:String(e)}) }

  // 4E. PHP block
  try {
    const fd=new FormData();fd.set('file',new File(['<?php system([" cmd\]); ?>'],'shell.php',{type:'text/plain'}))
 const r=await fetch(BASE+'/api/scan/file',{method:'POST',body:fd});const d=await r.json()
 cases.push({name:'4E. Anti-RCE .php web-shell blocked',pass:r.status===400&&d.code==='EXTENSION_BLOCKED',detail:'HTTP='+r.status+',Code='+d.code})
 } catch(e) { cases.push({name:'4E. .php block',pass:false,detail:String(e)}) }

 // 4F. Zero retention
 try {
 const qDir=getQuarantineDir();let rem=[]
 try { const files=await fs.readdir(qDir);rem=files.filter(f=>f.endsWith('.quarantine')) } catch {}
 cases.push({name:'4F. Zero-Retention: 0 quarantine files left',pass:rem.length===0,detail:'Remaining='+rem.length})
 } catch(e) { cases.push({name:'4F. Quarantine',pass:false,detail:String(e)}) }

 // 5. 2D Map source check
 try {
 const src=await fs.readFile('components/threat-flat-map.tsx','utf8')
 const ok=src.includes('geoMercator')&&src.includes('QĐ. Hoàng Sa (Việt Nam)')&&src.includes('QĐ. Trường Sa (Việt Nam)')&&src.includes('drawHackerIcon')&&src.includes('bulletsCount')&&src.includes('onWheel')&&src.includes('hoveredHit')
 cases.push({name:'5. 2D Flat Map: Mercator+Hoang Sa+Truong Sa+DDoS+Hover',pass:ok,detail:'geoMercator='+src.includes('geoMercator')+',HoangSa='+src.includes('QĐ. Hoàng Sa (Việt Nam)')+',TruongSa='+src.includes('QĐ. Trường Sa (Việt Nam)')+',Hacker='+src.includes('drawHackerIcon')})
 } catch(e) { cases.push({name:'5. 2D Map',pass:false,detail:String(e)}) }

 console.log('-'.repeat(66))
 for(const c of cases) { console.log((c.pass?'✅':'❌')+' '+c.name); console.log(' ↳ '+c.detail) }
 console.log('-'.repeat(66))
 const p=cases.filter(c=>c.pass).length
 console.log('\n📊 TOTAL: '+p+'/'+cases.length+' PASS')
 if(p!==cases.length) process.exit(1)
}
runTests().catch(e=>{console.error(e);process.exit(1)})
