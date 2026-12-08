import React, { useState, useEffect } from 'react';
import { Card } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { X } from 'lucide-react';
import { ClippableCoupons } from '../components/rewards/ClippableCoupons';
import { ExclusiveOffers } from '../components/rewards/ExclusiveOffers';
import { SurveyQuiz } from '../components/rewards/SurveyQuiz';
import { RewardsWallet } from '../components/rewards/RewardsWallet';
import { MemberBenefits } from '../components/rewards/MemberBenefits';
import { toast } from 'react-toastify';
import clsx from 'clsx';
import { Sweepstakes } from '../components/rewards/Sweepstakes';
import { Interests } from '../components/rewards/Interests';

const tabs = [
  { id: 'wallet', label: 'Rewards Wallet' },
  // { id: 'benefits', label: 'Member Benefits' },
  { id: 'offers', label: 'Exclusive Offers' },
  { id: 'coupons', label: 'Clippable Coupons' },
  { id: 'interest', label: 'Interest' },
  { id: 'sweepstakes', label: 'Sweepstakes' },
  { id: 'survey', label: 'Survey' },
];

const RewardsPage = () => {
  const [activeTab, setActiveTab] = useState('wallet');

  // Dismiss all toasts when tab changes
  const handleTabChange = (tabId) => {
    toast.dismiss();
    setActiveTab(tabId);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'wallet':
        return <RewardsWallet />;
      case 'benefits':
        return <MemberBenefits />;
      case 'offers':
        return <ExclusiveOffers />;
      case 'coupons':
        return <ClippableCoupons />;
      case 'interest':
        return <Interests />;
      case 'sweepstakes':
        return <Sweepstakes />;
      case 'survey':
        return <SurveyQuiz />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex space-x-8 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={clsx(
                'py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap',
                activeTab === tab.id
                  ? 'border-black text-black'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              )}
              onClick={() => handleTabChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="py-6">
        {renderTabContent()}
      </div>
    </div>
  );
}

export default RewardsPage;