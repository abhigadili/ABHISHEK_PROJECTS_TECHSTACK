import { PoliciesTable } from '../components/PolciesTable';
import { useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { ApiService } from "../services/APIServices";
import { Layout } from '../components/Layout';
import { setPursePolicies, setTierPolicies, setRewardPolicies } from '../store/slices/authSlice';
import { useDispatch } from 'react-redux';
import { useAppDispatch } from '../hooks/useAuth';

interface PoliciesPageProps {
  onCreatePolicy: () => void;
}

export function PoliciesPage() {
  const selectedProgram = useSelector((state: any) => state.auth.selectedProgram);
  const selectedPromoFolder = useSelector((state: any) => state.auth.selectedPromoFolder);
  const [pursePolicies, setPursePoliciesState] = useState('');
  const [rewardPolicies, setRewardPoliciesState] = useState('');
  const dispatch = useAppDispatch();

  const [policies, setPolicies] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchPolicies = async (policyType: string) => {
    if (!selectedProgram || (policyType === 'Promo' && !selectedPromoFolder)) return [];

    try {
      const data = await ApiService.getPolicies(policyType, selectedProgram, selectedPromoFolder?.id);
      if (policyType === 'Purse') {
        setPursePoliciesState(data)
        dispatch(setPursePolicies(data));
      } else if (policyType === 'Tier') {
        setTierPolicies(data[0].levels.map((a: any) => ({ ...a, id: a._id, policyId: data[0]._id })));
        dispatch(setTierPolicies(data[0].levels.map((a: any) => ({ ...a, id: a._id, policyId: data[0]._id }))))
      } else if (policyType === 'Reward') {
        setRewardPoliciesState(data)
        dispatch(setRewardPolicies(data));
      }
      return data.map((policy: any) => ({
        ...policy,
        status: 'Active',
        description: policy.desc ?? '',
        type: policyType,
      }));

    } catch (err) {
      console.log(`Failed to fetch ${policyType} policies`);
      return [];
    }
  };

  const fetchAllPolicies = async () => {
    setLoading(true);
    setPolicies([]);

    try {
      const [rewardPolicies, pursePolicies, tierPolicies] = await Promise.all([
        fetchPolicies('Reward'),
        fetchPolicies('Purse'),
        fetchPolicies('Tier'),
      ]);

      setPolicies([...rewardPolicies, ...pursePolicies]);
    } catch (err) {
      console.log('Failed to fetch policies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedProgram) {
      fetchAllPolicies();
    }
  }, [selectedProgram]);

  const fetchPromoPolicies = async () => {
    setLoading(true);
    
    try {
      if (selectedProgram && selectedPromoFolder) {
        const promoPolicies = await fetchPolicies('Promo');
        
        setPolicies(currentPolicies => {
          const nonPromoPolicies = currentPolicies.filter(policy => policy.type !== 'Promo');
          return [...nonPromoPolicies, ...promoPolicies];
        });
      }
    } catch (err) {
      console.log('Failed to fetch promo policies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedProgram && selectedPromoFolder) {
      fetchPromoPolicies();
    }
  }, [selectedPromoFolder]);

  return (
    <div className="w-full">
      <PoliciesTable policies={policies} refreshPolicies={fetchAllPolicies} />
    </div>
  );
}
