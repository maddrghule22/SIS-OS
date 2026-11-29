import React, { useState, useEffect } from 'react';
import { userService } from '../../services/userService.js';
import { notificationService } from '../../services/notificationService.js';
import {
  Users,
  User,
  Shield,
  Key,
  Plus,
  Trash2,
  Edit2,
  RefreshCw,
  CheckCircle2,
  Lock,
  Unlock,
  Terminal,
  Folder,
  ShieldAlert,
  ArrowRightLeft,
  X
} from 'lucide-react';

export const UsersApp = () => {
  const [users, setUsers] = useState(() => userService.getUsers());
  const [currentUser, setCurrentUser] = useState(() => userService.getCurrentUser());
  const [selectedUser, setSelectedUser] = useState(() => userService.getCurrentUser());

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPasswdModal, setShowPasswdModal] = useState(false);
  const [showSwitchModal, setShowSwitchModal] = useState(false);

  // Forms
  const [newUsername, setNewUsername] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('standard');

  const [passwdOld, setPasswdOld] = useState('');
  const [passwdNew, setPasswdNew] = useState('');
  const [switchPassword, setSwitchPassword] = useState('');

  useEffect(() => {
    const unsub = userService.subscribe((updatedUsers, activeUser) => {
      setUsers([...updatedUsers]);
      setCurrentUser(activeUser);
      if (selectedUser) {
        setSelectedUser(updatedUsers.find(u => u.username === selectedUser.username) || activeUser);
      }
    });
    return unsub;
  }, [selectedUser]);

  const handleCreateUser = async () => {
    try {
      const created = await userService.createUser({
        username: newUsername,
        displayName: newDisplayName,
        password: newPassword,
        role: newRole
      });
      notificationService.notify({
        title: 'Account Created',
        message: `User '${created.username}' created successfully.`,
        type: 'success'
      });
      setShowCreateModal(false);
      setNewUsername('');
      setNewDisplayName('');
      setNewPassword('');
      setSelectedUser(created);
    } catch (err) {
      notificationService.notify({
        title: 'User Creation Error',
        message: err.message,
        type: 'error'
      });
    }
  };

  const handleDeleteUser = (username) => {
    try {
      userService.deleteUser(username);
      notificationService.notify({
        title: 'Account Removed',
        message: `User '${username}' has been deleted.`,
        type: 'info'
      });
      setSelectedUser(currentUser);
    } catch (err) {
      notificationService.notify({
        title: 'Delete Failed',
        message: err.message,
        type: 'error'
      });
    }
  };

  const handleSwitchUser = async () => {
    try {
      const targetName = selectedUser.username;
      await userService.switchUser(targetName, switchPassword || null);
      notificationService.notify({
        title: 'Session Switched',
        message: `Now logged in as '${targetName}'`,
        type: 'success'
      });
      setShowSwitchModal(false);
      setSwitchPassword('');
    } catch (err) {
      notificationService.notify({
        title: 'Switch Failed',
        message: err.message,
        type: 'error'
      });
    }
  };

  const handleChangePassword = () => {
    try {
      userService.setPassword(selectedUser.username, passwdNew, passwdOld || null);
      notificationService.notify({
        title: 'Password Updated',
        message: `Password changed for '${selectedUser.username}'`,
        type: 'success'
      });
      setShowPasswdModal(false);
      setPasswdOld('');
      setPasswdNew('');
    } catch (err) {
      notificationService.notify({
        title: 'Password Update Failed',
        message: err.message,
        type: 'error'
      });
    }
  };

  const isCurrentActive = selectedUser?.username === currentUser?.username;
  const isRoot = currentUser?.username === 'root';

  return (
    <div style={{ display: 'flex', height: '100%', background: '#0a0d14', color: '#f3f4f6', fontFamily: 'var(--font-sans, sans-serif)' }}>
      {/* Sidebar: Users List */}
      <div style={{ width: '270px', borderRight: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', flexDirection: 'column', background: 'rgba(15, 23, 42, 0.4)' }}>
        <div style={{ padding: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users size={18} color="var(--accent-color, #00f2fe)" />
            <span style={{ fontWeight: 600, fontSize: '14px' }}>Accounts ({users.length})</span>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            style={{ background: 'var(--accent-color, #00f2fe)', border: 'none', borderRadius: '4px', color: '#000', cursor: 'pointer', padding: '4px 8px', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            <Plus size={14} /> Add
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
          {users.map(u => {
            const isSelected = selectedUser?.username === u.username;
            const isActive = currentUser?.username === u.username;
            return (
              <div
                key={u.username}
                onClick={() => setSelectedUser(u)}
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
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: u.role === 'admin' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(0, 242, 254, 0.15)',
                  border: `1px solid ${u.role === 'admin' ? '#ef4444' : '#00f2fe'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {u.role === 'admin' ? <Shield size={16} color="#ef4444" /> : <User size={16} color="#00f2fe" />}
                </div>

                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '13px', fontWeight: isSelected ? 600 : 400, color: isSelected ? '#fff' : '#cbd5e1' }}>
                      {u.displayName || u.username}
                    </span>
                    {isActive && (
                      <span style={{ fontSize: '9px', background: '#10b981', color: '#000', padding: '1px 4px', borderRadius: '3px', fontWeight: 700 }}>
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>
                    @{u.username} • {u.role}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Details Panel */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', padding: '24px' }}>
        {selectedUser ? (
          <div style={{ maxWidth: '640px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Header Card */}
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '10px', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  background: selectedUser.role === 'admin' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(0, 242, 254, 0.15)',
                  border: `2px solid ${selectedUser.role === 'admin' ? '#ef4444' : '#00f2fe'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {selectedUser.role === 'admin' ? <Shield size={28} color="#ef4444" /> : <User size={28} color="#00f2fe" />}
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 600, color: '#fff' }}>
                    {selectedUser.displayName}
                  </h2>
                  <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '2px' }}>
                    @{selectedUser.username} • UID: {selectedUser.uid} • GID: {selectedUser.gid}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                {!isCurrentActive && (
                  <button
                    onClick={() => {
                      if (isRoot || selectedUser.username === 'guest') {
                        userService.switchUser(selectedUser.username);
                        notificationService.notify({ title: 'Session Switched', message: `Now logged in as '${selectedUser.username}'`, type: 'success' });
                      } else {
                        setShowSwitchModal(true);
                      }
                    }}
                    style={{
                      background: 'var(--accent-color, #00f2fe)',
                      border: 'none',
                      borderRadius: '6px',
                      color: '#000',
                      fontWeight: 600,
                      padding: '8px 14px',
                      fontSize: '12px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <ArrowRightLeft size={14} /> Switch User
                  </button>
                )}
                {isCurrentActive && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#10b981', fontSize: '12px', fontWeight: 600, background: 'rgba(16, 185, 129, 0.15)', padding: '6px 12px', borderRadius: '6px', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                    <CheckCircle2 size={14} /> Current Session
                  </span>
                )}
              </div>
            </div>

            {/* Properties Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px' }}>
              <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Account Privileges</div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: selectedUser.role === 'admin' ? '#f87171' : '#fff', textTransform: 'capitalize' }}>
                  {selectedUser.role} {selectedUser.groups.includes('sudo') && '(Sudoers)'}
                </div>
              </div>
              <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Home Directory</div>
                <div style={{ fontSize: '13px', fontFamily: 'monospace', color: '#38bdf8' }}>
                  {selectedUser.home}
                </div>
              </div>
              <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Login Shell</div>
                <div style={{ fontSize: '13px', fontFamily: 'monospace', color: '#cbd5e1' }}>
                  {selectedUser.shell}
                </div>
              </div>
              <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Group Memberships</div>
                <div style={{ fontSize: '12px', color: '#a5f3fc', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                  {selectedUser.groups.map(g => (
                    <span key={g} style={{ background: 'rgba(255, 255, 255, 0.08)', padding: '2px 6px', borderRadius: '4px' }}>
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions Card */}
            <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '8px', padding: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#fff', marginBottom: '12px' }}>Security & Credentials</div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => setShowPasswdModal(true)}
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
                  <Key size={14} color="#f59e0b" /> Change Password
                </button>
                {selectedUser.username !== 'root' && !isCurrentActive && (
                  <button
                    onClick={() => handleDeleteUser(selectedUser.username)}
                    style={{
                      background: 'rgba(239, 68, 68, 0.15)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      borderRadius: '6px',
                      color: '#fca5a5',
                      padding: '8px 14px',
                      fontSize: '12px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Trash2 size={14} /> Delete Account
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', color: '#64748b', marginTop: '40px' }}>Select an account to view details</div>
        )}
      </div>

      {/* Switch User Modal */}
      {showSwitchModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ width: '400px', background: '#0f172a', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.15)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontWeight: 600, fontSize: '15px', color: '#fff' }}>Authenticate to Switch</div>
              <button onClick={() => setShowSwitchModal(false)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={16} />
              </button>
            </div>
            <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ fontSize: '13px', color: '#cbd5e1' }}>
                Enter password for user <strong>{selectedUser.username}</strong>:
              </div>
              <input
                type="password"
                value={switchPassword}
                onChange={(e) => setSwitchPassword(e.target.value)}
                placeholder="Password"
                autoFocus
                onKeyDown={(e) => { if (e.key === 'Enter') handleSwitchUser(); }}
                style={{ width: '100%', padding: '8px 10px', background: '#05070d', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '6px', color: '#fff', fontSize: '13px' }}
              />
            </div>
            <div style={{ padding: '12px 18px', borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button onClick={() => setShowSwitchModal(false)} style={{ padding: '6px 12px', background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '6px', color: '#cbd5e1', fontSize: '12px', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleSwitchUser} style={{ padding: '6px 16px', background: 'var(--accent-color, #00f2fe)', border: 'none', borderRadius: '6px', color: '#000', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}>Log In</button>
            </div>
          </div>
        </div>
      )}

      {/* Password Modal */}
      {showPasswdModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ width: '400px', background: '#0f172a', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.15)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontWeight: 600, fontSize: '15px', color: '#fff' }}>Change Password: {selectedUser.username}</div>
              <button onClick={() => setShowPasswdModal(false)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={16} />
              </button>
            </div>
            <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {!isRoot && (
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px' }}>Current Password</label>
                  <input
                    type="password"
                    value={passwdOld}
                    onChange={(e) => setPasswdOld(e.target.value)}
                    style={{ width: '100%', padding: '8px 10px', background: '#05070d', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '6px', color: '#fff', fontSize: '13px' }}
                  />
                </div>
              )}
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px' }}>New Password</label>
                <input
                  type="password"
                  value={passwdNew}
                  onChange={(e) => setPasswdNew(e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', background: '#05070d', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '6px', color: '#fff', fontSize: '13px' }}
                />
              </div>
            </div>
            <div style={{ padding: '12px 18px', borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button onClick={() => setShowPasswdModal(false)} style={{ padding: '6px 12px', background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '6px', color: '#cbd5e1', fontSize: '12px', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleChangePassword} style={{ padding: '6px 16px', background: 'var(--accent-color, #00f2fe)', border: 'none', borderRadius: '6px', color: '#000', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}>Update</button>
            </div>
          </div>
        </div>
      )}

      {/* Create Account Modal */}
      {showCreateModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ width: '440px', background: '#0f172a', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.15)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontWeight: 600, fontSize: '15px', color: '#fff' }}>Add New User Account</div>
              <button onClick={() => setShowCreateModal(false)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={16} />
              </button>
            </div>
            <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px' }}>Username</label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="e.g. dev, alice, test"
                  style={{ width: '100%', padding: '8px 10px', background: '#05070d', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '6px', color: '#fff', fontSize: '13px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px' }}>Display Name</label>
                <input
                  type="text"
                  value={newDisplayName}
                  onChange={(e) => setNewDisplayName(e.target.value)}
                  placeholder="e.g. Alice Cooper"
                  style={{ width: '100%', padding: '8px 10px', background: '#05070d', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '6px', color: '#fff', fontSize: '13px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px' }}>Initial Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Password"
                  style={{ width: '100%', padding: '8px 10px', background: '#05070d', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '6px', color: '#fff', fontSize: '13px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px' }}>Account Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', background: '#05070d', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '6px', color: '#fff', fontSize: '13px' }}
                >
                  <option value="standard">Standard User</option>
                  <option value="admin">Administrator (Sudoers)</option>
                  <option value="guest">Guest</option>
                </select>
              </div>
            </div>
            <div style={{ padding: '12px 18px', borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button onClick={() => setShowCreateModal(false)} style={{ padding: '6px 12px', background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '6px', color: '#cbd5e1', fontSize: '12px', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleCreateUser} style={{ padding: '6px 16px', background: 'var(--accent-color, #00f2fe)', border: 'none', borderRadius: '6px', color: '#000', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}>Create Account</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersApp;