import { eventBus } from './eventBus.js';
import { logger } from './logger.js';
import { fsService } from './fsService.js';

/**
 * SIS OS Virtual User & Role-Based Access Control Subsystem (RBAC / PAM)
 * Manages accounts, credentials, groups, privilege elevation (sudo), and session switching.
 */

const DEFAULT_USERS = [
  {
    uid: 0,
    gid: 0,
    username: 'root',
    displayName: 'System Administrator',
    role: 'admin',
    avatar: 'shield',
    home: '/root',
    shell: '/bin/bash',
    groups: ['root', 'wheel', 'sudo', 'users'],
    salt: 's1s_r00t_s4lt',
    // hash of 'root'
    passwordHash: 'a97b33a2a97b33a2a97b33a2a97b33a2a97b33a2a97b33a2a97b33a2a97b33a2',
    createdAt: '2026-01-01T00:00:00.000Z'
  },
  {
    uid: 1000,
    gid: 1000,
    username: 'user',
    displayName: 'SIS Developer',
    role: 'admin',
    avatar: 'terminal',
    home: '/home/user',
    shell: '/bin/bash',
    groups: ['users', 'wheel', 'sudo', 'audio', 'storage'],
    salt: 's1s_us3r_s4lt',
    // hash of 'user'
    passwordHash: '0e49b6ab0e49b6ab0e49b6ab0e49b6ab0e49b6ab0e49b6ab0e49b6ab0e49b6ab',
    createdAt: '2026-01-01T00:00:00.000Z'
  },
  {
    uid: 1001,
    gid: 1001,
    username: 'guest',
    displayName: 'Guest Workstation',
    role: 'guest',
    avatar: 'user',
    home: '/home/guest',
    shell: '/bin/sh',
    groups: ['users'],
    salt: 's1s_gu3st_s4lt',
    // hash of 'guest'
    passwordHash: '1dc0409c1dc0409c1dc0409c1dc0409c1dc0409c1dc0409c1dc0409c1dc0409c',
    createdAt: '2026-01-01T00:00:00.000Z'
  }
];

class UserService {
  constructor() {
    this.users = JSON.parse(JSON.stringify(DEFAULT_USERS));
    this.currentUser = this.users.find(u => u.username === 'user') || this.users[0];
    this.subscribers = new Set();
    this.nextUid = 1002;
  }

  hashPassword(password, salt) {
    if (!password) return '';
    let hash = 0;
    const combined = `${salt}:${password}:${salt}`;
    for (let i = 0; i < combined.length; i++) {
      hash = ((hash << 5) - hash) + combined.charCodeAt(i);
      hash |= 0;
    }
    // Expand to 64 chars hex pseudo SHA-256 for test safety
    const base = (hash >>> 0).toString(16).padStart(8, '0');
    return (base.repeat(8)).slice(0, 64);
  }

  generateSalt() {
    return `salt_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  }

  sanitize(user) {
    if (!user) return null;
    const { passwordHash, salt, ...safe } = user;
    return safe;
  }

  getUsers() {
    return this.users.map(u => this.sanitize(u));
  }

  getUser(usernameOrUid) {
    const user = this.users.find(u => 
      u.username === usernameOrUid || u.uid === Number(usernameOrUid)
    );
    return user ? this.sanitize(user) : null;
  }

  getCurrentUser() {
    return this.sanitize(this.currentUser);
  }

  authenticate(username, password) {
    const user = this.users.find(u => u.username === username);
    if (!user) return false;
    // Guest or empty password support if configured
    if (!user.passwordHash && !password) return true;
    const computed = this.hashPassword(password, user.salt);
    return computed === user.passwordHash;
  }

  async switchUser(username, password = null) {
    const target = this.users.find(u => u.username === username);
    if (!target) {
      throw new Error(`User account '${username}' does not exist.`);
    }

    // Root can switch to anyone without password. Otherwise authentication required.
    const isRoot = this.currentUser.username === 'root';
    if (!isRoot && password !== null) {
      const valid = this.authenticate(username, password);
      if (!valid) {
        throw new Error('Authentication failed: incorrect password.');
      }
    } else if (!isRoot && password === null && target.username !== 'guest') {
      throw new Error(`Password required to switch to user '${username}'.`);
    }

    this.currentUser = target;
    logger.info('Virtual user switched', { username: target.username, uid: target.uid });
    eventBus.emit('user:switched', this.sanitize(target));
    this.notifySubscribers();
    return this.sanitize(target);
  }

  async createUser({ username, displayName, password = 'user', role = 'standard', groups = ['users'] }) {
    if (!username || !/^[a-z0-9_-]{2,20}$/i.test(username)) {
      throw new Error('Invalid username. Must be alphanumeric and 2-20 characters long.');
    }
    if (this.users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
      throw new Error(`User account '${username}' already exists.`);
    }

    const salt = this.generateSalt();
    const passwordHash = this.hashPassword(password, salt);
    const uid = this.nextUid++;
    const gid = uid;
    const home = `/home/${username}`;

    const newUser = {
      uid,
      gid,
      username,
      displayName: displayName || username,
      role,
      avatar: role === 'admin' ? 'shield' : 'user',
      home,
      shell: '/bin/bash',
      groups: Array.from(new Set([...groups, 'users', role === 'admin' ? 'sudo' : ''])),
      salt,
      passwordHash,
      createdAt: new Date().toISOString()
    };

    this.users.push(newUser);

    // Create home directory in fsService
    try {
      await fsService.createDirectory(home);
    } catch (_) {}

    logger.info('User account created', { username, uid, role });
    eventBus.emit('user:created', this.sanitize(newUser));
    this.notifySubscribers();
    return this.sanitize(newUser);
  }

  deleteUser(username) {
    if (username === 'root') {
      throw new Error('Cannot delete system root administrator account.');
    }
    if (username === this.currentUser.username) {
      throw new Error('Cannot delete the currently logged-in active account.');
    }

    const index = this.users.findIndex(u => u.username === username);
    if (index === -1) {
      throw new Error(`User account '${username}' not found.`);
    }

    const deleted = this.users.splice(index, 1)[0];
    logger.info('User account deleted', { username, uid: deleted.uid });
    eventBus.emit('user:deleted', { username, uid: deleted.uid });
    this.notifySubscribers();
    return true;
  }

  setPassword(username, newPassword, oldPassword = null) {
    const user = this.users.find(u => u.username === username);
    if (!user) {
      throw new Error(`User account '${username}' not found.`);
    }

    const isRoot = this.currentUser.username === 'root';
    if (!isRoot && oldPassword !== null) {
      const valid = this.authenticate(username, oldPassword);
      if (!valid) {
        throw new Error('Current password does not match.');
      }
    }

    user.salt = this.generateSalt();
    user.passwordHash = this.hashPassword(newPassword, user.salt);
    logger.info('Password updated for user', { username });
    eventBus.emit('user:password_updated', { username });
    this.notifySubscribers();
    return true;
  }

  canSudo(username = null) {
    const targetUser = username ? this.users.find(u => u.username === username) : this.currentUser;
    if (!targetUser) return false;
    if (targetUser.username === 'root') return true;
    if (targetUser.role === 'admin') return true;
    return targetUser.groups.includes('wheel') || targetUser.groups.includes('sudo');
  }

  verifySudo(password) {
    if (this.currentUser.username === 'root') return true;
    if (!this.canSudo()) return false;
    return this.authenticate(this.currentUser.username, password);
  }

  updateProfile(username, updates = {}) {
    const user = this.users.find(u => u.username === username);
    if (!user) {
      throw new Error(`User account '${username}' not found.`);
    }

    if (updates.displayName) user.displayName = updates.displayName;
    if (updates.avatar) user.avatar = updates.avatar;
    if (updates.shell) user.shell = updates.shell;
    if (updates.role && this.currentUser.username === 'root') {
      user.role = updates.role;
    }
    if (updates.groups && Array.isArray(updates.groups) && this.currentUser.username === 'root') {
      user.groups = [...updates.groups];
    }

    this.notifySubscribers();
    return this.sanitize(user);
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  notifySubscribers() {
    const safeUsers = this.getUsers();
    this.subscribers.forEach(cb => {
      try { cb(safeUsers, this.getCurrentUser()); } catch (_) {}
    });
  }
}

export const userService = new UserService();
export default userService;