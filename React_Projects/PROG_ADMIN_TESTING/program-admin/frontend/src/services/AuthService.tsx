import axios from 'axios';
import { URLENUM } from '../enums/url';

// Constants
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'; // Ensure this is set in your .env file


// Service Methods
export const getCaptcha = async (): Promise<any> => {
  try {
    const response = await axios.get(`${API_URL}/${URLENUM.CAPTCHA}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const loginMember = async (
  username: string,
  password: string,
  captcha: string
): Promise<any> => {
  try {
    const response = await axios.post(`${API_URL}/${URLENUM.LOGIN}`, {
      locale: 'en',
      username,
      password,
      captcha,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const resetPassword = async (userId: string): Promise<any> => {
  try {
    const response = await axios.post(`${API_URL}/${URLENUM.RESET_PASSWORD}`, {
      userID: userId,
      locale: 'en',
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const sendUserId = async (userEmail: string): Promise<any> => {
  try {
    const response = await axios.post(`${API_URL}/${URLENUM.SEND_USER_ID}`, {
      email: userEmail,
      locale: 'en',
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};