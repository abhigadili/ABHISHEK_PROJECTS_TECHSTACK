import React, { useState } from 'react';
import { Trophy, ChevronDown, Plus, Trash2, X, Calendar } from 'lucide-react';
import type { VirtualCurrency } from './types';
import { useSelector } from 'react-redux';
import { AggregateOptions } from '../../../interfaces/QueryParamByNamedListName';

interface PurseConfigProps {
  isVirtualCurrencyEnabled: boolean;
  virtualCurrencies: VirtualCurrency[];
  onToggleVirtualCurrency: () => void;
  onAddVirtualCurrency: () => void;
  onRemoveVirtualCurrency: (index: number) => void;
  onUpdateVirtualCurrency: (index: number, field: keyof VirtualCurrency | 'activeInput' | 'type', value: string) => void;
  onToggleVirtualCurrencyInputType: (index: number) => void;
}

// Available purse options
// const availablePurses = [
//   { id: 'points', label: 'Points', type: 'value' },
//   { id: 'cashback', label: 'Cashback', type: 'value' },
//   { id: 'credits', label: 'Credits', type: 'value' },
//   { id: 'tokens', label: 'Tokens', type: 'value' }
// ];

export function PurseConfig({
  isVirtualCurrencyEnabled,
  virtualCurrencies,
  onToggleVirtualCurrency,
  onAddVirtualCurrency,
  onRemoveVirtualCurrency,
  onUpdateVirtualCurrency,
  onToggleVirtualCurrencyInputType
}: PurseConfigProps) {
  const [isAggregatesEnabled, setIsAggregatesEnabled] = useState(false);
  const [selectedAggregates, setSelectedAggregates] = useState<string[]>([]);
  const purses = useSelector((state: any) => state.auth.pursePolicies);
  const availablePurses = purses ? purses.map((p: any) => ({id: p.name, label: p.name})) : [];
  const aggregateOptions: AggregateOptions[] = useSelector((state: any) => state.auth.aggregaresEnumList);

  // Get available purses that haven't been selected yet
  const getAvailablePurses = (currentIndex: number) => {
    const usedPurseIds = virtualCurrencies
      .map((vc, i) => i !== currentIndex ? vc.id : null)
      .filter(Boolean) as string[];
    return availablePurses.filter((p: any) => !usedPurseIds.includes(p.id));
  };

  const addAggregate = () => {
    const availableAggregate = aggregateOptions.find(opt => !selectedAggregates.includes(opt.id));
    if (availableAggregate) {
      setSelectedAggregates(prev => [...prev, availableAggregate.id]);
    }
  };

  const removeAggregate = (aggregateId: string) => {
    setSelectedAggregates(prev => prev.filter(id => id !== aggregateId));
  };

  return (
    <div className="p-5 rounded-lg bg-purple-50">
      <h4 className="text-base font-medium text-purple-800 mb-4">Purse Configuration</h4>
      
      <div className="space-y-4">
        {/* Virtual Currency */}
        <div className={`rounded-lg border transition-all overflow-hidden ${
          isVirtualCurrencyEnabled
            ? 'border-primary bg-primary/5'
            : 'border-outline-variant'
        }`}>
          <button
            onClick={onToggleVirtualCurrency}
            className="flex w-full items-center gap-3 p-3 cursor-pointer"
          >
            <Trophy className="h-5 w-5" />
            <span className="text-sm font-medium">Virtual Currency</span>
            <div className={`ml-auto h-4 w-8 rounded-full transition-colors ${
              isVirtualCurrencyEnabled ? 'bg-primary' : 'bg-surface-container-highest'
            }`}>
              <div className={`h-4 w-4 transform rounded-full bg-white transition-transform ${
                isVirtualCurrencyEnabled ? 'translate-x-4' : 'translate-x-0'
              }`} />
            </div>
          </button>
          
          {isVirtualCurrencyEnabled && (
            <div className="border-t border-outline-variant p-3 bg-white">
              <div className="space-y-3">
                {virtualCurrencies.map((currency, index) => (
                  <div key={index} className="space-y-2 p-3 border border-outline-variant rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <Trophy className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
                        <select
                          value={currency.id}
                          onChange={(e) => {
                            const purse = availablePurses.find((p: any) => p.id === e.target.value);
                            if (purse) {
                              onUpdateVirtualCurrency(index, 'id', purse.id);
                              // onUpdateVirtualCurrency(index, 'type', purse.type);
                            }
                          }}
                          className="w-full appearance-none rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-10 focus:border-primary focus:ring-2 focus:ring-primary/20"
                        >
                          {getAvailablePurses(index).map((purse: any) => (
                            <option key={purse.id} value={purse.id}>
                              {purse.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
                      </div>
                      
                      {virtualCurrencies.length > 1 && (
                        <button
                          onClick={() => onRemoveVirtualCurrency(index)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => onToggleVirtualCurrencyInputType(index)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                          currency.activeInput === 'value'
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-container-high text-on-surface-variant'
                        }`}
                      >
                        <Trophy className="w-4 h-4" />
                        <span>Value</span>
                      </button>
                      <button
                        onClick={() => onToggleVirtualCurrencyInputType(index)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                          currency.activeInput === 'multiplier'
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-container-high text-on-surface-variant'
                        }`}
                      >
                        <X className="w-4 h-4" />
                        <span>Multiplier</span>
                      </button>
                    </div>
                    
                    <div className="mt-2">
                      {currency.activeInput === 'value' ? (
                        <div className="relative">
                          <Trophy className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
                          <input
                            type="number"
                            value={currency.value}
                            onChange={(e) => onUpdateVirtualCurrency(index, 'value', e.target.value)}
                            className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                            placeholder="Enter value"
                            min="1"
                          />
                        </div>
                      ) : (
                        <div className="relative">
                          <X className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
                          <input
                            type="number"
                            value={currency.multiplier}
                            onChange={(e) => onUpdateVirtualCurrency(index, 'multiplier', e.target.value)}
                            className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                            placeholder="Enter multiplier"
                            min="1"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                
                {virtualCurrencies.length < availablePurses.length && (
                  <button
                    onClick={onAddVirtualCurrency}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-highest transition-colors"
                  >
                    <Plus className="h-5 w-5" />
                    <span className="text-sm font-medium">Add Another Currency</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Aggregates Section */}
        <div className={`rounded-lg border transition-all overflow-hidden ${
          isAggregatesEnabled
            ? 'border-primary bg-primary/5'
            : 'border-outline-variant'
        }`}>
          <button
            onClick={() => setIsAggregatesEnabled(!isAggregatesEnabled)}
            className="flex w-full items-center gap-3 p-3 cursor-pointer"
          >
            <Calendar className="h-5 w-5" />
            <span className="text-sm font-medium">Aggregates</span>
            <div className={`ml-auto h-4 w-8 rounded-full transition-colors ${
              isAggregatesEnabled ? 'bg-primary' : 'bg-surface-container-highest'
            }`}>
              <div className={`h-4 w-4 transform rounded-full bg-white transition-transform ${
                isAggregatesEnabled ? 'translate-x-4' : 'translate-x-0'
              }`} />
            </div>
          </button>
          
          {isAggregatesEnabled && (
            <div className="border-t border-outline-variant p-3 bg-white">
              <div className="space-y-3">
                {selectedAggregates.map((aggregateId) => {
                  const aggregate = aggregateOptions.find(opt => opt.id === aggregateId);
                  if (!aggregate) return null;
                  
                  return (
                    <div key={aggregateId} className="flex items-center gap-2 p-3 border border-outline-variant rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium text-on-surface">{aggregate.label}</div>
                        <div className="text-sm text-on-surface-variant">{aggregate.description}</div>
                      </div>
                      <button
                        onClick={() => removeAggregate(aggregateId)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  );
                })}
                
                {selectedAggregates.length < aggregateOptions.length && (
                  <button
                    onClick={addAggregate}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-highest transition-colors"
                  >
                    <Plus className="h-5 w-5" />
                    <span className="text-sm font-medium">Add Another Aggregate</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}