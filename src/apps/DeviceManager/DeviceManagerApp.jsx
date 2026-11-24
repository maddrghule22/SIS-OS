import React, { useState, useEffect } from 'react';
import { deviceManagerService } from '../../services/deviceManagerService.js';
import { notificationService } from '../../services/notificationService.js';
import {
  Cpu,
  Monitor,
  HardDrive,
  Usb,
  Volume2,
  BatteryCharging,
  Battery,
  Zap,
  Radio,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  Sliders,
  Power,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';

const CATEGORY_ICONS = {
  System: Cpu,
  Display: Monitor,
  Storage: HardDrive,
  USB: Usb,
  Audio: Volume2,
  Serial: Radio,
  Power: BatteryCharging
};

export const DeviceManagerApp = () => {
  const [devices, setDevices] = useState(() => deviceManagerService.getDevices());
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [currentPowerPlan, setCurrentPowerPlan] = useState(() => deviceManagerService.getPowerPlan());

  useEffect(() => {
    const unsub = deviceManagerService.subscribe(updated => {
      setDevices([...updated]);
      setCurrentPowerPlan(deviceManagerService.getPowerPlan());
      if (selectedDevice) {
        setSelectedDevice(updated.find(d => d.id === selectedDevice.id) || null);
      }
    });
    return unsub;
  }, [selectedDevice]);

  const handlePlugUsb = () => {
    try {
      const dev = deviceManagerService.plugUsbDevice({
        name: 'SanDisk Ultra USB 3.1 Flash Drive (32GB)',
        capacityGb: 32
      });
      setSelectedDevice(dev);
      notificationService.notify({
        title: 'Hardware Attached',
        message: `${dev.name} plugged into USB Root Hub`,
        type: 'success'
      });
    } catch (err) {
      notificationService.notify({ title: 'Hardware Error', message: err.message, type: 'error' });
    }
  };

  const handleEject = (id) => {
    try {
      deviceManagerService.ejectDevice(id);
      if (selectedDevice?.id === id) setSelectedDevice(null);
      notificationService.notify({
        title: 'Device Ejected',
        message: 'Virtual peripheral safely detached',
        type: 'info'
      });
    } catch (err) {
      notificationService.notify({ title: 'Eject Error', message: err.message, type: 'error' });
    }
  };

  const handleToggleStatus = (device) => {
    const nextStatus = device.status === 'online' ? 'disabled' : 'online';
    deviceManagerService.setDeviceStatus(device.id, nextStatus);
  };

  const handleSetPowerPlan = (plan) => {
    deviceManagerService.setPowerPlan(plan);
    setCurrentPowerPlan(plan);
    notificationService.notify({
      title: 'Power Profile',
      message: `ACPI Power Plan switched to ${plan.toUpperCase()}`,
      type: 'info'
    });
  };

  const filteredDevices = selectedCategory === 'ALL'
    ? devices
    : devices.filter(d => d.category.toLowerCase() === selectedCategory.toLowerCase());

  const acpiDevice = devices.find(d => d.id === 'power_acpi_0');
  const batteryPercent = acpiDevice?.details?.batteryPercent ?? 100;
  const isCharging = acpiDevice?.details?.isCharging ?? false;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#070a12', color: 'var(--text-main)', fontFamily: 'var(--font-sans)' }}>
      {/* Top Header Card */}
      <div
        style={{
          padding: '12px 16px',
          background: 'rgba(255, 255, 255, 0.03)',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ padding: '6px', borderRadius: '8px', background: 'rgba(0, 242, 254, 0.15)', color: 'var(--accent-color)' }}>
            <Cpu size={20} />
          </div>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 'bold' }}>Hardware Device Manager</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              {devices.length} virtual controllers & peripherals &bull; ACPI Power: {currentPowerPlan.toUpperCase()}
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={handlePlugUsb}
            style={{
              padding: '6px 12px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--accent-color)',
              color: '#000',
              fontWeight: 'bold',
              border: 'none',
              cursor: 'pointer',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Plus size={14} /> Plug Virtual USB
          </button>
        </div>
      </div>

      {/* Main Container Layout */}
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        {/* Left Sidebar Categories */}
        <div
          style={{
            width: '180px',
            background: 'rgba(0, 0, 0, 0.3)',
            borderRight: '1px solid var(--glass-border)',
            padding: '12px 8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px'
          }}
        >
          <div style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', padding: '0 8px 6px 8px' }}>
            Device Buses
          </div>

          {['ALL', 'Display', 'Storage', 'Audio', 'Serial', 'USB', 'Power', 'System'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 10px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                background: selectedCategory === cat ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
                color: selectedCategory === cat ? 'var(--accent-color)' : 'var(--text-muted)',
                fontWeight: selectedCategory === cat ? 'bold' : 'normal',
                fontSize: '12px',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              {cat}
            </button>
          ))}

          {/* ACPI Power Plan Quick Widget */}
          <div style={{ marginTop: 'auto', borderTop: '1px solid var(--glass-border)', paddingTop: '10px' }}>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '4px' }}>
              Power Plan:
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              {['performance', 'balanced', 'powerSaver'].map(plan => (
                <button
                  key={plan}
                  onClick={() => handleSetPowerPlan(plan)}
                  style={{
                    padding: '3px 6px',
                    borderRadius: '4px',
                    border: 'none',
                    fontSize: '10px',
                    fontWeight: currentPowerPlan === plan ? 'bold' : 'normal',
                    background: currentPowerPlan === plan ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255,255,255,0.04)',
                    color: currentPowerPlan === plan ? '#10b981' : 'var(--text-muted)',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  {plan}
                </button>
              ))}
            </div>

            <div style={{ marginTop: '8px', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <BatteryCharging size={13} color="#10b981" />
              <span>{batteryPercent}% {isCharging ? '(Charging)' : ''}</span>
            </div>
          </div>
        </div>

        {/* Center Device List */}
        <div style={{ flex: 1, padding: '12px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {filteredDevices.map(dev => {
            const Icon = CATEGORY_ICONS[dev.category] || Cpu;
            const isSelected = selectedDevice?.id === dev.id;
            return (
              <div
                key={dev.id}
                onClick={() => setSelectedDevice(dev)}
                style={{
                  background: isSelected ? 'rgba(0, 242, 254, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                  border: isSelected ? '1px solid var(--accent-color)' : '1px solid var(--glass-border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  transition: 'background 0.1s'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ padding: '6px', borderRadius: '6px', background: 'rgba(255,255,255,0.06)', color: 'var(--accent-color)' }}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 'bold' }}>{dev.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      Bus: {dev.bus} &bull; Driver: {dev.driver} &bull; VID: {dev.vendorId} PID: {dev.productId}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      background: dev.status === 'online' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                      color: dev.status === 'online' ? '#10b981' : '#ef4444'
                    }}
                  >
                    {dev.status.toUpperCase()}
                  </span>

                  {dev.removable && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEject(dev.id);
                      }}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        background: 'rgba(239, 68, 68, 0.15)',
                        border: '1px solid #ef4444',
                        color: '#ef4444',
                        fontSize: '10px',
                        fontWeight: 'bold',
                        cursor: 'pointer'
                      }}
                      title="Safely Remove / Eject"
                    >
                      Eject
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Detail Pane */}
        {selectedDevice && (
          <div
            style={{
              width: '300px',
              background: 'rgba(0, 0, 0, 0.4)',
              borderLeft: '1px solid var(--glass-border)',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              fontSize: '12px',
              fontFamily: 'var(--font-mono)'
            }}
          >
            <div style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--accent-color)', borderBottom: '1px solid var(--glass-border)', paddingBottom: '6px' }}>
              Device Properties
            </div>

            <div>ID: <span style={{ color: '#fff' }}>{selectedDevice.id}</span></div>
            <div>Name: <span style={{ color: '#fff' }}>{selectedDevice.name}</span></div>
            <div>Bus Type: <span style={{ color: 'var(--accent-color)' }}>{selectedDevice.bus}</span></div>
            <div>Vendor ID: <span style={{ color: '#fff' }}>{selectedDevice.vendorId}</span></div>
            <div>Product ID: <span style={{ color: '#fff' }}>{selectedDevice.productId}</span></div>
            <div>Kernel Driver: <span style={{ color: '#fff' }}>{selectedDevice.driver}</span></div>
            <div>Hot-Pluggable: <span style={{ color: selectedDevice.removable ? '#10b981' : 'var(--text-muted)' }}>{selectedDevice.removable ? 'YES' : 'NO'}</span></div>

            {selectedDevice.details && (
              <div style={{ marginTop: '6px' }}>
                <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>Controller Telemetry:</div>
                <pre
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    padding: '8px',
                    borderRadius: '4px',
                    fontSize: '10px',
                    color: '#00f2fe',
                    overflowX: 'auto'
                  }}
                >
                  {JSON.stringify(selectedDevice.details, null, 2)}
                </pre>
              </div>
            )}

            <button
              onClick={() => handleToggleStatus(selectedDevice)}
              style={{
                marginTop: 'auto',
                padding: '6px 12px',
                borderRadius: 'var(--radius-sm)',
                background: selectedDevice.status === 'online' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                border: `1px solid ${selectedDevice.status === 'online' ? '#ef4444' : '#10b981'}`,
                color: selectedDevice.status === 'online' ? '#ef4444' : '#10b981',
                fontSize: '11px',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              {selectedDevice.status === 'online' ? 'Disable Device' : 'Enable Device'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeviceManagerApp;
