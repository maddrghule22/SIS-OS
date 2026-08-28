const { contextBridge, ipcRenderer } = require('electron');

/**
 * SIS OS Secure Preload API
 * Context isolation: true, nodeIntegration: false
 * All communication happens over strictly validated IPC channels.
 */

const sisOSAPI = {
  isElectron: true,
  platform: process.platform,

  // Window Management
  window: {
    minimize: () => ipcRenderer.invoke('sis:window:minimize'),
    maximize: () => ipcRenderer.invoke('sis:window:maximize'),
    unmaximize: () => ipcRenderer.invoke('sis:window:unmaximize'),
    isMaximized: () => ipcRenderer.invoke('sis:window:isMaximized'),
    close: () => ipcRenderer.invoke('sis:window:close')
  },

  // Filesystem Service
  files: {
    readDir: (targetPath) => ipcRenderer.invoke('sis:fs:readDir', targetPath),
    readFile: (filePath, encoding = 'utf-8') => ipcRenderer.invoke('sis:fs:readFile', filePath, encoding),
    writeFile: (filePath, content, encoding = 'utf-8') => ipcRenderer.invoke('sis:fs:writeFile', filePath, content, encoding),
    mkdir: (dirPath) => ipcRenderer.invoke('sis:fs:mkdir', dirPath),
    rm: (targetPath, recursive = false) => ipcRenderer.invoke('sis:fs:rm', targetPath, recursive),
    rename: (oldPath, newPath) => ipcRenderer.invoke('sis:fs:rename', oldPath, newPath),
    copy: (srcPath, destPath) => ipcRenderer.invoke('sis:fs:copy', srcPath, destPath),
    stat: (targetPath) => ipcRenderer.invoke('sis:fs:stat', targetPath),
    getDrives: () => ipcRenderer.invoke('sis:fs:getDrives'),
    getUserHome: () => ipcRenderer.invoke('sis:fs:getUserHome'),
    getAppDataPath: () => ipcRenderer.invoke('sis:fs:getAppDataPath')
  },

  // System & Hardware Telemetry
  system: {
    getSystemInfo: () => ipcRenderer.invoke('sis:sys:getInfo'),
    getCpuUsage: () => ipcRenderer.invoke('sis:sys:getCpuUsage'),
    getMemoryInfo: () => ipcRenderer.invoke('sis:sys:getMemoryInfo'),
    getNetworkInfo: () => ipcRenderer.invoke('sis:sys:getNetworkInfo'),
    getStorageInfo: () => ipcRenderer.invoke('sis:sys:getStorageInfo')
  },

  // Process & Terminal Shell
  processes: {
    getProcessList: () => ipcRenderer.invoke('sis:proc:list'),
    killProcess: (pid) => ipcRenderer.invoke('sis:proc:kill', pid),
    
    // Terminal Shell Sessions
    startShell: (options = {}) => ipcRenderer.invoke('sis:shell:start', options),
    sendShellInput: (sessionId, data) => ipcRenderer.invoke('sis:shell:input', sessionId, data),
    resizeShell: (sessionId, cols, rows) => ipcRenderer.invoke('sis:shell:resize', sessionId, cols, rows),
    killShell: (sessionId) => ipcRenderer.invoke('sis:shell:kill', sessionId),
    
    // Shell Streaming Event Listeners
    onShellData: (callback) => {
      const listener = (event, { sessionId, data }) => callback(sessionId, data);
      ipcRenderer.on('sis:shell:data', listener);
      return () => ipcRenderer.removeListener('sis:shell:data', listener);
    },
    onShellExit: (callback) => {
      const listener = (event, { sessionId, exitCode }) => callback(sessionId, exitCode);
      ipcRenderer.on('sis:shell:exit', listener);
      return () => ipcRenderer.removeListener('sis:shell:exit', listener);
    }
  },

  // Persistent Settings
  settings: {
    get: (key, defaultValue = null) => ipcRenderer.invoke('sis:settings:get', key, defaultValue),
    set: (key, value) => ipcRenderer.invoke('sis:settings:set', key, value),
    getAll: () => ipcRenderer.invoke('sis:settings:getAll'),
    reset: () => ipcRenderer.invoke('sis:settings:reset')
  },

  // Native Notifications
  notifications: {
    show: (options) => ipcRenderer.invoke('sis:notify:show', options)
  }
};

contextBridge.exposeInMainWorld('sisOS', sisOSAPI);
