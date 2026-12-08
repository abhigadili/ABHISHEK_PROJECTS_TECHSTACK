import React from 'react';
import { 
  Edit, Calendar, Clock, Globe, Package2, MapPin, User, 
  Tag, DollarSign, Trophy, Gift, Percent, Check, AlertCircle,
  Shield, Award, Hash
} from 'lucide-react';
import { format } from 'date-fns';
import { ReviewSummaryCard } from './ReviewSummaryCard';
import type { PolicyType, Template } from '../../types/types';
import { DaySchedule } from '../Schedule';
import { Availabity } from '../../interfaces/CreateRule';

interface ReviewSectionProps {
  policyType: PolicyType;
  template: Template | null;
  policyName: string;
  policyDescription: string;
  startDate: Date | null;
  endDate: Date | null;
  timezone: string;
  weeklySchedule:Availabity
  selectedProducts: string[];
  selectedLocations: string[];
  selectedMembers: string[];
  productLists: Array<{ id: string; name: string; itemCount: number }>;
  locationLists: Array<{ id: string; name: string; itemCount: number }>;
  memberLists: Array<{ id: string; name: string; itemCount: number }>;
  activeRewardTypes: string[];
  points?: string;
  multiplier?: string;
  cashback?: string;
  minSpend?: string;
  minQuantity?: string; 
  segments: any[];
  selectedSegments: string[];
  memberStatus: any[];
  tierLevels: any[];
  mandatorySegments: string[];
  controlGroups: string[];
  selectedMemberStatus: string[];
  selectedTierLevel: string[];
  onEditSection: (section: string) => void;
}

export function ReviewSection({
  policyType,
  template,
  policyName,
  policyDescription,
  startDate,
  endDate,
  timezone,
  weeklySchedule,
  selectedProducts,
  selectedLocations,
  selectedMembers,
  productLists,
  locationLists,
  memberLists,
  activeRewardTypes,
  points,
  multiplier,
  cashback,
  minSpend,
  minQuantity,
  segments,
  selectedSegments,
  memberStatus,
  tierLevels,
  mandatorySegments,
  controlGroups,
  selectedMemberStatus,
  selectedTierLevel,
  onEditSection
}: ReviewSectionProps) {
  const enabledDays = Object.entries(weeklySchedule).filter(([_, s]) => s.enabled);
  
  const formatTime = (time: Date | number | string) => {
    if (typeof time === 'string') {
      // Check if the string is already in a time format (e.g. "11:30 AM")
      if (/^(0?[1-9]|1[0-2]):[0-5][0-9]\s?([AP]M)?$/i.test(time)) {
        return time;
      }
      
      // If it's possibly a 24-hour format like "14:30"
      if (/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time)) {
        const [hours, minutes] = time.split(':').map(Number);
        const period = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12; // Convert 0 to 12 for 12 AM
        return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
      }
    }
    
    try {
      // Try using the Date constructor and format
      return format(new Date(time), 'h:mm a');
    } catch (error) {
      console.error("Error formatting time:", error);
      return "Invalid time";
    }
  };

  const getSelectedListNames = (selectedIds: string[], lists: Array<{ id: string; name: string; itemCount: number }>) => {
    return selectedIds.map(id => lists.find(list => list.id === id)?.name || 'Unknown');
  };
  const getMemberAndSegmentList = () => {
    return {
      'memberStatus':  selectedMemberStatus.map(id => memberStatus.find(list => list.id === id)?.label || 'Unknown'),
      'tierLevel':  selectedTierLevel.map(id => tierLevels.find(list => list.id === id)?.name || 'Unknown'),
      'selectedSegments':  selectedSegments.map(id => segments.find(list => list.id === id)?.name || 'Unknown'),
      'mandatorySegments':  mandatorySegments.map(id => segments.find(list => list.id === id)?.name || 'Unknown'),
      'controlGroups':  controlGroups.map(id => segments.find(list => list.id === id)?.name || 'Unknown')
    }
  }

  const selectedProductNames = getSelectedListNames(selectedProducts.map((a: any)=>a.id), productLists);
  const selectedLocationNames = getSelectedListNames(selectedLocations.map((a: any)=>a.id), locationLists);
  const selectedMemberNames = getMemberAndSegmentList()
  // console.log('selectedMemberNames', memberStatus, selectedMemberStatus.map(id => memberStatus.find(list => list.id === id)?.status || 'Unknown'), selectedMemberStatus, tierLevels, selectedTierLevel)
  return (
    <div className="bg-white rounded-xl p-8 shadow-elevation-1">
      <h2 className="text-2xl font-semibold text-on-surface mb-6">
        Review & Publish
      </h2>
      
      <div className="space-y-8">
        {/* Policy Details Section */}
        <div className="border border-outline-variant rounded-xl overflow-hidden">
          <div className="flex items-center justify-between bg-surface-container-low p-4 border-b border-outline-variant">
            <div className="flex items-center gap-3">
              <Tag className="w-5 h-5 text-primary" />
              <h3 className="font-medium text-on-surface">Policy Details</h3>
            </div>
            <button 
              onClick={() => onEditSection('policy')}
              className="flex items-center gap-2 text-primary hover:text-primary/90 transition-colors"
            >
              <Edit className="w-4 h-4" />
              <span>Edit</span>
            </button>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <h4 className="text-sm font-medium text-on-surface-variant mb-1">Policy Type</h4>
              <p className="text-on-surface font-medium capitalize">{policyType} Policy</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-on-surface-variant mb-1">Policy Name</h4>
              <p className="text-on-surface font-medium">{policyName}</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-on-surface-variant mb-1">Description</h4>
              <p className="text-on-surface">{policyDescription}</p>
            </div>
            {template && (
              <div>
                <h4 className="text-sm font-medium text-on-surface-variant mb-1">Promo</h4>
                <div className="flex items-center gap-2">
                  <template.icon className="w-5 h-5 text-primary" />
                  <p className="text-on-surface">{template.title}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Reward Configuration Section */}
        {template && (
          <div className="border border-outline-variant rounded-xl overflow-hidden">
            <div className="flex items-center justify-between bg-surface-container-low p-4 border-b border-outline-variant">
              <div className="flex items-center gap-3">
                <Trophy className="w-5 h-5 text-primary" />
                <h3 className="font-medium text-on-surface">Reward Configuration</h3>
              </div>
              <button 
                onClick={() => onEditSection('template')}
                className="flex items-center gap-2 text-primary hover:text-primary/90 transition-colors"
              >
                <Edit className="w-4 h-4" />
                <span>Edit</span>
              </button>
            </div>
            <div className="p-6">
              <div className="bg-primary p-6 rounded-xl text-on-primary mb-4">
                <h4 className="mb-4 text-lg font-medium">{policyName}</h4>
                <div className="space-y-3">
                  {/* Threshold */}
                  {minSpend && (
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5" />
                      <span>Spend ${minSpend}</span>
                    </div>
                  )}
                  {minQuantity && !minSpend && (
                    <div className="flex items-center gap-2">
                      <Package2 className="h-5 w-5" />
                      <span>Buy {minQuantity} items</span>
                    </div>
                  )}
                  
                  {/* Reward Types */}
                  {activeRewardTypes.includes('points') && (
                    <div className="flex items-center gap-2">
                      <Trophy className="h-5 w-5" />
                      <span>Earn {points || '0'} Points</span>
                    </div>
                  )}
                  
                  {activeRewardTypes.includes('multiplier') && (
                    <div className="flex items-center gap-2">
                      <Hash className="h-5 w-5" />
                      <span>{multiplier || '2'}x Points Multiplier</span>
                    </div>
                  )}
                  
                  {activeRewardTypes.includes('cashback') && (
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5" />
                      <span>{cashback || '0'}% Cashback</span>
                    </div>
                  )}
                  
                  {activeRewardTypes.includes('reward') && (
                    <div className="flex items-center gap-2">
                      <Gift className="h-5 w-5" />
                      <span>Get reward</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-on-surface-variant mb-1">Threshold Type</h4>
                  <p className="text-on-surface font-medium">{minSpend ? 'Spend' : 'Quantity'}</p>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-on-surface-variant mb-1">Threshold Value</h4>
                  <p className="text-on-surface font-medium">{minSpend ? `$${minSpend}` : `${minQuantity} items`}</p>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-on-surface-variant mb-1">Reward Types</h4>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {activeRewardTypes.map(type => (
                      <span 
                        key={type} 
                        className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                      >
                        {type === 'points' && <Trophy className="w-3 h-3" />}
                        {type === 'multiplier' && <Hash className="w-3 h-3" />}
                        {type === 'cashback' && <DollarSign className="w-3 h-3" />}
                        {type === 'reward' && <Gift className="w-3 h-3" />} {type.charAt(0).toUpperCase() + type.slice(1)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Schedule Section */}
        <div className="border border-outline-variant rounded-xl overflow-hidden">
          <div className="flex items-center justify-between bg-surface-container-low p-4 border-b border-outline-variant">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-primary" />
              <h3 className="font-medium text-on-surface">Schedule</h3>
            </div>
            <button 
              onClick={() => onEditSection('schedule')}
              className="flex items-center gap-2 text-primary hover:text-primary/90 transition-colors"
            >
              <Edit className="w-4 h-4" />
              <span>Edit</span>
            </button>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-medium text-on-surface-variant mb-1">Start Date</h4>
                <p className="text-on-surface font-medium">
                  {startDate ? format(startDate, 'MMMM d, yyyy') : 'Not set'}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-on-surface-variant mb-1">End Date</h4>
                <p className="text-on-surface font-medium">
                  {endDate ? format(endDate, 'MMMM d, yyyy') : 'Not set'}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-on-surface-variant mb-1">Timezone</h4>
                <p className="text-on-surface font-medium">{timezone}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-on-surface-variant mb-1">Active Days</h4>
                <p className="text-on-surface font-medium">{enabledDays.length} days</p>
              </div>
            </div>
            
            <div>
              <h4 className="text-sm font-medium text-on-surface-variant mb-3">Weekly Schedule</h4>
              <div className="grid grid-cols-7 gap-2 text-center">
                {Object.entries(weeklySchedule).map(([day, schedule]) => (
                  <div 
                    key={day} 
                    className={`p-2 rounded-lg ${
                      schedule.enabled 
                        ? 'bg-primary/10 text-primary' 
                        : 'bg-surface-container-high text-on-surface-variant opacity-50'
                    }`}
                  >
                    <p className="font-medium capitalize text-sm">{day.slice(0, 3)}</p>
                    {schedule.enabled && (
                      <p className="text-xs mt-1">
                        {formatTime(schedule.startTime)} - {formatTime(schedule.endTime)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Products Section */}
        <div className="border border-outline-variant rounded-xl overflow-hidden">
          <div className="flex items-center justify-between bg-surface-container-low p-4 border-b border-outline-variant">
            <div className="flex items-center gap-3">
              <Package2 className="w-5 h-5 text-primary" />
              <h3 className="font-medium text-on-surface">Products</h3>
            </div>
            <button 
              onClick={() => onEditSection('products')}
              className="flex items-center gap-2 text-primary hover:text-primary/90 transition-colors"
            >
              <Edit className="w-4 h-4" />
              <span>Edit</span>
            </button>
          </div>
          <div className="p-6">
            {selectedProducts.length > 0 ? (
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-on-surface-variant">Selected Product Lists ({selectedProducts.length})</h4>
                <div className="space-y-2">
                  {selectedProductNames.map((name, index) => (
                    <div key={index} className="flex items-center gap-2 p-3 bg-surface-container-low rounded-lg">
                      <Check className="w-4 h-4 text-primary" />
                      <span className="text-on-surface">{name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 p-4 bg-orange-100 text-orange-800 rounded-lg">
                <AlertCircle className="w-5 h-5" />
                <p>No product lists selected. This policy will apply to all products.</p>
              </div>
            )}
          </div>
        </div>

        {/* Locations Section */}
        <div className="border border-outline-variant rounded-xl overflow-hidden">
          <div className="flex items-center justify-between bg-surface-container-low p-4 border-b border-outline-variant">
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-primary" />
              <h3 className="font-medium text-on-surface">Locations</h3>
            </div>
            <button 
              onClick={() => onEditSection('locations')}
              className="flex items-center gap-2 text-primary hover:text-primary/90 transition-colors"
            >
              <Edit className="w-4 h-4" />
              <span>Edit</span>
            </button>
          </div>
          <div className="p-6">
            {selectedLocations.length > 0 ? (
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-on-surface-variant">Selected Location Lists ({selectedLocations.length})</h4>
                <div className="space-y-2">
                  {selectedLocationNames.map((name, index) => (
                    <div key={index} className="flex items-center gap-2 p-3 bg-surface-container-low rounded-lg">
                      <Check className="w-4 h-4 text-primary" />
                      <span className="text-on-surface">{name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 p-4 bg-orange-100 text-orange-800 rounded-lg">
                <AlertCircle className="w-5 h-5" />
                <p>No location lists selected. This policy will apply to all locations.</p>
              </div>
            )}
          </div>
        </div>

        {/* Members Section */}
        <div className="border border-outline-variant rounded-xl overflow-hidden">
          <div className="flex items-center justify-between bg-surface-container-low p-4 border-b border-outline-variant">
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-primary" />
              <h3 className="font-medium text-on-surface">Members</h3>
            </div>
            <button 
              onClick={() => onEditSection('segments')}
              className="flex items-center gap-2 text-primary hover:text-primary/90 transition-colors"
            >
              <Edit className="w-4 h-4" />
              <span>Edit</span>
            </button>
          </div>
          <div className="p-6">
            {selectedMembers.length > 0 ? (
              <div className="space-y-4">
                {/* <h4 className="text-sm font-medium text-on-surface-variant">Selected Member Lists ({selectedMembers.length})</h4> */}
                <div className="space-y-2">
                  {Object.entries(getMemberAndSegmentList()).map(([key, values]) => (
                    values.length > 0 && (
                      <div key={key} className="mb-4">
                        <h5 className="text-sm font-medium text-on-surface-variant mb-2 capitalize">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </h5>
                        {values.map((name, valueIndex) => (
                          <div key={valueIndex} className="flex items-center gap-2 p-3 bg-surface-container-low rounded-lg mb-2">
                            <Check className="w-4 h-4 text-primary" />
                            <span className="text-on-surface">{name}</span>
                          </div>
                        ))}
                      </div>
                    )
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 p-4 bg-orange-100 text-orange-800 rounded-lg">
                <AlertCircle className="w-5 h-5" />
                <p>No member lists selected. This policy will apply to all members.</p>
              </div>
            )}
          </div>
        </div>

        {/* Summary Card */}
        <ReviewSummaryCard
          policyName={policyName}
          startDate={startDate}
          endDate={endDate}
          enabledDaysCount={enabledDays.length}
          selectedProductsCount={selectedProducts.length}
          selectedLocationsCount={selectedLocations.length}
          selectedMembersCount={selectedMembers.length}
        />
      </div>
    </div>
  );
}