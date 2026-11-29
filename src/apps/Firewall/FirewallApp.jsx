import React, { useState, useEffect } from 'react';
import { firewallService, FIREWALL_PROFILES } from '../../services/firewallService.js';
import { notificationService } from '../../services/notificationService.js';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  Power,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Radio,
  Sliders,
  Send,
  RefreshCw,
  Lock,
  Unlock,
  X
} from 'lucide-react';

export const FirewallApp = () => {
  const [enabled, setEnabled] = useState(() => firewallService.isEnabled());
  const [policies, setPolicies] = useState(() => firewallService.getDefaultPolicies());
  const [rules, setRules] = useState(() => firewallService.getRules());

  // Add rule modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [ruleName, setRuleName] = useState('');
  const [ruleDir, setRuleDir] = useState('IN');
  const [ruleProto, setRuleProto] = useState('TCP');
  const [rulePort, setRulePort] = useState('8080');
  const [ruleAction, setRuleAction] = useState('ALLOW');
  const [ruleSource, setRuleSource] = useState('ANY');

  // Live Packet Simulator
  const [simDir, setSimDir] = useState('IN');
  const [simProto, setSimProto] = useState('TCP');
  const [simPort, setSimPort] = useState('80');
  const [simSource, setSimSource] = useState('192.168.1.105');
  const [simResult, setSimResult] = useState(null);

  useEffect(() => {
    const unsub = firewallService.subscribe((state) => {
      setEnabled(state.enabled);
      setPolicies({
        incoming: state.defaultIncoming,
        outgoing: state.defaultOutgoing,
        profile: state.profile
      });
      setRules([...state.rules]);
    });
    return unsub;
  }, []);

  const handleToggleFirewall = () => {
    const nextState = firewallService.toggle();
    notificationService.notify({
      title: nextState ? 'Firewall Enabled' : 'Firewall Disabled',
      message: nextState ? 'Packet filtering is now active.' : 'Firewall bypassed. All traffic allowed.',
      type: nextState ? 'success' : 'warning'
    });
  };

  const handleProfileChange = (profileKey) => {
    try {
      const p = firewallService.applyProfile(profileKey);
      notificationService.notify({
        title: 'Firewall Profile Applied',
        message: `Switched to ${p.name}`,
        type: 'info'
      });
    } catch (err) {
      notificationService.notify({ title: 'Profile Error', message: err.message, type: 'error' });
    }
  };

  const handleAddRule = () => {
    try {
      const created = firewallService.addRule({
        name: ruleName,
        direction: ruleDir,
        protocol: ruleProto,
        port: rulePort,
        action: ruleAction,
        source: ruleSource
      });
      notificationService.notify({
        title: 'Rule Created',
        message: `Added rule '${created.name}' (#${created.id})`,
        type: 'success'
      });
      setShowAddModal(false);
      setRuleName('');
      setRulePort('8080');
    } catch (err) {
      notificationService.notify({
        title: 'Rule Creation Failed',
        message: err.message,
        type: 'error'
      });
    }
  };

  const handleRemoveRule = (id, name) => {
    try {
      firewallService.removeRule(id);
      notificationService.notify({
        title: 'Rule Removed',
        message: `Deleted rule '${name}'`,
        type: 'info'
      });
    } catch (err) {
      notificationService.notify({ title: 'Remove Failed', message: err.message, type: 'error' });
    }
  };

  const handleToggleRule = (id) => {
    try {
      firewallService.toggleRule(id);
    } catch (err) {
      notificationService.notify({ title: 'Toggle Error', message: err.message, type: 'error' });
    }
  };

  const handleSimulatePacket = () => {
    const res = firewallService.evaluatePacket({
      direction: simDir,
      protocol: simProto,
      port: simPort,
      source: simSource
    });
    setSimResult(res);
  };

  const totalHits = rules.reduce((acc, r) => acc + (r.hits || 0), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0a0d14', color: '#f3f4f6', fontFamily: 'var(--font-sans, sans-serif)' }}>
      {/* Top Banner / Master Controls */}
      <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            background: enabled ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
            border: `2px solid ${enabled ? '#10b981' : '#ef4444'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {enabled ? <ShieldCheck size={24} color="#10b981" /> : <ShieldAlert size={24} color="#ef4444" />}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '16px', fontWeight: 600, color: '#fff' }}>
                Virtual Security Firewall
              </span>
              <span style={{
                fontSize: '11px',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '12px',
                background: enabled ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                color: enabled ? '#10b981' : '#ef4444',
                border: `1px solid ${enabled ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'}`
              }}>
                {enabled ? 'ACTIVE & FILTERING' : 'DISABLED / BYPASS'}
              </span>
            </div>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
              Stateful packet inspector & UFW rules engine with real-time telemetry
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '12px', color: '#94a3b8' }}>Profile:</span>
            <select
              value={policies.profile}
              onChange={(e) => handleProfileChange(e.target.value)}
              style={{
                background: '#05070d',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#fff',
                fontSize: '12px',
                padding: '6px 10px',
                borderRadius: '6px',
                outline: 'none'
              }}
            >
              {Object.keys(FIREWALL_PROFILES).map(k => (
                <option key={k} value={k}>{FIREWALL_PROFILES[k].name}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleToggleFirewall}
            style={{
              background: enabled ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)',
              border: `1px solid ${enabled ? '#ef4444' : '#10b981'}`,
              color: enabled ? '#fca5a5' : '#86efac',
              borderRadius: '6px',
              padding: '6px 14px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Power size={14} /> {enabled ? 'Disable' : 'Enable'}
          </button>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', padding: '14px 20px', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', background: 'rgba(255, 255, 255, 0.01)' }}>
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '10px 14px', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
          <div style={{ fontSize: '11px', color: '#94a3b8' }}>Default Inbound Policy</div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: policies.incoming === 'DENY' ? '#ef4444' : '#10b981', marginTop: '2px' }}>
            {policies.incoming}
          </div>
        </div>
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '10px 14px', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
          <div style={{ fontSize: '11px', color: '#94a3b8' }}>Default Outbound Policy</div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: policies.outgoing === 'ALLOW' ? '#10b981' : '#ef4444', marginTop: '2px' }}>
            {policies.outgoing}
          </div>
        </div>
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '10px 14px', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
          <div style={{ fontSize: '11px', color: '#94a3b8' }}>Active Filter Rules</div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: '#00f2fe', marginTop: '2px' }}>
            {rules.filter(r => r.enabled).length} of {rules.length}
          </div>
        </div>
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '10px 14px', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
          <div style={{ fontSize: '11px', color: '#94a3b8' }}>Filtered Packets (Hits)</div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: '#f59e0b', marginTop: '2px' }}>
            {totalHits.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Main Content Area: Rules List & Packet Simulator */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Rules Section */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', borderRight: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ padding: '12px 18px', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', fontWeight: 600 }}>Firewall Rules Chain</span>
            <button
              onClick={() => setShowAddModal(true)}
              style={{
                background: 'var(--accent-color, #00f2fe)',
                border: 'none',
                borderRadius: '4px',
                color: '#000',
                padding: '4px 10px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Plus size={14} /> Add Rule
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '12px 18px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', color: '#94a3b8', textTransform: 'uppercase', fontSize: '11px' }}>
                  <th style={{ padding: '8px' }}>Action</th>
                  <th style={{ padding: '8px' }}>Rule Name</th>
                  <th style={{ padding: '8px' }}>Dir</th>
                  <th style={{ padding: '8px' }}>Proto</th>
                  <th style={{ padding: '8px' }}>Port</th>
                  <th style={{ padding: '8px' }}>Source</th>
                  <th style={{ padding: '8px' }}>Hits</th>
                  <th style={{ padding: '8px', textAlign: 'right' }}>Controls</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((rule) => {
                  const isAllow = rule.action === 'ALLOW';
                  return (
                    <tr key={rule.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)', opacity: rule.enabled ? 1 : 0.45 }}>
                      <td style={{ padding: '10px 8px' }}>
                        <span style={{
                          fontSize: '10px',
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: '4px',
                          background: isAllow ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                          color: isAllow ? '#10b981' : '#f87171',
                          border: `1px solid ${isAllow ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
                        }}>
                          {rule.action}
                        </span>
                      </td>
                      <td style={{ padding: '10px 8px', fontWeight: 500, color: '#fff' }}>
                        {rule.name}
                      </td>
                      <td style={{ padding: '10px 8px', color: '#a5f3fc', fontFamily: 'monospace' }}>
                        {rule.direction}
                      </td>
                      <td style={{ padding: '10px 8px', color: '#cbd5e1' }}>
                        {rule.protocol}
                      </td>
                      <td style={{ padding: '10px 8px', color: '#38bdf8', fontFamily: 'monospace' }}>
                        {rule.port}
                      </td>
                      <td style={{ padding: '10px 8px', color: '#94a3b8' }}>
                        {rule.source}
                      </td>
                      <td style={{ padding: '10px 8px', color: '#f59e0b', fontWeight: 600 }}>
                        {rule.hits}
                      </td>
                      <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            onClick={() => handleToggleRule(rule.id)}
                            title={rule.enabled ? 'Disable Rule' : 'Enable Rule'}
                            style={{ background: 'transparent', border: 'none', color: rule.enabled ? '#10b981' : '#64748b', cursor: 'pointer', padding: '2px' }}
                          >
                            {rule.enabled ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                          </button>
                          <button
                            onClick={() => handleRemoveRule(rule.id, rule.name)}
                            title="Delete Rule"
                            style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '2px' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Packet Simulator Panel */}
        <div style={{ width: '300px', display: 'flex', flexDirection: 'column', background: 'rgba(15, 23, 42, 0.3)', padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <Send size={16} color="var(--accent-color, #00f2fe)" />
            <span style={{ fontSize: '13px', fontWeight: 600 }}>Packet Evaluator</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Direction</label>
              <select
                value={simDir}
                onChange={(e) => setSimDir(e.target.value)}
                style={{ width: '100%', padding: '6px', background: '#05070d', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '4px', color: '#fff', fontSize: '12px' }}
              >
                <option value="IN">INBOUND</option>
                <option value="OUT">OUTBOUND</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Protocol</label>
              <select
                value={simProto}
                onChange={(e) => setSimProto(e.target.value)}
                style={{ width: '100%', padding: '6px', background: '#05070d', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '4px', color: '#fff', fontSize: '12px' }}
              >
                <option value="TCP">TCP</option>
                <option value="UDP">UDP</option>
                <option value="ICMP">ICMP</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Destination Port</label>
              <input
                type="number"
                value={simPort}
                onChange={(e) => setSimPort(e.target.value)}
                style={{ width: '100%', padding: '6px', background: '#05070d', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '4px', color: '#fff', fontSize: '12px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Source IP</label>
              <input
                type="text"
                value={simSource}
                onChange={(e) => setSimSource(e.target.value)}
                style={{ width: '100%', padding: '6px', background: '#05070d', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '4px', color: '#fff', fontSize: '12px' }}
              />
            </div>

            <button
              onClick={handleSimulatePacket}
              style={{
                marginTop: '6px',
                background: 'var(--accent-color, #00f2fe)',
                border: 'none',
                borderRadius: '6px',
                color: '#000',
                fontWeight: 600,
                padding: '8px',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Simulate Packet
            </button>

            {simResult && (
              <div style={{
                marginTop: '10px',
                padding: '12px',
                borderRadius: '6px',
                background: simResult.verdict === 'ALLOW' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                border: `1px solid ${simResult.verdict === 'ALLOW' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {simResult.verdict === 'ALLOW' ? (
                    <ShieldCheck size={16} color="#10b981" />
                  ) : (
                    <ShieldX size={16} color="#ef4444" />
                  )}
                  <span style={{ fontWeight: 700, fontSize: '13px', color: simResult.verdict === 'ALLOW' ? '#86efac' : '#fca5a5' }}>
                    {simResult.verdict === 'ALLOW' ? 'PACKET ACCEPTED' : 'PACKET BLOCKED'}
                  </span>
                </div>
                <div style={{ fontSize: '11px', color: '#cbd5e1', marginTop: '6px', lineHeight: '1.4' }}>
                  {simResult.reason}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Rule Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ width: '420px', background: '#0f172a', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.15)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontWeight: 600, fontSize: '15px', color: '#fff' }}>Add Firewall Rule</div>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={16} />
              </button>
            </div>
            <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px' }}>Rule Description / Name</label>
                <input
                  type="text"
                  value={ruleName}
                  onChange={(e) => setRuleName(e.target.value)}
                  placeholder="e.g. Allow Custom Web API"
                  style={{ width: '100%', padding: '8px 10px', background: '#05070d', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '6px', color: '#fff', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px' }}>Direction</label>
                  <select
                    value={ruleDir}
                    onChange={(e) => setRuleDir(e.target.value)}
                    style={{ width: '100%', padding: '8px', background: '#05070d', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '6px', color: '#fff', fontSize: '12px' }}
                  >
                    <option value="IN">Inbound (IN)</option>
                    <option value="OUT">Outbound (OUT)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px' }}>Action</label>
                  <select
                    value={ruleAction}
                    onChange={(e) => setRuleAction(e.target.value)}
                    style={{ width: '100%', padding: '8px', background: '#05070d', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '6px', color: '#fff', fontSize: '12px' }}
                  >
                    <option value="ALLOW">ALLOW</option>
                    <option value="DENY">DENY (Drop)</option>
                    <option value="REJECT">REJECT</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px' }}>Protocol</label>
                  <select
                    value={ruleProto}
                    onChange={(e) => setRuleProto(e.target.value)}
                    style={{ width: '100%', padding: '8px', background: '#05070d', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '6px', color: '#fff', fontSize: '12px' }}
                  >
                    <option value="TCP">TCP</option>
                    <option value="UDP">UDP</option>
                    <option value="ICMP">ICMP</option>
                    <option value="ALL">ALL</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px' }}>Port (1-65535 or ALL)</label>
                  <input
                    type="text"
                    value={rulePort}
                    onChange={(e) => setRulePort(e.target.value)}
                    style={{ width: '100%', padding: '8px 10px', background: '#05070d', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '6px', color: '#fff', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px' }}>Source IP / CIDR</label>
                <input
                  type="text"
                  value={ruleSource}
                  onChange={(e) => setRuleSource(e.target.value)}
                  placeholder="ANY or 192.168.1.0/24"
                  style={{ width: '100%', padding: '8px 10px', background: '#05070d', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '6px', color: '#fff', fontSize: '13px' }}
                />
              </div>
            </div>

            <div style={{ padding: '12px 18px', borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button onClick={() => setShowAddModal(false)} style={{ padding: '6px 12px', background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '6px', color: '#cbd5e1', fontSize: '12px', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleAddRule} style={{ padding: '6px 16px', background: 'var(--accent-color, #00f2fe)', border: 'none', borderRadius: '6px', color: '#000', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}>Add Rule</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FirewallApp;