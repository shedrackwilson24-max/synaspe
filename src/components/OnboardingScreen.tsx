import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ArrowRight, Zap, Activity, Award } from 'lucide-react';
import { cn } from '../lib/utils';

interface Step {
  title: string;
  description: string;
  icon: React.ReactNode;
  image: string;
  benefit: string;
}

const steps: Step[] = [
  {
    title: "Track your bio-data",
    description: "Securely monitor physiological signals and workout performance in one place.",
    icon: <Activity className="w-6 h-6 text-brand-lime" />,
    benefit: "Total Control",
    image: "https://images.unsplash.com/photo-1594882645126-14020914d58d?auto=format&fit=crop&q=80&w=1000"
  },
  {
    title: "Optimize Performance",
    description: "Improve your health with data-driven insights tailored to your unique biology.",
    icon: <Zap className="w-6 h-6 text-brand-lime" />,
    benefit: "Peak Performance",
    image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&q=80&w=1000"
  },
  {
    title: "Build Consistency",
    description: "Stay motivated with goals designed to help you unlock your daily potential.",
    icon: <Award className="w-6 h-6 text-brand-lime" />,
    benefit: "Daily Discipline",
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&q=80&w=1000"
  }
];

import Logo from './Logo';

export default function OnboardingScreen() {
  const [currentStep, setCurrentStep] = useState(0);
  const navigate = useNavigate();

  const next = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      navigate('/auth');
    }
  };

  const skip = () => navigate('/auth');

  return (
    <div className="min-h-screen bg-surface-bg flex flex-col relative overflow-hidden">
      {/* Background Image with Overlay */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 0.6, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="absolute inset-0 z-0"
        >
          <img 
            src={steps[currentStep].image} 
            alt="Workout" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-linear-to-b from-surface-bg/20 via-surface-bg/60 to-surface-bg" />
        </motion.div>
      </AnimatePresence>

      {/* Header */}
      <div className="relative z-10 px-8 pt-12 flex justify-between items-center">
        <Logo size="sm" />
        <button 
          onClick={skip}
          className="text-text-muted text-xs font-semibold uppercase tracking-[0.3em] hover:text-text-main transition-colors"
        >
          SKIP
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 flex flex-col justify-end px-8 pb-16 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="space-y-4"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
                <span className="text-brand-secondary text-[10px] font-bold tracking-[0.3em] uppercase">
                  {steps[currentStep].benefit}
                </span>
              </div>
              <h1 className="text-5xl font-bold leading-[0.9] tracking-tighter text-text-main">
                {steps[currentStep].title}
              </h1>
              <p className="text-text-muted text-base leading-relaxed max-w-[280px] opacity-80">
                {steps[currentStep].description}
              </p>
            </div>

            <div className="flex gap-2 pt-4">
              {steps.map((_, i) => (
                <div 
                  key={i}
                  className={cn(
                    "h-1 rounded-full transition-all duration-700",
                    currentStep === i ? "w-10 bg-brand-primary" : "w-2 bg-text-muted/30"
                  )}
                />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-12 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {currentStep > 0 && (
              <button 
                onClick={() => setCurrentStep(prev => prev - 1)}
                className="text-text-muted font-bold text-xs uppercase tracking-widest hover:text-text-main transition-colors"
              >
                Back
              </button>
            )}
          </div>
          <button 
            onClick={next}
            className="w-16 h-16 rounded-full bg-linear-to-br from-brand-accent via-brand-primary to-brand-secondary text-white flex items-center justify-center shadow-[0_0_30px_rgba(0,163,255,0.4)] hover:scale-105 active:scale-95 transition-all group"
          >
            <ChevronRight className="w-8 h-8 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}
