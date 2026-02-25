import React, { useState, useRef } from 'react';
import { 
  Check, Droplets, BookOpen, Dumbbell, Moon, Flower2, Clock, Activity, Utensils,
  Sun, Coffee, Briefcase, Music, Code, DollarSign, Smile, Home, Gamepad2, Zap, Trash2
} from 'lucide-react';
import { Habit } from '../types';
import clsx from 'clsx';
import { useHabits } from '../context/HabitContext';

const iconMap: Record<string, React.FC<any>> = {
  droplet: Droplets,
  book: BookOpen,
  dumbbell: Dumbbell,
  moon: Moon,
  flower: Flower2,
  clock: Clock,
  activity: Activity,
  food: Utensils,
  sun: Sun,
  coffee: Coffee,
  briefcase: Briefcase,
  music: Music,
  code: Code,
  dollar: DollarSign,
  smile: Smile,
  home: Home,
  game: Gamepad2,
  zap: Zap
};

interface HabitCardProps {
  habit: Habit;
}

const HabitCard: React.FC<HabitCardProps> = ({ habit }) => {
  const { toggleHabit, deleteHabit } = useHabits();
  const checked = habit.completedToday;
  const Icon = iconMap[habit.icon] || Droplets;

  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  
  const startX = useRef(0);
  const startY = useRef(0);
  const initialOffsetX = useRef(0);
  
  const SNAP_THRESHOLD = 110; 

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    setIsDragging(false);
    startX.current = e.clientX;
    startY.current = e.clientY;
    initialOffsetX.current = offsetX;
    // Note: We intentionally do not capture pointer here to allow scrolling to start
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isExiting) return;

    const currentX = e.clientX;
    const currentY = e.clientY;
    const diffX = currentX - startX.current;
    const diffY = currentY - startY.current;

    if (!isDragging) {
      // Check for horizontal swipe intent
      if (Math.abs(diffX) > 5) {
        // If horizontal movement is greater than vertical, assume swipe
        if (Math.abs(diffX) > Math.abs(diffY)) {
          setIsDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
        } else {
          // Vertical movement dominant - ignore this gesture
          return;
        }
      } else {
        // Not moved enough yet
        return;
      }
    }

    // Is Dragging
    let newOffset = initialOffsetX.current + diffX;

    // Constraints
    if (newOffset < 0) newOffset = 0; // Cannot swipe left beyond 0
    
    // Add resistance if pulling past snap point
    if (newOffset > SNAP_THRESHOLD) {
      newOffset = SNAP_THRESHOLD + (newOffset - SNAP_THRESHOLD) * 0.2;
    }

    setOffsetX(newOffset);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) {
        // If it was just a tap and card is open, close it
        if (initialOffsetX.current > 0) {
            setOffsetX(0);
        }
        return;
    }
    
    setIsDragging(false);
    try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
        }
    } catch (err) {
      // Ignore
    }

    // Snap logic
    if (offsetX > SNAP_THRESHOLD * 0.5) {
      setOffsetX(SNAP_THRESHOLD);
    } else {
      setOffsetX(0);
    }
  };
  
  const handlePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false);
    setOffsetX(0);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Start exit animation
    setIsExiting(true);
    // Delete after animation
    setTimeout(() => {
        deleteHabit(habit.id);
    }, 300);
  };

  const getIconColor = (category: string) => {
    if (checked) return 'text-gray-500 bg-gray-500/10'; 

    switch (category.toLowerCase()) {
      case 'health': return 'text-blue-400 bg-blue-500/10';
      case 'mind': return 'text-purple-400 bg-purple-500/10';
      case 'fitness': return 'text-orange-400 bg-orange-500/10';
      case 'work': case 'productivity': return 'text-emerald-400 bg-emerald-500/10';
      default: return 'text-teal-400 bg-teal-500/10';
    }
  };

  const colorClass = getIconColor(habit.category);

  return (
    <div 
      className={clsx(
        "relative rounded-2xl overflow-hidden bg-surface transition-all duration-300 ease-in-out",
        isExiting ? "max-h-0 opacity-0 scale-95 my-0" : "max-h-32 opacity-100"
      )}
    >
      {/* Background Delete Layer */}
      <div className={clsx(
        "absolute inset-0 z-0 bg-red-500/10 flex items-center justify-start transition-opacity duration-200",
        offsetX > 10 ? "opacity-100" : "opacity-0"
      )}>
        <button 
          type="button"
          onClick={handleDelete}
          className="h-full pl-6 flex items-center gap-2 text-red-500 hover:bg-red-500/20 transition-colors focus:outline-none cursor-pointer active:scale-95"
          aria-label="Delete habit"
          style={{ width: `${Math.max(offsetX, SNAP_THRESHOLD)}px` }}
        >
          <Trash2 size={24} />
          <span className="font-bold text-sm">Delete</span>
        </button>
      </div>

      {/* Foreground Card */}
      <div 
        className={clsx(
          "group relative z-10 rounded-2xl p-4 flex items-center gap-4 border touch-pan-y select-none bg-surface",
          checked 
            ? "border-transparent opacity-60 grayscale-[0.3]" 
            : "border-white/5 hover:border-white/10"
        )}
        style={{ 
          transform: `translateX(${offsetX}px)`,
          transition: isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)'
        }}
        
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
      >
        <div className={clsx("w-12 h-12 rounded-xl flex items-center justify-center transition-colors duration-300", colorClass)}>
          <Icon size={24} />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className={clsx(
              "font-bold text-sm truncate transition-colors duration-300", 
              checked ? "text-gray-500 line-through decoration-gray-600" : "text-gray-100"
          )}>
            {habit.name}
          </h3>
          {habit.goal > 1 && !checked ? (
             <div className="flex items-center gap-2 mt-1">
               <div className="w-24 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className={clsx("h-full rounded-full", categoryColor(habit.category))} 
                    style={{ width: `${(habit.progress / habit.goal) * 100}%` }}
                  ></div>
               </div>
               <p className="text-xs text-gray-400">{habit.progress}/{habit.goal} {habit.category === 'mind' ? 'min' : ''}</p>
             </div>
          ) : (
            <p className={clsx(
              "text-xs mt-0.5 truncate transition-colors duration-300", 
              checked ? "text-gray-600" : "text-gray-400"
            )}>
              {checked ? "Completed" : (habit.time || habit.category)}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Check Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleHabit(habit.id);
            }}
            onPointerDown={(e) => e.stopPropagation()} 
            className={clsx(
              "w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-300 z-20 cursor-pointer",
              checked ? "bg-gray-600 border-gray-600" : "border-gray-600 hover:border-primary/50"
            )}
          >
            <Check 
              size={16} 
              className={clsx(
                "text-background-dark transition-all duration-300", 
                checked ? "opacity-100 scale-100" : "opacity-0 scale-50"
              )} 
              strokeWidth={4}
            />
          </button>
        </div>
      </div>
    </div>
  );
};

const categoryColor = (cat: string) => {
  const c = cat.toLowerCase();
  if (c === 'mind') return 'bg-purple-400';
  if (c === 'health') return 'bg-blue-400';
  if (c === 'fitness') return 'bg-orange-400';
  return 'bg-teal-400';
};

export default HabitCard;