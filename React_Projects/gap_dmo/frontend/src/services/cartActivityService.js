import ApiClient from './apiClient';
import { RCX_API_URL } from '../config';

export async function createActivity({
    type,
    persist = false,
    loyaltyId,
    lineItems,
    tenderItems,
    bestOffers = [],
    selectedLocation,
    channelType = 'Web',
    points = 0,
    date = new Date().toISOString()
}) {
    const queryParams = `?persist=${persist}`;
    try {
        const response = await ApiClient.post(`${RCX_API_URL}/api/v1/activity${queryParams}`, {
            type,
            srcChannelType: channelType,
            srcChannelID: selectedLocation?.number || 'Corporate',
            currencyCode: selectedLocation?.country === 'Canada' ? 'CAD' : 'USD',
            loyaltyID: loyaltyId,
            lineItems: lineItems,
            tenderItems: tenderItems,
            value: Number(lineItems.reduce((acc, item) => acc + item.itemAmount, 0).toFixed(2)),
            date: date,
            bestOffers: bestOffers,
            ext: {
                pointsApplied: points
            }
        });
        return response;
    } catch (error) {
        console.error('Error creating activity:', error);
        throw error;
    }
}