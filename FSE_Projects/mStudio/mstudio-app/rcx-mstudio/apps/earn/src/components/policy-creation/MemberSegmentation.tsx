import React, { useState } from 'react';
import { Card, Button, Radio, TextField, Checkbox, Chip } from '@lm-org/rds';
import { 
  User,
  Shield,
  Key,
  Users,
  Settings,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  UserX,
  Clock,
  Star,
  Award,
  Crown,
  Gem,
  AlertTriangle
} from 'lucide-react';

interface MemberStatus {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  isSelected: boolean;
}

interface TierLevel {
  id: string;
  name: string;
  level: string;
  icon: React.ReactNode;
  color: string;
  isSelected: boolean;
}

const MemberSegmentation: React.FC = () => {
  const [selectedMemberStatus, setSelectedMemberStatus] = useState<string>('');
  const [selectedTierLevel, setSelectedTierLevel] = useState<string>('');
  const [showSegments, setShowSegments] = useState(false);
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [selectedSegments, setSelectedSegments] = useState<string[]>([]);
  const [segmentSearchQuery, setSegmentSearchQuery] = useState('');
  const [showMandatorySegments, setShowMandatorySegments] = useState(false);
  const [showControlGroups, setShowControlGroups] = useState(false);
  const [mandatorySegmentsSearch, setMandatorySegmentsSearch] = useState('');
  const [controlGroupsSearch, setControlGroupsSearch] = useState('');
  const [selectedMandatorySegments, setSelectedMandatorySegments] = useState<string[]>([]);
  const [selectedControlGroups, setSelectedControlGroups] = useState<string[]>([]);
  const [showAllSegments, setShowAllSegments] = useState(false);
  const [showAllMandatorySegments, setShowAllMandatorySegments] = useState(false);
  const [showAllControlGroups, setShowAllControlGroups] = useState(false);
  const [advancedOptions] = useState({
    minAge: '',
    maxAge: '',
    minSpend: '',
    maxSpend: '',
    registrationDate: '',
    lastActivityDate: '',
    excludeInactive: false,
    excludeTestMembers: false
  });

  const memberStatuses: MemberStatus[] = [
    {
      id: 'active',
      name: 'Active',
      description: 'Currently active members',
      icon: <CheckCircle className="w-4 h-4" />,
      color: 'bg-green-100 text-green-600',
      isSelected: false
    },
    {
      id: 'anonymous',
      name: 'Anonymous',
      description: 'Anonymous visitors',
      icon: <User className="w-4 h-4" />,
      color: 'bg-blue-100 text-blue-600',
      isSelected: false
    },
    {
      id: 'inactive',
      name: 'Inactive',
      description: 'Inactive members',
      icon: <UserX className="w-4 h-4" />,
      color: 'bg-gray-100 text-gray-600',
      isSelected: false
    },
    {
      id: 'pending',
      name: 'Pending',
      description: 'Pending approval',
      icon: <Clock className="w-4 h-4" />,
      color: 'bg-orange-100 text-orange-600',
      isSelected: false
    },
    {
      id: 'pre-enrolled',
      name: 'Pre-Enrolled',
      description: 'Pre-enrolled members',
      icon: <Star className="w-4 h-4" />,
      color: 'bg-purple-100 text-purple-600',
      isSelected: false
    }
  ];

  const tierLevels: TierLevel[] = [
    {
      id: 'silver',
      name: 'Silver',
      level: 'Level 1',
      icon: <Award className="w-4 h-4" />,
      color: 'bg-gray-100 text-gray-600',
      isSelected: false
    },
    {
      id: 'gold',
      name: 'Gold',
      level: 'Level 2',
      icon: <Award className="w-4 h-4" />,
      color: 'bg-yellow-100 text-yellow-600',
      isSelected: false
    },
    {
      id: 'platinum',
      name: 'Platinum',
      level: 'Level 3',
      icon: <Crown className="w-4 h-4" />,
      color: 'bg-blue-100 text-blue-600',
      isSelected: false
    },
    {
      id: 'diamond',
      name: 'Diamond',
      level: 'Level 4',
      icon: <Gem className="w-4 h-4" />,
      color: 'bg-cyan-100 text-cyan-600',
      isSelected: false
    },
    {
      id: 'black-diamond',
      name: 'Black Diamond',
      level: 'Level 5',
      icon: <Gem className="w-4 h-4" />,
      color: 'bg-purple-100 text-purple-600',
      isSelected: false
    }
  ];

  const segments = [
    { 
      id: 'platinum-members', 
      name: 'Platinum Members', 
      description: 'Top-tier loyalty program members',
      count: 5000,
      lastUpdated: 'Mar 15, 2024',
      isSelected: false
    },
    { 
      id: 'gold-members', 
      name: 'Gold Members', 
      description: 'Second-tier loyalty program members',
      count: 15000,
      lastUpdated: 'Mar 14, 2024',
      isSelected: false
    },
    { 
      id: 'silver-members', 
      name: 'Silver Members', 
      description: 'Entry-level loyalty program members',
      count: 50000,
      lastUpdated: 'Mar 13, 2024',
      isSelected: false
    },
    { 
      id: 'new-members', 
      name: 'New Members', 
      description: 'Members who joined in the last 30 days',
      count: 2500,
      lastUpdated: 'Mar 20, 2024',
      isSelected: false
    },
    { 
      id: 'birthday-month-members', 
      name: 'Birthday Month', 
      description: 'Members with birthdays this month',
      count: 8500,
      lastUpdated: 'Mar 1, 2024',
      isSelected: false
    },
    { 
      id: 'high-spenders', 
      name: 'High Spenders', 
      description: 'Members with high purchase frequency',
      count: 12000,
      lastUpdated: 'Mar 18, 2024',
      isSelected: false
    },
    { 
      id: 'frequent-buyers', 
      name: 'Frequent Buyers', 
      description: 'Members who shop regularly',
      count: 25000,
      lastUpdated: 'Mar 16, 2024',
      isSelected: false
    },
    { 
      id: 'seasonal-shoppers', 
      name: 'Seasonal Shoppers', 
      description: 'Members who shop during specific seasons',
      count: 18000,
      lastUpdated: 'Mar 12, 2024',
      isSelected: false
    },
    { 
      id: 'online-only', 
      name: 'Online Only', 
      description: 'Members who only shop online',
      count: 8000,
      lastUpdated: 'Mar 19, 2024',
      isSelected: false
    },
    { 
      id: 'store-only', 
      name: 'Store Only', 
      description: 'Members who only shop in physical stores',
      count: 15000,
      lastUpdated: 'Mar 17, 2024',
      isSelected: false
    },
    { 
      id: 'mobile-users', 
      name: 'Mobile Users', 
      description: 'Members who primarily use mobile app',
      count: 22000,
      lastUpdated: 'Mar 21, 2024',
      isSelected: false
    },
    { 
      id: 'email-subscribers', 
      name: 'Email Subscribers', 
      description: 'Members subscribed to email marketing',
      count: 35000,
      lastUpdated: 'Mar 22, 2024',
      isSelected: false
    },
    { 
      id: 'social-media-followers', 
      name: 'Social Media Followers', 
      description: 'Members who follow on social media',
      count: 28000,
      lastUpdated: 'Mar 23, 2024',
      isSelected: false
    },
    { 
      id: 'referral-members', 
      name: 'Referral Members', 
      description: 'Members who refer others',
      count: 5000,
      lastUpdated: 'Mar 24, 2024',
      isSelected: false
    },
    { 
      id: 'loyalty-program', 
      name: 'Loyalty Program', 
      description: 'Active loyalty program participants',
      count: 45000,
      lastUpdated: 'Mar 25, 2024',
      isSelected: false
    }
  ];

  const handleMemberStatusChange = (statusId: string) => {
    setSelectedMemberStatus(statusId);
  };

  const handleTierLevelChange = (tierId: string) => {
    setSelectedTierLevel(tierId);
  };

  const handleSegmentToggle = (segmentId: string) => {
    setSelectedSegments(prev => 
      prev.includes(segmentId) 
        ? prev.filter(id => id !== segmentId)
        : [...prev, segmentId]
    );
  };

  // const handleAdvancedOptionChange = (field: string, value: string | boolean) => {
  //   setAdvancedOptions(prev => ({
  //     ...prev,
  //     [field]: value
  //   }));
  // };

  const handleMandatorySegmentSelect = (segmentId: string) => {
    setSelectedMandatorySegments(prev => 
      prev.includes(segmentId) 
        ? prev.filter(id => id !== segmentId)
        : [...prev, segmentId]
    );
  };

  const handleControlGroupSelect = (segmentId: string) => {
    setSelectedControlGroups(prev => 
      prev.includes(segmentId) 
        ? prev.filter(id => id !== segmentId)
        : [...prev, segmentId]
    );
  };

  const clearAllSearches = () => {
    setSegmentSearchQuery('');
    setMandatorySegmentsSearch('');
    setControlGroupsSearch('');
    setShowAllSegments(false);
    setShowAllMandatorySegments(false);
    setShowAllControlGroups(false);
  };

  const hasAnySelection = selectedMemberStatus || selectedTierLevel || selectedSegments.length > 0;

  // Filter segments based on search queries
  const filteredSegments = segments.filter(segment =>
    segment.name.toLowerCase().includes(segmentSearchQuery.toLowerCase()) ||
    segment.description.toLowerCase().includes(segmentSearchQuery.toLowerCase())
  );

  const filteredMandatorySegments = segments.filter(segment =>
    segment.name.toLowerCase().includes(mandatorySegmentsSearch.toLowerCase()) ||
    segment.description.toLowerCase().includes(mandatorySegmentsSearch.toLowerCase())
  );

  const filteredControlGroups = segments.filter(segment =>
    segment.name.toLowerCase().includes(controlGroupsSearch.toLowerCase()) ||
    segment.description.toLowerCase().includes(controlGroupsSearch.toLowerCase())
  );

  // Limit displayed segments based on showAll state
  const displayedSegments = showAllSegments ? filteredSegments : filteredSegments.slice(0, 5);
  const displayedMandatorySegments = showAllMandatorySegments ? filteredMandatorySegments : filteredMandatorySegments.slice(0, 5);
  const displayedControlGroups = showAllControlGroups ? filteredControlGroups : filteredControlGroups.slice(0, 5);

  return (
    <div className="w-full space-y-6 p-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-[--md-sys-color-primary] flex items-center justify-center flex-shrink-0 mt-1">
          <Users className="w-5 h-5 text-[--md-sys-color-on-primary]" />
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-bold text-[--md-sys-color-on-surface]">Members</h2>
          <p className="text-sm text-[--md-sys-color-on-surface-variant]">
            Choose which members this promotion applies to
          </p>
        </div>
      </div>

      {/* Warning Banner */}
      {!hasAnySelection && (
        <div className="flex items-center gap-3 p-4 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="p-1 bg-orange-100 rounded-full">
            <AlertTriangle className="w-4 h-4 text-orange-600" />
          </div>
          <p className="text-orange-800 font-medium">
            No member criteria selected. This promotion will apply to all members.
          </p>
        </div>
      )}

      {/* Member Status Section */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-1.5 bg-gray-100 rounded-lg">
            <Shield className="w-4 h-4 text-gray-600" />
          </div>
          <h3 className="text-base font-semibold text-gray-900">Member Status</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {memberStatuses.map((status) => (
            <div
              key={status.id}
              className={`border rounded-lg p-3 cursor-pointer transition-all duration-200 ${
                selectedMemberStatus === status.id
                  ? 'border-blue-500 bg-blue-50 shadow-md'
                  : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
              }`}
              onClick={() => handleMemberStatusChange(status.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <div className={`p-1.5 rounded-full flex-shrink-0 ${status.color}`}>
                    {status.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-medium text-gray-900 text-sm truncate">{status.name}</h4>
                    <p className="text-xs text-gray-500 truncate">{status.description}</p>
                  </div>
                </div>
                <Radio
                  id={`status-${status.id}`}
                  name="memberStatus"
                  value={status.id}
                  label=""
                  checked={selectedMemberStatus === status.id}
                  onChange={() => handleMemberStatusChange(status.id)}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Tier Levels Section */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-1.5 bg-gray-100 rounded-lg">
            <Key className="w-4 h-4 text-gray-600" />
          </div>
          <h3 className="text-base font-semibold text-gray-900">Tier Levels</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {tierLevels.map((tier) => (
            <div
              key={tier.id}
              className={`border rounded-lg p-3 cursor-pointer transition-all duration-200 ${
                selectedTierLevel === tier.id
                  ? 'border-blue-500 bg-blue-50 shadow-md'
                  : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
              }`}
              onClick={() => handleTierLevelChange(tier.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <div className={`p-1.5 rounded-full flex-shrink-0 ${tier.color}`}>
                    {tier.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-medium text-gray-900 text-sm truncate">{tier.name}</h4>
                    <p className="text-xs text-gray-500 truncate">{tier.level}</p>
                  </div>
                </div>
                <Radio
                  id={`tier-${tier.id}`}
                  name="tierLevel"
                  value={tier.id}
                  label=""
                  checked={selectedTierLevel === tier.id}
                  onChange={() => handleTierLevelChange(tier.id)}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Segments Section */}
      <Card className="p-4">
        <div 
          className="flex items-center justify-between cursor-pointer"
          onClick={() => setShowSegments(!showSegments)}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-100 rounded-lg">
              <Users className="w-5 h-5 text-gray-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Segments</h3>
              <p className="text-sm text-gray-500">Target specific member segments</p>
            </div>
          </div>
          {showSegments ? (
            <ChevronUp className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          )}
        </div>

        {showSegments && (
          <div className="mt-6">
            {/* Search and Manage */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1">
                <TextField
                  id="segments-search"
                  label=""
                  placeholder="Search segments..."
                  value={segmentSearchQuery}
                  onChange={(e) => setSegmentSearchQuery(e.target.value)}
                  className="w-full"
                />
              </div>
              <Button
                variant="outlined"
                className="whitespace-nowrap"
              >
                Manage
              </Button>
              {(segmentSearchQuery || mandatorySegmentsSearch || controlGroupsSearch) && (
                <Button
                  variant="text"
                  onClick={clearAllSearches}
                  className="text-gray-500 hover:text-gray-700"
                >
                  Clear All
                </Button>
              )}
            </div>
            
            <div className="flex flex-wrap gap-3 mb-4">
              {displayedSegments.map((segment) => (
                <div
                  key={segment.id}
                  className={`border rounded-lg p-3 cursor-pointer transition-all duration-200 w-full max-w-[280px] min-w-[240px] flex-1 !bg-white ${
                    selectedSegments.includes(segment.id)
                      ? 'border-blue-500 bg-blue-50 shadow-md transform scale-[1.02]'
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-sm hover:transform hover:scale-[1.01]'
                  }`}
                  onClick={() => handleSegmentToggle(segment.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start flex-1 min-w-0">
                      <div className="flex-shrink-0">
                        <Checkbox
                          id={`segment-${segment.id}`}
                          label={segment.name}
                          checked={selectedSegments.includes(segment.id)}
                          onChange={() => handleSegmentToggle(segment.id)}
                        />
                      </div>
                    </div>
                    <Chip
                      label={`${segment.count.toLocaleString()}`}
                      variant="outlined"
                      className="text-xs bg-blue-50 text-blue-600 border-blue-200 px-2 py-1 flex-shrink-0 ml-2 mt-2"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mb-2 line-clamp-2 leading-tight">{segment.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-gray-400">
                      {segment.lastUpdated}
                    </div>
                    <div className={`w-2 h-2 rounded-full transition-colors duration-200 ${
                      selectedSegments.includes(segment.id) ? 'bg-blue-500' : 'bg-gray-300'
                    }`} />
                  </div>
                </div>
              ))}
            </div>
            
            {/* Show More Button */}
            {filteredSegments.length > 5 && (
              <div className="flex justify-center">
                <Button
                  variant="text"
                  onClick={() => setShowAllSegments(!showAllSegments)}
                  className="px-6 !mb-4"
                >
                  {showAllSegments ? 'Show Less' : `Show More (${filteredSegments.length - 5} more)`}
                </Button>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Advanced Options Section */}
      <Card className="p-4">
        <div 
          className="flex items-center justify-between cursor-pointer"
          onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-100 rounded-lg">
              <Settings className="w-5 h-5 text-gray-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Advanced Options</h3>
          </div>
          {showAdvancedOptions ? (
            <ChevronUp className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          )}
        </div>

        {showAdvancedOptions && (
          <div className="mt-6 space-y-6">
            {/* Mandatory Segments */}
            <Card className="p-4 bg-gray-50">
              <div 
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setShowMandatorySegments(!showMandatorySegments)}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="text-base font-semibold text-gray-900">Mandatory Segments</h4>
                    <p className="text-sm text-gray-500">Segments that must be included</p>
                  </div>
                </div>
                {showMandatorySegments ? (
                  <ChevronUp className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </div>

              {showMandatorySegments && (
                <div className="mt-4 space-y-4">
                  {/* Search and Manage */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <TextField
                        id="mandatory-search"
                        label=""
                        placeholder="Search segments..."
                        value={mandatorySegmentsSearch}
                        onChange={(e) => setMandatorySegmentsSearch(e.target.value)}
                        className="w-full"
                      />
                    </div>
                    <Button
                      variant="outlined"
                      className="whitespace-nowrap"
                    >
                      Manage
                    </Button>
                    {(segmentSearchQuery || mandatorySegmentsSearch || controlGroupsSearch) && (
                      <Button
                        variant="text"
                        onClick={clearAllSearches}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        Clear All
                      </Button>
                    )}
                  </div>

                  {/* Segments List */}
                  <div className="flex flex-wrap gap-3 mb-4">
                    {displayedMandatorySegments.map((segment) => (
                      <div
                        key={segment.id}
                        className={`border rounded-lg p-3 cursor-pointer transition-all duration-200 w-full max-w-[280px] min-w-[240px] flex-1 !bg-white ${
                          selectedMandatorySegments.includes(segment.id)
                            ? 'border-blue-500 bg-blue-50 shadow-md transform scale-[1.02]'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-sm hover:transform hover:scale-[1.01]'
                        }`}
                        onClick={() => handleMandatorySegmentSelect(segment.id)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start flex-1 min-w-0">
                            <div className="flex-shrink-0">
                              <Checkbox
                                id={`mandatory-${segment.id}`}
                                label={segment.name}
                                checked={selectedMandatorySegments.includes(segment.id)}
                                onChange={() => handleMandatorySegmentSelect(segment.id)}
                              />
                            </div>
                          </div>
                          <Chip
                            label={`${segment.count.toLocaleString()}`}
                            variant="outlined"
                            className="text-xs bg-blue-50 text-blue-600 border-blue-200 px-2 py-1 flex-shrink-0 ml-2 mt-2"
                          />
                        </div>
                        <p className="text-xs text-gray-500 mb-2 line-clamp-2 leading-tight">{segment.description}</p>
                        <div className="flex items-center justify-between">
                          <div className="text-xs text-gray-400">
                            {segment.lastUpdated}
                          </div>
                          <div className={`w-2 h-2 rounded-full transition-colors duration-200 ${
                            selectedMandatorySegments.includes(segment.id) ? 'bg-blue-500' : 'bg-gray-300'
                          }`} />
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Show More Button */}
                  {filteredMandatorySegments.length > 5 && (
                    <div className="flex justify-center">
                      <Button
                        variant="text"
                        onClick={() => setShowAllMandatorySegments(!showAllMandatorySegments)}
                        className="px-6 !mb-4"
                      >
                        {showAllMandatorySegments ? 'Show Less' : `Show More (${filteredMandatorySegments.length - 5} more)`}
                      </Button>
                    </div>
                  )}

                  {/* Pagination */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                    <p className="text-sm text-gray-500">Showing 1-5 of 7 items</p>
                    <div className="flex items-center gap-2">
                      <Button variant="text" disabled>
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      <Button variant="text" className="bg-blue-100 text-blue-600">
                        1
                      </Button>
                      <Button variant="text">
                        2
                      </Button>
                      <Button variant="text">
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </Card>

            {/* Control Groups */}
            <Card className="p-4 bg-gray-50">
              <div 
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setShowControlGroups(!showControlGroups)}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="text-base font-semibold text-gray-900">Control Groups</h4>
                    <p className="text-sm text-gray-500">Segments for A/B testing</p>
                  </div>
                </div>
                {showControlGroups ? (
                  <ChevronUp className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </div>

              {showControlGroups && (
                <div className="mt-4 space-y-4">
                  {/* Search and Manage */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <TextField
                        id="control-search"
                        label=""
                        placeholder="Search segments..."
                        value={controlGroupsSearch}
                        onChange={(e) => setControlGroupsSearch(e.target.value)}
                        className="w-full"
                      />
                    </div>
                    <Button
                      variant="outlined"
                      className="whitespace-nowrap"
                    >
                      Manage
                    </Button>
                    {(segmentSearchQuery || mandatorySegmentsSearch || controlGroupsSearch) && (
                      <Button
                        variant="text"
                        onClick={clearAllSearches}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        Clear All
                      </Button>
                    )}
                  </div>

                  {/* Segments List */}
                  <div className="flex flex-wrap gap-3 mb-4">
                    {displayedControlGroups.map((segment) => (
                      <div
                        key={segment.id}
                        className={`border rounded-lg p-3 cursor-pointer transition-all duration-200 w-full max-w-[280px] min-w-[240px] flex-1 !bg-white ${
                          selectedControlGroups.includes(segment.id)
                            ? 'border-blue-500 bg-blue-50 shadow-md transform scale-[1.02]'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-sm hover:transform hover:scale-[1.01]'
                        }`}
                        onClick={() => handleControlGroupSelect(segment.id)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start flex-1 min-w-0">
                            <div className="flex-shrink-0">
                              <Checkbox
                                id={`control-${segment.id}`}
                                label={segment.name}
                                checked={selectedControlGroups.includes(segment.id)}
                                onChange={() => handleControlGroupSelect(segment.id)}
                              />
                            </div>
                          </div>
                          <Chip
                            label={`${segment.count.toLocaleString()}`}
                            variant="outlined"
                            className="text-xs bg-blue-50 text-blue-600 border-blue-200 px-2 py-1 flex-shrink-0 ml-2 mt-2"
                          />
                        </div>
                        <p className="text-xs text-gray-500 mb-2 line-clamp-2 leading-tight">{segment.description}</p>
                        <div className="flex items-center justify-between">
                          <div className="text-xs text-gray-400">
                            {segment.lastUpdated}
                          </div>
                          <div className={`w-2 h-2 rounded-full transition-colors duration-200 ${
                            selectedControlGroups.includes(segment.id) ? 'bg-blue-500' : 'bg-gray-300'
                          }`} />
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Show More Button */}
                  {filteredControlGroups.length > 5 && (
                    <div className="flex justify-center">
                      <Button
                        variant="text"
                        onClick={() => setShowAllControlGroups(!showAllControlGroups)}
                        className="px-6 !mb-4"
                      >
                        {showAllControlGroups ? 'Show Less' : `Show More (${filteredControlGroups.length - 5} more)`}
                      </Button>
                    </div>
                  )}

                  {/* Pagination */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                    <p className="text-sm text-gray-500">Showing 1-5 of 7 items</p>
                    <div className="flex items-center gap-2">
                      <Button variant="text" disabled>
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      <Button variant="text" className="bg-blue-100 text-blue-600">
                        1
                      </Button>
                      <Button variant="text">
                        2
                      </Button>
                      <Button variant="text">
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          </div>
        )}
      </Card>

      {/* Summary */}
      {hasAnySelection && (
        <Card className="p-6 bg-blue-50 border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-3">Selection Summary</h3>
          <div className="space-y-2 text-sm text-blue-800">
            {selectedMemberStatus && (
              <p>• Member Status: {memberStatuses.find(s => s.id === selectedMemberStatus)?.name}</p>
            )}
            {selectedTierLevel && (
              <p>• Tier Level: {tierLevels.find(t => t.id === selectedTierLevel)?.name}</p>
            )}
            {selectedSegments.length > 0 && (
              <p>• Segments: {selectedSegments.length} selected</p>
            )}
            {(advancedOptions.minAge || advancedOptions.maxAge) && (
              <p>• Age Range: {advancedOptions.minAge || 'Any'} - {advancedOptions.maxAge || 'Any'}</p>
            )}
            {(advancedOptions.minSpend || advancedOptions.maxSpend) && (
              <p>• Spend Range: ${advancedOptions.minSpend || '0'} - ${advancedOptions.maxSpend || 'Unlimited'}</p>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};

export default MemberSegmentation;
