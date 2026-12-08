import React, { useState } from 'react';
import { ChevronDown, User, Check, Search, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';

interface ListItem {
  id: string;
  name: string;
  description: string;
  lastUpdated: string;
  itemCount: number;
}

interface SegmentAccordionProps {
  title: string;
  description: string;
  items: ListItem[];
  selectedItems: string[];
  onSelectionChange: (items: string[]) => void;
  isDisabled?: boolean;
}

export function SegmentAccordion({
  title,
  description,
  items,
  selectedItems,
  onSelectionChange,
  isDisabled = false
}: SegmentAccordionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleItem = (itemId: string) => {
    onSelectionChange(
      selectedItems.includes(itemId)
        ? selectedItems.filter(id => id !== itemId)
        : [...selectedItems, itemId]
    );
  };

  const handleManageNamedLists = () => {
    // Implementation for managing named lists
    alert('Navigate to Named Lists management');
  };

  return (
    <div className={`border rounded-lg overflow-hidden transition-all ${
      isExpanded ? 'border-primary' : 'border-outline-variant'
    } ${isDisabled ? 'opacity-50' : ''}`}>
      <div 
        className={`flex items-center justify-between p-4 cursor-pointer ${
          isExpanded ? 'bg-primary/5' : 'bg-white hover:bg-surface-container-lowest'
        }`}
        onClick={() => !isDisabled && setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            isExpanded ? 'bg-primary text-on-primary' : 'bg-primary/5 text-primary'
          }`}>
            <User className="w-5 h-5" />
          </div>
          
          <div className="flex-1">
            <h3 className="font-medium text-on-surface">{title}</h3>
            <p className="text-sm text-on-surface-variant">{description}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {selectedItems.length > 0 && (
            <div className="bg-primary/10 text-primary rounded-full px-3 py-1 text-sm">
              {selectedItems.length} segments selected
            </div>
          )}
          
          <ChevronDown className={`w-5 h-5 text-on-surface-variant transition-transform ${
            isExpanded ? 'rotate-180' : ''
          }`} />
        </div>
      </div>
      
      {isExpanded && (
        <div className="border-t border-outline-variant p-4 space-y-4">
          {/* Search and Manage Lists Row */}
          <div className="flex items-center justify-between">
            <div className="relative w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant" />
              <input
                type="text"
                placeholder="Search segment lists..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleManageNamedLists();
              }}
              className="flex items-center gap-2 text-primary hover:text-primary/90 transition-colors"
            >
              <span>Manage Named Lists</span>
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>
          
          {/* List */}
          <div className="grid grid-cols-2 gap-4 max-h-[400px] overflow-y-auto">
            {filteredItems.length > 0 ? (
              filteredItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => toggleItem(item.id)}
                  className={`flex items-center gap-4 p-4 rounded-lg border transition-all ${
                    selectedItems.includes(item.id)
                      ? 'border-primary bg-primary/5'
                      : 'border-outline-variant hover:bg-surface-container-highest'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                    selectedItems.includes(item.id)
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-outline-variant'
                  }`}>
                    {selectedItems.includes(item.id) && (
                      <Check className="w-4 h-4" />
                    )}
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="font-medium text-on-surface">{item.name}</h3>
                    <div className="flex justify-between mt-1">
                      <p className="text-sm text-on-surface-variant">{item.description}</p>
                      <p className="text-sm font-medium text-primary">{item.itemCount} members</p>
                    </div>
                    <p className="text-xs text-on-surface-variant mt-1">
                      Updated {format(new Date(item.lastUpdated), 'MMM d, yyyy')}
                    </p>
                  </div>
                </button>
              ))
            ) : (
              <div className="text-center p-4 text-on-surface-variant col-span-2">
                No segment lists found matching your search.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}