import React, { useState, useEffect, useRef } from 'react';
import { logger } from '../../services/logger.js';
import { cronService } from '../../services/cronService.js';
import { notificationService } from '../../services/notificationService.js';
import {
  FileText,
  Search,
  Trash2,
  Download,
  Copy,
  Clock,
  Play,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  Calendar,
  Layers,
  RefreshCw,
  Sliders
} from 'lucide-react';

const LEVEL_COLORS = {
  DEBUG: { bg: 'rgba(100, 116, 139, 0.2)', text: '#94a3b8', border: '#475569' },
  INFO: { bg: 'rgba(0, 242, 254, 0.15)', text: '#00f2fe', border: '#0891b2' },
  WARN: { bg: 'rgba(245, 158, 11, 0.15)', text: '#f59e0b', border: '#d97706' },
  ERROR: { bg: 'rgba(239, 68, 68, 0.2)', text: '#ef4444', border: '#b91c1c' },
  FATAL: { bg: 'rgba(220, 38, 38, 0.3)', text: '#fca5a5', border: '#ef4444' }
};

export const LogViewerApp = () => {
  const [activeTab, setActiveTab] = useState('logs'); // 'logs' | 'cron'
  const [logs, setLogs] = useState(() => logger.getLogs());
  const [cronJobs, setCronJobs] = useState(() => cronService.getJobs());
  const [selectedLevel, setSelectedLevel] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  const [selectedLog, setSelectedLog] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    const unsubLogger = logger.subscribe(() => {
      setLogs(logger.getLogs());
    });

    const unsubCron = cronService.subscribe(data => {
      setCronJobs([...data.jobs]);
    });

    return () => {
      unsubLogger();
      unsubCron();
    };
  }, []);

  useEffect(() => {
    if (autoScroll && activeTab === 'logs') {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs.length, autoScroll, activeTab]);

  const handleClearLogs = () => {
    logger.clearLogs();
    setLogs([]);
    setSelectedLog(null);
    notificationService.notify({ title: 'Logs Cleared', message: 'System log buffer wiped', type: 'info' });
  };

  const handleExportLogs = () => {
    const jsonStr = JSON.stringify(logs, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sis-os-journal-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notificationService.notify({ title: 'Export Complete', message: 'System journal exported as JSON', type: 'success' });
  };

  const handleCopyLog = (entry) => {
    const str = `[${entry.timestamp}] [${entry.level}] ${entry.message} ${entry.context ? JSON.stringify(entry.context) : ''}`;
    navigator.clipboard?.writeText(str);
    notificationService.notify({ title: 'Copied', message: 'Log entry copied to clipboard', type: 'info' });
  };

  const handleTriggerCron = async (jobId) => {
    try {
      const res = await cronService.triggerJob(jobId);
      notificationService.notify({
        title: 'Task Executed',
        message: `${res.jobName}: ${res.status}`,
        type: res.status === 'success' ? 'success' : 'error'
      });
    } catch (err) {
      notificationService.notify({ title: 'Trigger Failed', message: err.message, type: 'error' });
    }
  };

  const filteredLogs = logs.filter(l => {
    const matchesLevel = selectedLevel === 'ALL' || l.level === selectedLevel;
    const matchesSearch = !searchQuery ||
      l.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (l.context && JSON.stringify(l.context).toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesLevel && matchesSearch;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#070a12', color: 'var(--text-main)', fontFamily: 'var(--font-sans)' }}>
      {/* Top Header Toolbar */}
      <div
        style={{
          padding: '10px 14px',
          background: 'rgba(255, 255, 255, 0.03)',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ padding: '6px', borderRadius: '6px', background: 'rgba(0, 242, 254, 0.15)', color: 'var(--accent-color)' }}>
            <FileText size={18} />
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 'bold' }}>System Journal & Diagnostics</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              {logs.length} logged events &bull; {cronJobs.length} active scheduled daemons
            </div>
          </div>
        </div>

        {/* View Switcher */}
        <div style={{ display: 'flex', gap: '4px', background: 'rgba(0,0,0,0.3)', padding: '2px', borderRadius: 'var(--radius-sm)' }}>
          <button
            onClick={() => setActiveTab('logs')}
            style={{
              padding: '4px 10px',
              borderRadius: '4px',
              border: 'none',
              background: activeTab === 'logs' ? 'var(--accent-color)' : 'transparent',
              color: activeTab === 'logs' ? '#000' : 'var(--text-muted)',
              fontSize: '11px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            Live Journal
          </button>
          <button
            onClick={() => setActiveTab('cron')}
            style={{
              padding: '4px 10px',
              borderRadius: '4px',
              border: 'none',
              background: activeTab === 'cron' ? 'var(--accent-color)' : 'transparent',
              color: activeTab === 'cron' ? '#000' : 'var(--text-muted)',
              fontSize: '11px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            Cron Daemons
          </button>
        </div>
      </div>

      {activeTab === 'logs' && (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          {/* Filter Bar */}
          <div
            style={{
              padding: '8px 14px',
              background: 'rgba(0,0,0,0.2)',
              borderBottom: '1px solid var(--glass-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              flexWrap: 'wrap'
            }}
          >
            {/* Search Input */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1, minWidth: '180px', background: 'rgba(255,255,255,0.06)', padding: '4px 8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--glass-border)' }}>
              <Search size={13} color="var(--text-muted)" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Filter messages or context..."
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#fff',
                  fontSize: '11px',
                  width: '100%',
                  fontFamily: 'var(--font-mono)'
                }}
              />
            </div>

            {/* Level Selector */}
            <div style={{ display: 'flex', gap: '4px' }}>
              {['ALL', 'INFO', 'WARN', 'ERROR', 'DEBUG'].map(lvl => (
                <button
                  key={lvl}
                  onClick={() => setSelectedLevel(lvl)}
                  style={{
                    padding: '3px 7px',
                    borderRadius: '4px',
                    border: 'none',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    background: selectedLevel === lvl ? 'var(--accent-color)' : 'rgba(255,255,255,0.06)',
                    color: selectedLevel === lvl ? '#000' : 'var(--text-muted)',
                    cursor: 'pointer'
                  }}
                >
                  {lvl}
                </button>
              ))}
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                onClick={() => setAutoScroll(!autoScroll)}
                style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  background: autoScroll ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255,255,255,0.06)',
                  border: `1px solid ${autoScroll ? '#10b981' : 'var(--glass-border)'}`,
                  color: autoScroll ? '#10b981' : 'var(--text-muted)',
                  fontSize: '10px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Auto-Scroll: {autoScroll ? 'ON' : 'OFF'}
              </button>
              <button
                onClick={handleExportLogs}
                style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid var(--glass-border)',
                  color: 'var(--text-main)',
                  fontSize: '10px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <Download size={11} /> Export
              </button>
              <button
                onClick={handleClearLogs}
                style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid #ef4444',
                  color: '#ef4444',
                  fontSize: '10px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <Trash2 size={11} /> Clear
              </button>
            </div>
          </div>

          {/* Log Stream & Inspector Split View */}
          <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
            {/* Scrollable Log Rows */}
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                padding: '6px',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px'
              }}
            >
              {filteredLogs.map(entry => {
                const colors = LEVEL_COLORS[entry.level] || LEVEL_COLORS.INFO;
                const isSelected = selectedLog?.id === entry.id;
                return (
                  <div
                    key={entry.id}
                    onClick={() => setSelectedLog(entry)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      background: isSelected ? 'rgba(0, 242, 254, 0.12)' : 'transparent',
                      borderLeft: `3px solid ${colors.border}`,
                      cursor: 'pointer',
                      transition: 'background 0.1s'
                    }}
                  >
                    <span style={{ color: 'var(--text-muted)', fontSize: '10px', shrink: 0 }}>
                      {new Date(entry.timestamp).toLocaleTimeString()}
                    </span>
                    <span
                      style={{
                        padding: '1px 5px',
                        borderRadius: '3px',
                        background: colors.bg,
                        color: colors.text,
                        fontWeight: 'bold',
                        fontSize: '9px'
                      }}
                    >
                      {entry.level}
                    </span>
                    <span style={{ color: 'var(--text-main)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {entry.message}
                    </span>
                    {entry.context && (
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)', shrink: 0 }}>
                        {`{...}`}
                      </span>
                    )}
                  </div>
                );
              })}

              {filteredLogs.length === 0 && (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
                  No log entries found matching criteria.
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Side Detail Inspector */}
            {selectedLog && (
              <div
                style={{
                  width: '320px',
                  background: 'rgba(0,0,0,0.5)',
                  borderLeft: '1px solid var(--glass-border)',
                  padding: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                  overflowY: 'auto'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 'bold', color: 'var(--accent-color)' }}>Log Details</span>
                  <button
                    onClick={() => handleCopyLog(selectedLog)}
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                    title="Copy Log"
                  >
                    <Copy size={12} />
                  </button>
                </div>

                <div>Time: <span style={{ color: '#fff' }}>{selectedLog.timestamp}</span></div>
                <div>Level: <span style={{ color: LEVEL_COLORS[selectedLog.level]?.text || '#fff', fontWeight: 'bold' }}>{selectedLog.level}</span></div>
                <div>Message: <div style={{ color: '#fff', marginTop: '3px', wordBreak: 'break-word' }}>{selectedLog.message}</div></div>

                {selectedLog.context && (
                  <div>
                    <div>Context:</div>
                    <pre
                      style={{
                        background: 'rgba(255,255,255,0.04)',
                        padding: '8px',
                        borderRadius: '4px',
                        overflowX: 'auto',
                        color: '#00f2fe',
                        fontSize: '10px',
                        marginTop: '4px'
                      }}
                    >
                      {JSON.stringify(selectedLog.context, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'cron' && (
        <div style={{ flex: 1, padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
            {cronJobs.map(job => (
              <div
                key={job.id}
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--accent-color)' }}>
                    {job.name}
                  </span>
                  <span
                    style={{
                      padding: '2px 6px',
                      borderRadius: '4px',
                      background: job.enabled ? 'rgba(16, 185, 129, 0.15)' : 'rgba(100, 116, 139, 0.2)',
                      color: job.enabled ? '#10b981' : '#94a3b8',
                      fontSize: '10px',
                      fontWeight: 'bold'
                    }}
                  >
                    {job.enabled ? 'ACTIVE' : 'PAUSED'}
                  </span>
                </div>

                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {job.description}
                </div>

                <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <div>Cycle: Every {job.intervalSec} seconds</div>
                  <div>Runs: {job.runCount} times</div>
                  <div>Last Run: {job.lastRun ? new Date(job.lastRun).toLocaleTimeString() : 'Never'}</div>
                  <div>Result: <span style={{ color: job.lastResult === 'success' ? '#10b981' : '#f59e0b' }}>{job.lastResult}</span></div>
                </div>

                <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                  <button
                    onClick={() => handleTriggerCron(job.id)}
                    style={{
                      flex: 1,
                      padding: '5px 10px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'rgba(0, 242, 254, 0.15)',
                      border: '1px solid var(--accent-color)',
                      color: 'var(--accent-color)',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px'
                    }}
                  >
                    <Play size={11} /> Run Now
                  </button>
                  <button
                    onClick={() => cronService.toggleJob(job.id)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid var(--glass-border)',
                      color: 'var(--text-main)',
                      fontSize: '11px',
                      cursor: 'pointer'
                    }}
                  >
                    {job.enabled ? 'Pause' : 'Resume'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LogViewerApp;
