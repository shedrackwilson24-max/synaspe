import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { UserProfile } from './lib/types';

// Screens (to be implemented)
import OnboardingScreen from './components/OnboardingScreen';
import AuthScreen from './components/AuthScreen';
import ProfileSetupScreen from './components/ProfileSetupScreen';
import DashboardScreen from './components/DashboardScreen';

import DataControlScreen from './components/DataControlScreen';
import SettingsScreen from './components/SettingsScreen';
import ProfileScreen from './components/ProfileScreen';
import ActivityScreen from './components/ActivityScreen';
import HistoryScreen from './components/HistoryScreen';

import Logo from './components/Logo';

import { ThemeProvider } from './lib/ThemeContext';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    let profileUnsub: (() => void) | null = null;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        // Real-time listener for profile
        profileUnsub = onSnapshot(doc(db, 'users', firebaseUser.uid), (docSnap) => {
          if (docSnap.exists()) {
            setProfile(docSnap.data() as UserProfile);
          }
          setLoading(false);
        }, (error) => {
          console.error("Error listening to profile:", {
            code: (error as any).code,
            message: error.message,
            uid: firebaseUser.uid,
            path: `users/${firebaseUser.uid}`
          });
          setLoading(false);
        });
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribe();
      if (profileUnsub) profileUnsub();
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-bg flex items-center justify-center">
        <Logo size="lg" showText={false} className="animate-pulse" />
      </div>
    );
  }

  const isLoggedIn = user || isDemo;

  return (
    <ThemeProvider>
      <Router>
        <div className="max-w-md mx-auto min-h-screen relative overflow-hidden shadow-2xl shadow-black/50">
          <Routes>
            {/* Public routes */}
            <Route path="/onboarding" element={!isLoggedIn ? <OnboardingScreen /> : <Navigate to="/profile-setup" />} />
            <Route path="/auth" element={!isLoggedIn ? <AuthScreen /> : <Navigate to="/profile-setup" />} />
            
            {/* Protected routes */}
            <Route 
              path="/profile-setup" 
              element={
                isLoggedIn ? (
                  (profile?.onboardingCompleted || isDemo) ? <Navigate to="/dashboard" /> : <ProfileSetupScreen onComplete={(p) => setProfile(p)} />
                ) : (
                  <Navigate to="/onboarding" />
                )
              } 
            />
            <Route 
              path="/dashboard" 
              element={
                isLoggedIn ? (
                  <DashboardScreen profile={profile || { 
                    userId: 'demo', 
                    name: 'Demo Athlete', 
                    age: 28, 
                    fitnessGoal: 'Build Muscle', 
                    onboardingCompleted: true 
                  }} />
                ) : (
                  <Navigate to="/onboarding" />
                )
              } 
            />

            <Route 
              path="/data-governance" 
              element={
                isLoggedIn ? (
                  <DataControlScreen />
                ) : (
                  <Navigate to="/onboarding" />
                )
              } 
            />

            <Route 
              path="/settings" 
              element={
                isLoggedIn ? (
                  <SettingsScreen />
                ) : (
                  <Navigate to="/onboarding" />
                )
              } 
            />

            <Route 
              path="/profile" 
              element={
                isLoggedIn ? (
                  <ProfileScreen profile={profile || { 
                    userId: 'demo', 
                    name: 'Demo Athlete', 
                    age: 28, 
                    fitnessGoal: 'Build Muscle', 
                    onboardingCompleted: true 
                  }} />
                ) : (
                  <Navigate to="/onboarding" />
                )
              } 
            />

            <Route 
              path="/activity" 
              element={
                isLoggedIn ? (
                  <ActivityScreen />
                ) : (
                  <Navigate to="/onboarding" />
                )
              } 
            />

            <Route 
              path="/history" 
              element={
                isLoggedIn ? (
                  <HistoryScreen />
                ) : (
                  <Navigate to="/onboarding" />
                )
              } 
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to={isLoggedIn ? (profile?.onboardingCompleted ? "/dashboard" : "/profile-setup") : "/onboarding"} />} />
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  );
}
