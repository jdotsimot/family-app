import React, { useState } from 'react';
import { Plus, X, Trash2, Check, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Task } from '../types';

const Tasks: React.FC = () => {
  const { data, addTask, completeTask, deleteTask, getMemberById } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'todo' | 'done'>('all');
  const [newTask, setNewTask] = useState({
    title: '',
    assigneeId: '',
    points: 10,
    dueDate: '',
    recurring: null as Task['recurring'] | null,
    recurringFrequency: 'daily' as 'daily' | 'weekly' | 'monthly',
    recurringDay: 0
  });

  const filteredTasks = data.tasks.filter(task => {
    if (filter === 'all') return true;
    return task.status === filter;
  });

  const handleAddTask = () => {
    if (!newTask.title || !newTask.assigneeId) return;

    addTask({
      title: newTask.title,
      assigneeId: newTask.assigneeId,
      status: 'todo',
      points: newTask.points,
      dueDate: newTask.dueDate || undefined,
      recurring: newTask.recurring ? {
        frequency: newTask.recurringFrequency,
        dayOfWeek: newTask.recurringFrequency === 'weekly' ? newTask.recurringDay : undefined,
        dayOfMonth: newTask.recurringFrequency === 'monthly' ? newTask.recurringDay : undefined
      } : undefined
    });

    setNewTask({
      title: '',
      assigneeId: '',
      points: 10,
      dueDate: '',
      recurring: null,
      recurringFrequency: 'daily',
      recurringDay: 0
    });
    setShowModal(false);
  };

  const todoCount = data.tasks.filter(t => t.status === 'todo').length;
  const doneCount = data.tasks.filter(t => t.status === 'done').length;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Tasks & Chores</h1>
          <p className="page-description">Manage family tasks and earn points</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} /> Add Task
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3" style={{ marginBottom: '1.5rem' }}>
        <div className="card stat-card">
          <div className="stat-value">{data.tasks.length}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--accent-warning)' }}>{todoCount}</div>
          <div className="stat-label">To Do</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--accent-success)' }}>{doneCount}</div>
          <div className="stat-label">Completed</div>
        </div>
      </div>

      {/* Filters */}
      <div className="tabs">
        <button className={`tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
          All ({data.tasks.length})
        </button>
        <button className={`tab ${filter === 'todo' ? 'active' : ''}`} onClick={() => setFilter('todo')}>
          To Do ({todoCount})
        </button>
        <button className={`tab ${filter === 'done' ? 'active' : ''}`} onClick={() => setFilter('done')}>
          Done ({doneCount})
        </button>
      </div>

      {/* Task List */}
      <div className="card">
        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📝</div>
            <div className="empty-state-title">No tasks found</div>
            <p>Add a task to get started</p>
          </div>
        ) : (
          <div>
            {filteredTasks.map(task => {
              const member = getMemberById(task.assigneeId);
              const isDone = task.status === 'done';

              return (
                <div key={task.id} className="list-item">
                  <button
                    className={`list-item-checkbox ${isDone ? 'checked' : ''}`}
                    onClick={() => completeTask(task.id)}
                  >
                    {isDone && <Check size={14} />}
                  </button>
                  <div
                    className="avatar avatar-sm"
                    style={{ background: member?.color || 'var(--bg-tertiary)' }}
                  >
                    {member?.avatar || '👤'}
                  </div>
                  <div className="list-item-content">
                    <div className={`list-item-title ${isDone ? 'completed' : ''}`}>
                      {task.title}
                    </div>
                    <div className="list-item-subtitle">
                      {member?.name || 'Unassigned'}
                      {task.recurring && (
                        <span style={{ marginLeft: '0.5rem' }}>
                          <RefreshCw size={12} style={{ display: 'inline', verticalAlign: 'middle' }} />
                          {' '}{task.recurring.frequency}
                        </span>
                      )}
                      {task.dueDate && ` • Due: ${task.dueDate}`}
                    </div>
                  </div>
                  {task.points > 0 && (
                    <span className="points-badge">+{task.points} pts</span>
                  )}
                  <button
                    className="btn btn-ghost btn-icon"
                    onClick={() => deleteTask(task.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Task Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Add Task</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Task Title</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., Take out trash"
                  value={newTask.title}
                  onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Assign To</label>
                <select
                  className="form-select"
                  value={newTask.assigneeId}
                  onChange={e => setNewTask({ ...newTask, assigneeId: e.target.value })}
                >
                  <option value="">Select family member</option>
                  {data.familyMembers.map(member => (
                    <option key={member.id} value={member.id}>
                      {member.avatar} {member.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Points</label>
                <input
                  type="number"
                  className="form-input"
                  min="0"
                  max="100"
                  value={newTask.points}
                  onChange={e => setNewTask({ ...newTask, points: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Due Date (optional)</label>
                <input
                  type="date"
                  className="form-input"
                  value={newTask.dueDate}
                  onChange={e => setNewTask({ ...newTask, dueDate: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-checkbox">
                  <input
                    type="checkbox"
                    checked={newTask.recurring !== null}
                    onChange={e => setNewTask({
                      ...newTask,
                      recurring: e.target.checked ? { frequency: 'daily' } : null
                    })}
                  />
                  <span>Recurring Task</span>
                </label>
              </div>
              {newTask.recurring !== null && (
                <div className="form-group">
                  <label className="form-label">Repeat</label>
                  <select
                    className="form-select"
                    value={newTask.recurringFrequency}
                    onChange={e => setNewTask({
                      ...newTask,
                      recurringFrequency: e.target.value as 'daily' | 'weekly' | 'monthly'
                    })}
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                  {newTask.recurringFrequency === 'weekly' && (
                    <select
                      className="form-select"
                      style={{ marginTop: '0.5rem' }}
                      value={newTask.recurringDay}
                      onChange={e => setNewTask({ ...newTask, recurringDay: parseInt(e.target.value) })}
                    >
                      {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day, i) => (
                        <option key={i} value={i}>{day}</option>
                      ))}
                    </select>
                  )}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddTask}>Add Task</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
