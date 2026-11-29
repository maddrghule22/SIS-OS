import React, { useState, useEffect } from 'react';
import { workflowService } from '../../services/workflowService.js';
import { notificationService } from '../../services/notificationService.js';
import { Workflow, Play, CheckCircle2, XCircle, Plus, Trash2 } from 'lucide-react';

export const AutomationStudioApp = () => {
  const [workflows, setWorkflows] = useState(() => workflowService.getWorkflows());
  const [logs, setLogs] = useState(() => workflowService.getExecutionLogs());
  const [selectedId, setSelectedId] = useState(() => workflowService.getWorkflows()[0]?.id || null);

  useEffect(() => {
    return workflowService.subscribe((state) => {
      setWorkflows(state.workflows);
      setLogs(state.logs);
    });
  }, []);

  const selected = workflows.find(w => w.id === selectedId) || workflows[0] || null;

  const handleRun = async (id) => {
    try {
      const res = await workflowService.runWorkflow(id);
      notificationService.notify({
        title: 'Workflow Completed',
        message: `${res.workflowName}: ${res.stepResults.length} steps succeeded`,
        type: 'success'
      });
    } catch (err) {
      notificationService.notify({ title: 'Workflow Error', message: err.message, type: 'error' });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0a0d14', color: '#f3f4f6', fontFamily: 'var(--font-sans, sans-serif)' }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Workflow size={20} color="#ec4899" />
          <span style={{ fontWeight: 600, fontSize: '15px' }}>Automation & Workflow Studio</span>
        </div>
        <span style={{ fontSize: '11px', color: '#94a3b8' }}>{workflows.length} Pipelines Registered</span>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <div style={{ width: '340px', borderRight: '1px solid rgba(255,255,255,0.08)', overflowY: 'auto', padding: '10px' }}>
          {workflows.map(wf => {
            const isSel = selected?.id === wf.id;
            return (
              <div
                key={wf.id}
                onClick={() => setSelectedId(wf.id)}
                style={{
                  padding: '12px',
                  borderRadius: '6px',
                  marginBottom: '6px',
                  cursor: 'pointer',
                  background: isSel ? 'rgba(236, 72, 153, 0.12)' : 'rgba(255,255,255,0.02)',
                  border: isSel ? '1px solid rgba(236, 72, 153, 0.35)' : '1px solid rgba(255,255,255,0.05)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, fontSize: '13px', color: '#fff' }}>{wf.name}</span>
                  <span style={{ fontSize: '10px', color: wf.enabled ? '#10b981' : '#64748b', fontWeight: 700 }}>
                    {wf.enabled ? 'ENABLED' : 'PAUSED'}
                  </span>
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>{wf.description}</div>
                <div style={{ fontSize: '10px', color: '#64748b', marginTop: '6px' }}>Runs: {wf.runCount} • Steps: {wf.steps.length}</div>
              </div>
            );
          })}
        </div>

        <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {selected && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '17px' }}>{selected.name}</h2>
                  <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>{selected.description}</div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => workflowService.toggleWorkflow(selected.id)}
                    style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#cbd5e1', fontSize: '12px', cursor: 'pointer' }}
                  >
                    {selected.enabled ? 'Pause' : 'Enable'}
                  </button>
                  <button
                    onClick={() => handleRun(selected.id)}
                    style={{ padding: '6px 14px', background: '#ec4899', border: 'none', borderRadius: '6px', color: '#fff', fontWeight: 600, fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Play size={14} /> Run Now
                  </button>
                </div>
              </div>

              <div style={{ background: 'rgba(15,23,42,0.5)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ fontSize: '12px', fontWeight: 600, marginBottom: '10px', color: '#cbd5e1' }}>Pipeline Steps</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {selected.steps.map((s, idx) => (
                    <div key={idx} style={{ padding: '8px 12px', background: '#05070d', borderRadius: '6px', fontSize: '12px', fontFamily: 'monospace', display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#ec4899' }}>#{idx + 1} {s.type}</span>
                      <span style={{ color: '#94a3b8' }}>{JSON.stringify(s.params)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ background: '#05070d', padding: '14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)', flex: 1 }}>
                <div style={{ fontSize: '12px', fontWeight: 600, marginBottom: '10px', color: '#94a3b8' }}>Recent Execution History</div>
                {logs.length === 0 ? (
                  <div style={{ fontSize: '12px', color: '#64748b' }}>No runs recorded yet. Click "Run Now" to execute.</div>
                ) : (
                  logs.slice(0, 8).map((log, i) => (
                    <div key={i} style={{ marginBottom: '8px', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#10b981' }}>
                        <CheckCircle2 size={13} />
                        <strong>{log.workflowName}</strong>
                        <span style={{ color: '#64748b', fontSize: '11px' }}>({new Date(log.timestamp).toLocaleTimeString()})</span>
                      </div>
                      <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px', paddingLeft: '19px' }}>
                        {log.stepResults.map(r => r.outcome).join(' → ')}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AutomationStudioApp;
