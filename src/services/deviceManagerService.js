import { eventBus } from './eventBus.js';
import { logger } from './logger.js';

/**
 * SIS OS Virtual Hardware & Peripheral Device Management Subsystem
 * Emulates PCI/PCIe buses, USB controllers, Serial UART ports, and ACPI power management.
 */

const SEEDED_DEVICES = [
  {
    id: 'pci_bridge_0',
    name: 'Intel 82G33/G31 Express PCI Express Root Port',
    category: 'System',
    bus: 'PCIe',
    vendorId: '0x8086',
    productId: '0x29c0',
    status: 'online',
    driver: 'pci.sys',
    removable: false,
    details: { irq: 0, ioBase: '0x0000', ioEnd: '0x0CF8' }
  },
  {
    id: 'gpu_disp_0',
    name: 'NVIDIA GeForce RTX Virtual Accelerator (D3D12/Vulkan)',
    category: 'Display',
    bus: 'PCIe',
    vendorId: '0x10de',
    productId: '0x2484',
    status: 'online',
    driver: 'nvlddmkm.sys',
    removable: false,
    details: { vramMb: 8192, resolution: '1920x1080@60Hz', directX: '12.2', vulkan: '1.3' }
  },
  {
    id: 'storage_nvme_0',
    name: 'Samsung 980 PRO NVMe Virtual Controller',
    category: 'Storage',
    bus: 'PCIe',
    vendorId: '0x144d',
    productId: '0xa809',
    status: 'online',
    driver: 'stornvme.sys',
    removable: false,
    details: { capacityGb: 512, formFactor: 'M.2 2280', readSpeedMB: 7000 }
  },
  {
    id: 'usb_host_0',
    name: 'Intel USB 3.1 eXtensible Host Controller',
    category: 'USB',
    bus: 'PCIe',
    vendorId: '0x8086',
    productId: '0x31a8',
    status: 'online',
    driver: 'usbxhci.sys',
    removable: false,
    details: { protocol: 'USB 3.1 Gen 2 (10Gbps)', ports: 4 }
  },
  {
    id: 'audio_hda_0',
    name: 'Realtek High Definition Audio Synthesizer Controller',
    category: 'Audio',
    bus: 'PCIe',
    vendorId: '0x10ec',
    productId: '0x0892',
    status: 'online',
    driver: 'hdaudio.sys',
    removable: false,
    details: { sampleRate: '48000 Hz', bitDepth: 24, channels: 2 }
  },
  {
    id: 'serial_uart_0',
    name: 'Standard 16550A Serial UART Port (COM1 / Microkernel Bridge)',
    category: 'Serial',
    bus: 'UART',
    vendorId: '0x0000',
    productId: '0x1655',
    status: 'online',
    driver: 'serial.sys',
    removable: false,
    details: { port: 'COM1', baudRate: 115200, ioPort: '0x3F8', irq: 4 }
  },
  {
    id: 'power_acpi_0',
    name: 'Microsoft ACPI-Compliant Control Method Battery',
    category: 'Power',
    bus: 'ACPI',
    vendorId: '0x0001',
    productId: '0x0002',
    status: 'online',
    driver: 'battc.sys',
    removable: false,
    details: { batteryPercent: 94, isCharging: true, healthPercent: 98, powerPlan: 'balanced' }
  }
];

class DeviceManagerService {
  constructor() {
    this.devices = [...SEEDED_DEVICES.map(d => ({ ...d, details: { ...d.details } }))];
    this.listeners = new Set();
  }

  getDevices(category = 'ALL') {
    if (category === 'ALL') return [...this.devices];
    return this.devices.filter(d => d.category.toLowerCase() === category.toLowerCase());
  }

  getDeviceById(id) {
    return this.devices.find(d => d.id === id) || null;
  }

  plugUsbDevice(deviceOptions = {}) {
    const id = `usb_drive_${Date.now()}`;
    const name = deviceOptions.name || 'SanDisk Ultra Luxe USB 3.1 Flash Drive';
    const capacityGb = deviceOptions.capacityGb || 32;

    const newDevice = {
      id,
      name,
      category: 'Storage',
      bus: 'USB',
      vendorId: deviceOptions.vendorId || '0x0781',
      productId: deviceOptions.productId || '0x5583',
      status: 'online',
      driver: 'usbstor.sys',
      removable: true,
      details: {
        capacityGb,
        fileSystem: 'FAT32',
        writeProtected: false,
        speed: 'USB 3.1 (5Gbps)'
      }
    };

    this.devices.push(newDevice);
    logger.info('Virtual peripheral device attached', { id, name });
    eventBus.emit('device:plugged', newDevice);
    this.notify();
    return newDevice;
  }

  ejectDevice(id) {
    const idx = this.devices.findIndex(d => d.id === id);
    if (idx === -1) throw new Error(`Device ${id} not found`);

    const dev = this.devices[idx];
    if (!dev.removable) {
      throw new Error(`Device "${dev.name}" is a critical system bus and cannot be ejected`);
    }

    this.devices.splice(idx, 1);
    logger.info('Virtual peripheral device safely ejected', { id, name: dev.name });
    eventBus.emit('device:unplugged', dev);
    this.notify();
    return true;
  }

  setDeviceStatus(id, newStatus) {
    const dev = this.getDeviceById(id);
    if (!dev) throw new Error(`Device ${id} not found`);
    dev.status = newStatus === 'disabled' ? 'disabled' : 'online';
    logger.info('Device status changed', { id, status: dev.status });
    this.notify();
    return dev;
  }

  setPowerPlan(plan) {
    const validPlans = ['performance', 'balanced', 'powerSaver'];
    if (!validPlans.includes(plan)) {
      throw new Error(`Invalid power plan: ${plan}. Expected: ${validPlans.join(', ')}`);
    }
    const acpi = this.getDeviceById('power_acpi_0');
    if (acpi) {
      acpi.details.powerPlan = plan;
      eventBus.emit('power:plan_changed', { powerPlan: plan });
      logger.info('ACPI Power Plan updated', { plan });
      this.notify();
    }
    return plan;
  }

  getPowerPlan() {
    const acpi = this.getDeviceById('power_acpi_0');
    return acpi?.details?.powerPlan || 'balanced';
  }

  setBatteryState(percent, isCharging = true) {
    const acpi = this.getDeviceById('power_acpi_0');
    if (acpi) {
      acpi.details.batteryPercent = Math.max(0, Math.min(100, parseInt(percent, 10) || 100));
      acpi.details.isCharging = Boolean(isCharging);
      this.notify();
    }
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    const all = this.getDevices();
    this.listeners.forEach(cb => {
      try { cb(all); } catch (_) {}
    });
  }
}

export const deviceManagerService = new DeviceManagerService();
export default deviceManagerService;
