import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { refreshMemberData } from '../store/slices/memberSlice';
import { getErrorMessage } from '../utils/errorHandler';

export function useMemberData(loyaltyId) {
  const dispatch = useDispatch();
  const { data: memberData, status, error } = useSelector(state => state.member);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      await dispatch(refreshMemberData(loyaltyId)).unwrap();
    } catch (err) {
      console.error('Error fetching member data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, loyaltyId]);

  useEffect(() => {
    if (!memberData || memberData.loyaltyId !== loyaltyId) {
      fetchData();
    } else {
      setIsLoading(false);
    }
  }, [memberData, fetchData, loyaltyId]);

  return {
    memberData,
    isLoading: isLoading || status === 'loading',
    error: error ? getErrorMessage(error) : null,
    refetch: fetchData
  };
}