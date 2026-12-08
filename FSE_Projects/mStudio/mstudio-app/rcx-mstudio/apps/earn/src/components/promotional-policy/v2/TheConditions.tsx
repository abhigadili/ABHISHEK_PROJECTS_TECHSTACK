import React, { useState, useEffect } from 'react';
import { Card, TextField, Select } from '@lm-org/rds';
import {
  Settings,
  DollarSign,
  Package,
  CheckCircle,
  Calculator,
  ShoppingCart,
  Tag,
  Info,
  Target,
  Star,
  Sparkles,
  Zap,
  RotateCcw,
  X
} from 'lucide-react';

interface TheConditionsProps {}

const TheConditions: React.FC<TheConditionsProps> = () => {
  const [conditionType, setConditionType] = useState<string | null>(null);
  const [minSpend, setMinSpend] = useState<string>('');
  const [minQuantity, setMinQuantity] = useState<string>('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [isLoadingRightSection, setIsLoadingRightSection] = useState(false);

  // Simulate loading when conditionType changes
  useEffect(() => {
    if (conditionType) {
      setIsLoadingRightSection(true);
      const timer = setTimeout(() => {
        setIsLoadingRightSection(false);
      }, 800); // 800ms loading time

      return () => clearTimeout(timer);
    }
  }, [conditionType]);

  const conditionTypes = [
    {
      id: 'spend-based',
      title: 'Spend-Based',
      description: 'Set minimum spend requirements to qualify for the promotion',
      icon: <DollarSign className="w-6 h-6" />,
      tags: ['Minimum Spend', 'Order Value']
    },
    {
      id: 'quantity-based',
      title: 'Quantity-Based',
      description: 'Require minimum quantity of items to be eligible',
      icon: <Package className="w-6 h-6" />,
      tags: ['Minimum Quantity', 'Bulk Purchase']
    },
    {
      id: 'category-based',
      title: 'Category-Based',
      description: 'Restrict promotion to specific product categories',
      icon: <Tag className="w-6 h-6" />,
      tags: ['Product Category', 'Selective Items']
    }
  ];

  const productCategories = [
    { value: 'electronics', label: 'Electronics', icon: <Tag className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" /> },
    { value: 'clothing', label: 'Clothing & Accessories', icon: <Tag className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" /> },
    { value: 'home-garden', label: 'Home & Garden', icon: <Tag className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" /> },
    { value: 'sports', label: 'Sports & Outdoors', icon: <Tag className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" /> },
    { value: 'beauty', label: 'Beauty & Personal Care', icon: <Tag className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" /> },
    { value: 'books', label: 'Books & Media', icon: <Tag className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" /> }
  ];

  const popularProducts = [
    { value: 'product-1', label: 'Wireless Headphones Pro', icon: <Package className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" /> },
    { value: 'product-2', label: 'Smart Fitness Watch', icon: <Package className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" /> },
    { value: 'product-3', label: 'Premium Coffee Maker', icon: <Package className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" /> },
    { value: 'product-4', label: 'Yoga Mat Premium', icon: <Package className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" /> }
  ];

  const handleCategoryChange = (values: string | string[]) => {
    setSelectedCategories(Array.isArray(values) ? values : [values]);
  };

  const handleProductChange = (values: string | string[]) => {
    setSelectedProducts(Array.isArray(values) ? values : [values]);
  };

  const resetQuantityBased = () => {
    setMinQuantity('');
  };

  const resetCategoryBased = () => {
    setSelectedCategories([]);
    setSelectedProducts([]);
  };

  const resetSpendBased = () => {
    setMinSpend('');
  };

  // Functions to remove individual selections
  const removeCategory = (categoryId: string) => {
    setSelectedCategories(prev => prev.filter(id => id !== categoryId));
  };

  const removeProduct = (productId: string) => {
    setSelectedProducts(prev => prev.filter(id => id !== productId));
  };


  return (
    <div className="flex h-full">
      {/* Left Panel - Main Content */}
      <div className="flex-1 p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-full bg-[--md-sys-color-primary] flex items-center justify-center">
            <Settings className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-bold text-[--md-sys-color-on-surface]">Conditions</h1>
            <p className="text-sm text-[--md-sys-color-on-surface-variant]">
              Add transactional requirements for the reward
            </p>
          </div>
        </div>

      {/* Condition Type Selection */}
      <div className="space-y-4 w-full">
        <h2 className="text-lg text-[--md-sys-color-on-surface]">
          Condition Type
        </h2>
        <div className="flex flex-wrap gap-4">
          {conditionTypes.map((type) => (
            <Card
              key={type.id}
              className={`w-80 p-4 cursor-pointer transition-all duration-200 group ${
                conditionType === type.id
                  ? 'border-3 border-[--md-sys-color-primary] bg-[--md-sys-color-surface-container] ring-1 ring-[--md-sys-color-primary] shadow-lg'
                  : 'border border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
              }`}
              onClick={() => setConditionType(type.id)}
            >
              <div className="flex flex-col gap-2 h-full">
                {/* Header with Icon, Title, and Selection Indicator */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                      conditionType === type.id 
                        ? 'bg-[--md-sys-color-primary]' 
                        : 'bg-[--md-sys-color-primary-container] group-hover:bg-[--md-sys-color-primary]'
                    }`}>
                      <div className={`transition-colors duration-200 ${
                        conditionType === type.id 
                          ? 'text-white' 
                          : 'text-[--md-sys-color-primary] group-hover:text-white'
                      }`}>
                        {type.icon}
                      </div>
                    </div>
                    <h4 className={`text-sm font-bold leading-tight ${
                      conditionType === type.id 
                        ? 'text-[--md-sys-color-on-primary-container]' 
                        : 'text-[--md-sys-color-on-surface]'
                    }`}>
                      {type.title}
                    </h4>
                  </div>
                  {conditionType === type.id && (
                    <div className="flex items-center gap-1 text-[--md-sys-color-on-primary-container]">
                      <div className="w-1.5 h-1.5 rounded-full bg-[--md-sys-color-primary]"></div>
                      <span className="text-xs font-medium">Selected</span>
                    </div>
                  )}
                </div>
                
                {/* Description */}
                <div className="flex-1">
                  <p className={`text-xs leading-relaxed mb-2 ${
                    conditionType === type.id 
                      ? 'text-[--md-sys-color-on-primary-container]' 
                      : 'text-[--md-sys-color-on-surface-variant]'
                  }`}>
                    {type.description}
                  </p>
                  
                </div>

                {/* Tags - Compact with Icons - Aligned to bottom */}
                <div className="flex flex-wrap gap-1 mt-auto">
                  {type.tags.map((tag, index) => (
                    <div key={index} className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs ${
                      index === 0 ? 'border-green-200 bg-green-50 text-green-700' : 'border-blue-200 bg-blue-50 text-blue-700'
                    }`}>
                      {type.id === 'spend-based' ? <DollarSign className="w-3 h-3" /> :
                       type.id === 'quantity-based' ? <Package className="w-3 h-3" /> :
                       <Tag className="w-3 h-3" />}
                      <span>{tag}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      </div>

      {/* Right Panel - Configuration */}
      <div className="w-[470px] border-l border-[--md-sys-color-outline-variant] p-6 flex flex-col overflow-y-auto">
        {!conditionType ? (
          <div className="flex-1 flex m-auto">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-[--md-sys-color-surface-container] rounded-full flex items-center justify-center mx-auto">
                <Settings className="w-8 h-8 text-[--md-sys-color-on-surface-variant]" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface] mb-2">
                  Select Condition Type
                </h3>
                <p className="text-sm text-[--md-sys-color-on-surface-variant] max-w-xs">
                  Choose a condition type from the left panel to see configuration options and summary.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            {isLoadingRightSection ? (
        <div className="space-y-6">
        {/* Configuration Summary Skeleton */}
        <div className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 bg-gray-200 rounded-full animate-pulse"></div>
            <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
            <div className="ml-auto">
              <div className="w-2 h-2 bg-gray-200 rounded-full animate-pulse"></div>
            </div>
          </div>
          
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-gray-200">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-gray-200 rounded-full animate-pulse"></div>
                  <div className="h-3 w-20 bg-gray-200 rounded animate-pulse"></div>
                </div>
                <div className="h-3 w-16 bg-gray-200 rounded animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>

        {/* Tips Section Skeleton */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-4 h-4 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
          </div>
          <div className="space-y-2 ml-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-gray-200 rounded-full animate-pulse mt-1.5"></div>
                <div className="h-3 w-full bg-gray-200 rounded animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
          ) : (
            <div className="flex-1 space-y-6 pb-4">

            {/* Configuration Form */}
            <div className="space-y-4">
              {conditionType === 'spend-based' && (
                <div className="space-y-4">
                  {/* Reset Button */}
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
                      Spend Configuration
                    </h3>
                    <button
                      onClick={resetSpendBased}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] rounded-lg transition-colors duration-200"
                      title="Reset spend settings"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reset
                    </button>
                  </div>
                  <div className="space-y-2">
                    <TextField
                      id="min-spend-amount"
                      label="Minimum Spend Amount ($)"
                      value={minSpend}
                      onChange={(e) => setMinSpend(e.target.value)}
                      type="number"
                      placeholder="50"
                      prefix={<DollarSign className="w-5 h-5" />}
                      className="w-full"
                    />
                    {minSpend && (
                      <div className="flex items-center gap-2 text-xs text-green-600">
                        <CheckCircle className="w-3 h-3" />
                        <span>Minimum spend: ${minSpend}</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-[--md-sys-color-surface-container] rounded-lg border-l-4 border-[--md-sys-color-primary]">
                    <div className="flex items-start gap-2">
                      <Target className="w-4 h-4 text-[--md-sys-color-primary] mt-0.5" />
                      <p className="text-xs text-[--md-sys-color-on-surface-variant]">
                        <strong>Example:</strong> Customer must spend at least ${minSpend || '50'} to qualify for this promotion.
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              {conditionType === 'quantity-based' && (
                <div className="space-y-4">
                  {/* Reset Button */}
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
                      Quantity Configuration
                    </h3>
                    <button
                      onClick={resetQuantityBased}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] rounded-lg transition-colors duration-200"
                      title="Reset quantity settings"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reset
                    </button>
                  </div>
                  <div className="space-y-2">
                    <TextField
                      id="min-quantity"
                      label="Minimum Quantity"
                      value={minQuantity}
                      onChange={(e) => setMinQuantity(e.target.value)}
                      type="number"
                      placeholder="2"
                      prefix={<Package className="w-5 h-5" />}
                      className="w-full"
                    />
                    {minQuantity && (
                      <div className="flex items-center gap-2 text-xs text-green-600">
                        <CheckCircle className="w-3 h-3" />
                        <span>Minimum quantity: {minQuantity} items</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-[--md-sys-color-surface-container] rounded-lg border-l-4 border-[--md-sys-color-primary]">
                    <div className="flex items-start gap-2">
                      <ShoppingCart className="w-4 h-4 text-[--md-sys-color-primary] mt-0.5" />
                      <p className="text-xs text-[--md-sys-color-on-surface-variant]">
                        <strong>Example:</strong> Customer must purchase at least {minQuantity || '2'} items to qualify for this promotion.
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              {conditionType === 'category-based' && (
                <div className="space-y-8">
                  {/* Reset Button */}
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
                      Category Configuration
                    </h3>
                    <button
                      onClick={resetCategoryBased}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] rounded-lg transition-colors duration-200"
                      title="Reset category and product selections"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reset
                    </button>
                  </div>
                  <div className="space-y-3">
                    <Select
                      id="product-categories"
                      label="Select Categories"
                      value={selectedCategories}
                      onChange={handleCategoryChange}
                      options={productCategories}
                      placeholder="Choose product categories"
                      multiple={true}
                      searchable={true}
                      className="w-full [&_[role='combobox']]:max-w-full [&_[role='combobox']]:truncate [&_[role='combobox']]:overflow-hidden"
                    />

                    {/* Selected Categories Chips */}
                    {selectedCategories.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-medium text-[--md-sys-color-on-surface]">Selected Categories</h4>
                          <div className="flex items-center justify-center w-5 h-5 bg-[--md-sys-color-primary] text-white rounded-full">
                            <span className="text-xs font-semibold">{selectedCategories.length}</span>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {selectedCategories.map(categoryId => {
                            const category = productCategories.find(c => c.value === categoryId);
                            return (
                              <div
                                key={categoryId}
                                className="flex items-center gap-1 px-2 py-1 bg-[--md-sys-color-surface] text-[--md-sys-color-on-surface] rounded-xl border border-[--md-sys-color-outline-variant]"
                              >
                                <span className="text-xs font-medium">{category?.label}</span>
                                <button
                                  onClick={() => removeCategory(categoryId)}
                                  className="flex items-center justify-center w-4 h-4 rounded-full hover:bg-[--md-sys-color-primary] hover:text-white transition-colors duration-200"
                                  title="Remove category"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                        <hr className="border-[--md-sys-color-outline-variant]" />
                      </div>
                      
                    )}
                  </div>
                  <div className="space-y-3">
                    <Select
                      id="specific-products"
                      label="Select Products"
                      value={selectedProducts}
                      onChange={handleProductChange}
                      options={popularProducts}
                      placeholder="Choose specific products"
                      multiple={true}
                      searchable={true}
                      className="w-full [&_[role='combobox']]:max-w-full [&_[role='combobox']]:truncate [&_[role='combobox']]:overflow-hidden"
                    />

                    {/* Selected Products Chips */}
                    {selectedProducts.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-medium text-[--md-sys-color-on-surface]">Selected Products</h4>
                          <div className="flex items-center justify-center w-5 h-5 bg-[--md-sys-color-primary] text-white rounded-full">
                            <span className="text-xs font-semibold">{selectedProducts.length}</span>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {selectedProducts.map(productId => {
                            const product = popularProducts.find(p => p.value === productId);
                            return (
                              <div
                                key={productId}
                                className="flex items-center gap-1 px-2 py-1 bg-[--md-sys-color-surface] text-[--md-sys-color-on-surface] rounded-xl border border-[--md-sys-color-outline-variant]"
                              >
                                <span className="text-xs font-medium">{product?.label}</span>
                                <button
                                  onClick={() => removeProduct(productId)}
                                  className="flex items-center justify-center w-4 h-4 rounded-full hover:bg-[--md-sys-color-primary] hover:text-white transition-colors duration-200"
                                  title="Remove product"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                        <hr className="border-[--md-sys-color-outline-variant]" />
                      </div>
                    )}
                  </div>

                  <div className="p-3 bg-[--md-sys-color-surface-container] rounded-lg border-l-4 border-[--md-sys-color-primary]">
                    <div className="flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-[--md-sys-color-primary] mt-0.5" />
                      <p className="text-xs text-[--md-sys-color-on-surface-variant]">
                        <strong>Example:</strong> Promotion applies only to items from selected categories and products.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            </div>
          )}


        </div>
        )}
      </div>
    </div>
  );
};

export default TheConditions;
