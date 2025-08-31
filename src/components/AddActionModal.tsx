import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import { X, Bike, Recycle, Lightbulb, Car, Droplets, TreePine, Sparkles, CheckCircle } from 'lucide-react';

interface AddActionModalProps {
  onClose: () => void;
  onActionAdded: () => void;
}

const ecoActions = [
  {
    id: 'cycling',
    name: 'Cycled to Work/School',
    icon: Bike,
    points: 15,
    co2_saved: 2.5,
    color: 'from-blue-500 to-blue-600',
    description: 'Chose cycling over driving'
  },
  {
    id: 'recycling',
    name: 'Recycled Waste',
    icon: Recycle,
    points: 10,
    co2_saved: 1.0,
    color: 'from-green-500 to-green-600',
    description: 'Properly sorted and recycled materials'
  },
  {
    id: 'led_bulbs',
    name: 'Used LED Bulbs',
    icon: Lightbulb,
    points: 8,
    co2_saved: 0.8,
    color: 'from-yellow-500 to-yellow-600',
    description: 'Switched to energy-efficient lighting'
  },
  {
    id: 'public_transport',
    name: 'Used Public Transport',
    icon: Car,
    points: 12,
    co2_saved: 2.0,
    color: 'from-purple-500 to-purple-600',
    description: 'Chose public transport over private vehicle'
  },
  {
    id: 'water_conservation',
    name: 'Conserved Water',
    icon: Droplets,
    points: 6,
    co2_saved: 0.5,
    color: 'from-cyan-500 to-cyan-600',
    description: 'Reduced water usage at home'
  },
  {
    id: 'planted_tree',
    name: 'Planted a Tree',
    icon: TreePine,
    points: 25,
    co2_saved: 5.0,
    color: 'from-emerald-500 to-emerald-600',
    description: 'Contributed to reforestation efforts'
  }
];

export function AddActionModal({ onClose, onActionAdded }: AddActionModalProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleAddAction = async (action: typeof ecoActions[0]) => {
    if (!user) return;
    
    setLoading(true);
    setSelectedAction(action.id);

    try {
      // Add action to database
      console.log('Adding action to database:', {
        user_id: user.id,
        action_type: action.name,
        points: action.points,
        co2_saved: action.co2_saved
      });
      
      const { data: actionData, error: actionError } = await supabase
        .from('actions')
        .insert({
          user_id: user.id,
          action_type: action.name,
          points: action.points,
          co2_saved: action.co2_saved
        })
        .select();

      if (actionError) {
        console.error('Error adding action:', actionError);
        throw actionError;
      }
      
      console.log('Action added successfully:', actionData);

      // Update user profile with new totals
      console.log('Fetching current profile for update...');
      const { data: profile, error: profileFetchError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileFetchError) {
        console.error('Error fetching profile for update:', profileFetchError);
        throw profileFetchError;
      }

      if (profile) {
        console.log('Current profile data:', profile);
        // Calculate streak properly - check if user logged action today
        const today = new Date().toDateString();
        const { data: todayActions } = await supabase
          .from('actions')
          .select('created_at')
          .eq('user_id', user.id)
          .gte('created_at', new Date(today).toISOString())
          .lt('created_at', new Date(new Date(today).getTime() + 24 * 60 * 60 * 1000).toISOString());

        // Only increment streak if this is the first action today
        const isFirstActionToday = !todayActions || todayActions.length === 1;
        const newStreak = isFirstActionToday ? (profile.current_streak || 0) + 1 : profile.current_streak;

        console.log('Updating profile with new totals:', {
          total_points: (profile.total_points || 0) + action.points,
          total_co2_saved: (profile.total_co2_saved || 0) + action.co2_saved,
          current_streak: newStreak
        });
        
        const { data: updateData, error: updateError } = await supabase
          .from('profiles')
          .update({
            total_points: (profile.total_points || 0) + action.points,
            total_co2_saved: (profile.total_co2_saved || 0) + action.co2_saved,
            current_streak: newStreak
          })
          .eq('id', user.id)
          .select();

        if (updateError) {
          console.error('Error updating profile:', updateError);
          throw updateError;
        }
        
        console.log('Profile updated successfully:', updateData);
      }

      setSuccess(true);
      setTimeout(() => {
        onActionAdded();
        onClose();
      }, 1500);
    } catch (error) {
      console.error('Error adding action:', error);
    } finally {
      setLoading(false);
      setSelectedAction(null);
    }
  };

  if (success) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Action Logged!</h2>
          <p className="text-slate-600">Great job on making a positive environmental impact!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Log Green Action</h2>
                <p className="text-slate-600">Choose an eco-friendly action you've completed</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-3 hover:bg-slate-100 rounded-2xl transition-colors"
            >
              <X className="w-6 h-6 text-slate-500" />
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {ecoActions.map((action) => {
              const Icon = action.icon;
              const isSelected = selectedAction === action.id;
              const isLoading = loading && isSelected;
              
              return (
                <button
                  key={action.id}
                  onClick={() => handleAddAction(action)}
                  disabled={loading}
                  className={`group w-full p-6 rounded-2xl border-2 transition-all duration-200 text-left ${
                    loading && !isSelected
                      ? 'opacity-50 cursor-not-allowed'
                      : 'hover:scale-[1.02] active:scale-[0.98] border-slate-200 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-500/10'
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${action.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200`}>
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-slate-800 text-lg mb-1 group-hover:text-emerald-700 transition-colors">
                        {action.name}
                      </h3>
                      <p className="text-sm text-slate-600 mb-3">{action.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 text-sm">
                          <span className="flex items-center space-x-1 text-emerald-600 font-semibold">
                            <Sparkles className="w-4 h-4" />
                            <span>+{action.points} pts</span>
                          </span>
                          <span className="flex items-center space-x-1 text-blue-600 font-semibold">
                            <TreePine className="w-4 h-4" />
                            <span>-{action.co2_saved}kg CO₂</span>
                          </span>
                        </div>
                        {isLoading && (
                          <div className="w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-8 p-6 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border border-emerald-200/50">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <h3 className="font-bold text-slate-800">Impact Matters</h3>
            </div>
            <p className="text-slate-700 leading-relaxed">
              Every action counts towards building a sustainable future. Track your daily eco-friendly habits 
              and watch your positive environmental impact grow over time.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}