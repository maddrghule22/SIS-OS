import React, { useState, useEffect } from 'react';
import { certService } from '../../services/certService.js';
import { notificationService } from '../../services/notificationService.js';
import { BadgeCheck, ShieldAlert, Plus, XCircle, CheckCircle2, X } from 'lucide-react';

export const CertManagerApp = () => {
  const [certs, setCerts] = useState(() => certService.listCertificates());
  const [selectedId, setSelectedId] = useState(() => certService.listCertificates()[0]?.id || null);
  const [showIssue, setShowIssue] = useState(false);
  const [newCN, setNewCN] = useState('');
  const ca = certService.getRootCA();

  useEffect(() => {
    return certService.subscribe((updated) => setCerts(updated));
  }, []);

  const selected = certs.find(c => c.id === selectedId) || certs[0] || null;

  const handleIssue = () => {
    try {
      const issued = certService.issueCertificate({ commonName: newCN });
      setSelectedId(issued.id);
      setShowIssue(false);
      setNewCN('');
      notificationService.notify({ title: 'Certificate Issued', message: `Signed ${issued.commonName}`, type: 'success' });
    } catch (err) {
      notificationService.notify({ title: 'CA Error', message: err.message, type: 'error' });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0a0d14', color: '#f3f4f6', fontFamily: 'var(--font-sans, sans-serif)' }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <BadgeCheck size={20} color="#10b981" />
          <div>
            <div style={{ fontWeight: 600, fontSize: '15px' }}>Certificate Authority & TLS Trust Store</div>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>Root: {ca.commonName} ({ca.algorithm})</div>
          </div>
        </div>
        <button onClick={() => setShowIssue(true)} style={{ padding: '6px 12px', background: '#10b981', border: 'none', borderRadius: '6px', color: '#000', fontWeight: 600, fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Plus size={14} /> Issue Cert
        </button>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <div style={{ width: '340px', borderRight: '1px solid rgba(255,255,255,0.08)', overflowY: 'auto', padding: '10px' }}>
          {certs.map(c => {
            const isSel = selected?.id === c.id;
            return (
              <div
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                style={{
                  padding: '10px 12px',
                  borderRadius: '6px',
                  marginBottom: '6px',
                  cursor: 'pointer',
                  background: isSel ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255,255,255,0.02)',
                  border: isSel ? '1px solid rgba(16, 185, 129, 0.35)' : '1px solid rgba(255,255,255,0.05)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, fontSize: '13px', fontFamily: 'monospace' }}>{c.commonName}</span>
                  <span style={{ fontSize: '10px', fontWeight: 700, color: c.revoked ? '#ef4444' : '#10b981' }}>
                    {c.revoked ? 'REVOKED' : 'VALID'}
                  </span>
                </div>
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>Serial: {c.serial}</div>
              </div>
            );
          })}
        </div>

        <div style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
          {selected && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '18px', fontFamily: 'monospace' }}>{selected.commonName}</h2>
                  <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>Issued by {selected.issuer}</div>
                </div>
                {!selected.revoked && (
                  <button
                    onClick={() => certService.revokeCertificate(selected.id)}
                    style={{ padding: '6px 12px', background: 'rgba(239,68,68,0.15)', border: '1px solid #ef4444', color: '#fca5a5', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <XCircle size={14} /> Revoke Certificate
                  </button>
                )}
              </div>

              <div style={{ background: 'rgba(15,23,42,0.6)', padding: '14px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
                <div><strong style={{ color: '#94a3b8' }}>Serial Number:</strong> <span style={{ fontFamily: 'monospace' }}>{selected.serial}</span></div>
                <div><strong style={{ color: '#94a3b8' }}>Algorithm:</strong> {selected.algorithm}</div>
                <div><strong style={{ color: '#94a3b8' }}>Fingerprint:</strong> <span style={{ fontFamily: 'monospace', color: '#38bdf8' }}>{selected.fingerprint}</span></div>
                <div><strong style={{ color: '#94a3b8' }}>Subject Alt Names:</strong> {selected.san.join(', ')}</div>
                <div><strong style={{ color: '#94a3b8' }}>Expires At:</strong> {new Date(selected.expiresAt).toLocaleDateString()}</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showIssue && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ width: '400px', background: '#0f172a', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)', overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 600, fontSize: '15px' }}>Issue TLS Certificate</span>
              <button onClick={() => setShowIssue(false)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <div style={{ padding: '18px' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px' }}>Common Name (Domain)</label>
              <input type="text" value={newCN} onChange={e => setNewCN(e.target.value)} placeholder="e.g. api.sis-os.internal" style={{ width: '100%', padding: '8px', background: '#05070d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#fff', fontSize: '13px' }} />
            </div>
            <div style={{ padding: '12px 18px', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button onClick={() => setShowIssue(false)} style={{ padding: '6px 12px', background: 'transparent', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#cbd5e1', fontSize: '12px', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleIssue} style={{ padding: '6px 16px', background: '#10b981', border: 'none', borderRadius: '6px', color: '#000', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}>Sign & Issue</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CertManagerApp;
