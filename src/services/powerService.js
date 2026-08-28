import { eventBus } from './eventBus.js';

export const powerService = {
  async lock() {
    eventBus.emit('system:sleep', { action: 'lock' });
    if (typeof window !== 'undefined' && window.sisOS?.power?.lock) {
      return await window.sisOS.power.lock();
    }
    return { success: true };
  },

  async sleep() {
    eventBus.emit('system:sleep', { action: 'sleep' });
    if (typeof window !== 'undefined' && window.sisOS?.power?.sleep) {
      return await window.sisOS.power.sleep();
    }
    return { success: true };
  },

  async restart() {
    eventBus.emit('system:restart');
    if (typeof window !== 'undefined' && window.sisOS?.power?.restart) {
      return await window.sisOS.power.restart();
    }
    if (typeof window !== 'undefined') window.location.reload();
    return { success: true };
  },

  async shutdown() {
    eventBus.emit('system:shutdown');
    if (typeof window !== 'undefined' && window.sisOS?.power?.shutdown) {
      return await window.sisOS.power.shutdown();
    }
    if (typeof window !== 'undefined') window.close();
    return { success: true };
  }
};

export default powerService;
