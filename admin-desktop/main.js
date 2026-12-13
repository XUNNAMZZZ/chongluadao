const { app, BrowserWindow, Menu, ipcMain, session, shell, dialog } = require('electron')
const path = require('path')
const { loadConfig, saveConfig, normalizeServerUrl } = require('./config-store')

const SESSION_PARTITION = 'persist:soc-admin'
const DESKTOP_CLIENT_ID = 'DigitalShield-AdminDesktop/1.0'
const WINDOW_TITLE = 'Lá Chắn Số — Trung Tâm Quản Trị SOC'

let mainWindow = null
let activeConfig = null
let currentOrigin = ''
let lastLoadError = ''

/**
 * Configures Chromium's network layer for the isolated admin session so every
 * navigation, RSC flight request, and fetch call to the configured server origin
 * automatically carries the cryptographic desktop client token.
 */
function installAuthHeaderInterceptor(adminSession) {
  adminSession.webRequest.onBeforeSendHeaders((details, callback) => {
    try {
      const reqOrigin = new URL(details.url).origin
      if (currentOrigin && reqOrigin === currentOrigin && activeConfig?.desktopToken) {
        details.requestHeaders['x-admin-desktop-token'] = activeConfig.desktopToken
        details.requestHeaders['x-admin-desktop-client'] = DESKTOP_CLIENT_ID
      }
    } catch {
      // Ignore non-standard URLs such as file:// or devtools://
    }
    callback({ requestHeaders: details.requestHeaders })
  })
}

function getTargetUrl(subPath = '/admin') {
  return `${activeConfig.serverUrl}${subPath}`
}

async function loadAdminRoute(subPath = '/admin') {
  if (!mainWindow || mainWindow.isDestroyed()) return
  lastLoadError = ''
  try {
    await mainWindow.loadURL(getTargetUrl(subPath))
  } catch (err) {
    lastLoadError = err?.message || 'Không thể kết nối đến máy chủ quản trị.'
    await loadOfflineScreen(lastLoadError)
  }
}

async function loadSettingsScreen() {
  if (!mainWindow || mainWindow.isDestroyed()) return
  await mainWindow.loadFile(path.join(__dirname, 'ui', 'settings.html'))
}

async function loadOfflineScreen(errorMessage) {
  if (!mainWindow || mainWindow.isDestroyed()) return
  const query = {
    serverUrl: activeConfig.serverUrl,
    reason: errorMessage || lastLoadError || 'Máy chủ chưa khởi động hoặc không phản hồi.',
  }
  await mainWindow.loadFile(path.join(__dirname, 'ui', 'offline.html'), { query })
}

async function clearSessionAndLogout() {
  const adminSession = session.fromPartition(SESSION_PARTITION)
  await adminSession.clearStorageData({ storages: ['cookies', 'localstorage', 'sessionstorage'] })
  await loadAdminRoute('/admin/login')
}

function buildAppMenu() {
  const template = [
    {
      label: 'Hệ thống SOC',
      submenu: [
        {
          label: 'Tổng quan Dashboard',
          accelerator: 'CmdOrCtrl+H',
          click: () => loadAdminRoute('/admin'),
        },
        {
          label: 'Màn hình Đăng nhập',
          click: () => loadAdminRoute('/admin/login'),
        },
        { type: 'separator' },
        {
          label: 'Cài đặt Server & Token...',
          accelerator: 'CmdOrCtrl+,',
          click: () => loadSettingsScreen(),
        },
        {
          label: 'Mở Trang Web Công Khai (Trình duyệt ngoài)',
          click: () => shell.openExternal(activeConfig.serverUrl),
        },
        { type: 'separator' },
        {
          label: 'Xóa phiên & Đăng xuất cưỡng bức',
          click: async () => {
            const { response } = await dialog.showMessageBox(mainWindow, {
              type: 'question',
              buttons: ['Đăng xuất', 'Hủy'],
              defaultId: 0,
              cancelId: 1,
              title: 'Xác nhận đăng xuất',
              message: 'Xóa toàn bộ cookie phiên làm việc và quay lại màn hình đăng nhập?',
            })
            if (response === 0) {
              await clearSessionAndLogout()
            }
          },
        },
        { type: 'separator' },
        { label: 'Thoát ứng dụng', role: 'quit' },
      ],
    },
    {
      label: 'Chỉnh sửa',
      submenu: [
        { label: 'Hoàn tác', role: 'undo' },
        { label: 'Làm lại', role: 'redo' },
        { type: 'separator' },
        { label: 'Cắt', role: 'cut' },
        { label: 'Sao chép', role: 'copy' },
        { label: 'Dán', role: 'paste' },
        { label: 'Chọn tất cả', role: 'selectAll' },
      ],
    },
    {
      label: 'Hiển thị',
      submenu: [
        { label: 'Tải lại trang', role: 'reload' },
        { label: 'Tải lại bỏ qua cache', role: 'forceReload' },
        { type: 'separator' },
        { label: 'Thu nhỏ', role: 'zoomOut' },
        { label: 'Phóng to', role: 'zoomIn' },
        { label: 'Kích thước mặc định', role: 'resetZoom' },
        { type: 'separator' },
        { label: 'Toàn màn hình', role: 'togglefullscreen' },
      ],
    },
  ]

  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}

function registerIpcHandlers() {
  ipcMain.handle('soc:get-config', () => ({
    serverUrl: activeConfig.serverUrl,
    desktopToken: activeConfig.desktopToken,
  }))

  ipcMain.handle('soc:save-config', (_event, payload) => {
    const saved = saveConfig(app.getPath('userData'), payload)
    activeConfig = saved
    currentOrigin = normalizeServerUrl(saved.serverUrl)
    return { ok: true, config: saved }
  })

  ipcMain.handle('soc:test-connection', async (_event, payload) => {
    const serverUrl = normalizeServerUrl(payload.serverUrl)
    const token = typeof payload.desktopToken === 'string' ? payload.desktopToken.trim() : ''
    if (!token) {
      return { ok: false, message: 'Vui lòng nhập Desktop Token.' }
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 7000)
    try {
      const res = await fetch(`${serverUrl}/api/admin/auth/me`, {
        method: 'GET',
        headers: {
          'x-admin-desktop-token': token,
          'x-admin-desktop-client': DESKTOP_CLIENT_ID,
        },
        signal: controller.signal,
      })

      if (res.status === 403) {
        return {
          ok: false,
          message: 'Máy chủ từ chối (HTTP 403): Desktop Token không khớp với ADMIN_DESKTOP_TOKEN trên server.',
        }
      }
      if (res.status === 401 || res.status === 200) {
        return {
          ok: true,
          message: 'Kết nối máy chủ thành công & Desktop Token hợp lệ!',
        }
      }
      return {
        ok: false,
        message: `Máy chủ phản hồi mã trạng thái bất thường: HTTP ${res.status}.`,
      }
    } catch (err) {
      const msg = err?.name === 'AbortError'
        ? 'Quá thời gian kết nối (7 giây).'
        : `Không thể kết nối tới ${serverUrl}. Hãy chắc chắn máy chủ đang chạy.`
      return { ok: false, message: msg }
    } finally {
      clearTimeout(timeoutId)
    }
  })

  ipcMain.handle('soc:open-dashboard', async () => {
    await loadAdminRoute('/admin')
    return { ok: true }
  })

  ipcMain.handle('soc:open-settings', async () => {
    await loadSettingsScreen()
    return { ok: true }
  })
}

function createMainWindow() {
  const adminSession = session.fromPartition(SESSION_PARTITION)
  installAuthHeaderInterceptor(adminSession)

  mainWindow = new BrowserWindow({
    width: 1380,
    height: 860,
    minWidth: 1024,
    minHeight: 680,
    title: WINDOW_TITLE,
    backgroundColor: '#1A1F2E',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    autoHideMenuBar: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      partition: SESSION_PARTITION,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      devTools: !app.isPackaged,
    },
  })

  // Open external links / target="_blank" safely in system default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url)
    }
    return { action: 'deny' }
  })

  // Keep top-level navigation confined to the configured server origin or local UI files
  mainWindow.webContents.on('will-navigate', (event, targetUrl) => {
    if (targetUrl.startsWith('file://')) return
    try {
      const parsed = new URL(targetUrl)
      if (parsed.origin !== currentOrigin) {
        event.preventDefault()
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
          shell.openExternal(targetUrl)
        }
      }
    } catch {
      event.preventDefault()
    }
  })

  // Gracefully display offline/connection error screen if server is unreachable
  mainWindow.webContents.on('did-fail-load', (_event, errorCode, errorDescription, validatedURL, isMainFrame) => {
    if (!isMainFrame || errorCode === -3) return // -3 is ERR_ABORTED (normal redirect)
    if (validatedURL.startsWith('file://')) return
    lastLoadError = `${errorDescription} (Mã lỗi ${errorCode})`
    loadOfflineScreen(lastLoadError)
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  loadAdminRoute('/admin')
}

// Enforce single instance on Windows
const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.focus()
    }
  })

  app.whenReady().then(() => {
    activeConfig = loadConfig(app.getPath('userData'), __dirname)
    currentOrigin = normalizeServerUrl(activeConfig.serverUrl)
    registerIpcHandlers()
    buildAppMenu()
    createMainWindow()

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow()
      }
    })
  })

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit()
    }
  })
}
