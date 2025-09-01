import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import { 
  User, 
  Settings, 
  Award, 
  Target,
  Calendar,
  Edit3,
  Save,
  X,
  Sparkles,
  Shield,
  Zap,
  Leaf
} from 'lucide-react';

interface UserProfile {
  full_name: string;
  email: string;
  total_points: number;
  current_streak: number;
  total_co2_saved: number;
  created_at: string;
}

export function ProfilePage() {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      console.log('Fetching profile for user:', user?.id);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();

      if (error) {
        console.error('Supabase error fetching profile:', error);
        throw error;
      }

      if (data) {
        console.log('Profile data received:', data);
        setProfile(data);
        setEditName(data.full_name || '');
      } else {
        console.log('No profile data found for user:', user?.id);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: editName })
        .eq('id', user?.id);

      if (!error) {
        setProfile(prev => prev ? { ...prev, full_name: editName } : null);
        setEditing(false);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setSaving(false);
    }
  };

  const getBadges = () => {
    if (!profile) return [];
    
    const badges = [];
    
    if (profile.total_points >= 100) badges.push({ 
      name: 'Eco Warrior', 
      color: 'from-emerald-500 to-emerald-600', 
      description: 'Earned 100+ points',
      icon: Award
    });
    if (profile.current_streak >= 7) badges.push({ 
      name: 'Week Streaker', 
      color: 'from-orange-500 to-orange-600', 
      description: '7-day streak',
      icon: Target
    });
    if (profile.total_co2_saved >= 10) badges.push({ 
      name: 'Carbon Crusher', 
      color: 'from-blue-500 to-blue-600', 
      description: 'Saved 10kg+ CO₂',
      icon: Leaf
    });
    if (profile.total_points >= 500) badges.push({ 
      name: 'Green Legend', 
      color: 'from-purple-500 to-purple-600', 
      description: 'Earned 500+ points',
      icon: Sparkles
    });
    
    return badges;
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="animate-pulse space-y-8">
          <div className="h-12 bg-slate-200 rounded-2xl"></div>
          <div className="bg-slate-200 h-64 rounded-3xl"></div>
          <div className="grid grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-slate-200 rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-4xl mx-auto p-6 pt-8">
        <div className="text-center py-16">
          <div className="w-24 h-24 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <User className="w-12 h-12 text-slate-400" />
          </div>
          <h3 className="text-2xl font-bold text-slate-600 mb-2">Profile not found</h3>
          <p className="text-slate-500">Unable to load your profile information</p>
        </div>
      </div>
    );
  }

  const joinDate = new Date(profile.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="max-w-4xl mx-auto p-3 sm:p-4 md:p-6 pt-4 sm:pt-6 md:pt-8">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 mb-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/25">
            <User className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>
          <div className="text-center sm:text-left">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-800">Profile</h1>
            <p className="text-slate-600 text-sm sm:text-base md:text-lg">Manage your account and view achievements</p>
          </div>
        </div>
      </div>

      {/* Profile Card */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-500/10 border border-slate-200/50 p-4 sm:p-6 md:p-8 mb-6 sm:mb-8 relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute top-0 right-0 w-32 h-32 sm:w-48 sm:h-48 md:w-64 md:h-64 bg-gradient-to-br from-emerald-500/5 to-teal-500/5 rounded-full blur-2xl sm:blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 sm:w-32 sm:h-32 md:w-48 md:h-48 bg-gradient-to-tr from-purple-500/5 to-pink-500/5 rounded-full blur-xl sm:blur-2xl"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center space-y-4 sm:space-y-6 md:space-y-0 md:space-x-8">
          <div className="relative mx-auto md:mx-0">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl sm:rounded-3xl flex items-center justify-center shadow-xl shadow-emerald-500/25">
              <User className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
            </div>
            <div className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
              <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
            </div>
          </div>
          
          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 mb-4">
              {editing ? (
                <div className="flex flex-col sm:flex-row items-center space-y-3 sm:space-y-0 sm:space-x-3">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-800 bg-transparent border-b-2 border-emerald-500 focus:outline-none min-w-0 text-center sm:text-left"
                    placeholder="Enter your name"
                  />
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="p-2 sm:p-3 text-emerald-600 hover:bg-emerald-50 rounded-xl sm:rounded-2xl transition-colors"
                    >
                      <Save className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                    <button
                      onClick={() => {
                        setEditing(false);
                        setEditName(profile.full_name || '');
                      }}
                      className="p-2 sm:p-3 text-slate-600 hover:bg-slate-50 rounded-xl sm:rounded-2xl transition-colors"
                    >
                      <X className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-800">
                    {profile.full_name || 'Anonymous User'}
                  </h2>
                  <button
                    onClick={() => setEditing(true)}
                    className="p-2 sm:p-3 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl sm:rounded-2xl transition-all duration-200"
                  >
                    <Edit3 className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </>
              )}
            </div>
            
            <div className="space-y-3">
              <p className="text-slate-600 text-sm sm:text-base md:text-lg flex items-center justify-center md:justify-start space-x-2">
                <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400" />
                <span>{profile.email}</span>
              </p>
              <div className="flex items-center justify-center md:justify-start space-x-4 sm:space-x-6 text-xs sm:text-sm text-slate-500">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span className="font-medium">Joined {joinDate}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 md:gap-6 mb-6 sm:mb-8">
        <div className="group bg-gradient-to-br from-emerald-500 to-emerald-600 p-3 sm:p-4 md:p-6 rounded-2xl sm:rounded-3xl text-white hover:scale-105 transition-all duration-200 cursor-pointer shadow-lg shadow-emerald-500/25">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-white/20 backdrop-blur-sm rounded-xl sm:rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Target className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
            </div>
            <span className="text-emerald-100 text-xs sm:text-sm font-medium">Total Points</span>
          </div>
          <div className="text-xl sm:text-2xl md:text-3xl font-bold mb-1">{profile.total_points.toLocaleString()}</div>
          <div className="text-emerald-200 text-xs sm:text-sm">Sustainability score</div>
        </div>

        <div className="group bg-gradient-to-br from-orange-500 to-orange-600 p-3 sm:p-4 md:p-6 rounded-2xl sm:rounded-3xl text-white hover:scale-105 transition-all duration-200 cursor-pointer shadow-lg shadow-orange-500/25">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-white/20 backdrop-blur-sm rounded-xl sm:rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Award className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
            </div>
            <span className="text-orange-100 text-xs sm:text-sm font-medium">Current Streak</span>
          </div>
          <div className="text-xl sm:text-2xl md:text-3xl font-bold mb-1">{profile.current_streak}</div>
          <div className="text-orange-200 text-xs sm:text-sm">consecutive Logs</div>
        </div>

        <div className="group bg-gradient-to-br from-blue-500 to-blue-600 p-3 sm:p-4 md:p-6 rounded-2xl sm:rounded-3xl text-white hover:scale-105 transition-all duration-200 cursor-pointer shadow-lg shadow-blue-500/25 sm:col-span-2 md:col-span-1">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-white/20 backdrop-blur-sm rounded-xl sm:rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Leaf className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
            </div>
            <span className="text-blue-100 text-xs sm:text-sm font-medium">CO₂ Saved</span>
          </div>
          <div className="text-xl sm:text-2xl md:text-3xl font-bold mb-1">{profile.total_co2_saved.toFixed(1)}kg</div>
          <div className="text-blue-200 text-xs sm:text-sm">environmental impact</div>
        </div>
      </div>

      {/* Achievements Section */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-500/10 border border-slate-200/50 p-4 sm:p-6 md:p-8 mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 mb-6 sm:mb-8">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg shadow-yellow-500/25">
            <Award className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>
          <div className="text-center sm:text-left">
            <h3 className="text-xl sm:text-2xl font-bold text-slate-800">Achievements</h3>
            <p className="text-slate-600 text-sm sm:text-base">Your sustainability milestones</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
          {getBadges().map((badge, index) => {
            const Icon = badge.icon;
            return (
              <div key={index} className="group flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 p-3 sm:p-4 md:p-6 bg-slate-50/50 hover:bg-slate-100/50 rounded-xl sm:rounded-2xl transition-all duration-200 hover:scale-[1.02]">
                <div className={`w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br ${badge.color} rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                </div>
                <div className="text-center sm:text-left">
                  <h4 className="font-bold text-slate-800 text-base sm:text-lg">{badge.name}</h4>
                  <p className="text-slate-600 text-xs sm:text-sm">{badge.description}</p>
                </div>
              </div>
            );
          })}
          
          {getBadges().length === 0 && (
            <div className="col-span-1 md:col-span-2 text-center py-8 sm:py-12">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-slate-100 rounded-2xl sm:rounded-3xl flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 sm:w-10 sm:h-10 text-slate-400" />
              </div>
              <h4 className="text-lg sm:text-xl font-bold text-slate-600 mb-2">No badges yet</h4>
              <p className="text-slate-500 text-sm sm:text-base">Start logging actions to earn achievements!</p>
            </div>
          )}
        </div>
      </div>

      {/* Account Actions */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-500/10 border border-slate-200/50 p-4 sm:p-6 md:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 mb-6">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-slate-500 to-slate-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg shadow-slate-500/25">
            <Settings className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>
          <div className="text-center sm:text-left">
            <h3 className="text-xl sm:text-2xl font-bold text-slate-800">Account Settings</h3>
            <p className="text-slate-600 text-sm sm:text-base">Manage your account preferences</p>
          </div>
        </div>
        
        <button
          onClick={signOut}
          className="group w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-3 sm:py-4 px-4 sm:px-6 rounded-xl sm:rounded-2xl font-semibold hover:from-red-600 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:ring-offset-2 transition-all duration-200 shadow-lg shadow-red-500/25 hover:shadow-xl hover:shadow-red-500/30 hover:scale-[1.02] active:scale-[0.98]"
        >
          <div className="flex items-center justify-center space-x-2">
            <Settings className="w-4 h-4 sm:w-5 sm:h-5 group-hover:rotate-90 transition-transform duration-200" />
            <span className="text-sm sm:text-base">Sign Out</span>
          </div>
        </button>
      </div>
    </div>
  );
}