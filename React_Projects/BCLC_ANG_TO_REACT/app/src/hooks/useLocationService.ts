import { useCallback } from 'react';
import axios from 'axios';
import { useAppConfig } from './useAppConfig';

export const useLocationService = () => {
  const { config } = useAppConfig();

  const getLocations = useCallback(async (sort?: string | number) => {
    let url = `${config.REST_URL}/api/v1/locations`;
    if (sort !== undefined) {
      url += `&sort=${sort}`;
    }

    try {
      const response = await axios.get(url);
      const data = Array.isArray(response.data) ? response.data : [response.data];
      return data.sort((a, b) => a.name.localeCompare(b.name));
    } catch (error) {
      console.error('Error fetching locations:', error);
      throw error;
    }
  }, [config.REST_URL]);

  return { getLocations };
};