import ApiClient from './apiClient';
import { RCX_API_URL } from '../config';

export async function fetchMemberOffers(memberId) {
  try {
    const [offersResponse, rulesResponse] = await Promise.all([
      ApiClient.get(`${RCX_API_URL}/api/v1/members/${memberId}/offers?filter=offers,global`),
      ApiClient.get(`${RCX_API_URL}/api/v1/members/${memberId}/rules?filter=promo`)
    ]);

    // Combine and format offers from both responses
    const offers = [
      ...(offersResponse).map(offer => ({
        ...offer,
        type: 'offer'
      })),
      ...(rulesResponse || []).map(rule => ({
        ...rule,
        type: 'promo'
      }))
    ];

    return offers;
  } catch (error) {
    console.error('Error fetching offers:', error);
    throw error;
  }
}