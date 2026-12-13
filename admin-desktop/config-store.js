const fs = require('fs')
const path = require('path')

const DEFAULT_SERVER_URL = 'http://localhost:3000'
const CONFIG_FILENAME = 'soc-admin-config.json'

/**
 * Validates and normalizes an HTTP(S) server base URL.
 * Strips trailing slashes and rejects non-HTTP(S) schemes.
 */
function normalizeServerUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    throw new Error('URL máy chủ không được để trống.')
  }
  let parsed
  try {
    parsed = new URL(rawUrl.trim())
  } catch {
    throw new Error('URL máy chủ không hợp lệ (ví dụ: http://localhost:3000 hoặc https://domain.vn).')
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Chỉ hỗ trợ giao thức http:// hoặc https://.')
  }
  return parsed.origin
}

/**
 * Loads bundled fallback secrets shipped inside the local Desktop App package.
 */
function loadBundledDefaults(baseDir = __dirname) {
  const secretPath = path.join(baseDir, 'desktop-secrets.json')
  try {
    if (fs.existsSync(secretPath)) {
      const raw = JSON.parse(fs.readFileSync(secretPath, 'utf8'))
      return {
        serverUrl: normalizeServerUrl(raw.defaultServerUrl || DEFAULT_SERVER_URL),
        desktopToken: typeof raw.desktopToken === 'string' ? raw.desktopToken.trim() : '',
      }
    }
  } catch {
    // Fall back to defaults if bundled file is absent or malformed
  }
  return {
    serverUrl: DEFAULT_SERVER_URL,
    desktopToken: '',
  }
}

/**
 * Loads persisted user config from Electron userData, merged with bundled defaults
 * and optional environment variable overrides.
 */
function loadConfig(userDataDir, baseDir = __dirname) {
  const defaults = loadBundledDefaults(baseDir)
  let saved = {}

  if (userDataDir) {
    const configPath = path.join(userDataDir, CONFIG_FILENAME)
    try {
      if (fs.existsSync(configPath)) {
        saved = JSON.parse(fs.readFileSync(configPath, 'utf8'))
      }
    } catch {
      saved = {}
    }
  }

  const envUrl = process.env.ADMIN_SERVER_URL
  const envToken = process.env.ADMIN_DESKTOP_TOKEN

  const serverUrl = normalizeServerUrl(envUrl || saved.serverUrl || defaults.serverUrl)
  const desktopToken = (envToken || saved.desktopToken || defaults.desktopToken || '').trim()

  return { serverUrl, desktopToken }
}

/**
 * Persists validated config to Electron userData directory.
 */
function saveConfig(userDataDir, input) {
  const serverUrl = normalizeServerUrl(input.serverUrl)
  const desktopToken = typeof input.desktopToken === 'string' ? input.desktopToken.trim() : ''
  if (!desktopToken) {
    throw new Error('Mã khóa Desktop Token không được để trống.')
  }

  fs.mkdirSync(userDataDir, { recursive: true })
  const configPath = path.join(userDataDir, CONFIG_FILENAME)
  const payload = { serverUrl, desktopToken, updatedAt: new Date().toISOString() }
  fs.writeFileSync(configPath, JSON.stringify(payload, null, 2), 'utf8')
  return { serverUrl, desktopToken }
}

module.exports = {
  DEFAULT_SERVER_URL,
  CONFIG_FILENAME,
  normalizeServerUrl,
  loadBundledDefaults,
  loadConfig,
  saveConfig,
}
