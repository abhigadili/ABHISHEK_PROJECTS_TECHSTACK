import React from 'react';
import { Card } from '@lm-org/rds';
import { 
  Settings, 
  Target, 
  DollarSign, 
  AlertTriangle,
  Calendar,
  Clock
} from 'lucide-react';
import type { PolicyPreview } from '../../../types/promotional-policy';

interface PromoPreviewProps {
  preview: PolicyPreview;
  className?: string;
}

const PromoPreview: React.FC<PromoPreviewProps> = ({ preview, className = '' }) => {
  return (
    <Card className={`p-4 bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary] ${className}`}>
      <div className="space-y-3">
        <div>
          <h3 className="text-lg font-semibold mb-1">{preview.title}</h3>
          <p className="text-sm opacity-90">{preview.description}</p>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Settings className="w-4 h-4" />
            <span className="text-sm">Configuration</span>
          </div>
          <div className="flex items-center space-x-2 ml-6">
            <Target className="w-4 h-4" />
            <span className="text-sm">{preview.configuration.type}</span>
          </div>
          <div className="flex items-center space-x-2 ml-6">
            <DollarSign className="w-4 h-4" />
            <span className="text-sm">{preview.configuration.threshold}</span>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-sm">Requirements</span>
          </div>
          <div className="flex items-center space-x-2 ml-6">
            <DollarSign className="w-4 h-4" />
            <span className="text-sm">{preview.requirements.minimum}</span>
          </div>
          {preview.requirements.products && (
            <div className="flex items-center space-x-2 ml-6">
              <Settings className="w-4 h-4" />
              <span className="text-sm">{preview.requirements.products}</span>
            </div>
          )}
          {preview.requirements.locations && (
            <div className="flex items-center space-x-2 ml-6">
              <Target className="w-4 h-4" />
              <span className="text-sm">{preview.requirements.locations}</span>
            </div>
          )}
          {preview.requirements.members && (
            <div className="flex items-center space-x-2 ml-6">
              <Settings className="w-4 h-4" />
              <span className="text-sm">{preview.requirements.members}</span>
            </div>
          )}
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4" />
            <span className="text-sm">Schedule</span>
          </div>
          <div className="flex items-center space-x-2 ml-6">
            <Clock className="w-4 h-4" />
            <span className="text-sm">
              {preview.schedule.startDate} - {preview.schedule.endDate}
            </span>
          </div>
          <div className="flex items-center space-x-2 ml-6">
            <Settings className="w-4 h-4" />
            <span className="text-sm">{preview.schedule.timezone}</span>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default PromoPreview;
