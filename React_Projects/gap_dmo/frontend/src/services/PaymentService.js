import ApiClient from './apiClient';
import { RCX_API_URL } from '../config';

export async function fetchPaymentMethods() {
  try {
    const response = await ApiClient.get(
      `${RCX_API_URL}/api/v1/enums?query=${JSON.stringify({type: 'PaymentMethod', lang: 'en'})}`
    );
    return response.map((d) => ({
      name: d.label,
      value: d.value,
      id: d._id
    }));
  } catch (error) {
    console.error('Error fetching Payment Methods:', error);
    throw error;
  }
}