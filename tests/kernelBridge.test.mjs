import test from 'node:test';
import assert from 'node:assert/strict';
import { kernelBridge } from '../src/services/kernelBridge.js';

test('Kernel Bridge - retrieves metadata and subsystem status', () => {
  const meta = kernelBridge.getKernelMetadata();
  assert.equal(meta.name, 'SIS-Kernel64');
  assert.ok(meta.targetArch.includes('x86_64'));
  assert.ok(meta.subsystems.memoryManager);
  assert.ok(meta.subsystems.scheduler);
  assert.ok(meta.subsystems.interrupts);
});
