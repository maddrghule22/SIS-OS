import React, { useState, useEffect, useRef } from 'react';
import { systemService } from '../../services/systemService.js';
import { processService } from '../../services/processService.js';
import { virtualProcessService } from '../../services/virtualProcessService.js';
import { Activity, Cpu, HardDrive, Wifi, RefreshCw, Clock, ArrowUpDown, Terminal as TermIcon, Trash2 } from 'lucide-react';

const MAX_HISTORY_SAMPLES = 60;

export const TaskManagerApp = () => {
  const [activeTab, setActiveTab] = useState('performance'); // 'performance' | 'processes' | 'virtual'
  const [cpuHistory, setCpuHistory] = useState(() => Array.from({ length: 30 }, () => 15));
  const [cpuData, setCpuData] = useState({ overall: 15, cores: [15, 12, 18, 14] });
  const [memData, setMemData] = useState({ totalBytes: 8589934592, usedBytes: 3221225472, freeBytes: 5368709120, usagePercent: 37 });
  const [sysInfo, setSysInfo] = useState(null);
  const [processes, setProcesses] = useState([]);
  const [vProcesses, setVProcesses] = useState(() => virtualProcessService.listProcesses());
  const [searchProcess, setSearchProcess] = useState('');
  const [sortBy, setSortBy] = useState('mem'); // 'cpu' | 'mem' | 'name' | 'pid'
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadStatic() {
      const info = await systemService.getSystemInfo();
      if (isMounted) setSysInfo(info);
    }
    loadStatic();

    const fetchMetrics = async () => {
      const cpu = await systemService.getCpuUsage();
      const mem = await systemService.getMemoryInfo();
      if (isMounted) {
        setCpuData(cpu);
        setMemData(mem);
        setCpuHistory(prev => {
          const next = [...prev, cpu.overall];
          return next.length > MAX_HISTORY_SAMPLES ? next.slice(next.length - MAX_HISTORY_SAMPLES) : next;
        });
      }
    };

    fetchMetrics();
    const timer = setInterval(fetchMetrics, 1500);

    return () => {
      isMounted = false;
      clearInterval(timer);
    };
  }, []);

  const loadProcesses = async () => {
    setIsRefreshing(true);
    const list = await processService.list();
    setProcesses(list);
    setIsRefreshing(false);
  };

  useEffect(() => {
    if (activeTab === 'processes') {
      loadProcesses();
    }
  }, [activeTab]);

  useEffect(() => {
    const unsub = virtualProcessService.subscribe(updated => {
      setVProcesses(updated);
    });
    return unsub;
  }, []);

  const formatUptime = (seconds) => {
    if (!seconds) return '1 hour 24 minutes';
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    const parts = [];
    if (d > 0) parts.push(`${d} day${d > 1 ? 's' : ''}`);
    if (h > 0) parts.push(`${h} hour${h > 1 ? 's' : ''}`);
    parts.push(`${m} minute${m > 1 ? 's' : ''}`);
    return parts.join(' ');
  };

  const filteredProcesses = processes.filter(p =>
    p.name.toLowerCase().includes(searchProcess.toLowerCase()) ||
    String(p.pid).includes(searchProcess)
  ).sort((a, b) => {
    if (sortBy === 'pid') return a.pid - b.pid;
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    return (b.mem || b.memory || '').localeCompare(a.mem || a.memory || '');
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#070a12', color: 'var(--text-main)' }}>
      {/* Header Tabs */}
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

        <button
          onClick={() => setActiveTab('virtual')}
          style={{
            background: activeTab === 'virtual' ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
            border: 'none',
            borderBottom: activeTab === 'virtual' ? '2px solid var(--accent-color)' : '2px solid transparent',
            color: activeTab === 'virtual' ? 'var(--accent-color)' : 'var(--text-muted)',
            fontSize: '13px',
            fontWeight: '600',
            cursor: 'pointer',
            padding: '8px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <TermIcon size={15} /> Virtual Tasks ({vProcesses.length})
        </button>
      </div>

      {/* Tab Content */}
      <div style={{ flex: 1, padding: '16px', overflowY: 'auto' }}>
        {activeTab === 'performance' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Top Metric Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
              {/* CPU Gauge & SVG Graph */}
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

                {/* SVG Graph bounded buffer */}
                <svg viewBox="0 0 100 30" style={{ width: '100%', height: '60px', overflow: 'visible' }}>
                  <polyline
                    fill="none"
                    stroke="var(--accent-color)"
                    strokeWidth="2.5"
                    points={cpuHistory.map((val, i) => `${(i / (cpuHistory.length - 1 || 1)) * 100},${30 - (val / 100) * 30}`).join(' ')}
                  />
                </svg>

                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px' }}>
                  Model: {sysInfo?.cpuModel || 'x86-64 Multi-Core CPU'} ({cpuData.cores?.length || 4} Logical Cores)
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

            {/* System Info Diagnostics */}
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
                <div style={{ fontSize: '13px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={13} color="var(--accent-color)" /> {formatUptime(sysInfo?.uptime || sysInfo?.uptimeSeconds)}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'processes' && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '12px' }}>
            {/* Search Toolbar */}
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
              <div style={{ padding: '8px 12px', background: 'rgba(15, 23, 42, 0.8)', fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', display: 'grid', gridTemplateColumns: '80px 1fr 100px 90px', borderBottom: '1px solid var(--glass-border)' }}>
                <span onClick={() => setSortBy('pid')} style={{ cursor: 'pointer' }}>PID</span>
                <span onClick={() => setSortBy('name')} style={{ cursor: 'pointer' }}>Process Image</span>
                <span onClick={() => setSortBy('mem')} style={{ cursor: 'pointer' }}>Memory</span>
                <span onClick={() => setSortBy('cpu')} style={{ cursor: 'pointer' }}>CPU</span>
              </div>

              <div style={{ flex: 1, overflowY: 'auto' }}>
                {filteredProcesses.map((p) => (
                  <div
                    key={p.pid}
                    style={{
                      padding: '8px 12px',
                      fontSize: '12px',
                      display: 'grid',
                      gridTemplateColumns: '80px 1fr 100px 90px',
                      alignItems: 'center',
                      borderBottom: '1px solid rgba(255,255,255,0.03)'
                    }}
                  >
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{p.pid}</span>
                    <span style={{ fontWeight: '500', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
                    <span style={{ color: 'var(--text-muted)' }}>{p.mem || p.memory}</span>
                    <span style={{ color: '#10b981' }}>{p.cpu || '0%'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Virtual Subsystem Tasks */}
        {activeTab === 'virtual' && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Simulated POSIX process scheduler with CPU quantum & memory quota enforcement
              </div>
              <button
                onClick={() => {
                  virtualProcessService.spawn(`task_${Date.now().toString().slice(-4)}`, 'User spawned test worker', { priority: 'normal', memoryQuota: 48 });
                }}
                style={{
                  padding: '5px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--accent-color)',
                  color: '#000',
                  fontWeight: 'bold',
                  fontSize: '11px',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                + Spawn Worker Task
              </button>
            </div>

            <div style={{ flex: 1, background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div style={{ padding: '8px 12px', background: 'rgba(15, 23, 42, 0.8)', fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', display: 'grid', gridTemplateColumns: '70px 180px 100px 90px 140px 100px 70px', borderBottom: '1px solid var(--glass-border)' }}>
                <span>PID</span>
                <span>Task Name</span>
                <span>State</span>
                <span>CPU %</span>
                <span>Memory</span>
                <span>Priority</span>
                <span style={{ textAlign: 'right' }}>Action</span>
              </div>

              <div style={{ flex: 1, overflowY: 'auto' }}>
                {vProcesses.map((proc) => (
                  <div
                    key={proc.pid}
                    style={{
                      padding: '8px 12px',
                      fontSize: '12px',
                      display: 'grid',
                      gridTemplateColumns: '70px 180px 100px 90px 140px 100px 70px',
                      alignItems: 'center',
                      borderBottom: '1px solid rgba(255,255,255,0.03)'
                    }}
                  >
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{proc.pid}</span>
                    <span style={{ fontWeight: '500', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {proc.name}
                      {proc.isSystem && (
                        <span style={{ fontSize: '9px', background: 'rgba(0, 242, 254, 0.15)', color: 'var(--accent-color)', padding: '1px 4px', borderRadius: '2px' }}>
                          SYS
                        </span>
                      )}
                    </span>
                    <span>
                      <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '3px', background: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>
                        {proc.state}
                      </span>
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: '#10b981' }}>{proc.cpuUsage}%</span>
                    <span style={{ color: 'var(--text-muted)' }}>{proc.memoryUsed} MB / {proc.memoryQuota} MB</span>
                    <span style={{ textTransform: 'capitalize' }}>{proc.priority}</span>
                    <span style={{ textAlign: 'right' }}>
                      {!proc.isSystem && (
                        <button
                          onClick={() => virtualProcessService.kill(proc.pid)}
                          style={{
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-sm)',
                            background: 'rgba(239, 68, 68, 0.15)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            color: '#f87171',
                            fontSize: '11px',
                            cursor: 'pointer'
                          }}
                        >
                          Kill
                        </button>
                      )}
                    </span>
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
