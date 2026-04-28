import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { doc, setDoc } from 'firebase/firestore';
import { User, Dumbbell, Zap, Heart, Target } from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { FitnessGoal, UserProfile } from '../lib/types';
import { cn } from '../lib/utils';

interface Props {
  onComplete: (profile: UserProfile) => void;
}

export default function ProfileSetupScreen({ onComplete }: Props) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [goal, setGoal] = useState<FitnessGoal | null>(null);
  const [customGoal, setCustomGoal] = useState('');
  const [loading, setLoading] = useState(false);

  const goals: { id: FitnessGoal; icon: React.ReactNode; label: string; desc: string }[] = [
    { id: 'Lose Weight', icon: <Heart className="w-5 h-5" />, label: 'Lose Weight', desc: 'Shed body fat and tone up' },
    { id: 'Build Muscle', icon: <Dumbbell className="w-5 h-5" />, label: 'Build Muscle', desc: 'Gain mass and increase strength' },
    { id: 'Stay Fit', icon: <Zap className="w-5 h-5" />, label: 'Stay Fit', desc: 'Maintain current fitness and health' },
    { id: 'Custom', icon: <Target className="w-5 h-5" />, label: 'Other / Custom', desc: 'Define your own objective' }
  ];

  const handleComplete = async () => {
    if (!name || !age || !goal) return;
    if (goal === 'Custom' && !customGoal.trim()) return;
    setLoading(true);

    const profile: UserProfile = {
      userId: auth.currentUser?.uid || 'demo-user-' + Math.random().toString(36).substr(2, 9),
      name,
      age: parseInt(age),
      fitnessGoal: goal === 'Custom' ? customGoal : goal,
      onboardingCompleted: true,
      createdAt: new Date().toISOString()
    };

    try {
      if (auth.currentUser) {
        await setDoc(doc(db, 'users', auth.currentUser.uid), profile);
      }
      onComplete(profile);
    } catch (error) {
      console.error("Error saving profile:", error);
      // Even if firestore fails (e.g. auth issue), allowed to proceed for demo
      onComplete(profile);
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = name && age && (goal === 'Custom' ? customGoal.trim() : goal);

  // Calculate progress
  const progressPoints = [
    name.trim().length > 0,
    age.trim().length > 0,
    goal === 'Custom' ? customGoal.trim().length > 0 : goal !== null
  ];
  const progress = (progressPoints.filter(Boolean).length / progressPoints.length) * 100;

  return (
    <div className="min-h-screen bg-surface-bg px-6 pt-12 pb-12 overflow-y-auto flex flex-col relative overflow-hidden text-text-main">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-[30%] bg-linear-to-b from-brand-primary/5 to-transparent pointer-events-none" />

      {/* Progress Bar Container */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-surface-card-deep z-50">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
          className="h-full bg-linear-to-r from-brand-accent via-brand-primary to-brand-secondary shadow-[0_0_15px_rgba(0,163,255,0.5)]"
        />
      </div>

      <div className="space-y-2 mb-12 relative z-10">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
          <span className="text-[10px] font-bold text-brand-secondary uppercase tracking-[0.3em]">Setup Protocol</span>
        </div>
        <h1 className="text-4xl font-bold tracking-tighter text-text-main">The Neural Basics</h1>
        <p className="text-text-muted text-base opacity-70">Initialize your biometric synchronization.</p>
      </div>

      <div className="space-y-10 flex-1 relative z-10">
        {/* Name & Age */}
        <div className="grid grid-cols-1 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] ml-1">Identity Tag</label>
            <div className="relative group">
              <input 
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name or Alias"
                className="w-full bg-surface-card-deep border border-surface-border rounded-2xl py-5 px-6 text-base text-text-main placeholder:text-text-muted/50 focus:outline-none focus:border-brand-primary group-hover:border-surface-border transition-all shadow-inner"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20">
                <User className="w-5 h-5" />
              </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] ml-1">Age Cycle</label>
            <div className="relative group">
              <input 
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="Years Active"
                className="w-full bg-surface-card-deep border border-surface-border rounded-2xl py-5 px-6 text-base text-text-main placeholder:text-text-muted/50 focus:outline-none focus:border-brand-primary group-hover:border-surface-border transition-all shadow-inner"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20">
                <Heart className="w-5 h-5" />
              </div>
            </div>
          </div>
        </div>

        {/* Fitness Goal */}
        <div className="space-y-4">
          <label className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] ml-1">Directive Focus</label>
          <div className="grid grid-cols-1 gap-3">
            {goals.map((g) => {
              const isSelected = goal === g.id;
              return (
                <button
                  key={g.id}
                  onClick={() => setGoal(g.id)}
                  className={cn(
                    "p-5 rounded-3xl text-left transition-all border group relative overflow-hidden",
                    isSelected 
                      ? "bg-linear-to-br from-brand-accent/50 to-brand-primary/30 border-brand-primary/50 shadow-2xl shadow-brand-primary/10" 
                      : "bg-surface-card-deep border-surface-border text-text-muted hover:border-text-muted/20 hover:bg-white/5"
                  )}
                >
                  <div className="flex items-center gap-4 relative z-10">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110",
                      isSelected ? "bg-brand-primary/20 text-brand-secondary" : "bg-surface-card border border-surface-border text-text-muted"
                    )}>
                      {g.icon}
                    </div>
                    <div>
                      <h4 className={cn("text-base font-bold tracking-tight text-white", isSelected ? "text-white" : "text-text-main")}>
                        {g.label}
                      </h4>
                      <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-0.5">
                        {g.desc}
                      </p>
                    </div>
                  </div>
                  {isSelected && (
                    <motion.div 
                      layoutId="selected-goal-bg"
                      className="absolute inset-0 bg-brand-primary/5 pointer-events-none" 
                    />
                  )}
                </button>
              );
            })}
          </div>
          
          <AnimatePresence>
            {goal === 'Custom' && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-2 pt-2"
              >
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] ml-1 text-brand-primary">Define Your Custom Goal</label>
                <input 
                  type="text"
                  value={customGoal}
                  onChange={(e) => setCustomGoal(e.target.value)}
                  placeholder="e.g. Run a 5k in under 25 min, Lift 100kg bench press"
                  className="w-full bg-surface-card-deep border border-brand-primary/50 rounded-2xl py-5 px-6 text-base text-text-main placeholder:text-text-muted/50 focus:outline-none focus:border-brand-primary transition-all shadow-[0_0_15px_rgba(0,163,255,0.1)]"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-12 relative z-10">
        <button 
          onClick={handleComplete}
          disabled={!isFormValid || loading}
          className="brand-button-primary w-full h-18 text-lg disabled:opacity-20 disabled:grayscale transition-all duration-500 relative group overflow-hidden"
        >
          <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-center gap-3 relative z-10">
            {loading ? (
              <div className="w-7 h-7 border-3 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Zap className="w-5 h-5 fill-current" />
                <span>Synchronize</span>
              </>
            )}
          </div>
        </button>
        <p className="text-[9px] text-center text-text-muted font-bold uppercase tracking-[0.3em] mt-6 opacity-50">
          Biometric Data Encrypted • Node ID: 492-X
        </p>
      </div>
    </div>
  );
}

function Check({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
    </svg>
  );
}
