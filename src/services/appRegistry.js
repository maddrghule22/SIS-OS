/**
 * SIS OS Application Registry
 * Central catalog of all registered applications in the OS.
 */

export const APPLICATION_REGISTRY = [
  {
    id: 'fileManager',
    name: 'Files',
    title: 'File Explorer',
    icon: 'Folder',
    category: 'system',
    color: '#3b82f6',
    desc: 'Browse, manage, and inspect files and drives',
    singleton: false,
    defaultWidth: 880,
    defaultHeight: 580,
    minWidth: 540,
    minHeight: 380,
    pinnedByDefault: true,
    keywords: ['files', 'folders', 'drives', 'explorer', 'storage', 'directory']
  },
  {
    id: 'terminal',
    name: 'Terminal',
    title: 'SIS Terminal Shell',
    icon: 'Terminal',
    category: 'system',
    color: '#10b981',
    desc: 'Interactive CLI shell with multi-tab command streaming',
    singleton: false,
    defaultWidth: 800,
    defaultHeight: 520,
    minWidth: 480,
    minHeight: 300,
    pinnedByDefault: true,
    keywords: ['terminal', 'shell', 'cli', 'bash', 'cmd', 'command', 'powershell', 'neofetch']
  },
  {
    id: 'settings',
    name: 'Settings',
    title: 'Settings & Personalization',
    icon: 'Settings',
    category: 'system',
    color: '#6366f1',
    desc: 'Configure display, themes, sound, storage, and security options',
    singleton: true,
    defaultWidth: 900,
    defaultHeight: 620,
    minWidth: 600,
    minHeight: 440,
    pinnedByDefault: true,
    keywords: ['settings', 'preferences', 'theme', 'wallpaper', 'display', 'sound', 'system', 'config']
  },
  {
    id: 'systemMonitor',
    name: 'Task Manager',
    title: 'System Monitor & Tasks',
    icon: 'Activity',
    category: 'system',
    color: '#ef4444',
    desc: 'Monitor real-time CPU, RAM, Network, and active processes',
    singleton: true,
    defaultWidth: 780,
    defaultHeight: 540,
    minWidth: 520,
    minHeight: 380,
    pinnedByDefault: true,
    keywords: ['task', 'manager', 'process', 'cpu', 'ram', 'memory', 'performance', 'monitor']
  },
  {
    id: 'textEditor',
    name: 'Code Editor',
    title: 'SIS Code & Text Editor',
    icon: 'FileCode',
    category: 'productivity',
    color: '#f59e0b',
    desc: 'Edit code, documents, and system configuration files',
    singleton: false,
    defaultWidth: 820,
    defaultHeight: 560,
    minWidth: 500,
    minHeight: 350,
    pinnedByDefault: true,
    keywords: ['text', 'code', 'editor', 'notes', 'notepad', 'markdown', 'write']
  },
  {
    id: 'calculator',
    name: 'Calculator',
    title: 'Calculator',
    icon: 'Calculator',
    category: 'utilities',
    color: '#ec4899',
    desc: 'Standard, scientific, and math calculation tool',
    singleton: true,
    defaultWidth: 360,
    defaultHeight: 520,
    minWidth: 320,
    minHeight: 440,
    pinnedByDefault: false,
    keywords: ['calculator', 'math', 'numbers', 'calc', 'scientific']
  },
  {
    id: 'about',
    name: 'About SIS OS',
    title: 'About SIS OS',
    icon: 'Info',
    category: 'system',
    color: '#00f2fe',
    desc: 'System build specifications and kernel status',
    singleton: true,
    defaultWidth: 480,
    defaultHeight: 420,
    minWidth: 400,
    minHeight: 360,
    pinnedByDefault: false,
    keywords: ['about', 'version', 'specs', 'kernel', 'info', 'build']
  },
  {
    id: 'mediaPlayer',
    name: 'Media Player',
    title: 'SIS Media & Sound Player',
    icon: 'Music',
    category: 'media',
    color: '#00f2fe',
    desc: 'Stream and play audio tracks with animated visualizer',
    singleton: true,
    defaultWidth: 480,
    defaultHeight: 520,
    minWidth: 360,
    minHeight: 400,
    pinnedByDefault: false,
    keywords: ['music', 'audio', 'media', 'player', 'sound', 'mp3', 'tracks']
  },
  {
    id: 'networkInspector',
    name: 'Network',
    title: 'Network & Connectivity Inspector',
    icon: 'Wifi',
    category: 'utilities',
    color: '#10b981',
    desc: 'Inspect network interfaces, IP addresses, and ping latency',
    singleton: true,
    defaultWidth: 640,
    defaultHeight: 480,
    minWidth: 440,
    minHeight: 340,
    pinnedByDefault: false,
    keywords: ['network', 'wifi', 'internet', 'ip', 'ping', 'latency', 'adapter']
  },
  {
    id: 'paint',
    name: 'Canvas Paint',
    title: 'SIS Paint & Draw',
    icon: 'Palette',
    category: 'media',
    color: '#8b5cf6',
    desc: 'Freehand sketching, drawing, and image creation canvas',
    singleton: false,
    defaultWidth: 820,
    defaultHeight: 560,
    minWidth: 480,
    minHeight: 360,
    pinnedByDefault: false,
    keywords: ['paint', 'draw', 'sketch', 'art', 'canvas', 'image']
  },
  {
    id: 'browser',
    name: 'Web Browser',
    title: 'SIS Web Browser',
    icon: 'Globe',
    category: 'utilities',
    color: '#06b6d4',
    desc: 'In-app web browser with bookmarks and search engine',
    singleton: false,
    defaultWidth: 920,
    defaultHeight: 620,
    minWidth: 560,
    minHeight: 400,
    pinnedByDefault: false,
    keywords: ['browser', 'web', 'internet', 'search', 'google', 'wikipedia', 'html']
  },
  {
    id: 'snake',
    name: 'Snake Arcade',
    title: 'Retro Snake Arcade Game',
    icon: 'Gamepad2',
    category: 'games',
    color: '#10b981',
    desc: 'Classic arcade entertainment with high scores',
    singleton: true,
    defaultWidth: 460,
    defaultHeight: 520,
    minWidth: 360,
    minHeight: 420,
    pinnedByDefault: false,
    keywords: ['game', 'snake', 'arcade', 'play', 'retro']
  }
];

export const appRegistry = {
  getAll: () => [...APPLICATION_REGISTRY],
  
  getById: (id) => {
    return APPLICATION_REGISTRY.find(app => app.id === id) || null;
  },

  getByCategory: (category) => {
    return APPLICATION_REGISTRY.filter(app => app.category === category);
  },

  search: (query) => {
    if (!query) return [...APPLICATION_REGISTRY];
    const q = query.toLowerCase().trim();
    return APPLICATION_REGISTRY.filter(app => 
      app.name.toLowerCase().includes(q) ||
      app.desc.toLowerCase().includes(q) ||
      app.keywords.some(k => k.toLowerCase().includes(q))
    );
  }
};
