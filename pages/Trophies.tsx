import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Flame, Sun, Droplet, Lock, Medal, Moon, Flower2, Footprints, BookOpen, Share2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useHabits } from '../context/HabitContext';
import { Achievement } from '../types';
import clsx from 'clsx';

const iconMap: Record<string, any> = {
  flame: Flame,
  sun: Sun,
  droplet: Droplet,
  medal: Medal,
  moon: Moon,
  flower: Flower2,
  walk: Footprints,
  book: BookOpen
};

const Trophies: React.FC = () => {
  const navigate = useNavigate();
  const { achievements } = useHabits();
  const [selectedTrophy, setSelectedTrophy] = useState<Achievement | null>(null);
  const [filter, setFilter] = useState<'all' | 'earned' | 'locked'>('all');

  const totalUnlocked = achievements.filter(a => !a.locked).length;
  const progressPercent = achievements.length > 0 ? (totalUnlocked / achievements.length) * 100 : 0;

  const filteredAchievements = achievements.filter(achievement => {
    if (filter === 'earned') return !achievement.locked;
    if (filter === 'locked') return achievement.locked;
    return true;
  });

  return (
    <div className="min-h-screen bg-background text-white pb-24 relative">
      <header className="px-6 pt-12 pb-6 flex flex-col gap-4 z-10">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold mb-1 tracking-tight">Trophy Cabinet</h1>
            <p className="text-gray-400 text-sm">Level 5 • Consistency King</p>
          </div>
          <div className="h-12 w-12 rounded-full border-2 border-primary p-0.5 overflow-hidden shadow-glow">
            <img src="https://picsum.photos/200/200?random=1" className="w-full h-full object-cover rounded-full" alt="Avatar" />
          </div>
        </div>

        <div className="bg-surface rounded-xl p-4 border border-primary/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div className="flex justify-between items-end mb-2 relative z-10">
            <span className="text-sm font-semibold text-primary">{totalUnlocked} / {achievements.length} Unlocked</span>
            <span className="text-xs text-gray-400">{Math.round(progressPercent)}% Complete</span>
          </div>
          <div className="h-2 w-full bg-black/40 rounded-full overflow-hidden relative z-10">
            <div className="h-full bg-primary rounded-full shadow-glow" style={{ width: `${progressPercent}%` }}></div>
          </div>
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => setFilter('all')}
            className={clsx(
              "px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all",
              filter === 'all'
                ? "bg-primary text-black shadow-glow"
                : "bg-surface border border-gray-700 text-gray-300 hover:bg-white/5"
            )}
          >
            All
          </button>
          <button
            onClick={() => setFilter('earned')}
            className={clsx(
              "px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all",
              filter === 'earned'
                ? "bg-primary text-black shadow-glow"
                : "bg-surface border border-gray-700 text-gray-300 hover:bg-white/5"
            )}
          >
            Earned
          </button>
          <button
            onClick={() => setFilter('locked')}
            className={clsx(
              "px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all",
              filter === 'locked'
                ? "bg-primary text-black shadow-glow"
                : "bg-surface border border-gray-700 text-gray-300 hover:bg-white/5"
            )}
          >
            Locked
          </button>
        </div>
      </header>

      <main className="px-6 pb-6">
        {achievements.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <p className="text-lg font-medium mb-2">Loading achievements...</p>
            <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto"></div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {filteredAchievements.map(achievement => {
              const Icon = iconMap[achievement.icon] || Medal;
              return (
                <div
                  key={achievement.id}
                  onClick={() => setSelectedTrophy(achievement)}
                  className={`group relative bg-surface rounded-xl p-4 border flex flex-col items-center justify-center gap-3 aspect-square transition-all cursor-pointer hover:shadow-lg hover:scale-[1.02]
                      ${achievement.locked ? 'border-gray-800 opacity-80' : 'border-primary/30 shadow-lg hover:shadow-glow'}`}
                >
                  <div className="absolute top-3 right-3">
                    {achievement.locked
                      ? <Lock size={14} className="text-gray-500" />
                      : <CheckCircle2 size={14} className="text-primary opacity-80" />
                    }
                  </div>

                  <div className={`w-14 h-14 rounded-full flex items-center justify-center relative
                      ${achievement.locked ? 'bg-gray-800 grayscale' : 'bg-primary/10 shadow-glow'}`}>
                    <Icon size={28} className={achievement.locked ? 'text-gray-400' : 'text-primary'} />
                    {!achievement.locked && <div className="absolute inset-0 bg-primary/20 blur-md rounded-full"></div>}
                  </div>

                  <div className="text-center">
                    <h3 className={`font-bold text-sm leading-tight mb-1 ${achievement.locked ? 'text-gray-300' : 'text-white'}`}>{achievement.title}</h3>
                    <p className="text-[10px] text-gray-500 uppercase tracking-wide">
                      {achievement.locked ? 'Locked' : `Earned ${achievement.earnedDate}`}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Modal Overlay */}
      {selectedTrophy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-6 animate-in fade-in duration-200">
          <div className={clsx(
            "w-full max-w-sm border p-6 rounded-2xl shadow-2xl relative transition-all",
            selectedTrophy.locked ? "bg-surface border-gray-700" : "bg-[#1a2e20] border-primary"
          )}>
            <button onClick={() => setSelectedTrophy(null)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
              <X size={24} />
            </button>
            <div className="flex flex-col items-center text-center">
              <div className={clsx(
                "w-24 h-24 rounded-full flex items-center justify-center mb-6 relative",
                selectedTrophy.locked ? "bg-gray-800" : "bg-primary/10 shadow-[0_0_30px_rgba(19,236,91,0.3)]"
              )}>
                {React.createElement(iconMap[selectedTrophy.icon] || Medal, {
                  size: 48,
                  className: selectedTrophy.locked ? "text-gray-500" : "text-primary"
                })}
                {!selectedTrophy.locked && <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse"></div>}
              </div>

              <h2 className="text-2xl font-bold text-white mb-2">{selectedTrophy.title}</h2>

              <span className={clsx(
                "inline-block px-3 py-1 text-xs font-bold rounded-full mb-4 uppercase tracking-wider",
                selectedTrophy.locked ? "bg-gray-700 text-gray-400" : "bg-primary/20 text-primary"
              )}>
                {selectedTrophy.locked ? 'Locked' : 'Unlocked'}
              </span>

              <p className="text-gray-300 text-sm leading-relaxed mb-6">
                {selectedTrophy.description}
              </p>

              <div className="w-full space-y-3">
                {!selectedTrophy.locked && (
                  <button className="w-full py-3 bg-primary hover:bg-green-400 text-black font-bold rounded-lg shadow-glow transition-colors flex items-center justify-center gap-2">
                    <Share2 size={18} />
                    Share Achievement
                  </button>
                )}

                {selectedTrophy.locked && (
                  <div className="w-full py-3 bg-white/5 text-gray-400 font-medium rounded-lg flex items-center justify-center gap-2 border border-white/5">
                    <Lock size={16} />
                    Keep going to unlock!
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Trophies;