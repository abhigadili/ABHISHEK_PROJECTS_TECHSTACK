import { useState, useEffect, useCallback } from 'react';
import { fetchStreaks } from '../services/streaksService';

export function useStreaks(loyaltyId) {
  const [streaks, setStreaks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await fetchStreaks(loyaltyId);
      setStreaks(response.data.streaksProgress);
    } catch (err) {
      console.error('Error fetching streaks:', err);
      setError('Failed to load streaks data');
    } finally {
      setIsLoading(false);
    }
  }, [loyaltyId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    streaks,
    isLoading,
    error,
    refetch: fetchData
  };
}
