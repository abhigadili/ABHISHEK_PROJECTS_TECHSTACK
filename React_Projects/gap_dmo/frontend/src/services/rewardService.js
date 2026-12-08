import ApiClient from './apiClient';
import { RCX_API_URL } from '../config';

export async function fetchRewardPolicies(currentTier) {
  try {
    const query = {
      intendedUse: "Reward",
      $or: [{
        tierPolicyLevels: { $exists: false }
      },
      { tierPolicyLevels: { $size: 0 } },
      {
        tierPolicyLevels: {
          $elemMatch: {
            policyId: currentTier.policyId,
            level: currentTier.level.name
          }
        }
      }]
    };

    const response = await ApiClient.get(
      `${RCX_API_URL}/api/v1/rewardpolicies?query=${JSON.stringify(query)}`
    );
    return response;
  } catch (error) {
    console.error('Error fetching reward policies:', error);
    throw error;
  }
}

export async function fetchMemberRewards(memberId) {
  try {
    const response = await ApiClient.get(
      `${RCX_API_URL}/api/v1/members/${memberId}/offers?filter=rewards`
    );
    return response;
  } catch (error) {
    console.error('Error fetching member rewards:', error);
    throw error;
  }
}

export async function redeemReward(loyaltyId, location, rewardName) {
  try {
    const response = await ApiClient.post(
      `${RCX_API_URL}/api/v1/activity`,
      {
        type: "Redemption",
        date: new Date().toISOString(),
        srcChannelType: "Web",
        loyaltyID: loyaltyId,
        couponCode: rewardName,
        srcChannelID: location,
        currencyCode: 'Points'
      }
    );
    return response;
  } catch (error) {
    console.error('Error redeeming reward:', error);
    throw error;
  }
}