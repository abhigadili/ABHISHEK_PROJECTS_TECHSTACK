import React, { useState } from 'react';
import { ChevronDown, Package2, Check, Search, ExternalLink, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

interface ListItem {
  id: string;
  name: string;
  description: string;
  lastUpdated: string;
  itemCount: number;
}

interface ProductAccordionProps {
  title: string;
  description: string;
  items: ListItem[];
  selectedItems: string[];
  onSelectionChange: (items: string[]) => void;
  quantity: string;
  onQuantityChange: (value: string) => void;
  isDisabled?: boolean;
  discountType?: 'mix-match' | 'bogo' | 'combo' | 'combo-list' | 'ticket';
  pricingType?: 'package-amount' | 'package-percent' | 'regular-price';
  value?: string;
  onPricingTypeChange?: (type: 'package-amount' | 'package-percent' | 'regular-price') => void;
  onValueChange?: (value: string) => void;
  isExpanded?: boolean;
  onToggle?: () => void;
}

export function ProductAccordion({
  title,
  description,
  items,
  selectedItems,
  onSelectionChange,
  quantity,
  onQuantityChange,
  isDisabled = false,
  discountType,
  pricingType,
  value,
  onPricingTypeChange,
  onValueChange,
  isExpanded: controlledIsExpanded,
  onToggle
}: ProductAccordionProps) {
  const [internalIsExpanded, setInternalIsExpanded] = useState(discountType !== 'combo-list');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  
  const isExpanded = controlledIsExpanded !== undefined ? controlledIsExpanded : internalIsExpanded;
  const setIsExpanded = (value: boolean) => {
    if (controlledIsExpanded === undefined) {
      setInternalIsExpanded(value);
    } else if (onToggle) {
      onToggle();
    }
  };
  
  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedItems = filteredItems.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const toggleItem = (itemId: string) => {
    if (selectedItems.includes(itemId)) {
      onSelectionChange(selectedItems.filter(id => id !== itemId));
    } else {
      onSelectionChange([...selectedItems, itemId]);
    }
  };

  const selectedItem = selectedItems.length > 0 
    ? items.find(item => item.id === selectedItems[0]) 
    : null;

  const handleManageNamedLists = () => {
    // Implementation for managing named lists
    alert('Navigate to Named Lists management');
  };

  return (
    <div className={`border rounded-lg overflow-hidden transition-all ${
      isExpanded ? 'border-primary' : 'border-outline-variant'
    } ${isDisabled ? 'opacity-50' : ''}`}>
      <div 
        className={`flex items-start justify-between p-4 ${discountType === 'combo-list' ? '' : 'cursor-pointer'} ${
          isExpanded ? 'bg-primary/5' : 'bg-white hover:bg-surface-container-lowest'
        }`}
        onClick={(e) => {
          if (!isDisabled && discountType !== 'combo-list') {
            e.stopPropagation();
            setIsExpanded(!isExpanded);
          }
        }}
      >
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
            isExpanded ? 'bg-primary text-on-primary' : 'bg-primary/5 text-primary'
          }`}>
            <Package2 className="w-5 h-5" />
          </div>
          
          <div className="flex-1">
            <h3 className="font-medium text-on-surface">{title}</h3>
            <p className="text-sm text-on-surface-variant">{description}</p>
            {selectedItems.length > 0 && (
              <div className="mt-2">
                <p className="text-sm text-on-surface-variant mb-2">Selected Products:</p>
                <div className="flex flex-wrap gap-2">
                  {selectedItems.map(itemId => {
                    const item = items.find(i => i.id === itemId);
                    return item ? (
                      <div key={itemId} className="bg-primary/10 text-primary rounded-full px-3 py-1 text-sm flex items-center gap-2">
                        <span>{item.name}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectionChange(selectedItems.filter(id => id !== itemId));
                          }}
                          className="hover:bg-primary/20 rounded-full p-0.5"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-start gap-4">
          <div className="flex items-start gap-4">
            {discountType === 'combo-list' && (
              <>
                <div className="flex flex-col gap-1">
                  <label className="text-sm text-on-surface-variant">Pricing Type:</label>
                  <select
                    value={pricingType}
                    onChange={(e) => onPricingTypeChange?.(e.target.value as any)}
                    className="w-40 rounded-lg border border-outline-variant bg-white py-2 px-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 hover:border-primary/50 transition-colors"
                    disabled={isDisabled}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <option value="package-amount">Amount Off</option>
                    <option value="package-percent">Percent Off</option>
                    <option value="regular-price">Regular Price</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-sm text-on-surface-variant">Value:</label>
                  <input
                    type="number"
                    value={value}
                    onChange={(e) => onValueChange?.(e.target.value)}
                    className="w-24 rounded-lg border border-outline-variant bg-white py-2 px-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 hover:border-primary/50 transition-colors"
                    placeholder="Enter"
                    disabled={isDisabled}
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              </>
            )}
            <div className="flex flex-col gap-1">
              <label className="text-sm text-on-surface-variant">Quantity:</label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => onQuantityChange(e.target.value)}
                className="w-24 rounded-lg border border-outline-variant bg-white py-2 px-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 hover:border-primary/50 transition-colors"
                placeholder="Enter"
                min="1"
                onClick={(e) => e.stopPropagation()}
                disabled={isDisabled}
              />
            </div>
          </div>
          {discountType !== 'combo-list' && (
            <ChevronDown className={`w-5 h-5 text-on-surface-variant transition-transform mt-1 ${
              isExpanded ? 'rotate-180' : ''
            }`} />
          )}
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
                placeholder="Search product lists..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1); // Reset to first page on search
                }}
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
          <div className="space-y-2">
            {paginatedItems.map((item) => (
              <button
                key={item.id}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleItem(item.id);
                }}
                className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
                  selectedItems.includes(item.id)
                    ? 'bg-primary/10 text-primary'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded flex items-center justify-center ${
                    selectedItems.includes(item.id)
                      ? 'bg-primary text-on-primary'
                      : 'border border-outline'
                  }`}>
                    {selectedItems.includes(item.id) && <Check className="w-3 h-3" />}
                  </div>
                  <div className="text-left">
                    <h4 className="font-medium">{item.name}</h4>
                    <p className="text-sm text-on-surface-variant">{item.description}</p>
                  </div>
                </div>
                <div className="text-sm text-on-surface-variant">
                  {item.itemCount} items • Updated {format(new Date(item.lastUpdated), 'MMM d, yyyy')}
                </div>
              </button>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-outline-variant">
              <div className="text-sm text-on-surface-variant">
                Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, filteredItems.length)} of {filteredItems.length} items
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePageChange(currentPage - 1);
                  }}
                  disabled={currentPage === 1}
                  className="p-1 rounded-lg hover:bg-surface-container disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePageChange(page);
                      }}
                      className={`w-8 h-8 rounded-lg text-sm ${
                        currentPage === page
                          ? 'bg-primary text-on-primary'
                          : 'hover:bg-surface-container text-on-surface'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePageChange(currentPage + 1);
                  }}
                  disabled={currentPage === totalPages}
                  className="p-1 rounded-lg hover:bg-surface-container disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}