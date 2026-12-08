import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Breadcrumbs,
  Card,
  SplitButton
} from '@lm-org/rds';
import {
  ArrowLeft,
  ArrowRight,
  Save,
  Eye,
  CheckCircle,
  Zap,
  Gift,
  Users,
  Calendar,
  MapPin,
  Settings,
  Shield
} from 'lucide-react';
import PromotionTrigger from './PromotionTrigger';
import TheOffer from './TheOffer';
import TheAudience from './TheAudience';
import TheSchedule from './TheSchedule';
import TheChannel from './TheChannel';
import TheConditions from './TheConditions';
import TheSafeguards from './TheSafeguards';
import StepperNavigationV2 from './StepperNavigationV2';
import PromotionTriggerSkeleton from './PromotionTriggerSkeleton';
import TheOfferSkeleton from './TheOfferSkeleton';
import TheAudienceSkeleton from './TheAudienceSkeleton';
import TheScheduleSkeleton from './TheScheduleSkeleton';
import TheChannelSkeleton from './TheChannelSkeleton';
import TheConditionsSkeleton from './TheConditionsSkeleton';
import TheSafeguardsSkeleton from './TheSafeguardsSkeleton';

interface PromotionWizardV2Props {
  onBack: () => void;
}

const PromotionWizardV2: React.FC<PromotionWizardV2Props> = ({ onBack }) => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [splitButtonValue, setSplitButtonValue] = useState('');
  
  // Handle split button actions
  const handleSplitButtonAction = (value: string) => {
    setSplitButtonValue(value);
    switch (value) {
      case 'draft':
        alert('Saving as draft...');
        break;
      case 'preview':
        alert('Opening preview...');
        break;
      default:
        break;
    }
  };
  
  // Step data
  const [selectedTrigger, setSelectedTrigger] = useState('');
  const [promotionType, setPromotionType] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Simulate loading when step changes
  React.useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000); // 1 second loading time

    return () => clearTimeout(timer);
  }, [currentStep]);

  const getStepId = (stepIndex: number) => {
    const allSteps = ['trigger', 'conditions', 'offer', 'audience', 'schedule', 'channel', 'safeguards'];
    
    // Filter steps based on trigger type
    let filteredSteps = allSteps;
    
    // Remove channel and conditions for non-transactional triggers
    if (selectedTrigger && selectedTrigger !== 'purchase') {
      filteredSteps = filteredSteps.filter(step => !['channel', 'conditions'].includes(step));
    }
    
    return filteredSteps[stepIndex];
  };

  const currentStepId = getStepId(currentStep);

  const getMaxStep = () => {
    const allSteps = ['trigger', 'conditions', 'offer', 'audience', 'schedule', 'channel', 'safeguards'];
    
    // Filter steps based on trigger type
    let filteredSteps = allSteps;
    
    // Remove channel and conditions for non-transactional triggers
    if (selectedTrigger && selectedTrigger !== 'purchase') {
      filteredSteps = filteredSteps.filter(step => !['channel', 'conditions'].includes(step));
    }
    
    return filteredSteps.length - 1; // Return last index
  };

  const nextStep = () => {
    if (currentStep < getMaxStep()) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const resetToStep1 = () => {
    setCurrentStep(0);
    setSelectedTrigger('');
    setPromotionType('');
  };

  const getNextButtonText = () => {
    if (currentStep === getMaxStep()) {
      return 'Complete Promotion Setup';
    }
    
    // Get the actual filtered steps based on trigger type
    const allSteps = ['trigger', 'conditions', 'offer', 'audience', 'schedule', 'channel', 'safeguards'];
    let filteredSteps = allSteps;
    
    // Remove channel and conditions for non-transactional triggers
    if (selectedTrigger && selectedTrigger !== 'purchase') {
      filteredSteps = filteredSteps.filter(step => !['channel', 'conditions'].includes(step));
    }
    
    // Get the next step
    const nextStepId = filteredSteps[currentStep + 1];
    
    // Map step IDs to user-friendly names
    const stepDisplayNames = {
      'trigger': 'Trigger',
      'offer': 'Offer',
      'audience': 'Audience',
      'schedule': 'Schedule',
      'channel': 'Locations',
      'conditions': 'Conditions',
      'safeguards': 'Safeguards'
    };
    
    const nextStepName = stepDisplayNames[nextStepId] || 'Next Step';
    return `Continue to ${nextStepName}`;
  };

  const renderStepContent = () => {
    // Show skeleton loading while transitioning between steps
    if (isLoading) {
      switch (currentStepId) {
        case 'trigger':
          return <PromotionTriggerSkeleton />;
        case 'offer':
          return <TheOfferSkeleton />;
        case 'audience':
          return <TheAudienceSkeleton />;
        case 'schedule':
          return <TheScheduleSkeleton />;
        case 'channel':
          return <TheChannelSkeleton />;
        case 'conditions':
          return <TheConditionsSkeleton />;
        case 'safeguards':
          return <TheSafeguardsSkeleton />;
        default:
          return null;
      }
    }

    // Show actual content when not loading
    switch (currentStepId) {
      case 'trigger':
        return (
          <PromotionTrigger
            selectedTrigger={selectedTrigger}
            onTriggerChange={setSelectedTrigger}
            onNext={nextStep}
          />
        );
      case 'offer':
        return (
          <TheOffer
            selectedTrigger={selectedTrigger}
            promotionType={promotionType}
            onPromotionTypeChange={setPromotionType}
            onResetToStep1={resetToStep1}
          />
        );
      case 'audience':
        return (
          <TheAudience />
        );
      case 'schedule':
        return (
          <TheSchedule />
        );
      case 'channel':
        return (
          <TheChannel />
        );
      case 'conditions':
        return (
          <TheConditions />
        );
      case 'safeguards':
        return (
          <TheSafeguards />
        );
      default:
        return null;
    }
  };

  const canProceed = () => {
    switch (currentStepId) {
      case 'trigger':
        return selectedTrigger !== '';
      case 'offer':
        return promotionType !== '';
      default:
        return true;
    }
  };

  return (
    <div className="h-full flex flex-col !bg-white">
      {/* Header with Breadcrumbs and Actions */}
      <div className="border-b border-[--md-sys-color-outline-variant] px-6 py-3">
        <div className="flex items-center justify-between">
          <Breadcrumbs
            items={[
              { label: 'Promotions', href: '#', onClick: () => navigate('/earn/earn-burn-overview') },
              { label: 'Create Promotion (New)', href: '#' }
            ]}
          />
          <div className="flex items-center gap-2">
            <Button variant="text" onClick={onBack}>
              Cancel
            </Button>
            {currentStep > 0 && (
              <SplitButton
                primaryAction={{
                  label: 'Save',
                  onClick: () => alert('Saving promotion...')
                }}
                options={[
                  { label: 'Save', value: 'save', icon: <Save className="w-4 h-4" /> },
                  { label: 'Save as Draft', value: 'draft', icon: <Save className="w-4 h-4" /> },
                  { label: 'Preview', value: 'preview', icon: <Eye className="w-4 h-4" /> }
                ]}
                value={splitButtonValue}
                onChange={handleSplitButtonAction}
                variant="filled"
                color="primary"
                aria-label="Promotion actions"
              />
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Step Navigation (hidden on Step 0 and until trigger is selected) */}
        {selectedTrigger && currentStep > 0 && (
          <StepperNavigationV2
            currentStep={currentStep}
            setCurrentStep={setCurrentStep}
            selectedTrigger={selectedTrigger}
          />
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col earn-stepper-v2">
          {/* Step Content */}
          <div className="flex-1 overflow-auto">
            {renderStepContent()}
          </div>

          {/* Step Navigation Buttons (hidden on Step 0 and until trigger is selected) */}
          {selectedTrigger && currentStep > 0 && (
            <div className="border-t border-[--md-sys-color-outline-variant] p-4 bg-[--md-sys-color-surface]">
              <div className="flex items-center justify-between">
                <Button
                  variant="outlined"
                  onClick={prevStep}
                  disabled={currentStep === 0}
                  startIcon={<ArrowLeft className="w-4 h-4" />}
                >
                  Previous
                </Button>
                <div className="flex items-center gap-2">
                  <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                    Step {currentStep + 1} of {getMaxStep() + 1}
                  </p>
                </div>
                <Button
                  onClick={nextStep}
                  disabled={currentStep === getMaxStep() || !canProceed()}
                  endIcon={<ArrowRight className="w-4 h-4" />}
                >
                  {getNextButtonText()}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PromotionWizardV2;
