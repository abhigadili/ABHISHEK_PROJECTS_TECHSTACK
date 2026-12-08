import React from 'react';
import { Mail, Phone, CreditCard, Calendar, MapPin, User, Award, Star } from 'lucide-react';
import { Card } from '../shared/Card';
import { TierBadge } from '../shared/TierBadge';
import { formatDate } from '../../utils/formatter';

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="grid grid-cols-[24px_1fr] gap-3 items-start py-2">
      <div className="flex items-center justify-center w-6 h-6 bg-gray-50 rounded-lg">
        <Icon className="w-4 h-4 text-gray-500" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</p>
        <p
          className="text-sm font-medium text-gray-900 truncate"
          title={value}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

export function MemberSection({ memberData, tierStatus }) {
  const primaryTier = memberData?.tiers.find(t => t.primary);
  const pointsBalance = memberData?.purses?.find(p => p.name === "Combined Points")?.availBalance || 0;

  // Get header styles based on tier name
  const getHeaderStyles = (tierName) => {
    if (tierName.toLowerCase().includes('elite')) {
      return {
        background: 'linear-gradient(135deg, #1a1a1a 0%, #333333 100%)',
        badgeBg: 'rgba(255, 255, 255, 0.15)',
        badgeBorder: 'rgba(255, 255, 255, 0.3)',
        iconColor: '#FFD700'
      };
    }
    return {
      background: 'linear-gradient(135deg, #2C5282 0%, #4299E1 100%)',
      badgeBg: 'rgba(255, 255, 255, 0.15)',
      badgeBorder: 'rgba(255, 255, 255, 0.3)',
      iconColor: '#FFFFFF'
    };
  };

  return (
    <Card className="p-6 h-full flex flex-col">
      {/* Welcome Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight mb-2">
          Welcome,
        </h2>
        <h3 className="text-3xl font-bold text-gray-900 tracking-tight truncate" title={`${memberData?.firstName} ${memberData?.lastName}`}>
          {memberData?.firstName} {memberData?.lastName}
        </h3>
      </div>

      {/* Tier Status Section */}
      <div className="space-y-4 mb-8">
        <div className="flex items-center gap-2 mb-3">
          <Award className="w-4 h-4 text-gray-500" />
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Member Status</h3>
        </div>
        <div className="flex flex-col space-y-2">
          {tierStatus?.map((tier) => {
            const headerStyles = getHeaderStyles(tier.name);
            return (
              <div key={tier.name} className="rounded-lg overflow-hidden">
                <div className="px-3 py-2" style={{ background: headerStyles.background }}>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      {tier.name.toLowerCase().includes('elite') ? (
                        <Award className="w-4 h-4" style={{ color: headerStyles.iconColor }} />
                      ) : (
                        <Star className="w-4 h-4" style={{ color: headerStyles.iconColor }} />
                      )}
                      <h4 className="text-sm font-medium text-white tracking-tight">{tier.name}</h4>
                    </div>
                    <span 
                      className="px-2.5 py-0.5 rounded-full text-xs font-medium text-white backdrop-blur-sm border"
                      style={{ 
                        backgroundColor: headerStyles.badgeBg,
                        borderColor: headerStyles.badgeBorder
                      }}
                    >
                      {tier.status}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Contact Info Section */}
      {memberData && (
        <div className="space-y-4 mt-auto">
          <div className="flex items-center gap-2 mb-3">
            <User className="w-4 h-4 text-gray-500" />
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Account Details</h3>
          </div>
          <div className="space-y-1">
            <InfoRow
              icon={Mail}
              label="E-mail Address"
              value={memberData?.email || 'Not provided'}
            />
            <InfoRow
              icon={Phone}
              label="Phone Number"
              value={memberData?.phone || 'Not provided'}
            />
            <InfoRow
              icon={CreditCard}
              label="Member ID"
              value={memberData?.loyaltyId}
            />
            <InfoRow
              icon={Calendar}
              label="Member Since"
              value={formatDate(memberData?.memberSince)}
            />
            <InfoRow
              icon={MapPin}
              label="Address"
              value={memberData?.address || 'Not provided'}
            />
          </div>
        </div>
      )}
    </Card>
  );
}