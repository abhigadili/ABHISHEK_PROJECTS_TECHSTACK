import ApiClient from './apiClient';
import { RCX_API_URL } from '../config';

export async function fetchMemberBenefits(loyaltyId) {
  try {
    const response = await ApiClient.post(
      `${RCX_API_URL}/api/v1/activity`,
      {
        type: "Personalization",
        date: new Date().toISOString(),
        srcChannelType: "Web",
        srcChannelID: "Corporate",
        couponCode: "Membership Benefits",
        loyaltyID: loyaltyId
      }
    );
    return response;
  } catch (error) {
    console.error('Error fetching member benefits:', error);
    throw error;
  }
}