import React from 'react';
import { Globe, ChevronDown } from 'lucide-react';

interface TimezoneSelectorProps {
  value: string;
  onChange: (timezone: string) => void;
}

export function TimezoneSelector({ value, onChange }: TimezoneSelectorProps) {
  //@ts-ignore
  const supportedTimezones = () => (Intl.supportedValuesOf('timeZone'));
  return (
    <div>
      <label className="block text-sm font-medium text-on-surface mb-2">Timezone</label>
      <div className="relative">
        <Globe className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-10 focus:border-primary focus:ring-2 focus:ring-primary/20"
        >
          {supportedTimezones()?.map((tz: any) => (
            <option key={tz} value={tz}>{tz}</option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
      </div>
    </div>
  );
}