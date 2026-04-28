import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  Flame, 
  Clock, 
  MapPin, 
  Zap, 
  Plus,
  Play,
  Dumbbell
} from 'lucide-react';
import { cn } from '../lib/utils';
import BottomNav from './BottomNav';
import { WorkoutService, Workout } from '../services/WorkoutService';

export default function ActivityScreen() {
  const navigate = useNavigate();
  const [workouts, setWorkouts] = useState<Workout[]>([]);

  useEffect(() => {
    const unsub = WorkoutService.subscribeToWorkouts(setWorkouts);
    return () => unsub();
  }, []);

  return (
    <div className="min-h-screen bg-surface-bg pb-32 text-text-main overflow-hidden relative">
      {/* Background Gradient */}
      <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-brand-primary/5 blur-[100px] rounded-full pointer-events-none" />

      <div className="px-6 pt-12 pb-6 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-xl bg-surface-card border border-surface-border flex items-center justify-center text-text-muted hover:text-text-main transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold tracking-tight">Active Ops</h1>
        </div>
      </div>

      <div className="px-6 space-y-8 relative z-10">
        {/* Global Action */}
        <div className="p-[2px] rounded-[40px] bg-linear-to-r from-brand-accent via-brand-primary to-brand-secondary shadow-2xl shadow-brand-primary/10 group">
          <div className="bg-surface-card-deep rounded-[38px] p-8 flex items-center justify-between relative overflow-hidden">
            <div className="absolute inset-0 bg-brand-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="space-y-1 relative z-10">
              <p className="text-[10px] font-bold text-brand-secondary uppercase tracking-[0.3em]">Protocol Link Active</p>
              <h3 className="text-2xl font-bold tracking-tighter uppercase leading-none">Initiate Sync</h3>
            </div>
            <button className="w-16 h-16 rounded-full bg-linear-to-br from-brand-primary to-brand-secondary text-slate-950 flex items-center justify-center shadow-2xl shadow-brand-primary/40 group-hover:scale-110 active:scale-90 transition-all relative z-10">
               <Play className="w-7 h-7 fill-current ml-1" />
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-[10px] font-bold text-text-muted uppercase tracking-[0.3em] ml-1">Historical Sessions</h3>
          <div className="space-y-4">
            {workouts.length === 0 ? (
              <div className="p-12 text-center border-2 border-dashed border-surface-border rounded-[32px] opacity-20">
                <p className="text-xs font-bold uppercase tracking-[0.4em]">Awaiting Signals</p>
              </div>
            ) : (
              workouts.map((activity, i) => (
                <motion.div 
                  key={activity.id || i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="p-6 slate-card border-surface-border flex items-center justify-between group hover:border-brand-primary/30 transition-all backdrop-blur-xl bg-surface-card/20"
                >
                  <div className="flex items-center gap-5">
                    <div className={cn(
                      "w-14 h-14 rounded-2xl flex items-center justify-center transition-all group-hover:scale-110 bg-brand-primary/10 text-brand-primary shadow-[0_0_15px_rgba(0,163,255,0.1)]"
                    )}>
                      {activity.workoutName.includes('Neural') ? <Zap className="w-7 h-7" /> : <Dumbbell className="w-7 h-7" />}
                    </div>
                    <div>
                      <h4 className="text-base font-bold tracking-tight">{activity.workoutName}</h4>
                      <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-0.5">
                        {activity.duration ? `${activity.duration} min` : 'Active Now'} • {activity.status}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-bold tracking-tighter text-brand-primary">{activity.calories || 0} kcal</p>
                    <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-0.5">
                      {new Date(activity.startTime).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
