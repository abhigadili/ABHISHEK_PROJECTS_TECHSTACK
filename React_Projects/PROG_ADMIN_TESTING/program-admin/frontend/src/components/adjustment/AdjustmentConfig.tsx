import React, { useState } from 'react';
import { Settings, AlertCircle, Code, Zap, Layers, ChevronDown, Info, Calendar, BarChart, RefreshCw } from 'lucide-react';
// import type { AdjustmentSource, AdjustmentType } from '../../types/types';

interface AdjustmentConfigProps {
  onSave: () => void;
}

const sourceOptions = [
  { id: 'partner', label: 'Partner Integration', icon: Code, description: 'Process adjustments from external partner systems' },
  { id: 'mcp', label: 'Member Care Portal (MCP)', icon: Zap, description: 'Process adjustments from Member Care Portal' },
  { id: 'nifi', label: 'Nifi', icon: Layers, description: 'Data pipeline adjustments' }
];

const typeOptions: Array<{ id: string; label: string; description: string }> = [
  { id: 'virtual-currency', label: 'Virtual Currency', description: 'Adjust member virtual currency balances' },
  { id: 'reward', label: 'Reward', description: 'Modify reward assignments and status' },
  { id: 'tier', label: 'Tier', description: 'Update member tier levels' },
  { id: 'aggregates', label: 'Aggregates', description: 'Process and adjust aggregate calculations and summaries' }
];

const PreviewCard = ({ 
  name, 
  description, 
  source, 
  partnerCode, 
  selectedType 
}: { 
  name: string;
  description: string;
  source: string;
  partnerCode: string;
  selectedType: string | null;
}) => {
  const selectedSourceOption = sourceOptions.find(opt => opt.id === source);
  const SourceIcon = selectedSourceOption?.icon || Settings;

  if (!name && !description && !selectedType) {
    return (
      <div className="bg-surface-container-lowest p-6 rounded-xl text-on-surface-variant flex items-center gap-3">
        <Info className="h-5 w-5" />
        <span>Configure the adjustment settings to see the preview</span>
      </div>
    );
  }

  return (
    <div className="bg-primary p-6 rounded-xl text-on-primary">
      <h3 className="text-lg font-medium mb-4">Adjustment Configuration Preview</h3>
      <div className="space-y-4">
        {name && (
          <div>
            <h4 className="text-sm font-medium text-on-primary/80">Name</h4>
            <p className="text-on-primary">{name}</p>
          </div>
        )}
        
        {description && (
          <div>
            <h4 className="text-sm font-medium text-on-primary/80">Description</h4>
            <p className="text-on-primary">{description}</p>
          </div>
        )}

        <div className="border-t border-on-primary/20 pt-4 space-y-3">
          <div className="flex items-center gap-2">
            <SourceIcon className="h-5 w-5" />
            <span>Source: {selectedSourceOption?.label}</span>
          </div>
          
          {source === 'partner' && partnerCode && (
            <div className="flex items-center gap-2">
              <Code className="h-5 w-5" />
              <span>Partner Code: {partnerCode}</span>
            </div>
          )}
          
          {selectedType && (
            <div className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              <span>Type: {typeOptions.find(t => t.id === selectedType)?.label}</span>
              <span className="text-sm text-on-primary/80">
                ({typeOptions.find(t => t.id === selectedType)?.description})
              </span>
            </div>
          )}
        </div>

        {selectedType === 'aggregates' && (
          <div className="border-t border-on-primary/20 pt-4">
            <h4 className="text-sm font-medium text-on-primary/80 mb-2">Aggregate Processing</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>Daily rollups and calculations</span>
              </li>
              <li className="flex items-center gap-2">
                <BarChart className="h-4 w-4" />
                <span>Performance metrics aggregation</span>
              </li>
              <li className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4" />
                <span>Automatic data synchronization</span>
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export function AdjustmentConfig({ onSave }: AdjustmentConfigProps) {
  const [source, setSource] = useState<string>('partner');
  const [partnerCode, setPartnerCode] = useState('');
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isSourceDropdownOpen, setIsSourceDropdownOpen] = useState(false);

  const sourceDropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (sourceDropdownRef.current && !sourceDropdownRef.current.contains(event.target as Node)) {
        setIsSourceDropdownOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const selectedSourceOption = sourceOptions.find(opt => opt.id === source);
  const SourceIcon = selectedSourceOption?.icon || Settings;

  const handleSave = () => {
    if (name && description && selectedType && (!source || (source === 'partner' && partnerCode))) {
      onSave();
    }
  };

  const handlePreview = () => {
    // Handle preview logic
  };

  return (
    <div className="bg-white rounded-xl p-8 shadow-elevation-1">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <Settings className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-on-surface">Adjustment Configuration</h2>
          <p className="text-on-surface-variant">Configure adjustment settings and processing rules</p>
        </div>
      </div>

      <div className="mb-4 flex items-center gap-3 p-4 bg-blue-100 text-blue-800 rounded-lg">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <div>
          <p className="font-medium">Adjustment Processing</p>
          <p className="text-sm mt-1">
            Configure how adjustments from different sources should be processed. This ensures proper handling and validation
            of adjustments based on their source and intended purpose.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Basic Information */}
        <div className="bg-surface-container-lowest p-4 rounded-xl">
          <h3 className="text-lg font-medium text-on-surface mb-3">Basic Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-on-surface mb-2">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-outline-variant bg-white py-2.5 px-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                placeholder="Enter adjustment name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface mb-2">
                Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-outline-variant bg-white py-2.5 px-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                placeholder="Enter adjustment description"
              />
            </div>
          </div>
        </div>

        {/* Source Configuration */}
        <div className="bg-surface-container-lowest p-4 rounded-xl">
          <h3 className="text-lg font-medium text-on-surface mb-3">Source Configuration</h3>
          
          <div className="relative" ref={sourceDropdownRef}>
            <label className="block text-sm font-medium text-on-surface mb-2">
              Adjustment Source
            </label>
            <button
              onClick={() => setIsSourceDropdownOpen(!isSourceDropdownOpen)}
              className="w-full flex items-center justify-between p-4 rounded-lg border border-outline-variant bg-white hover:border-primary focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <div className="flex items-center gap-3">
                <SourceIcon className="w-5 h-5 text-primary" />
                <div className="text-left">
                  <span className="block text-on-surface font-medium">
                    {selectedSourceOption?.label}
                  </span>
                  <span className="text-sm text-on-surface-variant">
                    {selectedSourceOption?.description}
                  </span>
                </div>
              </div>
              <ChevronDown className={`w-5 h-5 text-on-surface-variant transition-transform ${
                isSourceDropdownOpen ? 'rotate-180' : ''
              }`} />
            </button>

            {isSourceDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg border border-outline-variant shadow-elevation-2 z-10">
                {sourceOptions.map(option => (
                  <button
                    key={option.id}
                    onClick={() => {
                      setSource(option.id);
                      setIsSourceDropdownOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 p-4 hover:bg-surface-container-highest transition-colors ${
                      source === option.id ? 'bg-primary/5' : ''
                    }`}
                  >
                    <option.icon className={`w-5 h-5 ${
                      source === option.id ? 'text-primary' : 'text-on-surface-variant'
                    }`} />
                    <div className="text-left">
                      <span className={`block font-medium ${
                        source === option.id ? 'text-primary' : 'text-on-surface'
                      }`}>
                        {option.label}
                      </span>
                      <span className="text-sm text-on-surface-variant">
                        {option.description}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {source === 'partner' && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-on-surface mb-2">
                Partner Code
              </label>
              <div className="relative">
                <Code className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-on-surface-variant" />
                <input
                  type="text"
                  value={partnerCode}
                  onChange={(e) => setPartnerCode(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                  placeholder="Enter partner code"
                />
              </div>
              <p className="mt-1 text-xs text-on-surface-variant flex items-center gap-1">
                <Info className="w-4 h-4" />
                Partner code is required for partner integrations
              </p>
            </div>
          )}
        </div>

        {/* Adjustment Types */}
        <div className="bg-surface-container-lowest p-4 rounded-xl">
          <h3 className="text-lg font-medium text-on-surface mb-3">Adjustment Type</h3>
          
          <div className="grid grid-cols-3 gap-4">
            {typeOptions.map(type => (
              <button
                key={type.id}
                onClick={() => setSelectedType(selectedType === type.id ? null : type.id)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  selectedType === type.id
                    ? 'border-primary bg-primary/5'
                    : 'border-outline-variant hover:bg-surface-container-highest'
                }`}
              >
                <h4 className={`font-medium mb-1 ${
                  selectedType === type.id ? 'text-primary' : 'text-on-surface'
                }`}>
                  {type.label}
                </h4>
                <p className="text-sm text-on-surface-variant">
                  {type.description}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Preview Card */}
        <PreviewCard
          name={name}
          description={description}
          source={source}
          partnerCode={partnerCode}
          selectedType={selectedType}
        />
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-[72px] right-0 bg-white border-t border-outline-variant p-4 flex items-center justify-between">
        <button
          onClick={() => window.history.back()}
          className="px-6 py-3 rounded-lg text-on-surface hover:bg-surface-container-highest"
        >
          Back
        </button>
        
        <div className="flex items-center gap-3">
          <button
            onClick={handlePreview}
            className="px-6 py-3 rounded-lg border border-primary text-primary hover:bg-primary/5"
          >
            Preview
          </button>
          <button
            onClick={handleSave}
            disabled={!name || !description || !selectedType || (source === 'partner' && !partnerCode)}
            className={`px-6 py-3 rounded-lg transition-colors ${
              !name || !description || !selectedType || (source === 'partner' && !partnerCode)
                ? 'bg-surface-container-highest text-on-surface-variant cursor-not-allowed'
                : 'bg-primary text-on-primary hover:bg-primary/90'
            }`}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}