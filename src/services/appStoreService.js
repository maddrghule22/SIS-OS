import { appRegistry } from './appRegistry.js';
import { applicationManager } from './applicationManager.js';
import { logger } from './logger.js';
import { eventBus } from './eventBus.js';

/**
 * SIS OS Application Store & Package Repository Service
 * Provides verified software catalog, package installation, updates, and removal.
 */

export const STORE_CATALOG = [
  {
    id: 'markdownNotes',
    name: 'Markdown Notes',
    title: 'SIS Markdown Journal',
    icon: 'FileText',
    category: 'Productivity',
    version: '1.2.0',
    publisher: 'SIS Software Foundation',
    desc: 'Distraction-free markdown editor with live HTML preview and local notebook organization.',
    color: '#8b5cf6',
    rating: 4.9,
    downloads: 1240,
    size: '14 KB',
    permissions: ['filesystem.read', 'filesystem.write'],
    entry: 'markdownNotes.jsx'
  },
  {
    id: 'hexViewer',
    name: 'Hex Inspector',
    title: 'Binary & Hex File Viewer',
    icon: 'Binary',
    category: 'Developer',
    version: '1.0.4',
    publisher: 'Kernel Subsystem Labs',
    desc: 'Inspect raw bytes, binary headers, offsets, and ASCII representations of any file.',
    color: '#06b6d4',
    rating: 4.8,
    downloads: 890,
    size: '18 KB',
    permissions: ['filesystem.read'],
    entry: 'hexViewer.jsx'
  },
  {
    id: 'codePlayground',
    name: 'Code Sandbox',
    title: 'JavaScript & HTML Playground',
    icon: 'Code2',
    category: 'Developer',
    version: '2.1.0',
    publisher: 'DevTools Workgroup',
    desc: 'Live interactive code runner with console output, syntax highlighting, and snippet saving.',
    color: '#10b981',
    rating: 4.9,
    downloads: 2150,
    size: '22 KB',
    permissions: ['clipboard.access', 'notifications.show'],
    entry: 'codePlayground.jsx'
  },
  {
    id: 'diskManager',
    name: 'Disk Manager',
    title: 'Virtual Volume & Drive Manager',
    icon: 'HardDrive',
    category: 'System',
    version: '1.0.0',
    publisher: 'SIS OS Core Team',
    desc: 'Format, mount, resize, and monitor health of virtual storage drives (.vdisk).',
    color: '#ec4899',
    rating: 4.7,
    downloads: 640,
    size: '16 KB',
    permissions: ['filesystem.read', 'filesystem.write', 'filesystem.delete'],
    entry: 'diskManager.jsx'
  },
  {
    id: 'benchmark',
    name: 'Hardware Benchmark',
    title: 'System Performance Profiler',
    icon: 'Gauge',
    category: 'System',
    version: '1.1.2',
    publisher: 'SIS OS Performance Team',
    desc: 'Benchmark CPU calculation speed, memory throughput, and VFS read/write IOPS.',
    color: '#f59e0b',
    rating: 4.9,
    downloads: 1820,
    size: '19 KB',
    permissions: ['filesystem.read', 'filesystem.write', 'process.read'],
    entry: 'benchmark.jsx'
  }
];

class AppStoreService {
  getCatalog() {
    return STORE_CATALOG.map(pkg => ({
      ...pkg,
      isInstalled: this.isInstalled(pkg.id)
    }));
  }

  isInstalled(appId) {
    return Boolean(appRegistry.getById(appId));
  }

  async installApp(appId) {
    const pkg = STORE_CATALOG.find(p => p.id === appId);
    if (!pkg) throw new Error(`Package ${appId} not found in store catalog`);

    logger.info('Installing package from App Store', { appId: pkg.id, name: pkg.name });

    const manifest = {
      id: pkg.id,
      name: pkg.name,
      title: pkg.title,
      version: pkg.version,
      entry: pkg.entry,
      icon: pkg.icon,
      category: pkg.category.toLowerCase(),
      color: pkg.color,
      description: pkg.desc,
      publisher: pkg.publisher,
      permissions: pkg.permissions
    };

    const res = await applicationManager.install(manifest);
    eventBus.emit('store:app_installed', { appId: pkg.id });
    return res;
  }

  async uninstallApp(appId) {
    logger.warn('Uninstalling package via App Store', { appId });
    const res = await applicationManager.uninstall(appId);
    eventBus.emit('store:app_uninstalled', { appId });
    return res;
  }
}

export const appStoreService = new AppStoreService();
export default appStoreService;
