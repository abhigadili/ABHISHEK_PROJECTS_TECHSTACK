import { Star } from 'lucide-react';
import React from 'react';

interface MemberStatusProps {
  member: any;
}

const MemberStatus: React.FC<MemberStatusProps> = ({ member }) => {
  const currentTier = member.member?.tiers?.find((tier: any) => tier.primary);

  return (
    <div className="bg-black bg-opacity-50 rounded-lg p-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
          <Star className="w-6 h-6 text-amber-700" />
        <div>
          <p className="text-white font-medium">Member - {member.member.firstName} {member.member.lastName}</p>
          <p className="text-sm text-gray-300">Tier - {currentTier?.level.name}</p>
        </div>
      </div>
    </div>
  );
};

export default MemberStatus;