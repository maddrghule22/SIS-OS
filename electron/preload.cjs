const { contextBridge, ipcRenderer } = require('electron');

/**
 * Controlled Preload Bridge
 * Only exposes explicitly registered typed APIs to window.sisOS.
 * Arbitrary IPC messaging is strictly blocked.
 */

contextBridge.exposeInMainWorld('sisOS', {
  system: {
    getInfo: () => ipcRenderer.invoke('system:get-info'),
    getMemory: () => ipcRenderer.invoke('system:get-memory'),
    getCpu: () => ipcRenderer.invoke('system:get-cpu')
  },

  files: {
    getHomeDirectory: () => ipcRenderer.invoke('files:get-home-directory'),
    getDesktopDirectory: () => ipcRenderer.invoke('files:get-desktop-directory'),
    getDocumentsDirectory: () => ipcRenderer.invoke('files:get-documents-directory'),
    getDrives: () => ipcRenderer.invoke('files:get-drives'),
    readDirectory: (targetPath) => ipcRenderer.invoke('files:read-directory', targetPath),
    getFileInfo: (targetPath) => ipcRenderer.invoke('files:get-info', targetPath),
    readFile: (targetPath, encoding) => ipcRenderer.invoke('files:read-file', targetPath, encoding),
    writeFile: (targetPath, content, encoding) => ipcRenderer.invoke('files:write-file', targetPath, content, encoding),
    createDirectory: (targetPath) => ipcRenderer.invoke('files:create-directory', targetPath),
    rename: (oldPath, newPath) => ipcRenderer.invoke('files:rename', oldPath, newPath),
    delete: (targetPath, recursive) => ipcRenderer.invoke('files:delete', targetPath, recursive)
  },

  processes: {
    list: () => ipcRenderer.invoke('processes:list'),
    get: (pid) => ipcRenderer.invoke('processes:get', pid),
    kill: (pid) => ipcRenderer.invoke('processes:kill', pid)
  },

  settings: {
    getAll: () => ipcRenderer.invoke('settings:get-all'),
    get: (key) => ipcRenderer.invoke('settings:get', key),
    set: (key, value) => ipcRenderer.invoke('settings:set', key, value),
    reset: () => ipcRenderer.invoke('settings:reset')
  },

  session: {
    get: () => ipcRenderer.invoke('session:get'),
    lock: () => ipcRenderer.invoke('session:lock'),
    unlock: () => ipcRenderer.invoke('session:unlock')
  },

  storage: {
    listVolumes: () => ipcRenderer.invoke('storage:list-volumes'),
    getVolumeInfo: (mountPoint) => ipcRenderer.invoke('storage:get-volume-info', mountPoint)
  },

  power: {
    lock: () => ipcRenderer.invoke('power:lock'),
    sleep: () => ipcRenderer.invoke('power:sleep'),
    restart: () => ipcRenderer.invoke('power:restart'),
    shutdown: () => ipcRenderer.invoke('power:shutdown')
  },

  diagnostics: {
    get: () => ipcRenderer.invoke('diagnostics:get'),
    checkPermission: (appId, permission) => ipcRenderer.invoke('security:check-permission', { appId, permission }),
    getResourceSnapshot: () => ipcRenderer.invoke('resources:get-snapshot')
  },

  windows: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    unmaximize: () => ipcRenderer.invoke('window:unmaximize'),
    isMaximized: () => ipcRenderer.invoke('window:is-maximized'),
    close: () => ipcRenderer.invoke('window:close')
  },

  notifications: {
    show: (options) => ipcRenderer.invoke('notifications:show', options)
  },

  clipboard: {
    readText: () => ipcRenderer.invoke('clipboard:read-text'),
    writeText: (text) => ipcRenderer.invoke('clipboard:write-text', text),
    readHTML: () => ipcRenderer.invoke('clipboard:read-html'),
    writeHTML: (html) => ipcRenderer.invoke('clipboard:write-html', html),
    clear: () => ipcRenderer.invoke('clipboard:clear'),
    getHistory: () => ipcRenderer.invoke('clipboard:get-history'),
    deleteHistoryItem: (id) => ipcRenderer.invoke('clipboard:delete-history-item', id),
    clearHistory: () => ipcRenderer.invoke('clipboard:clear-history'),
    setHistoryEnabled: (enabled) => ipcRenderer.invoke('clipboard:set-history-enabled', enabled)
  },

  hotkeys: {
    getBindings: () => ipcRenderer.invoke('hotkeys:get-bindings'),
    checkConflict: (accelerator) => ipcRenderer.invoke('hotkeys:check-conflict', accelerator),
    onTriggered: (callback) => {
      const handler = (event, data) => callback(data);
      ipcRenderer.on('hotkey:triggered', handler);
      return () => ipcRenderer.removeListener('hotkey:triggered', handler);
    }
  }
});
