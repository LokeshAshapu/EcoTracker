import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar,
  Leaf,
  Award,
  Target,
  Zap,
  Activity,
  Sparkles
} from 'lucide-react';

interface MonthlyStats {
  month: string;
  actions: number;
  points: number;
  co2_saved: number;
}

export function StatsPage() {
  const { user } = useAuth();
  const [monthlyStats, setMonthlyStats] = useState<MonthlyStats[]>([]);
  const [totalStats, setTotalStats] = useState({
    total_actions: 0,
    total_points: 0,
    total_co2_saved: 0,
    best_streak: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      // Fetch all actions
      const { data: actions } = await supabase
        .from('actions')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: true });

      // Fetch user profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();

      if (actions) {
        // Calculate monthly stats
        const monthlyData: { [key: string]: MonthlyStats } = {};
        
        actions.forEach(action => {
          const date = new Date(action.created_at);
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          const monthName = date.toLocaleString('default', { month: 'short', year: 'numeric' });
          
          if (!monthlyData[monthKey]) {
            monthlyData[monthKey] = {
              month: monthName,
              actions: 0,
              points: 0,
              co2_saved: 0
            };
          }
          
          monthlyData[monthKey].actions += 1;
          monthlyData[monthKey].points += action.points;
          monthlyData[monthKey].co2_saved += action.co2_saved;
        });

        setMonthlyStats(Object.values(monthlyData));
        
        // Calculate total stats
        const totals = actions.reduce(
          (acc, action) => ({
            total_actions: acc.total_actions + 1,
            total_points: acc.total_points + action.points,
            total_co2_saved: acc.total_co2_saved + action.co2_saved,
            best_streak: profile?.current_streak || 0
          }),
          { total_actions: 0, total_points: 0, total_co2_saved: 0, best_streak: 0 }
        );
        
        setTotalStats(totals);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-3 sm:p-4 md:p-6">
        <div className="animate-pulse space-y-6 sm:space-y-8">
          <div className="h-8 sm:h-10 md:h-12 bg-slate-200 rounded-xl sm:rounded-2xl"></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 sm:h-28 md:h-32 bg-slate-200 rounded-2xl sm:rounded-3xl"></div>
            ))}
          </div>
          <div className="h-64 sm:h-80 md:h-96 bg-slate-200 rounded-2xl sm:rounded-3xl"></div>
        </div>
      </div>
    );
  }

  const maxActions = Math.max(...monthlyStats.map(stat => stat.actions), 1);
  const maxPoints = Math.max(...monthlyStats.map(stat => stat.points), 1);

  return (
    <div className="max-w-6xl mx-auto p-3 sm:p-4 md:p-6 pt-4 sm:pt-6 md:pt-8">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 mb-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25">
            <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>
          <div className="text-center sm:text-left">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-800">Analytics Dashboard</h1>
            <p className="text-slate-600 text-sm sm:text-base md:text-lg">Track your environmental impact over time</p>
          </div>
        </div>
      </div>

      {/* Overall Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 md:gap-6 mb-6 sm:mb-8">
        <div className="group bg-gradient-to-br from-emerald-500 to-emerald-600 p-3 sm:p-4 md:p-6 rounded-2xl sm:rounded-3xl text-white hover:scale-105 transition-all duration-200 cursor-pointer shadow-lg shadow-emerald-500/25">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-white/20 backdrop-blur-sm rounded-xl sm:rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Target className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
            </div>
            <span className="text-emerald-100 text-xs sm:text-sm font-medium">Total Actions</span>
          </div>
          <div className="text-xl sm:text-2xl md:text-3xl font-bold mb-1">{totalStats.total_actions}</div>
          <div className="text-emerald-200 text-xs sm:text-sm">eco-friendly activities</div>
        </div>

        <div className="group bg-gradient-to-br from-blue-500 to-blue-600 p-3 sm:p-4 md:p-6 rounded-2xl sm:rounded-3xl text-white hover:scale-105 transition-all duration-200 cursor-pointer shadow-lg shadow-blue-500/25">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-white/20 backdrop-blur-sm rounded-xl sm:rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Zap className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
            </div>
            <span className="text-blue-100 text-xs sm:text-sm font-medium">Total Points</span>
          </div>
          <div className="text-xl sm:text-2xl md:text-3xl font-bold mb-1">{totalStats.total_points.toLocaleString()}</div>
          <div className="text-blue-200 text-xs sm:text-sm">sustainability score</div>
        </div>

        <div className="group bg-gradient-to-br from-green-500 to-green-600 p-3 sm:p-4 md:p-6 rounded-2xl sm:rounded-3xl text-white hover:scale-105 transition-all duration-200 cursor-pointer shadow-lg shadow-green-500/25">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-white/20 backdrop-blur-sm rounded-xl sm:rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Leaf className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
            </div>
            <span className="text-green-100 text-xs sm:text-sm font-medium">CO₂ Saved</span>
          </div>
          <div className="text-xl sm:text-2xl md:text-3xl font-bold mb-1">{totalStats.total_co2_saved.toFixed(1)}kg</div>
          <div className="text-green-200 text-xs sm:text-sm">carbon footprint reduced</div>
        </div>

        <div className="group bg-gradient-to-br from-orange-500 to-orange-600 p-3 sm:p-4 md:p-6 rounded-2xl sm:rounded-3xl text-white hover:scale-105 transition-all duration-200 cursor-pointer shadow-lg shadow-orange-500/25">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-white/20 backdrop-blur-sm rounded-xl sm:rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Award className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
            </div>
            <span className="text-orange-100 text-xs sm:text-sm font-medium">Best Streak</span>
          </div>
          <div className="text-xl sm:text-2xl md:text-3xl font-bold mb-1">{totalStats.best_streak}</div>
          <div className="text-orange-200 text-xs sm:text-sm">consecutive Logs</div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-6 sm:mb-8">
        {/* Monthly Actions Chart */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-500/10 border border-slate-200/50 p-4 sm:p-6 md:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0 mb-6 sm:mb-8">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
                <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-800">Monthly Actions</h3>
                <p className="text-slate-600 text-xs sm:text-sm">Your activity over time</p>
              </div>
            </div>
          </div>

          {monthlyStats.length > 0 ? (
            <div className="space-y-4">
              {monthlyStats.slice(-6).map((stat, index) => (
                <div key={index} className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-slate-700">{stat.month}</span>
                    <span className="text-sm text-slate-500 font-medium">{stat.actions} actions</span>
                  </div>
                  <div className="relative">
                    <div className="w-full bg-slate-200 rounded-full h-4">
                      <div
                        className="bg-gradient-to-r from-emerald-500 to-teal-500 h-4 rounded-full transition-all duration-1000 ease-out shadow-sm"
                        style={{ width: `${(stat.actions / maxActions) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600">
                    <span className="flex items-center space-x-1">
                      <Zap className="w-4 h-4 text-emerald-600" />
                      <span>+{stat.points} points</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Leaf className="w-4 h-4 text-green-600" />
                      <span>-{stat.co2_saved.toFixed(1)}kg CO₂</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">No data available yet. Start logging actions!</p>
            </div>
          )}
        </div>

        {/* Points Progress Chart */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-500/10 border border-slate-200/50 p-4 sm:p-6 md:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0 mb-6 sm:mb-8">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-800">Points Progress</h3>
                <p className="text-slate-600 text-xs sm:text-sm">Your scoring trends</p>
              </div>
            </div>
          </div>

          {monthlyStats.length > 0 ? (
            <div className="space-y-4">
              {monthlyStats.slice(-6).map((stat, index) => (
                <div key={index} className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-slate-700">{stat.month}</span>
                    <span className="text-sm text-slate-500 font-medium">{stat.points} points</span>
                  </div>
                  <div className="relative">
                    <div className="w-full bg-slate-200 rounded-full h-4">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-indigo-500 h-4 rounded-full transition-all duration-1000 ease-out shadow-sm"
                        style={{ width: `${(stat.points / maxPoints) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <BarChart3 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">No data available yet. Start logging actions!</p>
            </div>
          )}
        </div>
      </div>

      {/* Environmental Impact Summary */}
      <div className="bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 border border-emerald-200/50">
        <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 mb-6">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
            <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>
          <div className="text-center sm:text-left">
            <h3 className="text-xl sm:text-2xl font-bold text-slate-800">Environmental Impact</h3>
            <p className="text-slate-600 text-sm sm:text-base">Your contribution to a sustainable future</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
          <div className="bg-white/60 backdrop-blur-sm p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-emerald-200/50">
            <h4 className="font-bold text-slate-800 mb-3 flex items-center space-x-2">
              <Leaf className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
              <span className="text-sm sm:text-base">CO₂ Reduction</span>
            </h4>
            <p className="text-xl sm:text-2xl md:text-3xl font-bold text-emerald-600 mb-2">
              {totalStats.total_co2_saved.toFixed(1)} kg
            </p>
            <p className="text-xs sm:text-sm text-slate-600">
              Equivalent to driving {(totalStats.total_co2_saved * 4.4).toFixed(0)} fewer kilometers
            </p>
          </div>
          
          <div className="bg-white/60 backdrop-blur-sm p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-emerald-200/50">
            <h4 className="font-bold text-slate-800 mb-3 flex items-center space-x-2">
              <Target className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
              <span className="text-sm sm:text-base">Sustainability Level</span>
            </h4>
            <p className="text-xl sm:text-2xl md:text-3xl font-bold text-blue-600 mb-2">
              {totalStats.total_actions > 50 ? 'Expert' : 
               totalStats.total_actions > 20 ? 'Advanced' : 
               totalStats.total_actions > 5 ? 'Intermediate' : 'Beginner'}
            </p>
            <p className="text-xs sm:text-sm text-slate-600">Based on your action consistency</p>
          </div>
          
          <div className="bg-white/60 backdrop-blur-sm p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-emerald-200/50 sm:col-span-2 md:col-span-1">
            <h4 className="font-bold text-slate-800 mb-3 flex items-center space-x-2">
              <Award className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
              <span className="text-sm sm:text-base">Impact Score</span>
            </h4>
            <p className="text-xl sm:text-2xl md:text-3xl font-bold text-purple-600 mb-2">
              {Math.round((totalStats.total_points / Math.max(totalStats.total_actions, 1)) * 10) / 10}
            </p>
            <p className="text-xs sm:text-sm text-slate-600">Average points per action</p>
          </div>
        </div>
      </div>
    </div>
  );
}