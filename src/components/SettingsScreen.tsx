import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';
import { useTheme } from '../lib/ThemeContext';
import { 
  ChevronLeft, 
  Bell, 
  Lock, 
  Smartphone, 
  Cpu, 
  LogOut,
  ShieldAlert,
  Moon,
  Sun
} from 'lucide-react';
import { auth } from '../lib/firebase';

export default function SettingsScreen() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const handleSignOut = async () => {
    await auth.signOut();
    navigate('/auth');
  };

  const sections = [
    {
      title: "System Synchronization",
      items: [
        { label: "Notification Signals", icon: <Bell className="w-4 h-4" />, color: "text-brand-primary" },
        { label: "Neural Link (E2EE)", icon: <Lock className="w-4 h-4" />, color: "text-brand-primary" },
        { 
          label: "Mood Engine", 
          icon: theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />, 
          color: "text-indigo-400",
          value: theme === 'dark' ? 'Neural Dark' : 'Surface Light',
          onClick: toggleTheme,
          isToggle: true
        },
      ]
    },
    {
      title: "Device Protocol",
      items: [
        { label: "Wearable Connectivity", icon: <Smartphone className="w-4 h-4" />, color: "text-blue-400" },
        { label: "AI Core Adaption", icon: <Cpu className="w-4 h-4" />, color: "text-brand-primary" },
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-surface-bg pb-32 text-text-main">
      <div className="px-6 pt-12 pb-6 flex items-center gap-4">
        <button 
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-xl bg-surface-card border border-surface-border flex items-center justify-center text-text-muted hover:text-text-main transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold tracking-tight">System Config</h1>
      </div>

      <div className="px-6 space-y-8">
        {sections.map((section, idx) => (
          <div key={idx} className="space-y-4">
            <h3 className="text-[10px] font-bold text-text-muted uppercase tracking-[0.3em] ml-1">{section.title}</h3>
            <div className="slate-card flex flex-col">
              {section.items.map((item, i) => (
                <button 
                  key={i} 
                  onClick={item.onClick}
                  className={cn(
                    "flex items-center justify-between p-5 hover:bg-white/5 transition-all text-left group",
                    i !== section.items.length - 1 && "border-b border-surface-border"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className={cn("w-10 h-10 rounded-2xl bg-surface-card-deep flex items-center justify-center transition-transform group-hover:scale-110", item.color)}>
                      {item.icon}
                    </div>
                    <span className="text-base font-bold tracking-tight">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {item.value && <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{item.value}</span>}
                    {!item.isToggle && <ChevronLeft className="w-4 h-4 text-text-muted rotate-180" />}
                    {item.isToggle && (
                       <div className="w-12 h-6 rounded-full bg-surface-card-deep border border-surface-border relative p-1 transition-colors">
                          <motion.div 
                            animate={{ x: theme === 'dark' ? 0 : 24 }}
                            className="w-4 h-4 bg-brand-primary rounded-full shadow-[0_0_8px_rgba(0,163,255,0.5)]" 
                          />
                       </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className="space-y-4 pt-4">
          <button 
             onClick={() => navigate('/data-governance')}
             className="w-full slate-card p-6 flex items-center gap-6 group hover:border-brand-primary/20 transition-all"
          >
             <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary group-hover:scale-110 transition-transform">
               <ShieldAlert className="w-6 h-6" />
             </div>
             <div className="text-left">
               <p className="text-base font-bold tracking-tight">Data Governance</p>
               <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-0.5">Manage your physiological vault</p>
             </div>
          </button>

          <button 
            onClick={handleSignOut}
            className="w-full h-16 rounded-3xl bg-red-500/10 border border-red-500/20 flex items-center justify-center gap-3 text-red-500 font-bold hover:bg-red-500/20 transition-all active:scale-95 group"
          >
            <LogOut className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
            Terminate Neural Link
          </button>
        </div>

        <div className="text-center opacity-30 pt-10">
          <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-text-muted">Synapse Protocol v1.42.0-Alpha</span>
        </div>
      </div>
    </div>
  );
}
