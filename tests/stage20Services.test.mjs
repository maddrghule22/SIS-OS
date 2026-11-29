import test from 'node:test';
import assert from 'node:assert/strict';
import { workflowService } from '../src/services/workflowService.js';
import { appRegistry } from '../src/services/appRegistry.js';

test('Stage 20: Automation workflow creation, execution & toggle', async () => {
  const wfs = workflowService.getWorkflows();
  assert.ok(wfs.length >= 3);

  const custom = workflowService.createWorkflow({
    name: 'Test Audit Workflow',
    description: 'Logs and sets balanced power',
    steps: [
      { type: 'power.setPlan', params: { plan: 'balanced' } },
      { type: 'log', params: { message: 'Stage 20 test executed' } }
    ]
  });

  const res = await workflowService.runWorkflow(custom.id);
  assert.equal(res.status, 'success');
  assert.equal(res.stepResults.length, 2);

  workflowService.toggleWorkflow(custom.id);
  await assert.rejects(async () => workflowService.runWorkflow(custom.id), /disabled/);

  assert.equal(workflowService.deleteWorkflow(custom.id), true);
});

test('Stage 20: Automation Studio App Registry entry', () => {
  const app = appRegistry.getById('automationStudio');
  assert.ok(app);
  assert.equal(app.name, 'Automation');
  assert.equal(app.icon, 'Workflow');
});
