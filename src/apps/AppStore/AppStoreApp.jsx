import React, { useState, useEffect } from 'react';
import { appStoreService } from '../../services/appStoreService.js';
import { notificationService } from '../../services/notificationService.js';
import { useDesktop } from '../../desktop/desktopStore.jsx';
import {
  ShoppingBag,
  Download,
  Trash2,
  CheckCircle2,
  Star,
  Search,
  Shield,
  Layers,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export const AppStoreApp = () => {
  const { openWindow } = useDesktop();
  const [catalog, setCatalog] = useState(() => appStoreService.getCatalog());
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [installingId, setInstallingId] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);

  const refresh = () => {
    setCatalog(appStoreService.getCatalog());
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleInstall = async (app) => {
    setInstallingId(app.id);
    try {
      await appStoreService.installApp(app.id);
      refresh();
      notificationService.notify({
        title: 'App Installed',
        message: `${app.name} is now installed and ready to launch`,
        type: 'success'
      });
    } catch (err) {
      notificationService.notify({
        title: 'Installation Failed',
        message: err.message,
        type: 'error'
      });
    } finally {
      setInstallingId(null);
    }
  };

  const handleUninstall = async (app) => {
    setInstallingId(app.id);
    try {
      await appStoreService.uninstallApp(app.id);
      refresh();
      notificationService.notify({
        title: 'App Uninstalled',
        message: `${app.name} was removed from your system`,
        type: 'info'
      });
    } catch (err) {
      notificationService.notify({
        title: 'Uninstall Failed',
        message: err.message,
        type: 'error'
      });
    } finally {
      setInstallingId(null);
    }
  };

  const categories = ['All', 'System', 'Developer', 'Productivity'];

  const filteredApps = catalog.filter(app => {
    const matchesCat = selectedCategory === 'All' || app.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch = !searchQuery || app.name.toLowerCase().includes(searchQuery.toLowerCase()) || app.desc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div style={{ display: 'flex', height: '100%', background: '#070a12', color: 'var(--text-main)', fontFamily: 'var(--font-sans)' }}>
      {/* Sidebar */}
      <div
        style={{
          width: '210px',
          background: 'rgba(15, 23, 42, 0.6)',
          borderRight: '1px solid var(--glass-border)',
          padding: '16px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0 8px 12px 8px', borderBottom: '1px solid var(--glass-border)', marginBottom: '8px' }}>
          <ShoppingBag size={20} color="var(--accent-color)" />
          <span style={{ fontWeight: 'bold', fontSize: '14px', letterSpacing: '0.5px' }}>SIS App Store</span>
        </div>

        <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', padding: '6px 8px' }}>
          Categories
        </div>

        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: selectedCategory === cat ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
              color: selectedCategory === cat ? 'var(--accent-color)' : 'var(--text-muted)',
              fontSize: '13px',
              fontWeight: selectedCategory === cat ? 'bold' : 'normal',
              cursor: 'pointer',
              textAlign: 'left'
            }}
          >
            <span>{cat}</span>
            <span style={{ fontSize: '11px', opacity: 0.6 }}>
              {cat === 'All' ? catalog.length : catalog.filter(a => a.category.toLowerCase() === cat.toLowerCase()).length}
            </span>
          </button>
        ))}

        <div style={{ marginTop: 'auto', padding: '12px', background: 'rgba(0, 242, 254, 0.05)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(0, 242, 254, 0.15)', fontSize: '11px', color: 'var(--text-muted)' }}>
          <div style={{ fontWeight: 'bold', color: 'var(--accent-color)', marginBottom: '4px' }}>Verified Ecosystem</div>
          Packages are digitally verified and sandboxed by the OS permission layer.
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Search Header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '6px 12px', width: '320px' }}>
            <Search size={16} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search store packages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--text-main)',
                fontSize: '13px',
                width: '100%'
              }}
            />
          </div>

          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Showing {filteredApps.length} packages
          </div>
        </div>

        {/* Package Grid */}
        <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px', alignContent: 'start' }}>
          {filteredApps.map(app => {
            const isInstalled = app.isInstalled;
            const isProcessing = installingId === app.id;

            return (
              <div
                key={app.id}
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '12px',
                  transition: 'transform 0.15s ease, border-color 0.15s ease'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-sm)', background: `${app.color}22`, border: `1px solid ${app.color}55`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Layers size={22} color={app.color} />
                    </div>
                    <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.06)', padding: '2px 8px', borderRadius: '4px', color: 'var(--text-muted)' }}>
                      {app.category}
                    </span>
                  </div>

                  <div style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--text-main)' }}>{app.name}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>v{app.version} • {app.publisher}</div>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '8px', lineHeight: '1.4' }}>
                    {app.desc}
                  </p>
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '3px', color: '#f59e0b' }}>
                      <Star size={13} fill="#f59e0b" /> {app.rating}
                    </span>
                    <span>{app.downloads} installs</span>
                    <span>{app.size}</span>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    {isInstalled ? (
                      <>
                        <button
                          onClick={() => openWindow(app.id)}
                          style={{
                            flex: 1,
                            padding: '6px 12px',
                            borderRadius: 'var(--radius-sm)',
                            background: 'var(--accent-color)',
                            color: '#000',
                            border: 'none',
                            fontWeight: 'bold',
                            fontSize: '12px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px'
                          }}
                        >
                          Launch <ArrowRight size={13} />
                        </button>
                        <button
                          disabled={isProcessing}
                          onClick={() => handleUninstall(app)}
                          style={{
                            padding: '6px 10px',
                            borderRadius: 'var(--radius-sm)',
                            background: 'rgba(239, 68, 68, 0.15)',
                            color: '#f87171',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            fontSize: '12px',
                            cursor: 'pointer'
                          }}
                          title="Uninstall"
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    ) : (
                      <button
                        disabled={isProcessing}
                        onClick={() => handleInstall(app)}
                        style={{
                          width: '100%',
                          padding: '7px 14px',
                          borderRadius: 'var(--radius-sm)',
                          background: 'rgba(255, 255, 255, 0.08)',
                          color: 'var(--text-main)',
                          border: '1px solid var(--glass-border)',
                          fontWeight: '600',
                          fontSize: '12px',
                          cursor: isProcessing ? 'wait' : 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px'
                        }}
                      >
                        <Download size={14} color="var(--accent-color)" /> {isProcessing ? 'Installing...' : 'Get & Install'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AppStoreApp;
