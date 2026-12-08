import React from 'react';
import { Users, Award, Check, AlertCircle } from 'lucide-react';
import type { TierLevel } from './types';

interface TierReviewContentProps {
  groupData: {
    name: string;
    description: string;
    divisions: string[];
    isPrimaryGroup: boolean;
  };
  tierLevels: TierLevel[];
  onEditSection: (section: string) => void;
}

export function TierReviewContent({ groupData, tierLevels, onEditSection }: TierReviewContentProps) {
  return (
    <div className="bg-white rounded-xl p-8 shadow-elevation-1">
      <h2 className="text-2xl font-semibold text-on-surface mb-6">Review & Publish</h2>
      
      <div className="space-y-8">
        {/* Tier Group Section */}
        <div className="border border-outline-variant rounded-xl overflow-hidden">
          <div className="flex items-center justify-between bg-surface-container-low p-4 border-b border-outline-variant">
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-primary" />
              <h3 className="font-medium text-on-surface">Tier Group</h3>
            </div>
            <button 
              onClick={() => onEditSection('tier-group')}
              className="flex items-center gap-2 text-primary hover:text-primary/90 transition-colors"
            >
              <span>Edit</span>
            </button>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <h4 className="text-sm font-medium text-on-surface-variant mb-1">Group Name</h4>
              <p className="text-on-surface font-medium">{groupData.name}</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-on-surface-variant mb-1">Description</h4>
              <p className="text-on-surface">{groupData.description}</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-on-surface-variant mb-1">Divisions</h4>
              <div className="flex flex-wrap gap-2">
                {groupData.divisions.map((division) => (
                  <span key={division} className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary text-sm">
                    {division}
                  </span>
                ))}
              </div>
            </div>
            {groupData.isPrimaryGroup && (
              <div className="mt-4 flex items-center gap-2 p-3 bg-success/10 text-success rounded-lg">
                <Check className="w-5 h-5" />
                <span>Primary Tier Group</span>
              </div>
            )}
          </div>
        </div>

        {/* Tier Levels Section */}
        <div className="border border-outline-variant rounded-xl overflow-hidden">
          <div className="flex items-center justify-between bg-surface-container-low p-4 border-b border-outline-variant">
            <div className="flex items-center gap-3">
              <Award className="w-5 h-5 text-primary" />
              <h3 className="font-medium text-on-surface">Tier Levels</h3>
            </div>
            <button 
              onClick={() => onEditSection('tier-levels')}
              className="flex items-center gap-2 text-primary hover:text-primary/90 transition-colors"
            >
              <span>Edit</span>
            </button>
          </div>
          <div className="p-6">
            {tierLevels.length > 0 ? (
              <div className="grid grid-cols-3 gap-4">
                {tierLevels.map((level) => (
                  <div
                    key={level.id}
                    className="p-4 rounded-lg border border-outline-variant"
                    style={{ backgroundColor: level.color + '10' }}
                  >
                    <div className="mb-3">
                      <h4 className="font-medium text-on-surface">{level.name}</h4>
                      <p className="text-sm text-on-surface-variant">Level {level.levelNumber}</p>
                    </div>
                    <div className="space-y-2 text-sm">
                      <p>Threshold: {level.threshold} points</p>
                      <p>Expiry: {level.expiryValue} {level.expiryUnit}</p>
                      <p>Warning: {level.expiryWarningDays} days before</p>
                    </div>
                    {level.isDefault && (
                      <div className="mt-3 inline-flex items-center px-2 py-1 rounded-full bg-primary/10 text-primary text-xs">
                        Default Level
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-3 p-4 bg-orange-100 text-orange-800 rounded-lg">
                <AlertCircle className="w-5 h-5" />
                <p>No tier levels configured yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* Summary Card */}
        <div className="bg-primary-container p-6 rounded-xl">
          <h3 className="text-lg font-medium text-on-primary-container mb-4">Configuration Summary</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <span className="text-on-primary-container">
                {groupData.divisions.length} divisions selected
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-primary" />
              <span className="text-on-primary-container">
                {tierLevels.length} tier levels configured
              </span>
            </div>
            {groupData.isPrimaryGroup && (
              <div className="flex items-center gap-2">
                <Check className="h-5 w-5 text-primary" />
                <span className="text-on-primary-container">Set as primary group</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}