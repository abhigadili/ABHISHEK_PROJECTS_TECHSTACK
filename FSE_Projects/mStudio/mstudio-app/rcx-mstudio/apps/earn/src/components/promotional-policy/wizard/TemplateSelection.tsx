import React from 'react';
import {
  Button,
  Card,
  Tooltip,
} from '@lm-org/rds';
import {
  Plus,
  Search,
  TrendingUp,
  Users,
  Star,
  DollarSign,
  Heart,
  Award,
  Save,
  Edit,
  Trash2,
  Settings,
  Sparkles,
  Gift,
  Tag,
  Package,
  Target,
  ChevronDown,
  Rocket,
} from 'lucide-react';
import SearchField from '../shared/SearchField';

interface TemplateSelectionProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedFilter: string;
  setSelectedFilter: (filter: string) => void;
  savedTemplates: any[];
  setSavedTemplates: (templates: any[]) => void;
  showAllSavedPromos: boolean;
  setShowAllSavedPromos: (show: boolean) => void;
  setSelectedDefaultTemplate: (template: string | null) => void;
  setCurrentStep: (step: number) => void;
  setPolicyName: (name: string) => void;
  setPolicyDescription: (description: string) => void;
  setThresholdType: (type: string) => void;
  setSpendAmount: (amount: string) => void;
  setQuantityType: (type: string) => void;
  setRewardEnabled: (enabled: boolean) => void;
  setOfferEnabled: (enabled: boolean) => void;
  setVirtualCurrencyEnabled: (enabled: boolean) => void;
  setAggregatesEnabled: (enabled: boolean) => void;
  setRewards: (rewards: any[]) => void;
  setOffers: (offers: any[]) => void;
  setCanPreview: (canPreview: boolean) => void;
  setAddResultToLog: (addToLog: boolean) => void;
  setDivisions: (divisions: string) => void;
  setMaxActivityAge: (age: string) => void;
  setPriority: (priority: string) => void;
  useTemplate: () => void;
  createStyledChip: (label: string, count: number, isSelected: boolean, onClick: () => void) => React.ReactNode;
  createIconChip: (label: string, icon: React.ReactNode, color?: "blue" | "green" | "purple" | "orange" | "teal" | "indigo" | "custom-purple") => React.ReactNode;
  isLoading?: boolean;
}

const TemplateSelection: React.FC<TemplateSelectionProps> = ({
  searchQuery,
  setSearchQuery,
  selectedFilter,
  setSelectedFilter,
  savedTemplates,
  setSavedTemplates,
  showAllSavedPromos,
  setShowAllSavedPromos,
  setSelectedDefaultTemplate,
  setCurrentStep,
  setPolicyName,
  setPolicyDescription,
  setThresholdType,
  setSpendAmount,
  setQuantityType,
  setRewardEnabled,
  setOfferEnabled,
  setVirtualCurrencyEnabled,
  setAggregatesEnabled,
  setRewards,
  setOffers,
  setCanPreview,
  setAddResultToLog,
  setDivisions,
  setMaxActivityAge,
  setPriority,
  useTemplate,
  createStyledChip,
  createIconChip,
}) => {
  return (
    <div className="space-y-6 p-6 pt-0">
      {/* Header Section */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[--md-sys-color-on-surface] mb-3">
          Select the Promo Type
        </h1>
        <p className="text-[--md-sys-color-on-surface-variant] max-w-7xl">
          Choose from our predefined promotional templates, browse your saved promotions, or build your own custom promotion from scratch. Each option is designed to help you create effective campaigns that drive engagement and boost sales.
        </p>
      </div>

      {/* Search and Filter Section */}
      <div className="flex gap-4 mb-6 start">
        <div className="flex">
          <SearchField
            placeholder="Search promos..."
            value={searchQuery}
            onChange={setSearchQuery}
            className='w-[300px]'
            startIcon={<Search className="w-4 h-4" />}
          />
        </div>
        <div className="flex gap-2 mt-1">
          {createStyledChip('All', 11, selectedFilter === 'all', () => setSelectedFilter('all'))}
          {createStyledChip('Default', 3, selectedFilter === 'default', () => setSelectedFilter('default'))}
          {createStyledChip('Saved', 7, selectedFilter === 'saved', () => setSelectedFilter('saved'))}
          {createStyledChip('Custom', 1, selectedFilter === 'custom', () => setSelectedFilter('custom'))}
        </div>
      </div>

      {/* Default Promos Section */}
      {(selectedFilter === 'all' || selectedFilter === 'default') && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">Default Promos</h3>
          <div className="flex flex-wrap gap-4">
            {/* Spend More & Get More */}
            <Card 
              className="w-72 p-4 rounded border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface] hover:border-[--md-sys-color-primary] hover:shadow-md transition-all duration-200 cursor-pointer group"
              onClick={() => {
                setSelectedDefaultTemplate('spend-more-get-more');
                setCurrentStep(1);
              }}
            >
              <div className="flex flex-col gap-3 h-full">
                {/* Header with Icon and Title */}
                  <div className="w-10 h-10 bg-[--md-sys-color-primary-container] rounded-lg flex items-center justify-center group-hover:bg-[--md-sys-color-primary] transition-colors duration-200">
                    <TrendingUp className="w-5 h-5 text-[--md-sys-color-primary] group-hover:text-[--md-sys-color-on-primary] transition-colors duration-200" />
                  </div>
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-base font-bold text-[--md-sys-color-on-surface] mb-1 leading-tight">
                      Spend More & Get More
                    </h4>
                    <p className="text-xs text-[--md-sys-color-on-surface-variant] leading-relaxed">
                      Reward customers who spend more with increasing rewards and tier-based benefits.
                    </p>
                  </div>
                </div>
              
                {/* Tags - Compact with Icons (Max 3) */}
                <div className="flex flex-wrap gap-1.5">
                  {createIconChip("Popular", <Star className="w-3 h-3" />, 'blue')}
                  {createIconChip("Spend-based", <DollarSign className="w-3 h-3" />, 'green')}
                </div>
              </div>
            </Card>

            {/* Buy More & Get More */}
            <Card 
              className="w-72 p-4 rounded border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface] hover:border-[--md-sys-color-primary] hover:shadow-md transition-all duration-200 cursor-pointer group"
              onClick={() => {
                setSelectedDefaultTemplate('buy-more-get-more');
                setCurrentStep(1);
              }}
            >
              <div className="flex flex-col gap-3 h-full">
                {/* Header with Icon and Title */}
                  <div className="w-10 h-10 bg-[--md-sys-color-primary-container] rounded-lg flex items-center justify-center group-hover:bg-[--md-sys-color-primary] transition-colors duration-200">
                    <Users className="w-5 h-5 text-[--md-sys-color-primary] group-hover:text-[--md-sys-color-on-primary] transition-colors duration-200" />
                  </div>
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-base font-bold text-[--md-sys-color-on-surface] mb-1 leading-tight">
                      Buy More & Get More
                    </h4>
                    <p className="text-xs text-[--md-sys-color-on-surface-variant] leading-relaxed">
                      Encourage repeat purchases with increasing rewards and loyalty benefits.
                    </p>
                  </div>
                </div>
                

                {/* Tags - Compact with Icons (Max 3) */}
                <div className="flex flex-wrap gap-1.5">
                  {createIconChip("Loyalty", <Star className="w-3 h-3" />, 'custom-purple')}
                  {createIconChip("Purchase-based", <DollarSign className="w-3 h-3" />, 'orange')}
                </div>
              </div>
            </Card>

            {/* Enrollment Bonus */}
            <Card 
              className="w-72 p-4 rounded border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface] hover:border-[--md-sys-color-primary] hover:shadow-md transition-all duration-200 cursor-pointer group"
              onClick={() => {
                setSelectedDefaultTemplate('enrollment');
                setCurrentStep(1);
              }}
            >
              <div className="flex flex-col gap-3 h-full">
                {/* Header with Icon and Title */}
                  <div className="w-10 h-10 bg-[--md-sys-color-primary-container] rounded-lg flex items-center justify-center group-hover:bg-[--md-sys-color-primary] transition-colors duration-200">
                    <Plus className="w-5 h-5 text-[--md-sys-color-primary] group-hover:text-[--md-sys-color-on-primary] transition-colors duration-200" />
                  </div>
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-base font-bold text-[--md-sys-color-on-surface] mb-1 leading-tight">
                      Enrollment Bonus
                    </h4>
                    <p className="text-xs text-[--md-sys-color-on-surface-variant] leading-relaxed">
                      Welcome new members with a special bonus to encourage program participation.
                    </p>
                  </div>
                </div>
                
              

                {/* Tags - Compact with Icons (Max 3) */}
                <div className="flex flex-wrap gap-1.5">
                  {createIconChip("Welcome", <Heart className="w-3 h-3" />, 'teal')}
                  {createIconChip("One-time", <Award className="w-3 h-3" />, 'indigo')}
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Saved Promos Section */}
      {(selectedFilter === 'all' || selectedFilter === 'saved') && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">Saved Promos</h3>
          <div className="flex flex-wrap gap-4 overflow-visible">
            {savedTemplates.length === 0 ? (
              <Card className="w-80 p-8 rounded border border-[--md-sys-color-outline-variant] border-dashed w-full">
                <div className="text-center">
                  <p className="text-[--md-sys-color-on-surface-variant]">
                    No saved promos yet. Save a promo to access it quickly in the future.
                  </p>
                </div>
              </Card>
            ) : (
              savedTemplates.slice(0, showAllSavedPromos ? savedTemplates.length : 4).map((template) => (
                <Card key={template.id} className="w-72 p-4 rounded border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface] hover:border-[--md-sys-color-primary] hover:shadow-md transition-all duration-200 cursor-pointer group overflow-visible">
                  <div className="flex flex-col gap-3 h-full">
                    {/* Header with Icon and Title */}
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 bg-[--md-sys-color-primary-container] rounded-lg flex items-center justify-center group-hover:bg-[--md-sys-color-primary] transition-colors duration-200">
                        <Save className="w-5 h-5 text-[--md-sys-color-primary] group-hover:text-[--md-sys-color-on-primary] transition-colors duration-200" />
                      </div>
                      {/* Edit and Delete Icon Buttons */}
                      <div className="flex gap-1">
                        <Tooltip title="Edit template">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              // Load template configuration for editing
                              setPolicyName(template.name);
                              setPolicyDescription(template.description);
                              setThresholdType(template.thresholdType);
                              setSpendAmount(template.spendAmount);
                              setQuantityType(template.quantityType);
                              setRewardEnabled(template.rewardEnabled);
                              setOfferEnabled(template.offerEnabled);
                              setVirtualCurrencyEnabled(template.virtualCurrencyEnabled);
                              setAggregatesEnabled(template.aggregatesEnabled);
                              setRewards([...template.rewards]);
                              setOffers([...template.offers]);
                              setCanPreview(template.canPreview);
                              setAddResultToLog(template.addResultToLog);
                              setDivisions(template.divisions);
                              setMaxActivityAge(template.maxActivityAge);
                              setPriority(template.priority);
                              setSelectedDefaultTemplate(null);
                              setCurrentStep(1);
                            }}
                            className="p-1.5 rounded-lg hover:bg-[--md-sys-color-surface-container-hover] transition-colors duration-200"
                          >
                            <Edit className="w-4 h-4 text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary]" />
                          </button>
                        </Tooltip>
                        
                        <Tooltip title="Delete template">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              // Delete template functionality
                              if (confirm(`Are you sure you want to delete "${template.name}"?`)) {
                                setSavedTemplates(savedTemplates.filter((t: any) => t.id !== template.id));
                              }
                            }}
                            className="p-1.5 rounded-lg hover:bg-[--md-sys-color-surface-container-hover] transition-colors duration-200"
                          >
                            <Trash2 className="w-4 h-4 text-[--md-sys-color-on-surface-variant] hover:text-[#B3261E]" />
                          </button>
                        </Tooltip>
                      </div>
                      </div>
                    <div className="flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-base font-bold text-[--md-sys-color-on-surface] mb-1 leading-tight">
                          {template.name}
                        </h4>
                        <p className="text-xs text-[--md-sys-color-on-surface-variant] leading-relaxed">
                          {template.description}
                        </p>
                      </div>

                    </div>

                    {/* Tags - Compact with Icons (Max 3) */}
                    <div className="flex flex-wrap gap-1.5">
                      {createIconChip(
                        template.thresholdType === 'spend' ? 'Spend' : template.thresholdType === 'quantity' ? 'Quantity' : 'No Threshold',
                        template.thresholdType === 'spend' ? <DollarSign className="w-3 h-3" /> : template.thresholdType === 'quantity' ? <Package className="w-3 h-3" /> : <Target className="w-3 h-3" />,
                        'blue'
                      )}
                      {template.rewardEnabled && createIconChip("Rewards", <Gift className="w-3 h-3" />, 'green')}
                      {template.offerEnabled && createIconChip("Offers", <Tag className="w-3 h-3" />, 'custom-purple')}
                      {/* Limit to 3 chips - only show first 3 enabled features */}
                    </div>
                
                  </div>
                </Card>
              ))
            )}
          </div>
          
          {/* Show More Link Button */}
          {savedTemplates.length > 4 && (
            <div className="flex justify-center mt-4">
              <button
                onClick={() => setShowAllSavedPromos(!showAllSavedPromos)}
                className="inline-flex items-center gap-1 text-[--md-sys-color-primary] text-sm font-medium transition-colors duration-200 underline-offset-4 hover:underline"
              >
                {showAllSavedPromos ? 'Show Less' : `Show More (${savedTemplates.length - 4} more)`}
                {showAllSavedPromos ? <ChevronDown className="w-4 h-4 rotate-180" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Custom Promos Section */}
      {(selectedFilter === 'all' || selectedFilter === 'custom') && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">Custom Promos</h3>
          <div className="flex flex-wrap gap-4">
            <Card 
              className="w-72 p-4 rounded border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface] hover:border-[--md-sys-color-primary] hover:shadow-md transition-all duration-200 cursor-pointer group !rounded-lg"
              onClick={() => {
                setSelectedDefaultTemplate('custom');
                setCurrentStep(1);
              }}
            >
              <div className="flex flex-col gap-3 h-full">
                {/* Header with Icon and Title */}
                  <div className="w-10 h-10 bg-[--md-sys-color-primary-container] rounded-lg flex items-center justify-center group-hover:bg-[--md-sys-color-primary] transition-colors duration-200">
                    <Settings className="w-5 h-5 text-[--md-sys-color-primary] group-hover:text-[--md-sys-color-on-primary] transition-colors duration-200" />
                  </div>
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-base font-bold text-[--md-sys-color-on-surface] mb-1 leading-tight">
                      Create Custom Promotion
                    </h4>
                    <p className="text-xs text-[--md-sys-color-on-surface-variant] leading-relaxed">
                      Design a promotion tailored to your business needs.
                    </p>
                  </div>
                </div>

                {/* Tags - Compact with Icons (Max 3) */}
                <div className="flex flex-wrap gap-1.5">
                  {createIconChip("Advanced", <Settings className="w-3 h-3" />, 'orange')}
                  {createIconChip("Customizable", <Sparkles className="w-3 h-3" />, 'teal')}
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default TemplateSelection;
