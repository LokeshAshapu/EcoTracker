import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import { Trophy, Medal, Award, Crown, Zap, Leaf, Sparkles, TrendingUp } from 'lucide-react';

interface LeaderboardEntry {
  id: string;
  full_name: string;
  total_points: number;
  total_co2_saved: number;
  current_streak: number;
  rank: number;
}

export function Leaderboard() {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [userRank, setUserRank] = useState<LeaderboardEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'points' | 'co2' | 'streak'>('points');

  useEffect(() => {
    fetchLeaderboard();
  }, [activeTab]);

  const fetchLeaderboard = async () => {
    try {
      let orderField = 'total_points';
      if (activeTab === 'co2') orderField = 'total_co2_saved';
      if (activeTab === 'streak') orderField = 'current_streak';

      console.log('Fetching leaderboard data...');
      
      // Try to fetch all profiles for leaderboard (this might fail due to RLS)
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, total_points, total_co2_saved, current_streak')
        .order(orderField, { ascending: false })
        .limit(50);

      if (error) {
        console.error('Supabase error fetching leaderboard:', error);
        return;
      }

      console.log('Raw leaderboard data:', data);
      console.log('Number of profiles found:', data?.length || 0);

      if (data && data.length > 0) {
        const leaderboardData = data.map((entry, index) => ({
          ...entry,
          rank: index + 1
        }));

        console.log('Processed leaderboard data:', leaderboardData);
        setLeaderboard(leaderboardData);
        
        // Find current user's rank
        const userEntry = leaderboardData.find(entry => entry.id === user?.id);
        setUserRank(userEntry || null);
        console.log('Current user rank:', userEntry);
      } else {
        console.log('No leaderboard data found');
        setLeaderboard([]);
        setUserRank(null);
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-7 h-7 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-slate-400" />;
    if (rank === 3) return <Award className="w-6 h-6 text-orange-500" />;
    return <Trophy className="w-5 h-5 text-emerald-500" />;
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return 'bg-gradient-to-r from-yellow-400 to-yellow-500 shadow-lg shadow-yellow-500/25';
    if (rank === 2) return 'bg-gradient-to-r from-slate-300 to-slate-400 shadow-lg shadow-slate-400/25';
    if (rank === 3) return 'bg-gradient-to-r from-orange-400 to-orange-500 shadow-lg shadow-orange-500/25';
    return 'bg-gradient-to-r from-emerald-400 to-emerald-500 shadow-lg shadow-emerald-500/25';
  };

  const getTabValue = (entry: LeaderboardEntry) => {
    switch (activeTab) {
      case 'points':
        return `${entry.total_points.toLocaleString()} pts`;
      case 'co2':
        return `${entry.total_co2_saved.toFixed(1)} kg`;
      case 'streak':
        return `${entry.current_streak} logs`;
      default:
        return `${entry.total_points.toLocaleString()} pts`;
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-3 sm:p-4 md:p-6">
        <div className="animate-pulse space-y-6 sm:space-y-8">
          <div className="h-8 sm:h-10 md:h-12 bg-slate-200 rounded-xl sm:rounded-2xl"></div>
          <div className="h-24 sm:h-28 md:h-32 bg-slate-200 rounded-2xl sm:rounded-3xl"></div>
          <div className="space-y-3 sm:space-y-4">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="h-16 sm:h-18 md:h-20 bg-slate-200 rounded-xl sm:rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-3 sm:p-4 md:p-6 pt-4 sm:pt-6 md:pt-8">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 mb-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg shadow-yellow-500/25">
            <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>
          <div className="text-center sm:text-left">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-800">Community Leaderboard</h1>
            <p className="text-slate-600 text-sm sm:text-base md:text-lg">See how you stack up against other eco-warriors</p>
          </div>
        </div>
      </div>

      {/* Your Rank Card */}
      {userRank && (
        <div className="bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 text-white mb-6 sm:mb-8 relative overflow-hidden">
          {/* Background decorations */}
          <div className="absolute top-0 right-0 w-32 h-32 sm:w-48 sm:h-48 md:w-64 md:h-64 bg-white/10 rounded-full blur-2xl sm:blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 sm:w-32 sm:h-32 md:w-48 md:h-48 bg-white/5 rounded-full blur-xl sm:blur-2xl"></div>
          
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
              <div className="flex items-center space-x-3 sm:space-x-4">
                <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-white/20 backdrop-blur-sm rounded-xl sm:rounded-2xl flex items-center justify-center">
                  {getRankIcon(userRank.rank)}
                </div>
                <div className="text-center sm:text-left">
                  <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-1">Your Current Rank</h3>
                  <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
                    <span className="text-2xl sm:text-3xl md:text-4xl font-bold">#{userRank.rank}</span>
                    <div className="flex items-center justify-center sm:justify-start space-x-2 text-emerald-100">
                      <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span className="text-sm sm:text-base font-medium">Keep climbing!</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="text-center sm:text-right">
              <div className="text-xl sm:text-2xl md:text-3xl font-bold mb-1">{getTabValue(userRank)}</div>
              <div className="text-emerald-100 text-sm sm:text-base font-medium">Current score</div>
            </div>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-500/10 border border-slate-200/50 mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row p-2 sm:p-3 space-y-2 sm:space-y-0">
          {[
            { id: 'points', label: 'Points', icon: Zap, color: 'from-blue-500 to-indigo-500' },
            { id: 'co2', label: 'CO₂ Saved', icon: Leaf, color: 'from-green-500 to-emerald-500' },
            { id: 'streak', label: 'Streak', icon: Trophy, color: 'from-orange-500 to-red-500' }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 flex items-center justify-center space-x-2 sm:space-x-3 py-3 sm:py-4 px-3 sm:px-6 rounded-xl sm:rounded-2xl transition-all duration-200 ${
                  isActive
                    ? `bg-gradient-to-r ${tab.color} text-white shadow-lg`
                    : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100/50'
                }`}
              >
                <div className={`p-1.5 sm:p-2 rounded-lg sm:rounded-xl transition-all duration-200 ${
                  isActive ? 'bg-white/20' : 'bg-slate-100'
                }`}>
                  <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${isActive ? 'text-white' : 'text-slate-600'}`} />
                </div>
                <span className="font-semibold text-sm sm:text-base">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Leaderboard List */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-500/10 border border-slate-200/50">
        <div className="p-3 sm:p-4 md:p-6 lg:p-8">
          <div className="space-y-3 sm:space-y-4 max-width-full">
            {leaderboard.map((entry, index) => (
              <div
                key={entry.id}
                className={`group flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 lg:space-x-6 p-3 sm:p-4 md:p-6 rounded-xl sm:rounded-2xl transition-all duration-200 hover:scale-[1.01] sm:hover:scale-[1.02] ${
                  entry.id === user?.id
                    ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200 shadow-lg shadow-emerald-500/10'
                    : 'bg-slate-50/50 hover:bg-slate-100/50 border border-slate-200/50'
                } ${index < 3 ? 'ring-2 ring-opacity-20' : ''} ${
                  index === 0 ? 'ring-yellow-400' :
                  index === 1 ? 'ring-slate-400' :
                  index === 2 ? 'ring-orange-400' : ''
                }`}
              >
                {/* Rank and Icon Section */}
                <div className="flex items-center justify-between sm:justify-start space-x-3 sm:space-x-4">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center font-bold text-base sm:text-lg ${
                    index < 3 ? getRankBadge(entry.rank) : 'bg-slate-200 text-slate-700'
                  }`}>
                    <span className={index < 3 ? 'text-white' : 'text-slate-700'}>
                      {entry.rank}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    {getRankIcon(entry.rank)}
                    {index < 3 && (
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full animate-pulse"></div>
                    )}
                  </div>
                </div>

                {/* User Info Section */}
                <div className="flex-1 text-center sm:text-left">
                  <h3 className={`text-lg sm:text-xl font-bold mb-2 sm:mb-1 ${
                    entry.id === user?.id ? 'text-emerald-700' : 'text-slate-800'
                  }`}>
                    {entry.full_name || 'Anonymous User'}
                    {entry.id === user?.id && (
                      <span className="ml-2 sm:ml-3 inline-flex items-center px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs sm:text-sm font-medium bg-emerald-100 text-emerald-700">
                        <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                        You
                      </span>
                    )}
                  </h3>
                  <div className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-4 lg:space-x-6 text-xs sm:text-sm text-slate-600">
                    <span className="flex items-center justify-center sm:justify-start space-x-1">
                      <Zap className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600" />
                      <span className="font-medium">{entry.total_points.toLocaleString()} pts</span>
                    </span>
                    <span className="flex items-center justify-center sm:justify-start space-x-1">
                      <Leaf className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
                      <span className="font-medium">{entry.total_co2_saved.toFixed(1)}kg CO₂</span>
                    </span>
                    <span className="flex items-center justify-center sm:justify-start space-x-1">
                      <Trophy className="w-3 h-3 sm:w-4 sm:h-4 text-orange-600" />
                      <span className="font-medium">{entry.current_streak} logs streak</span>
                    </span>
                  </div>
                </div>

                {/* Score Section */}
                <div className="text-center sm:text-right">
                  <div className={`text-lg sm:text-xl lg:text-2xl font-bold mb-1 ${
                    entry.id === user?.id ? 'text-emerald-600' : 'text-slate-800'
                  }`}>
                    {getTabValue(entry)}
                  </div>
                  {index < 3 && (
                    <div className="flex items-center justify-center sm:justify-end space-x-1">
                      <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-500" />
                      <span className="text-xs sm:text-sm font-medium text-yellow-600">Top Performer</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {leaderboard.length === 0 && (
        <div className="text-center py-8 sm:py-12 md:py-16">
          <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-slate-100 rounded-2xl sm:rounded-3xl flex items-center justify-center mx-auto mb-4 sm:mb-6">
            <Trophy className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-slate-400" />
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-600 mb-2 sm:mb-3">No rankings yet</h3>
          <p className="text-slate-500 text-base sm:text-lg">Be the first to start tracking your green actions!</p>
        </div>
      )}
    </div>
  );
}