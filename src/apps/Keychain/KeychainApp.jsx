import React, { useState, useEffect } from 'react';
import { keychainService } from '../../services/keychainService.js';
import { notificationService } from '../../services/notificationService.js';
import { KeyRound, Lock, Unlock, Eye, EyeOff, Plus, Trash2, X } from 'lucide-react';

export const KeychainApp = () => {
  const [locked, setLocked] = useState(() => keychainService.isLocked());
  const [secrets, setSecrets] = useState(() => keychainService.listSecrets());
  const [revealed, setRevealed] = useState({});
  const [pinInput, setPinInput] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newKey, setNewKey] = useState('');
  const [newVal, setNewVal] = useState('');
  const [newCat, setNewCat] = useState('API Token');

  useEffect(() => {
    return keychainService.subscribe((s) => {
      setLocked(s.locked);
      setSecrets(s.secrets);
      if (s.locked) setRevealed({});
    });
  }, []);

  const handleUnlock = () => {
    try {
      keychainService.unlock(pinInput);
      setPinInput('');
      notificationService.notify({ title: 'Keychain Unlocked', message: 'Vault access granted', type: 'success' });
    } catch (err) {
      notificationService.notify({ title: 'Unlock Failed', message: err.message, type: 'error' });
    }
  };

  const toggleReveal = (key) => {
    if (revealed[key]) {
      setRevealed(prev => ({ ...prev, [key]: null }));
    } else {
      try {
        const res = keychainService.getSecret(key);
        setRevealed(prev => ({ ...prev, [key]: res.value }));
      } catch (err) {
        notificationService.notify({ title: 'Keychain', message: err.message, type: 'error' });
      }
    }
  };

  const handleAdd = () => {
    try {
      keychainService.setSecret(newKey, newVal, newCat);
      setShowAdd(false);
      setNewKey('');
      setNewVal('');
      notificationService.notify({ title: 'Secret Saved', message: `Stored '${newKey}' securely`, type: 'success' });
    } catch (err) {
      notificationService.notify({ title: 'Save Failed', message: err.message, type: 'error' });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0a0d14', color: '#f3f4f6', fontFamily: 'var(--font-sans, sans-serif)' }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <KeyRound size={20} color="#f59e0b" />
          <span style={{ fontWeight: 600, fontSize: '15px' }}>Keychain & Secrets Vault</span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {!locked && (
            <button onClick={() => setShowAdd(true)} style={{ padding: '6px 12px', background: 'var(--accent-color, #00f2fe)', border: 'none', borderRadius: '6px', color: '#000', fontWeight: 600, fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Plus size={14} /> Add Secret
            </button>
          )}
          <button
            onClick={() => locked ? null : keychainService.lock()}
            style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#fff', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            {locked ? <Lock size={14} color="#ef4444" /> : <Unlock size={14} color="#10b981" />}
            {locked ? 'Locked' : 'Lock Vault'}
          </button>
        </div>
      </div>

      {locked ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '14px' }}>
          <Lock size={44} color="#f59e0b" />
          <div style={{ fontSize: '15px', fontWeight: 600 }}>Vault is Locked</div>
          <div style={{ fontSize: '12px', color: '#94a3b8' }}>Enter Master PIN (default: 0000)</div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input type="password" value={pinInput} onChange={e => setPinInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') handleUnlock(); }} placeholder="PIN" style={{ padding: '8px 12px', background: '#05070d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#fff', fontSize: '13px' }} />
            <button onClick={handleUnlock} style={{ padding: '8px 16px', background: '#f59e0b', border: 'none', borderRadius: '6px', color: '#000', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}>Unlock</button>
          </div>
        </div>
      ) : (
        <div style={{ flex: 1, padding: '18px 20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {secrets.map(sec => (
            <div key={sec.key} style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontWeight: 600, fontSize: '13px', fontFamily: 'monospace', color: '#fff' }}>{sec.key}</span>
                  <span style={{ fontSize: '10px', background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', padding: '2px 6px', borderRadius: '4px' }}>{sec.category}</span>
                </div>
                <div style={{ fontSize: '12px', fontFamily: 'monospace', color: revealed[sec.key] ? '#10b981' : '#94a3b8', marginTop: '4px' }}>
                  {revealed[sec.key] || sec.maskedValue}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => toggleReveal(sec.key)} style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '4px', color: '#cbd5e1', padding: '6px', cursor: 'pointer' }}>
                  {revealed[sec.key] ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                <button onClick={() => keychainService.deleteSecret(sec.key)} style={{ background: 'rgba(239,68,68,0.15)', border: 'none', borderRadius: '4px', color: '#ef4444', padding: '6px', cursor: 'pointer' }}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ width: '400px', background: '#0f172a', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)', overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 600, fontSize: '15px' }}>Store Secret</span>
              <button onClick={() => setShowAdd(false)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input type="text" value={newKey} onChange={e => setNewKey(e.target.value)} placeholder="Key (e.g. OPENAI_API_KEY)" style={{ padding: '8px', background: '#05070d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#fff', fontSize: '12px' }} />
              <input type="password" value={newVal} onChange={e => setNewVal(e.target.value)} placeholder="Secret Value" style={{ padding: '8px', background: '#05070d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#fff', fontSize: '12px' }} />
              <select value={newCat} onChange={e => setNewCat(e.target.value)} style={{ padding: '8px', background: '#05070d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#fff', fontSize: '12px' }}>
                <option value="API Token">API Token</option>
                <option value="SSH Key">SSH Key</option>
                <option value="Database">Database</option>
                <option value="General">General</option>
              </select>
            </div>
            <div style={{ padding: '12px 18px', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button onClick={() => setShowAdd(false)} style={{ padding: '6px 12px', background: 'transparent', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#cbd5e1', fontSize: '12px', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleAdd} style={{ padding: '6px 16px', background: '#f59e0b', border: 'none', borderRadius: '6px', color: '#000', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KeychainApp;
