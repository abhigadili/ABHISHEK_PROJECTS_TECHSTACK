import React, { useEffect, useState } from 'react';
import {
  User, AlertCircle, ChevronDown, Settings, Shield, Award,
  UserCheck, UserX, UserMinus, Clock, UserCog,
  Medal, Gem, Crown, Diamond, Star,
  LucideIcon
} from 'lucide-react';
import { SegmentAccordion } from './SegmentAccordion';
import { ApiService } from '../../services/APIServices';
import { useSelector } from 'react-redux';

interface ListItem {
  id: string;
  name: string;
  description: string;
  lastUpdated: string;
  itemCount: number;
}

interface MemberStatus {
  id: string;
  label: string,
  description: string,
  icon: LucideIcon,
  color: string,
  iconColor: string
}

interface SegmentSelectorProps {
  items: ListItem[];
  segments: string[];
  memberStatus: MemberStatus[];
  tierLevels: any[];
  mandatorySegments: string[];
  controlGroups: string[];
  selectedMemberStatus: string[];
  selectedTierLevels: string[];
  onSegmentsChange: (items: string[]) => void;
  onMandatorySegmentsChange: (items: string[]) => void;
  onControlGroupsChange: (items: string[]) => void;
  onMemberStatusChange: (items: any[]) => void;
  onTierLevelsChange: (items: any[]) => void;
}

interface MemberSegments {
  member: string;
  segment: string;
  _id: string;
}

interface ProgramMembers {
  _id: string;
  program: string;
}

export function SegmentSelector({
  items,
  segments,
  memberStatus,
  tierLevels,
  mandatorySegments,
  controlGroups,
  selectedMemberStatus,
  selectedTierLevels,
  onSegmentsChange,
  onMandatorySegmentsChange,
  onControlGroupsChange,
  onMemberStatusChange,
  onTierLevelsChange
}: SegmentSelectorProps) {

  // const [selectedTierLevels, setSelectedTierLevels] = useState<string[]>([]);

  const [isAdvancedOptionsExpanded, setIsAdvancedOptionsExpanded] = useState(false);
  const [segmentItems, setSegmentItems] = useState<ListItem[]>(items);
  const [memberSegments, setMemberSegments] = useState<MemberSegments[]>([]);
  const [membersByProgramId, setMembersByProgramId] = useState<ProgramMembers[]>([]);

  const hasAnySegments = segments.length > 0 || mandatorySegments.length > 0 || controlGroups.length > 0 ||
    selectedMemberStatus.length > 0 || selectedTierLevels.length > 0;
  const selectedProgram = useSelector((state: any) => state.auth.selectedProgram);
  const toggleMemberStatus = (statusId: string) => {
    const updatedStatus = selectedMemberStatus.includes(statusId)
      ? selectedMemberStatus.filter(id => id !== statusId)
      : [...selectedMemberStatus, statusId];

    // setSelectedMemberStatus(updatedStatus);
    onMemberStatusChange(updatedStatus);
  };

  const toggleTierLevel = (tierId: string) => {
    const updatedTiers = selectedTierLevels.includes(tierId)
      ? selectedTierLevels.filter(id => id !== tierId)
      : [...selectedTierLevels, tierId];

    // setSelectedTierLevels(updatedTiers);
    onTierLevelsChange(updatedTiers);
  };

  useEffect(() => {
    getMemberSegmentsCount();
    getMembersByProgram();
  }, [items]);

  const getMemberSegmentsCount = async () => {
    const segmentIds = items?.map(e => e.id);
    if (segmentIds.filter(Boolean).length > 0) {
      try {
        const segmentMembers: MemberSegments[] = await ApiService.getSegmentMembers(segmentIds.filter(Boolean));
        setMemberSegments(segmentMembers);
        // getUpdatedMemberSegments(segmentMembers, membersByProgramId);
      }
      catch (error) {
        console.error('Error fetching getMemberSegmentsCount:', error);
      }
    }
  }

  const getMembersByProgram = async () => {
    if (selectedProgram) {
      try {
        const membersByProgram: ProgramMembers[] = await ApiService.getSelectedMembersByProgram(selectedProgram);
        setMembersByProgramId(membersByProgram);
        // getUpdatedMemberSegments(memberSegments, membersByProgram);
      }
      catch (error) {
        console.error('Error fetching getMembersByProgram:', error);
      }
    }
  }

  useEffect(() => {
    getUpdatedMemberSegments(memberSegments, membersByProgramId);
  }, [memberSegments, membersByProgramId]);

  const getUpdatedMemberSegments = (mbrSegments: MemberSegments[], mbrsByProgram: ProgramMembers[]) => {
    if (mbrSegments?.length > 0 && mbrsByProgram) {
      const updatedSegmentItems = segmentItems.map(e => ({
        ...e,
        itemCount: mbrSegments.filter((x) => x.segment === e.id && mbrsByProgram.filter((m) => (m._id === x.member)).length > 0).length
      }));
      setSegmentItems(updatedSegmentItems);
    }
  }

  return (
    <div className="bg-white rounded-xl p-8 shadow-elevation-1">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <User className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-on-surface">Members</h2>
          <p className="text-on-surface-variant">Choose which members this policy applies to</p>
        </div>
      </div>

      {!hasAnySegments && (
        <div className="mb-6 flex items-center gap-3 p-4 bg-orange-100 text-orange-800 rounded-lg">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p>No member criteria selected. This policy will apply to all members.</p>
        </div>
      )}

      {/* Member Status Section */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-medium text-on-surface">Member Status</h3>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {memberStatus.map(status => (
            <div
              key={status.id}
              onClick={() => toggleMemberStatus(status.id)}
              className={`p-4 rounded-lg border cursor-pointer transition-all ${selectedMemberStatus.includes(status.id)
                  ? `border-primary bg-primary/5`
                  : `border-outline-variant hover:bg-surface-container-highest`
                }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full ${status.color} flex items-center justify-center`}>
                    <status.icon className={`w-4 h-4 ${status.iconColor}`} />
                  </div>
                  <span className="font-medium text-on-surface">{status.label}</span>
                </div>
                <div className={`w-4 h-4 rounded-full border transition-all ${selectedMemberStatus.includes(status.id)
                    ? 'border-primary bg-primary'
                    : 'border-outline-variant'
                  }`}>
                  {selectedMemberStatus.includes(status.id) && (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-white"></div>
                    </div>
                  )}
                </div>
              </div>
              <p className="text-xs text-on-surface-variant ml-10">{status.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tier Levels Section */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <Award className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-medium text-on-surface">Tier Levels</h3>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {tierLevels.map(tier => (
            <div
              key={tier.id}
              onClick={() => toggleTierLevel(tier.id)}
              className={`p-4 rounded-lg border cursor-pointer transition-all ${selectedTierLevels.includes(tier.id)
                  ? 'border-primary bg-primary/5'
                  : 'border-outline-variant hover:bg-surface-container-highest'
                }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full ${tier.color} flex items-center justify-center`}>
                    {tier.icon && <tier.icon className={`w-4 h-4 ${tier.iconColor}`} />}
                  </div>
                  <span className="font-medium text-on-surface">{tier.name}</span>
                </div>
                <div className={`w-4 h-4 rounded-full border transition-all ${selectedTierLevels.includes(tier.id)
                    ? 'border-primary bg-primary'
                    : 'border-outline-variant'
                  }`}>
                  {selectedTierLevels.includes(tier.id) && (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-white"></div>
                    </div>
                  )}
                </div>
              </div>
              <p className="text-xs text-on-surface-variant ml-10">{tier.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Segments Section */}
      <div className="mb-6">
        <SegmentAccordion
          title="Segments"
          description="Target specific member segments"
          items={segmentItems}
          selectedItems={segments}
          onSelectionChange={onSegmentsChange}
        />
      </div>

      {/* Advanced Options Section */}
      <div className="border border-outline-variant rounded-lg overflow-hidden">
        <button
          onClick={() => setIsAdvancedOptionsExpanded(!isAdvancedOptionsExpanded)}
          className="w-full flex items-center justify-between p-4 hover:bg-surface-container-highest"
        >
          <div className="flex items-center gap-3">
            <Settings className="w-5 h-5 text-primary" />
            <span className="font-medium text-on-surface">Advanced Options</span>
          </div>
          <ChevronDown className={`w-5 h-5 text-on-surface-variant transition-transform ${isAdvancedOptionsExpanded ? 'rotate-180' : ''
            }`} />
        </button>

        {isAdvancedOptionsExpanded && (
          <div className="border-t border-outline-variant p-4 space-y-4 bg-surface-container-low">
            <SegmentAccordion
              title="Mandatory Segments"
              description="Segments that must be included"
              items={segmentItems}
              selectedItems={mandatorySegments}
              onSelectionChange={onMandatorySegmentsChange}
            />

            <SegmentAccordion
              title="Control Groups"
              description="Segments for A/B testing"
              items={segmentItems}
              selectedItems={controlGroups}
              onSelectionChange={onControlGroupsChange}
            />
          </div>
        )}
      </div>
    </div>
  );
}