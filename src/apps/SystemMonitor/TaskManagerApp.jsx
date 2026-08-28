import React, { useState, useEffect, useRef } from 'react';
import { systemService } from '../../services/systemService';
import { processService } from '../../services/processService';
import { notificationService } from '../../services/notificationService';
import { Activity, Cpu, HardDrive, Wifi, XCircle, RefreshCw } from 'lucide-react';

export const TaskManagerApp = () => {
  const [activeTab, setActiveTab] = useState('performance'); // 'performance' | 'processes'
  const [cpuHistory, setCpuHistory] = useState([12, 18, 22, 19, 25, 20, 28, 16, 24, 21]);
  const [cpuData, setCpuData] = useState({ overall: 20, cores: [20, 18, 22, 19] });
  const [memData, setMemData] = useState({ totalBytes: 8589934592, usedBytes: 3221225472, freeBytes: 5368709120, usagePercent: 37 });
  const [sysInfo, setSysInfo] = useState(null);
  const [processes, setProcesses] = useState([]);
  const [searchProcess, setSearchProcess] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    async function fetchStaticInfo() {
      const info = await systemService.getSystemInfo();
      setSysInfo(info);
    }
    fetchStaticInfo();

    const fetchTelemetry = async () => {
      const cpu = await systemService.getCpuUsage();
      const mem = await systemService.getMemoryInfo();
      setCpuData(cpu);
      setMemData(mem);
      setCpuHistory(prev => [...prev.slice(1), cpu.overall]);
    };

    fetchTelemetry();
    const interval = setInterval(fetchTelemetry, 1500);
    return () => clearInterval(interval);
  }, []);

  const loadProcesses = async () => {
    setIsRefreshing(true);
    const list = await processService.getProcessList();
    setProcesses(list);
    setIsRefreshing(false);
  };

  useEffect(() => {
    if (activeTab === 'processes') {
      loadProcesses();
    }
  }, [activeTab]);

  const handleEndTask = async (pid, name) => {
    if (!confirm(`End process ${name} (PID: ${pid})?`)) return;
    const res = await processService.killProcess(pid);
    if (res.success) {
      notificationService.notify({
        title: 'Task Ended',
        message: `Process ${name} (PID: ${pid}) was terminated.`,
        type: 'info'
      });
      loadProcesses();
    } else {
      notificationService.notify({
        title: 'Task Kill Failed',
        message: res.error || 'Access denied',
        type: 'error'
      });
    }
  };

  const filteredProcesses = processes.filter(p => 
    p.name.toLowerCase().includes(searchProcess.toLowerCase()) || 
    String(p.pid).includes(searchProcess)
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#070a12', color: 'var(--text-main)' }}>
      {/* Tab Header Bar */}
      <div
        style={{
          height: '42px',
          borderBottom: '1px solid var(--glass-border)',
          background: 'rgba(15, 23, 42, 0.8)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '0 16px'
        }}
      >
        <button
          onClick={() => setActiveTab('performance')}
          style={{
            background: activeTab === 'performance' ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
            border: 'none',
            borderBottom: activeTab === 'performance' ? '2px solid var(--accent-color)' : '2px solid transparent',
            color: activeTab === 'performance' ? 'var(--accent-color)' : 'var(--text-muted)',
            fontSize: '13px',
            fontWeight: '600',
            cursor: 'pointer',
            padding: '8px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Activity size={15} /> Performance
        </button>

        <button
          onClick={() => setActiveTab('processes')}
          style={{
            background: activeTab === 'processes' ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
            border: 'none',
            borderBottom: activeTab === 'processes' ? '2px solid var(--accent-color)' : '2px solid transparent',
            color: activeTab === 'processes' ? 'var(--accent-color)' : 'var(--text-muted)',
            fontSize: '13px',
            fontWeight: '600',
            cursor: 'pointer',
            padding: '8px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Cpu size={15} /> Processes ({processes.length})
        </button>
      </div>

      {/* Tab Content */}
      <div style={{ flex: 1, padding: '16px', overflowY: 'auto' }}>
        {activeTab === 'performance' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Top Metric Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
              {/* CPU Gauge */}
              <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Cpu size={18} color="var(--accent-color)" />
                    <span style={{ fontSize: '14px', fontWeight: '600' }}>CPU Load</span>
                  </div>
                  <span style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--accent-color)' }}>
                    {cpuData.overall}%
                  </span>
                </div>

                {/* SVG Graph */}
                <svg viewBox="0 0 100 30" style={{ width: '100%', height: '55px', overflow: 'visible' }}>
                  <polyline
                    fill="none"
                    stroke="var(--accent-color)"
                    strokeWidth="2.5"
                    points={cpuHistory.map((val, i) => `${i * 11.1},${30 - (val / 100) * 30}`).join(' ')}
                  />
                </svg>

                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px' }}>
                  Model: {sysInfo?.cpuModel || 'x86-64 Multi-Core CPU'} ({cpuData.cores?.length || 4} Cores)
                </div>
              </div>

              {/* Memory Gauge */}
              <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <HardDrive size={18} color="#10b981" />
                    <span style={{ fontSize: '14px', fontWeight: '600' }}>Memory Usage</span>
                  </div>
                  <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#10b981' }}>
                    {memData.usagePercent}%
                  </span>
                </div>

                <div style={{ width: '100%', height: '10px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '5px', overflow: 'hidden', marginTop: '16px', marginBottom: '16px' }}>
                  <div style={{ width: `${memData.usagePercent}%`, height: '100%', background: '#10b981', borderRadius: '5px', transition: 'width 0.4s ease' }} />
                </div>

                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Used: {Math.round(memData.usedBytes / (1024 * 1024))} MB / {Math.round(memData.totalBytes / (1024 * 1024))} MB Total
                </div>
              </div>
            </div>

            {/* System Specs Diagnostic Summary */}
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--glass-border)', padding: '16px', borderRadius: 'var(--radius-md)', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Host Platform</span>
                <div style={{ fontSize: '13px', fontWeight: '600' }}>{sysInfo?.hostPlatform} ({sysInfo?.hostArch})</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Hostname</span>
                <div style={{ fontSize: '13px', fontWeight: '600' }}>{sysInfo?.hostname}</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>System Uptime</span>
                <div style={{ fontSize: '13px', fontWeight: '600' }}>{Math.floor((sysInfo?.uptimeSeconds || 0) / 60)} minutes</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'processes' && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '12px' }}>
            {/* Search & Refresh Toolbar */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                placeholder="Filter by process name or PID..."
                value={searchProcess}
                onChange={(e) => setSearchProcess(e.target.value)}
                style={{
                  flex: 1,
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid var(--glass-border)',
                  color: 'var(--text-main)',
                  fontSize: '12px',
                  outline: 'none'
                }}
              />
              <button
                onClick={loadProcesses}
                style={{
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid var(--glass-border)',
                  color: 'var(--text-main)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '12px'
                }}
              >
                <RefreshCw size={13} className={isRefreshing ? 'spin' : ''} /> Refresh
              </button>
            </div>

            {/* Process List Table */}
            <div style={{ flex: 1, background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div style={{ padding: '8px 12px', background: 'rgba(15, 23, 42, 0.8)', fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', display: 'grid', gridTemplateColumns: '80px 1fr 100px 90px 80px', borderBottom: '1px solid var(--glass-border)' }}>
                <span>PID</span>
                <span>Process Image</span>
                <span>Memory</span>
                <span>CPU</span>
                <span>Action</span>
              </div>

              <div style={{ flex: 1, overflowY: 'auto' }}>
                {filteredProcesses.map((p) => (
                  <div
                    key={p.pid}
                    style={{
                      padding: '8px 12px',
                      fontSize: '12px',
                      display: 'grid',
                      gridTemplateColumns: '80px 1fr 100px 90px 80px',
                      alignItems: 'center',
                      borderBottom: '1px solid rgba(255,255,255,0.03)'
                    }}
                  >
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{p.pid}</span>
                    <span style={{ fontWeight: '500', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
                    <span style={{ color: 'var(--text-muted)' }}>{p.mem}</span>
                    <span style={{ color: '#10b981' }}>{p.cpu}</span>
                    <button
                      onClick={() => handleEndTask(p.pid, p.name)}
                      style={{
                        background: 'rgba(239, 68, 68, 0.2)',
                        color: '#ef4444',
                        border: 'none',
                        borderRadius: 'var(--radius-sm)',
                        padding: '3px 8px',
                        fontSize: '11px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '2px'
                      }}
                    >
                      <XCircle size={11} /> End
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
