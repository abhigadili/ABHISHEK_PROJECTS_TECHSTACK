import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTierPoliciesThunk, fetchPursePoliciesThunk } from '../store/slices/policiesSlice';

export function usePolicies() {
  const dispatch = useDispatch();
  const {
    tierPolicies,
    pursePolicies,
    status,
    error
  } = useSelector(state => state.policies);

  useEffect(() => {
    if (status.tier === 'idle') {
      dispatch(fetchTierPoliciesThunk());
    }
    if (status.purse === 'idle') {
      dispatch(fetchPursePoliciesThunk());
    }
  }, [dispatch, status.tier, status.purse]);

  return {
    tierPolicies,
    pursePolicies,
    isLoading: status.tier === 'loading' || status.purse === 'loading',
    error: error.tier || error.purse
  };
}