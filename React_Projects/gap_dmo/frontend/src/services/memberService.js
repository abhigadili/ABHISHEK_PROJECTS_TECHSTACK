import ApiClient from './apiClient';
import { RCX_API_URL } from '../config';

export async function fetchMemberData(loyaltyId) {
    try {
        // If loyaltyId is undefined, try to get it from localStorage
        const effectiveLoyaltyId = loyaltyId || localStorage.getItem('lid');

        if (!effectiveLoyaltyId) {
            throw new Error('No loyalty ID available');
        }

        const response = await ApiClient.get(
            `${RCX_API_URL}/api/v1/members/${effectiveLoyaltyId}/profile?linked=true&divide=true`
        );

        if (!response || response.length === 0 || !response[0].member) {
            throw new Error('No member data found');
        }

        const primaryMember = response[0].member;
        const purseMap = new Map(
            primaryMember.purses.map((purse) => [purse.name, purse.availBalance])
        );

        // Iterate over the remaining members and sum their purse balances
        response.slice(1).forEach((memberData) => {
            memberData.member.purses.forEach((purse) => {
                if (purseMap.has(purse.name)) {
                    purseMap.set(
                        purse.name,
                        (purseMap.get(purse.name) || 0) + purse.availBalance
                    );
                }
            });
        });

        // Update the first member's purses with the aggregated balances
        primaryMember.purses.forEach((purse) => {
            purse.availBalance = purseMap.get(purse.name) || 0;
        });

        const memberData = {
            firstName: primaryMember.firstName,
            lastName: primaryMember.lastName,
            loyaltyId: effectiveLoyaltyId,
            memberSince: primaryMember.enrollDate,
            email: primaryMember.email,
            tiers: primaryMember.tiers,
            daysSinceLastTransaction: 0,
            purses: primaryMember.purses,
            memberId: primaryMember._id,
            phone: primaryMember.cellPhone,
            address: primaryMember.address
        };

        return memberData;
    } catch (error) {
        console.error('Error fetching member data:', error);
        throw error;
    }
}
