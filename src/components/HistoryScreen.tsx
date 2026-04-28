import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  Sparkles, 
  TrendingUp, 
  Target,
  BrainCircuit,
  Activity,
  Edit2,
  Trash2,
  X,
  Clock,
  Zap,
  Dumbbell,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import BottomNav from './BottomNav';
import { WorkoutService, Workout } from '../services/WorkoutService';
import { cn } from '../lib/utils';
import { 
  LineChart, 
  Line, 
  XAxis, 
  ResponsiveContainer, 
  Tooltip,
  AreaChart,
  Area
} from 'recharts';

export default function HistoryScreen() {
  const navigate = useNavigate();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [filter, setFilter] = useState<Workout['type'] | 'All'>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  useEffect(() => {
    const unsub = WorkoutService.subscribeToWorkouts(setWorkouts);
    return () => unsub();
  }, []);

  const filteredWorkouts = filter === 'All' 
    ? workouts 
    : workouts.filter(w => w.type === filter);

  // Process data for trend chart
  const trendData = filteredWorkouts.slice(0, 7).reverse().map(w => ({
    time: new Date(w.startTime).toLocaleDateString([], { day: 'numeric', month: 'short' }),
    val: w.calories || 0
  }));

  const filterOptions: (Workout['type'] | 'All')[] = ['All', 'Strength', 'Cardio', 'HIIT', 'Neural', 'Mobility'];

  const insights = [
    { type: 'Velocity', title: 'Aerobic Threshold Peak', advice: 'Your VO2 max has adjusted to current intensity levels. Spike recovery cycles by 12%.' },
    { type: 'Stability', title: 'Neural Fatigue Detected', advice: 'Eccentric load on lower chain indicates high CNS load. Consider dynamic rest.' },
    { type: 'Growth', title: 'Phase II Optimization', advice: 'Current hypertrophy patterns suggest increasing rep cadence in lateral movements.' },
  ];

  const handleDelete = async (id: string) => {
    if (window.confirm('Terminate this session record?')) {
      await WorkoutService.deleteWorkout(id);
      setExpandedId(null);
    }
  };

  const handleEdit = (workout: Workout) => {
    setEditingWorkout(workout);
    setIsEditModalOpen(true);
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWorkout || !editingWorkout.id) return;
    await WorkoutService.updateWorkout(editingWorkout.id, {
      workoutName: editingWorkout.workoutName,
      calories: editingWorkout.calories,
      duration: editingWorkout.duration,
      type: editingWorkout.type
    });
    setIsEditModalOpen(false);
    setEditingWorkout(null);
  };

  return (
    <div className="min-h-screen bg-surface-bg pb-32 text-text-main">
      <div className="px-6 pt-12 pb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-xl bg-surface-card border border-surface-border flex items-center justify-center text-text-muted hover:text-text-main transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold tracking-tight">Bio-Insights</h1>
        </div>
        <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
          <Sparkles className="w-5 h-5" />
        </div>
      </div>

      <div className="px-6 space-y-8">
        {/* Type Filter */}
        <div className="space-y-4">
          <h3 className="text-[10px] font-bold text-text-muted uppercase tracking-[0.3em] ml-1">Type Filter</h3>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {filterOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setFilter(opt)}
                className={cn(
                  "px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap border",
                  filter === opt 
                    ? "bg-brand-primary text-slate-950 border-brand-primary shadow-[0_0_15px_rgba(0,163,255,0.3)]" 
                    : "bg-surface-card border-surface-border text-text-muted hover:text-text-main"
                )}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Trend Chart */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h4 className="text-[10px] font-bold text-text-muted uppercase tracking-[0.3em]">Neural Caloric Trend</h4>
            <span className="text-[10px] font-bold text-brand-primary uppercase tracking-widest">+8.2% Trend</span>
          </div>
          <div className="slate-card p-6 h-64 border-surface-border backdrop-blur-xl bg-surface-card/30">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--brand-primary)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--brand-primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="time" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'var(--text-muted)', fontSize: 9, fontWeight: 'bold' }} 
                />
                <Tooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-surface-bg border border-surface-border p-3 rounded-2xl shadow-2xl backdrop-blur-xl">
                          <p className="text-xs font-bold text-text-main">{payload[0].value} kcal</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="val" 
                  stroke="var(--brand-primary)" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorTrend)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Session Log */}
        <div className="space-y-4">
          <h3 className="text-[10px] font-bold text-text-muted uppercase tracking-[0.3em] ml-1">Session Log</h3>
          <div className="space-y-3">
            {filteredWorkouts.length === 0 ? (
              <div className="p-8 text-center border-2 border-dashed border-surface-border rounded-3xl opacity-30">
                <p className="text-xs font-bold uppercase tracking-widest">No logs match criteria</p>
              </div>
            ) : (
              filteredWorkouts.map((w) => (
                <div key={w.id} className="overflow-hidden">
                  <motion.div 
                    onClick={() => setExpandedId(expandedId === w.id ? null : w.id!)}
                    className={cn(
                      "p-5 slate-card border-surface-border flex items-center justify-between group cursor-pointer transition-all backdrop-blur-xl",
                      expandedId === w.id ? "bg-surface-card/40 border-brand-primary/30" : "bg-surface-card/20"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-surface-card-deep flex items-center justify-center text-brand-primary group-hover:scale-110 transition-transform">
                        {w.type === 'HIIT' ? <Zap className="w-5 h-5" /> : <Dumbbell className="w-5 h-5" />}
                      </div>
                      <div>
                        <h5 className="text-sm font-bold tracking-tight">{w.workoutName}</h5>
                        <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest">
                          {new Date(w.startTime).toLocaleDateString([], { month: 'short', day: 'numeric' })} • {w.type}
                        </p>
                      </div>
                    </div>
                    {expandedId === w.id ? <ChevronUp className="w-4 h-4 text-brand-primary" /> : <ChevronDown className="w-4 h-4 text-text-muted" />}
                  </motion.div>
                  
                  <AnimatePresence>
                    {expandedId === w.id && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="bg-surface-card-deep/40 border-x border-b border-surface-border rounded-b-[24px] overflow-hidden"
                      >
                        <div className="p-6 grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest">Duration</p>
                            <p className="text-sm font-bold">{w.duration || 0} min</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest">Output</p>
                            <p className="text-sm font-bold text-brand-secondary">{w.calories || 0} kcal</p>
                          </div>
                          <div className="space-y-1 col-span-2">
                            <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest">Signal Locked At</p>
                            <p className="text-[11px] font-bold opacity-80">{new Date(w.startTime).toLocaleString()}</p>
                          </div>
                          <div className="col-span-2 flex gap-2 pt-4">
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleEdit(w); }}
                              className="flex-1 bg-surface-card border border-surface-border hover:border-brand-primary py-3 rounded-xl flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest transition-all"
                            >
                              <Edit2 className="w-3 h-3" />
                              Modify
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleDelete(w.id!); }}
                              className="flex-1 bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 py-3 rounded-xl flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest text-red-500 transition-all"
                            >
                              <Trash2 className="w-3 h-3" />
                              Purge
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))
            )}
          </div>
        </div>

        {/* AI Recommendations */}
        <div className="space-y-4">
          <h3 className="text-[10px] font-bold text-text-muted uppercase tracking-[0.3em] ml-1">AI Optimization Suggestions</h3>
          <div className="space-y-4">
            {insights.map((insight, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-6 slate-card border-surface-border flex flex-col gap-3 group hover:border-brand-primary/30 transition-all backdrop-blur-xl bg-surface-card/20"
              >
                <div className="flex items-center gap-2">
                  <BrainCircuit className="w-4 h-4 text-brand-secondary" />
                  <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest">{insight.type}</p>
                </div>
                <h5 className="text-base font-bold text-text-main tracking-tight">{insight.title}</h5>
                <p className="text-[11px] text-text-muted leading-relaxed opacity-80">
                  {insight.advice}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {isEditModalOpen && editingWorkout && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center p-6 bg-slate-950/80 backdrop-blur-sm">
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="w-full max-w-sm bg-surface-bg rounded-[42px] border border-surface-border p-8 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-bold tracking-tighter uppercase">Modify Session</h3>
                <button onClick={() => setIsEditModalOpen(false)} className="p-2 text-text-muted hover:text-text-main">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={saveEdit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1 text-brand-primary">Name</label>
                  <input 
                    type="text" 
                    value={editingWorkout.workoutName}
                    onChange={(e) => setEditingWorkout({...editingWorkout, workoutName: e.target.value})}
                    className="w-full bg-surface-card-deep border border-surface-border rounded-2xl p-5 text-text-main focus:border-brand-primary outline-none"
                    required
                  />
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1 text-brand-primary">Type</label>
                    <select 
                      value={editingWorkout.type}
                      onChange={(e) => setEditingWorkout({...editingWorkout, type: e.target.value as Workout['type']})}
                      className="w-full bg-surface-card-deep border border-surface-border rounded-2xl p-5 text-text-main focus:border-brand-primary outline-none appearance-none"
                    >
                      {filterOptions.filter(o => o !== 'All').map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1 text-brand-primary">Duration</label>
                    <input 
                      type="number" 
                      value={editingWorkout.duration}
                      onChange={(e) => setEditingWorkout({...editingWorkout, duration: parseInt(e.target.value)})}
                      className="w-full bg-surface-card-deep border border-surface-border rounded-2xl p-5 text-text-main focus:border-brand-primary outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1 text-brand-primary">Calories</label>
                    <input 
                      type="number" 
                      value={editingWorkout.calories}
                      onChange={(e) => setEditingWorkout({...editingWorkout, calories: parseInt(e.target.value)})}
                      className="w-full bg-surface-card-deep border border-surface-border rounded-2xl p-5 text-text-main focus:border-brand-primary outline-none"
                    />
                  </div>
                </div>
                <button 
                  type="submit"
                  className="w-full bg-brand-primary text-slate-950 font-black italic uppercase tracking-widest py-5 rounded-3xl mt-4 active:scale-95 transition-all shadow-[0_0_15px_rgba(0,163,255,0.3)]"
                >
                  Commit Alterations
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <BottomNav />
    </div>
  );
}
