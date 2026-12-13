const { contextBridge, ipcRenderer } = require('electron')

/**
 * Minimal hardened IPC bridge used strictly by local Desktop App UI screens
 * (settings.html and offline.html). Remote server pages do not rely on Node APIs.
 */
contextBridge.exposeInMainWorld('socDesktop', {
  getConfig: () => ipcRenderer.invoke('soc:get-config'),
  saveConfig: (payload) => ipcRenderer.invoke('soc:save-config', payload),
  testConnection: (payload) => ipcRenderer.invoke('soc:test-connection', payload),
  openDashboard: () => ipcRenderer.invoke('soc:open-dashboard'),
  openSettings: () => ipcRenderer.invoke('soc:open-settings'),
})
