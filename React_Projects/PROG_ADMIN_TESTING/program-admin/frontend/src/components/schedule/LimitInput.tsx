import React from 'react';

interface LimitInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  prefix?: string;
}

export function LimitInput({ label, value, onChange, prefix }: LimitInputProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-on-surface mb-2">{label}</label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">
            {prefix}
          </span>
        )}
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full rounded-lg border border-outline-variant bg-white py-2.5 ${
            prefix ? 'pl-8' : 'pl-4'
          } pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20`}
          min="0"
        />
      </div>
    </div>
  );
}