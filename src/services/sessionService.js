import { eventBus } from './eventBus.js';
import { userService } from './userService.js';

let fallbackSession = {
  sessionId: `sis_sess_${Date.now()}`,
  startedAt: new Date().toISOString(),
  user: {
    username: 'user',
    role: 'admin',
    hostname: 'sis-workstation'
  },
  state: 'active'
};

export const sessionService = {
  async getSession() {
    const cur = userService.getCurrentUser();
    if (typeof window !== 'undefined' && window.sisOS?.session?.get) {
      try {
        const s = await window.sisOS.session.get();
        return { ...s, user: cur || s.user };
      } catch (_) {}
    }
    return {
      ...fallbackSession,
      user: cur ? {
        ...cur,
        username: cur.username === 'user' ? 'Administrator' : cur.username,
        displayName: cur.displayName || cur.username,
        role: cur.role,
        hostname: 'sis-workstation'
      } : fallbackSession.user
    };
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
