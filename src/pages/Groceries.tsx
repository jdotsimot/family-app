import React, { useState } from 'react';
import { Plus, X, Trash2, Check, ShoppingCart } from 'lucide-react';
import { useApp } from '../context/AppContext';

const categories = [
  { name: 'Dairy', class: 'category-dairy' },
  { name: 'Produce', class: 'category-produce' },
  { name: 'Meat', class: 'category-meat' },
  { name: 'Bakery', class: 'category-bakery' },
  { name: 'Frozen', class: 'category-frozen' },
  { name: 'Pantry', class: 'category-pantry' },
  { name: 'Beverages', class: 'category-beverages' },
  { name: 'Other', class: 'category-other' },
];

const Groceries: React.FC = () => {
  const { data, addGroceryItem, toggleGroceryChecked, deleteGroceryItem, clearCheckedGroceries } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    category: 'Other',
    quantity: 1
  });

  // Group groceries by category
  const groupedGroceries = categories.map(cat => ({
    ...cat,
    items: data.groceries.filter(g => g.category === cat.name)
  })).filter(cat => cat.items.length > 0);

  const handleAddItem = () => {
    if (!newItem.name) return;

    addGroceryItem({
      name: newItem.name,
      category: newItem.category,
      checked: false,
      quantity: newItem.quantity
    });

    setNewItem({ name: '', category: 'Other', quantity: 1 });
    setShowModal(false);
  };

  const checkedCount = data.groceries.filter(g => g.checked).length;
  const uncheckedCount = data.groceries.filter(g => !g.checked).length;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Grocery List</h1>
          <p className="page-description">Shopping list for the family</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {checkedCount > 0 && (
            <button className="btn btn-secondary" onClick={clearCheckedGroceries}>
              Clear Checked ({checkedCount})
            </button>
          )}
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={18} /> Add Item
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3" style={{ marginBottom: '1.5rem' }}>
        <div className="card stat-card">
          <div className="stat-value">{data.groceries.length}</div>
          <div className="stat-label">Total Items</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--accent-warning)' }}>{uncheckedCount}</div>
          <div className="stat-label">To Buy</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--accent-success)' }}>{checkedCount}</div>
          <div className="stat-label">In Cart</div>
        </div>
      </div>

      {/* Grocery List */}
      {data.groceries.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">🛒</div>
            <div className="empty-state-title">Shopping list is empty</div>
            <p>Add items to your grocery list</p>
          </div>
        </div>
      ) : (
        <div>
          {groupedGroceries.map(category => (
            <div key={category.name} className="card" style={{ marginBottom: '1rem' }}>
              <h3 style={{
                fontSize: '0.875rem',
                fontWeight: '600',
                color: 'var(--text-secondary)',
                marginBottom: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <ShoppingCart size={16} />
                {category.name} ({category.items.length})
              </h3>
              {category.items.map(item => (
                <div key={item.id} className={`list-item ${category.class}`}>
                  <button
                    className={`list-item-checkbox ${item.checked ? 'checked' : ''}`}
                    onClick={() => toggleGroceryChecked(item.id)}
                  >
                    {item.checked && <Check size={14} />}
                  </button>
                  <div className="list-item-content">
                    <div className={`list-item-title ${item.checked ? 'completed' : ''}`}>
                      {item.name}
                    </div>
                    {item.quantity && item.quantity > 1 && (
                      <div className="list-item-subtitle">Qty: {item.quantity}</div>
                    )}
                  </div>
                  <button
                    className="btn btn-ghost btn-icon"
                    onClick={() => deleteGroceryItem(item.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Add Item Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Add Grocery Item</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Item Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., Milk"
                  value={newItem.name}
                  onChange={e => setNewItem({ ...newItem, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  value={newItem.category}
                  onChange={e => setNewItem({ ...newItem, category: e.target.value })}
                >
                  {categories.map(cat => (
                    <option key={cat.name} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Quantity</label>
                <input
                  type="number"
                  className="form-input"
                  min="1"
                  value={newItem.quantity}
                  onChange={e => setNewItem({ ...newItem, quantity: parseInt(e.target.value) || 1 })}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddItem}>Add Item</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Groceries;
