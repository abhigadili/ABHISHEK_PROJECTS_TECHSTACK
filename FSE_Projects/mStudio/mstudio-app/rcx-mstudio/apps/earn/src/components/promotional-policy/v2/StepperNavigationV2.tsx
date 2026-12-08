import React from 'react';
import {
  Zap,
  Gift,
  Users,
  Calendar,
  MapPin,
  Settings,
  Shield,
  CheckCircle,
} from 'lucide-react';

interface StepperNavigationV2Props {
  currentStep: number;
  setCurrentStep: (step: number) => void;
  selectedTrigger: string;
}

const StepperNavigationV2: React.FC<StepperNavigationV2Props> = ({
  currentStep,
  setCurrentStep,
  selectedTrigger,
}) => {
  const allSteps = [
    { 
      id: 'trigger', 
      label: 'Promotion Trigger', 
      icon: Zap, 
      description: 'Define the core event that triggers the promotion'
    },
    { 
      id: 'conditions', 
      label: 'Conditions', 
      icon: Settings, 
      description: 'Add transactional requirements for the reward',
      onlyForTransactional: true
    },
    { 
      id: 'offer', 
      label: 'Offer', 
      icon: Gift, 
      description: 'Define the value proposition for the customer'
    },
    { 
      id: 'audience', 
      label: 'Audience', 
      icon: Users, 
      description: 'Define exactly who is eligible for the offer'
    },
    { 
      id: 'schedule', 
      label: 'Schedule', 
      icon: Calendar, 
      description: 'Set the timing and duration of the promotion'
    },
    { 
      id: 'channel', 
      label: 'Locations', 
      icon: MapPin, 
      description: 'Define the location or platform for the promotion',
      onlyForTransactional: true
    },
    { 
      id: 'safeguards', 
      label: 'Safeguards', 
      icon: Shield, 
      description: 'Set business rules and budgetary limits'
    }
  ];

  // Filter steps based on trigger type
  const getVisibleSteps = () => {
    if (selectedTrigger && selectedTrigger !== 'purchase') {
      return allSteps.filter(step => !step.onlyForTransactional);
    }
    return allSteps;
  };

  const visibleSteps = getVisibleSteps();
  
  // Define disabled steps - all steps are now enabled
  const disabledSteps: string[] = [];
  
  // Calculate completed steps - step 0 is the first step, so we add 1
  const completedSteps = currentStep + 1;

  return (
    <div className="w-64 bg-[--md-sys-color-surface-container] border-r border-[--md-sys-color-outline-variant] p-6">
      <div className="space-y-6">
        
        {/* Step Navigation */}
        <div className="space-y-0">
          {visibleSteps.map((step, index) => {
            const isCompleted = index < currentStep;
            const isCurrent = index === currentStep;
            const isDisabled = disabledSteps.includes(step.id);
            
            return (
              <div key={step.id} className="relative">
                <div 
                  className={`flex items-center gap-4 py-3 rounded-lg px-2 transition-colors duration-200 cursor-pointer hover:bg-[--md-sys-color-surface-container-hover] ${
                    isCurrent ? 'bg-[--md-sys-color-primary-container]' : ''
                  }`}
                  onClick={() => setCurrentStep(index)}
                >
                  {/* Step Circle */}
                  <div className="relative flex-shrink-0">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-[1px] transition-all duration-200 ${
                      isCompleted 
                        ? 'bg-[--md-sys-color-success] border-[--md-sys-color-success] text-[--md-sys-color-on-success]'
                        : isCurrent
                        ? 'bg-[--md-sys-color-primary] border-[--md-sys-color-primary] text-[--md-sys-color-on-primary]'
                        : 'bg-[--md-sys-color-surface] border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface-variant]'
                    }`}>
                      {isCompleted ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        <step.icon className="w-5 h-5" />
                      )}
                    </div>
                    
                    {/* Connecting Line */}
                    {index < visibleSteps.length - 1 && (
                      <div className={`absolute top-10 left-1/2 transform -translate-x-1/2 w-[1px] h-16 ${
                        isCompleted 
                          ? 'bg-[--md-sys-color-success]' 
                          : 'bg-[--md-sys-color-outline-variant]'
                      }`} />
                    )}
                  </div>
                  
                  {/* Step Label */}
                  <div className="flex-1">
                    <div className={`text-sm font-medium transition-colors duration-200 ${
                      isCurrent 
                        ? 'text-[--md-sys-color-primary]' 
                        : isCompleted
                        ? 'text-[--md-sys-color-success]'
                        : 'text-[--md-sys-color-on-surface-variant]'
                    }`}>
                      {step.label}
                    </div>
                    <div className={`text-xs transition-colors duration-200 ${
                      isCurrent 
                        ? 'text-[--md-sys-color-primary]' 
                        : 'text-[--md-sys-color-on-surface-variant]'
                    }`}>
                    </div>
                    {isCurrent && (
                      <div className="text-xs text-[--md-sys-color-primary] mt-1">
                        {step.description}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Progress Summary */}
        <div className="bg-[--md-sys-color-primary-container] rounded-lg p-4">
          <h4 className="text-sm font-medium text-[--md-sys-color-on-primary-container] mb-2">
            Progress
          </h4>
          <p className="text-sm text-[--md-sys-color-on-primary-container]">
            {completedSteps} of {visibleSteps.length} steps completed
          </p>
          <div className="w-full bg-white/20 rounded-full h-2 mt-2">
            <div
              className="bg-rds-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${(completedSteps / visibleSteps.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default StepperNavigationV2;
