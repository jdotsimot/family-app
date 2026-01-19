import React, { useState } from 'react';
import { Plus, X, Trash2, Sun, Moon, Monitor, Info, Database } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isFirebaseConfigured } from '../firebase';
import type { FamilyMember, Theme } from '../types';

const avatarOptions = ['👨', '👩', '👦', '👧', '👴', '👵', '🧑', '👶', '🐶', '🐱'];
const colorOptions = [
  '#ef4444', '#f59e0b', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#64748b'
];

const Settings: React.FC = () => {
  const { data, theme, setTheme, addFamilyMember, updateFamilyMember, deleteFamilyMember, isOnline } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null);
  const [newMember, setNewMember] = useState({
    name: '',
    avatar: '👤',
    color: '#3b82f6'
  });

  const themeOptions: { value: Theme; label: string; icon: React.ReactNode }[] = [
    { value: 'light', label: 'Light', icon: <Sun size={18} /> },
    { value: 'dark', label: 'Dark', icon: <Moon size={18} /> },
    { value: 'system', label: 'System', icon: <Monitor size={18} /> },
  ];

  const handleAddMember = () => {
    if (!newMember.name) return;

    addFamilyMember({
      name: newMember.name,
      avatar: newMember.avatar,
      color: newMember.color
    });

    setNewMember({ name: '', avatar: '👤', color: '#3b82f6' });
    setShowModal(false);
  };

  const handleUpdateMember = () => {
    if (!editingMember) return;

    updateFamilyMember(editingMember.id, {
      name: editingMember.name,
      avatar: editingMember.avatar,
      color: editingMember.color
    });

    setEditingMember(null);
  };

  const firebaseConfigured = isFirebaseConfigured();

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-description">Manage your family app preferences</p>
      </div>

      {/* Theme Settings */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <h2 className="card-title">Appearance</h2>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {themeOptions.map(option => (
            <button
              key={option.value}
              className={`btn ${theme === option.value ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setTheme(option.value)}
              style={{ flex: 1, justifyContent: 'center' }}
            >
              {option.icon}
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Connection Status */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <h2 className="card-title">
            <Database size={20} style={{ marginRight: '0.5rem' }} />
            Data Sync
          </h2>
        </div>
        <div className="list-item" style={{ background: 'transparent' }}>
          <div style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            background: isOnline ? 'var(--accent-success)' : 'var(--accent-danger)'
          }} />
          <div className="list-item-content">
            <div className="list-item-title">Connection Status</div>
            <div className="list-item-subtitle">{isOnline ? 'Online' : 'Offline'}</div>
          </div>
        </div>
        <div className="list-item" style={{ background: 'transparent' }}>
          <div style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            background: firebaseConfigured ? 'var(--accent-success)' : 'var(--accent-warning)'
          }} />
          <div className="list-item-content">
            <div className="list-item-title">Cloud Sync</div>
            <div className="list-item-subtitle">
              {firebaseConfigured
                ? 'Firebase connected - data syncs across devices'
                : 'Using local storage - configure Firebase for multi-device sync'}
            </div>
          </div>
        </div>

        {!firebaseConfigured && (
          <div style={{
            background: 'rgba(245, 158, 11, 0.1)',
            border: '1px solid var(--accent-warning)',
            borderRadius: 'var(--radius-md)',
            padding: '1rem',
            marginTop: '1rem'
          }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
              <Info size={18} style={{ color: 'var(--accent-warning)', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div style={{ fontWeight: '600', marginBottom: '0.5rem' }}>Setup Firebase for Cloud Sync</div>
                <ol style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  <li>Go to <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer">Firebase Console</a></li>
                  <li>Create a new project (or use existing)</li>
                  <li>Add a web app and copy the config</li>
                  <li>Enable Realtime Database</li>
                  <li>Create a <code>.env</code> file with your Firebase credentials</li>
                </ol>
                <pre style={{
                  background: 'var(--bg-secondary)',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  marginTop: '0.75rem',
                  fontSize: '0.75rem',
                  overflow: 'auto'
                }}>
{`VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your_project.firebaseio.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id`}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Family Members */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Family Members</h2>
          <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
            <Plus size={16} /> Add Member
          </button>
        </div>

        {data.familyMembers.map(member => (
          <div key={member.id} className="list-item">
            <div
              className="avatar"
              style={{ background: member.color }}
            >
              {member.avatar}
            </div>
            <div className="list-item-content">
              <div className="list-item-title">{member.name}</div>
              <div className="list-item-subtitle">{member.points} points</div>
            </div>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setEditingMember({ ...member })}
            >
              Edit
            </button>
            <button
              className="btn btn-ghost btn-icon"
              onClick={() => deleteFamilyMember(member.id)}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      {/* Add Member Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Add Family Member</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., Mom"
                  value={newMember.name}
                  onChange={e => setNewMember({ ...newMember, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Avatar</label>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {avatarOptions.map(avatar => (
                    <button
                      key={avatar}
                      type="button"
                      style={{
                        width: '3rem',
                        height: '3rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.5rem',
                        border: newMember.avatar === avatar ? '2px solid var(--accent-primary)' : '2px solid var(--border-color)',
                        borderRadius: '50%',
                        background: newMember.avatar === avatar ? newMember.color : 'transparent',
                        cursor: 'pointer'
                      }}
                      onClick={() => setNewMember({ ...newMember, avatar })}
                    >
                      {avatar}
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Color</label>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {colorOptions.map(color => (
                    <button
                      key={color}
                      type="button"
                      style={{
                        width: '2.5rem',
                        height: '2.5rem',
                        borderRadius: '50%',
                        background: color,
                        border: newMember.color === color ? '3px solid var(--text-primary)' : '3px solid transparent',
                        cursor: 'pointer'
                      }}
                      onClick={() => setNewMember({ ...newMember, color })}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddMember}>Add Member</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Member Modal */}
      {editingMember && (
        <div className="modal-overlay" onClick={() => setEditingMember(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Edit Family Member</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setEditingMember(null)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={editingMember.name}
                  onChange={e => setEditingMember({ ...editingMember, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Avatar</label>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {avatarOptions.map(avatar => (
                    <button
                      key={avatar}
                      type="button"
                      style={{
                        width: '3rem',
                        height: '3rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.5rem',
                        border: editingMember.avatar === avatar ? '2px solid var(--accent-primary)' : '2px solid var(--border-color)',
                        borderRadius: '50%',
                        background: editingMember.avatar === avatar ? editingMember.color : 'transparent',
                        cursor: 'pointer'
                      }}
                      onClick={() => setEditingMember({ ...editingMember, avatar })}
                    >
                      {avatar}
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Color</label>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {colorOptions.map(color => (
                    <button
                      key={color}
                      type="button"
                      style={{
                        width: '2.5rem',
                        height: '2.5rem',
                        borderRadius: '50%',
                        background: color,
                        border: editingMember.color === color ? '3px solid var(--text-primary)' : '3px solid transparent',
                        cursor: 'pointer'
                      }}
                      onClick={() => setEditingMember({ ...editingMember, color })}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setEditingMember(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleUpdateMember}>Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
