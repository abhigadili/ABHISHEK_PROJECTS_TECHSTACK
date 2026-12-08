import ApiClient from './apiClient';
import { RCX_API_URL } from '../config';

export async function cancelActivty({
    activityId,
    value,
    selectedLocation,
    loyaltyId,
    tenderItems,
    channelType,
}) {
    try {
        const response = await ApiClient.post(`${RCX_API_URL}/api/v1/activity`, {
            type: "Cancellation",
            date: new Date().toISOString(),
            couponCode: activityId,
            value: value,
            srcChannelType: channelType,
            srcChannelID: selectedLocation?.number || 'Corporate',
            currencyCode: selectedLocation?.country === 'Canada' ? 'CAD' : 'USD',
            loyaltyID: loyaltyId,
            tenderItems: tenderItems
        });
        return response;
    } catch (error) {
        console.error('Error creating activity:', error);
        throw error;
    }
}