import { supabase } from './supabase';
import type { Habit, Achievement, UserProfile } from '../types';

// ─── Auth ────────────────────────────────────────────────────────

export async function signUp(email: string, password: string) {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    return data;
}

export async function signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
}

export async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
}

export async function getSession() {
    const { data: { session } } = await supabase.auth.getSession();
    return session;
}

export function onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback);
}

// ─── Profiles ────────────────────────────────────────────────────

export async function getProfile(userId: string): Promise<UserProfile> {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

    if (error) throw error;

    return {
        name: data.name,
        avatar: data.avatar,
        totalHabitsCompleted: data.total_habits_completed,
        currentStreak: data.current_streak,
        successRate: data.success_rate,
    };
}

export async function updateProfile(userId: string, updates: Partial<UserProfile>) {
    const dbUpdates: Record<string, any> = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.avatar !== undefined) dbUpdates.avatar = updates.avatar;
    if (updates.totalHabitsCompleted !== undefined) dbUpdates.total_habits_completed = updates.totalHabitsCompleted;
    if (updates.currentStreak !== undefined) dbUpdates.current_streak = updates.currentStreak;
    if (updates.successRate !== undefined) dbUpdates.success_rate = updates.successRate;
    dbUpdates.updated_at = new Date().toISOString();

    const { error } = await supabase
        .from('profiles')
        .update(dbUpdates)
        .eq('id', userId);

    if (error) throw error;
}

// ─── Habits ──────────────────────────────────────────────────────

export async function getHabits(userId: string): Promise<Habit[]> {
    const { data, error } = await supabase
        .from('habits')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((row) => ({
        id: row.id,
        name: row.name,
        category: row.category,
        icon: row.icon,
        frequency: row.frequency as 'daily' | 'weekly' | 'specific',
        specificDays: row.specific_days || undefined,
        completedToday: false, // will be set by completions
        progress: 0,           // will be set by completions
        goal: row.goal,
        streak: row.streak,
        time: row.time || undefined,
    }));
}

export async function createHabit(userId: string, habit: Omit<Habit, 'id' | 'completedToday' | 'progress' | 'streak'>) {
    const { data, error } = await supabase
        .from('habits')
        .insert({
            user_id: userId,
            name: habit.name,
            category: habit.category,
            icon: habit.icon,
            frequency: habit.frequency,
            specific_days: habit.specificDays || null,
            goal: habit.goal,
            time: habit.time || null,
        })
        .select()
        .single();

    if (error) throw error;

    return {
        id: data.id,
        name: data.name,
        category: data.category,
        icon: data.icon,
        frequency: data.frequency as 'daily' | 'weekly' | 'specific',
        specificDays: data.specific_days || undefined,
        completedToday: false,
        progress: 0,
        goal: data.goal,
        streak: data.streak,
        time: data.time || undefined,
    } as Habit;
}

export async function deleteHabit(habitId: string) {
    const { error } = await supabase
        .from('habits')
        .delete()
        .eq('id', habitId);

    if (error) throw error;
}

// ─── Habit Completions ───────────────────────────────────────────

export async function getCompletionsForDate(userId: string, date: string) {
    // date should be in YYYY-MM-DD format
    const { data, error } = await supabase
        .from('habit_completions')
        .select('*')
        .eq('user_id', userId)
        .eq('completed_date', date);

    if (error) throw error;
    return data || [];
}

export async function toggleCompletion(
    userId: string,
    habitId: string,
    date: string,
    currentlyCompleted: boolean
) {
    if (currentlyCompleted) {
        // Remove completion
        const { error } = await supabase
            .from('habit_completions')
            .delete()
            .eq('user_id', userId)
            .eq('habit_id', habitId)
            .eq('completed_date', date);
        if (error) throw error;
    } else {
        // Add completion (upsert to handle race conditions)
        const { error } = await supabase
            .from('habit_completions')
            .upsert(
                {
                    user_id: userId,
                    habit_id: habitId,
                    completed_date: date,
                    progress: 1,
                },
                { onConflict: 'habit_id,completed_date' }
            );
        if (error) throw error;
    }
}

// ─── Achievements ────────────────────────────────────────────────

export async function getAchievements(userId: string): Promise<Achievement[]> {
    const { data, error } = await supabase
        .from('achievements')
        .select('*')
        .eq('user_id', userId)
        .order('locked', { ascending: true });

    if (error) throw error;

    return (data || []).map((row) => ({
        id: row.id,
        title: row.title,
        description: row.description,
        icon: row.icon,
        earnedDate: row.earned_date || undefined,
        locked: row.locked,
        progress: row.progress,
        total: row.total,
    }));
}

export async function seedDefaultAchievements(userId: string) {
    // Check if user already has achievements
    const { data: existing } = await supabase
        .from('achievements')
        .select('id')
        .eq('user_id', userId)
        .limit(1);

    if (existing && existing.length > 0) return; // Already seeded

    const defaults = [
        { title: '7-Day Streak', description: 'Complete all habits for 7 days in a row.', icon: 'flame', locked: true, progress: 0, total: 7 },
        { title: 'Early Bird', description: 'Complete a morning habit before 8 AM.', icon: 'sun', locked: true, progress: 0, total: 1 },
        { title: 'Hydration Hero', description: 'Drink 2L of water daily for a week.', icon: 'droplet', locked: true, progress: 0, total: 7 },
        { title: 'Habit Master', description: 'Maintain a 30-day streak.', icon: 'medal', locked: true, progress: 0, total: 30 },
        { title: 'Night Owl', description: 'Complete a habit after 10 PM.', icon: 'moon', locked: true, progress: 0, total: 1 },
        { title: 'Zen Master', description: 'Complete 50 meditation sessions.', icon: 'flower', locked: true, progress: 0, total: 50 },
    ];

    const rows = defaults.map((a) => ({
        user_id: userId,
        ...a,
    }));

    const { error } = await supabase.from('achievements').insert(rows);
    if (error) throw error;
}
