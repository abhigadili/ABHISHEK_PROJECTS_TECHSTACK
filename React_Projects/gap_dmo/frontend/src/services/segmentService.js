import ApiClient from './apiClient';
import { RCX_API_URL } from '../config';

export async function fetchSegments() {
  const queryObject = { "ext.marketing": true }

  try {
    const response = await ApiClient.get(
      `${RCX_API_URL}/api/v1/segments?limit=10&query=${JSON.stringify(queryObject)}`
    );
    return response;
  } catch (error) {
    console.error('Error fetching segments:', error);
    throw error;
  }
}

export async function fetchMemberSegments(memberId) {
  const queryObject = { member: memberId };
  try {
    const response = await ApiClient.get(
      `${RCX_API_URL}/api/v1/membersegments?limit=10&query=${JSON.stringify(queryObject)}`
    );
    return response;
  } catch (error) {
    console.error('Error fetching member segments:', error);
    throw error;
  }
}

export async function activateSegment(memberId, segmentId) {
  try {
    const response = await ApiClient.post(
      `${RCX_API_URL}/api/v1/membersegments`,
      {
        member: memberId,
        segment: segmentId,
        ext: {}
      }
    );
    return response;
  } catch (error) {
    console.error('Error activating segment:', error);
    throw error;
  }
}

export async function deactivateSegment(segmentId) {
  try {
    await ApiClient.delete(`${RCX_API_URL}/api/v1/membersegments/${segmentId}`);
  } catch (error) {
    console.error('Error deactivating segment:', error);
    throw error;
  }
}