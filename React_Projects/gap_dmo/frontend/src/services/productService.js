import ApiClient from './apiClient';
import { RCX_API_URL } from '../config';


export async function fetchProductsData() {
    try {
        const query = {
            $or: [
                { 'ext.hideInMSSP': { $exists: false } },
                { 'ext.hideInMSSP': false },
            ],
        };
        const response = await ApiClient.get(
            `${RCX_API_URL}/api/v1/products?query=${JSON.stringify(query)}`
        );
        return response;
    } catch (error) {
        console.error('Error fetching purse policies:', error);
        throw new Error('Failed to fetch purse policies');
    }
}
