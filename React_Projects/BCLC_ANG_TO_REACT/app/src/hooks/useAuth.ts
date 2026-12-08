import { useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';
import { addMember } from '../store/slices/memberSlice';
import { AuthHelper } from '../utils/authHelper';
import { useLoginService } from './useLoginService';
import { useMemberService } from './useMemberService';

export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(AuthHelper.isAuthenticated());
  const dispatch = useDispatch();
  const { login } = useLoginService();
  const { getMember } = useMemberService();

  const initialize = useCallback(async () => {
    try {
      const token = await login();
      if (token) {
        setIsAuthenticated(true);
        const member = await getMember();
        if (member) {
          dispatch(addMember(member));
          localStorage.setItem('loyaltyId', member.loyaltyId);
        }
      }
    } catch (error) {
      console.error('Authentication failed:', error);
      setIsAuthenticated(false);
    }
  }, [dispatch, login, getMember]);

  return { isAuthenticated, initialize };
};