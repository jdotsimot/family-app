import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckSquare, DollarSign, ShoppingCart, Trophy, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { format, isToday, isTomorrow, parseISO } from 'date-fns';

const Dashboard: React.FC = () => {
  const { data, getMemberById } = useApp();

  const todayEvents = data.events.filter(e => isToday(parseISO(e.date)));
  const tomorrowEvents = data.events.filter(e => isTomorrow(parseISO(e.date)));
  const pendingTasks = data.tasks.filter(t => t.status === 'todo');
  const unpaidBills = data.bills.filter(b => !b.paid);
  const uncheckedGroceries = data.groceries.filter(g => !g.checked);

  // Get top 3 members by points
  const topMembers = [...data.familyMembers]
    .sort((a, b) => b.points - a.points)
    .slice(0, 3);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Welcome Home</h1>
        <p className="page-description">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-4" style={{ marginBottom: '1.5rem' }}>
        <Link to="/calendar" className="card" style={{ textDecoration: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: 'var(--radius-md)' }}>
              <Calendar size={24} style={{ color: 'var(--accent-primary)' }} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>{todayEvents.length}</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Today's Events</div>
            </div>
          </div>
        </Link>

        <Link to="/tasks" className="card" style={{ textDecoration: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', background: 'rgba(34, 197, 94, 0.1)', borderRadius: 'var(--radius-md)' }}>
              <CheckSquare size={24} style={{ color: 'var(--accent-success)' }} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>{pendingTasks.length}</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Pending Tasks</div>
            </div>
          </div>
        </Link>

        <Link to="/bills" className="card" style={{ textDecoration: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: 'var(--radius-md)' }}>
              <DollarSign size={24} style={{ color: 'var(--accent-danger)' }} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>{unpaidBills.length}</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Unpaid Bills</div>
            </div>
          </div>
        </Link>

        <Link to="/groceries" className="card" style={{ textDecoration: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: 'var(--radius-md)' }}>
              <ShoppingCart size={24} style={{ color: 'var(--accent-warning)' }} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>{uncheckedGroceries.length}</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Items to Buy</div>
            </div>
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-2" style={{ gap: '1.5rem' }}>
        {/* Today's Schedule */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Today's Schedule</h2>
            <Link to="/calendar" className="btn btn-ghost btn-sm">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          {todayEvents.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem 1rem' }}>
              <div className="empty-state-icon">📅</div>
              <p>No events today</p>
            </div>
          ) : (
            <div>
              {todayEvents.map(event => (
                <div key={event.id} className="list-item">
                  <div style={{
                    width: '4px',
                    height: '100%',
                    minHeight: '40px',
                    background: event.color || 'var(--accent-primary)',
                    borderRadius: '2px'
                  }} />
                  <div className="list-item-content">
                    <div className="list-item-title">{event.title}</div>
                    {event.time && (
                      <div className="list-item-subtitle">{event.time}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tomorrowEvents.length > 0 && (
            <>
              <h3 style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-secondary)', marginTop: '1rem', marginBottom: '0.5rem' }}>
                Tomorrow
              </h3>
              {tomorrowEvents.slice(0, 3).map(event => (
                <div key={event.id} className="list-item" style={{ opacity: 0.7 }}>
                  <div className="list-item-content">
                    <div className="list-item-title">{event.title}</div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Pending Tasks */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Tasks To Do</h2>
            <Link to="/tasks" className="btn btn-ghost btn-sm">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          {pendingTasks.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem 1rem' }}>
              <div className="empty-state-icon">✅</div>
              <p>All caught up!</p>
            </div>
          ) : (
            <div>
              {pendingTasks.slice(0, 5).map(task => {
                const member = getMemberById(task.assigneeId);
                return (
                  <div key={task.id} className="list-item">
                    <div
                      className="avatar avatar-sm"
                      style={{ background: member?.color || 'var(--bg-tertiary)' }}
                    >
                      {member?.avatar || '👤'}
                    </div>
                    <div className="list-item-content">
                      <div className="list-item-title">{task.title}</div>
                      <div className="list-item-subtitle">
                        {member?.name || 'Unassigned'}
                        {task.recurring && ` • ${task.recurring.frequency}`}
                      </div>
                    </div>
                    {task.points > 0 && (
                      <span className="points-badge">+{task.points} pts</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Leaderboard */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Trophy size={20} style={{ color: 'var(--accent-warning)', marginRight: '0.5rem' }} />
              Leaderboard
            </h2>
            <Link to="/rewards" className="btn btn-ghost btn-sm">
              Rewards <ArrowRight size={14} />
            </Link>
          </div>
          {topMembers.map((member, index) => (
            <div key={member.id} className="list-item">
              <div style={{
                width: '2rem',
                height: '2rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '700',
                fontSize: '1rem',
                color: index === 0 ? '#fbbf24' : index === 1 ? '#94a3b8' : '#cd7c32'
              }}>
                {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
              </div>
              <div
                className="avatar avatar-sm"
                style={{ background: member.color }}
              >
                {member.avatar}
              </div>
              <div className="list-item-content">
                <div className="list-item-title">{member.name}</div>
              </div>
              <span className="points-badge">{member.points} pts</span>
            </div>
          ))}
        </div>

        {/* Shopping List Preview */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Shopping List</h2>
            <Link to="/groceries" className="btn btn-ghost btn-sm">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          {uncheckedGroceries.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem 1rem' }}>
              <div className="empty-state-icon">🛒</div>
              <p>Shopping list is empty</p>
            </div>
          ) : (
            <div>
              {uncheckedGroceries.slice(0, 5).map(item => (
                <div key={item.id} className="list-item">
                  <div className="list-item-content">
                    <div className="list-item-title">{item.name}</div>
                    <div className="list-item-subtitle">{item.category}</div>
                  </div>
                </div>
              ))}
              {uncheckedGroceries.length > 5 && (
                <div style={{ textAlign: 'center', padding: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                  +{uncheckedGroceries.length - 5} more items
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
