import React, { useState } from 'react';
import { Plus, X, Trash2, ChevronLeft, ChevronRight, ShoppingCart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { format, startOfWeek, addDays, addWeeks, subWeeks, isSameDay, parseISO } from 'date-fns';
import type { Meal } from '../types';

const mealTypes: Meal['mealType'][] = ['breakfast', 'lunch', 'dinner'];

const mealTypeLabels: Record<Meal['mealType'], string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner'
};

const mealTypeEmoji: Record<Meal['mealType'], string> = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙'
};

const MealPlanner: React.FC = () => {
  const { data, addMeal, deleteMeal, addMealIngredientsToGroceries } = useApp();
  const [currentWeekStart, setCurrentWeekStart] = useState(startOfWeek(new Date()));
  const [showModal, setShowModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState<string>('');
  const [selectedMealType, setSelectedMealType] = useState<Meal['mealType']>('dinner');
  const [newMeal, setNewMeal] = useState({
    name: '',
    ingredients: '',
    notes: ''
  });

  // Generate week days
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(currentWeekStart, i));

  const getMealsForDay = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return data.meals.filter(m => m.day === dateStr);
  };

  const handleAddMeal = () => {
    if (!newMeal.name || !selectedDay) return;

    addMeal({
      name: newMeal.name,
      day: selectedDay,
      mealType: selectedMealType,
      ingredients: newMeal.ingredients ? newMeal.ingredients.split(',').map(i => i.trim()).filter(Boolean) : undefined,
      notes: newMeal.notes || undefined
    });

    setNewMeal({ name: '', ingredients: '', notes: '' });
    setShowModal(false);
  };

  const openAddModal = (day: Date, mealType: Meal['mealType']) => {
    setSelectedDay(format(day, 'yyyy-MM-dd'));
    setSelectedMealType(mealType);
    setShowModal(true);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Meal Planner</h1>
        <p className="page-description">Plan your family meals for the week</p>
      </div>

      {/* Week Navigation */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button className="btn btn-ghost btn-icon" onClick={() => setCurrentWeekStart(subWeeks(currentWeekStart, 1))}>
            <ChevronLeft size={20} />
          </button>
          <h2 style={{ fontSize: '1.125rem', fontWeight: '600' }}>
            {format(currentWeekStart, 'MMM d')} - {format(addDays(currentWeekStart, 6), 'MMM d, yyyy')}
          </h2>
          <button className="btn btn-ghost btn-icon" onClick={() => setCurrentWeekStart(addWeeks(currentWeekStart, 1))}>
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Meal Grid */}
      <div style={{ display: 'grid', gap: '1rem' }}>
        {weekDays.map(day => {
          const dayMeals = getMealsForDay(day);
          const isToday = isSameDay(day, new Date());

          return (
            <div
              key={day.toISOString()}
              className="meal-day"
              style={{ border: isToday ? '2px solid var(--accent-primary)' : undefined }}
            >
              <div
                className="meal-day-header"
                style={{
                  background: isToday ? 'var(--accent-primary)' : undefined,
                  color: isToday ? 'white' : undefined
                }}
              >
                {format(day, 'EEEE, MMM d')}
                {isToday && <span style={{ marginLeft: '0.5rem', opacity: 0.8 }}>(Today)</span>}
              </div>
              <div className="meal-slots">
                {mealTypes.map(mealType => {
                  const meal = dayMeals.find(m => m.mealType === mealType);

                  return (
                    <div key={mealType} className="meal-slot">
                      <span className="meal-slot-label">
                        {mealTypeEmoji[mealType]} {mealTypeLabels[mealType]}
                      </span>
                      {meal ? (
                        <>
                          <div className="meal-slot-content">
                            <div style={{ fontWeight: '500' }}>{meal.name}</div>
                            {meal.notes && (
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                {meal.notes}
                              </div>
                            )}
                          </div>
                          <div style={{ display: 'flex', gap: '0.25rem' }}>
                            {meal.ingredients && meal.ingredients.length > 0 && (
                              <button
                                className="btn btn-ghost btn-icon btn-sm"
                                onClick={() => addMealIngredientsToGroceries(meal.id)}
                                title="Add ingredients to grocery list"
                              >
                                <ShoppingCart size={14} />
                              </button>
                            )}
                            <button
                              className="btn btn-ghost btn-icon btn-sm"
                              onClick={() => deleteMeal(meal.id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </>
                      ) : (
                        <button
                          className="btn btn-ghost btn-sm"
                          style={{ marginLeft: 'auto' }}
                          onClick={() => openAddModal(day, mealType)}
                        >
                          <Plus size={14} /> Add
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Meal Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                Add {mealTypeLabels[selectedMealType]} - {selectedDay && format(parseISO(selectedDay), 'EEEE, MMM d')}
              </h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Meal Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., Spaghetti Bolognese"
                  value={newMeal.name}
                  onChange={e => setNewMeal({ ...newMeal, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Ingredients (comma-separated)</label>
                <textarea
                  className="form-textarea"
                  placeholder="e.g., pasta, ground beef, tomato sauce, onion, garlic"
                  value={newMeal.ingredients}
                  onChange={e => setNewMeal({ ...newMeal, ingredients: e.target.value })}
                />
                <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                  These can be added to your grocery list later
                </small>
              </div>
              <div className="form-group">
                <label className="form-label">Notes (optional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., Use grandma's recipe"
                  value={newMeal.notes}
                  onChange={e => setNewMeal({ ...newMeal, notes: e.target.value })}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddMeal}>Add Meal</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MealPlanner;
