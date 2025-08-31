import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import { AddActionModal } from './AddActionModal';
import { ChatBot } from './ChatBot';
import { 
  Plus, 
  Leaf, 
  Zap, 
  Target, 
  TrendingUp,
  Award,
  Calendar,
  Flame,
  Sparkles,
  ChevronRight,
  Activity
} from 'lucide-react';

interface UserStats {
  total_points: number;
  current_streak: number;
  total_co2_saved: number;
  weekly_actions: number;
}

interface UserProfile {
  full_name: string;
  email: string;
}

export function Dashboard() {
  const { user } = useAuth();
  const [showAddModal, setShowAddModal] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<UserStats>({
    total_points: 0,
    current_streak: 0,
    total_co2_saved: 0,
    weekly_actions: 0
  });
  const [recentActions, setRecentActions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchUserStats();
      fetchRecentActions();
      fetchUserProfile();
    }
  }, [user]);

  const fetchUserProfile = async () => {
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, email')
        .eq('id', user?.id)
        .single();

      if (profile) {
        setUserProfile(profile);
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  const fetchUserStats = async () => {
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();

      if (profile) {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        
        const { count } = await supabase
          .from('actions')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user?.id)
          .gte('created_at', weekAgo.toISOString());

        setStats({
          total_points: profile.total_points || 0,
          current_streak: profile.current_streak || 0,
          total_co2_saved: profile.total_co2_saved || 0,
          weekly_actions: count || 0
        });
      }
    } catch (error) {
      console.error('Error fetching user stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentActions = async () => {
    try {
      const { data } = await supabase
        .from('actions')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(5);

      setRecentActions(data || []);
    } catch (error) {
      console.error('Error fetching recent actions:', error);
    }
  };

  const handleActionAdded = () => {
    fetchUserStats();
    fetchRecentActions();
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="animate-pulse space-y-8">
          <div className="h-12 bg-slate-200 rounded-2xl"></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-slate-200 rounded-3xl"></div>
            ))}
          </div>
          <div className="h-64 bg-slate-200 rounded-3xl"></div>
        </div>
      </div>
    );
  }

  const getGreeting = () => {
    const hour = new Date().getHours();
    const name = userProfile?.full_name ? `, ${userProfile.full_name.split(' ')[0]}` : '';
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getPersonalizedGreeting = () => {
    const greeting = getGreeting();
    const name = userProfile?.full_name ? `, ${userProfile.full_name.split(' ')[0]}` : '';
    return `${greeting}${name}!`;
  };

  const getMotivationalMessage = () => {
    if (stats.current_streak >= 7) return "You're on fire! 🔥";
    if (stats.total_points >= 100) return "Eco champion! 🏆";
    if (stats.weekly_actions >= 5) return "Great momentum! 💪";
    return "Ready to make an impact? 🌱";
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 pt-6 sm:pt-8">
      {/* Hero Welcome Section */}
      <div className="relative bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 rounded-2xl sm:rounded-3xl p-6 sm:p-8 mb-6 sm:mb-8 overflow-hidden">
        {/* Background decorations */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-2xl"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between">
          <div className="space-y-3 sm:space-y-4 mb-6 md:mb-0 w-full md:w-auto">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white leading-tight">
                  {getPersonalizedGreeting()}
                </h1>
                <p className="text-emerald-100 text-base sm:text-lg font-medium">{getMotivationalMessage()}</p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-6 text-white/90">
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5" />
                <span className="font-medium text-sm sm:text-base">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Activity className="w-5 h-5" />
                <span className="font-medium text-sm sm:text-base">{stats.weekly_actions} actions this week</span>
              </div>
            </div>
          </div>
          
          <button
            onClick={() => setShowAddModal(true)}
            className="group bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-2xl font-semibold transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl w-full md:w-auto"
          >
            <div className="flex items-center space-x-3">
              <Plus className="w-6 h-6 group-hover:rotate-90 transition-transform duration-200" />
              <span className="text-sm sm:text-base">Log Action</span>
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
        <div className="group bg-gradient-to-br from-emerald-500 to-emerald-600 p-4 sm:p-6 rounded-2xl sm:rounded-3xl text-white hover:scale-105 transition-all duration-200 cursor-pointer shadow-lg shadow-emerald-500/25">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Zap className="w-6 h-6" />
            </div>
            <span className="text-emerald-100 text-xs sm:text-sm font-medium text-right">Total Points</span>
          </div>
          <div className="text-xl sm:text-3xl font-bold mb-1">{stats.total_points.toLocaleString()}</div>
          <div className="text-emerald-200 text-xs sm:text-sm">+{Math.floor(stats.total_points * 0.1)} this week</div>
        </div>

        <div className="group bg-gradient-to-br from-orange-500 to-red-500 p-4 sm:p-6 rounded-2xl sm:rounded-3xl text-white hover:scale-105 transition-all duration-200 cursor-pointer shadow-lg shadow-orange-500/25">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Flame className="w-6 h-6" />
            </div>
            <span className="text-orange-100 text-xs sm:text-sm font-medium text-right">Current Streak</span>
          </div>
          <div className="text-xl sm:text-3xl font-bold mb-1">{stats.current_streak}</div>
          <div className="text-orange-200 text-xs sm:text-sm">Logs in a row</div>
        </div>

        <div className="group bg-gradient-to-br from-blue-500 to-indigo-600 p-4 sm:p-6 rounded-2xl sm:rounded-3xl text-white hover:scale-105 transition-all duration-200 cursor-pointer shadow-lg shadow-blue-500/25">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Leaf className="w-6 h-6" />
            </div>
            <span className="text-blue-100 text-xs sm:text-sm font-medium text-right">CO₂ Saved</span>
          </div>
          <div className="text-xl sm:text-3xl font-bold mb-1">{stats.total_co2_saved.toFixed(1)}kg</div>
          <div className="text-blue-200 text-xs sm:text-sm">environmental impact</div>
        </div>

        <div className="group bg-gradient-to-br from-purple-500 to-pink-600 p-4 sm:p-6 rounded-2xl sm:rounded-3xl text-white hover:scale-105 transition-all duration-200 cursor-pointer shadow-lg shadow-purple-500/25">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Target className="w-6 h-6" />
            </div>
            <span className="text-purple-100 text-xs sm:text-sm font-medium text-right">This Week</span>
          </div>
          <div className="text-xl sm:text-3xl font-bold mb-1">{stats.weekly_actions}</div>
          <div className="text-purple-200 text-xs sm:text-sm">green actions</div>
        </div>
      </div>

      {/* Recent Actions */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-500/10 border border-slate-200/50 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 sm:mb-8 space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800">Recent Actions</h2>
              <p className="text-slate-600 text-sm sm:text-base">Your latest environmental contributions</p>
            </div>
          </div>
          
          <button
            onClick={() => setShowAddModal(true)}
            className="group bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-2xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg shadow-emerald-500/25 w-full sm:w-auto"
          >
            <div className="flex items-center space-x-2 justify-center">
              <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-200" />
              <span className="text-sm sm:text-base">Add Action</span>
            </div>
          </button>
        </div>

        {recentActions.length > 0 ? (
          <div className="space-y-4">
            {recentActions.map((action, index) => (
              <div key={action.id} className="group flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-6 p-4 sm:p-6 bg-slate-50/50 hover:bg-slate-100/50 rounded-2xl transition-all duration-200 hover:scale-[1.02]">
                <div className="relative">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
                    <Award className="w-7 h-7 text-white" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-xs font-bold text-white">
                    {index + 1}
                  </div>
                </div>
                
                <div className="flex-1 w-full sm:w-auto">
                  <h3 className="font-bold text-slate-800 text-base sm:text-lg mb-1">{action.action_type}</h3>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-1 sm:space-y-0 sm:space-x-4 text-sm text-slate-600">
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(action.created_at).toLocaleDateString()}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Zap className="w-4 h-4 text-emerald-600" />
                      <span className="font-semibold text-emerald-600">+{action.points} points</span>
                    </span>
                  </div>
                </div>
                
                <div className="text-left sm:text-right w-full sm:w-auto">
                  <div className="text-xl sm:text-2xl font-bold text-emerald-600 mb-1">
                    -{action.co2_saved}kg
                  </div>
                  <div className="text-xs sm:text-sm text-slate-500">CO₂ saved</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Leaf className="w-12 h-12 text-slate-400" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-600 mb-2">No actions logged yet</h3>
            <p className="text-slate-500 mb-6 text-sm sm:text-base">Start your green journey by logging your first eco-friendly action!</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-2xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg shadow-emerald-500/25"
            >
              Log Your First Action
            </button>
          </div>
        )}
      </div>

      {/* Add Action Modal */}
      {showAddModal && (
        <AddActionModal
          onClose={() => setShowAddModal(false)}
          onActionAdded={handleActionAdded}
        />
      )}

      {/* AI Chatbot */}
      <ChatBot />
    </div>
  );
}