import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Activity, Sparkles, Award, User } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'framer-motion';
import Logo from './Logo';

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { id: 'train', label: 'Train', icon: Activity, path: '/dashboard' },
    { id: 'insights', label: 'Insights', icon: Sparkles, path: '/history' },
    { id: 'social', label: 'Social', icon: Award, path: '/activity' },
    { id: 'profile', label: 'Profile', icon: User, path: '/profile' }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 p-6 z-50 pointer-events-none">
      <div className="max-w-md mx-auto h-20 bg-surface-bg-alt/90 backdrop-blur-2xl rounded-[32px] border border-surface-border shadow-2xl flex items-center justify-around px-4 pointer-events-auto">
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.path;
          const Icon = tab.icon;
          
          return (
            <button 
              key={tab.id}
              onClick={() => navigate(tab.path)}
              className={cn(
                "flex flex-col items-center gap-1.5 transition-all p-2",
                isActive ? "text-brand-primary scale-110" : "text-text-muted hover:text-text-main"
              )}
            >
              <div className={cn("p-2 rounded-xl transition-colors", isActive && "bg-brand-primary/10")}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[8px] font-bold uppercase tracking-widest">{tab.label}</span>
              {isActive && <motion.div layoutId="nav-active" className="w-1 h-1 rounded-full bg-brand-primary" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
