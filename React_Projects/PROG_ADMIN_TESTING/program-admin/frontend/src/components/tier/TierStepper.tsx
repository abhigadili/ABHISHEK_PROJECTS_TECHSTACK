import React from 'react';
import { FileText, Users, Award, FileCheck } from 'lucide-react';
import type { Step } from '../../types/types';
import { Stepper } from '../stepper/Stepper';

interface TierStepperProps {
  currentStep: Step;
  onStepClick: (stepId: Step) => void;
  completedSteps: string[];
}

export function TierStepper({ currentStep, onStepClick, completedSteps }: TierStepperProps) {
  const steps = [
    {
      id: 'policy' as Step,
      title: 'Policy Type',
      icon: FileText,
      completed: completedSteps.includes('policy'),
      disabled: false
    },
    {
      id: 'select-tier' as Step,
      title: 'Select Tier',
      icon: Users,
      completed: completedSteps.includes('select-tier'),
      disabled: !completedSteps.includes('policy')
    },
    {
      id: 'bonus' as Step,
      title: 'Configure Bonus',
      icon: Award,
      completed: completedSteps.includes('bonus'),
      disabled: !completedSteps.includes('select-tier')
    },
    {
      id: 'review' as Step,
      title: 'Review & Publish',
      icon: FileCheck,
      completed: false,
      disabled: !completedSteps.includes('bonus')
    }
  ];

  return (
    <Stepper 
      steps={steps} 
      currentStep={currentStep} 
      onStepClick={onStepClick} 
    />
  );
}