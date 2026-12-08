import React from 'react';
import { Button } from '../shared/Button';

export function FilterBar({ activeFilter, onFilterChange }) {
  const filters = [
    { id: 'all', label: 'All' },
    { id: 'earn', label: 'Earn' },
    { id: 'spend', label: 'Spend' }
  ];

  return (
    <div className="flex gap-4 mb-6">
      {filters.map(filter => (
        <Button
          key={filter.id}
          variant={activeFilter === filter.id ? 'primary' : 'secondary'}
          onClick={() => onFilterChange(filter.id)}
        >
          {filter.label}
        </Button>
      ))}
    </div>
  );
}