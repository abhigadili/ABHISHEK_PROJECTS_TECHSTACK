import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AdvancedDataTable,
  Button,
  Chip,
  Breadcrumbs,
  type GridColDef
} from '@lm-org/rds';
import EarnBurnSkeleton from './EarnBurnSkeleton';
import LocationSelection from '../policy-creation/LocationSelection';
import MemberSegmentation from '../policy-creation/MemberSegmentation';
import ReviewAndPublish from '../policy-creation/ReviewAndPublish';
import {
  Plus,
  MoreVertical,
  Edit,
  Eye,
  Calendar,
  Users,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Save,
  Check,
  // Activity,
} from 'lucide-react';
import TemplateDrawer from '../policy-creation/TemplateDrawer';
import Schedule from '../policy-creation/Schedule';
import ProductSelection from '../policy-creation/ProductSelection';
import StepperNavigation from './wizard/StepperNavigation';
import TemplateSelection from './wizard/TemplateSelection';
import ThresholdConfig from './wizard/ThresholdConfig';
import OfferConfig from './wizard/OfferConfig';
import AIInsights from './wizard/AIInsights';
import PromotionWizardV2 from './v2/PromotionWizardV2';
import TemplateSelectionSkeleton from './wizard/TemplateSelectionSkeleton';
import ThresholdConfigSkeleton from './wizard/ThresholdConfigSkeleton';
import OfferConfigSkeleton from './wizard/OfferConfigSkeleton';
import ScheduleSkeleton from './wizard/ScheduleSkeleton';
import ProductSelectionSkeleton from './wizard/ProductSelectionSkeleton';
import LocationSelectionSkeleton from './wizard/LocationSelectionSkeleton';
import MemberSegmentationSkeleton from './wizard/MemberSegmentationSkeleton';
import ReviewAndPublishSkeleton from './wizard/ReviewAndPublishSkeleton';
import InitialTemplateSelectionSkeleton from './wizard/InitialTemplateSelectionSkeleton';

interface EarnBurnPromotion{
  id: string;
  name: string;
  type: 'earn' | 'burn';
  status: 'active' | 'inactive' | 'draft' | 'expired';
  points: number;
  threshold: number;
  multiplier: number;
  startDate: string;
  endDate: string;
  targetAudience: string;
  usageCount: number;
  totalValue: number;
  priority: 'high' | 'medium' | 'low';
  createdBy: string;
  lastModified: string;
  description: string;
}

interface EarnBurnOverviewProps {
  view?: 'overview' | 'create' | 'create-v2';
}

const EarnBurnOverview: React.FC<EarnBurnOverviewProps> = ({ view = 'overview' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showCreateFlow, setShowCreateFlow] = useState(false);
  const [currentStep, setCurrentStep] = useState(0); // Start at step 0 (Template Selection) when stepper is shown
  const [isLoading, setIsLoading] = useState(true);
  const [isStepLoading, setIsStepLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const [isTemplateToThresholdLoading, setIsTemplateToThresholdLoading] = useState(false);
  
  // Simulate loading for demonstration
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000); // 2 seconds loading time

    return () => clearTimeout(timer);
  }, []);

  
  // Review data collection
  const [reviewData, setReviewData] = useState({
    policyType: {
      name: 'Custom Promotion',
      description: 'Configure a promotion to meet your specific needs.',
      template: null as string | null
    },
    schedule: {
      timezone: 'Asia/Calcutta',
      dateRange: [new Date('2025-09-24'), new Date('2025-09-30')] as [Date | null, Date | null],
      coolOffPeriod: 30,
      limits: {
        perDayLimit: 100,
        perWeekLimit: 500,
        perOfferLimit: 1000,
        totalRedemptions: 10000,
        budgetCap: 5000,
        currency: 'USD'
      }
    },
    products: {
      selectedLists: [] as string[],
      totalProducts: 0
    },
    locations: {
      selectedLists: [] as string[],
      totalLocations: 0
    },
    members: {
      memberStatus: '',
      tierLevel: '',
      segments: [] as string[],
      mandatorySegments: [] as string[],
      controlGroups: [] as string[]
    }
  });
  
  // Handle URL-based navigation for create flow
  useEffect(() => {
    if (view === 'create' || location.pathname === '/earn-burn-overview/create-promotion-old') {
      setShowCreateFlow(true);
    } else if (view === 'create-v2' || location.pathname === '/earn-burn-overview/create-promotion-new') {
      setShowCreateFlow(true);
    } else {
      setShowCreateFlow(false);
      setCurrentStep(0);
    }
  }, [view, location.pathname]);
  const [showTemplateDrawer, setShowTemplateDrawer] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [showCustomConfigDrawer, setShowCustomConfigDrawer] = useState(false);
  const [selectedDefaultTemplate, setSelectedDefaultTemplate] = useState<string | null>(null);
  const [showAllSavedPromos, setShowAllSavedPromos] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Simulate initial loading for create flow
  useEffect(() => {
    if (view === 'create' && !selectedDefaultTemplate) {
      setIsInitialLoading(true);
      const timer = setTimeout(() => {
        setIsInitialLoading(false);
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [view, selectedDefaultTemplate]);
  
  // Filter states
  const [selectedTypeFilter, setSelectedTypeFilter] = useState('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('all');
  
  // Custom config drawer state
  const [thresholdType, setThresholdType] = useState('spend');
  const [spendAmount, setSpendAmount] = useState('100');
  const [rewardEnabled, setRewardEnabled] = useState(false);
  const [offerEnabled, setOfferEnabled] = useState(false);
  const [virtualCurrencyEnabled, setVirtualCurrencyEnabled] = useState(false);
  const [aggregatesEnabled, setAggregatesEnabled] = useState(false);
  const [policyName, setPolicyName] = useState('Custom Promotion');
  const [policyDescription, setPolicyDescription] = useState('Configure a promotion to meet your specific needs.');
  
  // Reward and Offer state
  const [rewards, setRewards] = useState([{ id: 1, type: '$10 off on purchase', multiplier: 1 }]);
  const [offers, setOffers] = useState([{ id: 1, type: '10% off on total purchase', multiplier: 1 }]);
  
  // Additional state for enhanced functionality
  const [quantityType, setQuantityType] = useState('mix-match');
  const [canPreview, setCanPreview] = useState(false);
  const [addResultToLog, setAddResultToLog] = useState(false);
  const [divisions, setDivisions] = useState('all');
  const [maxActivityAge, setMaxActivityAge] = useState('30');
  const [priority, setPriority] = useState('5');
  
  // Tertiary product state
  const [showTertiaryProduct, setShowTertiaryProduct] = useState(false);
  const [tertiaryProductQuantity, setTertiaryProductQuantity] = useState(1);
  const [primaryProductQuantity, setPrimaryProductQuantity] = useState(1);
  
  // Advanced options state
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  
  // Extend Data state
  const [showExtendData, setShowExtendData] = useState(false);
  const [extensions, setExtensions] = useState([{ id: 1, type: 'Bonus Points', description: '', points: 'XXX' }]);
  
  // Purse Configuration state
  const [virtualCurrencies, setVirtualCurrencies] = useState([{ id: 1, type: 'Points', valueType: 'value', amount: 100 }]);
  const [aggregates, setAggregates] = useState([
    { id: 1, type: 'Daily Rollup' }
  ]);
  
  // Saved templates state with sample data
  const [savedTemplates, setSavedTemplates] = useState<any[]>([
    {
      id: '1',
      name: 'Holiday Special Promotion',
      description: 'Special holiday promotion with bonus points for purchases over $100',
      thresholdType: 'spend',
      spendAmount: 100,
      quantityType: 'items',
      rewardEnabled: true,
      offerEnabled: false,
      virtualCurrencyEnabled: true,
      aggregatesEnabled: false,
      rewards: [
        { type: 'points', value: 500, description: 'Bonus points' }
      ],
      offers: [],
      canPreview: true,
      addResultToLog: true,
      divisions: ['retail'],
      maxActivityAge: 30,
      priority: 1,
      createdAt: new Date(Date.now() - 86400000).toISOString() // 1 day ago
    },
    {
      id: '2',
      name: 'New Customer Welcome',
      description: 'Welcome bonus for new customers on their first purchase',
      thresholdType: 'quantity',
      spendAmount: 0,
      quantityType: 'items',
      rewardEnabled: true,
      offerEnabled: true,
      virtualCurrencyEnabled: false,
      aggregatesEnabled: true,
      rewards: [
        { type: 'points', value: 1000, description: 'Welcome bonus' }
      ],
      offers: [
        { type: 'discount', value: 10, description: '10% off first order' }
      ],
      canPreview: true,
      addResultToLog: true,
      divisions: ['online'],
      maxActivityAge: 7,
      priority: 2,
      createdAt: new Date(Date.now() - 172800000).toISOString() // 2 days ago
    },
    {
      id: '3',
      name: 'Loyalty Rewards Program',
      description: 'Ongoing loyalty program with tiered rewards based on spending',
      thresholdType: 'spend',
      spendAmount: 50,
      quantityType: 'items',
      rewardEnabled: true,
      offerEnabled: false,
      virtualCurrencyEnabled: true,
      aggregatesEnabled: true,
      rewards: [
        { type: 'points', value: 250, description: 'Loyalty points' }
      ],
      offers: [],
      canPreview: true,
      addResultToLog: true,
      divisions: ['retail', 'online'],
      maxActivityAge: 90,
      priority: 3,
      createdAt: new Date(Date.now() - 259200000).toISOString() // 3 days ago
    },
    {
      id: '4',
      name: 'Flash Sale Promotion',
      description: 'Limited time flash sale with instant rewards and special offers',
      thresholdType: 'spend',
      spendAmount: 75,
      quantityType: 'items',
      rewardEnabled: true,
      offerEnabled: true,
      virtualCurrencyEnabled: true,
      aggregatesEnabled: false,
      rewards: [
        { type: 'points', value: 300, description: 'Flash sale bonus' }
      ],
      offers: [
        { type: 'discount', value: 15, description: '15% off flash sale' }
      ],
      canPreview: true,
      addResultToLog: true,
      divisions: ['online'],
      maxActivityAge: 1,
      priority: 1,
      createdAt: new Date(Date.now() - 345600000).toISOString() // 4 days ago
    },
    {
      id: '5',
      name: 'VIP Member Exclusive',
      description: 'Exclusive promotion for VIP members with premium rewards',
      thresholdType: 'spend',
      spendAmount: 200,
      quantityType: 'items',
      rewardEnabled: true,
      offerEnabled: false,
      virtualCurrencyEnabled: true,
      aggregatesEnabled: true,
      rewards: [
        { type: 'points', value: 1000, description: 'VIP bonus points' }
      ],
      offers: [],
      canPreview: true,
      addResultToLog: true,
      divisions: ['retail'],
      maxActivityAge: 60,
      priority: 1,
      createdAt: new Date(Date.now() - 432000000).toISOString() // 5 days ago
    },
    {
      id: '6',
      name: 'Birthday Celebration',
      description: 'Special birthday promotion with personalized rewards and offers',
      thresholdType: 'quantity',
      spendAmount: 0,
      quantityType: 'items',
      rewardEnabled: true,
      offerEnabled: true,
      virtualCurrencyEnabled: false,
      aggregatesEnabled: false,
      rewards: [
        { type: 'points', value: 750, description: 'Birthday bonus' }
      ],
      offers: [
        { type: 'discount', value: 20, description: '20% birthday discount' }
      ],
      canPreview: true,
      addResultToLog: true,
      divisions: ['retail', 'online'],
      maxActivityAge: 7,
      priority: 2,
      createdAt: new Date(Date.now() - 518400000).toISOString() // 6 days ago
    },
    {
      id: '7',
      name: 'Referral Program',
      description: 'Customer referral program with rewards for both referrer and referee',
      thresholdType: 'quantity',
      spendAmount: 0,
      quantityType: 'referrals',
      rewardEnabled: true,
      offerEnabled: true,
      virtualCurrencyEnabled: true,
      aggregatesEnabled: true,
      rewards: [
        { type: 'points', value: 500, description: 'Referral bonus' }
      ],
      offers: [
        { type: 'discount', value: 25, description: '25% off first order' }
      ],
      canPreview: true,
      addResultToLog: true,
      divisions: ['online'],
      maxActivityAge: 30,
      priority: 3,
      createdAt: new Date(Date.now() - 604800000).toISOString() // 7 days ago
    }
  ]);


  // Use template function - navigate to schedule step
  const useTemplate = () => {
    setShowCustomConfigDrawer(false);
    setSelectedDefaultTemplate(null);
    setShowCreateFlow(true);
    setCurrentStep(1); // Navigate to schedule step (step 1)
  };

  // Sample data
  const sampleData: EarnBurnPromotion[] = [
    {
      id: '1',
      name: 'Welcome Bonus',
      type: 'earn',
      status: 'active',
      points: 1000,
      threshold: 0,
      multiplier: 1.0,
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      targetAudience: 'New Members',
      usageCount: 1250,
      totalValue: 1250000,
      priority: 'high',
      createdBy: 'John Doe',
      lastModified: '2024-01-15',
      description: 'Welcome bonus for new members'
    },
    {
      id: '2',
      name: 'Spend $100 Get 500 Points',
      type: 'earn',
      status: 'active',
      points: 500,
      threshold: 100,
      multiplier: 1.0,
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      targetAudience: 'All Members',
      usageCount: 3420,
      totalValue: 1710000,
      priority: 'high',
      createdBy: 'Jane Smith',
      lastModified: '2024-01-20',
      description: 'Earn 500 points for every $100 spent'
    },
    {
      id: '3',
      name: 'Double Points Weekend',
      type: 'earn',
      status: 'active',
      points: 0,
      threshold: 0,
      multiplier: 2.0,
      startDate: '2024-02-01',
      endDate: '2024-02-03',
      targetAudience: 'All Members',
      usageCount: 890,
      totalValue: 445000,
      priority: 'medium',
      createdBy: 'Mike Johnson',
      lastModified: '2024-01-25',
      description: 'Double points on all purchases during weekend'
    },
    {
      id: '4',
      name: 'Redeem 1000 Points for $10',
      type: 'burn',
      status: 'active',
      points: 1000,
      threshold: 0,
      multiplier: 1.0,
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      targetAudience: 'All Members',
      usageCount: 2100,
      totalValue: 2100000,
      priority: 'high',
      createdBy: 'Sarah Wilson',
      lastModified: '2024-01-18',
      description: 'Redeem 1000 points for $10 discount'
    },
    {
      id: '5',
      name: 'VIP Member Bonus',
      type: 'earn',
      status: 'draft',
      points: 2000,
      threshold: 500,
      multiplier: 1.5,
      startDate: '2024-03-01',
      endDate: '2024-03-31',
      targetAudience: 'VIP Members',
      usageCount: 0,
      totalValue: 0,
      priority: 'medium',
      createdBy: 'Alex Brown',
      lastModified: '2024-01-30',
      description: 'Special bonus for VIP members'
    },
    {
      id: '6',
      name: 'Flash Sale Points',
      type: 'earn',
      status: 'expired',
      points: 300,
      threshold: 50,
      multiplier: 1.0,
      startDate: '2024-01-15',
      endDate: '2024-01-17',
      targetAudience: 'All Members',
      usageCount: 567,
      totalValue: 170100,
      priority: 'low',
      createdBy: 'Emma Davis',
      lastModified: '2024-01-16',
      description: 'Limited time flash sale points'
    },
    {
      id: '11',
      name: 'Free Shipping Reward',
      type: 'burn',
      status: 'active',
      points: 200,
      threshold: 0,
      multiplier: 1.0,
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      targetAudience: 'All Members',
      usageCount: 15000,
      totalValue: 300000,
      priority: 'medium',
      createdBy: 'Tom Brown',
      lastModified: '2024-01-22',
      description: 'Redeem 200 points for free shipping'
    },
    {
      id: '7',
      name: 'Loyalty Milestone',
      type: 'earn',
      status: 'active',
      points: 5000,
      threshold: 500,
      multiplier: 1.0,
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      targetAudience: 'All Members',
      usageCount: 1200,
      totalValue: 6000000,
      priority: 'high',
      createdBy: 'Lisa Anderson',
      lastModified: '2024-01-28',
      description: 'Earn 5000 points when you spend $500 in a month'
    },
    {
      id: '8',
      name: 'Product Category Bonus',
      type: 'earn',
      status: 'draft',
      points: 300,
      threshold: 25,
      multiplier: 1.0,
      startDate: '2024-04-01',
      endDate: '2024-04-30',
      targetAudience: 'All Members',
      usageCount: 0,
      totalValue: 0,
      priority: 'medium',
      createdBy: 'David Lee',
      lastModified: '2024-01-30',
      description: 'Earn 300 points on electronics purchases over $25'
    },
    {
      id: '9',
      name: 'Birthday Special',
      type: 'earn',
      status: 'active',
      points: 1000,
      threshold: 0,
      multiplier: 1.0,
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      targetAudience: 'All Members',
      usageCount: 850,
      totalValue: 850000,
      priority: 'medium',
      createdBy: 'Rachel Green',
      lastModified: '2024-01-12',
      description: 'Special birthday bonus points'
    },
    {
      id: '10',
      name: 'Referral Program',
      type: 'earn',
      status: 'active',
      points: 500,
      threshold: 0,
      multiplier: 1.0,
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      targetAudience: 'All Members',
      usageCount: 3000,
      totalValue: 150000,
      priority: 'low',
      createdBy: 'Alex Chen',
      lastModified: '2024-01-08',
      description: 'Refer a friend and get 500 points'
    }
  ];

  // Calculate counts for each filter
  const getTypeCount = (type: string) => {
    if (type === 'all') return sampleData.length;
    return sampleData.filter(promotion => promotion.type === type).length;
  };

  const getStatusCount = (status: string) => {
    if (status === 'all') return sampleData.length;
    return sampleData.filter(promotion => promotion.status === status).length;
  };

  // Filter data based on selected type and status
  const filteredData = sampleData.filter(promotion => {
    const matchesType = selectedTypeFilter === 'all' || promotion.type === selectedTypeFilter;
    const matchesStatus = selectedStatusFilter === 'all' || promotion.status === selectedStatusFilter;
    return matchesType && matchesStatus;
  });

  const nextStep = () => {
    if (currentStep < 7) {
      setIsStepLoading(true);
      // Simulate loading for step transition
      setTimeout(() => {
        setCurrentStep(currentStep + 1);
        setIsStepLoading(false);
      }, 800);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setIsStepLoading(true);
      // Simulate loading for step transition
      setTimeout(() => {
        setCurrentStep(currentStep - 1);
        setIsStepLoading(false);
      }, 800);
    }
  };

  const handleEditStep = (step: number) => {
    setCurrentStep(step);
  };

  const handleTemplateToThresholdTransition = () => {
    setIsTemplateToThresholdLoading(true);
    setTimeout(() => {
      setCurrentStep(1);
      setIsTemplateToThresholdLoading(false);
    }, 1000);
  };

  const handleScheduleChange = (schedule: any) => {
    setReviewData(prev => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        ...schedule
      }
    }));
  };

  const handlePublish = () => {
    console.log('Publishing promotion with data:', reviewData);
    // Here you would typically send the data to your backend
    alert('Promotion published successfully!');
    navigate('/earn-burn-overview');
    setShowCreateFlow(false);
    setCurrentStep(0);
  };

  const renderOverview = () => (
    <div className="p-6 space-y-6 relative !bg-white">

      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[--md-sys-color-on-surface]">
            Earn & Burn Promotions
          </h1>
          <p className="text-sm text-[--md-sys-color-on-surface-variant]">
            Manage all your points earning and redemption promotions
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
          
          variant="outlined" 
          startIcon={<Plus className="w-4 h-4" />}           onClick={() => navigate('/earn/earn-burn-overview/create-promotion-old')}>
            Create Promotion (Old)
          </Button>
          <Button 
            startIcon={<Plus className="w-4 h-4" />} 
            onClick={() => navigate('/earn/earn-burn-overview/create-promotion-new')}
          >
            Create Promotion (New)
          </Button>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-4 mb-4 absolute !top-[83px] !left-[40px] z-10">
        <div className="flex flex-col gap-[2px]">
          <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Filter by Type:</span>
          <div className='flex gap-2'>
            {createStyledChip('All', getTypeCount('all'), selectedTypeFilter === 'all', () => setSelectedTypeFilter('all'))}
            {createStyledChip('Earn', getTypeCount('earn'), selectedTypeFilter === 'earn', () => setSelectedTypeFilter('earn'), 'type')}
            {createStyledChip('Burn', getTypeCount('burn'), selectedTypeFilter === 'burn', () => setSelectedTypeFilter('burn'), 'type')}
          </div>
        </div>
        <div className="flex flex-col gap-[2px] ml-5">
          <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Filter by Status:</span>
          <div className='flex gap-2'>
            {createStyledChip('All', getStatusCount('all'), selectedStatusFilter === 'all', () => setSelectedStatusFilter('all'))}
            {createStyledChip('Active', getStatusCount('active'), selectedStatusFilter === 'active', () => setSelectedStatusFilter('active'), 'status')}
            {createStyledChip('Draft', getStatusCount('draft'), selectedStatusFilter === 'draft', () => setSelectedStatusFilter('draft'), 'status')}
            {createStyledChip('Expired', getStatusCount('expired'), selectedStatusFilter === 'expired', () => setSelectedStatusFilter('expired'), 'status')}
          </div>
        </div>
      </div>

      {/* Earn & Burn Overview Table */}
      <AdvancedDataTable
        title=""
        columns={columns}
        data={filteredData}
        showFilters={true}
        showColumnFilters={true}
        onRowSelect={(row) => console.log('Row selected:', row)}
        className="w-full [&_tr:hover_td:last-child]:!bg-gray-50 [&_tr:hover_td:last-child]:!text-inherit"
      />
    </div>
  );

  const renderCreateFlowV2 = () => {
    return (
      <PromotionWizardV2
        onBack={() => navigate('/earn-burn-overview')}
      />
    );
  };

  const renderCreateFlow = () => {
    // Handle V2 flow
    if (view === 'create-v2' || location.pathname === '/earn-burn-overview/create-promotion-new') {
      return renderCreateFlowV2();
    }
    
    // Show skeleton loading initially
    if (isInitialLoading) {
      return <InitialTemplateSelectionSkeleton />;
    }
    
    // Show AI insights initially, stepper only after template selection
    if (!selectedDefaultTemplate) {
      return (
        <div className="h-full flex flex-col !bg-white">
          {/* Header with Breadcrumbs and Actions */}
          <div className="border-b border-[--md-sys-color-outline-variant] px-6 py-2">
            <div className="flex items-center justify-between">
              <Breadcrumbs
                items={[
                  { label: 'Promotions', href: '#', onClick: () => navigate('/earn/earn-burn-overview') },
                  { label: 'Create Promotion (Old)', href: '#' }
                ]}
              />
              <div className="flex items-center gap-2">
                <Button variant="text" onClick={() => navigate('/earn/earn-burn-overview')}>
                  Cancel
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content with AI Insights and Template Selection */}
          <div className="flex-1 flex overflow-hidden stepper-version-1">
            {/* Left Panel - AI Insights (where stepper was) */}
            <div className="w-64 bg-[--md-sys-color-surface-container] border-r border-[--md-sys-color-outline-variant] p-6">
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg text-[--md-sys-color-on-surface] mb-2">
                    Create New Promotion
                  </h2>
                  <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                    Set up your promotion
                  </p>
                </div>
                <AIInsights />
              </div>
            </div>

            {/* Right Panel - Template Selection */}
            <div className="flex-1 p-6 overflow-y-auto !bg-white">
              <TemplateSelection
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                selectedFilter={selectedFilter}
                setSelectedFilter={setSelectedFilter}
                savedTemplates={savedTemplates}
                setSavedTemplates={setSavedTemplates}
                showAllSavedPromos={showAllSavedPromos}
                setShowAllSavedPromos={setShowAllSavedPromos}
                setSelectedDefaultTemplate={setSelectedDefaultTemplate}
                setCurrentStep={setCurrentStep}
                setPolicyName={setPolicyName}
                setPolicyDescription={setPolicyDescription}
                setThresholdType={setThresholdType}
                setSpendAmount={setSpendAmount}
                setQuantityType={setQuantityType}
                setRewardEnabled={setRewardEnabled}
                setOfferEnabled={setOfferEnabled}
                setVirtualCurrencyEnabled={setVirtualCurrencyEnabled}
                setAggregatesEnabled={setAggregatesEnabled}
                setRewards={setRewards}
                setOffers={setOffers}
                setCanPreview={setCanPreview}
                setAddResultToLog={setAddResultToLog}
                setDivisions={setDivisions}
                setMaxActivityAge={setMaxActivityAge}
                setPriority={setPriority}
                useTemplate={useTemplate}
                createStyledChip={createStyledChip}
                createIconChip={createIconChip}
              />
            </div>
          </div>
        </div>
      );
    }

    // Show stepper after template selection
    return (
      <div className="h-full flex">
        {/* Left Sidebar - Step Navigation */}
        <StepperNavigation 
          currentStep={currentStep}
          setCurrentStep={setCurrentStep}
          onBackToTemplateSelection={() => setSelectedDefaultTemplate(null)}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col !bg-white">
          {/* Header with Breadcrumbs and Actions */}
          <div className="border-b border-[--md-sys-color-outline-variant] px-6 py-3">
            <div className="flex items-center justify-between">
                <Breadcrumbs
                  items={[
                    { label: 'Promotions', href: '#', onClick: () => navigate('/earn/earn-burn-overview') },
                    { label: 'Create New Promotion', href: '#' }
                  ]}
                />
              <div className="flex items-center gap-2">
                <Button variant="text" onClick={() => navigate('/earn/earn-burn-overview')}>
                  Cancel
                </Button>
                <Button variant="outlined" startIcon={<Save className="w-4 h-4" />}>
                  Save as Draft
                </Button>
                <Button variant="outlined" startIcon={<Eye className="w-4 h-4" />}>
                  Preview
                </Button>
                <Button startIcon={<CheckCircle className="w-4 h-4" />}>
                  Save
                </Button>
              </div>
            </div>
          </div>

          {/* Step Content */}
          <div className="flex-1 overflow-auto stepper-version-1">
            {isStepLoading ? (
              // Show skeleton based on current step
              currentStep === 0 ? <TemplateSelectionSkeleton /> :
              currentStep === 1 ? <ThresholdConfigSkeleton /> :
              currentStep === 2 ? <OfferConfigSkeleton /> :
              currentStep === 3 ? <ScheduleSkeleton /> :
              currentStep === 4 ? <ProductSelectionSkeleton /> :
              currentStep === 5 ? <LocationSelectionSkeleton /> :
              currentStep === 6 ? <MemberSegmentationSkeleton /> :
              <ReviewAndPublishSkeleton />
            ) : currentStep === 0 ? (
              isTemplateToThresholdLoading ? (
                <ThresholdConfigSkeleton />
              ) : (
                <div className="p-6">
                  <div className="text-center py-12">
                    <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface] mb-2">
                      Template Selected Successfully
                    </h3>
                    <p className="text-[--md-sys-color-on-surface-variant] mb-6">
                      You can now proceed to configure your promotion settings.
                    </p>
                    <Button 
                      onClick={handleTemplateToThresholdTransition}
                      startIcon={<ArrowRight className="w-4 h-4" />}
                    >
                      Continue to Threshold Config
                    </Button>
                  </div>
                </div>
              )
            ) 
            : currentStep === 1 ? (
              <ThresholdConfig
                selectedDefaultTemplate={selectedDefaultTemplate}
                policyName={policyName}
                policyDescription={policyDescription}
                thresholdType={thresholdType}
                setThresholdType={setThresholdType}
                spendAmount={spendAmount}
                setSpendAmount={setSpendAmount}
                quantityType={quantityType}
                setQuantityType={setQuantityType}
                primaryProductQuantity={primaryProductQuantity}
                setPrimaryProductQuantity={setPrimaryProductQuantity}
                tertiaryProductQuantity={tertiaryProductQuantity}
                setTertiaryProductQuantity={setTertiaryProductQuantity}
                showTertiaryProduct={showTertiaryProduct}
                setShowTertiaryProduct={setShowTertiaryProduct}
              />
            )
            : currentStep === 2 ? (
              <OfferConfig
                selectedDefaultTemplate={selectedDefaultTemplate}
                policyName={policyName}
                policyDescription={policyDescription}
                thresholdType={thresholdType}
                setThresholdType={setThresholdType}
                spendAmount={spendAmount}
                setSpendAmount={setSpendAmount}
                quantityType={quantityType}
                setQuantityType={setQuantityType}
                primaryProductQuantity={primaryProductQuantity}
                setPrimaryProductQuantity={setPrimaryProductQuantity}
                tertiaryProductQuantity={tertiaryProductQuantity}
                setTertiaryProductQuantity={setTertiaryProductQuantity}
                showTertiaryProduct={showTertiaryProduct}
                setShowTertiaryProduct={setShowTertiaryProduct}
                rewardEnabled={rewardEnabled}
                setRewardEnabled={setRewardEnabled}
                offerEnabled={offerEnabled}
                setOfferEnabled={setOfferEnabled}
                virtualCurrencyEnabled={virtualCurrencyEnabled}
                setVirtualCurrencyEnabled={setVirtualCurrencyEnabled}
                aggregatesEnabled={aggregatesEnabled}
                setAggregatesEnabled={setAggregatesEnabled}
                rewards={rewards}
                setRewards={setRewards}
                offers={offers}
                setOffers={setOffers}
                virtualCurrencies={virtualCurrencies}
                setVirtualCurrencies={setVirtualCurrencies}
                aggregates={aggregates}
                setAggregates={setAggregates}
                extensions={extensions}
                setExtensions={setExtensions}
                showExtendData={showExtendData}
                setShowExtendData={setShowExtendData}
                showAdvancedOptions={showAdvancedOptions}
                setShowAdvancedOptions={setShowAdvancedOptions}
                canPreview={canPreview}
                setCanPreview={setCanPreview}
                addResultToLog={addResultToLog}
                setAddResultToLog={setAddResultToLog}
                divisions={divisions}
                setDivisions={setDivisions}
                maxActivityAge={maxActivityAge}
                setMaxActivityAge={setMaxActivityAge}
                priority={priority}
                setPriority={setPriority}
              />
            )
            : currentStep === 3 ? (
              <Schedule onScheduleChange={handleScheduleChange} />
            ) 
            
            
            : currentStep === 4 ? (
              <ProductSelection />
            ) : currentStep === 5 ? (
              <LocationSelection />
            ) : currentStep === 6 ? (
              <MemberSegmentation />
            ) : (
              <ReviewAndPublish 
                reviewData={reviewData}
                onEditStep={handleEditStep}
                onPublish={handlePublish}
              />
            )}
          </div>

          {/* Step Navigation Buttons */}
          <div className="border-t border-[--md-sys-color-outline-variant] p-3 !pr-8 !pl-8 bg-[--md-sys-color-surface]">
            <div className="flex items-center justify-between">
              <Button
                variant="outlined"
                onClick={prevStep}
                disabled={currentStep === 0}
                startIcon={<ArrowLeft className="w-4 h-4" />}
              >
                Previous
              </Button>
              <div className="flex items-center gap-2">
                <span className="text-sm text-[--md-sys-color-on-surface-variant]">
                  Step {currentStep + 1} of 8
                </span>
              </div>
              <Button
                onClick={nextStep}
                disabled={currentStep === 7}
                endIcon={<ArrowRight className="w-4 h-4" />}
              >
                {currentStep === 7 ? 'Publish Promotion' : 'Next'}
              </Button>
            </div>
          </div>
        </div>

            {/* Template Drawer */}
            <TemplateDrawer
              isOpen={showTemplateDrawer}
              onClose={() => setShowTemplateDrawer(false)}
              onUse={(template) => {
                console.log('Template selected:', template);
                setShowTemplateDrawer(false);
                nextStep();
              }}
            />

            {/* Custom Config Drawer */}
            {renderCustomConfigDrawer()}
      </div>
    );
  };



  const getStatusChip = (status: string) => {
    const statusConfig = {
      active: { color: 'success' as const, label: 'Active' },
      inactive: { color: 'error' as const, label: 'Inactive' },
      draft: { color: 'primary' as const, label: 'Draft' },
      expired: { color: 'error' as const, label: 'Expired' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig];
    return <Chip label={config.label} color={config.color} size="small" variant="filled" />;
  };

  const getTypeChip = (type: string) => {
    return (
      <Chip 
        label={type === 'earn' ? 'Earn' : 'Burn'} 
        color={type === 'earn' ? 'primary' : 'secondary'} 
        size="small" 
        variant="outlined"
      />
    );
  };

  const getPriorityChip = (priority: string) => {
    const priorityConfig = {
      high: { color: 'error' as const, label: 'High' },
      medium: { color: 'primary' as const, label: 'Medium' },
      low: { color: 'success' as const, label: 'Low' }
    };
    
    const config = priorityConfig[priority as keyof typeof priorityConfig];
    return <Chip label={config.label} color={config.color} size="small" variant="outlined" />;
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Helper function to create styled chip with count badge
  // Custom chip component with icon and color variants
  const createIconChip = (label: string, icon: React.ReactNode, color: 'blue' | 'green' | 'purple' | 'orange' | 'teal' | 'indigo' | 'custom-purple' = 'blue') => {
    const colorClasses = {
      blue: 'border-blue-200 bg-blue-50 text-blue-700',
      green: 'border-green-200 bg-green-50 text-green-700',
      purple: 'border-purple-200 bg-purple-50 text-purple-700',
      'custom-purple': 'border-[#6b21a8] bg-[#6b21a8]/10 text-[#6b21a8]',
      orange: 'border-orange-200 bg-orange-50 text-orange-700',
      teal: 'border-teal-200 bg-teal-50 text-teal-700',
      indigo: 'border-indigo-200 bg-indigo-50 text-indigo-700'
    };
    
    return (
      <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs ${colorClasses[color]}`}>
        {icon}
        <span>{label}</span>
      </div>
    );
  };

  const createStyledChip = (label: string, count: number, isSelected: boolean, onClick: () => void, chipType?: 'type' | 'status') => {
    // Get badge colors based on chip type and label - only for the badge/count
    const getBadgeColors = (label: string, chipType?: 'type' | 'status') => {
        if (chipType === 'type') {
          if (label.toLowerCase() === 'earn') {
            return {
              countSelected: 'bg-[--md-sys-color-primary] text-white',
              countUnselected: 'bg-[--md-sys-color-primary] text-white'
            };
          } else if (label.toLowerCase() === 'burn') {
            return {
              countSelected: 'bg-orange-600 text-white',
              countUnselected: 'bg-orange-600 text-white'
            };
          }
        } else if (chipType === 'status') {
          if (label.toLowerCase() === 'active') {
            return {
              countSelected: 'bg-[#30814b] text-white',
              countUnselected: 'bg-[#30814b] text-white'
            };
          } else if (label.toLowerCase() === 'draft') {
            return {
              countSelected: 'bg-[--md-sys-color-primary] text-white',
              countUnselected: 'bg-[--md-sys-color-primary] text-white'
            };
          } else if (label.toLowerCase() === 'expired') {
            return {
              countSelected: 'bg-[#B3261E] text-white',
              countUnselected: 'bg-[#B3261E] text-white'
            };
          }
        }
      
      // Default colors for 'All' and other chips
      return {
        countSelected: 'bg-[--md-sys-color-primary] text-white',
        countUnselected: 'bg-[--md-sys-color-primary] text-white'
      };
    };

    const badgeColors = getBadgeColors(label, chipType);
    
    return (
      <div
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border cursor-pointer transition-all duration-200 ${
          isSelected 
            ? 'bg-[--md-sys-color-primary-container-low] border-[--md-sys-color-primary]' 
            : 'bg-white border-[--md-sys-color-outline] text-[--md-sys-color-on-surface-container] hover:border-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container]'
        }`}
        onClick={onClick}
      >
        {isSelected && <Check className="w-3.5 h-3.5 text-[--md-sys-color-primary]" />}
        <span className="text-sm font-medium">{label}</span>
        <span
          className={`text-xs px-1 py-0.5 rounded-full font-bold min-w-[18px] h-[18px] flex items-center justify-center ${
            isSelected ? badgeColors.countSelected : badgeColors.countUnselected
          }`}
        >
          {count}
        </span>
      </div>
    );
  };

  const renderCustomConfigDrawer = () => {
    if (!showCustomConfigDrawer) return null;
  };

  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: 'Promotion Name',
      sortable: true,
      filterable: true,
      flex: 1.8,
      minWidth: 200,
      align: 'left',
      headerClassName: 'bg-gray-100',
      renderCell: (params) => (
        <span className="font-medium text-[--md-sys-color-on-surface]">{params.value}</span>
      )
    },
    {
      field: 'type',
      headerName: 'Type',
      sortable: true,
      filterable: true,
      flex: 0.8,
      minWidth: 80,
      align: 'left',
      headerClassName: 'bg-gray-100',
      renderCell: (params) => getTypeChip(params.value)
    },
    {
      field: 'threshold',
      headerName: 'Threshold',
      sortable: true,
      flex: 1,
      minWidth: 100,
      align: 'left',
      headerClassName: 'bg-gray-100',
      renderCell: (params) => params.value > 0 ? formatCurrency(params.value) : 'No threshold'
    },
    {
      field: 'priority',
      headerName: 'Priority',
      sortable: true,
      filterable: true,
      flex: 0.8,
      minWidth: 80,
      align: 'left',
      headerClassName: 'bg-gray-100',
      renderCell: (params) => getPriorityChip(params.value)
    },
    {
      field: 'usageCount',
      headerName: 'Usage',
      sortable: true,
      flex: 0.7,
      minWidth: 80,
      align: 'left',
      headerClassName: 'bg-gray-100',
      renderCell: (params) => params.value.toLocaleString()
    },
    {
      field: 'totalValue',
      headerName: 'Total Value',
      sortable: true,
      flex: 1.2,
      minWidth: 120,
      align: 'left',
      headerClassName: 'bg-gray-100',
      renderCell: (params) => (
        <div className="flex items-center gap-1">
          <span className="font-medium">{formatCurrency(params.value)}</span>
        </div>
      )
    },
    {
      field: 'startDate',
      headerName: 'Start Date',
      sortable: true,
      filterable: true,
      flex: 1,
      minWidth: 100,
      align: 'left',
      headerClassName: 'bg-gray-100',
      renderCell: (params) => (
        <div className="flex items-center gap-1">
          <Calendar className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
          <span>{formatDate(params.value)}</span>
        </div>
      )
    },
    {
      field: 'endDate',
      headerName: 'End Date',
      sortable: true,
      filterable: true,
      flex: 1,
      minWidth: 100,
      align: 'left',
      headerClassName: 'bg-gray-100',
      renderCell: (params) => (
        <div className="flex items-center gap-1">
          <Calendar className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
          <span>{formatDate(params.value)}</span>
        </div>
      )
    },
    {
      field: 'status',
      headerName: 'Status',
      sortable: true,
      filterable: true,
      flex: 0.8,
      minWidth: 100,
      align: 'left',
      headerClassName: 'bg-gray-100',
      renderCell: (params) => getStatusChip(params.value)
    },
    {
      field: 'actions',
      headerName: 'Actions',
      sortable: false,
      width: 140,
      align: 'left',
      cellClassName: 'sticky right-0 z-10',
      headerClassName: 'sticky right-0 z-10 !pl-4 !border-l !border-gray !bg-gray-100',
      renderCell: () => (
        <div className="flex items-center gap-1">
          <Button size="icon" iconVariant="standard" title="View">
            <Eye className="w-4 h-4" />
          </Button>
          <Button size="icon" iconVariant="standard" title="Edit">
            <Edit className="w-4 h-4" />
          </Button>
          <Button size="icon" iconVariant="standard" title="More">
            <MoreVertical className="w-4 h-4" />
          </Button>
        </div>
      )
    }
  ];


  // Show skeleton loading while data is being fetched
  if (isLoading) {
    return <EarnBurnSkeleton />;
  }

  return (
    <div className="h-full">
      {showCreateFlow ? renderCreateFlow() : renderOverview()}
    </div>
  );
};

export default EarnBurnOverview;



