import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Settings, 
  Activity, 
  Flame, 
  Award, 
  Sparkles, 
  ChevronRight,
  TrendingUp,
  Heart,
  Zap,
  Plus,
  Play,
  X,
  Clock,
  Dumbbell
} from 'lucide-react';
import Logo from './Logo';
import BottomNav from './BottomNav';
import { UserProfile } from '../lib/types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  ResponsiveContainer, 
  Cell,
  Tooltip
} from 'recharts';
import { WorkoutService, Workout, HealthMetric } from '../services/WorkoutService';
import { cn } from '../lib/utils';

import { auth } from '../lib/firebase';

interface DashboardProps {
  profile: UserProfile;
}

export default function DashboardScreen({ profile }: DashboardProps) {
  const navigate = useNavigate();
  const currentUser = auth.currentUser;

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/auth');
  };
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [heartRate, setHeartRate] = useState<HealthMetric | null>(null);
  const [recovery, setRecovery] = useState<HealthMetric | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newWorkout, setNewWorkout] = useState<{ name: string; duration: string; calories: string; type: Workout['type'] }>({ 
    name: '', 
    duration: '', 
    calories: '', 
    type: 'Strength' 
  });
  const [pulseIndex, setPulseIndex] = useState(0);

  const totalCalories = workouts.reduce((acc, w) => acc + (w.calories || 0), 0);
  const mockSteps = 8420 + (workouts.length * 450);

  const systemPulses = [
    "Neural link established. Monitoring biometrics...",
    `Live: ${mockSteps.toLocaleString()} steps synchronized.`,
    `Performance: ${totalCalories} active kcal burned today.`,
    "VO2 Max estimation updated in background.",
    "Resting heart rate within optimal threshold.",
    "Recovery logic recalibrating..."
  ];

  useEffect(() => {
    const unsubWorkouts = WorkoutService.subscribeToWorkouts(setWorkouts);
    const unsubHeart = WorkoutService.subscribeToHealthMetric('heartRate', setHeartRate);
    const unsubRecovery = WorkoutService.subscribeToHealthMetric('recovery', setRecovery);

    const pulseInterval = setInterval(() => {
      setPulseIndex((prev) => (prev + 1) % systemPulses.length);
    }, 5000);

    // Initial seed if data is empty 
    const seedMetrics = async () => {
      // Check if we need to seed
      if (!heartRate) await WorkoutService.updateHealthMetric('heartRate', 72, 'Resting Rate');
      if (!recovery) await WorkoutService.updateHealthMetric('recovery', 94, 'Recovery');
    };
    seedMetrics();

    return () => {
      unsubWorkouts();
      unsubHeart();
      unsubRecovery();
      clearInterval(pulseInterval);
    };
  }, [workouts.length]); // Added dependency to reset pulse or handle updates better

  const handleStartWorkout = async () => {
    await WorkoutService.startWorkout("Power & Agility Phase II");
  };

  const handleAddManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkout.name) return;
    await WorkoutService.addManualWorkout({
      name: newWorkout.name,
      type: newWorkout.type,
      duration: parseInt(newWorkout.duration) || 0,
      calories: parseInt(newWorkout.calories) || 0
    });
    setIsModalOpen(false);
    setNewWorkout({ name: '', duration: '', calories: '', type: 'Strength' });
  };

  // Mock weekly data processing from real workouts
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const todayIndex = (new Date().getDay() + 6) % 7; // Mon is 0
  
  const weeklyData = days.map((day, i) => {
    const dayWorkouts = workouts.filter(w => {
      const date = new Date(w.timestamp);
      const dayName = days[(date.getDay() + 6) % 7];
      return dayName === day;
    });
    return {
      day,
      val: dayWorkouts.length > 0 ? (dayWorkouts.length * 300) : (i < todayIndex ? Math.floor(Math.random() * 500) + 200 : 0)
    };
  });

  const isRecentWorkout = workouts.length > 0 && (Date.now() - workouts[0].timestamp < 60000);

  return (
    <div className="min-h-screen bg-surface-bg pb-32 text-text-main">
      {/* Top Nav */}
      <div className="px-6 pt-8 pb-4 flex justify-between items-center bg-surface-bg/40 backdrop-blur-3xl sticky top-0 z-20 border-b border-surface-border">
        <Logo size="sm" />
        <div className="flex gap-2">
          <button 
            onClick={() => navigate('/settings')}
            className="w-10 h-10 rounded-xl bg-surface-card border border-surface-border flex items-center justify-center text-text-muted hover:text-text-main transition-all"
          >
            <Settings className="w-5 h-5" />
          </button>
          <button onClick={() => navigate('/profile')} className="w-10 h-10 rounded-xl overflow-hidden active:scale-90 transition-transform">
             <img 
              src={profile.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.userId}`} 
              alt="Avatar" 
              className="w-full h-full object-cover rounded-full bg-surface-card"
              referrerPolicy="no-referrer"
            />
          </button>
        </div>
      </div>

      <div className="px-6 mt-8 space-y-8">
        {/* Top Workout Card */}
        <div className="p-8 bg-linear-to-br from-brand-accent/50 to-brand-primary/20 border border-surface-border rounded-[42px] space-y-6 shadow-2xl relative overflow-hidden group">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-brand-primary/20 blur-[80px] rounded-full group-hover:bg-brand-secondary/20 transition-all duration-1000" />
          
          <div className="space-y-1 relative z-10">
            <span className="text-[10px] font-bold text-brand-secondary uppercase tracking-[0.3em]">Active Directive</span>
            <h3 className="text-3xl font-bold tracking-tighter text-white">Power & Agility Phase II</h3>
          </div>

          <button 
            onClick={handleStartWorkout}
            className="w-full bg-brand-primary hover:bg-brand-secondary text-slate-950 font-black italic uppercase tracking-widest py-5 rounded-3xl flex items-center justify-center gap-3 transition-all active:scale-95 shadow-[0_0_20px_rgba(0,163,255,0.3)] relative z-10"
          >
            <Play className="w-5 h-5 fill-current" />
            Start Workout
          </button>
        </div>

        {/* Weekly Output Chart */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <div className="space-y-0.5">
              <h4 className="text-[10px] font-bold text-text-muted uppercase tracking-[0.3em]">Weekly Neural Output</h4>
              <p className="text-sm font-bold text-brand-primary">+12% <span className="text-text-muted font-normal">vs last week</span></p>
            </div>
          </div>
          <div className="slate-card p-6 h-48 border-surface-border backdrop-blur-xl bg-surface-card/30">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'var(--text-muted)', fontSize: 10, fontWeight: 'bold' }} 
                />
                <Bar dataKey="val" radius={[6, 6, 6, 6]}>
                  {weeklyData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={index === todayIndex ? 'var(--brand-primary)' : 'rgba(255,255,255,0.05)'} 
                    />
                  ))}
                </Bar>
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-surface-bg-alt border border-surface-border p-3 rounded-2xl shadow-2xl backdrop-blur-xl">
                          <p className="text-xs font-bold text-text-main">{payload[0].value} kcal</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Health Stats Cards */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-6 slate-card border-surface-border group backdrop-blur-xl bg-surface-card/30">
            <div className="w-10 h-10 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-500 mb-4 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(239,68,68,0.2)]">
              <Heart className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold tracking-tighter">{heartRate?.value || 72} <span className="text-xs text-text-muted uppercase font-bold tracking-widest">BPM</span></p>
            <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-1">Resting Rate</p>
          </div>

          <div className="p-6 slate-card border-surface-border group backdrop-blur-xl bg-surface-card/30">
            <div className="w-10 h-10 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary mb-4 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(0,163,255,0.2)]">
              <Zap className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold tracking-tighter">{recovery?.value || 94}%</p>
            <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-1">Recovery index</p>
          </div>
        </div>

        {/* Real-time Activity Pulse Feed */}
        <div className="mx-1">
          <motion.div 
            animate={isRecentWorkout ? { 
              borderColor: ["var(--surface-border)", "var(--brand-primary)", "var(--surface-border)"],
              backgroundColor: ["rgba(var(--surface-card-deep), 0.4)", "rgba(0, 163, 255, 0.1)", "rgba(var(--surface-card-deep), 0.4)"]
            } : {}}
            transition={{ duration: 2, repeat: Infinity }}
            className="bg-surface-card-deep/40 border border-surface-border/50 rounded-2xl px-5 py-4 flex items-center gap-4 overflow-hidden group shadow-[inset_0_0_20px_rgba(255,255,255,0.02)]"
          >
            <div className="relative">
              <div className={cn("w-2 h-2 rounded-full animate-ping absolute inset-0", isRecentWorkout ? "bg-brand-secondary" : "bg-brand-primary")} />
              <div className={cn("w-2 h-2 rounded-full relative z-10", isRecentWorkout ? "bg-brand-secondary" : "bg-brand-primary")} />
            </div>
            <div className="h-6 overflow-hidden flex-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${pulseIndex}-${workouts.length > 0 ? workouts[0].id : 'sync'}`}
                  initial={{ y: 20, opacity: 0, scale: isRecentWorkout ? 1.05 : 1 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: -20, opacity: 0 }}
                  className="flex items-center justify-between"
                >
                  <p className="text-[11px] font-bold text-text-main tracking-normal flex items-center gap-2">
                    <span className={cn("uppercase tracking-widest transition-colors", isRecentWorkout ? "text-brand-secondary" : "text-brand-primary")}>
                      {isRecentWorkout ? "Protocol Update:" : "Pulse:"}
                    </span>
                    {isRecentWorkout ? (
                      <span className="flex items-center gap-2">
                        Activity Logged: <span className="bg-brand-primary/10 px-1.5 py-0.5 rounded text-brand-primary border border-brand-primary/20">{workouts[0].workoutName}</span>
                        <span className="text-brand-secondary font-black">{workouts[0].calories} KCAL</span>
                      </span>
                    ) : (
                      systemPulses[pulseIndex]
                    )}
                  </p>
                  <span className="text-[9px] font-bold text-text-muted uppercase tracking-widest opacity-50">Live</span>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* Recent Activity */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h4 className="text-[10px] font-bold text-text-muted uppercase tracking-[0.3em]">Synapse Pulse Feed</h4>
            <button 
              onClick={() => navigate('/history')}
              className="text-[10px] font-bold text-brand-primary uppercase tracking-widest hover:underline"
            >
              View All
            </button>
          </div>
          
          <div className="space-y-3">
            {workouts.length === 0 ? (
              <div className="p-8 text-center border-2 border-dashed border-surface-border rounded-3xl opacity-30">
                <p className="text-xs font-bold uppercase tracking-widest">No signals recorded</p>
              </div>
            ) : (
              workouts.slice(0, 3).map((w, i) => (
                <motion.div 
                  key={w.id || i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="p-5 slate-card border-surface-border flex items-center justify-between group hover:border-brand-primary/20 transition-all backdrop-blur-xl bg-surface-card/20"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-surface-card-deep flex items-center justify-center text-brand-primary group-hover:scale-110 transition-transform">
                      {w.status === 'active' ? <Clock className="w-5 h-5 animate-pulse" /> : <Dumbbell className="w-5 h-5" />}
                    </div>
                    <div>
                      <h5 className="text-sm font-bold tracking-tight">{w.workoutName}</h5>
                      <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest">
                        {new Date(w.startTime).toLocaleDateString([], { month: 'short', day: 'numeric' })} • {w.calories || 0} kcal
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-muted group-hover:translate-x-1 transition-transform" />
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* User Account Info */}
        <div className="pt-8 pb-12 border-t border-surface-border mt-12 space-y-4">
          <div className="flex flex-col items-center text-center space-y-2">
            <p className="text-[10px] text-text-muted font-bold uppercase tracking-[0.2em]">Authenticated Signal</p>
            <p className="text-sm font-bold text-text-main">{currentUser?.email || 'Signal Lost'}</p>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full h-14 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold uppercase tracking-widest hover:bg-red-500/20 transition-all flex items-center justify-center gap-2"
          >
            Terminate Link
          </button>
        </div>
      </div>

      {/* Floating Action Button */}
      <motion.button 
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-32 right-6 w-16 h-16 rounded-full bg-brand-primary text-slate-950 shadow-[0_0_20px_rgba(0,163,255,0.4)] flex items-center justify-center z-50 overflow-hidden"
      >
        <Plus className="w-8 h-8" />
        <div className="absolute inset-0 bg-white/20 opacity-0 active:opacity-100 transition-opacity" />
      </motion.button>

      <BottomNav />

      {/* Modal for Manual Entry */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center p-6 bg-slate-950/80 backdrop-blur-sm">
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="w-full max-w-sm bg-surface-bg rounded-[42px] border border-surface-border p-8 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-bold tracking-tighter">Manual Injection</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 text-text-muted hover:text-text-main">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleAddManual} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1 text-brand-primary">Workout Name</label>
                  <input 
                    type="text" 
                    value={newWorkout.name}
                    onChange={(e) => setNewWorkout({...newWorkout, name: e.target.value})}
                    placeholder="e.g. Neural Sprint"
                    className="w-full bg-surface-card-deep border border-surface-border rounded-2xl p-5 text-text-main focus:border-brand-primary outline-none transition-colors"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2">
                    <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1 text-brand-primary">Workout Type</label>
                    <select 
                      value={newWorkout.type}
                      onChange={(e) => setNewWorkout({...newWorkout, type: e.target.value as Workout['type']})}
                      className="w-full bg-surface-card-deep border border-surface-border rounded-2xl p-5 text-text-main focus:border-brand-primary outline-none transition-colors appearance-none"
                    >
                      <option value="Strength">Strength</option>
                      <option value="Cardio">Cardio</option>
                      <option value="HIIT">HIIT</option>
                      <option value="Neural">Neural</option>
                      <option value="Mobility">Mobility</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1 text-brand-primary">Duration (min)</label>
                    <input 
                      type="number" 
                      value={newWorkout.duration}
                      onChange={(e) => setNewWorkout({...newWorkout, duration: e.target.value})}
                      placeholder="45"
                      className="w-full bg-surface-card-deep border border-surface-border rounded-2xl p-5 text-text-main focus:border-brand-primary outline-none transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1 text-brand-primary">Calories</label>
                    <input 
                      type="number" 
                      value={newWorkout.calories}
                      onChange={(e) => setNewWorkout({...newWorkout, calories: e.target.value})}
                      placeholder="350"
                      className="w-full bg-surface-card-deep border border-surface-border rounded-2xl p-5 text-text-main focus:border-brand-primary outline-none transition-colors"
                    />
                  </div>
                </div>
                <button 
                  type="submit"
                  className="w-full bg-brand-primary text-slate-950 font-black italic uppercase tracking-widest py-5 rounded-3xl mt-4 active:scale-95 transition-all shadow-[0_0_15px_rgba(0,163,255,0.3)]"
                >
                  Upload Session
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
