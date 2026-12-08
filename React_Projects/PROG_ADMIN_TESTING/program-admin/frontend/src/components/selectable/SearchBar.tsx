import React from 'react';
import { Search, ExternalLink } from 'lucide-react';

interface SearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onManageLists: () => void;
}

export function SearchBar({ searchQuery, onSearchChange, onManageLists }: SearchBarProps) {
  return (
    <div className="mb-6 flex items-center justify-between">
      <div className="relative w-80">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant" />
        <input
          type="text"
          placeholder="Search lists..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
        />
      </div>
      <button
        onClick={onManageLists}
        className="flex items-center gap-2 text-primary hover:text-primary/90 transition-colors"
      >
        <span>Manage Named Lists</span>
        <ExternalLink className="w-4 h-4" />
      </button>
    </div>
  );
}