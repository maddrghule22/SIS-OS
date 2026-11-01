import { fsService } from './fsService.js';
import { logger } from './logger.js';
import { eventBus } from './eventBus.js';

/**
 * SIS OS Virtual Disk & Extended Volume Subsystem
 * Creates, formats, mounts, and manages virtual storage volumes (.vdisk).
 */

const STORAGE_KEY = 'SIS_VIRTUAL_DISKS';

class VirtualDiskService {
  constructor() {
    this.disks = this.loadDisks();
    this.listeners = new Set();
  }

  loadDisks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}

    // Default virtual disk volume
    return [
      {
        id: 'vdisk_sys_0',
        label: 'Virtual Data Drive',
        mountPoint: '/mnt/vdisk0',
        capacityBytes: 52428800, // 50 MB
        usedBytes: 1245184, // ~1.2 MB
        filesystem: 'SIS-VFS2',
        status: 'mounted',
        createdAt: new Date().toISOString(),
        isReadOnly: false
      }
    ];
  }

  saveDisks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.disks));
      this.notify();
    } catch (_) {}
  }

  getDisks() {
    return [...this.disks];
  }

  getDiskById(id) {
    return this.disks.find(d => d.id === id) || null;
  }

  async createVirtualDisk(label, capacityMb = 50) {
    if (!label || typeof label !== 'string') {
      throw new Error('Volume label is required');
    }

    const cleanLabel = label.trim().replace(/[^a-zA-Z0-9_\-\s]/g, '');
    const diskId = `vdisk_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const mountIndex = this.disks.length;
    const mountPoint = `/mnt/vdisk${mountIndex}`;

    const newDisk = {
      id: diskId,
      label: cleanLabel,
      mountPoint,
      capacityBytes: capacityMb * 1024 * 1024,
      usedBytes: 1024, // Initial metadata superblock
      filesystem: 'SIS-VFS2',
      status: 'unmounted',
      createdAt: new Date().toISOString(),
      isReadOnly: false
    };

    this.disks.push(newDisk);
    this.saveDisks();
    logger.info('Virtual disk created', { id: diskId, label: cleanLabel, capacityMb });
    eventBus.emit('disk:created', { disk: newDisk });
    return newDisk;
  }

  async mount(diskId) {
    const disk = this.getDiskById(diskId);
    if (!disk) throw new Error(`Disk ${diskId} not found`);
    if (disk.status === 'mounted') return disk;

    // Ensure mount directory exists in VFS
    try {
      await fsService.createDirectory(disk.mountPoint);
    } catch (_) {}

    disk.status = 'mounted';
    this.saveDisks();
    logger.info('Virtual disk mounted', { id: diskId, mountPoint: disk.mountPoint });
    eventBus.emit('disk:mounted', { disk });
    return disk;
  }

  async unmount(diskId) {
    const disk = this.getDiskById(diskId);
    if (!disk) throw new Error(`Disk ${diskId} not found`);
    if (disk.status === 'unmounted') return disk;

    disk.status = 'unmounted';
    this.saveDisks();
    logger.info('Virtual disk unmounted', { id: diskId });
    eventBus.emit('disk:unmounted', { disk });
    return disk;
  }

  async format(diskId, newFilesystem = 'SIS-VFS2') {
    const disk = this.getDiskById(diskId);
    if (!disk) throw new Error(`Disk ${diskId} not found`);

    disk.usedBytes = 1024;
    disk.filesystem = newFilesystem;
    disk.formattedAt = new Date().toISOString();

    // Clean mount point directory if mounted
    if (disk.status === 'mounted') {
      try {
        const entries = await fsService.readDirectory(disk.mountPoint);
        for (const e of (entries.entries || [])) {
          await fsService.delete(e.path, e.isDirectory);
        }
      } catch (_) {}
    }

    this.saveDisks();
    logger.warn('Virtual disk formatted', { id: diskId, filesystem: newFilesystem });
    eventBus.emit('disk:formatted', { disk });
    return disk;
  }

  async deleteDisk(diskId) {
    const disk = this.getDiskById(diskId);
    if (!disk) throw new Error(`Disk ${diskId} not found`);

    if (disk.status === 'mounted') {
      await this.unmount(diskId);
    }

    this.disks = this.disks.filter(d => d.id !== diskId);
    this.saveDisks();
    logger.info('Virtual disk deleted', { id: diskId });
    eventBus.emit('disk:deleted', { diskId });
    return true;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach(cb => {
      try { cb(this.getDisks()); } catch (_) {}
    });
  }
}

export const virtualDiskService = new VirtualDiskService();
export default virtualDiskService;
