import React from 'react';
import { Search, Check } from 'lucide-react';
import type { TemplateCategory, TemplateFilter } from '../../types/types';

interface TemplateFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedFilters: TemplateCategory[];
  onFilterToggle: (filter: TemplateCategory) => void;
  templateFilters: Array<{ id: TemplateCategory; label: string }>;
}

export function TemplateFilters({
  searchQuery,
  onSearchChange,
  selectedFilters,
  onFilterToggle,
  templateFilters
}: TemplateFiltersProps) {
  return (
    <div className="mb-6">
      {/* Search and Filters Row */}
      <div className="flex items-center gap-4">
        {/* Search Bar */}
        <div className="relative w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant" />
          <input
            type="text"
            placeholder="Search promos..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
          />
        </div>

        {/* Template Filters */}
        <div className="flex items-center gap-2">
          {templateFilters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => onFilterToggle(filter.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                selectedFilters.includes(filter.id)
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest'
              }`}
            >
              {selectedFilters.includes(filter.id) && (
                <Check className="w-4 h-4" />
              )}
              {filter.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}