import React from 'react';
import { ChevronRight, Check, AlertCircle, Info } from 'lucide-react';
import type { Step } from '../../types/types';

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
  summary?: React.ReactNode;
  selectionCount?: number;
  selectionSummary?: string[];
}

export function StepCard({ 
  step, 
  isActive, 
  onClick, 
  children, 
  summary, 
  selectionCount = 0,
  selectionSummary = []
}: StepCardProps) {
  const Icon = step.icon;
  
  return (
    <div className={`mb-6 rounded-xl ${
      step.completed 
        ? 'border border-success' 
        : isActive 
        ? 'border border-primary' 
        : 'border border-outline-variant'
    }`}>
      <div 
        className={`flex items-center justify-between p-5 cursor-pointer ${
          isActive ? 'bg-surface-container-low' : 'bg-white'
        }`}
        onClick={onClick}
      >
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${
            step.completed
              ? 'bg-success border-success text-on-success'
              : isActive
              ? 'bg-primary border-primary text-on-primary'
              : 'border-outline-variant text-on-surface-variant'
          }`}>
            {step.completed ? (
              <Check className="w-6 h-6" />
            ) : (
              <Icon className="w-6 h-6" />
            )}
          </div>
          
          <div>
            <h3 className={`text-lg font-medium ${
              isActive 
                ? 'text-primary' 
                : step.completed
                ? 'text-on-surface'
                : 'text-on-surface-variant'
            }`}>
              {step.title}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-sm ${
                step.completed 
                  ? 'text-success' 
                  : isActive 
                  ? 'text-primary' 
                  : 'text-on-surface-variant'
              }`}>
                {step.completed ? 'Completed' : isActive ? 'In progress' : 'Not started'}
              </span>
              
              {/* Selection count badge */}
              {selectionCount > 0 && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                  {selectionCount} selected
                </span>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Summary information */}
          {summary && !isActive && (
            <div className="text-right mr-4">
              <div className="text-sm text-on-surface font-medium">{summary}</div>
            </div>
          )}
          
          {/* Selection summary pills - show up to 2 */}
          {selectionSummary.length > 0 && !isActive && (
            <div className="flex items-center gap-2 mr-4">
              {selectionSummary.slice(0, 2).map((item, index) => (
                <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-surface-container-high text-on-surface-variant">
                  {item}
                </span>
              ))}
              {selectionSummary.length > 2 && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-surface-container-high text-on-surface-variant">
                  +{selectionSummary.length - 2} more
                </span>
              )}
            </div>
          )}
          
          <ChevronRight className={`w-6 h-6 transition-transform ${
            isActive ? 'rotate-90 text-primary' : 'text-on-surface-variant'
          }`} />
        </div>
      </div>
      
      {/* Warning for disabled steps */}
      {step.disabled && !isActive && (
        <div className="px-5 py-3 border-t border-outline-variant bg-orange-50">
          <div className="flex items-center gap-2 text-orange-800">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">Complete previous steps first</span>
          </div>
        </div>
      )}
      
      {/* Info for completed steps */}
      {step.completed && !isActive && summary && (
        <div className="px-5 py-3 border-t border-outline-variant bg-surface-container-lowest">
          <div className="flex items-center gap-2 text-on-surface-variant">
            <Info className="w-4 h-4" />
            <span className="text-sm">{summary}</span>
          </div>
        </div>
      )}
      
      {isActive && children && (
        <div className="p-6 border-t border-outline-variant">
          {children}
        </div>
      )}
    </div>
  );
}