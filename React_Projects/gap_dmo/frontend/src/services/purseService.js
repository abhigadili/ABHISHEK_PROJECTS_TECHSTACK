import ApiClient from './apiClient';
import { RCX_API_URL } from '../config';

export async function fetchPursePolicies() {
    try {
        const response = await ApiClient.get(
            `${RCX_API_URL}/api/v1/pursepolicies`
        );
        return response;
    } catch (error) {
        console.error('Error fetching purse policies:', error);
        throw new Error('Failed to fetch purse policies');
    }
}
