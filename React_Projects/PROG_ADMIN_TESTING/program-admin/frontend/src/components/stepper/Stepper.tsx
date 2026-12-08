import React from 'react';
import { Check } from 'lucide-react';
import type { Step } from '../../types/types';

interface StepperProps {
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

export function Stepper({ steps, currentStep, onStepClick }: StepperProps) {
  return (
    <div className="w-[200px] shrink-0">
      <div className="sticky top-6">
        {steps.map((step, index) => (
          <div key={step.id} className="relative">
            <button
              onClick={() => onStepClick(step.id)}
              className={`flex items-center w-full py-4 ${
                step.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
              }`}
              disabled={step.disabled}
            >
              {/* Step Number/Icon */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                step.completed
                  ? 'bg-success border-success text-on-success'
                  : currentStep === step.id
                  ? 'bg-primary border-primary text-on-primary'
                  : 'border-outline-variant text-on-surface-variant'
              }`}>
                {step.completed ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <step.icon className="w-4 h-4" />
                )}
              </div>
              
              {/* Step Title */}
              <span className={`ml-3 text-sm font-medium truncate ${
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
              <div className="absolute left-4 top-12 w-[2px] h-[calc(100%-24px)] -translate-x-1/2">
                <div className={`h-full rounded-full transition-all ${
                  steps[index].completed
                    ? 'bg-success'
                    : 'bg-outline-variant'
                }`} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}