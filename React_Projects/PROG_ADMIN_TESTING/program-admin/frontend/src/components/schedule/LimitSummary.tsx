import React from 'react';
import { Calendar, DollarSign, Hash } from 'lucide-react';

interface LimitSummaryProps {
  perDayLimit: string;
  perWeekLimit: string;
  perOfferLimit: string;
  countLimit: string;
  budget: string;
}

export function LimitSummary({ 
  perDayLimit, 
  perWeekLimit, 
  perOfferLimit, 
  countLimit, 
  budget 
}: LimitSummaryProps) {
  return (
    <div className="bg-primary-container p-6 rounded-xl">
      <h3 className="text-lg font-medium text-on-primary-container mb-4">Limits Summary</h3>
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          <span className="text-on-primary-container">
            {perDayLimit} per day / {perWeekLimit} per week / {perOfferLimit} per offer
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Hash className="h-5 w-5 text-primary" />
          <span className="text-on-primary-container">
            Maximum {countLimit} redemptions
          </span>
        </div>
        <div className="flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-primary" />
          <span className="text-on-primary-container">
            Budget cap: ${budget}
          </span>
        </div>
      </div>
    </div>
  );
}