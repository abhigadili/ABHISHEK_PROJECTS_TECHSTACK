import ApiClient from './apiClient';
import { RCX_API_URL } from '../config';

export async function fetchStreaks(loyaltyId) {
    try {
        const response = await ApiClient.post(
            `${RCX_API_URL}/api/v1/activity`,
            {
                type: 'Personalization',
                srcChannelType: 'Web',
                srcChannelID: 'Corporate',
                loyaltyID: loyaltyId,
                couponCode: 'Streak Progress',
                date: new Date().toISOString(),
            }
        );
        return response;
    } catch (error) {
        console.error('Error fetching streaks:', error);
        throw new Error('Failed to fetch streaks data');
    }
}
