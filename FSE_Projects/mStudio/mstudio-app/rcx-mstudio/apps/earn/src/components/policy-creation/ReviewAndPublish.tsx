import React, { useState } from 'react';
import { Card, Button, Chip, Switch, TextField } from '@lm-org/rds';
import { 
  CheckCircle,
  Calendar,
  Package,
  MapPin,
  Users,
  Settings,
  Clock,
  Globe,
  // DollarSign,
  Tag,
  // Activity,
  // AlertTriangle,
  Edit,
  Eye,
  Send
} from 'lucide-react';

interface ReviewData {
  policyType?: {
    name: string;
    description: string;
    template?: string | null;
  };
  schedule?: {
    timezone: string;
    dateRange: [Date | null, Date | null];
    coolOffPeriod: number;
    weeklySchedule?: any;
    limits?: any;
  };
  products?: {
    selectedLists: string[];
    totalProducts: number;
  };
  locations?: {
    selectedLists: string[];
    totalLocations: number;
  };
  members?: {
    memberStatus?: string;
    tierLevel?: string;
    segments: string[];
    mandatorySegments: string[];
    controlGroups: string[];
  };
}

interface ReviewAndPublishProps {
  reviewData: ReviewData;
  onEditStep: (step: number) => void;
  onPublish: () => void;
}

const ReviewAndPublish: React.FC<ReviewAndPublishProps> = ({ 
  reviewData, 
  onEditStep, 
  onPublish 
}) => {
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishSettings, setPublishSettings] = useState({
    enableNotifications: true,
    sendEmail: true,
    emailRecipients: '',
    enableAnalytics: true,
    enableABTesting: false
  });

  const handlePublish = async () => {
    setIsPublishing(true);
    // Simulate publishing process
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsPublishing(false);
    onPublish();
  };

  const formatDate = (date: Date | null) => {
    if (!date) return 'Not set';
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  /*
  const formatTime = (time: string) => {
    if (!time) return 'Not set';
    return time;
  };
  */

  const getMemberStatusName = (status: string) => {
    const statuses = {
      'active': 'Active',
      'anonymous': 'Anonymous',
      'inactive': 'Inactive',
      'pending': 'Pending',
      'pre-enrolled': 'Pre-Enrolled'
    };
    return statuses[status as keyof typeof statuses] || status;
  };

  const getTierLevelName = (tier: string) => {
    const tiers = {
      'silver': 'Silver (Level 1)',
      'gold': 'Gold (Level 2)',
      'platinum': 'Platinum (Level 3)',
      'diamond': 'Diamond (Level 4)',
      'black-diamond': 'Black Diamond (Level 5)'
    };
    return tiers[tier as keyof typeof tiers] || tier;
  };

  return (
    <div className="w-full space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[--md-sys-color-primary] flex items-center justify-center flex-shrink-0 mt-1">
              <CheckCircle className="w-5 h-5 text-[--md-sys-color-on-primary]" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-[--md-sys-color-on-surface]">Review & Publish</h2>
              <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                Review your promotion configuration and publish when ready
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Policy Type Review */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Tag className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Policy Type</h3>
              <p className="text-sm text-gray-500">Promotion configuration</p>
            </div>
          </div>
          <Button
            variant="outlined"
            onClick={() => onEditStep(0)}
            startIcon={<Edit className="w-4 h-4" />}
          >
            Edit
          </Button>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <span className="font-medium text-gray-700">Policy Name</span>
            <span className="text-gray-900">{reviewData.policyType?.name || 'Custom Promotion'}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <span className="font-medium text-gray-700">Description</span>
            <span className="text-gray-900">{reviewData.policyType?.description || 'Configure a promotion to meet your specific needs.'}</span>
          </div>
          {reviewData.policyType?.template && (
            <div className="flex items-center justify-between py-2">
              <span className="font-medium text-gray-700">Template</span>
              <Chip label={reviewData.policyType.template} className="bg-blue-50 text-blue-600" />
            </div>
          )}
        </div>
      </Card>

      {/* Schedule Review */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Calendar className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Schedule</h3>
              <p className="text-sm text-gray-500">Timing and duration settings</p>
            </div>
          </div>
          <Button
            variant="outlined"
            onClick={() => onEditStep(1)}
            startIcon={<Edit className="w-4 h-4" />}
          >
            Edit
          </Button>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <span className="font-medium text-gray-700">Timezone</span>
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-gray-400" />
              <span className="text-gray-900">{reviewData.schedule?.timezone || 'Asia/Calcutta'}</span>
            </div>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <span className="font-medium text-gray-700">Date Range</span>
            <span className="text-gray-900">
              {formatDate(reviewData.schedule?.dateRange?.[0] || null)} - {formatDate(reviewData.schedule?.dateRange?.[1] || null)}
            </span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <span className="font-medium text-gray-700">Cool Off Period</span>
            <span className="text-gray-900">{reviewData.schedule?.coolOffPeriod || 30} days</span>
          </div>
          {reviewData.schedule?.limits && (
            <div className="pt-2">
              <h4 className="font-medium text-gray-700 mb-2">Limits & Restrictions</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Per Day Limit</span>
                  <span className="text-gray-900">{reviewData.schedule.limits.perDayLimit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Per Week Limit</span>
                  <span className="text-gray-900">{reviewData.schedule.limits.perWeekLimit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Budget Cap</span>
                  <span className="text-gray-900">{reviewData.schedule.limits.currency} {reviewData.schedule.limits.budgetCap}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Redemptions</span>
                  <span className="text-gray-900">{reviewData.schedule.limits.totalRedemptions}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Products Review */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Package className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Products</h3>
              <p className="text-sm text-gray-500">Selected product lists</p>
            </div>
          </div>
          <Button
            variant="outlined"
            onClick={() => onEditStep(2)}
            startIcon={<Edit className="w-4 h-4" />}
          >
            Edit
          </Button>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <span className="font-medium text-gray-700">Selected Lists</span>
            <span className="text-gray-900">{reviewData.products?.selectedLists?.length || 0} lists</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="font-medium text-gray-700">Total Products</span>
            <span className="text-gray-900">{reviewData.products?.totalProducts || 0} products</span>
          </div>
        </div>
      </Card>

      {/* Locations Review */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <MapPin className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Locations</h3>
              <p className="text-sm text-gray-500">Selected location lists</p>
            </div>
          </div>
          <Button
            variant="outlined"
            onClick={() => onEditStep(3)}
            startIcon={<Edit className="w-4 h-4" />}
          >
            Edit
          </Button>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <span className="font-medium text-gray-700">Selected Lists</span>
            <span className="text-gray-900">{reviewData.locations?.selectedLists?.length || 0} lists</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="font-medium text-gray-700">Total Locations</span>
            <span className="text-gray-900">{reviewData.locations?.totalLocations || 0} locations</span>
          </div>
        </div>
      </Card>

      {/* Members Review */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <Users className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Members</h3>
              <p className="text-sm text-gray-500">Member segmentation and targeting</p>
            </div>
          </div>
          <Button
            variant="outlined"
            onClick={() => onEditStep(4)}
            startIcon={<Edit className="w-4 h-4" />}
          >
            Edit
          </Button>
        </div>
        
        <div className="space-y-3">
          {reviewData.members?.memberStatus && (
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="font-medium text-gray-700">Member Status</span>
              <Chip label={getMemberStatusName(reviewData.members.memberStatus)} className="bg-green-50 text-green-600" />
            </div>
          )}
          {reviewData.members?.tierLevel && (
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="font-medium text-gray-700">Tier Level</span>
              <Chip label={getTierLevelName(reviewData.members.tierLevel)} className="bg-blue-50 text-blue-600" />
            </div>
          )}
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <span className="font-medium text-gray-700">Selected Segments</span>
            <span className="text-gray-900">{reviewData.members?.segments?.length || 0} segments</span>
          </div>
          {reviewData.members?.mandatorySegments?.length && reviewData.members?.mandatorySegments?.length > 0 && (
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="font-medium text-gray-700">Mandatory Segments</span>
              <span className="text-gray-900">{reviewData.members?.mandatorySegments?.length || 0} segments</span>
            </div>
          )}
          {reviewData.members?.controlGroups?.length && reviewData.members?.controlGroups?.length > 0 && (
            <div className="flex items-center justify-between py-2">
              <span className="font-medium text-gray-700">Control Groups</span>
              <span className="text-gray-900">{reviewData.members?.controlGroups?.length || 0} groups</span>
            </div>
          )}
        </div>
      </Card>

      {/* Publish Settings */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-gray-100 rounded-lg">
            <Settings className="w-5 h-5 text-gray-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Publish Settings</h3>
            <p className="text-sm text-gray-500">Configure how this promotion will be published</p>
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-gray-900">Enable Notifications</h4>
              <p className="text-sm text-gray-500">Send notifications when promotion goes live</p>
            </div>
            <Switch
              id="enableNotifications"
              checked={publishSettings.enableNotifications}
              onChange={(checked) => setPublishSettings(prev => ({ ...prev, enableNotifications: checked }))}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-gray-900">Send Email</h4>
              <p className="text-sm text-gray-500">Email stakeholders about the promotion</p>
            </div>
            <Switch
              id="sendEmail"
              checked={publishSettings.sendEmail}
              onChange={(checked) => setPublishSettings(prev => ({ ...prev, sendEmail: checked }))}
            />
          </div>
          
          {publishSettings.sendEmail && (
            <div>
              <TextField
                id="emailRecipients"
                label="Email Recipients"
                placeholder="Enter email addresses separated by commas"
                value={publishSettings.emailRecipients}
                onChange={(e) => setPublishSettings(prev => ({ ...prev, emailRecipients: e.target.value }))}
                className="w-full"
              />
            </div>
          )}
          
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-gray-900">Enable Analytics</h4>
              <p className="text-sm text-gray-500">Track promotion performance and metrics</p>
            </div>
            <Switch
              id="enableAnalytics"
              checked={publishSettings.enableAnalytics}
              onChange={(checked) => setPublishSettings(prev => ({ ...prev, enableAnalytics: checked }))}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-gray-900">Enable A/B Testing</h4>
              <p className="text-sm text-gray-500">Test different versions of this promotion</p>
            </div>
            <Switch
              id="enableABTesting"
              checked={publishSettings.enableABTesting}
              onChange={(checked) => setPublishSettings(prev => ({ ...prev, enableABTesting: checked }))}
            />
          </div>
        </div>
      </Card>

      {/* Publish Actions */}
      <Card className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Send className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-blue-900">Ready to Publish</h3>
              <p className="text-sm text-blue-700">
                Your promotion is configured and ready to go live
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outlined"
              startIcon={<Eye className="w-4 h-4" />}
            >
              Preview
            </Button>
            <Button
              variant="filled"
              onClick={handlePublish}
              disabled={isPublishing}
              startIcon={isPublishing ? <Clock className="w-4 h-4" /> : <Send className="w-4 h-4" />}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isPublishing ? 'Publishing...' : 'Publish Promotion'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ReviewAndPublish;
