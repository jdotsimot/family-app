import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, X, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  parseISO
} from 'date-fns';
import type { Event } from '../types';

const eventColors = [
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Green', value: '#22c55e' },
  { name: 'Purple', value: '#8b5cf6' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Orange', value: '#f59e0b' },
  { name: 'Red', value: '#ef4444' },
];

const Calendar: React.FC = () => {
  const { data, addEvent, deleteEvent } = useApp();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    time: '',
    type: 'event' as Event['type'],
    color: '#3b82f6'
  });

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const days: Date[] = [];
  let day = calendarStart;
  while (day <= calendarEnd) {
    days.push(day);
    day = addDays(day, 1);
  }

  const getEventsForDay = (date: Date) => {
    return data.events.filter(event => isSameDay(parseISO(event.date), date));
  };

  const handleAddEvent = () => {
    if (!newEvent.title || !selectedDate) return;

    addEvent({
      title: newEvent.title,
      date: format(selectedDate, 'yyyy-MM-dd'),
      time: newEvent.time || undefined,
      type: newEvent.type,
      color: newEvent.color
    });

    setNewEvent({ title: '', time: '', type: 'event', color: '#3b82f6' });
    setShowModal(false);
  };

  const selectedDateEvents = selectedDate ? getEventsForDay(selectedDate) : [];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Calendar</h1>
        <p className="page-description">Keep track of family events and appointments</p>
      </div>

      <div className="card">
        {/* Calendar Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <button className="btn btn-ghost btn-icon" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
            <ChevronLeft size={20} />
          </button>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600' }}>
            {format(currentMonth, 'MMMM yyyy')}
          </h2>
          <button className="btn btn-ghost btn-icon" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Day Labels */}
        <div className="calendar-grid" style={{ marginBottom: '0.5rem' }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <div key={d} style={{ textAlign: 'center', fontWeight: '600', fontSize: '0.75rem', color: 'var(--text-muted)', padding: '0.5rem' }}>
              {d}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="calendar-grid">
          {days.map((d, i) => {
            const dayEvents = getEventsForDay(d);
            const isCurrentMonth = isSameMonth(d, currentMonth);
            const isSelected = selectedDate && isSameDay(d, selectedDate);
            const isCurrentDay = isSameDay(d, new Date());

            return (
              <div
                key={i}
                className={`calendar-day ${isCurrentDay ? 'today' : ''} ${!isCurrentMonth ? 'other-month' : ''}`}
                style={{
                  background: isSelected && !isCurrentDay ? 'var(--bg-tertiary)' : undefined,
                  border: isSelected ? '2px solid var(--accent-primary)' : '2px solid transparent'
                }}
                onClick={() => setSelectedDate(d)}
              >
                <span>{format(d, 'd')}</span>
                <div className="calendar-day-events">
                  {dayEvents.slice(0, 3).map(event => (
                    <div
                      key={event.id}
                      className="calendar-event-dot"
                      style={{ background: event.color || 'var(--accent-primary)' }}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Date Panel */}
      {selectedDate && (
        <div className="card" style={{ marginTop: '1rem' }}>
          <div className="card-header">
            <h3 className="card-title">{format(selectedDate, 'EEEE, MMMM d')}</h3>
            <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
              <Plus size={16} /> Add Event
            </button>
          </div>

          {selectedDateEvents.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <p>No events scheduled</p>
            </div>
          ) : (
            <div>
              {selectedDateEvents.map(event => (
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
                    <div className="list-item-subtitle">
                      {event.time && `${event.time} • `}
                      {event.type}
                    </div>
                  </div>
                  <button
                    className="btn btn-ghost btn-icon"
                    onClick={() => deleteEvent(event.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add Event Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Add Event</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Event Title</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., Family Dinner"
                  value={newEvent.title}
                  onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Time (optional)</label>
                <input
                  type="time"
                  className="form-input"
                  value={newEvent.time}
                  onChange={e => setNewEvent({ ...newEvent, time: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select
                  className="form-select"
                  value={newEvent.type}
                  onChange={e => setNewEvent({ ...newEvent, type: e.target.value as Event['type'] })}
                >
                  <option value="event">Event</option>
                  <option value="birthday">Birthday</option>
                  <option value="appointment">Appointment</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Color</label>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {eventColors.map(color => (
                    <button
                      key={color.value}
                      type="button"
                      style={{
                        width: '2rem',
                        height: '2rem',
                        borderRadius: '50%',
                        background: color.value,
                        border: newEvent.color === color.value ? '3px solid var(--text-primary)' : '3px solid transparent',
                        cursor: 'pointer'
                      }}
                      onClick={() => setNewEvent({ ...newEvent, color: color.value })}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddEvent}>Add Event</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;
