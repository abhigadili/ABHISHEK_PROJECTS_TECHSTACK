import { useCallback } from 'react';
import { useAlert } from './useAlert';
import { ActivityService } from '@/services/activityService';
import { useAppConfig } from './useAppConfig';

export const useActivity = () => {
  const { errorAlert } = useAlert();
  const { config } = useAppConfig();

  const getActivityPayload = useCallback((coupon: string) => {
    return {
      type: coupon === 'streakProgress' ? 'streakProgress' : 'Personalization',
      date: new Date().toISOString(),
      srcChannelType: 'Web',
      couponCode: coupon === 'streakProgress' ? localStorage.getItem('streakId') : coupon,
      srcChannelID: 'Corporate',
      loyaltyID: localStorage.getItem('loyaltyId'),
    };
  }, []);

  const getWidgetData = useCallback(async () => {
    try {
      const requests = ['Tier Benefit', 'Balance'].map(coupon =>
        ActivityService.getActivity(getActivityPayload(coupon))
      );

      const responses = await Promise.all(requests);
      return responses.map(response => response.data);
    } catch (error: any) {
      errorAlert(error?.response?.data?.error || error?.message);
      return [];
    }
  }, [errorAlert, getActivityPayload]);

  const getStreakInfo = useCallback(async (isRefresh = false) => {
    try {
      const response = await ActivityService.getStreakPolicy();
      return response.data;
    } catch (error: any) {
      errorAlert(error?.response?.data?.error || error?.message);
      return null;
    }
  }, [errorAlert]);

  const getStreakProgress = useCallback(async (code: string, isRefresh = false) => {
    try {
      const payload = {
        type: "Personalization",
        srcChannelType: "Web",
        srcChannelID: config.REST_URL,
        loyaltyID: localStorage.getItem('loyaltyId'),
        couponCode: code,
        date: new Date().toISOString(),
      };

      const response = await ActivityService.getActivity(payload);
      return response.data?.streaksProgress || [];
    } catch (error: any) {
      errorAlert(error?.response?.data?.error || error?.message);
      return [];
    }
  }, [config.REST_URL, errorAlert]);

  return {
    getWidgetData,
    getStreakInfo,
    getStreakProgress,
  };
};