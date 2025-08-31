import React, { useState, useEffect } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { LoginForm } from './components/auth/LoginForm';
import { SignupForm } from './components/auth/SignupForm';
import { Dashboard } from './components/Dashboard';
import { StatsPage } from './components/StatsPage';
import { Leaderboard } from './components/Leaderboard';
import { ProfilePage } from './components/ProfilePage';
import { Navigation } from './components/Navigation';
import { useAuth } from './hooks/useAuth';
import { Leaf, Sparkles } from 'lucide-react';

// Check if Supabase is properly configured
const isSupabaseConfigured = () => {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
  
  return supabaseUrl && supabaseAnonKey && 
         supabaseUrl !== 'your_supabase_url_here' && 
         supabaseAnonKey !== 'your_supabase_anon_key_here' &&
         supabaseUrl.startsWith('https://') &&
         supabaseAnonKey.startsWith('eyJ');
};

function AppContent() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  console.log('AppContent: Render', { user: !!user, loading });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/30 to-teal-50/50 flex items-center justify-center relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-400/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-teal-400/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        
        <div className="relative z-10 flex flex-col items-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-emerald-500/25">
              <Leaf className="w-10 h-10 text-white animate-pulse" />
            </div>
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-white" />
            </div>
          </div>
          
          <div className="text-center space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full animate-pulse"></div>
              <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                EcoTracker
              </span>
              <div className="w-8 h-1 bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full animate-pulse"></div>
            </div>
            <p className="text-slate-600 font-medium">Initializing your green journey...</p>
          </div>
          
          <div className="flex space-x-2">
            <div className="w-3 h-3 bg-emerald-500 rounded-full animate-bounce"></div>
            <div className="w-3 h-3 bg-emerald-500 rounded-full animate-bounce delay-100"></div>
            <div className="w-3 h-3 bg-emerald-500 rounded-full animate-bounce delay-200"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/30 to-teal-50/50 relative overflow-hidden">
        {/* Configuration Notice - Only show if Supabase is not configured */}
        {!isSupabaseConfigured() && (
          <div className="fixed top-4 left-4 right-4 z-50">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 shadow-lg">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                  <span className="text-yellow-800 text-sm font-bold">!</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-yellow-800">Configuration Required</h3>
                  <p className="text-yellow-700 text-sm">
                    To use this app, you need to configure your Supabase credentials in the .env file. 
                    See the console for details.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Sophisticated background pattern */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.1),transparent_50%)]"></div>
          <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(45deg,transparent_49%,rgba(16,185,129,0.03)_50%,transparent_51%)] bg-[length:20px_20px]"></div>
        </div>
        
        <div className="relative z-10 container mx-auto px-4 py-12">
          {/* Premium header section */}
          <div className="text-center mb-12 space-y-8">
            <div className="inline-flex items-center space-x-4 bg-white/80 backdrop-blur-sm px-8 py-4 rounded-3xl shadow-xl shadow-emerald-500/10 border border-emerald-100/50">
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Leaf className="w-8 h-8 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center animate-pulse">
                  <Sparkles className="w-2.5 h-2.5 text-white" />
                </div>
              </div>
              <div className="text-left">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 bg-clip-text text-transparent">
                  EcoTracker
                </h1>
                <p className="text-slate-600 font-medium">Climate Action Platform</p>
              </div>
            </div>
            
            <div className="max-w-2xl mx-auto space-y-6">
              <h2 className="text-4xl md:text-5xl font-bold text-slate-800 leading-tight">
                Transform Your Daily Habits Into
                <span className="block bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  Climate Action
                </span>
              </h2>
              <p className="text-xl text-slate-600 leading-relaxed">
                Join thousands of eco-warriors tracking their environmental impact, 
                building sustainable habits, and creating a greener future together.
              </p>
            </div>

            {/* Feature highlights */}
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-12">
              {[
                { icon: "🎯", title: "Smart Tracking", desc: "Log eco-actions with intelligent impact calculations" },
                { icon: "🏆", title: "Gamification", desc: "Earn points, badges, and climb the leaderboard" },
                { icon: "📊", title: "Impact Insights", desc: "Visualize your environmental contribution" }
              ].map((feature, index) => (
                <div key={index} className="bg-white/60 backdrop-blur-sm p-6 rounded-2xl border border-emerald-100/50 hover:bg-white/80 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-emerald-500/10">
                  <div className="text-3xl mb-3">{feature.icon}</div>
                  <h3 className="font-bold text-slate-800 mb-2">{feature.title}</h3>
                  <p className="text-slate-600 text-sm">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="max-w-md mx-auto">
            {authMode === 'login' ? (
              <LoginForm onSwitchToSignup={() => setAuthMode('signup')} />
            ) : (
              <SignupForm onSwitchToLogin={() => setAuthMode('login')} />
            )}
          </div>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'stats':
        return <StatsPage />;
      case 'leaderboard':
        return <Leaderboard />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/20 to-teal-50/30 pb-20 lg:pb-0">
      <Navigation currentPage={currentPage} onPageChange={setCurrentPage} />
      <div>
        {renderPage()}
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;