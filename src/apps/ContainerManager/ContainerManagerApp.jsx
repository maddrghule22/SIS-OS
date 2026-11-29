import React, { useState, useEffect } from 'react';
import { containerService } from '../../services/containerService.js';
import { notificationService } from '../../services/notificationService.js';
import {
  Container,
  Box,
  Play,
  Square,
  RotateCw,
  Trash2,
  Plus,
  Terminal,
  FileText,
  Download,
  Cpu,
  HardDrive,
  X
} from 'lucide-react';

export const ContainerManagerApp = () => {
  const [containers, setContainers] = useState(() => containerService.getContainers());
  const [images, setImages] = useState(() => containerService.getImages());
  const [activeTab, setActiveTab] = useState('containers'); // 'containers' | 'images'
  const [selectedId, setSelectedId] = useState(() => containerService.getContainers()[0]?.id || null);
  const [inspectorTab, setInspectorTab] = useState('logs'); // 'logs' | 'exec'
  const [execInput, setExecInput] = useState('');
  const [execHistory, setExecHistory] = useState([]);

  // Create modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newImage, setNewImage] = useState('sis-alpine:latest');
  const [newPort, setNewPort] = useState('');
  const [newCmd, setNewCmd] = useState('/bin/sh');

  useEffect(() => {
    const unsub = containerService.subscribe((state) => {
      setContainers(state.containers);
      setImages(state.images);
    });
    return unsub;
  }, []);

  const selectedContainer = containers.find(c => c.id === selectedId) || containers[0] || null;
  const runningCount = containers.filter(c => c.status === 'running').length;
  const totalMemory = containers.reduce((acc, c) => acc + (c.memoryMb || 0), 0);

  const handleAction = (action, idOrName) => {
    try {
      if (action === 'start') containerService.startContainer(idOrName);
      else if (action === 'stop') containerService.stopContainer(idOrName);
      else if (action === 'restart') containerService.restartContainer(idOrName);
      else if (action === 'remove') {
        containerService.removeContainer(idOrName);
        if (selectedId === idOrName) setSelectedId(null);
      }
      notificationService.notify({
        title: 'Container Runtime',
        message: `Action '${action}' completed for ${idOrName}`,
        type: 'info'
      });
    } catch (err) {
      notificationService.notify({ title: 'Container Error', message: err.message, type: 'error' });
    }
  };

  const handlePullImage = (repoTag) => {
    try {
      const res = containerService.pullImage(repoTag);
      notificationService.notify({
        title: res.alreadyPresent ? 'Image Up To Date' : 'Image Pulled',
        message: `${repoTag} ready in local registry`,
        type: 'success'
      });
    } catch (err) {
      notificationService.notify({ title: 'Pull Failed', message: err.message, type: 'error' });
    }
  };

  const handleCreateContainer = () => {
    try {
      const created = containerService.createContainer({
        name: newName,
        image: newImage,
        ports: newPort ? [newPort.trim()] : [],
        command: newCmd || '/bin/sh',
        autoStart: true
      });
      setSelectedId(created.id);
      setShowCreateModal(false);
      setNewName('');
      setNewPort('');
      notificationService.notify({
        title: 'Container Launched',
        message: `Started ${created.name} (${created.image})`,
        type: 'success'
      });
    } catch (err) {
      notificationService.notify({ title: 'Launch Error', message: err.message, type: 'error' });
    }
  };

  const handleExec = () => {
    if (!selectedContainer || !execInput.trim()) return;
    try {
      const res = containerService.execCommand(selectedContainer.id, execInput);
      setExecHistory(prev => [...prev, { cmd: execInput, output: res.stdout }]);
      setExecInput('');
    } catch (err) {
      setExecHistory(prev => [...prev, { cmd: execInput, output: `Error: ${err.message}` }]);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0a0d14', color: '#f3f4f6', fontFamily: 'var(--font-sans, sans-serif)' }}>
      {/* Header */}
      <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Container size={20} color="#0ea5e9" />
          <span style={{ fontWeight: 600, fontSize: '15px' }}>Container & MicroVM Runtime</span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setActiveTab('containers')}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: 'none',
              background: activeTab === 'containers' ? 'var(--accent-color, #00f2fe)' : 'rgba(255,255,255,0.06)',
              color: activeTab === 'containers' ? '#000' : '#cbd5e1',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Containers ({containers.length})
          </button>
          <button
            onClick={() => setActiveTab('images')}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: 'none',
              background: activeTab === 'images' ? 'var(--accent-color, #00f2fe)' : 'rgba(255,255,255,0.06)',
              color: activeTab === 'images' ? '#000' : '#cbd5e1',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Images ({images.length})
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: 'none',
              background: '#10b981',
              color: '#000',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Plus size={14} /> Run Container
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', padding: '12px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '10px 14px', borderRadius: '6px' }}>
          <div style={{ fontSize: '11px', color: '#94a3b8' }}>Running Containers</div>
          <div style={{ fontSize: '16px', fontWeight: 700, color: '#10b981' }}>{runningCount}</div>
        </div>
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '10px 14px', borderRadius: '6px' }}>
          <div style={{ fontSize: '11px', color: '#94a3b8' }}>Stopped / Exited</div>
          <div style={{ fontSize: '16px', fontWeight: 700, color: '#94a3b8' }}>{containers.length - runningCount}</div>
        </div>
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '10px 14px', borderRadius: '6px' }}>
          <div style={{ fontSize: '11px', color: '#94a3b8' }}>Local OCI Images</div>
          <div style={{ fontSize: '16px', fontWeight: 700, color: '#00f2fe' }}>{images.length}</div>
        </div>
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '10px 14px', borderRadius: '6px' }}>
          <div style={{ fontSize: '11px', color: '#94a3b8' }}>Memory Footprint</div>
          <div style={{ fontSize: '16px', fontWeight: 700, color: '#f59e0b' }}>{totalMemory.toFixed(1)} MB</div>
        </div>
      </div>

      {/* Main Content */}
      {activeTab === 'containers' ? (
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* Left list */}
          <div style={{ width: '400px', borderRight: '1px solid rgba(255,255,255,0.08)', overflowY: 'auto', padding: '10px' }}>
            {containers.map(c => {
              const isSelected = selectedContainer?.id === c.id;
              const isRunning = c.status === 'running';
              return (
                <div
                  key={c.id}
                  onClick={() => setSelectedId(c.id)}
                  style={{
                    padding: '12px',
                    borderRadius: '6px',
                    marginBottom: '6px',
                    cursor: 'pointer',
                    background: isSelected ? 'rgba(0, 242, 254, 0.1)' : 'rgba(255,255,255,0.02)',
                    border: isSelected ? '1px solid rgba(0, 242, 254, 0.3)' : '1px solid rgba(255,255,255,0.05)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600, fontSize: '13px', color: '#fff' }}>{c.name}</span>
                    <span style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      padding: '2px 6px',
                      borderRadius: '4px',
                      background: isRunning ? 'rgba(16, 185, 129, 0.15)' : 'rgba(148, 163, 184, 0.15)',
                      color: isRunning ? '#10b981' : '#94a3b8'
                    }}>
                      {c.status.toUpperCase()}
                    </span>
                  </div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px', fontFamily: 'monospace' }}>
                    {c.image} {c.ports.length > 0 ? `• ${c.ports.join(', ')}` : ''}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>
                      CPU: {c.cpuPercent}% • RAM: {c.memoryMb} MB
                    </span>
                    <div style={{ display: 'flex', gap: '6px' }} onClick={(e) => e.stopPropagation()}>
                      {isRunning ? (
                        <button onClick={() => handleAction('stop', c.id)} title="Stop" style={{ background: 'transparent', border: 'none', color: '#f59e0b', cursor: 'pointer' }}>
                          <Square size={14} />
                        </button>
                      ) : (
                        <button onClick={() => handleAction('start', c.id)} title="Start" style={{ background: 'transparent', border: 'none', color: '#10b981', cursor: 'pointer' }}>
                          <Play size={14} />
                        </button>
                      )}
                      <button onClick={() => handleAction('restart', c.id)} title="Restart" style={{ background: 'transparent', border: 'none', color: '#38bdf8', cursor: 'pointer' }}>
                        <RotateCw size={14} />
                      </button>
                      {!isRunning && (
                        <button onClick={() => handleAction('remove', c.id)} title="Remove" style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Inspector */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {selectedContainer ? (
              <>
                <div style={{ padding: '12px 18px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 600 }}>{selectedContainer.name}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'monospace' }}>ID: {selectedContainer.id} • Cmd: {selectedContainer.command}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      onClick={() => setInspectorTab('logs')}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '4px',
                        border: 'none',
                        background: inspectorTab === 'logs' ? 'rgba(0, 242, 254, 0.2)' : 'transparent',
                        color: inspectorTab === 'logs' ? '#00f2fe' : '#94a3b8',
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <FileText size={13} /> Logs
                    </button>
                    <button
                      onClick={() => setInspectorTab('exec')}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '4px',
                        border: 'none',
                        background: inspectorTab === 'exec' ? 'rgba(0, 242, 254, 0.2)' : 'transparent',
                        color: inspectorTab === 'exec' ? '#00f2fe' : '#94a3b8',
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <Terminal size={13} /> Exec Shell
                    </button>
                  </div>
                </div>

                {inspectorTab === 'logs' ? (
                  <div style={{ flex: 1, padding: '14px', overflowY: 'auto', background: '#05070d', fontFamily: 'monospace', fontSize: '12px', color: '#cbd5e1', lineHeight: '1.5' }}>
                    {selectedContainer.logs.map((line, i) => (
                      <div key={i}>{line}</div>
                    ))}
                  </div>
                ) : (
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#05070d', padding: '14px' }}>
                    <div style={{ flex: 1, overflowY: 'auto', fontFamily: 'monospace', fontSize: '12px', color: '#e2e8f0' }}>
                      {execHistory.map((item, idx) => (
                        <div key={idx} style={{ marginBottom: '8px' }}>
                          <div style={{ color: '#00f2fe' }}>/ # {item.cmd}</div>
                          <div style={{ whiteSpace: 'pre-wrap', color: '#cbd5e1' }}>{item.output}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '8px' }}>
                      <span style={{ color: '#10b981', fontFamily: 'monospace', fontSize: '13px', alignSelf: 'center' }}>/ #</span>
                      <input
                        type="text"
                        value={execInput}
                        onChange={(e) => setExecInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleExec(); }}
                        placeholder={selectedContainer.status === 'running' ? 'Enter command (e.g. uname, ls, env, whoami)' : 'Container stopped'}
                        disabled={selectedContainer.status !== 'running'}
                        style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: '#fff', fontFamily: 'monospace', fontSize: '12px' }}
                      />
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Select a container to inspect</div>
            )}
          </div>
        </div>
      ) : (
        /* Images Tab */
        <div style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
          <h3 style={{ fontSize: '14px', margin: '0 0 12px', color: '#fff' }}>Local & Remote OCI Images</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
            {containerService.getRemoteCatalog().map(img => {
              const isLocal = images.some(i => i.repository === img.repository && i.tag === img.tag);
              return (
                <div key={img.id} style={{ background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600, fontSize: '14px', color: '#fff' }}>{img.repository}:{img.tag}</span>
                    <span style={{ fontSize: '11px', color: '#94a3b8' }}>{img.sizeMb} MB</span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#94a3b8', flex: 1 }}>{img.description}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                    <span style={{ fontSize: '10px', color: isLocal ? '#10b981' : '#64748b', fontWeight: 700 }}>
                      {isLocal ? 'CACHED LOCALLY' : 'REMOTE REGISTRY'}
                    </span>
                    <button
                      onClick={() => handlePullImage(`${img.repository}:${img.tag}`)}
                      style={{
                        background: isLocal ? 'rgba(255,255,255,0.06)' : 'var(--accent-color, #00f2fe)',
                        border: 'none',
                        borderRadius: '4px',
                        color: isLocal ? '#cbd5e1' : '#000',
                        padding: '4px 10px',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <Download size={12} /> {isLocal ? 'Verify' : 'Pull'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Create Container Modal */}
      {showCreateModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ width: '420px', background: '#0f172a', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)', overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 600, fontSize: '15px' }}>Run New Virtual Container</span>
              <button onClick={() => setShowCreateModal(false)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>Container Name (optional)</label>
                <input type="text" value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. my-worker" style={{ width: '100%', padding: '8px', background: '#05070d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#fff', fontSize: '12px' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>Image</label>
                <select value={newImage} onChange={e => setNewImage(e.target.value)} style={{ width: '100%', padding: '8px', background: '#05070d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#fff', fontSize: '12px' }}>
                  {containerService.getRemoteCatalog().map(img => (
                    <option key={img.id} value={`${img.repository}:${img.tag}`}>{img.repository}:{img.tag}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>Port Mapping (optional)</label>
                <input type="text" value={newPort} onChange={e => setNewPort(e.target.value)} placeholder="e.g. 9000:80" style={{ width: '100%', padding: '8px', background: '#05070d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#fff', fontSize: '12px' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>Entrypoint Command</label>
                <input type="text" value={newCmd} onChange={e => setNewCmd(e.target.value)} style={{ width: '100%', padding: '8px', background: '#05070d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#fff', fontSize: '12px' }} />
              </div>
            </div>
            <div style={{ padding: '12px 18px', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button onClick={() => setShowCreateModal(false)} style={{ padding: '6px 12px', background: 'transparent', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#cbd5e1', fontSize: '12px', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleCreateContainer} style={{ padding: '6px 16px', background: '#10b981', border: 'none', borderRadius: '6px', color: '#000', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}>Launch</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContainerManagerApp;
