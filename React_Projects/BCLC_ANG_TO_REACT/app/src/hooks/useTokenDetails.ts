import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

export const useTokenDetails = () => {
  const location = useSelector((state: RootState) => state.location.location);

  const openExternalLink = useCallback((path: string, query: string = '') => {
    const msspUrl = 'http://localhost:3001';
    const loyaltyId = localStorage.getItem('loyaltyId');
    
    let targetUrl = `${msspUrl}/${path}`;
    const params = new URLSearchParams();
    
    if (loyaltyId) {
      params.append('loyaltyId', loyaltyId);
    }

    if (location) {
      params.append('location', location);
    }
    
    if (query) {
      params.append('coupon', btoa(query));
    }
    
    if (params.toString()) {
      targetUrl += `?${params.toString()}`;
    }

    window.open(targetUrl);
  }, [location]);

  return { openExternalLink };
};