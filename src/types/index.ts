export interface FamilyMember {
  id: string;
  name: string;
  avatar: string;
  color: string;
  points: number;
}

export interface Task {
  id: string;
  title: string;
  assigneeId: string;
  status: 'todo' | 'done';
  dueDate?: string;
  points: number;
  recurring?: {
    frequency: 'daily' | 'weekly' | 'monthly';
    dayOfWeek?: number; // 0-6 for weekly
    dayOfMonth?: number; // 1-31 for monthly
  };
  lastCompleted?: string;
  createdAt: string;
}

export interface Event {
  id: string;
  title: string;
  date: string;
  time?: string;
  type: 'event' | 'birthday' | 'appointment';
  color?: string;
}

export interface Message {
  id: string;
  userId: string;
  text: string;
  timestamp: string;
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  paid: boolean;
  recurring?: 'monthly' | 'yearly';
}

export interface GroceryItem {
  id: string;
  name: string;
  category: string;
  checked: boolean;
  quantity?: number;
}

export interface Meal {
  id: string;
  name: string;
  day: string; // ISO date string
  mealType: 'breakfast' | 'lunch' | 'dinner';
  ingredients?: string[];
  notes?: string;
}

export interface Reward {
  id: string;
  name: string;
  pointsCost: number;
  description?: string;
  icon?: string;
}

export interface RewardClaim {
  id: string;
  rewardId: string;
  memberId: string;
  claimedAt: string;
  status: 'pending' | 'approved' | 'denied';
}

export interface AppData {
  familyMembers: FamilyMember[];
  tasks: Task[];
  events: Event[];
  messages: Message[];
  bills: Bill[];
  groceries: GroceryItem[];
  meals: Meal[];
  rewards: Reward[];
  rewardClaims: RewardClaim[];
  whiteboardPaths: string[];
}

export type Theme = 'light' | 'dark' | 'system';
