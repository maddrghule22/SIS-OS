import { eventBus } from './eventBus.js';
import { appRegistry } from './appRegistry.js';
import { notificationService } from './notificationService.js';
import { settingsService } from './settingsService.js';

class ApplicationManager {
  constructor() {
    this.desktopStoreRef = null;
  }

  bindStore(desktopStore) {
    this.desktopStoreRef = desktopStore;
  }

  async launch(appId, props = {}) {
    const appDef = appRegistry.getById(appId);
    if (!appDef) {
      notificationService.notify({
        title: 'Launch Error',
        message: `Application "${appId}" is not registered.`,
        type: 'error'
      });
      return { success: false, error: 'APP_NOT_FOUND' };
    }

    if (this.desktopStoreRef) {
      this.desktopStoreRef.openWindow(appId, props);
      eventBus.emit('application:opened', { appId, title: appDef.name });
      return { success: true };
    }

    return { success: false, error: 'STORE_UNBOUND' };
  }

  close(windowId, appId) {
    if (this.desktopStoreRef) {
      this.desktopStoreRef.closeWindow(windowId);
      eventBus.emit('application:closed', { windowId, appId });
    }
  }

  handleCrash(appId, error) {
    eventBus.emit('application:crashed', { appId, error: error?.message });
    notificationService.notify({
      title: 'Application Crash Isolated',
      message: `${appId} experienced an unhandled error and was recovered.`,
      type: 'error'
    });
  }

  async runStartupApps() {
    const startupList = await settingsService.get('startupApps', ['fileManager']);
    if (Array.isArray(startupList)) {
      for (const appId of startupList) {
        this.launch(appId);
      }
    }
  }
}

export const applicationManager = new ApplicationManager();
export default applicationManager;
