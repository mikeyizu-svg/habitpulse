import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Edit2, Droplet, Dumbbell, BookOpen, Flower2, Moon, Activity, Utensils,
  Plus, Bell, Palette, ChevronRight, Heart, Brain, Briefcase, Tag, Minus,
  Sun, Coffee, Music, Code, DollarSign, Smile, Home, Gamepad2, Zap
} from 'lucide-react';
import { useHabits } from '../context/HabitContext';

const NewHabit: React.FC = () => {
  const navigate = useNavigate();
  const { addHabit } = useHabits();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('health');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryName, setCustomCategoryName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('droplet');
  const [showAllIcons, setShowAllIcons] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Frequency State
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'specific'>('daily');
  const [specificDays, setSpecificDays] = useState<string[]>(['Mon', 'Wed', 'Fri']);

  // Reminder State
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState('08:00');

  const categories = [
    { id: 'health', label: 'Health', icon: Heart },
    { id: 'fitness', label: 'Fitness', icon: Activity },
    { id: 'mind', label: 'Mind', icon: Brain },
    { id: 'productivity', label: 'Work', icon: Briefcase },
  ];

  const allIcons = [
    { id: 'droplet', component: Droplet },
    { id: 'dumbbell', component: Dumbbell },
    { id: 'book', component: BookOpen },
    { id: 'flower', component: Flower2 },
    { id: 'moon', component: Moon },
    { id: 'activity', component: Activity },
    { id: 'food', component: Utensils },
    { id: 'sun', component: Sun },
    { id: 'coffee', component: Coffee },
    { id: 'briefcase', component: Briefcase },
    { id: 'music', component: Music },
    { id: 'code', component: Code },
    { id: 'dollar', component: DollarSign },
    { id: 'smile', component: Smile },
    { id: 'home', component: Home },
    { id: 'game', component: Gamepad2 },
    { id: 'zap', component: Zap },
  ];

  const visibleIcons = showAllIcons ? allIcons : allIcons.slice(0, 7);

  const toggleDay = (day: string) => {
    if (specificDays.includes(day)) {
      setSpecificDays(specificDays.filter(d => d !== day));
    } else {
      setSpecificDays([...specificDays, day]);
    }
  };

  const formatTime12Hour = (time: string) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    let h = parseInt(hours, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    h = h ? h : 12; // the hour '0' should be '12'
    return `${h}:${minutes} ${ampm}`;
  };

  const handleCreate = async () => {
    if (!name.trim() || isSaving) return;

    const finalCategory = isCustomCategory ? customCategoryName || 'General' : category;

    setIsSaving(true);
    try {
      await addHabit({
        name: name,
        category: finalCategory,
        icon: selectedIcon,
        frequency: frequency,
        specificDays: frequency === 'specific' ? specificDays : undefined,
        goal: 1,
        time: reminderEnabled ? formatTime12Hour(reminderTime) : undefined,
      });
      navigate('/');
    } catch (err) {
      console.error('Failed to create habit:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-white flex flex-col">
      <header className="px-6 py-5 pt-12 flex items-center justify-between sticky top-0 z-20 bg-background/80 backdrop-blur-md">
        <button onClick={() => navigate(-1)} className="text-gray-400 font-medium hover:text-white transition-colors">Cancel</button>
        <h1 className="text-lg font-bold absolute left-1/2 -translate-x-1/2">New Habit</h1>
        <div className="w-[50px]"></div>
      </header>

      <main className="flex-1 px-6 pb-24 overflow-y-auto pt-4">
        {/* Name Input */}
        <div className="mt-4 mb-8">
          <label className="block text-sm font-semibold text-gray-400 mb-2 uppercase tracking-wider">Habit Name</label>
          <div className="relative">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Drink Water"
              className="w-full bg-surface border-0 rounded-2xl py-5 pl-5 pr-12 text-xl font-bold placeholder:text-gray-600 focus:ring-2 focus:ring-primary shadow-lg transition-all text-white"
              autoFocus
            />
            <span className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-600">
              <Edit2 size={24} />
            </span>
          </div>
        </div>

        {/* Icon Selection */}
        <div className="mb-8">
          <label className="block text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wider">Select Icon</label>
          <div className="grid grid-cols-4 gap-4 transition-all duration-300">
            {visibleIcons.map((item) => (
              <button
                key={item.id}
                onClick={() => setSelectedIcon(item.id)}
                className={`aspect-square rounded-2xl flex items-center justify-center transition-all active:scale-95 ${selectedIcon === item.id
                    ? 'bg-primary text-background shadow-glow ring-offset-2 ring-offset-background'
                    : 'bg-surface hover:bg-white/5 text-gray-500 hover:text-primary'
                  }`}
              >
                <item.component size={32} strokeWidth={selectedIcon === item.id ? 2.5 : 2} />
              </button>
            ))}
            <button
              onClick={() => setShowAllIcons(!showAllIcons)}
              className="aspect-square rounded-2xl bg-surface hover:bg-white/5 text-gray-500 hover:text-primary flex items-center justify-center transition-all active:scale-95 border-2 border-dashed border-gray-700"
            >
              {showAllIcons ? <Minus size={32} /> : <Plus size={32} />}
            </button>
          </div>
        </div>

        {/* Category Selection */}
        <div className="mb-8">
          <label className="block text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wider">Category</label>
          <div className="flex flex-wrap gap-3">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setCategory(cat.id);
                  setIsCustomCategory(false);
                }}
                className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-sm transition-all border border-transparent ${category === cat.id && !isCustomCategory
                    ? 'bg-primary text-background shadow-glow font-bold'
                    : 'bg-surface text-gray-400 hover:bg-white/5 hover:text-white hover:border-white/10'
                  }`}
              >
                <cat.icon size={18} />
                {cat.label}
              </button>
            ))}
            <button
              onClick={() => setIsCustomCategory(true)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-sm transition-all border border-transparent ${isCustomCategory
                  ? 'bg-primary text-background shadow-glow font-bold'
                  : 'bg-surface text-gray-400 hover:bg-white/5 hover:text-white hover:border-white/10'
                }`}
            >
              <Tag size={18} />
              Custom
            </button>
          </div>

          {isCustomCategory && (
            <div className="mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
              <input
                type="text"
                value={customCategoryName}
                onChange={(e) => setCustomCategoryName(e.target.value)}
                placeholder="Enter custom category name..."
                className="w-full bg-surface border border-white/10 rounded-xl py-4 px-5 text-white placeholder:text-gray-600 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                autoFocus
              />
            </div>
          )}
        </div>

        {/* Frequency */}
        <div className="mb-8">
          <label className="block text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wider">Frequency</label>
          <div className="bg-surface p-1.5 rounded-2xl flex mb-4">
            {(['daily', 'weekly', 'specific'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFrequency(f)}
                className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all capitalize ${frequency === f
                    ? 'bg-primary text-background shadow-sm'
                    : 'text-gray-400 hover:bg-white/5 font-medium'
                  }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Specific Days Selector */}
          {frequency === 'specific' && (
            <div className="flex justify-between gap-2 animate-in fade-in slide-in-from-top-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                const isSelected = specificDays.includes(day);
                return (
                  <button
                    key={day}
                    onClick={() => toggleDay(day)}
                    className={`flex-1 aspect-[4/5] rounded-xl flex flex-col items-center justify-center text-xs font-bold transition-all ${isSelected
                        ? 'bg-primary text-background shadow-glow scale-105'
                        : 'bg-surface border border-white/5 text-gray-500 hover:bg-white/10'
                      }`}
                  >
                    <span className="text-[10px] opacity-70 font-medium uppercase mb-0.5">{day.charAt(0)}</span>
                    <span className="text-sm">{isSelected ? '✓' : day.charAt(0)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-4">
          <label className="block text-sm font-semibold text-gray-400 mb-2 uppercase tracking-wider">Details</label>

          <div className={`bg-surface rounded-2xl p-5 flex items-center justify-between transition-colors duration-300 ${reminderEnabled ? 'border border-primary/20' : 'border border-transparent'}`}>
            <div className="flex items-center gap-4 relative z-0">
              {/* Icon */}
              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-300 ${reminderEnabled ? 'bg-primary/20 text-primary' : 'bg-gray-800 text-gray-500'}`}>
                <Bell size={20} />
              </div>

              <div className="flex flex-col relative">
                <span className={`font-bold transition-colors duration-300 ${reminderEnabled ? 'text-white' : 'text-gray-400'}`}>Reminder</span>
                <span className={`text-xs transition-colors duration-300 ${reminderEnabled ? 'text-primary font-semibold' : 'text-gray-600'}`}>
                  {reminderEnabled ? formatTime12Hour(reminderTime) : 'Off'}
                </span>

                {/* Hidden Time Input that overlays the text area when enabled */}
                {reminderEnabled && (
                  <input
                    type="time"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                )}
              </div>
            </div>

            <label className="relative inline-flex items-center cursor-pointer z-20">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={reminderEnabled}
                onChange={(e) => setReminderEnabled(e.target.checked)}
              />
              <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
            </label>
          </div>
        </div>
      </main>

      <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-background via-background to-transparent pt-12">
        <button
          onClick={handleCreate}
          disabled={!name.trim() || isSaving}
          className={`w-full font-bold text-lg py-4 rounded-2xl shadow-glow transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${name.trim() && !isSaving ? 'bg-primary text-background hover:shadow-lg hover:-translate-y-1' : 'bg-gray-700 text-gray-400 cursor-not-allowed shadow-none'}`}
        >
          {isSaving ? (
            <div className="w-6 h-6 border-2 border-background/30 border-t-background rounded-full animate-spin"></div>
          ) : (
            <>
              <Plus size={24} strokeWidth={3} />
              Create Habit
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default NewHabit;