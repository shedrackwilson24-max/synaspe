import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Zap, Mail, Lock, AlertCircle, Loader2, UserPlus, Chrome } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signInWithPopup
} from 'firebase/auth';
import Logo from './Logo';

export default function AuthScreen() {
  const [loading, setLoading] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const validate = () => {
    if (!email.includes('@')) {
      setError('Invalid neural ID format (email).');
      return false;
    }
    if (password.length < 6) {
      setError('Neural key must be at least 6 characters.');
      return false;
    }
    return true;
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/popup-blocked') {
        setError('Neural uplink blocked by browser. Please allow popups and try again.');
      } else if (err.code === 'auth/operation-not-allowed') {
        setError('Google login protocol is DISABLED in your Firebase Console.');
      } else {
        setError('Google sync failed. Try standard ID.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validate()) return;

    setLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      console.error(err);
      switch (err.code) {
        case 'auth/invalid-credential':
          setError('Credential rejection. Verify ID and Key.');
          break;
        case 'auth/user-not-found':
          setError('Profile not detected in registry.');
          break;
        case 'auth/wrong-password':
          setError('Neural key mismatch. Access denied.');
          break;
        case 'auth/email-already-in-use':
          setError('ID already registered. Try logging in instead.');
          setIsLogin(true);
          break;
        case 'auth/operation-not-allowed':
          setError('Email/Password login is DISABLED in your Firebase Console. Go to: Authentication > Sign-in method and enable it.');
          break;
        case 'auth/popup-blocked':
          setError('Neural uplink blocked by browser. Please allow popups and try again.');
          break;
        case 'auth/weak-password':
          setError('Neural key too weak. Use 6+ characters.');
          break;
        default:
          setError(err.message || 'Synapse link failed. Try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-bg flex flex-col items-center justify-center p-8 overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-40">
        <div className="absolute -top-[20%] -left-[20%] w-[80%] h-[80%] bg-brand-primary/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute -bottom-[20%] -right-[20%] w-[80%] h-[80%] bg-brand-secondary/10 blur-[120px] rounded-full animate-pulse" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm relative z-10"
      >
        <div className="text-center mb-12">
          <Logo size="lg" className="justify-center mb-12" showText={false} />
          <h1 className="text-4xl font-bold tracking-tighter text-text-main">
            {isLogin ? 'Access Protocol' : 'Initialize Profile'}
          </h1>
          <p className="text-text-muted text-lg mt-2 opacity-80 italic">
            {isLogin ? 'Synchronize your biometrics.' : 'Registry open for new recruits.'}
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          <div className="relative group">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted group-focus-within:text-brand-primary transition-colors" />
            <input 
              type="email" 
              placeholder="Neural ID (Email)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-16 bg-surface-card border border-surface-border rounded-2xl pl-12 pr-4 text-text-main placeholder:text-text-muted outline-none focus:border-brand-primary transition-all"
              required
            />
          </div>

          <div className="relative group">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted group-focus-within:text-brand-primary transition-colors" />
            <input 
              type="password" 
              placeholder="Neural Key (Password)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-16 bg-surface-card border border-surface-border rounded-2xl pl-12 pr-4 text-text-main placeholder:text-text-muted outline-none focus:border-brand-primary transition-all"
              required
            />
          </div>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 text-red-500 text-[10px] font-bold uppercase tracking-widest pl-2"
              >
                <AlertCircle className="w-3 h-3" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <button 
            type="submit"
            disabled={loading}
            className="w-full h-18 brand-button-primary flex items-center justify-center gap-3 relative group overflow-hidden mt-6"
          >
            {loading ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              <>
                {isLogin ? <ShieldCheck className="w-6 h-6" /> : <UserPlus className="w-6 h-6" />}
                <span className="text-lg font-bold uppercase tracking-wider">
                  {isLogin ? 'Authenticate' : 'Establish Link'}
                </span>
              </>
            )}
          </button>

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-surface-border opacity-50"></div>
            </div>
            <div className="relative flex justify-center text-[10px] items-center">
              <span className="px-3 bg-[#0a0a0b] text-text-muted font-bold uppercase tracking-[0.2em]">Secondary Protocol</span>
            </div>
          </div>

          <button 
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full h-16 bg-surface-card border border-surface-border rounded-2xl flex items-center justify-center gap-3 hover:border-brand-primary transition-all group"
          >
            <Chrome className="w-5 h-5 text-text-muted group-hover:text-brand-primary transition-colors" />
            <span className="text-sm font-bold uppercase tracking-widest text-text-main group-hover:text-brand-primary transition-colors">Sign in with Google</span>
          </button>

          <div className="text-center pt-4">
            <button 
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
              }}
              className="text-text-muted hover:text-brand-primary text-[10px] font-bold uppercase tracking-widest transition-colors"
            >
              {isLogin ? "Need a neural profile? Register" : "Existing account? Login"}
            </button>
          </div>
        </form>

        <div className="pt-12 text-center opacity-40">
          <div className="flex items-center justify-center gap-2 text-text-muted">
            <Zap className="w-3 h-3" />
            <span className="text-[10px] font-bold uppercase tracking-[0.3em]">
              Synapse Secure Relay v1.8
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
