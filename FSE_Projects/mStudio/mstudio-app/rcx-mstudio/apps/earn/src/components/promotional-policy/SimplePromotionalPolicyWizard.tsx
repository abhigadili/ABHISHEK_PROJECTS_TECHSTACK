import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import EarnBurnOverview from './EarnBurnOverview';
import AdvancedRules from './AdvancedRules';
import PromotionWizardV2 from './v2/PromotionWizardV2';
import Dashboard from '../Dashboard';

const SimplePromotionalPolicyWizard: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();


  const renderMainContent = () => {
    const path = location.pathname;
    
    // Handle V2 create-promotion routes FIRST (most specific) - both with and without /earn/ prefix
    if (path === '/earn/earn-burn-overview/create-promotion-new' || 
        path === '/earn-burn-overview/create-promotion-new' ||
        path.includes('/create-promotion-new')) {
      return <PromotionWizardV2 onBack={() => navigate('/earn/earn-burn-overview')} />;
    }
    
    // Handle create promotion routes - both with and without /earn/ prefix
    if (path === '/earn/earn-burn-overview/create-promotion-old' || 
        path === '/earn-burn-overview/create-promotion-old' ||
        path.includes('/create-promotion-old')) {
      return <EarnBurnOverview view="create" />;
    }
    
    // Handle different paths - updated to match host app navigation
    if (path === '/' || path === '/earn/dashboard' || path === '/dashboard') {
      return <Dashboard />;
    } else if (path === '/earn/earnings' || path === '/earn/earn-burn-overview' || path === '/earn-burn-overview' || path.startsWith('/earn/earn-burn-overview/')) {
      return <EarnBurnOverview view="overview" />;
    } else if (path === '/earn/advanced-rules' || path === '/advanced-rules') {
      return (
        <div className="p-6 flex flex-col items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-[--md-sys-color-on-surface] mb-2">
              Advanced Rules
            </h2>
            <p className="text-lg text-[--md-sys-color-on-surface-variant] mb-4">
              Coming Soon!
            </p>
            <p className="text-[--md-sys-color-on-surface-variant] max-w-md">
              This feature is currently under development. Advanced rules configuration will be available soon.
            </p>
          </div>
        </div>
      );
    } else if (path === '/earn/others' || path === '/others') {
      return (
        <div className="p-6 flex flex-col items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-[--md-sys-color-on-surface] mb-2">
              Others
            </h2>
            <p className="text-lg text-[--md-sys-color-on-surface-variant] mb-4">
              Coming Soon!
            </p>
            <p className="text-[--md-sys-color-on-surface-variant] max-w-md">
              This feature is currently under development. Additional settings and configurations will be available soon.
            </p>
          </div>
        </div>
      );
    }
    
    // Default to dashboard
    return <Dashboard />;
  };






  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-auto">
        {renderMainContent()}
      </div>
    </div>
  );
};

export default SimplePromotionalPolicyWizard;

