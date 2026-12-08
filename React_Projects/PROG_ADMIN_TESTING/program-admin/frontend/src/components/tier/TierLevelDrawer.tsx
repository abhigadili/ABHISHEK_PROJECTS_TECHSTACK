import React, { useState, useEffect } from 'react';
import { Drawer } from 'vaul';
import { X, Check, Hash, Award, Clock, Calendar, Bell, ChevronDown, Trophy, Plus, Trash2 } from 'lucide-react';
import type { TierLevel } from './types';

interface TierLevelDrawerProps {
  open: boolean;
  onClose: () => void;
  onSave: (level: TierLevel) => void;
  editingLevel: TierLevel | null;
}

interface VirtualCurrency {
  id: string;
  value: string;
  multiplier: string;
  activeInput: 'value' | 'multiplier';
}

const expiryUnits = ['Days', 'Hours', 'Months', 'Years'];
const snapToOptions = ['Now', 'Day', 'Week Start', 'Week End', 'Month Start', 'Month End', 'Quarter', 'Year'];

const benefitOptions = [
  { id: 'points_multiplier', label: '2x Points Multiplier', category: 'Points' },
  { id: 'bonus_points', label: '500 Bonus Points', category: 'Points' },
  { id: 'cashback_10', label: '10% Cashback', category: 'Cashback' },
  { id: 'cashback_15', label: '15% Cashback', category: 'Cashback' },
  { id: 'free_shipping', label: 'Free Shipping', category: 'Shipping' },
  { id: 'priority_support', label: 'Priority Support', category: 'Support' },
  { id: 'exclusive_events', label: 'Exclusive Events Access', category: 'Events' },
  { id: 'early_access', label: 'Early Access to Sales', category: 'Access' }
];

export function TierLevelDrawer({ open, onClose, onSave, editingLevel }: TierLevelDrawerProps) {
  const [formData, setFormData] = useState<TierLevel>({
    id: '',
    name: '',
    level: 1,
    threshold: 0,
    benefits: [],
    color: '#6750A4',
    expiryWarningDays: 7,
    expiryUnit: 'Days',
    expiryValue: 30,
    expirySnapTo: 'Now',
    isDefault: false
  });

  const [selectedBenefits, setSelectedBenefits] = useState<string[]>([]);
  const [isBenefitsOpen, setIsBenefitsOpen] = useState(false);
  const [virtualCurrencies, setVirtualCurrencies] = useState<VirtualCurrency[]>([
    { id: 'points', value: '1000', multiplier: '1', activeInput: 'value' }
  ]);

  useEffect(() => {
    if (editingLevel) {
      setFormData(editingLevel);
      setSelectedBenefits(editingLevel.benefits.map(benefit => 
        benefitOptions.find(opt => opt.label === benefit)?.id || ''
      ).filter(Boolean));
    }
  }, [editingLevel]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      benefits: selectedBenefits.map(id => benefitOptions.find(b => b.id === id)?.label || '')
    });
  };

  const addVirtualCurrency = () => {
    setVirtualCurrencies(prev => [...prev, { 
      id: 'points', 
      value: '1000', 
      multiplier: '1', 
      activeInput: 'value' 
    }]);
  };

  const removeVirtualCurrency = (index: number) => {
    setVirtualCurrencies(prev => prev.filter((_, i) => i !== index));
  };

  const updateVirtualCurrency = (index: number, field: keyof VirtualCurrency, value: string) => {
    setVirtualCurrencies(prev => prev.map((currency, i) => 
      i === index ? { ...currency, [field]: value } : currency
    ));
  };

  const toggleVirtualCurrencyInputType = (index: number) => {
    setVirtualCurrencies(prev => prev.map((currency, i) => 
      i === index ? { 
        ...currency, 
        activeInput: currency.activeInput === 'value' ? 'multiplier' : 'value' 
      } : currency
    ));
  };

  const benefitsByCategory = benefitOptions.reduce((acc, benefit) => {
    if (!acc[benefit.category]) {
      acc[benefit.category] = [];
    }
    acc[benefit.category].push(benefit);
    return acc;
  }, {} as Record<string, typeof benefitOptions>);

  return (
    <Drawer.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-50" />
        <Drawer.Content className="fixed bottom-0 right-0 top-0 flex w-[600px] flex-col rounded-l-xl bg-white z-50">
          <div className="flex items-center justify-between border-b border-outline-variant p-4">
            <div>
              <h2 className="text-lg font-semibold text-on-surface">
                {editingLevel ? 'Edit Tier Level' : 'Add Tier Level'}
              </h2>
              <p className="text-sm text-on-surface-variant">
                Configure tier level settings
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container-highest"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
            <div className="space-y-6">
              {/* Basic Information */}
              <div>
                <h3 className="text-base font-medium text-on-surface mb-4">Basic Information</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-on-surface mb-2">
                      Level Name
                    </label>
                    <div className="relative">
                      <Award className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-on-surface-variant" />
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="Enter level name"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-on-surface mb-2">
                      Level Number
                    </label>
                    <div className="relative">
                      <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-on-surface-variant" />
                      <input
                        type="number"
                        value={formData.level}
                        onChange={(e) => setFormData(prev => ({ ...prev, level: parseInt(e.target.value) }))}
                        className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                        min="1"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Threshold Configuration */}
              <div>
                <h3 className="text-base font-medium text-on-surface mb-4">Threshold Configuration</h3>
                <div className="space-y-4">
                  {virtualCurrencies.map((currency, index) => (
                    <div key={index} className="space-y-2 p-3 border border-outline-variant rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <Trophy className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
                          <input
                            type="number"
                            value={currency.value}
                            onChange={(e) => updateVirtualCurrency(index, 'value', e.target.value)}
                            className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                            placeholder="Enter threshold value"
                            min="1"
                          />
                        </div>
                        
                        {virtualCurrencies.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeVirtualCurrency(index)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  <button
                    type="button"
                    onClick={addVirtualCurrency}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-highest transition-colors"
                  >
                    <Plus className="h-5 w-5" />
                    <span className="text-sm font-medium">Add Another Threshold</span>
                  </button>
                </div>
              </div>

              {/* Benefits */}
              <div>
                <h3 className="text-base font-medium text-on-surface mb-4">Level Benefits</h3>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsBenefitsOpen(!isBenefitsOpen)}
                    className="w-full flex items-center justify-between p-4 rounded-lg border border-outline-variant bg-white hover:border-primary focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <span className="text-on-surface">
                      {selectedBenefits.length > 0 
                        ? selectedBenefits.length + " benefits selected"
                        : 'Select benefits'}
                    </span>
                    <ChevronDown 
                      className={`h-5 w-5 text-on-surface-variant transition-transform ${
                        isBenefitsOpen ? 'rotate-180' : ''
                      }`} 
                    />
                  </button>

                  {isBenefitsOpen && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg border border-outline-variant shadow-elevation-2 z-10">
                      <div className="p-4 max-h-[300px] overflow-y-auto">
                        {Object.entries(benefitsByCategory).map(([category, benefits]) => (
                          <div key={category} className="mb-4 last:mb-0">
                            <h4 className="text-sm font-medium text-on-surface-variant mb-2">{category}</h4>
                            <div className="space-y-2">
                              {benefits.map(benefit => (
                                <label
                                  key={benefit.id}
                                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-container-highest cursor-pointer"
                                >
                                  <input
                                    type="checkbox"
                                    checked={selectedBenefits.includes(benefit.id)}
                                    onChange={() => {
                                      setSelectedBenefits(prev =>
                                        prev.includes(benefit.id)
                                          ? prev.filter(id => id !== benefit.id)
                                          : [...prev, benefit.id]
                                      );
                                    }}
                                    className="rounded border-outline-variant text-primary focus:ring-primary/20"
                                  />
                                  <span className="text-on-surface">{benefit.label}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Expiry Settings */}
              <div>
                <h3 className="text-base font-medium text-on-surface mb-4">Expiry Settings</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-on-surface mb-2">
                        Warning Days
                      </label>
                      <div className="relative">
                        <Bell className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-on-surface-variant" />
                        <input
                          type="number"
                          value={formData.expiryWarningDays}
                          onChange={(e) => setFormData(prev => ({ ...prev, expiryWarningDays: parseInt(e.target.value) }))}
                          className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                          min="1"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-on-surface mb-2">
                        Expiry Unit
                      </label>
                      <div className="relative">
                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-on-surface-variant" />
                        <select
                          value={formData.expiryUnit}
                          onChange={(e) => setFormData(prev => ({ ...prev, expiryUnit: e.target.value }))}
                          className="w-full appearance-none rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-10 focus:border-primary focus:ring-2 focus:ring-primary/20"
                        >
                          {expiryUnits.map(unit => (
                            <option key={unit} value={unit}>{unit}</option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-on-surface-variant pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-on-surface mb-2">
                        Expiry Value
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-on-surface-variant" />
                        <input
                          type="number"
                          value={formData.expiryValue}
                          onChange={(e) => setFormData(prev => ({ ...prev, expiryValue: parseInt(e.target.value) }))}
                          className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                          min="1"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-on-surface mb-2">
                      Expiration Snap To
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-on-surface-variant" />
                      <select
                        value={formData.expirySnapTo}
                        onChange={(e) => setFormData(prev => ({ ...prev, expirySnapTo: e.target.value }))}
                        className="w-full appearance-none rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-10 focus:border-primary focus:ring-2 focus:ring-primary/20"
                      >
                        {snapToOptions.map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-on-surface-variant pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Color Selection */}
              <div>
                <h3 className="text-base font-medium text-on-surface mb-4">Level Color</h3>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <input
                      type="color"
                      value={formData.color}
                      onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                      className="w-12 h-12 rounded-lg cursor-pointer opacity-0 absolute inset-0"
                    />
                    <div 
                      className="w-12 h-12 rounded-lg border border-outline-variant"
                      style={{ backgroundColor: formData.color }}
                    />
                  </div>
                  <div 
                    className="flex-1 h-12 rounded-lg p-4 flex items-center"
                    style={{ 
                      backgroundColor: formData.color + '10',
                      color: formData.color
                    }}
                  >
                    <span className="font-medium">Color Preview</span>
                  </div>
                </div>
              </div>

              {/* Default Level Toggle */}
              <div className="flex items-center justify-between p-4 bg-surface-container-lowest rounded-lg">
                <div>
                  <h3 className="text-base font-medium text-on-surface">Default Level</h3>
                  <p className="text-sm text-on-surface-variant mt-1">
                    Set this as the default level for new members
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isDefault}
                    onChange={(e) => setFormData(prev => ({ ...prev, isDefault: e.target.checked }))}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            </div>
          </form>

          <div className="border-t border-outline-variant p-4 flex items-center justify-end gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container-highest"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-6 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary/90 flex items-center gap-2"
            >
              <Check className="w-5 h-5" />
              <span>{editingLevel ? 'Save Changes' : 'Add Level'}</span>
            </button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}