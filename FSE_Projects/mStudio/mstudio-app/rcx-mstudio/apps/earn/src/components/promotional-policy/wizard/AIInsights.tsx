import React from 'react';
import { Tag } from 'lucide-react';

interface AIInsightsProps {
  className?: string;
}

const AIInsights: React.FC<AIInsightsProps> = ({ className = '' }) => {
  return (
    <div className={`bg-[--md-sys-color-primary-container] p-4 rounded-lg ${className}`}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <div className="w-6 h-6 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center">
          <Tag className="w-3 h-3 text-[--md-sys-color-on-primary]" />
        </div>
        <h3 className="text-sm font-semibold text-[--md-sys-color-on-primary-container]">AI Insights</h3>
      </div>

      {/* Description */}
      <p className="text-xs text-[--md-sys-color-on-primary-container] mb-4 leading-relaxed">
        Based on your customer data and market trends, here are the most effective promotion types for your business:
      </p>

      {/* Insights List */}
      <ul className="space-y-3">
        <li className="flex items-start gap-2">
          <div className="w-1.5 h-1.5 bg-[--md-sys-color-primary] rounded-full mt-1.5 flex-shrink-0"></div>
          <div>
            <div className="text-xs font-semibold text-[--md-sys-color-on-primary-container]">Spend More, Get More</div>
            <div className="text-xs text-[--md-sys-color-on-primary-container]">45% higher AOV</div>
          </div>
        </li>
        
        <li className="flex items-start gap-2">
          <div className="w-1.5 h-1.5 bg-[--md-sys-color-primary] rounded-full mt-1.5 flex-shrink-0"></div>
          <div>
            <div className="text-xs font-semibold text-[--md-sys-color-on-primary-container]">Buy More, Get More</div>
            <div className="text-xs text-[--md-sys-color-on-primary-container]">2.3x basket size</div>
          </div>
        </li>
        
        <li className="flex items-start gap-2">
          <div className="w-1.5 h-1.5 bg-[--md-sys-color-primary] rounded-full mt-1.5 flex-shrink-0"></div>
          <div>
            <div className="text-xs font-semibold text-[--md-sys-color-on-primary-container]">Enrollment Rewards</div>
            <div className="text-xs text-[--md-sys-color-on-primary-container]">78% retention rate</div>
          </div>
        </li>
        
        <li className="flex items-start gap-2">
          <div className="w-1.5 h-1.5 bg-[--md-sys-color-primary] rounded-full mt-1.5 flex-shrink-0"></div>
          <div>
            <div className="text-xs font-semibold text-[--md-sys-color-on-primary-container]">Custom Promotions</div>
            <div className="text-xs text-[--md-sys-color-on-primary-container]">92% satisfaction</div>
          </div>
        </li>
      </ul>
    </div>
  );
};

export default AIInsights;
