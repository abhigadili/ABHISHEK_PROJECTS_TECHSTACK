import React, { useState } from 'react';
import { DollarSign, Package, X, ShoppingCart, AlertCircle, TrendingUp, Coins, Zap, UserPlus, PartyPopper, Plus, Trash2 } from 'lucide-react';

interface ThresholdConfigProps {
  type: 'enrollment' | 'spend' | 'buy' | 'custom';
  thresholdType: 'spend' | 'quantity' | 'none';
  quantityType: 'mix-match' | 'combo' | 'generic';
  minSpend: string;
  minQuantity: string;
  onThresholdTypeChange: (type: 'spend' | 'quantity' | 'none') => void;
  onQuantityTypeChange: (type: 'mix-match' | 'combo' | 'generic') => void;
  onMinSpendChange: (value: string) => void;
  onMinQuantityChange: (value: string) => void;
}

export function ThresholdConfig({
  type,
  thresholdType,
  quantityType,
  minSpend,
  minQuantity,
  onThresholdTypeChange,
  onQuantityTypeChange,
  onMinSpendChange,
  onMinQuantityChange
}: ThresholdConfigProps) {
  const [showTertiary, setShowTertiary] = useState(false);
  const [secondaryQuantity, setSecondaryQuantity] = useState('1');
  const [tertiaryQuantity, setTertiaryQuantity] = useState('1');

  if (type === 'enrollment') {
    return (
      <div className="p-5 rounded-lg bg-purple-50">
        <h4 className="text-base font-medium text-purple-800 mb-4">Enrollment Trigger</h4>
        
        <div className="flex items-center gap-3 p-4 bg-purple-100 text-purple-800 rounded-lg">
          <UserPlus className="w-5 h-5 shrink-0" />
          <div>
            <p className="font-medium">Automatic Enrollment Reward</p>
            <p className="text-sm mt-1">
              This promotion will automatically trigger whenever a new member completes the registration process. 
              It's perfect for welcoming new users with a special bonus to encourage their first interaction with your platform.
            </p>
          </div>
        </div>
        
        <div className="mt-4 flex items-center gap-3 p-4 bg-blue-100 text-blue-800 rounded-lg">
          <PartyPopper className="w-5 h-5 shrink-0" />
          <div>
            <p className="font-medium">Best Practices</p>
            <p className="text-sm mt-1">
              Consider combining this with a time-limited offer to encourage immediate engagement. 
              You can also segment new users based on acquisition channel to provide tailored welcome rewards.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'spend') {
    return (
      <div className="p-5 rounded-lg bg-blue-50">
        <h4 className="text-base font-medium text-blue-800 mb-4">Threshold Configuration</h4>
        
        <div className="mb-4">
          <label className="mb-2 block text-sm font-medium text-on-surface">
            Minimum Spend
          </label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
            <input
              type="number"
              value={minSpend}
              onChange={(e) => onMinSpendChange(e.target.value)}
              className="w-full rounded-lg border border-outline-variant px-10 py-2 text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Enter minimum spend amount"
            />
          </div>
        </div>
        
        <div className="flex items-center gap-3 p-4 bg-blue-100 text-blue-800 rounded-lg">
          <TrendingUp className="w-5 h-5 shrink-0" />
          <div>
            <p className="font-medium">Spend More, Get More</p>
            <p className="text-sm mt-1">
              This promotion rewards members who spend above a certain threshold. It's an effective way to increase average order value and encourage larger purchases. Members will receive rewards proportional to their spending amount.
            </p>
          </div>
        </div>
        
        <div className="mt-4 flex items-center gap-3 p-4 bg-green-100 text-green-800 rounded-lg">
          <Coins className="w-5 h-5 shrink-0" />
          <div>
            <p className="font-medium">Tip: Tiered Rewards</p>
            <p className="text-sm mt-1">
              Consider creating multiple spend thresholds with increasing rewards to motivate customers to spend even more. For example: $50 = 500 points, $100 = 1,200 points, $150 = 2,000 points.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'buy') {
    return (
      <div className="p-5 rounded-lg bg-blue-50">
        <h4 className="text-base font-medium text-blue-800 mb-4">Threshold Configuration</h4>
        
        <div className="mb-4">
          <label className="mb-2 block text-sm font-medium text-on-surface">
            Primary Product Quantity
          </label>
          <div className="relative">
            <ShoppingCart className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
            <input
              type="number"
              value={minQuantity}
              onChange={(e) => onMinQuantityChange(e.target.value)}
              className="w-full rounded-lg border border-outline-variant px-10 py-2 text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Enter minimum quantity"
              min="1"
            />
          </div>
        </div>

        {(quantityType === 'combo' || quantityType === 'generic') && (
          <>
            <div className="mb-4">
              <label className="mb-2 block text-sm font-medium text-on-surface">
                Secondary Product Quantity
              </label>
              <div className="relative">
                <ShoppingCart className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
                <input
                  type="number"
                  value={secondaryQuantity}
                  onChange={(e) => setSecondaryQuantity(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant px-10 py-2 text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="Enter secondary quantity"
                  min="1"
                />
              </div>
            </div>

            {showTertiary ? (
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-on-surface">
                    Tertiary Product Quantity
                  </label>
                  <button
                    onClick={() => setShowTertiary(false)}
                    className="p-1 text-red-500 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="relative">
                  <ShoppingCart className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
                  <input
                    type="number"
                    value={tertiaryQuantity}
                    onChange={(e) => setTertiaryQuantity(e.target.value)}
                    className="w-full rounded-lg border border-outline-variant px-10 py-2 text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Enter tertiary quantity"
                    min="1"
                  />
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowTertiary(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-highest transition-colors mb-4"
              >
                <Plus className="h-5 w-5" />
                <span className="text-sm font-medium">Add Tertiary Product</span>
              </button>
            )}
          </>
        )}
        
        <div className="flex items-center gap-3 p-4 bg-blue-100 text-blue-800 rounded-lg">
          <ShoppingCart className="w-5 h-5 shrink-0" />
          <div>
            <p className="font-medium">Buy More, Get More</p>
            <p className="text-sm mt-1">
              This promotion rewards members based on the quantity of items purchased. It encourages customers to add more items to their cart, increasing both basket size and overall revenue. Perfect for driving volume-based sales and clearing inventory.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 rounded-lg bg-blue-50">
      <h4 className="text-base font-medium text-blue-800 mb-4">Threshold Configuration</h4>
      
      <div className="mb-4">
        <label className="mb-2 block text-sm font-medium text-on-surface">
          Threshold Type
        </label>
        <div className="flex gap-2">
          <button
            onClick={() => onThresholdTypeChange('spend')}
            className={`flex-1 flex items-center gap-2 justify-center px-4 py-2 rounded-lg border transition-all ${
              thresholdType === 'spend'
                ? 'border-primary bg-primary/5 text-primary'
                : 'border-outline-variant text-on-surface hover:bg-surface-container-highest'
            }`}
          >
            <DollarSign className="h-5 w-5" />
            <span className="text-sm font-medium">Spend</span>
          </button>
          <button
            onClick={() => onThresholdTypeChange('quantity')}
            className={`flex-1 flex items-center gap-2 justify-center px-4 py-2 rounded-lg border transition-all ${
              thresholdType === 'quantity'
                ? 'border-primary bg-primary/5 text-primary'
                : 'border-outline-variant text-on-surface hover:bg-surface-container-highest'
            }`}
          >
            <Package className="h-5 w-5" />
            <span className="text-sm font-medium">Quantity</span>
          </button>
          <button
            onClick={() => onThresholdTypeChange('none')}
            className={`flex-1 flex items-center gap-2 justify-center px-4 py-2 rounded-lg border transition-all ${
              thresholdType === 'none'
                ? 'border-primary bg-primary/5 text-primary'
                : 'border-outline-variant text-on-surface hover:bg-surface-container-highest'
            }`}
          >
            <X className="h-5 w-5" />
            <span className="text-sm font-medium">None</span>
          </button>
        </div>
      </div>

      {/* Quantity Type Selection - Only show when quantity is selected */}
      {thresholdType === 'quantity' && (
        <div className="mb-4">
          <label className="mb-2 block text-sm font-medium text-on-surface">
            Quantity Type
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => onQuantityTypeChange('mix-match')}
              className={`flex-1 flex items-center gap-2 justify-center px-4 py-2 rounded-lg border transition-all ${
                quantityType === 'mix-match'
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-outline-variant text-on-surface hover:bg-surface-container-highest'
              }`}
            >
              <span className="text-sm font-medium">Mix & Match</span>
            </button>
            <button
              onClick={() => onQuantityTypeChange('combo')}
              className={`flex-1 flex items-center gap-2 justify-center px-4 py-2 rounded-lg border transition-all ${
                quantityType === 'combo'
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-outline-variant text-on-surface hover:bg-surface-container-highest'
              }`}
            >
              <span className="text-sm font-medium">Combo</span>
            </button>
            <button
              onClick={() => onQuantityTypeChange('generic')}
              className={`flex-1 flex items-center gap-2 justify-center px-4 py-2 rounded-lg border transition-all ${
                quantityType === 'generic'
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-outline-variant text-on-surface hover:bg-surface-container-highest'
              }`}
            >
              <span className="text-sm font-medium">Generic</span>
            </button>
          </div>
        </div>
      )}

      {/* Threshold Input */}
      <div>
        <label className="mb-2 block text-sm font-medium text-on-surface">
          {thresholdType === 'spend' 
            ? 'Spend' 
            : thresholdType === 'quantity'
            ? quantityType === 'mix-match' ? 'Quantity' : 'Primary Product Quantity'
            : 'No Threshold Required'}
        </label>
        {thresholdType === 'none' ? (
          <div className="flex items-center gap-3 p-4 bg-blue-100 text-blue-800 rounded-lg">
            <AlertCircle className="w-5 h-5" />
            <p>No spend or quantity is required to run this promo. It will apply automatically.</p>
          </div>
        ) : thresholdType === 'spend' ? (
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
            <input
              type="number"
              value={minSpend}
              onChange={(e) => onMinSpendChange(e.target.value)}
              className="w-full rounded-lg border border-outline-variant px-10 py-2 text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Enter minimum spend amount"
            />
          </div>
        ) : (
          <div>
            <div className="relative">
              <input
                type="number"
                value={minQuantity}
                onChange={(e) => onMinQuantityChange(e.target.value)}
                className="w-full rounded-lg border border-outline-variant px-10 py-2 text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Enter minimum quantity"
              />
              <ShoppingCart className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
            </div>
            
            {(quantityType === 'combo' || quantityType === 'generic') && (
              <>
                <div className="mt-4">
                  <label className="mb-2 block text-sm font-medium text-on-surface">
                    Secondary Product Quantity
                  </label>
                  <div className="relative">
                    <ShoppingCart className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
                    <input
                      type="number"
                      value={secondaryQuantity}
                      onChange={(e) => setSecondaryQuantity(e.target.value)}
                      className="w-full rounded-lg border border-outline-variant px-10 py-2 text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                      placeholder="Enter secondary quantity"
                      min="1"
                    />
                  </div>
                </div>

                {showTertiary ? (
                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-on-surface">
                        Tertiary Product Quantity
                      </label>
                      <button
                        onClick={() => setShowTertiary(false)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="relative">
                      <ShoppingCart className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
                      <input
                        type="number"
                        value={tertiaryQuantity}
                        onChange={(e) => setTertiaryQuantity(e.target.value)}
                        className="w-full rounded-lg border border-outline-variant px-10 py-2 text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                        placeholder="Enter tertiary quantity"
                        min="1"
                      />
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowTertiary(true)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-highest transition-colors mt-4"
                  >
                    <Plus className="h-5 w-5" />
                    <span className="text-sm font-medium">Add Tertiary Product</span>
                  </button>
                )}
              </>
            )}

            <div className="mt-4 flex items-center gap-3 p-4 bg-blue-100 text-blue-800 rounded-lg">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <div>
                <p className="font-medium">Product Selection</p>
                <p className="text-sm mt-1">
                  {quantityType === 'combo' 
                    ? 'Select specific products for each category in the Products step. All selected products must be purchased together to qualify.'
                    : 'Select product categories in the Products step. Products from any of the selected categories can be purchased to qualify.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}