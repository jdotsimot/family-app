import React, { useState } from 'react';
import { Plus, X, Trash2, Check, DollarSign, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { format, parseISO, isPast, isToday, addDays } from 'date-fns';
import type { Bill } from '../types';

const Bills: React.FC = () => {
  const { data, addBill, toggleBillPaid, deleteBill } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unpaid' | 'paid'>('all');
  const [newBill, setNewBill] = useState({
    name: '',
    amount: '',
    dueDate: '',
    recurring: '' as '' | 'monthly' | 'yearly'
  });

  const filteredBills = data.bills.filter(bill => {
    if (filter === 'all') return true;
    if (filter === 'unpaid') return !bill.paid;
    return bill.paid;
  });

  const handleAddBill = () => {
    if (!newBill.name || !newBill.amount || !newBill.dueDate) return;

    addBill({
      name: newBill.name,
      amount: parseFloat(newBill.amount),
      dueDate: newBill.dueDate,
      paid: false,
      recurring: newBill.recurring || undefined
    });

    setNewBill({ name: '', amount: '', dueDate: '', recurring: '' });
    setShowModal(false);
  };

  const unpaidBills = data.bills.filter(b => !b.paid);
  const totalUnpaid = unpaidBills.reduce((sum, b) => sum + b.amount, 0);
  const totalPaid = data.bills.filter(b => b.paid).reduce((sum, b) => sum + b.amount, 0);

  const getBillStatus = (bill: Bill) => {
    if (bill.paid) return { label: 'Paid', color: 'var(--accent-success)' };
    const dueDate = parseISO(bill.dueDate);
    if (isPast(dueDate) && !isToday(dueDate)) return { label: 'Overdue', color: 'var(--accent-danger)' };
    if (isToday(dueDate) || isPast(addDays(new Date(), -3))) return { label: 'Due Soon', color: 'var(--accent-warning)' };
    return { label: 'Upcoming', color: 'var(--text-muted)' };
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Bills & Budget</h1>
          <p className="page-description">Track household expenses</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} /> Add Bill
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3" style={{ marginBottom: '1.5rem' }}>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--accent-danger)' }}>
            ${totalUnpaid.toFixed(2)}
          </div>
          <div className="stat-label">Total Unpaid</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--accent-success)' }}>
            ${totalPaid.toFixed(2)}
          </div>
          <div className="stat-label">Total Paid</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{unpaidBills.length}</div>
          <div className="stat-label">Bills Due</div>
        </div>
      </div>

      {/* Filters */}
      <div className="tabs">
        <button className={`tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
          All ({data.bills.length})
        </button>
        <button className={`tab ${filter === 'unpaid' ? 'active' : ''}`} onClick={() => setFilter('unpaid')}>
          Unpaid ({unpaidBills.length})
        </button>
        <button className={`tab ${filter === 'paid' ? 'active' : ''}`} onClick={() => setFilter('paid')}>
          Paid ({data.bills.length - unpaidBills.length})
        </button>
      </div>

      {/* Bills List */}
      <div className="card">
        {filteredBills.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">💰</div>
            <div className="empty-state-title">No bills found</div>
            <p>Add a bill to start tracking</p>
          </div>
        ) : (
          <div>
            {filteredBills.map(bill => {
              const status = getBillStatus(bill);

              return (
                <div key={bill.id} className="list-item">
                  <button
                    className={`list-item-checkbox ${bill.paid ? 'checked' : ''}`}
                    onClick={() => toggleBillPaid(bill.id)}
                  >
                    {bill.paid && <Check size={14} />}
                  </button>
                  <div style={{
                    padding: '0.5rem',
                    background: 'var(--bg-tertiary)',
                    borderRadius: 'var(--radius-md)'
                  }}>
                    <DollarSign size={20} style={{ color: 'var(--accent-primary)' }} />
                  </div>
                  <div className="list-item-content">
                    <div className={`list-item-title ${bill.paid ? 'completed' : ''}`}>
                      {bill.name}
                    </div>
                    <div className="list-item-subtitle">
                      Due: {format(parseISO(bill.dueDate), 'MMM d, yyyy')}
                      {bill.recurring && ` • ${bill.recurring}`}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', marginRight: '0.5rem' }}>
                    <div style={{ fontWeight: '600', fontSize: '1rem' }}>
                      ${bill.amount.toFixed(2)}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: status.color }}>
                      {status.label === 'Overdue' && <AlertCircle size={12} />}
                      {status.label}
                    </div>
                  </div>
                  <button
                    className="btn btn-ghost btn-icon"
                    onClick={() => deleteBill(bill.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Bill Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Add Bill</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Bill Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., Electricity"
                  value={newBill.name}
                  onChange={e => setNewBill({ ...newBill, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Amount</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  value={newBill.amount}
                  onChange={e => setNewBill({ ...newBill, amount: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={newBill.dueDate}
                  onChange={e => setNewBill({ ...newBill, dueDate: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Recurring</label>
                <select
                  className="form-select"
                  value={newBill.recurring}
                  onChange={e => setNewBill({ ...newBill, recurring: e.target.value as '' | 'monthly' | 'yearly' })}
                >
                  <option value="">One-time</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddBill}>Add Bill</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Bills;
