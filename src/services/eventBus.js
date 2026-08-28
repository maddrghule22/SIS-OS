/**
 * SIS OS Central System Event Bus
 * Standard event architecture across OS components and applications.
 */

class SystemEventBus {
  constructor() {
    this.listeners = new Map();
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
    return () => this.off(event, callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback);
    }
  }

  emit(event, payload) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(cb => {
        try {
          cb(payload);
        } catch (err) {
          console.error(`SystemEventBus error on event "${event}":`, err);
        }
      });
    }
  }

  clear() {
    this.listeners.clear();
  }
}

export const eventBus = new SystemEventBus();
export default eventBus;
