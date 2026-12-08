import { useContext, useEffect, useState } from 'react';
import { LoyaltyContext } from '../App';
import { prService } from '../services/prService';

// Cache object to store conversion rates and pending promises
const cache = {
  rates: {
    usd: null,
    cad: null,
    lastUpdated: null,
  },
  pendingPromises: new Map(),
  CACHE_DURATION: 60 * 60 * 1000 // 1 hour
};

export function usePointsToDollars() {
  const { loyaltyId } = useContext(LoyaltyContext);
  const [pointsToUsd, setPointsToUsd] = useState(cache.rates.usd);
  const [pointsToCad, setPointsToCad] = useState(cache.rates.cad);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const isCacheValid = () => {
      return (
        cache.rates.lastUpdated &&
        Date.now() - cache.rates.lastUpdated < cache.CACHE_DURATION &&
        cache.rates.usd !== null &&
        cache.rates.cad !== null
      );
    };

    const fetchPointsToUsd = async () => {
      // Return cached data if valid
      if (isCacheValid()) {
        setPointsToUsd(cache.rates.usd);
        setPointsToCad(cache.rates.cad);
        setIsLoading(false);
        return;
      }

      // Check if there's already a pending request for this loyaltyId
      if (cache.pendingPromises.has(loyaltyId)) {
        try {
          const result = await cache.pendingPromises.get(loyaltyId);
          setPointsToUsd(result.usd);
          setPointsToCad(result.cad);
          setError(null);
        } catch (err) {
          setError('Using default conversion rate (200 points = $1)');
          setPointsToUsd(200);
          setPointsToCad(250);
        } finally {
          setIsLoading(false);
        }
        return;
      }

      // Create new request promise
      const promise = (async () => {
        try {
          const response = await prService('Points Conversion Rate', loyaltyId);
          if (!response.data?.conversionRates) {
            throw new Error('Invalid conversion rate response');
          }

          const result = {
            usd: response.data.conversionRates.USD || 200,
            cad: response.data.conversionRates.CAD || 250
          };

          // Update cache
          cache.rates.usd = result.usd;
          cache.rates.cad = result.cad;
          cache.rates.lastUpdated = Date.now();

          return result;
        } finally {
          // Clean up pending promise after completion
          cache.pendingPromises.delete(loyaltyId);
        }
      })();

      // Store the promise in the pending promises map
      cache.pendingPromises.set(loyaltyId, promise);

      try {
        setIsLoading(true);
        const result = await promise;
        setPointsToUsd(result.usd);
        setPointsToCad(result.cad);
        setError(null);
      } catch (err) {
        console.error('Error fetching points to dollars rate:', err);
        setError('Using default conversion rate (200 points = $1)');
        setPointsToUsd(200);
        setPointsToCad(250);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPointsToUsd();

    // Cleanup function to remove pending promise if component unmounts
    return () => {
      cache.pendingPromises.delete(loyaltyId);
    };
  }, [loyaltyId]);

  return { 
    pointsToUsd, 
    pointsToCad, 
    isLoading, 
    error,
    getPointsValue: (points, isCAD = false) => {
      const rate = isCAD ? pointsToCad : pointsToUsd;
      return points / (rate || 200);
    }
  };
}