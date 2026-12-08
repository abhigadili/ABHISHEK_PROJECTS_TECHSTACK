import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { useActivity } from './useActivity';
import { StreakPolicy } from '@/types/streakPolicy';

export const useStreaks = () => {
  const memberInfo = useSelector((state: RootState) => state.member);
  const [streaks, setStreaks] = useState<StreakPolicy[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { getStreakInfo, getStreakProgress } = useActivity();

  useEffect(() => {
    const fetchStreaks = async () => {
      if (memberInfo?._id) {
        setIsLoading(true);
        try {
          const streakPolicies = await getStreakInfo();
          const progress = await getStreakProgress('streakProgress');
          
          const mappedStreaks = streakPolicies.map((policy: any) => {
            const policyProgress = progress.find((p: any) => p.streak._id === policy._id);
            return {
              ...policy,
              ...policyProgress?.streak,
              goals: policyProgress?.goals || policy.goalPolicies || [],
              status: policyProgress?.streak.status || 'pending',
              goalCompleted: policyProgress ? 
                `${policyProgress.goals.filter((g: any) => g.status === 'Complete').length}/${policy.noOfGoals}` :
                '0/0',
            };
          });

          setStreaks(mappedStreaks);
        } catch (error) {
          console.error('Error fetching streaks:', error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchStreaks();
  }, [memberInfo?._id, getStreakInfo, getStreakProgress]);

  return {
    streaks,
    isLoading,
  };
};