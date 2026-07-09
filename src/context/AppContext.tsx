import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import type { AppData, FamilyMember, Task, Event, Message, Bill, GroceryItem, Meal, Reward, Theme } from '../types';
import { saveData, subscribeToData } from '../firebase';

const defaultFamilyMembers: FamilyMember[] = [
  { id: '1', name: 'Mom', avatar: '👩', color: '#ec4899', points: 0 },
  { id: '2', name: 'Dad', avatar: '👨', color: '#3b82f6', points: 0 },
  { id: '3', name: 'Jaidin', avatar: '👦', color: '#22c55e', points: 0 },
  { id: '4', name: 'Dausyn', avatar: '👧', color: '#f59e0b', points: 0 },
  { id: '5', name: 'Grandma', avatar: '👵', color: '#8b5cf6', points: 0 },
  { id: '6', name: 'Grandpa', avatar: '👴', color: '#06b6d4', points: 0 },
];

const defaultRewards: Reward[] = [
  { id: '1', name: 'Extra Screen Time (30 min)', pointsCost: 50, icon: '📱' },
  { id: '2', name: 'Pick Dinner', pointsCost: 75, icon: '🍕' },
  { id: '3', name: 'Movie Night Choice', pointsCost: 100, icon: '🎬' },
  { id: '4', name: 'Stay Up Late (1 hour)', pointsCost: 80, icon: '🌙' },
  { id: '5', name: 'Skip One Chore', pointsCost: 60, icon: '🎉' },
];

const defaultData: AppData = {
  familyMembers: defaultFamilyMembers,
  tasks: [],
  events: [],
  messages: [],
  bills: [],
  groceries: [],
  meals: [],
  rewards: defaultRewards,
  rewardClaims: [],
  whiteboardPaths: [],
};

interface AppContextType {
  data: AppData;
  loading: boolean;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  isOnline: boolean;

  // Family Members
  addFamilyMember: (member: Omit<FamilyMember, 'id' | 'points'>) => void;
  updateFamilyMember: (id: string, updates: Partial<FamilyMember>) => void;
  deleteFamilyMember: (id: string) => void;
  getMemberById: (id: string) => FamilyMember | undefined;

  // Tasks
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  completeTask: (id: string) => void;
  resetRecurringTasks: () => void;

  // Events
  addEvent: (event: Omit<Event, 'id'>) => void;
  updateEvent: (id: string, updates: Partial<Event>) => void;
  deleteEvent: (id: string) => void;

  // Messages
  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => void;
  deleteMessage: (id: string) => void;

  // Bills
  addBill: (bill: Omit<Bill, 'id'>) => void;
  updateBill: (id: string, updates: Partial<Bill>) => void;
  deleteBill: (id: string) => void;
  toggleBillPaid: (id: string) => void;

  // Groceries
  addGroceryItem: (item: Omit<GroceryItem, 'id'>) => void;
  updateGroceryItem: (id: string, updates: Partial<GroceryItem>) => void;
  deleteGroceryItem: (id: string) => void;
  toggleGroceryChecked: (id: string) => void;
  clearCheckedGroceries: () => void;

  // Meals
  addMeal: (meal: Omit<Meal, 'id'>) => void;
  updateMeal: (id: string, updates: Partial<Meal>) => void;
  deleteMeal: (id: string) => void;
  addMealIngredientsToGroceries: (mealId: string) => void;

  // Rewards
  addReward: (reward: Omit<Reward, 'id'>) => void;
  updateReward: (id: string, updates: Partial<Reward>) => void;
  deleteReward: (id: string) => void;
  claimReward: (rewardId: string, memberId: string) => void;
  approveRewardClaim: (claimId: string) => void;
  denyRewardClaim: (claimId: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

const generateId = (): string => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<AppData>(defaultData);
  const [loading, setLoading] = useState(true);
  const [theme, setThemeState] = useState<Theme>('system');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const isInitialized = useRef(false);
  const skipNextSave = useRef(false);

  // Online/offline detection
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Theme management
  useEffect(() => {
    const stored = localStorage.getItem('familyAppTheme') as Theme | null;
    if (stored) setThemeState(stored);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    root.classList.toggle('dark', isDark);
    localStorage.setItem('familyAppTheme', theme);
  }, [theme]);

  const setTheme = (newTheme: Theme) => setThemeState(newTheme);

  // Load and subscribe to data
  useEffect(() => {
    const unsubscribe = subscribeToData((loadedData) => {
      if (loadedData) {
        skipNextSave.current = true;
        setData(loadedData);
      } else if (!isInitialized.current) {
        // Initialize with default data
        saveData(defaultData);
      }
      isInitialized.current = true;
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Save data when it changes
  useEffect(() => {
    if (!isInitialized.current || loading) return;
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }

    const timeoutId = setTimeout(() => {
      saveData(data);
    }, 500); // Debounce saves

    return () => clearTimeout(timeoutId);
  }, [data, loading]);

  // Helper to update data
  const updateData = useCallback((updater: (prev: AppData) => AppData) => {
    setData(updater);
  }, []);

  // Family Members
  const addFamilyMember = useCallback((member: Omit<FamilyMember, 'id' | 'points'>) => {
    updateData(prev => ({
      ...prev,
      familyMembers: [...prev.familyMembers, { ...member, id: generateId(), points: 0 }]
    }));
  }, [updateData]);

  const updateFamilyMember = useCallback((id: string, updates: Partial<FamilyMember>) => {
    updateData(prev => ({
      ...prev,
      familyMembers: prev.familyMembers.map(m => m.id === id ? { ...m, ...updates } : m)
    }));
  }, [updateData]);

  const deleteFamilyMember = useCallback((id: string) => {
    updateData(prev => ({
      ...prev,
      familyMembers: prev.familyMembers.filter(m => m.id !== id)
    }));
  }, [updateData]);

  const getMemberById = useCallback((id: string) => {
    return data.familyMembers.find(m => m.id === id);
  }, [data.familyMembers]);

  // Tasks
  const addTask = useCallback((task: Omit<Task, 'id' | 'createdAt'>) => {
    updateData(prev => ({
      ...prev,
      tasks: [...prev.tasks, { ...task, id: generateId(), createdAt: new Date().toISOString() }]
    }));
  }, [updateData]);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    updateData(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === id ? { ...t, ...updates } : t)
    }));
  }, [updateData]);

  const deleteTask = useCallback((id: string) => {
    updateData(prev => ({
      ...prev,
      tasks: prev.tasks.filter(t => t.id !== id)
    }));
  }, [updateData]);

  const completeTask = useCallback((id: string) => {
    updateData(prev => {
      const task = prev.tasks.find(t => t.id === id);
      if (!task) return prev;

      const newStatus = task.status === 'done' ? 'todo' : 'done';
      let pointsDelta = 0;

      if (newStatus === 'done') {
        pointsDelta = task.points;
      } else if (task.status === 'done') {
        pointsDelta = -task.points;
      }

      return {
        ...prev,
        tasks: prev.tasks.map(t =>
          t.id === id
            ? { ...t, status: newStatus, lastCompleted: newStatus === 'done' ? new Date().toISOString() : t.lastCompleted }
            : t
        ),
        familyMembers: prev.familyMembers.map(m =>
          m.id === task.assigneeId
            ? { ...m, points: Math.max(0, m.points + pointsDelta) }
            : m
        )
      };
    });
  }, [updateData]);

  const resetRecurringTasks = useCallback(() => {
    const today = new Date();
    updateData(prev => ({
      ...prev,
      tasks: prev.tasks.map(task => {
        if (!task.recurring || task.status !== 'done' || !task.lastCompleted) return task;

        const lastCompleted = new Date(task.lastCompleted);
        let shouldReset = false;

        switch (task.recurring.frequency) {
          case 'daily':
            shouldReset = today.toDateString() !== lastCompleted.toDateString();
            break;
          case 'weekly':
            const daysSince = Math.floor((today.getTime() - lastCompleted.getTime()) / (1000 * 60 * 60 * 24));
            shouldReset = daysSince >= 7 || (task.recurring.dayOfWeek === today.getDay() && daysSince >= 1);
            break;
          case 'monthly':
            shouldReset = today.getMonth() !== lastCompleted.getMonth() || today.getFullYear() !== lastCompleted.getFullYear();
            break;
        }

        return shouldReset ? { ...task, status: 'todo' as const } : task;
      })
    }));
  }, [updateData]);

  // Check for recurring task resets on load and periodically
  useEffect(() => {
    if (!loading) {
      resetRecurringTasks();
      const interval = setInterval(resetRecurringTasks, 60000); // Check every minute
      return () => clearInterval(interval);
    }
  }, [loading, resetRecurringTasks]);

  // Events
  const addEvent = useCallback((event: Omit<Event, 'id'>) => {
    updateData(prev => ({
      ...prev,
      events: [...prev.events, { ...event, id: generateId() }]
    }));
  }, [updateData]);

  const updateEvent = useCallback((id: string, updates: Partial<Event>) => {
    updateData(prev => ({
      ...prev,
      events: prev.events.map(e => e.id === id ? { ...e, ...updates } : e)
    }));
  }, [updateData]);

  const deleteEvent = useCallback((id: string) => {
    updateData(prev => ({
      ...prev,
      events: prev.events.filter(e => e.id !== id)
    }));
  }, [updateData]);

  // Messages
  const addMessage = useCallback((message: Omit<Message, 'id' | 'timestamp'>) => {
    updateData(prev => ({
      ...prev,
      messages: [...prev.messages, { ...message, id: generateId(), timestamp: new Date().toISOString() }]
    }));
  }, [updateData]);

  const deleteMessage = useCallback((id: string) => {
    updateData(prev => ({
      ...prev,
      messages: prev.messages.filter(m => m.id !== id)
    }));
  }, [updateData]);

  // Bills
  const addBill = useCallback((bill: Omit<Bill, 'id'>) => {
    updateData(prev => ({
      ...prev,
      bills: [...prev.bills, { ...bill, id: generateId() }]
    }));
  }, [updateData]);

  const updateBill = useCallback((id: string, updates: Partial<Bill>) => {
    updateData(prev => ({
      ...prev,
      bills: prev.bills.map(b => b.id === id ? { ...b, ...updates } : b)
    }));
  }, [updateData]);

  const deleteBill = useCallback((id: string) => {
    updateData(prev => ({
      ...prev,
      bills: prev.bills.filter(b => b.id !== id)
    }));
  }, [updateData]);

  const toggleBillPaid = useCallback((id: string) => {
    updateData(prev => ({
      ...prev,
      bills: prev.bills.map(b => b.id === id ? { ...b, paid: !b.paid } : b)
    }));
  }, [updateData]);

  // Groceries
  const addGroceryItem = useCallback((item: Omit<GroceryItem, 'id'>) => {
    updateData(prev => ({
      ...prev,
      groceries: [...prev.groceries, { ...item, id: generateId() }]
    }));
  }, [updateData]);

  const updateGroceryItem = useCallback((id: string, updates: Partial<GroceryItem>) => {
    updateData(prev => ({
      ...prev,
      groceries: prev.groceries.map(g => g.id === id ? { ...g, ...updates } : g)
    }));
  }, [updateData]);

  const deleteGroceryItem = useCallback((id: string) => {
    updateData(prev => ({
      ...prev,
      groceries: prev.groceries.filter(g => g.id !== id)
    }));
  }, [updateData]);

  const toggleGroceryChecked = useCallback((id: string) => {
    updateData(prev => ({
      ...prev,
      groceries: prev.groceries.map(g => g.id === id ? { ...g, checked: !g.checked } : g)
    }));
  }, [updateData]);

  const clearCheckedGroceries = useCallback(() => {
    updateData(prev => ({
      ...prev,
      groceries: prev.groceries.filter(g => !g.checked)
    }));
  }, [updateData]);

  // Meals
  const addMeal = useCallback((meal: Omit<Meal, 'id'>) => {
    updateData(prev => ({
      ...prev,
      meals: [...prev.meals, { ...meal, id: generateId() }]
    }));
  }, [updateData]);

  const updateMeal = useCallback((id: string, updates: Partial<Meal>) => {
    updateData(prev => ({
      ...prev,
      meals: prev.meals.map(m => m.id === id ? { ...m, ...updates } : m)
    }));
  }, [updateData]);

  const deleteMeal = useCallback((id: string) => {
    updateData(prev => ({
      ...prev,
      meals: prev.meals.filter(m => m.id !== id)
    }));
  }, [updateData]);

  const addMealIngredientsToGroceries = useCallback((mealId: string) => {
    const meal = data.meals.find(m => m.id === mealId);
    if (!meal?.ingredients) return;

    updateData(prev => {
      const existingNames = new Set(prev.groceries.map(g => g.name.toLowerCase()));
      const newItems = meal.ingredients!
        .filter(ing => !existingNames.has(ing.toLowerCase()))
        .map(ing => ({
          id: generateId(),
          name: ing,
          category: 'Other',
          checked: false
        }));

      return {
        ...prev,
        groceries: [...prev.groceries, ...newItems]
      };
    });
  }, [data.meals, updateData]);

  // Rewards
  const addReward = useCallback((reward: Omit<Reward, 'id'>) => {
    updateData(prev => ({
      ...prev,
      rewards: [...prev.rewards, { ...reward, id: generateId() }]
    }));
  }, [updateData]);

  const updateReward = useCallback((id: string, updates: Partial<Reward>) => {
    updateData(prev => ({
      ...prev,
      rewards: prev.rewards.map(r => r.id === id ? { ...r, ...updates } : r)
    }));
  }, [updateData]);

  const deleteReward = useCallback((id: string) => {
    updateData(prev => ({
      ...prev,
      rewards: prev.rewards.filter(r => r.id !== id)
    }));
  }, [updateData]);

  const claimReward = useCallback((rewardId: string, memberId: string) => {
    const reward = data.rewards.find(r => r.id === rewardId);
    const member = data.familyMembers.find(m => m.id === memberId);
    if (!reward || !member || member.points < reward.pointsCost) return;

    updateData(prev => ({
      ...prev,
      rewardClaims: [...prev.rewardClaims, {
        id: generateId(),
        rewardId,
        memberId,
        claimedAt: new Date().toISOString(),
        status: 'pending'
      }],
      familyMembers: prev.familyMembers.map(m =>
        m.id === memberId ? { ...m, points: m.points - reward.pointsCost } : m
      )
    }));
  }, [data.rewards, data.familyMembers, updateData]);

  const approveRewardClaim = useCallback((claimId: string) => {
    updateData(prev => ({
      ...prev,
      rewardClaims: prev.rewardClaims.map(c =>
        c.id === claimId ? { ...c, status: 'approved' as const } : c
      )
    }));
  }, [updateData]);

  const denyRewardClaim = useCallback((claimId: string) => {
    const claim = data.rewardClaims.find(c => c.id === claimId);
    const reward = claim ? data.rewards.find(r => r.id === claim.rewardId) : null;

    updateData(prev => ({
      ...prev,
      rewardClaims: prev.rewardClaims.map(c =>
        c.id === claimId ? { ...c, status: 'denied' as const } : c
      ),
      // Refund points if denied
      familyMembers: claim && reward
        ? prev.familyMembers.map(m =>
            m.id === claim.memberId ? { ...m, points: m.points + reward.pointsCost } : m
          )
        : prev.familyMembers
    }));
  }, [data.rewardClaims, data.rewards, updateData]);

  const value: AppContextType = {
    data,
    loading,
    theme,
    setTheme,
    isOnline,
    addFamilyMember,
    updateFamilyMember,
    deleteFamilyMember,
    getMemberById,
    addTask,
    updateTask,
    deleteTask,
    completeTask,
    resetRecurringTasks,
    addEvent,
    updateEvent,
    deleteEvent,
    addMessage,
    deleteMessage,
    addBill,
    updateBill,
    deleteBill,
    toggleBillPaid,
    addGroceryItem,
    updateGroceryItem,
    deleteGroceryItem,
    toggleGroceryChecked,
    clearCheckedGroceries,
    addMeal,
    updateMeal,
    deleteMeal,
    addMealIngredientsToGroceries,
    addReward,
    updateReward,
    deleteReward,
    claimReward,
    approveRewardClaim,
    denyRewardClaim,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};
