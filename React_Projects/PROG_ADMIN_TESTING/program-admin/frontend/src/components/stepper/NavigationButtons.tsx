import React from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import type { Step, PolicyType } from '../../types/types';

interface NavigationButtonsProps {
  currentStep: Step;
  onBack: () => void;
  onContinue: () => void;
  isNextDisabled?: boolean;
  selectedPolicyType?: PolicyType | null;
  selectedTemplate?: boolean;
}

export function NavigationButtons({ 
  currentStep, 
  onBack, 
  onContinue, 
  isNextDisabled = false,
  selectedPolicyType,
  selectedTemplate
}: NavigationButtonsProps) {
  // Determine if the button should be disabled based on current step and selections
  const isDisabled = isNextDisabled || 
    (currentStep === 'policy' && !selectedPolicyType) ||
    (currentStep === 'template' && selectedPolicyType === 'promo' && !selectedTemplate);

  return (
    <div className="border-t border-outline-variant mt-8 pt-6 flex items-center justify-between">
      <button
        onClick={onBack}
        className={`px-6 py-3 rounded-lg transition-colors flex items-center gap-2 ${
          currentStep === 'policy'
            ? 'text-on-surface-variant cursor-not-allowed'
            : 'text-on-surface hover:bg-gray-50'
        }`}
        disabled={currentStep === 'policy'}
      >
        <ChevronLeft className="w-5 h-5" />
        Back
      </button>
      <button 
        onClick={onContinue}
        className={`px-6 py-3 rounded-lg transition-colors flex items-center gap-2 ${
          isDisabled
            ? 'bg-gray-50 text-on-surface-variant cursor-not-allowed'
            : 'bg-primary text-on-primary hover:bg-primary/90'
        }`}
        disabled={isDisabled}
      >
        {currentStep === 'review' ? 'Publish Policy' : 'Continue'}
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}