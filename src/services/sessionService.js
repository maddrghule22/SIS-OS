import { eventBus } from './eventBus.js';

let fallbackSession = {
  sessionId: `sis_sess_${Date.now()}`,
  startedAt: new Date().toISOString(),
  user: {
    username: 'Administrator',
    role: 'admin',
    hostname: 'sis-workstation'
  },
  state: 'active'
};

export const sessionService = {
  async getSession() {
    if (typeof window !== 'undefined' && window.sisOS?.session?.get) {
      try {
        return await window.sisOS.session.get();
      } catch (_) {}
    }
    return fallbackSession;
  },

  async lockSession() {
    if (typeof window !== 'undefined' && window.sisOS?.session?.lock) {
      try {
        await window.sisOS.session.lock();
      } catch (_) {}
    }
    fallbackSession.state = 'locked';
    eventBus.emit('system:sleep', { reason: 'session_locked' });
    return { success: true, state: 'locked' };
  },

  async unlockSession() {
    if (typeof window !== 'undefined' && window.sisOS?.session?.unlock) {
      try {
        await window.sisOS.session.unlock();
      } catch (_) {}
    }
    fallbackSession.state = 'active';
    eventBus.emit('system:wake', { reason: 'session_unlocked' });
    return { success: true, state: 'active' };
  }
};

export default sessionService;
