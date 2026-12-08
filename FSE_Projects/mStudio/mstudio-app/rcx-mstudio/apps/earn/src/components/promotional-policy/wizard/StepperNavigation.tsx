import React from 'react';
import {
  Sparkles,
  Settings,
  Calendar,
  Package,
  MapPin,
  Users,
  CheckCircle,
  Gift,
} from 'lucide-react';

interface StepperNavigationProps {
  currentStep: number;
  setCurrentStep: (step: number) => void;
  onBackToTemplateSelection: () => void;
}

const StepperNavigation: React.FC<StepperNavigationProps> = ({
  currentStep,
  setCurrentStep,
  onBackToTemplateSelection,
}) => {
  const steps = [
    { id: 0, label: 'Select Promo', icon: Sparkles, completed: true, isTemplateSelection: true },
    { id: 1, label: 'Threshold Config', icon: Settings, completed: currentStep > 1 },
    { id: 2, label: 'Offer Config', icon: Gift, completed: currentStep > 2 },
    { id: 3, label: 'Schedule', icon: Calendar, completed: currentStep > 3 },
    { id: 4, label: 'Products', icon: Package, completed: currentStep > 4 },
    { id: 5, label: 'Locations', icon: MapPin, completed: currentStep > 5 },
    { id: 6, label: 'Members', icon: Users, completed: currentStep > 6 },
    { id: 7, label: 'Review & Publish', icon: CheckCircle, completed: false }
  ];

  return (
    <div className="w-64 bg-[--md-sys-color-surface-container] border-r border-[--md-sys-color-outline-variant] p-6">
      <div className="space-y-6">
        
        {/* Step Navigation */}
        <div className="space-y-0">
          {steps.map((step, index) => (
            <div key={step.id} className="relative">
              <div 
                className={`flex items-center gap-4 py-3 cursor-pointer hover:bg-[--md-sys-color-surface-container-hover] rounded-lg px-2 transition-colors duration-200 ${
                  currentStep === step.id ? 'bg-[--md-sys-color-primary-container]' : ''
                } ${step.id > 2 && currentStep < 2 ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={() => {
                  // Handle template selection step
                  if (step.isTemplateSelection) {
                    onBackToTemplateSelection();
                    return;
                  }
                  // Prevent skipping the Config step (step 1)
                  if (step.id > 2 && currentStep < 2) {
                    return;
                  }
                  setCurrentStep(step.id);
                }}
              >
                {/* Step Circle */}
                <div className="relative flex-shrink-0">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-[1px] transition-all duration-200 ${
                    step.completed 
                      ? 'bg-[--md-sys-color-success] border-[--md-sys-color-success] text-[--md-sys-color-on-success]'
                      : currentStep === step.id
                      ? 'bg-[--md-sys-color-primary] border-[--md-sys-color-primary] text-[--md-sys-color-on-primary]'
                      : 'bg-[--md-sys-color-surface] border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface-variant]'
                  }`}>
                    {step.completed ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <step.icon className="w-5 h-5" />
                    )}
                  </div>
                  
                  {/* Connecting Line */}
                  {index < steps.length - 1 && (
                    <div className={`absolute top-10 left-1/2 transform -translate-x-1/2 w-[1px] h-16 ${
                      step.completed 
                        ? 'bg-[--md-sys-color-success]' 
                        : 'bg-[--md-sys-color-outline-variant]'
                    }`} />
                  )}
                </div>
                
                {/* Step Label */}
                <div className="flex-1">
                  <div className={`text-sm font-medium transition-colors duration-200 ${
                    currentStep === step.id 
                      ? 'text-[--md-sys-color-primary]' 
                      : step.completed
                      ? 'text-[--md-sys-color-success]'
                      : 'text-[--md-sys-color-on-surface-variant]'
                  }`}>
                    {step.label}
                  </div>
                  {currentStep === step.id && (
                    <div className="text-xs text-[--md-sys-color-primary] mt-1">
                      Current step
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StepperNavigation;
