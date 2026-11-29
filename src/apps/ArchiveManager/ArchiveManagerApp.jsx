import React, { useState, useEffect } from 'react';
import { archiveService } from '../../services/archiveService.js';
import { fsService } from '../../services/fsService.js';
import { notificationService } from '../../services/notificationService.js';
import {
  Archive,
  Folder,
  File,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Download,
  Plus,
  RefreshCw,
  HardDrive,
  Package,
  ShieldCheck,
  Eye,
  X,
  FileArchive
} from 'lucide-react';

export const ArchiveManagerApp = () => {
  const [archives, setArchives] = useState([]);
  const [selectedArchive, setSelectedArchive] = useState(null);
  const [archiveManifest, setArchiveManifest] = useState(null);
  const [loading, setLoading] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Creation form state
  const [targetName, setTargetName] = useState('archive.sfs');
  const [availableFiles, setAvailableFiles] = useState([]);
  const [selectedSources, setSelectedSources] = useState([]);

  // Load existing archives in /home/user and other known paths
  const refreshArchives = async () => {
    setLoading(true);
    try {
      const homeDir = await fsService.getHomeDirectory();
      const files = await fsService.readDirectory(homeDir);
      
      const archiveList = [];
      const userFiles = [];

      for (const item of files) {
        if (!item.isDirectory) {
          userFiles.push(item);
          if (item.name.endsWith('.sfs') || item.name.endsWith('.tar') || item.name.endsWith('.zip')) {
            archiveList.push(item);
          }
        }
      }

      setArchives(archiveList);
      setAvailableFiles(userFiles.filter(f => !f.name.endsWith('.sfs') && !f.name.endsWith('.tar') && !f.name.endsWith('.zip')));

      if (selectedArchive) {
        const stillExists = archiveList.find(a => a.path === selectedArchive.path);
        if (stillExists) {
          loadArchiveDetails(stillExists);
        } else {
          setSelectedArchive(null);
          setArchiveManifest(null);
        }
      } else if (archiveList.length > 0) {
        loadArchiveDetails(archiveList[0]);
      }
    } catch (err) {
      notificationService.notify({
        title: 'Archive Manager',
        message: 'Failed to scan files: ' + err.message,
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshArchives();
  }, []);

  const loadArchiveDetails = async (archive) => {
    try {
      setSelectedArchive(archive);
      const manifest = await archiveService.listArchive(archive.path);
      setArchiveManifest(manifest);
    } catch (err) {
      notificationService.notify({
        title: 'Corrupted Archive',
        message: err.message,
        type: 'error'
      });
      setArchiveManifest(null);
    }
  };

  const handleExtract = async () => {
    if (!selectedArchive) return;
    try {
      const home = await fsService.getHomeDirectory();
      const destDir = `${home}/extracted_${Date.now()}`;
      await fsService.createDirectory(destDir);
      const res = await archiveService.extractArchive(selectedArchive.path, destDir);
      notificationService.notify({
        title: 'Archive Extracted',
        message: `Extracted ${res.fileCount} files to ${destDir}`,
        type: 'success'
      });
      refreshArchives();
    } catch (err) {
      notificationService.notify({
        title: 'Extraction Error',
        message: err.message,
        type: 'error'
      });
    }
  };

  const handleTestIntegrity = () => {
    if (!archiveManifest) return;
    let valid = true;
    for (const f of archiveManifest.files) {
      const hash = archiveService.computeChecksum(f.content);
      if (hash !== f.checksum) {
        valid = false;
        break;
      }
    }
    if (valid) {
      notificationService.notify({
        title: 'Integrity Check Passed',
        message: `All ${archiveManifest.files.length} file checksums matched successfully.`,
        type: 'success'
      });
    } else {
      notificationService.notify({
        title: 'Integrity Error',
        message: 'One or more file checksums are invalid or corrupted.',
        type: 'error'
      });
    }
  };

  const handleCreateArchive = async () => {
    if (selectedSources.length === 0) {
      notificationService.notify({
        title: 'Validation Error',
        message: 'Select at least one source file to pack',
        type: 'warning'
      });
      return;
    }

    try {
      const home = await fsService.getHomeDirectory();
      const archivePath = `${home}/${targetName.endsWith('.sfs') || targetName.endsWith('.tar') ? targetName : targetName + '.sfs'}`;
      await archiveService.createArchive(archivePath, selectedSources, home);
      notificationService.notify({
        title: 'Archive Created',
        message: `Successfully packed ${selectedSources.length} files into ${archivePath}`,
        type: 'success'
      });
      setShowCreateModal(false);
      setSelectedSources([]);
      refreshArchives();
    } catch (err) {
      notificationService.notify({
        title: 'Archive Creation Failed',
        message: err.message,
        type: 'error'
      });
    }
  };

  const toggleSourceSelection = (filename) => {
    setSelectedSources(prev => 
      prev.includes(filename) ? prev.filter(f => f !== filename) : [...prev, filename]
    );
  };

  return (
    <div style={{ display: 'flex', height: '100%', background: '#0a0d14', color: '#f3f4f6', fontFamily: 'var(--font-sans, sans-serif)' }}>
      {/* Left Sidebar: Archive Files */}
      <div style={{ width: '260px', borderRight: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', flexDirection: 'column', background: 'rgba(15, 23, 42, 0.4)' }}>
        <div style={{ padding: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileArchive size={20} color="var(--accent-color, #00f2fe)" />
            <span style={{ fontWeight: 600, fontSize: '14px' }}>Archives</span>
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              onClick={refreshArchives}
              title="Refresh"
              style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              title="New Archive"
              style={{ background: 'var(--accent-color, #00f2fe)', border: 'none', borderRadius: '4px', color: '#000', cursor: 'pointer', padding: '4px 8px', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <Plus size={14} /> New
            </button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
          {archives.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 16px', color: '#64748b', fontSize: '13px' }}>
              No virtual archives found in home directory. Click "New" to create one.
            </div>
          ) : (
            archives.map(arch => {
              const isSelected = selectedArchive?.path === arch.path;
              return (
                <div
                  key={arch.path}
                  onClick={() => loadArchiveDetails(arch)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    marginBottom: '4px',
                    cursor: 'pointer',
                    background: isSelected ? 'rgba(0, 242, 254, 0.12)' : 'transparent',
                    border: isSelected ? '1px solid rgba(0, 242, 254, 0.3)' : '1px solid transparent',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}
                >
                  <Archive size={16} color={isSelected ? 'var(--accent-color, #00f2fe)' : '#94a3b8'} />
                  <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                    <div style={{ fontSize: '13px', fontWeight: isSelected ? 600 : 400, color: isSelected ? '#fff' : '#cbd5e1' }}>
                      {arch.name}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>
                      {arch.size ? `${(arch.size / 1024).toFixed(1)} KB` : 'Archive Package'}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {archiveManifest ? (
          <>
            {/* Header / Stats Banner */}
            <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgba(255, 255, 255, 0.02)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div>
                  <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#fff' }}>
                    {selectedArchive?.name}
                  </h2>
                  <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                    Created: {new Date(archiveManifest.createdAt).toLocaleString()} | Spec: {archiveManifest.magic} (v{archiveManifest.version})
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={handleTestIntegrity}
                    style={{
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: '6px',
                      color: '#f1f5f9',
                      padding: '8px 14px',
                      fontSize: '12px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <ShieldCheck size={14} color="#10b981" /> Test Integrity
                  </button>
                  <button
                    onClick={handleExtract}
                    style={{
                      background: 'var(--accent-color, #00f2fe)',
                      border: 'none',
                      borderRadius: '6px',
                      color: '#000',
                      fontWeight: 600,
                      padding: '8px 16px',
                      fontSize: '12px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Download size={14} /> Extract All
                  </button>
                </div>
              </div>

              {/* Compression Metric Badges */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '10px 14px', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>Archived Files</div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#fff' }}>{archiveManifest.fileCount}</div>
                </div>
                <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '10px 14px', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>Raw Uncompressed</div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#fff' }}>{archiveManifest.uncompressedSize} B</div>
                </div>
                <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '10px 14px', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>Compressed Virtual Size</div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#00f2fe' }}>{archiveManifest.compressedSize} B</div>
                </div>
                <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '10px 14px', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>Space Savings</div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#10b981' }}>{archiveManifest.compressionRatio}%</div>
                </div>
              </div>
            </div>

            {/* Archive Content Table */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', color: '#94a3b8', fontSize: '11px', textTransform: 'uppercase' }}>
                    <th style={{ padding: '8px 12px' }}>File Path</th>
                    <th style={{ padding: '8px 12px' }}>Size</th>
                    <th style={{ padding: '8px 12px' }}>Checksum (CRC32)</th>
                    <th style={{ padding: '8px 12px' }}>Timestamp</th>
                    <th style={{ padding: '8px 12px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {archiveManifest.files.map((file, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                      <td style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: '8px', color: '#fff' }}>
                        <FileText size={16} color="var(--accent-color, #00f2fe)" />
                        <span>{file.path}</span>
                      </td>
                      <td style={{ padding: '10px 12px', color: '#cbd5e1' }}>{file.size} B</td>
                      <td style={{ padding: '10px 12px' }}>
                        <span style={{ fontFamily: 'monospace', fontSize: '11px', background: 'rgba(255, 255, 255, 0.06)', padding: '2px 6px', borderRadius: '4px', color: '#a5f3fc' }}>
                          {file.checksum}
                        </span>
                      </td>
                      <td style={{ padding: '10px 12px', color: '#64748b', fontSize: '12px' }}>
                        {new Date(file.modified).toLocaleString()}
                      </td>
                      <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                        <button
                          onClick={() => setPreviewFile(file)}
                          style={{
                            background: 'transparent',
                            border: '1px solid rgba(255, 255, 255, 0.15)',
                            borderRadius: '4px',
                            color: '#94a3b8',
                            padding: '4px 8px',
                            cursor: 'pointer',
                            fontSize: '11px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          <Eye size={12} /> View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#64748b', gap: '12px' }}>
            <Archive size={48} strokeWidth={1.2} />
            <div>Select an archive package on the left to inspect its contents.</div>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewFile && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ width: '540px', background: '#0f172a', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.15)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontWeight: 600, fontSize: '14px', color: '#fff' }}>Preview: {previewFile.path}</div>
              <button onClick={() => setPreviewFile(null)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={16} />
              </button>
            </div>
            <div style={{ padding: '16px', maxHeight: '360px', overflowY: 'auto' }}>
              <pre style={{ margin: 0, fontFamily: 'monospace', fontSize: '12px', color: '#e2e8f0', whiteSpace: 'pre-wrap' }}>
                {previewFile.content || '(empty file)'}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Create Archive Modal */}
      {showCreateModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ width: '480px', background: '#0f172a', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.15)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontWeight: 600, fontSize: '15px', color: '#fff' }}>Create Virtual Archive</div>
              <button onClick={() => setShowCreateModal(false)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={16} />
              </button>
            </div>
            <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px' }}>Target Archive Name</label>
                <input
                  type="text"
                  value={targetName}
                  onChange={(e) => setTargetName(e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', background: '#05070d', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '6px', color: '#fff', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px' }}>Select Files to Include</label>
                <div style={{ maxHeight: '180px', overflowY: 'auto', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '6px', background: '#05070d', padding: '6px' }}>
                  {availableFiles.length === 0 ? (
                    <div style={{ padding: '12px', textAlign: 'center', color: '#64748b', fontSize: '12px' }}>No documents found in /home/user</div>
                  ) : (
                    availableFiles.map(file => {
                      const checked = selectedSources.includes(file.name);
                      return (
                        <div
                          key={file.name}
                          onClick={() => toggleSourceSelection(file.name)}
                          style={{
                            padding: '6px 8px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            background: checked ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
                            color: checked ? '#fff' : '#cbd5e1',
                            fontSize: '12px'
                          }}
                        >
                          <input type="checkbox" checked={checked} onChange={() => {}} style={{ cursor: 'pointer' }} />
                          <span>{file.name}</span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <div style={{ padding: '12px 18px', borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                onClick={() => setShowCreateModal(false)}
                style={{ padding: '6px 12px', background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '6px', color: '#cbd5e1', fontSize: '12px', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateArchive}
                style={{ padding: '6px 16px', background: 'var(--accent-color, #00f2fe)', border: 'none', borderRadius: '6px', color: '#000', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}
              >
                Pack Archive
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default ArchiveManagerApp;