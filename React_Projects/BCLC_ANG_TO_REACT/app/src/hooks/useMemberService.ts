import { useCallback } from 'react';
import axios from 'axios';
import { useAppConfig } from './useAppConfig';

export const useMemberService = () => {
  const { config } = useAppConfig();

  const getMember = useCallback(async (loyaltyId: string = '1001') => {
    const url = `${config.REST_URL}/api/v1/members/${loyaltyId}/profile?linked=true&divide=true`;
    try {
      const response = await axios.get(url, { params: { query: true } });
      return {
        ...response.data[0].member,
        loyaltyId,
      };
    } catch (error) {
      console.error('Error fetching member:', error);
      throw error;
    }
  }, [config.REST_URL]);

  return { getMember };
};