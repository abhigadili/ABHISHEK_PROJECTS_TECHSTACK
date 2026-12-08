import React, { useState } from 'react';
import { ChevronDown, Settings, Search } from 'lucide-react';

interface AdvancedOptionsProps {
  isExpanded: boolean;
  canPreview: boolean;
  addResultToLog: boolean;
  folderGateRule: boolean;
  divisions: string;
  maxActivityAge: string;
  priority: string;
  onToggleExpand: () => void;
  onCanPreviewChange: (value: boolean) => void;
  onAddResultToLogChange: (value: boolean) => void;
  onFolderGateRuleChange: (value: boolean) => void;
  onDivisionsChange: (value: string) => void;
  onMaxActivityAgeChange: (value: string) => void;
  onPriorityChange: (value: string) => void;
}

const divisionOptions = [
  'All',
  'North America',
  'Europe',
  'Asia Pacific',
  'Latin America',
  'Middle East & Africa'
];

export function AdvancedOptions({
  isExpanded,
  canPreview,
  addResultToLog,
  folderGateRule,
  divisions,
  maxActivityAge,
  priority,
  onToggleExpand,
  onCanPreviewChange,
  onAddResultToLogChange,
  onFolderGateRuleChange,
  onDivisionsChange,
  onMaxActivityAgeChange,
  onPriorityChange,
}: AdvancedOptionsProps) {
  const [isDivisionsOpen, setIsDivisionsOpen] = useState(false);
  const [divisionSearchQuery, setDivisionSearchQuery] = useState('');
  const [selectedDivisions, setSelectedDivisions] = useState<string[]>([]);

  const filteredDivisions = divisionOptions.filter(division =>
    division.toLowerCase().includes(divisionSearchQuery.toLowerCase())
  );

  const toggleDivision = (division: string) => {
    const newDivisions = selectedDivisions.includes(division)
      ? selectedDivisions.filter(d => d !== division)
      : [...selectedDivisions, division];
    setSelectedDivisions(newDivisions);
    onDivisionsChange(newDivisions.length ? newDivisions.join(', ') : 'All');
  };

  return (
    <div className="border border-outline-variant rounded-lg overflow-hidden">
      <button
        onClick={onToggleExpand}
        className="w-full flex items-center justify-between p-3 hover:bg-surface-container-highest"
      >
        <div className="flex items-center gap-2">
          <Settings className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-on-surface">Advanced Options</span>
        </div>
        <ChevronDown className={`h-4 w-4 text-on-surface-variant transition-transform ${
          isExpanded ? 'rotate-180' : ''
        }`} />
      </button>
      
      {isExpanded && (
        <div className="border-t border-outline-variant p-4 space-y-4 bg-surface-container-low">
          {/* Divisions Dropdown */}
          <div className="w-full">
            <label className="block text-sm font-medium text-on-surface mb-2">
              Select Divisions
            </label>
            <div className="relative">
              <button
                onClick={() => setIsDivisionsOpen(!isDivisionsOpen)}
                className="w-full flex items-center justify-between px-4 py-2 rounded-lg border border-outline-variant bg-white hover:border-primary focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <span className="text-sm text-on-surface">
                  {selectedDivisions.length 
                    ? `${selectedDivisions.length} divisions selected` 
                    : 'Select divisions'}
                </span>
                <ChevronDown className={`h-4 w-4 text-on-surface-variant transition-transform ${
                  isDivisionsOpen ? 'rotate-180' : ''
                }`} />
              </button>

              {isDivisionsOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg border border-outline-variant shadow-elevation-2 z-10">
                  <div className="p-2 border-b border-outline-variant">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant" />
                      <input
                        type="text"
                        value={divisionSearchQuery}
                        onChange={(e) => setDivisionSearchQuery(e.target.value)}
                        placeholder="Search divisions..."
                        className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>

                  <div className="max-h-60 overflow-y-auto p-2">
                    {filteredDivisions.map(division => (
                      <button
                        key={division}
                        onClick={() => toggleDivision(division)}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left text-sm ${
                          selectedDivisions.includes(division)
                            ? 'bg-primary/10 text-primary'
                            : 'hover:bg-surface-container-highest text-on-surface'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedDivisions.includes(division)}
                          onChange={() => {}}
                          className="rounded border-outline-variant text-primary focus:ring-primary/20"
                        />
                        <span>{division}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Max Activity Age and Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1">Max Activity Age</label>
              <input
                type="number"
                value={maxActivityAge}
                onChange={(e) => onMaxActivityAgeChange(e.target.value)}
                className="w-full rounded-lg border border-outline-variant bg-white py-2 px-3 focus:border-primary focus:ring-2 focus:ring-primary/20"
                min="0"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1">Priority</label>
              <input
                type="number"
                value={priority}
                onChange={(e) => onPriorityChange(e.target.value)}
                className="w-full rounded-lg border border-outline-variant bg-white py-2 px-3 focus:border-primary focus:ring-2 focus:ring-primary/20"
                min="1"
                max="10"
              />
            </div>
          </div>

          {/* Checkboxes */}
          <div className="flex items-center gap-6 pt-4 border-t border-outline-variant">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={addResultToLog}
                onChange={(e) => onAddResultToLogChange(e.target.checked)}
                className="rounded border-outline-variant text-primary focus:ring-primary/20"
              />
              <span className="text-sm text-on-surface">Add Result To Log</span>
            </label>
            
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={folderGateRule}
                onChange={(e) => onFolderGateRuleChange(e.target.checked)}
                className="rounded border-outline-variant text-primary focus:ring-primary/20"
              />
              <span className="text-sm text-on-surface">Extend Data</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={canPreview}
                onChange={(e) => onCanPreviewChange(e.target.checked)}
                className="rounded border-outline-variant text-primary focus:ring-primary/20"
              />
              <span className="text-sm text-on-surface">Can Preview</span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}