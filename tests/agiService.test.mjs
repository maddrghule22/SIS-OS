import test from 'node:test';
import assert from 'node:assert/strict';

import { agiService } from '../src/services/agiService.js';
import { appRegistry } from '../src/services/appRegistry.js';

test('AGI Core: System analysis & health diagnostics reasoning', async () => {
  const analysis = agiService.analyzeSystem();
  assert.ok(analysis.score >= 0 && analysis.score <= 100);
  assert.equal(typeof analysis.antivirusProtected, 'boolean');

  const res = await agiService.processPrompt('Diagnose system health');
  assert.equal(res.role, 'assistant');
  assert.ok(res.traces.some(t => t.tool.includes('telemetryService.collectSnapshot')));
  assert.ok(res.text.includes('Readiness Score'));
});

test('AGI Core: Antivirus scan, workflow execution & app launching', async () => {
  const avReply = await agiService.processPrompt('Scan for viruses');
  assert.ok(avReply.traces.some(t => t.tool.includes('antivirusService.runScan')));
  assert.ok(avReply.text.includes('SIS Defender'));

  const wfReply = await agiService.processPrompt('Optimize performance');
  assert.ok(wfReply.traces.some(t => t.tool.includes('workflowService.runWorkflow')));
  assert.ok(wfReply.text.includes('Developer High-Performance Setup'));

  const openReply = await agiService.processPrompt('Open DOOM');
  assert.equal(openReply.launchAppId, 'doom');
  assert.ok(openReply.traces.some(t => t.tool.includes("openWindow('doom')")));
});

test('AGI Core: App Registry entry & history management', () => {
  const app = appRegistry.getById('agiCore');
  assert.ok(app);
  assert.equal(app.name, 'SIS AGI');
  assert.equal(app.icon, 'Sparkles');

  agiService.clearHistory();
  assert.equal(agiService.getHistory().length, 1);
});
