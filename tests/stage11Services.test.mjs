import test from 'node:test';
import assert from 'node:assert/strict';

import { deviceManagerService } from '../src/services/deviceManagerService.js';
import { appRegistry } from '../src/services/appRegistry.js';
import { eventBus } from '../src/services/eventBus.js';

test('Stage 11: Hardware Device Subsystem - default bus enumeration and categories', () => {
  const allDevices = deviceManagerService.getDevices();
  assert.ok(allDevices.length >= 7, 'Should discover all core virtual devices');

  // Verify GPU presence
  const gpu = deviceManagerService.getDeviceById('gpu_disp_0');
  assert.ok(gpu, 'GPU device must exist');
  assert.equal(gpu.bus, 'PCIe');
  assert.equal(gpu.category, 'Display');
  assert.equal(gpu.details.vramMb, 8192);

  // Category filtering
  const storageDevices = deviceManagerService.getDevices('Storage');
  assert.ok(storageDevices.length >= 1);
  assert.ok(storageDevices.some(d => d.id === 'storage_nvme_0'));

  const uart = deviceManagerService.getDeviceById('serial_uart_0');
  assert.ok(uart);
  assert.equal(uart.bus, 'UART');
  assert.equal(uart.details.baudRate, 115200);
});

test('Stage 11: Virtual Peripheral Hot-Plug & Eject Lifecycle', () => {
  let plugEventReceived = null;
  let ejectEventReceived = null;

  const unsubPlug = eventBus.on('device:plugged', (d) => {
    plugEventReceived = d;
  });
  const unsubEject = eventBus.on('device:unplugged', (d) => {
    ejectEventReceived = d;
  });

  // Hot-plug virtual flash drive
  const usbDrive = deviceManagerService.plugUsbDevice({
    name: 'Kingston DataTraveler 64GB',
    capacityGb: 64
  });

  assert.ok(usbDrive.id.startsWith('usb_drive_'));
  assert.equal(usbDrive.removable, true);
  assert.equal(usbDrive.details.capacityGb, 64);
  assert.equal(plugEventReceived?.id, usbDrive.id);
  assert.ok(deviceManagerService.getDeviceById(usbDrive.id));

  // Safe Eject
  const ejected = deviceManagerService.ejectDevice(usbDrive.id);
  assert.equal(ejected, true);
  assert.equal(deviceManagerService.getDeviceById(usbDrive.id), null);
  assert.equal(ejectEventReceived?.id, usbDrive.id);

  unsubPlug();
  unsubEject();
});

test('Stage 11: System Bus Protection & Device Status Control', () => {
  // Attempting to eject non-removable PCIe host bridge must throw
  assert.throws(
    () => deviceManagerService.ejectDevice('pci_bridge_0'),
    /cannot be ejected/
  );

  // Toggle device status
  const dev = deviceManagerService.setDeviceStatus('gpu_disp_0', 'disabled');
  assert.equal(dev.status, 'disabled');

  const reEnabled = deviceManagerService.setDeviceStatus('gpu_disp_0', 'online');
  assert.equal(reEnabled.status, 'online');
});

test('Stage 11: ACPI Power Plan & Battery Management', () => {
  let planEvent = null;
  const unsub = eventBus.on('power:plan_changed', (data) => {
    planEvent = data.powerPlan;
  });

  assert.equal(deviceManagerService.getPowerPlan(), 'balanced');

  deviceManagerService.setPowerPlan('performance');
  assert.equal(deviceManagerService.getPowerPlan(), 'performance');
  assert.equal(planEvent, 'performance');

  deviceManagerService.setPowerPlan('powerSaver');
  assert.equal(deviceManagerService.getPowerPlan(), 'powerSaver');

  // Rejection of invalid plans
  assert.throws(
    () => deviceManagerService.setPowerPlan('turbo_overclock_invalid'),
    /Invalid power plan/
  );

  // Battery status update
  deviceManagerService.setBatteryState(85, false);
  const acpi = deviceManagerService.getDeviceById('power_acpi_0');
  assert.equal(acpi.details.batteryPercent, 85);
  assert.equal(acpi.details.isCharging, false);

  // Restore defaults
  deviceManagerService.setPowerPlan('balanced');
  deviceManagerService.setBatteryState(94, true);
  unsub();
});

test('Stage 11: Device Manager Application - Registry integration', () => {
  const app = appRegistry.getById('deviceManager');
  assert.ok(app, 'deviceManager must be registered in appRegistry');
  assert.equal(app.name, 'Device Manager');
  assert.equal(app.category, 'system');
  assert.equal(app.icon, 'Cpu');
  assert.ok(app.keywords.includes('hardware'));
});
