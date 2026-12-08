import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import ApiClient from '../services/apiClient';
import { RCX_API_URL } from '../config';
import { setLocations } from '../store/slices/locationSlice';

export function useLocations() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await ApiClient.get(`${RCX_API_URL}/api/v1/locations`);
        dispatch(setLocations(response));
        setError(null);
      } catch (err) {
        setError('Failed to load locations');
        console.error('Error fetching locations:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLocations();
  }, [dispatch]);

  return { isLoading, error };
}