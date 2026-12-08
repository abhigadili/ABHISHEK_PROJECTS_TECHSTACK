import React from 'react';
import {
  Button,
  Card,
  TextField,
  Select,
} from '@lm-org/rds';
import {
  DollarSign,
  Package,
  X,
  Plus as PlusIcon,
  Settings,
  TrendingUp,
  RefreshCw,
  Sparkles,
  Users,
  InfoIcon,
  Tag,
} from 'lucide-react';

interface ThresholdConfigProps {
  selectedDefaultTemplate: string | null;
  policyName: string;
  policyDescription: string;
  thresholdType: string;
  setThresholdType: (type: string) => void;
  spendAmount: string;
  setSpendAmount: (amount: string) => void;
  quantityType: string;
  setQuantityType: (type: string) => void;
  primaryProductQuantity: number;
  setPrimaryProductQuantity: (quantity: number) => void;
  tertiaryProductQuantity: number;
  setTertiaryProductQuantity: (quantity: number) => void;
  showTertiaryProduct: boolean;
  setShowTertiaryProduct: (show: boolean) => void;
}

const ThresholdConfig: React.FC<ThresholdConfigProps> = ({
  selectedDefaultTemplate,
  policyName,
  policyDescription,
  thresholdType,
  setThresholdType,
  spendAmount,
  setSpendAmount,
  quantityType,
  setQuantityType,
  primaryProductQuantity,
  setPrimaryProductQuantity,
  tertiaryProductQuantity,
  setTertiaryProductQuantity,
  showTertiaryProduct,
  setShowTertiaryProduct,
}) => {
  // Get template-specific content
  const getTemplateContent = (template: string | null) => {
    switch (template) {
      case 'spend':
        return {
          name: 'Spend & Earn',
          description: 'Earn rewards based on spending amount',
          previewTitle: 'Spend & Earn Promotion',
          previewSubtitle: 'Earn points for every dollar spent',
          icon: DollarSign
        };
      case 'quantity':
        return {
          name: 'Buy X Get Y',
          description: 'Purchase specific quantities to get rewards',
          previewTitle: 'Buy X Get Y Promotion',
          previewSubtitle: 'Buy more, get more rewards',
          icon: Package
        };
      case 'enrollment':
        return {
          name: 'Welcome Bonus',
          description: 'Special rewards for new members',
          previewTitle: 'Welcome Bonus Promotion',
          previewSubtitle: 'Join and get instant rewards',
          icon: Package
        };
      case 'tier':
        return {
          name: 'Tier Upgrade',
          description: 'Advance to higher loyalty tiers',
          previewTitle: 'Tier Upgrade Promotion',
          previewSubtitle: 'Level up your membership',
          icon: Package
        };
      default:
        return {
          name: 'Custom Promotion',
          description: 'Build from scratch',
          previewTitle: 'Custom Promotion',
          previewSubtitle: 'Build from scratch',
          icon: Settings
        };
    }
  };

  const templateContent = getTemplateContent(selectedDefaultTemplate);

  return (
    <div className="bg-[--md-sys-color-surface-container-lowest] h-full flex flex-col">
      {/* Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Threshold Configuration (60%) */}
        <div className="p-6 overflow-y-auto border-r border-[--md-sys-color-outline-variant] w-4/6">
          <div className="max-w-[600px]">
            <div className="flex items-start gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-[--md-sys-color-primary] flex items-center justify-center flex-shrink-0 mt-1">
                <Settings className="w-5 h-5 text-[--md-sys-color-on-primary]" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-[--md-sys-color-on-surface]">Threshold Configuration</h2>
                <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                  Configure the threshold requirements for your promotion
                </p>
              </div>
            </div>
            
            {/* Threshold Configuration */}
            <Card className="p-6 mb-6 !rounded-lg">
                {selectedDefaultTemplate !== 'enrollment' && (
                <h4 className="text-md font-semibold text-[--md-sys-color-primary] mb-4">Threshold Configuration</h4>
                )}
                
                {selectedDefaultTemplate === null ? (
                <>
                    {/* Generic Configuration for Saved Templates */}
                    <div className="space-y-4">
                    <div>
                        <Select
                        id="threshold-type"
                        label="Threshold Type"
                        value={thresholdType}
                        onChange={(value) => setThresholdType(value as string)}
                        options={[
                            { value: 'spend', label: 'Spend Amount' },
                            { value: 'quantity', label: 'Quantity' },
                            { value: 'none', label: 'No Threshold' }
                        ]}
                        />
                    </div>
                    {thresholdType === 'spend' && (
                        <div>
                        <TextField
                            id="spend-amount"
                            label="Spend Amount"
                            type="number"
                            value={spendAmount}
                            onChange={(e) => setSpendAmount(e.target.value)}
                            placeholder="Enter amount"
                            prefix={<DollarSign className="w-4 h-4" />}
                        />
                        </div>
                    )}
                    {thresholdType === 'quantity' && (
                        <div>
                        <Select
                            id="quantity-type"
                            label="Quantity Type"
                            value={quantityType}
                            onChange={(value) => setQuantityType(value as string)}
                            options={[
                            { value: 'items', label: 'Items' },
                            { value: 'referrals', label: 'Referrals' },
                            { value: 'visits', label: 'Visits' }
                            ]}
                        />
                        </div>
                    )}
                    </div>
                </>
                ) : selectedDefaultTemplate === 'spend-more-get-more' ? (
                <>
                    {/* Spend More & Get More - Simplified Configuration */}
                    <div className="mb-4">
                    <TextField
                        id="minimum-spend"
                        label="Minimum Spend Amount"
                        type="number"
                        value={spendAmount}
                        onChange={(e) => setSpendAmount(e.target.value)}
                        placeholder="Enter amount"
                        prefix={<DollarSign className="w-4 h-4" />}
                    />
                    </div>

                    {/* Information Box */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <div className="flex items-start gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                        <TrendingUp className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                        <h5 className="text-sm  font-semibold text-blue-600 mb-1">Spend More, Get More</h5>
                        <p className="text-sm text-blue-700 leading-relaxed">
                            Rewards members who spend above the threshold, encouraging larger purchases and increasing average order value.
                        </p>
                        </div>
                    </div>
                    </div>

                    {/* Additional Note */}
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                        <div className="p-2 bg-green-100 rounded-lg">
                        <RefreshCw className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                        <h5 className="text-sm font-semibold text-green-900 mb-1">Tip: Tiered Rewards</h5>
                        <p className="text-sm text-green-700 leading-relaxed">
                            Consider multiple thresholds: $50 = 500 points, $100 = 1,200 points, $150 = 2,000 points.
                        </p>
                        </div>
                    </div>
                    </div>
                </>
                ) : selectedDefaultTemplate === 'buy-more-get-more' ? (
                <>
                    {/* Buy More & Get More - Quantity Configuration */}
                    <div className="mb-4">
                    <TextField
                        id="primary-product-quantity"
                        label="Primary Product Quantity"
                        type="number"
                        value={primaryProductQuantity.toString()}
                        onChange={(e) => setPrimaryProductQuantity(parseInt(e.target.value) || 0)}
                        placeholder="Enter quantity"
                        prefix={<Package className="w-4 h-4" />}
                    />
                    </div>

                    {/* Information Box */}
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                        <div className="p-2 bg-orange-100 rounded-lg">
                        <Package className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                        <h5 className="text-sm font-semibold text-orange-900 mb-1">Buy More, Get More</h5>
                        <p className="text-sm text-orange-700 leading-relaxed">
                            Rewards members based on quantity purchased, encouraging larger basket sizes and driving volume-based sales.
                        </p>
                        </div>
                    </div>
                    </div>
                </>
                ) : selectedDefaultTemplate === 'enrollment' ? (
                <>
                    {/* Enrollment Trigger Section */}
                    <div className="mb-4">
                    <h5 className="text-sm font-semibold text-[--md-sys-color-tertiary] mb-3">Enrollment Trigger</h5>
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
                        <div className="flex items-start gap-3">
                        <div className="p-2 bg-purple-100 rounded-lg">
                            <Users className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                            <h5 className="text-sm font-semibold text-purple-900 mb-1">Automatic Enrollment Reward</h5>
                            <p className="text-sm text-purple-700 leading-relaxed">
                            Automatically triggers when new members complete registration, providing a welcome bonus to encourage first interaction.
                            </p>
                        </div>
                        </div>
                    </div>

                    {/* Best Practices Section */}
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                        <div className="p-2 bg-green-100 rounded-lg">
                            <Sparkles className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                            <h5 className="text-sm font-semibold text-green-900 mb-1">Best Practices</h5>
                            <p className="text-sm text-green-700 leading-relaxed">
                            Combine with time-limited offers for immediate engagement. Segment users by acquisition channel for tailored rewards.
                            </p>
                        </div>
                        </div>
                    </div>
                    </div>
                </>
                ) :  (
                <>
                    {/* Custom Configuration - Full Options */}
                    <div className="mb-4">
                    <label className="block text-sm font-medium text-[--md-sys-color-on-surface] mb-2">Threshold Type</label>
                    <div className="flex gap-2">
                        <Button
                        variant={thresholdType === 'spend' ? 'filled' : 'outlined'}
                        startIcon={<DollarSign className="w-4 h-4" />}
                        onClick={() => setThresholdType('spend')}
                        >
                        Spend
                        </Button>
                        <Button
                        variant={thresholdType === 'quantity' ? 'filled' : 'outlined'}
                        startIcon={<Package className="w-4 h-4" />}
                        onClick={() => setThresholdType('quantity')}
                        >
                        Quantity
                        </Button>
                        <Button
                        variant={thresholdType === 'none' ? 'filled' : 'outlined'}
                        startIcon={<X className="w-4 h-4" />}
                        onClick={() => setThresholdType('none')}
                        >
                        None
                        </Button>
                    </div>
                    </div>
                </>
                )}
                {(!selectedDefaultTemplate || selectedDefaultTemplate === 'custom') && thresholdType === 'spend' && (
                <div className="space-y-4">
                    <div>
                    <label className="block text-sm font-medium text-[--md-sys-color-on-surface] mb-2">Spend Amount</label>
                    <TextField
                        id="spend-amount"
                        label="Minimum spend amount"
                        value={spendAmount}
                        onChange={(e) => setSpendAmount(e.target.value)}
                        placeholder="Enter amount"
                        prefix={<DollarSign className="w-4 h-4" />}
                    />
                    </div>
                    
                    {/* Info message for custom spend configuration */}
                    {selectedDefaultTemplate === 'custom' && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <DollarSign className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <h5 className="text-sm font-semibold text-blue-600 mb-1">Spend-based Promotion</h5>
                            <p className="text-sm text-blue-700 leading-relaxed">
                            Customers must spend the minimum amount to qualify for this promotion. This encourages larger purchases and increases average order value.
                            </p>
                        </div>
                        </div>
                    </div>
                    )}
                </div>
                )}
                
                {thresholdType === 'quantity' && (
                <div className="space-y-4">
                    <div>
                    <label className="block text-sm font-medium text-[--md-sys-color-on-surface] mb-2">Quantity Type</label>
                    <div className="flex gap-2">
                        <Button
                        variant={quantityType === 'mix-match' ? 'filled' : 'outlined'}
                        onClick={() => setQuantityType('mix-match')}
                        >
                        Mix & Match
                        </Button>
                        <Button
                        variant={quantityType === 'combo' ? 'filled' : 'outlined'}
                        onClick={() => setQuantityType('combo')}
                        >
                        Combo
                        </Button>
                        <Button
                        variant={quantityType === 'generic' ? 'filled' : 'outlined'}
                        onClick={() => setQuantityType('generic')}
                        >
                        Generic
                        </Button>
                    </div>
                    </div>
                    
                    {quantityType === 'mix-match' && (
                    <div className="space-y-3">
                        <div>
                        <TextField
                            id="quantity-mix-match"
                            label="Quantity"
                            type="number"
                            value="1"
                            prefix={<Package className="w-4 h-4" />}
                        />
                        </div>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <div className="flex items-start gap-3">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    <InfoIcon className="w-5 h-5 text-blue-600" />
                                </div>
                                <div>
                                    <h5 className="text-sm font-semibold text-blue-600 mb-1">Product Selection</h5>
                                    <p className="text-sm text-blue-700 leading-relaxed">
                                        Select product categories in the Products step. Products from any selected category will qualify for this promotion.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    )}
                    
                    {quantityType === 'combo' && (
                    <div className="space-y-3">
                        <div>
                        <TextField
                            id="primary-product-quantity-combo"
                            label="Primary Product Quantity"
                            type="number"
                            value="1"
                            prefix={<Package className="w-4 h-4" />}
                        />
                        </div>
                        <div>
                        <TextField
                            id="secondary-product-quantity-combo"
                            label="Secondary Product Quantity"
                            type="number"
                            value="1"
                            prefix={<Package className="w-4 h-4" />}
                        />
                        </div>
                        {!showTertiaryProduct ? (
                        <Button 
                            variant="outlined" 
                            startIcon={<PlusIcon className="w-4 h-4" />}
                            onClick={() => setShowTertiaryProduct(true)}
                            className="w-full"
                        >
                            Add Tertiary Product
                        </Button>
                        ) : (
                        <div className="space-y-3">
                            <div>
                            <TextField
                                id="tertiary-product-quantity"
                                label="Tertiary Product Quantity"
                                type="number"
                                value={tertiaryProductQuantity.toString()}
                                onChange={(e) => setTertiaryProductQuantity(parseInt(e.target.value) || 1)}
                                prefix={<Package className="w-4 h-4" />}
                            />
                            </div>
                            <Button 
                            variant="outlined" 
                            onClick={() => setShowTertiaryProduct(false)}
                            className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                            Remove Tertiary Product
                            </Button>
                        </div>
                        )}
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                            <div className="p-2 bg-blue-100 rounded-lg">
                            <InfoIcon className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                            <h5 className="text-sm font-semibold text-blue-600 mb-1">Product Selection</h5>
                            <p className="text-sm text-blue-700 leading-relaxed">
                                Select specific products for each category in the Products step. All selected products must be purchased together to qualify.
                            </p>
                            </div>
                        </div>
                        </div>
                    </div>
                    )}
                    
                    {quantityType === 'generic' && (
                    <div className="space-y-3">
                        <div>
                        <TextField
                            id="primary-product-quantity-generic"
                            label="Primary Product Quantity"
                            type="number"
                            value="1"
                            prefix={<Package className="w-4 h-4" />}
                        />
                        </div>
                        <div>
                        <TextField
                            id="secondary-product-quantity-generic"
                            label="Secondary Product Quantity"
                            type="number"
                            value="1"
                            prefix={<Package className="w-4 h-4" />}
                        />
                        </div>
                        <Button 
                        variant="outlined" 
                        startIcon={<PlusIcon className="w-4 h-4" />}
                        className="w-full"
                        >
                        Add Tertiary Product
                        </Button>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <div className="flex items-start gap-3">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    <InfoIcon className="w-5 h-5 text-blue-600" />
                                </div>
                                <div>
                                    <h5 className="text-sm font-semibold text-blue-600 mb-1">Product Selection</h5>
                                    <p className="text-sm text-blue-700 leading-relaxed">
                                        Select product categories in the Products step. Products from any selected category will qualify for this promotion.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    )}
                </div>
                )}
                
                {thresholdType === 'none' && (
                <div className="space-y-4">
                    <div>
                    <label className="block text-sm font-medium text-[--md-sys-color-on-surface] mb-2">No Threshold Required</label>
                    <div className="flex items-start gap-3 p-4 bg-[--md-sys-color-surface-container-low] border border-rds-primary rounded-lg">
                        <div className="w-5 h-5 bg-rds-primary rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-white text-xs font-bold">i</span>
                        </div>
                        <p className="text-rds-primary text-sm">
                        No spend or quantity is required to run this promo. It will apply automatically.
                        </p>
                    </div>
                    </div>
                </div>
                )}
            </Card>
            </div>
        </div>

        {/* Right Panel - Promo Preview (40%) */}
        <div className=" p-6 overflow-y-auto w-2/6">
          {/* Promo Preview */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface] mb-3">Promo Preview</h3>
            <Card className="p-6 !bg-[--md-sys-color-primary] text-white rounded-xl shadow-lg">
              {/* Header */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <templateContent.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold text-white">
                      {selectedDefaultTemplate === 'custom' ? policyName : templateContent.name}
                    </h4>
                    <p className="text-sm text-white/80">
                      {selectedDefaultTemplate === 'custom' ? policyDescription : templateContent.description}
                    </p>
                  </div>
                </div>
              
              <div className="space-y-6">
                {/* Configuration Section */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-sm font-semibold text-white uppercase tracking-wide">Configuration</span>
                  </div>
                  <div className="space-y-3 ml-8">
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 flex items-center justify-center">
                      <Tag className="w-4 h-4 text-white/90" />
                      </div>
                      <span className="text-sm text-white/90">
                        <span className="font-medium">Purchase Type:</span> {thresholdType === 'spend' ? 'Spend Based' : 
                                           thresholdType === 'quantity' ? 'Quantity Based' : 
                                           'No Threshold'}
                      </span>
                    </div>
                    
                    {/* Show quantity-specific details only when quantity is selected */}
                    {thresholdType === 'quantity' && quantityType && (
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs font-bold">#</span>
                        </div>
                        <span className="text-sm text-white/90">
                          <span className="font-medium">Selection Type:</span> {quantityType === 'mix-match' ? 'Mix & Match' :
                                             quantityType === 'combo' ? 'Combo' :
                                             quantityType === 'generic' ? 'Generic' : 'None'}
                        </span>
                      </div>
                    )}
                    
                    {/* Show spend amount only when spend is selected and amount is set */}
                    {thresholdType === 'spend' && spendAmount && (
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 flex items-center justify-center">
                        <DollarSign className="w-4 h-4 text-white/90" />
                        </div>
                        <span className="text-sm text-white/90">
                          <span className="font-medium">Minimum Spend:</span> ${spendAmount}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Requirements Section - Only show for quantity-based selections, not spend */}
                {((thresholdType === 'quantity' && (quantityType === 'generic' || quantityType === 'combo' || quantityType === 'mix-match')) || 
                  thresholdType === 'none') && (
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-sm font-semibold text-white uppercase tracking-wide">Requirements</span>
                    </div>
                    <div className="space-y-3 ml-8">
                      {thresholdType === 'quantity' && quantityType === 'generic' && (
                        <>
                          <div className="flex items-center gap-3">
                            <div className="w-5 h-5 flex items-center justify-center">
                            <Package className="w-4 h-4 text-white/90" />
                            </div>
                            <span className="text-sm text-white/90">
                              <span className="font-medium">Primary Products:</span> 1
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="w-5 h-5 flex items-center justify-center">
                            <Package className="w-4 h-4 text-white/90" />
                            </div>
                            <span className="text-sm text-white/90">
                              <span className="font-medium">Secondary Products:</span> 1
                            </span>
                          </div>
                          {showTertiaryProduct && (
                            <div className="flex items-center gap-3">
                              <div className="w-5 h-5 flex items-center justify-center">
                              <Package className="w-4 h-4 text-white/90" />
                              </div>
                              <span className="text-sm text-white/90">
                                <span className="font-medium">Tertiary Products:</span> {tertiaryProductQuantity}
                              </span>
                            </div>
                          )}
                        </>
                      )}
                      {thresholdType === 'quantity' && quantityType === 'combo' && (
                        <>
                          <div className="flex items-center gap-3">
                            <div className="w-5 h-5 flex items-center justify-center">
                            <Package className="w-4 h-4 text-white/90" />
                            </div>
                            <span className="text-sm text-white/90">
                              <span className="font-medium">Primary Products:</span> 1
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="w-5 h-5 flex items-center justify-center">
                            <Package className="w-4 h-4 text-white/90" />
                            </div>
                            <span className="text-sm text-white/90">
                              <span className="font-medium">Secondary Products:</span> 1
                            </span>
                          </div>
                          {showTertiaryProduct && (
                            <div className="flex items-center gap-3">
                              <div className="w-5 h-5 flex items-center justify-center">
                              <Package className="w-4 h-4 text-white/90" />
                              </div>
                              <span className="text-sm text-white/90">
                                <span className="font-medium">Tertiary Products:</span> {tertiaryProductQuantity}
                              </span>
                            </div>
                          )}
                        </>
                      )}
                      {thresholdType === 'quantity' && quantityType === 'mix-match' && (
                        <div className="flex items-center gap-3">
                          <div className="w-5 h-5 flex items-center justify-center">
                          <Package className="w-4 h-4 text-white/90" />
                          </div>
                          <span className="text-sm text-white/90">
                            <span className="font-medium">Quantity:</span> 1
                          </span>
                        </div>
                      )}
                      {thresholdType === 'none' && (
                        <div className="flex items-center gap-3">
                          <div className="w-4 h-4 bg-white/20 rounded-full flex items-center justify-center">
                            <span className="text-white text-xs font-bold">✓</span>
                          </div>
                          <span className="text-sm text-white/90">
                            <span className="font-medium">No requirements</span>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThresholdConfig;
