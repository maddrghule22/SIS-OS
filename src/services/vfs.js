/* ==========================================================================
   SIS OS - VIRTUAL FILE SYSTEM (VFS) ENGINE
   ========================================================================== */

const STORAGE_KEY = 'SIS_OS_VFS_DATA';

const INITIAL_VFS = {
  '/': { type: 'dir', name: '/', parent: null },
  '/home': { type: 'dir', name: 'home', parent: '/' },
  '/home/user': { type: 'dir', name: 'user', parent: '/home' },
  '/home/user/Desktop': { type: 'dir', name: 'Desktop', parent: '/home/user' },
  '/home/user/Documents': { type: 'dir', name: 'Documents', parent: '/home/user' },
  '/home/user/System': { type: 'dir', name: 'System', parent: '/home/user' },
  
  // Default files
  '/home/user/Desktop/Welcome.txt': {
    type: 'file',
    name: 'Welcome.txt',
    parent: '/home/user/Desktop',
    content: 'Welcome to SIS OS v1.0!\n\nA state-of-the-art Web Operating System featuring:\n- Glassmorphic Desktop & Drag/Resize Window Engine\n- Interactive Terminal with SIS Shell\n- Persistent Virtual File System\n- Scientific Calculator, Code Editor, Canvas Paint, & Snake Game\n- Wallpaper & Theme Customization\n\nEnjoy exploring SIS OS!',
    updatedAt: new Date().toISOString()
  },
  '/home/user/Documents/notes.txt': {
    type: 'file',
    name: 'notes.txt',
    parent: '/home/user/Documents',
    content: 'Project Roadmap:\n1. Implement VFS persistence\n2. Add custom Web Audio Sound synth\n3. Build interactive terminal shell',
    updatedAt: new Date().toISOString()
  },
  '/home/user/System/system_info.json': {
    type: 'file',
    name: 'system_info.json',
    parent: '/home/user/System',
    content: JSON.stringify({
      osName: 'SIS OS',
      version: '1.0.0',
      kernel: 'SIS-VFS Web Core',
      arch: 'x86_64 Browser Runtime'
    }, null, 2),
    updatedAt: new Date().toISOString()
  }
};

class VFSEngine {
  constructor() {
    this.fs = this.loadFromStorage();
  }

  loadFromStorage() {
    try {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          return JSON.parse(stored);
        }
      }
    } catch (e) {
      // ignore
    }
    return { ...INITIAL_VFS };
  }

  saveToStorage() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.fs));
      }
    } catch (e) {
      // ignore
    }
  }

  normalizePath(path) {
    if (!path) return '/home/user';
    let clean = path.replace(/\/+/g, '/');
    if (clean.length > 1 && clean.endsWith('/')) {
      clean = clean.slice(0, -1);
    }
    return clean;
  }

  exists(path) {
    const norm = this.normalizePath(path);
    return Boolean(this.fs[norm]);
  }

  getItem(path) {
    const norm = this.normalizePath(path);
    return this.fs[norm] || null;
  }

  readDir(path) {
    const norm = this.normalizePath(path);
    const item = this.fs[norm];
    if (!item || item.type !== 'dir') return [];
    
    return Object.keys(this.fs)
      .filter(key => this.fs[key].parent === norm)
      .map(key => ({ path: key, ...this.fs[key] }));
  }

  readFile(path) {
    const norm = this.normalizePath(path);
    const item = this.fs[norm];
    if (!item || item.type !== 'file') return null;
    return item.content;
  }

  writeFile(path, content) {
    const norm = this.normalizePath(path);
    const lastSlash = norm.lastIndexOf('/');
    const parent = lastSlash === 0 ? '/' : norm.slice(0, lastSlash);
    const name = norm.slice(lastSlash + 1);

    if (!this.exists(parent)) {
      this.mkdir(parent);
    }

    this.fs[norm] = {
      type: 'file',
      name,
      parent,
      content: content || '',
      updatedAt: new Date().toISOString()
    };
    this.saveToStorage();
    return true;
  }

  mkdir(path) {
    const norm = this.normalizePath(path);
    if (this.exists(norm)) return false;

    const lastSlash = norm.lastIndexOf('/');
    const parent = lastSlash === 0 ? '/' : norm.slice(0, lastSlash);
    const name = norm.slice(lastSlash + 1);

    if (parent !== '/' && !this.exists(parent)) {
      this.mkdir(parent);
    }

    this.fs[norm] = {
      type: 'dir',
      name,
      parent
    };
    this.saveToStorage();
    return true;
  }

  rm(path) {
    const norm = this.normalizePath(path);
    if (!this.exists(norm)) return false;

    // Delete item and all children if dir
    const keysToDelete = Object.keys(this.fs).filter(key => key === norm || key.startsWith(norm + '/'));
    keysToDelete.forEach(key => delete this.fs[key]);
    
    this.saveToStorage();
    return true;
  }

  reset() {
    this.fs = { ...INITIAL_VFS };
    this.saveToStorage();
  }
}

export const vfs = new VFSEngine();
