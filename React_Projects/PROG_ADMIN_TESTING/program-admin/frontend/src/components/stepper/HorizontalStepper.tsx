import React from 'react';
import { Check } from 'lucide-react';
import type { Step } from '../../types/types';

interface HorizontalStepperProps {
  steps: Array<{
    id: Step;
    title: string;
    icon: React.ElementType;
    completed: boolean;
    disabled: boolean;
  }>;
  currentStep: Step;
  onStepClick: (stepId: Step) => void;
}

export function HorizontalStepper({ steps, currentStep, onStepClick }: HorizontalStepperProps) {
  return (
    <div className="w-full mb-8">
      <div className="flex items-center">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            {/* Step */}
            <div className="flex-1 flex flex-col items-center relative">
              <button
                onClick={() => onStepClick(step.id)}
                className={`flex flex-col items-center ${
                  step.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
                }`}
                disabled={step.disabled}
              >
                {/* Step Number/Icon */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all z-10 ${
                  step.completed
                    ? 'bg-success border-success text-on-success'
                    : currentStep === step.id
                    ? 'bg-primary border-primary text-on-primary'
                    : 'border-outline-variant text-on-surface-variant'
                }`}>
                  {step.completed ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </div>
                
                {/* Step Title */}
                <span className={`mt-2 text-sm font-medium ${
                  currentStep === step.id 
                    ? 'text-primary' 
                    : step.completed
                    ? 'text-on-surface'
                    : 'text-on-surface-variant'
                }`}>
                  {step.title}
                </span>
              </button>
              
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="absolute top-5 left-1/2 w-full h-[2px]">
                  <div className={`h-full transition-all ${
                    step.completed
                      ? 'bg-success'
                      : 'bg-outline-variant'
                  }`} />
                </div>
              )}
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}