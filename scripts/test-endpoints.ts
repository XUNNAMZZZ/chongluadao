// scripts/test-endpoints.ts
interface ThreatItem {
  indicator?: string
  url?: string
  sourceFeed?: string
}

async function runLiveTests() {
  console.log('====================================================')
  console.log('🧪 RUNNING DIGITAL SHIELD LIVE ENDPOINTS VERIFICATION')
  console.log('====================================================\n')

  const baseUrl = 'http://localhost:3000'

  // Test 1: clzl.app scan
  console.log('[Test 1] Scanning gambling domain https://clzl.app ...')
  try {
    const res1 = await fetch(`${baseUrl}/api/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input: 'https://clzl.app' }),
    })
    const data1 = await res1.json()
    console.log(`  -> Status: ${res1.status}`)
    console.log(`  -> Verdict: ${data1.verdict} | Risk: ${data1.riskScore} | Category: ${data1.scamCategory}`)
    console.log(`  -> Headline: ${data1.simpleSummary?.headline}`)
    console.log(`  -> Has Criteria: ${Array.isArray(data1.criteria) && data1.criteria.length > 0}`)
    const pass1 = data1.verdict === 'DANGEROUS' && data1.scamCategory === 'GAMBLING_FRAUD'
    console.log(`  => RESULT 1: ${pass1 ? '✅ PASS' : '❌ FAIL'}\n`)
  } catch (e) {
    console.error('  => Test 1 Error:', e)
  }

  // Test 2: EVN Fake Authority SMS Message
  console.log('[Test 2] Scanning EVN Cut-off Threat SMS ...')
  try {
    const evnMsg = 'Kính gửi Quý khách hàng, Điện lực EVN thông báo tài khoản KH826491 sắp bị ngừng cấp điện trong 2h tới do chưa thanh toán tiền điện. Yêu cầu chuyển khoản gấp vào STK Vietcombank 9988776655 để tránh cắt điện.'
    const res2 = await fetch(`${baseUrl}/api/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input: evnMsg }),
    })
    const data2 = await res2.json()
    console.log(`  -> Status: ${res2.status}`)
    console.log(`  -> Verdict: ${data2.verdict} | Risk: ${data2.riskScore} | Category: ${data2.scamCategory}`)
    console.log(`  -> InputType: ${data2.inputType || data2.technicalDetails?.inputType}`)
    console.log(`  -> Headline: ${data2.simpleSummary?.headline}`)
    const pass2 = data2.verdict === 'DANGEROUS' && data2.scamCategory === 'FAKE_AUTHORITY' && data2.inputType === 'MESSAGE_TEXT'
    console.log(`  => RESULT 2: ${pass2 ? '✅ PASS' : '❌ FAIL'}\n`)
  } catch (e) {
    console.error('  => Test 2 Error:', e)
  }

  // Test 3: Sandbox Proxy
  console.log('[Test 3] Testing Sandbox Proxy for https://chinhphu.vn ...')
  try {
    const res3 = await fetch(`${baseUrl}/api/sandbox/proxy?url=${encodeURIComponent('https://chinhphu.vn')}`)
    const html3 = await res3.text()
    const hasBase = html3.includes('<base href=')
    const xFrameHeader = res3.headers.get('x-frame-options')
    const cspHeader = res3.headers.get('content-security-policy')
    console.log(`  -> Status: ${res3.status} | Content Length: ${html3.length}`)
    console.log(`  -> Base Tag Injected: ${hasBase} | X-Frame-Options: ${xFrameHeader} | CSP: ${cspHeader}`)
    const pass3 = res3.status === 200 && hasBase && xFrameHeader !== 'DENY'
    console.log(`  => RESULT 3: ${pass3 ? '✅ PASS' : '❌ FAIL'}\n`)
  } catch (e) {
    console.error('  => Test 3 Error:', e)
  }

  // Test 4: Live Threats Endpoint
  console.log('[Test 4] Testing Live Threats Ingestion (/api/threats/live?refresh=true) ...')
  try {
    const res4 = await fetch(`${baseUrl}/api/threats/live?refresh=true`)
    const data4 = await res4.json()
    console.log(`  -> Status: ${res4.status}`)
    console.log(`  -> Total Threats: ${data4.threats?.length} | TLD Distributions: ${data4.tldDistribution?.length} items`)
    const allowedFeeds = new Set(['OPENPHISH', 'URLHAUS', 'USER_SCAN'])
    const allFeedsValid =
      Array.isArray(data4.threats) &&
      data4.threats.length > 0 &&
      data4.threats.every((t: ThreatItem) => Boolean(t.sourceFeed && allowedFeeds.has(t.sourceFeed)))
    const sampleIndicators = data4.threats?.slice(0, 5).map((t: ThreatItem) => t.indicator).join(', ')
    console.log(`  -> Sample Indicators: ${sampleIndicators}`)
    console.log(`  -> All feeds genuine (OPENPHISH/URLHAUS/USER_SCAN): ${allFeedsValid}`)
    const pass4 = res4.status === 200 && data4.threats?.length > 0 && allFeedsValid
    console.log(`  => RESULT 4: ${pass4 ? '✅ PASS' : '❌ FAIL'}\n`)
  } catch (e) {
    console.error('  => Test 4 Error:', e)
  }

  console.log('====================================================')
  console.log('🏁 LIVE VERIFICATION COMPLETE')
  console.log('====================================================')
}

runLiveTests().catch(console.error)
