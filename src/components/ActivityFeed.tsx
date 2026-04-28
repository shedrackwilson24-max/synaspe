import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Activity, Flame, Award, TrendingUp, Heart } from 'lucide-react';
import { cn } from '../lib/utils';

interface ActivityItem {
  id: string;
  type: 'workout' | 'steps' | 'calories' | 'benchmark';
  label: string;
  value: string;
  time: string;
  icon: React.ReactNode;
  color: string;
}

const MOCK_EVENTS = [
  { type: 'steps', label: 'Step Milestone', value: '10,000 steps reached', icon: <TrendingUp className="w-3.5 h-3.5" />, color: 'brand-primary' },
  { type: 'workout', label: 'Workout Logged', value: 'Neural Core Session', icon: <Activity className="w-3.5 h-3.5" />, color: 'brand-secondary' },
  { type: 'calories', label: 'Calorie Burn', value: '600 kcal benchmark', icon: <Flame className="w-3.5 h-3.5" />, color: 'orange-400' },
  { type: 'benchmark', label: 'Peak Performance', value: 'Heart Rate Optimized', icon: <Heart className="w-3.5 h-3.5" />, color: 'brand-secondary' },
  { type: 'workout', label: 'Session Active', value: 'Hydration sync complete', icon: <Zap className="w-3.5 h-3.5" />, color: 'brand-primary' },
] as const;

export default function ActivityFeed() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);

  const addRandomActivity = useCallback(() => {
    const event = MOCK_EVENTS[Math.floor(Math.random() * MOCK_EVENTS.length)];
    const newItem: ActivityItem = {
      id: Math.random().toString(36).substring(7),
      ...event,
      time: 'Just now',
    };

    setActivities(prev => [newItem, ...prev].slice(0, 3));
  }, []);

  useEffect(() => {
    // Initial activities
    addRandomActivity();
    
    const interval = setInterval(() => {
      addRandomActivity();
    }, 8000); // New event every 8 seconds

    return () => clearInterval(interval);
  }, [addRandomActivity]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Neural Stream</h4>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-brand-secondary animate-pulse" />
          <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">Live Feed</span>
        </div>
      </div>

      <div className="space-y-2 relative">
        <AnimatePresence mode="popLayout" initial={false}>
          {activities.map((item, i) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, x: -20, scale: 0.95 }}
              animate={{ opacity: 1 - i * 0.25, x: 0, scale: 1 - i * 0.02 }}
              exit={{ opacity: 0, x: 20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className={cn(
                "p-4 bg-white/2 border border-white/5 rounded-2xl flex items-center justify-between group",
                i === 0 ? "border-brand-primary/20 bg-white/[0.04]" : "opacity-60"
              )}
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-8 h-8 rounded-xl flex items-center justify-center bg-white/5",
                  `text-${item.color}`
                )}>
                  {item.icon}
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{item.label}</p>
                  <p className="text-xs font-bold text-white tracking-tight">{item.value}</p>
                </div>
              </div>
              <span className="text-[9px] font-bold text-slate-600 uppercase italic">{item.time}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {/* Subtle decorative scan line */}
        <div className="absolute inset-0 pointer-events-none rounded-2xl border border-brand-primary/5 overflow-hidden">
           <motion.div 
             animate={{ top: ['0%', '100%'] }}
             transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
             className="absolute left-0 right-0 h-[1px] bg-brand-primary/20 blur-[1px]"
           />
        </div>
      </div>
    </div>
  );
}
