import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  User, 
  Mail, 
  Calendar, 
  Target, 
  MapPin, 
  Award,
  Edit3,
  Camera,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile } from '../lib/types';
import { cn } from '../lib/utils';

interface Props {
  profile: UserProfile;
}

export default function ProfileScreen({ profile }: Props) {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (limit to 1MB for base64 storage in firestore for simplicity in this demo)
    if (file.size > 1024 * 1024) {
      alert("Please select an image smaller than 1MB for optimized synchronization.");
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      try {
        const userRef = doc(db, 'users', profile.userId);
        await updateDoc(userRef, {
          photoURL: base64String
        });
        setUploading(false);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } catch (error) {
        console.error("Error updating profile picture:", error);
        setUploading(false);
        alert("Neural uplink failed. Please try again.");
      }
    };
    reader.readAsDataURL(file);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-surface-bg pb-12 text-text-main">
      <div className="px-6 pt-12 pb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-xl bg-surface-card border border-surface-border flex items-center justify-center text-text-muted hover:text-text-main transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold tracking-tight">Athlete Profile</h1>
        </div>
        <button className="w-10 h-10 rounded-xl bg-brand-primary text-slate-950 flex items-center justify-center">
          <Edit3 className="w-5 h-5" />
        </button>
      </div>

      <div className="px-6 space-y-8">
        <div className="flex flex-col items-center gap-4 py-6">
          <div className="relative group">
            <div className={cn(
              "w-32 h-32 rounded-full p-1 transition-all duration-500",
              uploading ? "bg-brand-primary animate-spin" : "bg-linear-to-tr from-brand-primary to-brand-secondary"
            )}>
              <div className="w-full h-full rounded-full bg-surface-bg overflow-hidden p-1 relative">
                <img 
                  src={profile.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.userId}`} 
                  alt="Avatar" 
                  className={cn("w-full h-full object-cover rounded-full bg-surface-card transition-opacity", uploading ? "opacity-50" : "opacity-100")}
                  referrerPolicy="no-referrer"
                />
                {uploading && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-brand-primary animate-spin" />
                  </div>
                )}
              </div>
            </div>
            
            <button 
              onClick={triggerFileInput}
              disabled={uploading}
              className="absolute bottom-0 right-0 w-10 h-10 rounded-2xl bg-surface-card border border-surface-border flex items-center justify-center text-brand-primary shadow-xl hover:scale-110 active:scale-95 transition-all group-hover:bg-brand-primary group-hover:text-slate-950"
            >
              <Camera className="w-5 h-5" />
            </button>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileChange}
            />
          </div>

          <AnimatePresence>
            {showSuccess && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2 text-brand-secondary text-[10px] font-bold uppercase tracking-widest"
              >
                <CheckCircle2 className="w-3 h-3" />
                Neural ID Updated
              </motion.div>
            )}
          </AnimatePresence>

          <div className="text-center">
            <h2 className="text-3xl font-black italic tracking-tighter text-text-main uppercase">{profile.name}</h2>
            <p className="text-brand-primary font-bold text-xs uppercase tracking-[0.2em] mt-1">Tier 1 Elite Athlete</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="slate-card p-5 space-y-1 border-surface-border">
            <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest">Base Age</p>
            <p className="text-xl font-bold">{profile.age} <span className="text-xs text-text-muted font-normal uppercase tracking-widest ml-1">Years</span></p>
          </div>
          <div className="slate-card p-5 space-y-1 border-surface-border">
            <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest">Primary Objective</p>
            <p className="text-xl font-bold text-brand-primary">{profile.fitnessGoal}</p>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest ml-1">Personal Metadata</h3>
          <div className="slate-card divide-y divide-surface-border overflow-hidden border-surface-border">
            <div className="p-5 flex items-center gap-4">
              <User className="w-5 h-5 text-text-muted" />
              <div>
                <p className="text-xs font-bold">Verification ID</p>
                <p className="text-[10px] text-text-muted font-mono tracking-tighter opacity-60">SYN-{profile.userId.slice(0, 8).toUpperCase()}</p>
              </div>
            </div>
            <div className="p-5 flex items-center gap-4">
              <Calendar className="w-5 h-5 text-text-muted" />
              <div>
                <p className="text-xs font-bold">Registration Date</p>
                <p className="text-[10px] text-text-muted">April 2026</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 bg-surface-card-deep rounded-[32px] border border-surface-border flex items-center gap-6">
          <div className="flex-1 text-center">
             <p className="text-2xl font-black italic text-brand-primary">1,240</p>
             <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mt-0.5">Total XP</p>
          </div>
          <div className="w-[1px] h-10 bg-surface-border" />
          <div className="flex-1 text-center">
             <p className="text-2xl font-black italic text-brand-primary">84%</p>
             <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mt-0.5">Vitality</p>
          </div>
        </div>
      </div>
    </div>
  );
}
