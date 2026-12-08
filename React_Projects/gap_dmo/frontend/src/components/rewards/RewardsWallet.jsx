import React, { useState, useEffect, useContext } from 'react';
import { LoyaltyContext } from '../../App';
import { useMemberData } from '../../hooks/useMemberData';
import { fetchRewardPolicies, fetchMemberRewards, redeemReward } from '../../services/rewardService';
import { Card } from '../shared/Card';
import { Button } from '../shared/Button';
import { X } from 'lucide-react';
import { formatNumber } from '../../utils/formatter';
import { useSelector } from 'react-redux';


export function RewardsWallet() {
  const { loyaltyId } = useContext(LoyaltyContext);
  const { memberData, refetch: refetchMemberData } = useMemberData(loyaltyId);
  const [rewards, setRewards] = useState([]);
  const [memberRewards, setMemberRewards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showRedemptionPopup, setShowRedemptionPopup] = useState(false);
  const [selectedReward, setSelectedReward] = useState(null);
  const { selectedLocation } = useSelector(state => state.location);

  const pointsBalance = memberData?.purses?.find(p => p.name === 'Points')?.availBalance || 0;
  const availableVouchers = rewards.filter((voucher) => (voucher.cost > 0 && voucher.cost <= pointsBalance))

  useEffect(() => {
    const loadRewards = async () => {
      if (!memberData?.tiers) return;

      try {
        setLoading(true);
        const primaryTier = memberData.tiers.find(t => t.primary);
        const [rewardPolicies, memberRewardsResponse] = await Promise.all([
          fetchRewardPolicies({
            policyId: primaryTier.policyId,
            level: { name: primaryTier.level.name }
          }),
          fetchMemberRewards(memberData.memberId)
        ]);

        setRewards(rewardPolicies);
        setMemberRewards(memberRewardsResponse.flatMap((voucher) => voucher.rewards) || []);
      } catch (err) {
        setError('Failed to load rewards');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadRewards();
  }, [memberData]);

  useEffect(() => {
    handleRedeem();
  }, [selectedReward])

  const handleRedeemClick = (reward) => {
    setSelectedReward(reward);
  };

  const handleRedeem = async () => {
    if (!selectedReward || !memberData) return;

    try {
      await redeemReward(loyaltyId, selectedLocation.number, selectedReward.name);

      // Refresh member rewards and member data
      const memberRewardsResponse = await fetchMemberRewards(memberData.memberId);
      setMemberRewards(memberRewardsResponse || []);
      await refetchMemberData();

      setShowRedemptionPopup(false);
      setSelectedReward(null);
    } catch (err) {
      console.error('Failed to redeem reward:', err);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading rewards...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-600">{error}</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">Rewards Wallet</h2>
        <div className="flex items-center gap-4">
          <span className="text-sm">Available Points: {formatNumber(pointsBalance)}</span>
          <Button variant="primary" onClick={() => setShowRedemptionPopup(true)} disabled={!availableVouchers.length}>
            Buy with Points
          </Button>
        </div>
      </div>

      {memberRewards.length === 0 ? (
        <p className="text-center py-8 text-gray-600">No rewards available in the wallet.</p>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {memberRewards.map((reward) => (
            <Card key={reward._id} className="p-4">
              <div className="flex items-start space-x-4">
                <img
                  src="/logo.svg"
                  alt={reward.name}
                  className="w-16 h-16"
                />
                <div className="flex-1">
                  <h3 className="text-lg font-bold">{reward.name}</h3>
                  <p className="text-gray-600">{reward.desc}</p>
                  {reward.expiryDate && (
                    <p className="text-sm text-gray-500 mt-2">
                      Expires: {new Date(reward.expiryDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Redemption Catalog Popup */}
      {showRedemptionPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Redemption Catalog</h2>
              <button
                onClick={() => {
                  setShowRedemptionPopup(false);
                  setSelectedReward(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rewards.filter((reward) => reward.cost).map((reward) => (
                <div key={reward._id} className="flex flex-col bg-white rounded-lg border border-secondary-200 shadow-sm overflow-hidden">
                  <div className="p-6 flex-1">
                    <div className="flex justify-center mb-4">
                      <img
                        src="/logo.svg"
                        alt={reward.name}
                        className="w-24 h-24"
                      />
                    </div>
                    <h3 className="text-xl font-bold mb-2">{reward.name}</h3>
                    <p className="text-gray-600 mb-4">{reward.desc}</p>
                    <p className="text-sm text-gray-500 mb-4">
                      {formatNumber(reward.cost)} Points
                    </p>
                  </div>
                  <div className="p-4 border-t border-gray-200">
                    <Button
                      variant="primary"
                      className="w-full"
                      disabled={pointsBalance < reward.cost}
                      onClick={() => handleRedeemClick(reward)}
                    >
                      Buy with Points
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}