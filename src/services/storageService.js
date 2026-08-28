import { eventBus } from './eventBus.js';

export const storageService = {
  async listVolumes() {
    if (typeof window !== 'undefined' && window.sisOS?.storage?.listVolumes) {
      try {
        const res = await window.sisOS.storage.listVolumes();
        if (res?.success) return res.volumes;
      } catch (_) {}
    }

    return [
      {
        id: 'vol_c',
        name: 'System Disk (C:)',
        mountPoint: 'C:\\',
        filesystem: 'NTFS',
        total: 512 * 1024 * 1024 * 1024,
        used: 160 * 1024 * 1024 * 1024,
        free: 352 * 1024 * 1024 * 1024,
        usagePercent: 31,
        removable: false
      }
    ];
  },

  async getVolumeInfo(mountPoint) {
    if (typeof window !== 'undefined' && window.sisOS?.storage?.getVolumeInfo) {
      try {
        const res = await window.sisOS.storage.getVolumeInfo(mountPoint);
        if (res?.success) return res.volume;
      } catch (_) {}
    }
    const list = await this.listVolumes();
    return list[0];
  }
};

export default storageService;
