export interface Habit {
  id: string;
  name: string;
  category: string;
  icon: string;
  frequency: 'daily' | 'weekly' | 'specific';
  specificDays?: string[];
  completedToday: boolean;
  progress: number;
  goal: number;
  streak: number;
  time?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  earnedDate?: string;
  locked: boolean;
  progress: number;
  total: number;
}

export interface DayStatus {
  date: Date;
  isToday: boolean;
  score: number; // 0-100
  label: string;
}

export interface UserProfile {
  name: string;
  avatar: string;
  totalHabitsCompleted: number;
  currentStreak: number;
  successRate: number;
}

export interface HabitCompletion {
  id: string;
  habit_id: string;
  user_id: string;
  completed_date: string;
  progress: number;
}