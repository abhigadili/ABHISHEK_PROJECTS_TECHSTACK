import React from 'react';
import { Package2, MapPin, Check, AlertCircle } from 'lucide-react';

interface SelectionSummaryProps {
  type: 'products' | 'locations';
  selectedItems: string[];
  totalItems: number;
  selectedNames: string[];
}

export function SelectionSummary({ type, selectedItems, totalItems, selectedNames }: SelectionSummaryProps) {
  const Icon = type === 'products' ? Package2 : MapPin;
  const typeName = type === 'products' ? 'product' : 'location';

  if (selectedItems.length === 0) {
    return (
      <div className="mb-4 flex items-center gap-3 p-4 bg-orange-100 text-orange-800 rounded-lg">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <p>No {typeName} lists selected. This policy will apply to all {type}.</p>
      </div>
    );
  }

  return (
    <div className="mb-4 p-4 bg-primary-container rounded-lg">
      <div className="flex items-center gap-2 mb-3">
        <Icon className="w-5 h-5 text-primary" />
        <h3 className="font-medium text-on-primary-container">
          Selected {selectedItems.length} {typeName} list{selectedItems.length !== 1 ? 's' : ''}
        </h3>
      </div>
      
      <div className="flex flex-wrap gap-2">
        {selectedNames.slice(0, 3).map((name, index) => (
          <span key={index} className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
            <Check className="w-3 h-3" />
            {name}
          </span>
        ))}
        
        {selectedNames.length > 3 && (
          <span className="inline-flex items-center px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
            +{selectedNames.length - 3} more
          </span>
        )}
      </div>
    </div>
  );
}