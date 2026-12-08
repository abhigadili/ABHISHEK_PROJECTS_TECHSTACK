import React, { useState } from 'react';
import { Trophy, RefreshCw } from 'lucide-react';
import ApiClient from '../../services/apiClient';
import { RCX_API_URL } from '../../config';
import { StreakCard } from './StreakCard';
import { StreakCardSkeleton } from '../dashboard/StreakCardSkeleton';

export function StreaksWidget({
  streaks = [],
  onRefresh,
  isLoading = true,
  error,
  loyaltyId,
}) {
  const [filter, setFilter] = useState('active');
  const [isOptingIn, setIsOptingIn] = useState(false);

  const filteredStreaks = streaks.filter((streakData) => {
    if (filter === 'active') {
      return streakData.streak.status === 'Active';
    } else {
      return ['Complete', 'Expired'].includes(streakData.streak.status);
    }
  });

  const hasActiveStreaks = streaks.some(
    (streakData) => streakData.streak.status === 'Active'
  );

  const handleOptIn = async () => {
    try {
      setIsOptingIn(true);
      await ApiClient.post(`${RCX_API_URL}/api/v1/activity`, {
        type: 'Streak Optin',
        srcChannelType: 'Web',
        loyaltyID: loyaltyId,
        date: new Date().toISOString(),
        couponCode: '2025 GAP Inc Spend Get',
      });
      onRefresh();
    } catch (err) {
      console.error('Error opting in to streak:', err);
    } finally {
      setIsOptingIn(false);
    }
  };

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-base">
        {error}
      </div>
    );
  }

  if (isLoading) {
    return <StreakCardSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-secondary-200 overflow-hidden">
        <div className="p-4 bg-gradient-to-r from-primary-50 to-white border-b border-secondary-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Trophy className="h-6 w-6 text-primary-600" />
              <h2 className="text-xl font-semibold text-secondary-900">
                GGR Elite Rewards Challenges
              </h2>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex rounded-lg border border-secondary-200 overflow-hidden">
                <button
                  onClick={() => setFilter('active')}
                  className={`px-4 py-2 text-sm font-medium transition-colors ${filter === 'active'
                    ? 'bg-black text-white'
                    : 'bg-white text-secondary-600 hover:bg-secondary-50'
                    }`}
                >
                  Active
                </button>
                <button
                  onClick={() => setFilter('ended')}
                  className={`px-4 py-2 text-sm font-medium transition-colors ${filter === 'ended'
                    ? 'bg-black text-white'
                    : 'bg-white text-secondary-600 hover:bg-secondary-50'
                    }`}
                >
                  Ended
                </button>
              </div>
              <button
                onClick={onRefresh}
                disabled={isLoading}
                className="p-2 text-secondary-500 hover:text-secondary-700 rounded-lg hover:bg-secondary-50 transition-colors disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''}`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* No Streaks State or No Active Streaks when filter is 'active' */}
        {(filter === 'active' && (streaks.length === 0 || !hasActiveStreaks)) && (
          <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-8 text-center">
            <div className="max-w-md mx-auto space-y-4">
              <Trophy className="h-12 w-12 text-primary-600 mx-auto" />
              <h3 className="text-xl font-semibold text-secondary-900">
                No Challenges Yet
              </h3>
              <p className="text-secondary-600">
                Join our exciting challenges!
              </p>
              <button
                onClick={handleOptIn}
                disabled={isOptingIn}
                className="inline-flex items-center px-6 py-2 text-base font-medium text-white 
                bg-black border-2 border-primary-600 rounded-lg 
                hover:bg-gray-800 hover:border-gray-700
                disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Get Started
              </button>
            </div>
          </div>
        )}

        {/* Streaks Grid */}
        {!!streaks.length && (
          <div className="p-4 border-b border-secondary-200">
            <div className="grid gap-6">
              {filteredStreaks.length > 0 ? (
                filteredStreaks.map((streakData) => (
                  <StreakCard
                    key={streakData.streakId}
                    streakData={streakData}
                  />
                ))
              ) : filter === 'ended' && (
                <div className="flex justify-center items-center p-8 text-gray-500">
                  No streaks found for the selected filter.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}