import React, { useState } from 'react';
import { Plus, X, Trash2, Trophy, Gift, Check, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { format, parseISO } from 'date-fns';

const Rewards: React.FC = () => {
  const {
    data,
    addReward,
    deleteReward,
    claimReward,
    approveRewardClaim,
    denyRewardClaim,
    getMemberById
  } = useApp();

  const [showModal, setShowModal] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState(data.familyMembers[0]?.id || '');
  const [newReward, setNewReward] = useState({
    name: '',
    pointsCost: 50,
    description: '',
    icon: '🎁'
  });

  const selectedMember = getMemberById(selectedMemberId);

  const pendingClaims = data.rewardClaims.filter(c => c.status === 'pending');

  const handleAddReward = () => {
    if (!newReward.name) return;

    addReward({
      name: newReward.name,
      pointsCost: newReward.pointsCost,
      description: newReward.description || undefined,
      icon: newReward.icon
    });

    setNewReward({ name: '', pointsCost: 50, description: '', icon: '🎁' });
    setShowModal(false);
  };

  const handleClaimReward = (rewardId: string) => {
    if (!selectedMemberId) return;
    claimReward(rewardId, selectedMemberId);
  };

  const rewardIcons = ['🎁', '🎮', '📱', '🍕', '🎬', '🌙', '🎉', '⭐', '🏆', '🎈', '🍦', '🎪'];

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Rewards</h1>
          <p className="page-description">Earn points and claim rewards</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} /> Add Reward
        </button>
      </div>

      {/* Leaderboard */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <h2 className="card-title">
            <Trophy size={20} style={{ color: 'var(--accent-warning)', marginRight: '0.5rem' }} />
            Leaderboard
          </h2>
        </div>
        <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', padding: '0.5rem 0' }}>
          {[...data.familyMembers].sort((a, b) => b.points - a.points).map((member, index) => (
            <div
              key={member.id}
              onClick={() => setSelectedMemberId(member.id)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '1rem',
                minWidth: '100px',
                background: selectedMemberId === member.id ? 'var(--bg-tertiary)' : 'transparent',
                borderRadius: 'var(--radius-lg)',
                cursor: 'pointer',
                transition: 'background 0.2s ease'
              }}
            >
              <div style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>
                {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
              </div>
              <div
                className="avatar"
                style={{ background: member.color, marginBottom: '0.5rem' }}
              >
                {member.avatar}
              </div>
              <div style={{ fontWeight: '600', fontSize: '0.875rem' }}>{member.name}</div>
              <span className="points-badge" style={{ marginTop: '0.25rem' }}>
                {member.points} pts
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Pending Claims */}
      {pendingClaims.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem', borderColor: 'var(--accent-warning)' }}>
          <div className="card-header">
            <h2 className="card-title" style={{ color: 'var(--accent-warning)' }}>
              Pending Approvals ({pendingClaims.length})
            </h2>
          </div>
          {pendingClaims.map(claim => {
            const reward = data.rewards.find(r => r.id === claim.rewardId);
            const member = getMemberById(claim.memberId);
            if (!reward || !member) return null;

            return (
              <div key={claim.id} className="list-item">
                <div
                  className="avatar avatar-sm"
                  style={{ background: member.color }}
                >
                  {member.avatar}
                </div>
                <div className="list-item-content">
                  <div className="list-item-title">
                    {member.name} claimed {reward.icon} {reward.name}
                  </div>
                  <div className="list-item-subtitle">
                    {format(parseISO(claim.claimedAt), 'MMM d, h:mm a')}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => approveRewardClaim(claim.id)}
                  >
                    <Check size={14} /> Approve
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => denyRewardClaim(claim.id)}
                  >
                    <XCircle size={14} /> Deny
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Rewards Shop */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Gift size={20} style={{ marginRight: '0.5rem' }} />
            Rewards Shop
          </h2>
          {selectedMember && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                Shopping as:
              </span>
              <div
                className="avatar avatar-sm"
                style={{ background: selectedMember.color }}
              >
                {selectedMember.avatar}
              </div>
              <span className="points-badge">{selectedMember.points} pts</span>
            </div>
          )}
        </div>

        {data.rewards.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎁</div>
            <div className="empty-state-title">No rewards yet</div>
            <p>Add rewards for the family to earn</p>
          </div>
        ) : (
          <div className="grid grid-cols-3" style={{ gap: '1rem' }}>
            {data.rewards.map(reward => {
              const canAfford = selectedMember && selectedMember.points >= reward.pointsCost;

              return (
                <div key={reward.id} className="reward-card">
                  <div className="reward-icon">{reward.icon || '🎁'}</div>
                  <div className="reward-name">{reward.name}</div>
                  {reward.description && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                      {reward.description}
                    </div>
                  )}
                  <div className="reward-points">{reward.pointsCost} points</div>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', justifyContent: 'center' }}>
                    <button
                      className="btn btn-primary btn-sm"
                      disabled={!canAfford}
                      onClick={() => handleClaimReward(reward.id)}
                      style={{ opacity: canAfford ? 1 : 0.5 }}
                    >
                      {canAfford ? 'Claim' : 'Not enough pts'}
                    </button>
                    <button
                      className="btn btn-ghost btn-icon btn-sm"
                      onClick={() => deleteReward(reward.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Reward Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Add Reward</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Reward Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., Extra Screen Time"
                  value={newReward.name}
                  onChange={e => setNewReward({ ...newReward, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Points Cost</label>
                <input
                  type="number"
                  className="form-input"
                  min="1"
                  value={newReward.pointsCost}
                  onChange={e => setNewReward({ ...newReward, pointsCost: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description (optional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., 30 minutes of extra screen time"
                  value={newReward.description}
                  onChange={e => setNewReward({ ...newReward, description: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Icon</label>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {rewardIcons.map(icon => (
                    <button
                      key={icon}
                      type="button"
                      style={{
                        width: '2.5rem',
                        height: '2.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.25rem',
                        border: newReward.icon === icon ? '2px solid var(--accent-primary)' : '2px solid var(--border-color)',
                        borderRadius: 'var(--radius-md)',
                        background: newReward.icon === icon ? 'var(--bg-tertiary)' : 'transparent',
                        cursor: 'pointer'
                      }}
                      onClick={() => setNewReward({ ...newReward, icon })}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddReward}>Add Reward</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Rewards;
