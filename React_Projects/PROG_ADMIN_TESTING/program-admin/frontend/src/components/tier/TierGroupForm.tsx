import React, { useState } from 'react';
import { Users, AlertCircle } from 'lucide-react';

interface TierGroupFormProps {
  onSubmit: (data: {
    name: string;
    description: string;
    divisions: string[];
    isPrimaryGroup: boolean;
  }) => void;
}

export function TierGroupForm({ onSubmit }: TierGroupFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedDivisions, setSelectedDivisions] = useState<string[]>([]);
  const [isPrimaryGroup, setIsPrimaryGroup] = useState(false);
  const [isAutoUpgrade, setIsAutoUpgrade] = useState(false);

  const divisions = [
    'North America',
    'Europe',
    'Asia Pacific',
    'Latin America',
    'Middle East & Africa'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      description,
      divisions: selectedDivisions,
      isPrimaryGroup
    });
  };

  return (
    <div className="bg-white rounded-xl p-8 shadow-elevation-1">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <Users className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-on-surface">Configure Tier Group</h2>
          <p className="text-on-surface-variant">Set up tier group details</p>
        </div>
      </div>

      <div className="mb-6 flex items-center gap-3 p-4 bg-blue-100 text-blue-800 rounded-lg">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <div>
          <p className="font-medium">Tier Group Configuration</p>
          <p className="text-sm mt-1">
            Configure the tier group settings including name, description, and applicable divisions.
            You can also set this as the primary tier group for the selected divisions.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-on-surface mb-2">
            Group Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-outline-variant bg-white py-2.5 px-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
            placeholder="Enter tier group name"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-on-surface mb-2">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-outline-variant bg-white p-4 focus:border-primary focus:ring-2 focus:ring-primary/20 min-h-[100px]"
            placeholder="Enter tier group description"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-on-surface mb-2">
            Select Divisions
          </label>
          <div className="grid grid-cols-2 gap-2">
            {divisions.map(division => (
              <label
                key={division}
                className="flex items-center gap-2 p-3 rounded-lg border border-outline-variant hover:bg-surface-container-highest cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedDivisions.includes(division)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedDivisions(prev => [...prev, division]);
                    } else {
                      setSelectedDivisions(prev => prev.filter(d => d !== division));
                    }
                  }}
                  className="rounded border-outline-variant text-primary focus:ring-primary/20"
                />
                <span className="text-on-surface">{division}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-surface-container-lowest rounded-lg">
            <div>
              <h3 className="text-base font-medium text-on-surface">Primary Tier Group</h3>
              <p className="text-sm text-on-surface-variant mt-1">
                Set this as the primary tier group for the selected divisions
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isPrimaryGroup}
                onChange={(e) => setIsPrimaryGroup(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-surface-container-lowest rounded-lg">
            <div>
              <h3 className="text-base font-medium text-on-surface">Auto Upgrade</h3>
              <p className="text-sm text-on-surface-variant mt-1">
                Automatically upgrade members when they meet tier requirements
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isAutoUpgrade}
                onChange={(e) => setIsAutoUpgrade(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 rounded-lg bg-primary text-on-primary hover:bg-primary/90 transition-colors"
          >
            Continue
          </button>
        </div>
      </form>
    </div>
  );
}