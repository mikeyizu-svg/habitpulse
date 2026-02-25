import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Habit, UserProfile, Achievement } from '../types';
import * as api from '../lib/api';
import { supabase } from '../lib/supabase';

interface HabitContextType {
  habits: Habit[];
  achievements: Achievement[];
  user: UserProfile;
  userId: string | null;
  loading: boolean;
  addHabit: (habit: Omit<Habit, 'id' | 'completedToday' | 'progress' | 'streak'>) => Promise<void>;
  toggleHabit: (id: string) => void;
  deleteHabit: (id: string) => void;
  updateUser: (updates: Partial<UserProfile>) => void;
  isLoggedIn: boolean;
  login: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshHabits: () => Promise<void>;
}

const HabitContext = createContext<HabitContextType | undefined>(undefined);

const defaultUser: UserProfile = {
  name: 'New User',
  avatar: 'https://picsum.photos/200/200',
  totalHabitsCompleted: 0,
  currentStreak: 0,
  successRate: 0,
};

function getTodayString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const HabitProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [user, setUser] = useState<UserProfile>(defaultUser);
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load all data for a given user
  const loadUserData = useCallback(async (uid: string) => {
    try {
      setLoading(true);

      // Load profile
      const profile = await api.getProfile(uid);
      setUser(profile);

      // Load habits + today's completions
      const [habitsData, completions] = await Promise.all([
        api.getHabits(uid),
        api.getCompletionsForDate(uid, getTodayString()),
      ]);

      const completedHabitIds = new Set(completions.map((c: any) => c.habit_id));
      const enrichedHabits = habitsData.map((h) => ({
        ...h,
        completedToday: completedHabitIds.has(h.id),
        progress: completedHabitIds.has(h.id) ? h.goal : 0,
      }));
      setHabits(enrichedHabits);

      // Load achievements (seed defaults if first time)
      await api.seedDefaultAchievements(uid);
      const achievementsData = await api.getAchievements(uid);
      setAchievements(achievementsData);
    } catch (err) {
      console.error('Failed to load user data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Listen for auth state changes
  useEffect(() => {
    let subscription: { unsubscribe: () => void } | null = null;

    // Check initial session
    api.getSession()
      .then((session) => {
        if (session?.user) {
          setUserId(session.user.id);
          setIsLoggedIn(true);
          loadUserData(session.user.id);
        } else {
          setLoading(false);
        }
      })
      .catch((err) => {
        console.warn('Failed to get session (Supabase may not be configured):', err);
        setLoading(false);
      });

    // Subscribe to future changes
    try {
      const { data } = api.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setUserId(session.user.id);
          setIsLoggedIn(true);
          loadUserData(session.user.id);
        } else {
          setUserId(null);
          setIsLoggedIn(false);
          setHabits([]);
          setAchievements([]);
          setUser(defaultUser);
          setLoading(false);
        }
      });
      subscription = data.subscription;
    } catch (err) {
      console.warn('Failed to subscribe to auth changes:', err);
      setLoading(false);
    }

    return () => {
      subscription?.unsubscribe();
    };
  }, [loadUserData]);

  const login = async (email: string, password: string) => {
    await api.signIn(email, password);
    // Auth state change listener will handle the rest
  };

  const signUp = async (email: string, password: string) => {
    await api.signUp(email, password);
  };

  const logout = async () => {
    await api.signOut();
    setIsLoggedIn(false);
    setUserId(null);
    setHabits([]);
    setAchievements([]);
    setUser(defaultUser);
  };

  const addHabit = async (habit: Omit<Habit, 'id' | 'completedToday' | 'progress' | 'streak'>) => {
    if (!userId) return;
    try {
      const newHabit = await api.createHabit(userId, habit);
      setHabits((prev) => [newHabit, ...prev]);
    } catch (err) {
      console.error('Failed to create habit:', err);
    }
  };

  const toggleHabit = async (id: string) => {
    if (!userId) return;
    const habit = habits.find((h) => h.id === id);
    if (!habit) return;

    // Optimistic update
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id ? { ...h, completedToday: !h.completedToday } : h
      )
    );

    try {
      await api.toggleCompletion(userId, id, getTodayString(), habit.completedToday);
    } catch (err) {
      console.error('Failed to toggle completion:', err);
      // Revert on error
      setHabits((prev) =>
        prev.map((h) =>
          h.id === id ? { ...h, completedToday: habit.completedToday } : h
        )
      );
    }
  };

  const deleteHabit = async (id: string) => {
    // Optimistic update
    setHabits((prev) => prev.filter((h) => h.id !== id));
    try {
      await api.deleteHabit(id);
    } catch (err) {
      console.error('Failed to delete habit:', err);
      // Reload on error
      if (userId) loadUserData(userId);
    }
  };

  const updateUser = async (updates: Partial<UserProfile>) => {
    if (!userId) return;
    setUser((prev) => ({ ...prev, ...updates }));
    try {
      await api.updateProfile(userId, updates);
    } catch (err) {
      console.error('Failed to update profile:', err);
    }
  };

  const refreshHabits = async () => {
    if (!userId) return;
    await loadUserData(userId);
  };

  return (
    <HabitContext.Provider
      value={{
        habits,
        achievements,
        user,
        userId,
        loading,
        addHabit,
        toggleHabit,
        deleteHabit,
        updateUser,
        isLoggedIn,
        login,
        signUp,
        logout,
        refreshHabits,
      }}
    >
      {children}
    </HabitContext.Provider>
  );
};

export const useHabits = () => {
  const context = useContext(HabitContext);
  if (!context) {
    throw new Error('useHabits must be used within a HabitProvider');
  }
  return context;
};