import React, { useState } from 'react';
import { Card, Button, TextField, Switch } from '@lm-org/rds';
import {
  X,
  DollarSign,
  Package,
  Plus,
  Minus,
  ChevronDown,
  CheckCircle
} from 'lucide-react';

interface TemplateDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onUse: (template: any) => void;
}

const TemplateDrawer: React.FC<TemplateDrawerProps> = ({ isOpen, onClose, onUse }) => {
  const [selectedTemplate, setSelectedTemplate] = useState('spend-more');
  const [thresholdType, setThresholdType] = useState<'spend' | 'quantity' | 'none'>('spend');
  const [quantityType, setQuantityType] = useState<'mix-match' | 'combo' | 'generic'>('mix-match');
  const [rewards, setRewards] = useState([{ id: 1, type: 'discount', value: '$10 off', multiplier: 1 }]);
  const [virtualCurrencies, setVirtualCurrencies] = useState([{ id: 1, purse: 'points', value: 100, multiplier: 1 }]);
  const [advancedOptions] = useState({
    canPreview: true,
    addResultToLog: false,
    divisions: 'All',
    maxActivityAge: 30,
    priority: 5
  });

  const templates = [
    {
      id: 'spend-more',
      title: 'Spend More & Get More',
      description: 'Tiered spending rewards',
      icon: DollarSign
    },
    {
      id: 'buy-more',
      title: 'Buy More & Get More',
      description: 'Quantity-based rewards',
      icon: Package
    },
    {
      id: 'enrollment',
      title: 'Enrollment Bonus',
      description: 'Welcome new members',
      icon: CheckCircle
    },
    {
      id: 'custom',
      title: 'Custom Promo',
      description: 'Build from scratch',
      icon: Plus
    }
  ];

  const addReward = () => {
    setRewards([...rewards, { id: Date.now(), type: 'discount', value: '$10 off', multiplier: 1 }]);
  };

  const removeReward = (id: number) => {
    setRewards(rewards.filter(r => r.id !== id));
  };

  const addVirtualCurrency = () => {
    setVirtualCurrencies([...virtualCurrencies, { id: Date.now(), purse: 'points', value: 100, multiplier: 1 }]);
  };

  const removeVirtualCurrency = (id: number) => {
    setVirtualCurrencies(virtualCurrencies.filter(vc => vc.id !== id));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end">
      <div className="w-[1000px] bg-white h-full overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-[--md-sys-color-outline-variant]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-primary-container] flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-[--md-sys-color-primary]" />
              </div>
              <div>
                <h2 className="text-xl text-[--md-sys-color-on-surface]">
                  Template Configuration
                </h2>
                <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                  Configure your promotional promotion template
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outlined" onClick={onClose}>
                Cancel
              </Button>
              <Button variant="outlined">
                Save
              </Button>
              <Button onClick={() => onUse(selectedTemplate)}>
                Use
              </Button>
            </div>
          </div>
        </div>

        <div className="flex h-full">
          {/* Left Panel - Configuration (60%) */}
          <div className="w-3/5 p-6 space-y-6">
            {/* Template Selection */}
            <div>
              <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                Select Template
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {templates.map((template) => {
                  const IconComponent = template.icon;
                  return (
                    <Card
                      key={template.id}
                      className={`p-4 cursor-pointer transition-all duration-200 ${
                        selectedTemplate === template.id
                          ? 'border-2 border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container]'
                          : 'border border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary]'
                      }`}
                      onClick={() => setSelectedTemplate(template.id)}
                    >
                      <div className="flex items-center gap-3">
                        <IconComponent className="w-6 h-6 text-[--md-sys-color-primary]" />
                        <div>
                          <h4 className="font-medium text-[--md-sys-color-on-surface]">
                            {template.title}
                          </h4>
                          <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                            {template.description}
                          </p>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* Threshold Configuration */}
            <div className='rounded-lg'>
              <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                Threshold Configuration
              </h3>
              <div className="flex gap-2 mb-4">
                <Button
                  variant={thresholdType === 'spend' ? 'filled' : 'outlined'}
                  onClick={() => setThresholdType('spend')}
                  startIcon={<DollarSign className="w-4 h-4" />}
                >
                  Spend
                </Button>
                <Button
                  variant={thresholdType === 'quantity' ? 'filled' : 'outlined'}
                  onClick={() => setThresholdType('quantity')}
                  startIcon={<Package className="w-4 h-4" />}
                >
                  Quantity
                </Button>
                <Button
                  variant={thresholdType === 'none' ? 'filled' : 'outlined'}
                  onClick={() => setThresholdType('none')}
                  startIcon={<X className="w-4 h-4" />}
                >
                  None
                </Button>
              </div>

              {thresholdType === 'quantity' && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-[--md-sys-color-on-surface] mb-2">
                    Quantity Type
                  </label>
                  <div className="flex gap-2">
                    <Button
                      variant={quantityType === 'mix-match' ? 'filled' : 'outlined'}
                      onClick={() => setQuantityType('mix-match')}
                    >
                      Mix & Match
                    </Button>
                    <Button
                      variant={quantityType === 'combo' ? 'filled' : 'outlined'}
                      onClick={() => setQuantityType('combo')}
                    >
                      Combo
                    </Button>
                    <Button
                      variant={quantityType === 'generic' ? 'filled' : 'outlined'}
                      onClick={() => setQuantityType('generic')}
                    >
                      Generic
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Reward Types */}
            <div>
              <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                Reward Types
              </h3>
              
              {/* Reward Toggle */}
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-[--md-sys-color-outline-variant] rounded-lg">
                  <span className="text-[--md-sys-color-on-surface]">Reward</span>
                  <Switch checked={true} onChange={() => {}} />
                </div>

                {rewards.map((reward) => (
                  <div key={reward.id} className="flex items-center gap-2 p-4 border border-[--md-sys-color-outline-variant] rounded-lg">
                    <select className="flex-1 p-2 border border-[--md-sys-color-outline-variant] rounded-lg">
                      <option>$10 off</option>
                      <option>$25 off</option>
                      <option>$50 off</option>
                      <option>$100 off</option>
                      <option>Free shipping</option>
                    </select>
                    <TextField
                      id={`reward-multiplier-${reward.id}`}
                      label="Multiplier"
                      type="number"
                      value={reward.multiplier.toString()}
                      onChange={() => {}}
                      className="w-20"
                      placeholder="1"
                    />
                    <Button size="icon" variant="outlined" onClick={() => removeReward(reward.id)}>
                      <Minus className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button variant="outlined" onClick={addReward} startIcon={<Plus className="w-4 h-4" />}>
                  Add Reward
                </Button>
              </div>

              {/* Virtual Currency Toggle */}
              <div className="space-y-4 mt-6">
                <div className="flex items-center justify-between p-4 border border-[--md-sys-color-outline-variant] rounded-lg">
                  <span className="text-[--md-sys-color-on-surface]">Virtual Currency</span>
                  <Switch checked={true} onChange={() => {}} />
                </div>

                {virtualCurrencies.map((vc) => (
                  <div key={vc.id} className="flex items-center gap-2 p-4 border border-[--md-sys-color-outline-variant] rounded-lg">
                    <select className="flex-1 p-2 border border-[--md-sys-color-outline-variant] rounded-lg">
                      <option>Points</option>
                      <option>Cashback</option>
                      <option>Credits</option>
                      <option>Tokens</option>
                    </select>
                    <div className="flex gap-2">
                      <Button variant="outlined">Value</Button>
                      <Button variant="filled">Multiplier</Button>
                    </div>
                    <TextField
                      id={`currency-value-${vc.id}`}
                      label="Value"
                      type="number"
                      value={vc.value.toString()}
                      onChange={() => {}}
                      className="w-20"
                      placeholder="100"
                    />
                    <Button size="icon" variant="outlined" onClick={() => removeVirtualCurrency(vc.id)}>
                      <Minus className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button variant="outlined" onClick={addVirtualCurrency} startIcon={<Plus className="w-4 h-4" />}>
                  Add Currency
                </Button>
              </div>
            </div>

            {/* Advanced Options */}
            <div>
              <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                Advanced Options
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-[--md-sys-color-outline-variant] rounded-lg">
                  <span className="text-[--md-sys-color-on-surface]">Can Preview</span>
                  <Switch checked={advancedOptions.canPreview} onChange={() => {}} />
                </div>
                <div className="flex items-center justify-between p-4 border border-[--md-sys-color-outline-variant] rounded-lg">
                  <span className="text-[--md-sys-color-on-surface]">Add Result To Log</span>
                  <Switch checked={advancedOptions.addResultToLog} onChange={() => {}} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[--md-sys-color-on-surface] mb-2">
                    Divisions
                  </label>
                  <div className="relative">
                    <select className="w-full p-2 border border-[--md-sys-color-outline-variant] rounded-lg appearance-none">
                      <option>All</option>
                      <option>North America</option>
                      <option>Europe</option>
                      <option>Asia</option>
                    </select>
                    <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 transform -translate-y-1/2 text-[--md-sys-color-on-surface-variant]" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[--md-sys-color-on-surface] mb-2">
                      Max Activity Age
                    </label>
                    <TextField id="max-activity-age" label="Max Activity Age" type="number" value={advancedOptions.maxActivityAge.toString()} onChange={() => {}} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[--md-sys-color-on-surface] mb-2">
                      Priority (1-10)
                    </label>
                    <TextField id="priority" label="Priority" type="number" value={advancedOptions.priority.toString()} onChange={() => {}} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel - Preview (40%) */}
          <div className="w-2/5 bg-[--md-sys-color-surface-container-low] p-6">
            <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
              Live Preview
            </h3>
            <Card className="p-6 bg-[--md-sys-color-primary-container]">
              <div className="text-center">
                <h4 className="text-lg font-semibold text-[--md-sys-color-on-primary-container] mb-2">
                  {templates.find(t => t.id === selectedTemplate)?.title}
                </h4>
                <p className="text-sm text-[--md-sys-color-on-primary-container] mb-4">
                  {templates.find(t => t.id === selectedTemplate)?.description}
                </p>
                <div className="space-y-2 text-sm text-[--md-sys-color-on-primary-container]">
                  <p>Threshold: {thresholdType === 'spend' ? 'Minimum spend amount' : thresholdType === 'quantity' ? 'Minimum quantity' : 'No threshold'}</p>
                  <p>Rewards: {rewards.length} configured</p>
                  <p>Currencies: {virtualCurrencies.length} configured</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateDrawer;
