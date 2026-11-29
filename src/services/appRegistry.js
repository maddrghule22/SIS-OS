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
    enabled: true,
    permissions: ['filesystem.read', 'filesystem.write', 'filesystem.delete'],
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
    enabled: true,
    permissions: ['terminal.execute', 'filesystem.read', 'filesystem.write'],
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
    enabled: true,
    permissions: ['system.power', 'notifications.show'],
    keywords: ['settings', 'preferences', 'theme', 'wallpaper', 'display', 'sound', 'system', 'config']
  },
  {
    id: 'systemMonitor',
    name: 'Task Manager',
    title: 'System Monitor & Tasks',
    icon: 'Activity',
    category: 'system',
    color: '#ef4444',
    desc: 'Monitor real CPU load, memory utilization, and active processes',
    singleton: true,
    defaultWidth: 820,
    defaultHeight: 520,
    minWidth: 520,
    minHeight: 340,
    pinnedByDefault: true,
    enabled: true,
    permissions: ['process.read', 'process.control'],
    keywords: ['monitor', 'task', 'manager', 'cpu', 'memory', 'ram', 'processes', 'kill']
  },
  {
    id: 'textEditor',
    name: 'Text Editor',
    title: 'SIS Code & Text Editor',
    icon: 'FileCode',
    category: 'utilities',
    color: '#f59e0b',
    desc: 'Multi-document code editor with syntax tracking and dirty states',
    singleton: false,
    defaultWidth: 840,
    defaultHeight: 560,
    minWidth: 480,
    minHeight: 320,
    pinnedByDefault: true,
    enabled: true,
    permissions: ['filesystem.read', 'filesystem.write'],
    keywords: ['text', 'code', 'editor', 'edit', 'source', 'notepad']
  },
  {
    id: 'calculator',
    name: 'Calculator',
    title: 'SIS Scientific Calculator',
    icon: 'Calculator',
    category: 'utilities',
    color: '#ec4899',
    desc: 'Safe Shunting-yard expression evaluator with parentheses and history drawer',
    singleton: false,
    defaultWidth: 380,
    defaultHeight: 520,
    minWidth: 320,
    minHeight: 460,
    pinnedByDefault: false,
    enabled: true,
    permissions: [],
    keywords: ['calculator', 'math', 'calc', 'scientific', 'eval']
  },
  {
    id: 'about',
    name: 'About SIS OS',
    title: 'System Specifications',
    icon: 'Info',
    category: 'system',
    color: '#00f2fe',
    desc: 'Operating system architecture, versions, and kernel telemetry',
    singleton: true,
    defaultWidth: 580,
    defaultHeight: 440,
    minWidth: 440,
    minHeight: 360,
    pinnedByDefault: false,
    enabled: true,
    permissions: [],
    keywords: ['about', 'system', 'specs', 'os', 'kernel', 'version', 'info']
  },
  {
    id: 'mediaPlayer',
    name: 'Media Player',
    title: 'SIS Web Audio Media Player',
    icon: 'Music',
    category: 'multimedia',
    color: '#a855f7',
    desc: 'Synthesizer and audio player with responsive visualizer spectrum',
    singleton: true,
    defaultWidth: 540,
    defaultHeight: 420,
    minWidth: 400,
    minHeight: 320,
    pinnedByDefault: false,
    enabled: true,
    permissions: ['filesystem.read'],
    keywords: ['media', 'audio', 'player', 'music', 'sound', 'visualizer']
  },
  {
    id: 'paint',
    name: 'Canvas Paint',
    title: 'SIS Graphics & Drawing Tool',
    icon: 'Palette',
    category: 'utilities',
    color: '#f97316',
    desc: 'Freehand sketching canvas with color palettes, stroke options, and image export',
    singleton: false,
    defaultWidth: 800,
    defaultHeight: 560,
    minWidth: 500,
    minHeight: 380,
    pinnedByDefault: false,
    enabled: true,
    permissions: ['filesystem.write'],
    keywords: ['paint', 'draw', 'sketch', 'art', 'canvas', 'image']
  },
  {
    id: 'networkInspector',
    name: 'Network Inspector',
    title: 'Network Adapters & Connectivity',
    icon: 'Wifi',
    category: 'system',
    color: '#06b6d4',
    desc: 'Real system network adapter discovery, ping diagnostics, and IP info',
    singleton: true,
    defaultWidth: 680,
    defaultHeight: 480,
    minWidth: 460,
    minHeight: 340,
    pinnedByDefault: false,
    enabled: true,
    permissions: ['network.read'],
    keywords: ['network', 'wifi', 'ip', 'adapters', 'ping', 'connection', 'mac']
  },
  {
    id: 'browser',
    name: 'Web Browser',
    title: 'Simulated Web Browser',
    icon: 'Globe',
    category: 'utilities',
    color: '#3b82f6',
    desc: 'Simulated web environment with bookmarks and navigation',
    singleton: false,
    defaultWidth: 860,
    defaultHeight: 580,
    minWidth: 500,
    minHeight: 360,
    pinnedByDefault: false,
    enabled: true,
    permissions: ['network.read'],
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
    enabled: true,
    permissions: [],
    keywords: ['game', 'snake', 'arcade', 'play', 'retro']
  },
  {
    id: 'appStore',
    name: 'App Store',
    title: 'SIS Application Store & Package Manager',
    icon: 'ShoppingBag',
    category: 'system',
    color: '#00f2fe',
    desc: 'Discover, install, update, and manage verified applications and packages',
    singleton: true,
    defaultWidth: 860,
    defaultHeight: 580,
    minWidth: 520,
    minHeight: 380,
    pinnedByDefault: true,
    enabled: true,
    permissions: ['filesystem.read', 'filesystem.write'],
    keywords: ['store', 'packages', 'install', 'download', 'apps', 'market', 'software']
  },
  {
    id: 'diskManager',
    name: 'Disk Manager',
    title: 'Virtual Volume & Drive Manager',
    icon: 'HardDrive',
    category: 'system',
    color: '#ec4899',
    desc: 'Format, mount, resize, and monitor health of virtual storage drives (.vdisk)',
    singleton: true,
    defaultWidth: 780,
    defaultHeight: 520,
    minWidth: 480,
    minHeight: 340,
    pinnedByDefault: false,
    enabled: true,
    permissions: ['filesystem.read', 'filesystem.write', 'filesystem.delete'],
    keywords: ['disk', 'drive', 'vdisk', 'mount', 'format', 'storage', 'partition', 'volume']
  },
  {
    id: 'benchmark',
    name: 'Benchmark',
    title: 'System Performance Profiler',
    icon: 'Gauge',
    category: 'utilities',
    color: '#f59e0b',
    desc: 'Benchmark CPU calculation speed, memory throughput, and VFS read/write IOPS',
    singleton: true,
    defaultWidth: 740,
    defaultHeight: 520,
    minWidth: 460,
    minHeight: 340,
    pinnedByDefault: false,
    enabled: true,
    permissions: ['filesystem.read', 'filesystem.write', 'process.read'],
    keywords: ['benchmark', 'performance', 'speed', 'cpu', 'memory', 'score', 'stress', 'test']
  },
  {
    id: 'logViewer',
    name: 'Log Viewer',
    title: 'System Journal & Cron Diagnostics',
    icon: 'FileText',
    category: 'system',
    color: '#8b5cf6',
    desc: 'Query OS event logs, audit traces, and inspect scheduled background cron daemons',
    singleton: true,
    defaultWidth: 840,
    defaultHeight: 560,
    minWidth: 500,
    minHeight: 360,
    pinnedByDefault: false,
    enabled: true,
    permissions: ['filesystem.read'],
    keywords: ['logs', 'journal', 'journalctl', 'cron', 'daemons', 'diagnostics', 'events', 'audit']
  },
  {
    id: 'deviceManager',
    name: 'Device Manager',
    title: 'Hardware & Peripheral Controller',
    icon: 'Cpu',
    category: 'system',
    color: '#00f2fe',
    desc: 'Inspect PCIe, USB, UART, and ACPI virtual hardware, attach flash drives, and configure power plans',
    singleton: true,
    defaultWidth: 860,
    defaultHeight: 560,
    minWidth: 520,
    minHeight: 360,
    pinnedByDefault: false,
    enabled: true,
    permissions: ['system.power'],
    keywords: ['device', 'hardware', 'usb', 'pci', 'pci-e', 'pci-express', 'gpu', 'serial', 'uart', 'battery', 'power']
  },
  {
    id: 'archiveManager',
    name: 'Archive Manager',
    title: 'Virtual Archive & Compression Studio',
    icon: 'Archive',
    category: 'utilities',
    color: '#38bdf8',
    desc: 'Inspect, compress, checksum, and extract virtual archives (.sfs, .tar, .zip)',
    singleton: false,
    defaultWidth: 840,
    defaultHeight: 540,
    minWidth: 520,
    minHeight: 360,
    pinnedByDefault: false,
    enabled: true,
    permissions: ['filesystem.read', 'filesystem.write'],
    keywords: ['archive', 'zip', 'tar', 'unzip', 'compress', 'extract', 'backup', 'checksum', 'sfs']
  },
  {
    id: 'usersManager',
    name: 'User Accounts',
    title: 'User Accounts & Security (RBAC)',
    icon: 'Users',
    category: 'system',
    color: '#818cf8',
    desc: 'Manage virtual user accounts, credentials, groups, and privilege elevation (sudoers)',
    singleton: true,
    defaultWidth: 860,
    defaultHeight: 560,
    minWidth: 540,
    minHeight: 380,
    pinnedByDefault: false,
    enabled: true,
    permissions: ['system.power'],
    keywords: ['users', 'accounts', 'login', 'sudo', 'root', 'password', 'passwd', 'su', 'rbac', 'whoami', 'groups']
  },
  {
    id: 'packageManager',
    name: 'Package Manager',
    title: 'SIS Software Package Manager (SPM)',
    icon: 'Boxes',
    category: 'system',
    color: '#06b6d4',
    desc: 'Install, update, verify, and manage system libraries, runtimes, and CLI utilities',
    singleton: true,
    defaultWidth: 880,
    defaultHeight: 580,
    minWidth: 560,
    minHeight: 400,
    pinnedByDefault: false,
    enabled: true,
    permissions: ['filesystem.read', 'filesystem.write'],
    keywords: ['packages', 'spm', 'apt', 'install', 'dpkg', 'rpm', 'libraries', 'dependencies', 'repo', 'update']
  },
  {
    id: 'firewall',
    name: 'Firewall',
    title: 'Virtual Security Firewall & Traffic Filter',
    icon: 'ShieldCheck',
    category: 'system',
    color: '#10b981',
    desc: 'Stateful packet inspector, UFW security rules, and real-time traffic filtering',
    singleton: true,
    defaultWidth: 880,
    defaultHeight: 580,
    minWidth: 560,
    minHeight: 400,
    pinnedByDefault: false,
    enabled: true,
    permissions: ['system.power'],
    keywords: ['firewall', 'security', 'ufw', 'iptables', 'packet', 'network', 'filter', 'ports', 'traffic']
  },
  {
    id: 'containerManager',
    name: 'Containers',
    title: 'Container & MicroVM Runtime Studio',
    icon: 'Container',
    category: 'system',
    color: '#0ea5e9',
    desc: 'Manage isolated virtual containers, pull OCI images, inspect logs, and exec into sandboxes',
    singleton: true,
    defaultWidth: 900,
    defaultHeight: 580,
    minWidth: 560,
    minHeight: 400,
    pinnedByDefault: false,
    enabled: true,
    permissions: ['process.read', 'process.control'],
    keywords: ['container', 'docker', 'podman', 'microvm', 'sandbox', 'image', 'oci', 'exec', 'logs']
  },
  {
    id: 'clipboardManager',
    name: 'Clipboard Hub',
    title: 'Clipboard History & IPC Data Hub',
    icon: 'Clipboard',
    category: 'utilities',
    color: '#a855f7',
    desc: 'Browse multi-entry clipboard history, pin snippets, detect code/URLs, and manage IPC data',
    singleton: true,
    defaultWidth: 780,
    defaultHeight: 540,
    minWidth: 480,
    minHeight: 360,
    pinnedByDefault: false,
    enabled: true,
    permissions: ['clipboard.access'],
    keywords: ['clipboard', 'copy', 'paste', 'pbcopy', 'pbpaste', 'history', 'snippets', 'pin', 'ipc']
  },
  {
    id: 'serviceManager',
    name: 'Services',
    title: 'Systemd Service & Daemon Manager',
    icon: 'Server',
    category: 'system',
    color: '#38bdf8',
    desc: 'Start, stop, restart, enable/disable background daemons and inspect unit journals',
    singleton: true,
    defaultWidth: 860,
    defaultHeight: 560,
    minWidth: 540,
    minHeight: 380,
    pinnedByDefault: false,
    enabled: true,
    permissions: ['process.read', 'process.control'],
    keywords: ['systemd', 'systemctl', 'services', 'daemons', 'sshd', 'dockerd', 'journald']
  },
  {
    id: 'keychain',
    name: 'Keychain Vault',
    title: 'Keychain & Secrets Vault',
    icon: 'KeyRound',
    category: 'system',
    color: '#f59e0b',
    desc: 'Store API tokens, SSH keys, and encrypted credentials behind a master PIN lock',
    singleton: true,
    defaultWidth: 780,
    defaultHeight: 520,
    minWidth: 480,
    minHeight: 360,
    pinnedByDefault: false,
    enabled: true,
    permissions: ['system.power'],
    keywords: ['keychain', 'vault', 'secrets', 'tokens', 'ssh', 'pin', 'credentials']
  },
  {
    id: 'automationStudio',
    name: 'Automation',
    title: 'Workflow & Automation Studio',
    icon: 'Workflow',
    category: 'utilities',
    color: '#ec4899',
    desc: 'Create and execute multi-step system automation workflows across OS subsystems',
    singleton: true,
    defaultWidth: 860,
    defaultHeight: 560,
    minWidth: 540,
    minHeight: 380,
    pinnedByDefault: false,
    enabled: true,
    permissions: ['system.power'],
    keywords: ['workflow', 'automation', 'tasks', 'macros', 'pipeline', 'scripts']
  },
  {
    id: 'certManager',
    name: 'Certificates',
    title: 'Certificate Authority & TLS Trust Store',
    icon: 'BadgeCheck',
    category: 'system',
    color: '#10b981',
    desc: 'Issue, verify, and revoke virtual X.509 TLS certificates under SIS-OS Root CA',
    singleton: true,
    defaultWidth: 840,
    defaultHeight: 540,
    minWidth: 520,
    minHeight: 360,
    pinnedByDefault: false,
    enabled: true,
    permissions: ['system.power'],
    keywords: ['tls', 'ssl', 'certificates', 'ca', 'openssl', 'x509', 'https', 'trust']
  },
  {
    id: 'diagnosticsHub',
    name: 'Diagnostics Hub',
    title: 'System Telemetry & Diagnostics Hub',
    icon: 'Stethoscope',
    category: 'system',
    color: '#10b981',
    desc: 'Aggregate live cross-subsystem readiness scores and export diagnostic JSON bundles',
    singleton: true,
    defaultWidth: 860,
    defaultHeight: 560,
    minWidth: 540,
    minHeight: 380,
    pinnedByDefault: false,
    enabled: true,
    permissions: ['filesystem.write'],
    keywords: ['diagnostics', 'telemetry', 'health', 'sysdiag', 'export', 'bundle', 'score']
  },
  {
    id: 'doom',
    name: 'DOOM',
    title: 'DOOM — SIS-OS E1M1 Raycaster',
    icon: 'Gamepad2',
    category: 'games',
    color: '#ef4444',
    desc: 'Classic 3D raycasting first-person shooter running natively inside SIS OS',
    singleton: true,
    defaultWidth: 760,
    defaultHeight: 520,
    minWidth: 520,
    minHeight: 380,
    pinnedByDefault: true,
    enabled: true,
    permissions: [],
    keywords: ['doom', 'game', 'fps', 'shooter', '3d', 'raycaster', 'arcade']
  }
];

let dynamicRegistry = [...APPLICATION_REGISTRY];

export const appRegistry = {
  getAll: (includeDisabled = false) => {
    return includeDisabled ? [...dynamicRegistry] : dynamicRegistry.filter(a => a.enabled !== false);
  },
  
  getById: (id) => {
    return dynamicRegistry.find(app => app.id === id) || null;
  },

  getByCategory: (category) => {
    return dynamicRegistry.filter(app => app.category === category && app.enabled !== false);
  },

  search: (query) => {
    if (!query) return dynamicRegistry.filter(a => a.enabled !== false);
    const q = query.toLowerCase().trim();
    return dynamicRegistry.filter(app => 
      app.enabled !== false &&
      (app.name.toLowerCase().includes(q) ||
       app.desc.toLowerCase().includes(q) ||
       (app.keywords && app.keywords.some(k => k.toLowerCase().includes(q))))
    );
  },

  register: (appDef) => {
    const existingIdx = dynamicRegistry.findIndex(a => a.id === appDef.id);
    if (existingIdx !== -1) {
      dynamicRegistry[existingIdx] = { ...dynamicRegistry[existingIdx], ...appDef };
    } else {
      dynamicRegistry.push({ ...appDef, enabled: true });
    }
    return true;
  },

  unregister: (id) => {
    const idx = dynamicRegistry.findIndex(a => a.id === id);
    if (idx !== -1) {
      dynamicRegistry.splice(idx, 1);
      return true;
    }
    return false;
  },

  setEnabled: (id, enabled) => {
    const app = dynamicRegistry.find(a => a.id === id);
    if (app) {
      app.enabled = !!enabled;
      return true;
    }
    return false;
  }
};

export default appRegistry;
