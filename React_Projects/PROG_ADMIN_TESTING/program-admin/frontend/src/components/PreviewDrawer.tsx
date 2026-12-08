import React from 'react';
import { Drawer } from 'vaul';
import { 
  X, DollarSign, Trophy, Gift, Package2, MapPin, User, 
  Tag, Calendar, Clock, Check, AlertCircle, Hash
} from 'lucide-react';
import { format } from 'date-fns';
import type { PolicyType, Template } from '../types/types';
import { Availabity } from '../interfaces/CreateRule';

interface PreviewDrawerProps {
  open: boolean;
  onClose: () => void;
  policyType: PolicyType | null;
  template: Template | null;
  policyName: string;
  policyDescription: string;
  startDate: Date | null;
  endDate: Date | null;
  timezone: string;
  weeklySchedule: Record<string, { enabled: boolean; startTime: Date | number | string; endTime: Date | number | string }> | Availabity;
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
  thresholdType: 'spend' | 'quantity' | 'none';
  completedSteps: string[];
}

export function PreviewDrawer({
  open,
  onClose,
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
  thresholdType,
  completedSteps
}: PreviewDrawerProps) {
  const enabledDaysCount = Object.values(weeklySchedule).filter(s => s.enabled).length;
  
  const formatTime = (time: Date | number) => {
    return format(new Date(time), 'h:mm a');
  };

  const getSelectedListNames = (selectedIds: string[], lists: Array<{ id: string; name: string; itemCount: number }>) => {
    return selectedIds.map(id => lists.find(list => list.id === id)?.name || 'Unknown');
  };

  const selectedProductNames = getSelectedListNames(selectedProducts, productLists);
  const selectedLocationNames = getSelectedListNames(selectedLocations, locationLists);
  const selectedMemberNames = getSelectedListNames(selectedMembers, memberLists);

  return (
    <Drawer.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()} shouldScaleBackground={false}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-50" />
        <Drawer.Content className="fixed bottom-0 right-0 top-0 flex w-[800px] flex-col rounded-l-xl bg-white z-50">
          <Drawer.Title className="sr-only">
            {policyName} - Preview
          </Drawer.Title>
          <Drawer.Description className="sr-only">
            {policyType ? `${policyType.charAt(0).toUpperCase() + policyType.slice(1)} Policy` : 'Policy'} Preview
          </Drawer.Description>

          <div className="flex items-center justify-between border-b border-outline-variant p-4">
            <div>
              <h2 className="text-lg font-semibold text-on-surface">
                {policyName} - Preview
              </h2>
              <p className="text-sm text-on-surface-variant">
                {policyType ? `${policyType.charAt(0).toUpperCase() + policyType.slice(1)} Policy` : 'Policy'} Preview
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container-highest"
              aria-label="Close preview"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Policy Card */}
            <div className="rounded-xl bg-primary p-6 text-on-primary">
              <h3 className="text-xl font-semibold mb-4">{policyName}</h3>
              <p className="mb-4">{policyDescription}</p>
              
              {template && (
                <div className="flex items-center gap-2 mb-4 bg-primary/50 p-3 rounded-lg">
                  <template.icon className="w-5 h-5" />
                  <span className="font-medium">{template.title}</span>
                </div>
              )}
              
              <div className="space-y-3 mt-6">
                {thresholdType !== 'none' && (
                  <div className="flex items-center gap-2">
                    {thresholdType === 'spend' ? (
                      <>
                        <DollarSign className="h-5 w-5" />
                        <span>Spend ${minSpend || '0'}</span>
                      </>
                    ) : (
                      <>
                        <Package2 className="h-5 w-5" />
                        <span>Buy {minQuantity || '0'} items</span>
                      </>
                    )}
                  </div>
                )}
                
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
              </div>
            </div>

            {/* Summary Card */}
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
                    {selectedProducts.length > 0 
                      ? `${selectedProducts.length} product lists selected` 
                      : 'All products'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  <span className="text-on-primary-container">
                    {selectedLocations.length > 0 
                      ? `${selectedLocations.length} location lists selected` 
                      : 'All locations'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  <span className="text-on-primary-container">
                    {selectedMembers.length > 0 
                      ? `${selectedMembers.length} member lists selected` 
                      : 'All members'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}