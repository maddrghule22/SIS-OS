import React, { useState, useEffect } from 'react';
import { packageManagerService } from '../../services/packageManagerService.js';
import { notificationService } from '../../services/notificationService.js';
import {
  Boxes,
  Package,
  Search,
  RefreshCw,
  CheckCircle2,
  Trash2,
  Download,
  ShieldCheck,
  AlertTriangle,
  FolderTree,
  FileText,
  HardDrive,
  Info,
  Server
} from 'lucide-react';

export const PackageManagerApp = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [packages, setPackages] = useState(() => packageManagerService.search(''));
  const [selectedPkgName, setSelectedPkgName] = useState('curl-virtual');
  const [loading, setLoading] = useState(false);
  const [installedMap, setInstalledMap] = useState(() => {
    const map = new Set();
    packageManagerService.getInstalledPackages().forEach(p => map.add(p.name.toLowerCase()));
    return map;
  });

  const refreshState = () => {
    const list = packageManagerService.search(searchQuery);
    setPackages(list);
    const map = new Set();
    packageManagerService.getInstalledPackages().forEach(p => map.add(p.name.toLowerCase()));
    setInstalledMap(map);
  };

  useEffect(() => {
    const unsub = packageManagerService.subscribe(() => {
      refreshState();
    });
    return unsub;
  }, [searchQuery]);

  const handleUpdateRepos = async () => {
    setLoading(true);
    try {
      const res = await packageManagerService.updateRepositories();
      notificationService.notify({
        title: 'Repositories Synced',
        message: `Indexed ${res.packageCount} packages across ${res.repoCount} sources`,
        type: 'success'
      });
      refreshState();
    } catch (err) {
      notificationService.notify({
        title: 'Sync Error',
        message: err.message,
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInstall = async (pkgName) => {
    setLoading(true);
    try {
      const res = await packageManagerService.install(pkgName);
      notificationService.notify({
        title: 'Package Installed',
        message: `Installed ${res.package} (${res.installedCount} packages in chain)`,
        type: 'success'
      });
      refreshState();
    } catch (err) {
      notificationService.notify({
        title: 'Installation Failed',
        message: err.message,
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (pkgName) => {
    setLoading(true);
    try {
      await packageManagerService.remove(pkgName);
      notificationService.notify({
        title: 'Package Removed',
        message: `Package ${pkgName} has been purged`,
        type: 'info'
      });
      refreshState();
    } catch (err) {
      notificationService.notify({
        title: 'Removal Error',
        message: err.message,
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (pkgName) => {
    try {
      const res = await packageManagerService.verify(pkgName);
      if (res.verified) {
        notificationService.notify({
          title: 'Integrity Verified',
          message: `All ${res.totalFiles} payload files verified intact`,
          type: 'success'
        });
      } else {
        notificationService.notify({
          title: 'Verification Failed',
          message: `Missing files: ${res.missingFiles.join(', ')}`,
          type: 'warning'
        });
      }
    } catch (err) {
      notificationService.notify({
        title: 'Verification Error',
        message: err.message,
        type: 'error'
      });
    }
  };

  const filteredPackages = packages.filter(p => {
    const isInst = installedMap.has(p.name.toLowerCase());
    if (selectedFilter === 'installed') return isInst;
    if (selectedFilter === 'available') return !isInst;
    if (selectedFilter === 'libs') return p.section === 'libs';
    if (selectedFilter === 'net') return p.section === 'net';
    if (selectedFilter === 'utils') return p.section === 'utils';
    if (selectedFilter === 'devel') return p.section === 'devel';
    return true;
  });

  const selectedPkg = packageManagerService.getPackage(selectedPkgName) || filteredPackages[0] || null;
  const isSelectedInstalled = selectedPkg ? installedMap.has(selectedPkg.name.toLowerCase()) : false;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0a0d14', color: '#f3f4f6', fontFamily: 'var(--font-sans, sans-serif)' }}>
      {/* Top Action & Search Bar */}
      <div style={{ padding: '12px 18px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Boxes size={20} color="var(--accent-color, #00f2fe)" />
          <span style={{ fontWeight: 600, fontSize: '15px' }}>SIS Package Manager</span>
          <span style={{ fontSize: '11px', background: 'rgba(0, 242, 254, 0.1)', color: '#00f2fe', padding: '2px 8px', borderRadius: '12px', border: '1px solid rgba(0, 242, 254, 0.2)' }}>
            spm v2.4
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, maxWidth: '420px' }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input
              type="text"
              placeholder="Search packages, libraries, commands..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '6px 10px 6px 32px',
                background: '#05070d',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '6px',
                color: '#fff',
                fontSize: '12px',
                outline: 'none'
              }}
            />
          </div>
          <button
            onClick={handleUpdateRepos}
            title="Update Repositories"
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '6px',
              color: '#cbd5e1',
              padding: '6px 12px',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap'
            }}
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> Update Indices
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '6px', padding: '8px 18px', background: 'rgba(255, 255, 255, 0.02)', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
        {[
          { id: 'all', label: 'All Packages' },
          { id: 'installed', label: 'Installed' },
          { id: 'available', label: 'Available' },
          { id: 'libs', label: 'Libraries' },
          { id: 'net', label: 'Networking' },
          { id: 'devel', label: 'Development' },
          { id: 'utils', label: 'Utilities' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setSelectedFilter(tab.id)}
            style={{
              padding: '4px 10px',
              borderRadius: '4px',
              border: 'none',
              background: selectedFilter === tab.id ? 'var(--accent-color, #00f2fe)' : 'transparent',
              color: selectedFilter === tab.id ? '#000' : '#94a3b8',
              fontWeight: selectedFilter === tab.id ? 600 : 400,
              fontSize: '11px',
              cursor: 'pointer'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Split View */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Left: Packages List */}
        <div style={{ width: '380px', borderRight: '1px solid rgba(255, 255, 255, 0.08)', overflowY: 'auto', padding: '8px' }}>
          {filteredPackages.length === 0 ? (
            <div style={{ padding: '32px 16px', textAlign: 'center', color: '#64748b', fontSize: '13px' }}>
              No packages match your search filter.
            </div>
          ) : (
            filteredPackages.map(pkg => {
              const isSelected = selectedPkg?.name === pkg.name;
              const isInst = installedMap.has(pkg.name.toLowerCase());
              return (
                <div
                  key={pkg.name}
                  onClick={() => setSelectedPkgName(pkg.name)}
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
                  <Package size={18} color={isInst ? '#10b981' : '#94a3b8'} />
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '13px', fontWeight: isSelected ? 600 : 500, color: isSelected ? '#fff' : '#e2e8f0' }}>
                        {pkg.name}
                      </span>
                      <span style={{ fontSize: '11px', color: '#64748b' }}>
                        v{pkg.version}
                      </span>
                    </div>
                    <div style={{ fontSize: '11px', color: '#94a3b8', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', marginTop: '2px' }}>
                      {pkg.description}
                    </div>
                  </div>
                  {isInst && (
                    <span style={{ fontSize: '9px', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', padding: '2px 5px', borderRadius: '3px', fontWeight: 700 }}>
                      INSTALLED
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Right: Package Inspector */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
          {selectedPkg ? (
            <div style={{ maxWidth: '620px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* Header Box */}
              <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '8px', padding: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: '#fff' }}>
                      {selectedPkg.name}
                    </h2>
                    <span style={{ fontSize: '12px', background: 'rgba(255, 255, 255, 0.06)', color: '#a5f3fc', padding: '2px 8px', borderRadius: '4px', fontFamily: 'monospace' }}>
                      v{selectedPkg.version}
                    </span>
                  </div>
                  <p style={{ margin: '8px 0 0', fontSize: '13px', color: '#94a3b8', lineHeight: '1.4' }}>
                    {selectedPkg.description}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  {isSelectedInstalled ? (
                    <>
                      <button
                        onClick={() => handleVerify(selectedPkg.name)}
                        style={{
                          background: 'rgba(255, 255, 255, 0.06)',
                          border: '1px solid rgba(255, 255, 255, 0.15)',
                          borderRadius: '6px',
                          color: '#cbd5e1',
                          padding: '6px 12px',
                          fontSize: '12px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <ShieldCheck size={14} color="#10b981" /> Verify
                      </button>
                      <button
                        onClick={() => handleRemove(selectedPkg.name)}
                        style={{
                          background: 'rgba(239, 68, 68, 0.15)',
                          border: '1px solid rgba(239, 68, 68, 0.3)',
                          borderRadius: '6px',
                          color: '#fca5a5',
                          padding: '6px 12px',
                          fontSize: '12px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => handleInstall(selectedPkg.name)}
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
                      <Download size={14} /> Install Package
                    </button>
                  )}
                </div>
              </div>

              {/* Properties Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '12px', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>Section / Category</div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#fff', textTransform: 'uppercase', marginTop: '2px' }}>{selectedPkg.section}</div>
                </div>
                <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '12px', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>Repository Origin</div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#00f2fe', marginTop: '2px' }}>{selectedPkg.repo}</div>
                </div>
                <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '12px', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>Package Size</div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#10b981', marginTop: '2px' }}>{(selectedPkg.size / 1024).toFixed(1)} KB</div>
                </div>
              </div>

              {/* Dependencies Box */}
              <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '8px', padding: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <FolderTree size={16} color="var(--accent-color, #00f2fe)" />
                  <span style={{ fontSize: '13px', fontWeight: 600 }}>Dependencies</span>
                </div>
                {selectedPkg.dependencies.length === 0 ? (
                  <div style={{ fontSize: '12px', color: '#64748b' }}>No external dependencies required (standalone).</div>
                ) : (
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {selectedPkg.dependencies.map(dep => {
                      const isDepInstalled = installedMap.has(dep.toLowerCase());
                      return (
                        <span
                          key={dep}
                          onClick={() => setSelectedPkgName(dep)}
                          style={{
                            fontSize: '11px',
                            background: isDepInstalled ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                            color: isDepInstalled ? '#10b981' : '#f87171',
                            border: `1px solid ${isDepInstalled ? 'rgba(16, 185, 129, 0.25)' : 'rgba(239, 68, 68, 0.25)'}`,
                            padding: '3px 8px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          {isDepInstalled ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
                          {dep} {isDepInstalled ? '(installed)' : '(needed)'}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Installed Files Box */}
              <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '8px', padding: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <FileText size={16} color="var(--accent-color, #00f2fe)" />
                  <span style={{ fontSize: '13px', fontWeight: 600 }}>Payload File Manifest ({selectedPkg.files.length})</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {selectedPkg.files.map(filePath => (
                    <div key={filePath} style={{ fontSize: '12px', fontFamily: 'monospace', color: '#cbd5e1', padding: '3px 6px', background: 'rgba(0, 0, 0, 0.3)', borderRadius: '4px' }}>
                      {filePath}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', color: '#64748b', marginTop: '40px' }}>Select a package on the left to inspect</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PackageManagerApp;