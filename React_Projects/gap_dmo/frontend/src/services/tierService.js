import ApiClient from './apiClient';
import { RCX_API_URL } from '../config';

export async function fetchTierPolicies() {
  try {
    const response = await ApiClient.get(`${RCX_API_URL}/api/v1/tierpolicies`);
    return response;
  } catch (error) {
    console.error('Error fetching tier policies:', error);
    throw error;
  }
}