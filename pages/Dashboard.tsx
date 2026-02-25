import React, { useState, useMemo } from 'react';
import HabitCard from '../components/HabitCard';
import { useHabits } from '../context/HabitContext';

const Dashboard: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const { habits, user, loading } = useHabits();

  // Generate 7 days centered on today
  const weekDays = useMemo(() => {
    const days = [];
    const today = new Date();
    // Show 3 days before and 3 days after
    for (let i = -3; i <= 3; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      days.push(d);
    }
    return days;
  }, []);

  const isSameDay = (d1: Date, d2: Date) =>
    d1.getDate() === d2.getDate() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getFullYear() === d2.getFullYear();

  const getDayName = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short' });

  // Filter habits:
  // 1. Daily: Show always
  // 2. Specific: Show if current day name is in specificDays list
  // 3. Weekly: Show always (simplified)
  const currentDayName = getDayName(selectedDate);
  const displayedHabits = habits
    .filter(habit => {
      if (habit.frequency === 'specific') {
        return habit.specificDays?.includes(currentDayName);
      }
      return true;
    })
    .sort((a, b) => {
      if (a.completedToday === b.completedToday) return 0;
      return a.completedToday ? 1 : -1;
    });

  const totalHabits = displayedHabits.length;
  const completedHabits = displayedHabits.filter(h => h.completedToday).length;
  const completionPercentage = totalHabits > 0 ? Math.round((completedHabits / totalHabits) * 100) : 0;

  const headerMonth = selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const isToday = isSameDay(selectedDate, new Date());

  return (
    <div className="min-h-screen bg-background text-white pb-32">
      {/* Header */}
      <header className="pt-12 px-6 pb-4 flex justify-between items-start sticky top-0 bg-background/95 backdrop-blur-sm z-20">
        <div>
          <p className="text-sm font-medium text-gray-400 mb-1">Good Morning,</p>
          <h1 className="text-2xl font-bold tracking-tight">{user.name} 👋</h1>
        </div>
        <div className="relative">
          <div className="w-12 h-12 rounded-full p-0.5 border-2 border-primary/30">
            <img
              src={user.avatar}
              alt="Profile"
              className="w-full h-full rounded-full object-cover"
            />
          </div>
          <div className="absolute bottom-0 right-0 w-3 h-3 bg-primary rounded-full border-2 border-background"></div>
        </div>
      </header>

      {/* Calendar Strip */}
      <div className="px-6 py-4">
        <div className="flex justify-between items-center text-sm font-medium text-gray-400 mb-4">
          <span>{headerMonth}</span>
          <button
            onClick={() => setSelectedDate(new Date())}
            className={`cursor-pointer transition-colors ${isToday ? 'text-primary font-bold' : 'text-gray-500 hover:text-primary'}`}
          >
            Today
          </button>
        </div>
        <div className="flex justify-between items-center gap-2 overflow-x-auto no-scrollbar py-2 px-1">
          {weekDays.map((d, i) => {
            const isActive = isSameDay(selectedDate, d);
            const isCurrentDay = isSameDay(d, new Date());
            return (
              <button
                key={i}
                onClick={() => setSelectedDate(d)}
                className={`flex flex-col items-center justify-center min-w-[44px] h-16 rounded-2xl transition-all duration-200 relative ${isActive
                    ? 'bg-primary text-background shadow-glow scale-110 font-bold z-10'
                    : 'bg-surface border border-white/5 text-gray-500 hover:bg-surface-light hover:scale-105'
                  }`}
              >
                {isCurrentDay && !isActive && (
                  <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-primary rounded-full"></div>
                )}
                <span className="text-xs mb-1 opacity-80">{getDayName(d).charAt(0)}</span>
                <span className="text-lg">{d.getDate()}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Daily Goal */}
      <div className="px-6 py-2 mb-6">
        <div className="bg-surface rounded-2xl p-4 flex items-center justify-between border border-white/5 shadow-lg">
          <div>
            <p className="text-xs text-primary font-bold uppercase tracking-wider mb-1">
              {isToday ? 'Daily Goal' : `Goal for ${selectedDate.toLocaleDateString('en-US', { weekday: 'short' })}`}
            </p>
            <p className="text-sm text-gray-300">You're <span className="text-white font-bold">{completionPercentage}%</span> done!</p>
          </div>
          <div className="w-24 h-2 bg-black/40 rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full shadow-glow transition-all duration-500" style={{ width: `${completionPercentage}%` }}></div>
          </div>
        </div>
      </div>

      {/* Habits List */}
      <div className="px-6 space-y-4">
        <h2 className="text-lg font-bold mb-2">
          {isToday ? 'Your Habits' : `Habits for ${selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
        </h2>
        {loading ? (
          <div className="text-center py-10">
            <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-gray-500 text-sm">Loading habits...</p>
          </div>
        ) : displayedHabits.length > 0 ? (
          displayedHabits.map(habit => (
            <HabitCard key={habit.id} habit={habit} />
          ))
        ) : (
          <div className="text-center py-10 text-gray-500 border-2 border-dashed border-white/5 rounded-2xl flex flex-col items-center justify-center gap-2">
            <p>No habits scheduled for this day.</p>
            {!isToday && (
              <button
                onClick={() => setSelectedDate(new Date())}
                className="text-primary text-sm font-bold hover:underline"
              >
                Go to Today
              </button>
            )}
          </div>
        )}
      </div>

      {/* Background Decor */}
      <div className="fixed top-0 left-0 w-full h-96 bg-primary/5 blur-[100px] rounded-full -translate-y-1/2 pointer-events-none -z-10"></div>
    </div>
  );
};

export default Dashboard;