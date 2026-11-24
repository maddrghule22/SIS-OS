import test from 'node:test';
import assert from 'node:assert/strict';

import { virtualNetworkService } from '../src/services/virtualNetworkService.js';
import { soundThemeService, SOUND_THEMES } from '../src/services/soundThemeService.js';
import { sound } from '../src/services/sound.js';
import { eventBus } from '../src/services/eventBus.js';

test('Stage 8: Virtual Network Subsystem - interface enumeration and state control', () => {
  const ifaces = virtualNetworkService.getInterfaces();
  assert.ok(ifaces.length >= 3, 'Should discover lo, eth0, and wlan0');

  const eth0 = virtualNetworkService.getInterfaceByName('eth0');
  assert.ok(eth0, 'eth0 interface must exist');
  assert.equal(eth0.status, 'up');
  assert.equal(eth0.mtu, 1500);

  // Toggle interface status
  virtualNetworkService.setInterfaceStatus('eth0', 'down');
  assert.equal(virtualNetworkService.getInterfaceByName('eth0').status, 'down');

  virtualNetworkService.setInterfaceStatus('eth0', 'up');
  assert.equal(virtualNetworkService.getInterfaceByName('eth0').status, 'up');
});

test('Stage 8: Virtual DNS Subsystem - lookup, hashing, and custom records', () => {
  // Pre-seeded lookup
  const localIp = virtualNetworkService.resolveDns('localhost');
  assert.equal(localIp, '127.0.0.1');

  const internalIp = virtualNetworkService.resolveDns('sis-os.internal');
  assert.equal(internalIp, '10.0.0.1');

  // IP pass-through
  assert.equal(virtualNetworkService.resolveDns('8.8.4.4'), '8.8.4.4');

  // Dynamic record resolution
  const dynamicIp = virtualNetworkService.resolveDns('test-cloud.example.org');
  assert.ok(/^198\.51\.100\.\d+$/.test(dynamicIp), 'Resolved IP should fall within test block');

  // Custom record insertion
  virtualNetworkService.addDnsRecord('my-server.lan', '192.168.1.200');
  assert.equal(virtualNetworkService.resolveDns('my-server.lan'), '192.168.1.200');
});

test('Stage 8: ICMP Diagnostics Engine - ping telemetry and loss calculation', async () => {
  // Ping localhost (loopback)
  const loopbackReport = await virtualNetworkService.ping('127.0.0.1', 3);
  assert.equal(loopbackReport.sent, 3);
  assert.equal(loopbackReport.received, 3);
  assert.equal(loopbackReport.packetLossPercent, 0);
  assert.ok(loopbackReport.avgLatencyMs !== null);
  assert.equal(loopbackReport.pings.length, 3);

  // Ping domain
  const domainReport = await virtualNetworkService.ping('store.sis-os.org', 2);
  assert.equal(domainReport.sent, 2);
  assert.equal(domainReport.received, 2);
  assert.equal(domainReport.packetLossPercent, 0);
});

test('Stage 8: Packet Capture & Telemetry Subsystem - record and capacity limits', () => {
  virtualNetworkService.clearPacketHistory();
  assert.equal(virtualNetworkService.getPacketHistory().length, 0);

  let eventCaptured = false;
  const unsub = eventBus.on('network:packet', (pkt) => {
    if (pkt.protocol === 'DNS') eventCaptured = true;
  });

  // Inject packets
  virtualNetworkService.recordPacket({
    id: 'pkt_test_1',
    protocol: 'DNS',
    src: '192.168.1.150',
    dst: '1.1.1.1',
    port: 53,
    size: 128,
    timestamp: Date.now(),
    info: 'DNS Query'
  });

  assert.equal(eventCaptured, true, 'eventBus should receive network:packet');
  const history = virtualNetworkService.getPacketHistory();
  assert.equal(history.length, 1);
  assert.equal(history[0].id, 'pkt_test_1');

  unsub();
});

test('Stage 8: Sound Theme Engine - profiles and synthesis configurations', () => {
  const themes = soundThemeService.getAvailableThemes();
  assert.ok(themes.length >= 4, 'Should provide at least 4 sound themes');

  const cyberpunk = soundThemeService.setTheme('cyberpunk');
  assert.equal(cyberpunk.id, 'cyberpunk');
  assert.equal(cyberpunk.waveform, 'sawtooth');

  const retro = soundThemeService.setTheme('retro8bit');
  assert.equal(retro.id, 'retro8bit');
  assert.equal(retro.waveform, 'square');

  // Verify rejection of unknown theme
  assert.throws(
    () => soundThemeService.setTheme('nonexistent_theme'),
    /Unknown sound theme/
  );

  // Return to classic
  soundThemeService.setTheme('classic');
  assert.equal(soundThemeService.getCurrentTheme().id, 'classic');
});

test('Stage 8: Synthesizer Headless Execution Safety', () => {
  // Should execute cleanly without error even in headless Node environment
  sound.playClick();
  sound.playSnap();
  sound.playNotification();
  sound.playError();
  sound.playBootChime();

  soundThemeService.playThemedBoot();
  soundThemeService.playThemedClick();
  soundThemeService.playThemedSuccess();

  assert.ok(sound.getVolume() >= 0 && sound.getVolume() <= 1);
});
