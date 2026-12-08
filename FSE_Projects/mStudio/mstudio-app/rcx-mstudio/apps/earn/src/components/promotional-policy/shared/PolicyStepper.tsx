import React from 'react';
import { Button } from '@lm-org/rds';
import { CheckCircle, ChevronRight } from 'lucide-react';
import type { PolicyStep } from '../../../types/promotional-policy';

interface PolicyStepperProps {
  steps: PolicyStep[];
  currentStep: number;
  onStepClick: (stepIndex: number) => void;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

const PolicyStepper: React.FC<PolicyStepperProps> = ({
  steps,
  currentStep,
  onStepClick,
  orientation = 'vertical',
  className = ''
}) => {
  if (orientation === 'horizontal') {
    return (
      <div className={`flex items-center space-x-4 ${className}`}>
        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isActive = index === currentStep;
          const isClickable = index <= currentStep || isCompleted;
          
          return (
            <React.Fragment key={step.id}>
              <div className="flex items-center">
                <Button
                  variant={isActive ? 'filled' : 'outlined'}
                  size="medium"
                  onClick={() => isClickable && onStepClick(index)}
                  disabled={!isClickable}
                  startIcon={
                    isCompleted ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <step.icon className="w-4 h-4" />
                    )
                  }
                  className={`min-w-0 ${
                    isActive 
                      ? 'bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary]' 
                      : isCompleted
                      ? 'bg-[--md-sys-color-success] text-[--md-sys-color-on-success]'
                      : ''
                  }`}
                >
                  <div className="text-left">
                    <div className="font-medium text-sm">{step.title}</div>
                    <div className="text-xs opacity-75">{step.description}</div>
                  </div>
                </Button>
              </div>
              {index < steps.length - 1 && (
                <ChevronRight className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {steps.map((step, index) => {
        const isCompleted = index < currentStep;
        const isActive = index === currentStep;
        const isClickable = index <= currentStep || isCompleted;
        
        return (
          <div
            key={step.id}
            className={`flex items-start space-x-3 p-3 rounded-lg cursor-pointer transition-all duration-200 ${
              isActive
                ? 'bg-[--md-sys-color-primary-container] border border-[--md-sys-color-primary]'
                : isClickable
                ? 'hover:bg-[--md-sys-color-surface-container-hover]'
                : 'opacity-50 cursor-not-allowed'
            }`}
            onClick={() => isClickable && onStepClick(index)}
          >
            <div className="flex-shrink-0 mt-1">
              {isCompleted ? (
                <CheckCircle className="w-5 h-5 text-[--md-sys-color-success]" />
              ) : (
                <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                  isActive 
                    ? 'bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary]' 
                    : 'bg-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface-variant]'
                }`}>
                  <step.icon className="w-3 h-3" />
                </div>
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <h4 className={`font-medium text-sm ${
                isActive 
                  ? 'text-[--md-sys-color-primary]' 
                  : 'text-[--md-sys-color-on-surface]'
              }`}>
                {step.title}
              </h4>
              <p className="text-xs text-[--md-sys-color-on-surface-variant] mt-1">
                {step.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PolicyStepper;
