import { useAppContext } from "../../components/AppContext";
import ApiClient from "../api/apiClient";

// Define types for Purse, Member, and API Response
interface Purse {
    name: string;
    availBalance: number;
}

interface Member {
    firstName: string;
    lastName: string;
    enrollDate: string;
    email: string;
    tiers: string[];
    _id: string;
    cellPhone?: string;
    address?: string;
    purses: Purse[];
    loyaltyId: string;
}

interface MemberResponse {
    member: Member;
}

// Define the function to fetch member data
export async function fetchMemberData(endPoint: string, loyaltyId?: string,): Promise<Member | null> {
    try {


        // If loyaltyId is undefined, try to get it from localStorage
        const effectiveLoyaltyId = loyaltyId || localStorage.getItem("lid");

        if (!effectiveLoyaltyId) {
            throw new Error("No loyalty ID available");
        }

        // Fetch member data from API
        const response: MemberResponse[] = await ApiClient.get(
            `${endPoint}/api/v1/members/${effectiveLoyaltyId}/profile?linked=true&divide=true`
        );

        if (!response || response.length === 0 || !response[0].member) {
            throw new Error("No member data found");
        }

        const primaryMember = response[0].member;
        const purseMap = new Map<string, number>(
            primaryMember.purses.map((purse) => [purse.name, purse.availBalance])
        );

        // Iterate over the remaining members and sum their purse balances
        response.slice(1).forEach((memberData) => {
            memberData.member.purses.forEach((purse) => {
                purseMap.set(purse.name, (purseMap.get(purse.name) || 0) + purse.availBalance);
            });
        });

        // Update the first member's purses with the aggregated balances
        primaryMember.purses.forEach((purse) => {
            purse.availBalance = purseMap.get(purse.name) || 0;
        });

        const memberData: Member = {
            firstName: primaryMember.firstName,
            lastName: primaryMember.lastName,
            enrollDate: primaryMember.enrollDate,
            email: primaryMember.email,
            tiers: primaryMember.tiers,
            _id: primaryMember._id,
            cellPhone: primaryMember.cellPhone,
            address: primaryMember.address,
            purses: primaryMember.purses,
            loyaltyId: (loyaltyId || localStorage.getItem("lid")) ?? ''
        };

        return memberData;
    } catch (error) {
        console.error("Error fetching member data:", error);
        throw error;
    }
}
