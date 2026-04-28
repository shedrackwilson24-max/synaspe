import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Shield, 
  Download, 
  Share2, 
  Trash2, 
  ChevronLeft, 
  Lock, 
  EyeOff, 
  Database 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';

export default function DataControlScreen() {
  const navigate = useNavigate();
  const [isSharing, setIsSharing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = () => {
    setIsDownloading(true);
    setTimeout(() => {
      setIsDownloading(false);
      // alert replaced with a status check as per iframe guidelines if needed, but for now kept for simplicity if allowed or replaced with UI
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-surface-bg pb-12 text-text-main">
      {/* Header */}
      <div className="px-6 pt-12 pb-6 flex items-center gap-4">
        <button 
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-xl bg-surface-card border border-surface-border flex items-center justify-center text-text-muted hover:text-text-main transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold tracking-tight">Data Governance</h1>
      </div>

      <div className="px-6 space-y-6">
        {/* Identity Shield */}
        <div className="p-6 bg-brand-primary rounded-[32px] text-white flex items-center gap-4 shadow-xl shadow-brand-primary/10">
          <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center">
            <Shield className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-black text-xl italic uppercase tracking-tight">Vault Secured</h3>
            <p className="text-[10px] font-bold opacity-60 uppercase">AES-256 Neural Encryption Enabled</p>
          </div>
        </div>

        {/* Data Options */}
        <div className="space-y-3">
          <h4 className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1">Privacy Controls</h4>
          
          <div className="slate-card p-5 space-y-4 border-surface-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-surface-card-deep rounded-xl flex items-center justify-center text-brand-primary">
                  <Share2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold">Anonymous Research</p>
                  <p className="text-[10px] text-text-muted">Share de-identified telemetry</p>
                </div>
              </div>
              <button 
                onClick={() => setIsSharing(!isSharing)}
                className={cn(
                  "w-12 h-6 rounded-full p-1 transition-colors",
                  isSharing ? "bg-brand-primary" : "bg-surface-card-deep border border-surface-border"
                )}
              >
                <div className={cn(
                  "w-4 h-4 rounded-full bg-white transition-transform",
                  isSharing ? "translate-x-6" : "translate-x-0"
                )} />
              </button>
            </div>

            <div className="h-[1px] bg-surface-border" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-surface-card-deep rounded-xl flex items-center justify-center text-text-muted">
                  <EyeOff className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold">Stealth Mode</p>
                  <p className="text-[10px] text-text-muted">Hide profile from network</p>
                </div>
              </div>
              <Lock className="w-5 h-5 text-text-muted opacity-30" />
            </div>
          </div>
        </div>

        {/* Storage Management */}
        <div className="space-y-3">
          <h4 className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1">Storage & Portability</h4>
          
          <div className="space-y-3">
            <button 
              onClick={handleDownload}
              disabled={isDownloading}
              className="w-full slate-card p-5 flex items-center gap-4 active:scale-[0.98] transition-all hover:border-brand-primary/30 border-surface-border"
            >
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center",
                isDownloading ? "bg-brand-primary text-white animate-pulse" : "bg-surface-card-deep text-text-muted"
              )}>
                <Download className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold">Export Bio-History</p>
                <p className="text-[10px] text-text-muted">Download complete E2EE data packet</p>
              </div>
            </button>

            <button className="w-full slate-card p-5 flex items-center gap-4 active:scale-[0.98] transition-all border-red-500/20 hover:border-red-500/50">
              <div className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center text-red-500">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-red-500">Purge Ecosystem Data</p>
                <p className="text-[10px] text-text-muted">Irreversible deletion of all signals</p>
              </div>
            </button>
          </div>
        </div>

        {/* Status */}
        <div className="slate-card p-6 flex items-center gap-4 border-dashed border-surface-border">
          <Database className="w-6 h-6 text-text-muted opacity-40" />
          <div className="flex-1">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Vault Capacity</span>
              <span className="text-[10px] font-bold text-text-main">4.2 MB / 100 MB</span>
            </div>
            <div className="w-full h-1 bg-surface-card-deep rounded-full overflow-hidden">
              <div className="w-[4%] h-full bg-brand-primary" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
