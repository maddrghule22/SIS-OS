import { fsService } from './fsService.js';
import { logger } from './logger.js';
import { eventBus } from './eventBus.js';

/**
 * SIS OS Virtual Package & Repository Management Subsystem (SPM / APT)
 * Manages package repositories, dependency tree resolution, binary payloads, and package verification.
 */

export const DEFAULT_REPOSITORIES = [
  { id: 'main', name: 'SIS Core Main Repository', url: 'https://repo.sis-os.internal/main', enabled: true },
  { id: 'universe', name: 'Community & User Packages', url: 'https://repo.sis-os.internal/universe', enabled: true },
  { id: 'security', name: 'Security Patches & Hotfixes', url: 'https://repo.sis-os.internal/security', enabled: true }
];

export const PACKAGE_DATABASE = [
  // Core Libraries
  {
    name: 'libc-sis',
    version: '2.38.1',
    repo: 'main',
    section: 'libs',
    architecture: 'x86_64',
    size: 4800,
    dependencies: [],
    description: 'SIS OS Core C Standard Library and POSIX runtime',
    files: ['/usr/lib/libc.so.6', '/usr/include/stdio.h', '/usr/include/stdlib.h']
  },
  {
    name: 'zlib-virtual',
    version: '1.3.1',
    repo: 'main',
    section: 'libs',
    architecture: 'x86_64',
    size: 1200,
    dependencies: ['libc-sis'],
    description: 'Compression library implementation for virtual memory and stream archives',
    files: ['/usr/lib/libz.so.1', '/usr/include/zlib.h']
  },
  {
    name: 'libssl-virtual',
    version: '3.2.0',
    repo: 'security',
    section: 'libs',
    architecture: 'x86_64',
    size: 5400,
    dependencies: ['libc-sis'],
    description: 'Cryptography and virtual TLS/SSL transport security layer',
    files: ['/usr/lib/libssl.so.3', '/usr/lib/libcrypto.so.3', '/etc/ssl/certs.pem']
  },

  // CLI Utilities
  {
    name: 'curl-virtual',
    version: '8.5.0',
    repo: 'main',
    section: 'net',
    architecture: 'x86_64',
    size: 2600,
    dependencies: ['libc-sis', 'libssl-virtual', 'zlib-virtual'],
    description: 'Command line tool for transferring data with URL syntax',
    files: ['/usr/bin/curl', '/usr/share/man/curl.1']
  },
  {
    name: 'git-core',
    version: '2.43.0',
    repo: 'universe',
    section: 'devel',
    architecture: 'x86_64',
    size: 18500,
    dependencies: ['libc-sis', 'curl-virtual', 'zlib-virtual'],
    description: 'Fast, scalable, distributed revision control system',
    files: ['/usr/bin/git', '/usr/lib/git-core/git-remote-https', '/etc/gitconfig']
  },
  {
    name: 'htop-virtual',
    version: '3.3.0',
    repo: 'universe',
    section: 'utils',
    architecture: 'x86_64',
    size: 1400,
    dependencies: ['libc-sis'],
    description: 'Interactive visual process viewer and hardware monitor for terminal',
    files: ['/usr/bin/htop', '/usr/share/htop/htop.desktop']
  },
  {
    name: 'python3-virtual',
    version: '3.12.2',
    repo: 'main',
    section: 'interpreters',
    architecture: 'x86_64',
    size: 34000,
    dependencies: ['libc-sis', 'libssl-virtual', 'zlib-virtual'],
    description: 'High-level scripting language and standard library environment',
    files: ['/usr/bin/python3', '/usr/bin/pip3', '/usr/lib/python3.12/os.py']
  },
  {
    name: 'neofetch-pro',
    version: '7.1.0',
    repo: 'universe',
    section: 'utils',
    architecture: 'noarch',
    size: 850,
    dependencies: [],
    description: 'A fast, highly customizable system info CLI tool',
    files: ['/usr/bin/neofetch', '/etc/neofetch/config.conf']
  },
  {
    name: 'nginx-virtual',
    version: '1.24.0',
    repo: 'universe',
    section: 'net',
    architecture: 'x86_64',
    size: 8900,
    dependencies: ['libc-sis', 'libssl-virtual'],
    description: 'High-performance HTTP server and reverse proxy daemon',
    files: ['/usr/bin/nginx', '/etc/nginx/nginx.conf', '/etc/nginx/sites-available/default']
  }
];

class PackageManagerService {
  constructor() {
    this.repositories = JSON.parse(JSON.stringify(DEFAULT_REPOSITORIES));
    this.catalog = JSON.parse(JSON.stringify(PACKAGE_DATABASE));
    
    // Default pre-installed core packages
    this.installed = new Map([
      ['libc-sis', { ...this.catalog.find(p => p.name === 'libc-sis'), installedAt: '2026-01-01T00:00:00.000Z', status: 'installed' }],
      ['neofetch-pro', { ...this.catalog.find(p => p.name === 'neofetch-pro'), installedAt: '2026-01-01T00:00:00.000Z', status: 'installed' }]
    ]);

    this.subscribers = new Set();
  }

  getRepositories() {
    return [...this.repositories];
  }

  async updateRepositories() {
    logger.info('Updating virtual package repository indices');
    // Simulate repository refresh
    eventBus.emit('spm:updated', { repos: this.repositories.length, packageCount: this.catalog.length });
    this.notifySubscribers();
    return {
      success: true,
      repoCount: this.repositories.length,
      packageCount: this.catalog.length
    };
  }

  search(query = '') {
    const q = String(query).toLowerCase().trim();
    if (!q) return [...this.catalog];
    return this.catalog.filter(p => 
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.section.toLowerCase().includes(q)
    );
  }

  getPackage(name) {
    return this.catalog.find(p => p.name.toLowerCase() === String(name).toLowerCase()) || null;
  }

  isInstalled(name) {
    return this.installed.has(String(name).toLowerCase());
  }

  getInstalledPackage(name) {
    return this.installed.get(String(name).toLowerCase()) || null;
  }

  getInstalledPackages() {
    return Array.from(this.installed.values());
  }

  resolveDependencies(packageName, visited = new Set()) {
    const target = this.getPackage(packageName);
    if (!target) {
      throw new Error(`Package '${packageName}' not found in any active repository.`);
    }

    if (visited.has(target.name)) {
      return []; // Prevent circular resolution
    }
    visited.add(target.name);

    const requiredToInstall = [];

    for (const depName of target.dependencies) {
      if (!this.isInstalled(depName)) {
        const subDeps = this.resolveDependencies(depName, visited);
        for (const sd of subDeps) {
          if (!requiredToInstall.some(p => p.name === sd.name)) {
            requiredToInstall.push(sd);
          }
        }
        const depPkg = this.getPackage(depName);
        if (depPkg && !requiredToInstall.some(p => p.name === depPkg.name)) {
          requiredToInstall.push(depPkg);
        }
      }
    }

    if (!this.isInstalled(target.name) && !requiredToInstall.some(p => p.name === target.name)) {
      requiredToInstall.push(target);
    }

    return requiredToInstall;
  }

  async install(packageName) {
    const pkg = this.getPackage(packageName);
    if (!pkg) {
      throw new Error(`Package '${packageName}' does not exist in repositories.`);
    }

    if (this.isInstalled(pkg.name)) {
      return {
        success: true,
        alreadyInstalled: true,
        package: pkg.name
      };
    }

    // Resolve full dependency chain
    const toInstall = this.resolveDependencies(pkg.name);
    const installedList = [];

    for (const item of toInstall) {
      // Simulate file creation in virtual FS
      for (const filePath of item.files) {
        try {
          await fsService.writeFile(filePath, `/* Virtual Binary: ${item.name} v${item.version} */`);
        } catch (_) {}
      }

      const installedRecord = {
        ...item,
        installedAt: new Date().toISOString(),
        status: 'installed'
      };

      this.installed.set(item.name.toLowerCase(), installedRecord);
      installedList.push(item.name);
      logger.info('Package installed', { name: item.name, version: item.version });
    }

    eventBus.emit('spm:installed', { package: pkg.name, installedChain: installedList });
    this.notifySubscribers();

    return {
      success: true,
      package: pkg.name,
      installedCount: installedList.length,
      installedChain: installedList
    };
  }

  async remove(packageName, force = false) {
    const nameLower = String(packageName).toLowerCase();
    if (!this.installed.has(nameLower)) {
      throw new Error(`Package '${packageName}' is not currently installed.`);
    }

    // Check for reverse dependencies unless force is specified
    if (!force) {
      const dependentPackages = [];
      for (const [installedName, info] of this.installed.entries()) {
        if (installedName !== nameLower && info.dependencies.map(d => d.toLowerCase()).includes(nameLower)) {
          dependentPackages.push(info.name);
        }
      }

      if (dependentPackages.length > 0) {
        throw new Error(`Cannot remove '${packageName}': required by installed package(s): ${dependentPackages.join(', ')}.`);
      }
    }

    const removedRecord = this.installed.get(nameLower);
    // Clean up virtual files
    for (const filePath of removedRecord.files) {
      try {
        await fsService.delete(filePath);
      } catch (_) {}
    }

    this.installed.delete(nameLower);
    logger.info('Package removed', { name: packageName });
    eventBus.emit('spm:removed', { package: packageName });
    this.notifySubscribers();

    return {
      success: true,
      package: packageName
    };
  }

  async verify(packageName) {
    const pkg = this.getInstalledPackage(packageName);
    if (!pkg) {
      throw new Error(`Package '${packageName}' is not installed.`);
    }

    const missingFiles = [];
    for (const filePath of pkg.files) {
      try {
        await fsService.readFile(filePath);
      } catch (_) {
        missingFiles.push(filePath);
      }
    }

    return {
      package: pkg.name,
      verified: missingFiles.length === 0,
      missingFiles,
      totalFiles: pkg.files.length
    };
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  notifySubscribers() {
    const installedArr = this.getInstalledPackages();
    this.subscribers.forEach(cb => {
      try { cb(installedArr); } catch (_) {}
    });
  }
}

export const packageManagerService = new PackageManagerService();
export default packageManagerService;