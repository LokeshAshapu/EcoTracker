import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { 
  Home, 
  BarChart3, 
  Trophy, 
  User, 
  Leaf,
  LogOut,
  Sparkles
} from 'lucide-react';

interface NavigationProps {
  currentPage: string;
  onPageChange: (page: string) => void;
}

export function Navigation({ currentPage, onPageChange }: NavigationProps) {
  const { signOut } = useAuth();

  const navItems = [
    { id: 'dashboard', icon: Home, label: 'Dashboard', color: 'from-emerald-500 to-teal-500' },
    { id: 'stats', icon: BarChart3, label: 'Analytics', color: 'from-blue-500 to-indigo-500' },
    { id: 'leaderboard', icon: Trophy, label: 'Leaderboard', color: 'from-yellow-500 to-orange-500' },
    { id: 'profile', icon: User, label: 'Profile', color: 'from-purple-500 to-pink-500' },
  ];

  return (
    <>
      {/* Desktop Header */}
      <header className="hidden lg:block bg-white/80 backdrop-blur-xl shadow-sm border-b border-emerald-100/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
                  <Leaf className="w-6 h-6 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                  <Sparkles className="w-2 h-2 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  EcoTracker
                </h1>
                <p className="text-xs text-slate-500 font-medium">Climate Action Platform</p>
              </div>
            </div>
            
            <nav className="flex space-x-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onPageChange(item.id)}
                    className={`group relative flex items-center space-x-3 px-4 py-3 rounded-2xl transition-all duration-200 ${
                      isActive
                        ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/10 text-emerald-700 shadow-lg shadow-emerald-500/10'
                        : 'text-slate-600 hover:text-emerald-600 hover:bg-emerald-50/50'
                    }`}
                  >
                    <div className={`p-2 rounded-xl transition-all duration-200 ${
                      isActive 
                        ? `bg-gradient-to-r ${item.color} shadow-lg` 
                        : 'bg-slate-100 group-hover:bg-emerald-100'
                    }`}>
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-600 group-hover:text-emerald-600'}`} />
                    </div>
                    <span className="font-semibold text-sm">{item.label}</span>
                    {isActive && (
                      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"></div>
                    )}
                  </button>
                );
              })}
            </nav>

            <button
              onClick={signOut}
              className="group flex items-center space-x-2 px-4 py-3 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all duration-200"
            >
              <div className="p-2 bg-slate-100 group-hover:bg-red-100 rounded-xl transition-all duration-200">
                <LogOut className="w-4 h-4" />
              </div>
              <span className="font-semibold text-sm">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-emerald-100/50 z-40 safe-area-pb">
        <div className="flex justify-around items-center py-2 px-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id)}
                className={`group flex flex-col items-center space-y-1 py-3 px-4 rounded-2xl transition-all duration-200 ${
                  isActive
                    ? 'text-emerald-600 bg-emerald-50'
                    : 'text-slate-500 hover:text-emerald-600'
                }`}
              >
                <div className={`p-2 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? `bg-gradient-to-r ${item.color} shadow-lg` 
                    : 'bg-transparent group-hover:bg-emerald-100'
                }`}>
                  <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${isActive ? 'text-white' : 'text-current'}`} />
                </div>
                <span className="text-xs font-semibold hidden sm:block">{item.label}</span>
                {isActive && (
                  <div className="w-1 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"></div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}