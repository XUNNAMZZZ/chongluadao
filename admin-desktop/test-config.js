const assert = require('assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { normalizeServerUrl, loadConfig, saveConfig } = require('./config-store')

function runTests() {
  // 1. URL normalization happy paths
  assert.strictEqual(normalizeServerUrl('http://localhost:3000/'), 'http://localhost:3000')
  assert.strictEqual(normalizeServerUrl('https://soc.example.vn/admin/login'), 'https://soc.example.vn')

  // 2. Reject dangerous / invalid schemes
  assert.throws(() => normalizeServerUrl('javascript:alert(1)'))
  assert.throws(() => normalizeServerUrl('file:///C:/Windows'))
  assert.throws(() => normalizeServerUrl(''))

  // 3. Load bundled defaults
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'soc-admin-test-'))
  try {
    const initial = loadConfig(tmpDir, __dirname)
    assert.strictEqual(initial.serverUrl, 'http://localhost:3000')
    assert.ok(initial.desktopToken.length >= 32, 'Expected bundled desktopToken')

    // 4. Save & reload custom config
    saveConfig(tmpDir, { serverUrl: 'https://admin.lachanso.vn/', desktopToken: 'custom-secret-token-123456' })
    const reloaded = loadConfig(tmpDir, __dirname)
    assert.strictEqual(reloaded.serverUrl, 'https://admin.lachanso.vn')
    assert.strictEqual(reloaded.desktopToken, 'custom-secret-token-123456')

    // 5. Reject empty token on save
    assert.throws(() => saveConfig(tmpDir, { serverUrl: 'https://admin.lachanso.vn', desktopToken: '   ' }))
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }

  console.log('ALL CONFIG-STORE UNIT TESTS PASSED (5/5)')
}

runTests()
