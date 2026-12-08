import React, { useState, useEffect } from 'react';
import { ProductAccordion } from './ProductAccordion';
import { AlertCircle, Plus, Trash2 } from 'lucide-react';

interface ListItem {
  id: string;
  name: string;
  description: string;
  lastUpdated: string;
  itemCount: number;
}

interface ProductCategorySelectorProps {
  items: ListItem[];
  primaryQuantity: string;
  secondaryQuantity?: string;
  tertiaryQuantity?: string;
  quantityType: 'combo' | 'generic' | 'mix-match' | 'combo-list';
  onPrimarySelectionChange: (items: string[]) => void;
  onSecondarySelectionChange: (items: string[]) => void;
  onTertiarySelectionChange: (items: string[]) => void;
  primarySelectedItems: string[];
  secondarySelectedItems: string[];
  tertiarySelectedItems: string[];
  showTertiaryByDefault?: boolean;
  discountType?: 'mix-match' | 'bogo' | 'combo' | 'combo-list' | 'ticket';
  primaryPricingType?: 'package-amount' | 'package-percent' | 'regular-price';
  secondaryPricingType?: 'package-amount' | 'package-percent' | 'regular-price';
  tertiaryPricingType?: 'package-amount' | 'package-percent' | 'regular-price';
  primaryValue?: string;
  secondaryValue?: string;
  tertiaryValue?: string;
  onPrimaryPricingTypeChange?: (type: 'package-amount' | 'package-percent' | 'regular-price') => void;
  onSecondaryPricingTypeChange?: (type: 'package-amount' | 'package-percent' | 'regular-price') => void;
  onTertiaryPricingTypeChange?: (type: 'package-amount' | 'package-percent' | 'regular-price') => void;
  onPrimaryValueChange?: (value: string) => void;
  onSecondaryValueChange?: (value: string) => void;
  onTertiaryValueChange?: (value: string) => void;
  onPrimaryQuantityChange: (value: string) => void;
  onSecondaryQuantityChange: (value: string) => void;
  onTertiaryQuantityChange: (value: string) => void;
}

export function ProductCategorySelector({
  items,
  primaryQuantity,
  secondaryQuantity = '1',
  tertiaryQuantity = '1',
  quantityType,
  onPrimarySelectionChange,
  onSecondarySelectionChange,
  onTertiarySelectionChange,
  primarySelectedItems,
  secondarySelectedItems,
  tertiarySelectedItems,
  showTertiaryByDefault = false,
  discountType,
  primaryPricingType,
  secondaryPricingType,
  tertiaryPricingType,
  primaryValue,
  secondaryValue,
  tertiaryValue,
  onPrimaryPricingTypeChange,
  onSecondaryPricingTypeChange,
  onTertiaryPricingTypeChange,
  onPrimaryValueChange,
  onSecondaryValueChange,
  onTertiaryValueChange,
  onPrimaryQuantityChange,
  onSecondaryQuantityChange,
  onTertiaryQuantityChange
}: ProductCategorySelectorProps) {
  const [primaryQty, setPrimaryQty] = useState(primaryQuantity);
  const [secondaryQty, setSecondaryQty] = useState(secondaryQuantity);
  const [tertiaryQty, setTertiaryQty] = useState(tertiaryQuantity);
  const [showTertiary, setShowTertiary] = useState(showTertiaryByDefault);
  const [expandedAccordion, setExpandedAccordion] = useState<string | null>(null);

  // Update quantities when they change from parent
  useEffect(() => {
    setPrimaryQty(primaryQuantity);
  }, [primaryQuantity]);

  useEffect(() => {
    setSecondaryQty(secondaryQuantity);
  }, [secondaryQuantity]);

  useEffect(() => {
    setTertiaryQty(tertiaryQuantity);
  }, [tertiaryQuantity]);

  useEffect(() => {
    onPrimaryQuantityChange(primaryQty);
  }, [primaryQty]);

  useEffect(() => {
    onSecondaryQuantityChange(secondaryQty);
  }, [secondaryQty]);

  useEffect(() => {
    onTertiaryQuantityChange(tertiaryQty);
  }, [tertiaryQty]);

  useEffect(() => {
    setShowTertiary(showTertiaryByDefault);
  }, [showTertiaryByDefault]);

  const handlePrimaryQuantityChange = (value: string) => {
    setPrimaryQty(value);
  };

  const handleAddTertiary = () => {
    setShowTertiary(true);
  };

  const handleRemoveTertiary = () => {
    setShowTertiary(false);
    onTertiarySelectionChange([]);
  };

  const handleAccordionToggle = (title: string) => {
    setExpandedAccordion(expandedAccordion === title ? null : title);
  };

  const isComboType = quantityType === 'combo' || quantityType === 'combo-list';

  return (
    <div className="bg-white rounded-xl p-8 shadow-elevation-1">
      <div className="flex items-center gap-3 mb-6">
        <h2 className="text-2xl font-semibold text-on-surface">Product Selection</h2>
      </div>

      <div className="space-y-4">
        <div>
          <ProductAccordion
            title="Primary Products"
            description="Main products required for this promotion"
            items={items}
            selectedItems={primarySelectedItems}
            onSelectionChange={onPrimarySelectionChange}
            quantity={primaryQty}
            onQuantityChange={handlePrimaryQuantityChange}
            discountType={discountType}
            pricingType={primaryPricingType}
            value={primaryValue}
            onPricingTypeChange={onPrimaryPricingTypeChange}
            onValueChange={onPrimaryValueChange}
            isExpanded={expandedAccordion === "Primary Products"}
            onToggle={() => handleAccordionToggle("Primary Products")}
          />
        </div>
        
        {((quantityType === 'combo' || quantityType === 'generic') || (discountType === 'combo-list' && quantityType === 'combo-list')) && (
          <div>
            <ProductAccordion
              title="Secondary Products"
              description="Additional products that can be included"
              items={items}
              selectedItems={secondarySelectedItems}
              onSelectionChange={onSecondarySelectionChange}
              quantity={secondaryQty}
              onQuantityChange={setSecondaryQty}
              discountType={discountType}
              pricingType={secondaryPricingType}
              value={secondaryValue}
              onPricingTypeChange={onSecondaryPricingTypeChange}
              onValueChange={onSecondaryValueChange}
              isExpanded={expandedAccordion === "Secondary Products"}
              onToggle={() => handleAccordionToggle("Secondary Products")}
            />
          </div>
        )}
        
        {((quantityType === 'combo' || quantityType === 'generic') || (discountType === 'combo-list' && quantityType === 'combo-list')) && (showTertiary ? (
          <div>
            <div className="relative">
              <div className="pr-16">
                <ProductAccordion
                  title="Tertiary Products"
                  description="Optional products for special offers"
                  items={items}
                  selectedItems={tertiarySelectedItems}
                  onSelectionChange={onTertiarySelectionChange}
                  quantity={tertiaryQty}
                  onQuantityChange={(value) => setTertiaryQty(value)}
                  discountType={discountType}
                  pricingType={tertiaryPricingType}
                  value={tertiaryValue}
                  onPricingTypeChange={onTertiaryPricingTypeChange}
                  onValueChange={onTertiaryValueChange}
                  isExpanded={expandedAccordion === "Tertiary Products"}
                  onToggle={() => handleAccordionToggle("Tertiary Products")}
                />
              </div>
              <button
                onClick={handleRemoveTertiary}
                className="absolute top-4 right-4 p-2 text-red-500 hover:bg-red-50 rounded-full"
                title="Remove tertiary products"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={handleAddTertiary}
            className="flex items-center gap-2 text-primary hover:text-primary/90 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Add Tertiary Products</span>
          </button>
        ))}
      </div>
    </div>
  );
}