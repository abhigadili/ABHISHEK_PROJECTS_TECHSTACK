import ApiClient from './apiClient';
import { RCX_RC_URL } from '../config';

export async function fetchPurchaseHistory(memberId, selectedLocation) {
  try {
    const queryObject = {
      memberID: memberId,
    };

    const response = await ApiClient.get(
      `${RCX_RC_URL}/api/v1/activityhistories?query=${JSON.stringify(
        queryObject
      )}`
    );
    return response;
  } catch (error) {
    console.error('Error fetching purchase history:', error);
    throw error;
  }
}