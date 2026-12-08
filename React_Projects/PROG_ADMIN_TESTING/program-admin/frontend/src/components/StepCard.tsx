import React from 'react';
import { ChevronRight, Check } from 'lucide-react';
import type { Step } from '../types/types';

interface StepCardProps {
  step: {
    id: Step;
    title: string;
    icon: React.ElementType;
    completed: boolean;
    disabled: boolean;
  };
  isActive: boolean;
  onClick: () => void;
  children?: React.ReactNode;
}

export function StepCard({ step, isActive, onClick, children }: StepCardProps) {
  const Icon = step.icon;
  
  return (
    <div className={`mb-4 rounded-xl border transition-all ${
      step.completed 
        ? 'border-success' 
        : isActive 
        ? 'border-primary' 
        : 'border-outline-variant'
    }`}>
      <div 
        className={`flex items-center justify-between p-4 cursor-pointer ${
          isActive ? 'bg-surface-container-low' : 'bg-white'
        }`}
        onClick={onClick}
      >
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
            step.completed
              ? 'bg-success border-success text-on-success'
              : isActive
              ? 'bg-primary border-primary text-on-primary'
              : 'border-outline-variant text-on-surface-variant'
          }`}>
            {step.completed ? (
              <Check className="w-5 h-5" />
            ) : (
              <Icon className="w-5 h-5" />
            )}
          </div>
          
          <div>
            <h3 className={`font-medium ${
              isActive 
                ? 'text-primary' 
                : step.completed
                ? 'text-on-surface'
                : 'text-on-surface-variant'
            }`}>
              {step.title}
            </h3>
            <p className="text-sm text-on-surface-variant">
              {step.completed ? 'Completed' : isActive ? 'In progress' : 'Not started'}
            </p>
          </div>
        </div>
        
        <ChevronRight className={`w-5 h-5 transition-transform ${
          isActive ? 'rotate-90 text-primary' : 'text-on-surface-variant'
        }`} />
      </div>
      
      {isActive && children && (
        <div className="p-6 border-t border-outline-variant">
          {children}
        </div>
      )}
    </div>
  );
}