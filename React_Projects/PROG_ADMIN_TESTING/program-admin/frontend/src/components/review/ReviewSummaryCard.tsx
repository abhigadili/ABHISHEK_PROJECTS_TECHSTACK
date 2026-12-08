import React from 'react';
import { Tag, Calendar, Clock, Package2, MapPin, User } from 'lucide-react';

interface ReviewSummaryCardProps {
  policyName: string;
  startDate: Date | null;
  endDate: Date | null;
  enabledDaysCount: number;
  selectedProductsCount: number;
  selectedLocationsCount: number;
  selectedMembersCount: number;
}

export function ReviewSummaryCard({
  policyName,
  startDate,
  endDate,
  enabledDaysCount,
  selectedProductsCount,
  selectedLocationsCount,
  selectedMembersCount
}: ReviewSummaryCardProps) {
  return (
    <div className="bg-primary-container p-6 rounded-xl">
      <h3 className="text-lg font-medium text-on-primary-container mb-4">Policy Summary</h3>
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Tag className="h-5 w-5 text-primary" />
          <span className="text-on-primary-container font-medium">{policyName}</span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          <span className="text-on-primary-container">
            Active from {startDate?.toLocaleDateString()} to {endDate?.toLocaleDateString()}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          <span className="text-on-primary-container">
            {enabledDaysCount} days enabled
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Package2 className="h-5 w-5 text-primary" />
          <span className="text-on-primary-container">
            {selectedProductsCount > 0 
              ? `${selectedProductsCount} product lists selected` 
              : 'All products'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-primary" />
          <span className="text-on-primary-container">
            {selectedLocationsCount > 0 
              ? `${selectedLocationsCount} location lists selected` 
              : 'All locations'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <User className="h-5 w-5 text-primary" />
          <span className="text-on-primary-container">
            {selectedMembersCount > 0 
              ? `${selectedMembersCount} member lists selected` 
              : 'All members'}
          </span>
        </div>
      </div>
    </div>
  );
}