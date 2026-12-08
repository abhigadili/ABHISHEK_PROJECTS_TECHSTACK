import { useState } from 'react';
import type { Member, MemberPlay } from '../types';

const POINTS_PER_CREDIT = 1;
const TIER_THRESHOLDS = {
  Bronze: 0,
  Silver: 1000,
  Gold: 5000,
  Platinum: 10000
};

export const useLoyalty = () => {
  const [memberInfo, setMemberInfo] = useState<Member | null>(null);
  const [plays, setPlays] = useState<MemberPlay[]>([]);

  const calculateTier = (points: number) => {
    if (points >= TIER_THRESHOLDS.Platinum) return 'Platinum';
    if (points >= TIER_THRESHOLDS.Gold) return 'Gold';
    if (points >= TIER_THRESHOLDS.Silver) return 'Silver';
    return 'Bronze';
  };

  const login = (id: string) => {
    // In a real app, this would fetch member data from an API
    setMemberInfo({
      id,
      points: 0,
      tier: 'Bronze',
      lastPlayed: new Date()
    });
  };

  const logout = () => {
    setPlays([]);
  };

  const recordPlay = (amount: number) => {
    if (!memberInfo) return;

    const pointsEarned = Math.floor(amount * POINTS_PER_CREDIT);
    const play: MemberPlay = {
      amount,
      pointsEarned,
      timestamp: new Date()
    };

    setPlays(prev => [...prev, play]);
    setMemberInfo(prev => {
      if (!prev) return prev;
      const newPoints = prev.points + pointsEarned;
      return {
        ...prev,
        points: newPoints,
        tier: calculateTier(newPoints),
        lastPlayed: new Date()
      };
    });
  };

  return {
    memberInfo,
    login,
    plays,
    logout,
    recordPlay
  };
};