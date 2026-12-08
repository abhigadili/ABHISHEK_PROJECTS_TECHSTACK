import ApiClient from './apiClient';
import { RCX_API_URL } from '../config';

export async function fetchPreference() {
  try {
    const response = await ApiClient.get(
      `${RCX_API_URL}/api/v1/enums?query=${JSON.stringify({type: 'MemberPreferenceName', 'ext.marketing': true})}`
    );
    return response;
  } catch (error) {
    console.error('Error fetching Preference:', error);
    throw error;
  }
}

export async function fetchMemberPreferences(memberId) {
  const queryObject = { memberId: memberId };
  try {
    const response = await ApiClient.get(
      `${RCX_API_URL}/api/v1/memberpreferences?query=${JSON.stringify(queryObject)}`
    );
    return response;
  } catch (error) {
    console.error('Error fetching Member Preferences:', error);
    throw error;
  }
}