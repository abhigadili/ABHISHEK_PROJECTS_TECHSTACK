import { useState, useEffect, useRef } from 'react';
import { FileText, Tag, Calendar, Package2, MapPin, User, FileCheck, Save, X, UserCheck, AlertCircle, Eye, Settings } from 'lucide-react';

import { TemplateDrawer } from '../components/template/TemplateDrawer';
import { PreviewDrawer } from '../components/PreviewDrawer';
import { DaySchedule, Schedule, ScheduleData } from '../components/Schedule';
import { SelectableList } from '../components/SelectableList';
import { PolicyTypeSelector } from '../components/PolicyTypeSelector';
import { TemplateSelector } from '../components/TemplateSelector';
import { Stepper } from '../components/stepper/Stepper';
import { ReviewSection } from '../components/review/ReviewSection';
import { SegmentSelector } from '../components/segments/SegmentSelector';
import { policyTypes, templates, memberLists } from '../data/mockData';
import type { PolicyType, Step, TemplateFilter, Template, TemplateCategory } from '../types/types';
import { TierGroupForm } from '../components/tier/TierGroupForm';
import { TierLevelsContent } from '../components/tier/TierLevelsContent';
import { SelectTierContent } from '../components/achievement/SelectTierContent';
import { BonusContent } from '../components/achievement/BonusContent';
import { AdjustmentConfig } from '../components/adjustment/AdjustmentConfig';
import { useNavigate } from 'react-router-dom';
import { ApiService } from '../services/APIServices';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '../hooks/useAuth';
import { setAggregatesEnumLists, setLocationNamedLists, setProductNamedLists } from '../store/slices/authSlice';
import CreateRule, { ActionOrCondition, Availabity } from '../interfaces/CreateRule';
import { ProductCategorySelector } from '../components/products/ProductCategorySelector';

interface CreatePolicyPageProps {
  onBack: () => void;
}

export function CreatePolicyPage({ onBack }: CreatePolicyPageProps) {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<Step>('policy');
  const [selectedPolicyType, setSelectedPolicyType] = useState<PolicyType | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [templateStepCompleted, setTemplateStepCompleted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<TemplateCategory[]>(['all']);
  const [policyName, setPolicyName] = useState('');
  const [policyDescription, setPolicyDescription] = useState('');
  const [selectedProducts, setSelectedProducts] = useState<any[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<any[]>([]);
  const [primarySelectedItems, setPrimarySelectedItems] = useState<string[]>([]);
  const [secondarySelectedItems, setSecondarySelectedItems] = useState<string[]>([]);
  const [tertiarySelectedItems, setTertiarySelectedItems] = useState<string[]>([]);
  const [showTertiaryProducts, setShowTertiaryProducts] = useState(false);

  // Segments state
  const [segments, setSegments] = useState<any>([]);
  const [mandatorySegments, setMandatorySegments] = useState<string[]>([]);
  const [controlGroups, setControlGroups] = useState<string[]>([]);
  const [selectedSegments, setSelectedSegments] = useState<any>([]);
  const [selectedMandatorySegments, setSelectedMandatorySegments] = useState<string[]>([]);
  const [selectedControlGroups, setSelectedControlGroups] = useState<string[]>([]);
  const [memberStatus, setMemberStatus] = useState<any>([]);
  const [selectedTiers, setSelectedTiers] = useState<any>([]);
  const [actions, setActionsStatus] = useState<any>([]);
  const [aggregates, setAggregates] = useState<any>([]);
  const [selectedMemberStatus, setSelectedMemberStatus] = useState<any>([]);
  const [tierGroupCompleted, setTierGroupCompleted] = useState(false);
  const [tierLevelsCompleted, setTierLevelsCompleted] = useState(false);
  const [tierGroupData, setTierGroupData] = useState({
    name: '',
    description: '',
    divisions: [] as string[],
    isPrimaryGroup: false
  });
  const [startDate, setStartDate] = useState<Date | null>(new Date());
  const [endDate, setEndDate] = useState<Date | null>(new Date());
  const [timezone, setTimezone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [weeklySchedule, setWeeklySchedule] = useState<Availabity>({
    sunday: { enabled: true, startTime: '09:00', endTime: '17:00' },
    monday: { enabled: true, startTime: '09:00', endTime: '17:00' },
    tuesday: { enabled: true, startTime: '09:00', endTime: '17:00' },
    wednesday: { enabled: true, startTime: '09:00', endTime: '17:00' },
    thursday: { enabled: true, startTime: '09:00', endTime: '17:00' },
    friday: { enabled: true, startTime: '09:00', endTime: '17:00' },
    saturday: { enabled: true, startTime: '09:00', endTime: '17:00' }
  });
  const [scheduleAdvancedOptions, setScheduleAdvancedOptions] = useState({
    perDayLimit: '',
    perWeekLimit: '',
    perOfferLimit: '',
    countLimit: '',
    budget: ''
  });

  // Reward configuration state
  const [activeRewardTypes, setActiveRewardTypes] = useState<string[]>(['points']);
  const [points, setPoints] = useState('1000');
  const [multiplier, setMultiplier] = useState('2');
  const [cashback, setCashback] = useState('5');
  const [minSpend, setMinSpend] = useState('100');
  const [minQuantity, setMinQuantity] = useState('1');
  const [quantityType, setQuantityType] = useState<'mix-match' | 'combo' | 'generic'>('mix-match');
  const [thresholdType, setThresholdType] = useState<'spend' | 'quantity' | 'none'>('spend');

  // Track completion state for each step
  const [scheduleCompleted, setScheduleCompleted] = useState(false);
  const [productsCompleted, setProductsCompleted] = useState(false);
  const [locationsCompleted, setLocationsCompleted] = useState(false);
  const [segmentsCompleted, setSegmentsCompleted] = useState(false);
  const [isTemplateDrawerOpen, setIsTemplateDrawerOpen] = useState(false);

  // Preview state
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Track completed steps for preview
  const [completedSteps, setCompletedSteps] = useState<string[]>(['policy']);

  //locations, products
  const [locationLists, setLocations] = useState<any[]>([]);
  const [productLists, setProducts] = useState<any[]>([]);
  const hasFetched = useRef(false);
  const [virtualCurrencies, setVirtualCurrencies] = useState<any[]>([]);

  // Product category selection for combo/Generic quantity types
  const [primaryProducts, setPrimaryProducts] = useState<any[]>([]);
  const [secondaryProducts, setSecondaryProducts] = useState<any[]>([]);
  const [tertiaryProducts, setTertiaryProducts] = useState<any[]>([]);

  const [primaryQuantity, setPrimaryQuantity] = useState<number>(1);
  const [secondaryQuantity, setSecondaryQuantity] = useState<number>(1);
  const [tertiaryQuantity, setTertiaryQuantity] = useState<number>(1);

  //stored program and rulefolder details
  const selectedProgram = useSelector((state: any) => state.auth.selectedProgram);
  const selectedPromoFolder = useSelector((state: any) => state.auth.selectedPromoFolder);
  const tierPolicies = useSelector((state: any) => state.auth.tierPolicies);

  const [templateConfig, setTemplateConfig] = useState<any>({});
  const dispatch = useAppDispatch();
  const purses = useSelector((state: any) => state.auth.pursePolicies);
  const [selectedPurse, setSelectedPurse] = useState<string>('');
  // Add this handler function with your other handlers
  const handleVirtualCurrenciesChange = (currencies: any[]) => {
    setVirtualCurrencies(currencies);
  };
  useEffect(() => {
    if (!hasFetched.current) {
      fetchLocations();
      fetchproducts();
      fetchSegments();
      fetchMemberStatus();
      fetchActions();
      hasFetched.current = true;
    }
  }, []);
  // Handlers
  const handlePolicySelect = (policy: PolicyType | null) => {
    if (!policyTypes.find(p => p.id === policy)?.disabled) {
      setSelectedPolicyType(policy);

      // Set appropriate first step based on policy type
      if (policy === 'tier') {
        setCurrentStep('tier-group');
      } else if (policy === 'promo') {
        setCurrentStep('template');
      } else if (policy === 'achievement') {
        setCurrentStep('select-tier');
      } else if (policy === 'adjustment') {
        setCurrentStep('adjustment-config');
      }
    }
  };

  const backToPlocies = () => {
    navigate('/policies');
  }

  const handleCancel = () => {
    backToPlocies();
  };

  const handleSaveAsDraft = () => {
    alert('Policy saved as draft');
    backToPlocies();
  };

  const handlePreview = () => {
    setIsPreviewOpen(true);
  };

  const handleClosePreview = () => {
    setIsPreviewOpen(false);
  };

  const handleCloseTemplateDrawer = () => {
    setIsTemplateDrawerOpen(false);
  };

  const handleUseTemplate = (templateData: any) => {
    console.log('templateData=============', templateData)
    setTemplateConfig(templateData);
    setMinSpend(templateData.minSpend);
    setActiveRewardTypes([templateData.virtualCurrencies[0].id]);
    if (templateData.virtualCurrencies[0].activeInput === 'value') {
      setPoints(templateData.virtualCurrencies[0].value)
    } else {
      setMultiplier(templateData.virtualCurrencies[0].multiplier)
    }
    setIsTemplateDrawerOpen(false);
    setTemplateStepCompleted(true);
    setCurrentStep('schedule');

  };

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setSelectedTemplate(template);
      setPolicyName(template.defaultValues?.policyName || template.title);
      setPolicyDescription(template.defaultValues.policyDescription || template.description);
      
      // Set tertiary products visibility based on template default
      setShowTertiaryProducts(template.defaultValues.showTertiaryByDefault || false);
      if (template.defaultValues.showTertiaryByDefault) {
        setTertiarySelectedItems([]);
      }
      
      setIsTemplateDrawerOpen(true);
    }
  };

  const handleEditSection = (section: string) => {
    setCurrentStep(section as Step);
  };

  const handleStepClick = (stepId: Step) => {
    const stepIndex = getSteps().findIndex(s => s.id === stepId);
    const step = getSteps()[stepIndex];

    if (!step.disabled && (step.completed || stepIndex === 0 || getSteps()[stepIndex - 1].completed)) {
      setCurrentStep(stepId);
    }
  };

  const handleBack = () => {
    if (selectedPolicyType === 'tier') {
      switch (currentStep) {
        case 'tier-group':
          setCurrentStep('policy');
          break;
        case 'tier-levels':
          setCurrentStep('tier-group');
          break;
        case 'review':
          setCurrentStep('tier-levels');
          break;
        default:
          backToPlocies();
      }
    } else if (selectedPolicyType === 'achievement') {
      switch (currentStep) {
        case 'select-tier':
          setCurrentStep('policy');
          break;
        case 'bonus':
          setCurrentStep('select-tier');
          break;
        case 'review':
          setCurrentStep('bonus');
          break;
        default:
          backToPlocies();
      }
    } else if (selectedPolicyType === 'adjustment') {
      switch (currentStep) {
        case 'adjustment-config':
          setCurrentStep('policy');
          break;
        case 'review':
          setCurrentStep('adjustment-config');
          break;
        default:
          backToPlocies();
      }
    } else {
      const stepOrder: Step[] = ['policy', 'template', 'schedule', 'products', 'locations', 'segments', 'review'];
      const currentIndex = stepOrder.indexOf(currentStep);

      if (currentIndex > 0) {
        setCurrentStep(stepOrder[currentIndex - 1]);
      } else {
        backToPlocies();
      }
    }
  };

  const handleContinue = () => {
    if (selectedPolicyType === 'tier') {
      switch (currentStep) {
        case 'policy':
          setCurrentStep('tier-group');
          break;
        case 'tier-group':
          setTierGroupCompleted(true);
          setCurrentStep('tier-levels');
          break;
        case 'tier-levels':
          setTierLevelsCompleted(true);
          setCurrentStep('review');
          break;
        case 'review':
          // Handle review completion
          break;
      }
    } else if (selectedPolicyType === 'achievement') {
      switch (currentStep) {
        case 'policy':
          setCurrentStep('select-tier');
          break;
        case 'select-tier':
          setCurrentStep('bonus');
          break;
        case 'bonus':
          setCurrentStep('review');
          break;
        case 'review':
          // Handle review completion
          break;
      }
    } else if (selectedPolicyType === 'adjustment') {
      switch (currentStep) {
        case 'policy':
          setCurrentStep('adjustment-config');
          break;
        case 'adjustment-config':
          setCurrentStep('review');
          break;
        case 'review':
          // Handle review completion
          break;
      }
    } else {
      const stepOrder: Step[] = ['policy', 'template', 'schedule', 'products', 'locations', 'segments', 'review'];
      const currentIndex = stepOrder.indexOf(currentStep);

      if (currentStep === 'schedule') {
        setScheduleCompleted(true);
      } else if (currentStep === 'products') {
        setProductsCompleted(true);
      } else if (currentStep === 'locations') {
        setLocationsCompleted(true);
      } else if (currentStep === 'segments') {
        setSegmentsCompleted(true);
      }

      if (currentIndex < stepOrder.length - 1) {
        setCurrentStep(stepOrder[currentIndex + 1]);
      }
    }
    if (currentStep === 'review') {
      const productsToReview = thresholdType === 'quantity' &&
        (quantityType === 'combo' || quantityType === 'generic')
        ? [...primaryProducts, ...secondaryProducts, ...tertiaryProducts]
        : selectedProducts;

      // Combine all segments for review
      const allSegments = [...segments, ...mandatorySegments, ...controlGroups];

      let inputData: CreateRule = getCreateRuleObject();

      //inputData = { ...inputData, ...scheduleAdvancedOptions }
      setSelectedPurse(purses.find((purse: any) => purse.name === activeRewardTypes[0])?._id || '')
      // console.log('=================selectedpurse', selectedPurse)
      let selectedPurseId = purses.find((purse: any) => purse.name === activeRewardTypes[0])?._id || ''
      let actions = '';
      if (templateConfig.virtualCurrencies[0].activeInput !== 'value') {
        actions = JSON.parse(`[{\"enabled\":true,\"action\":\"addPoints\",\"params\":[{\"expr\":\"'${selectedPurseId}'\",\"name\":\"'${selectedPurseId}'\"},{\"expr\":\"\",\"name\":\"\"},{\"expr\":\"UDF.select('$.Context.activity.currentRule.bonusValue') * UDF.select('$.Context.activity.value')\",\"name\":\"UDF.select('$.Context.activity.currentRule.bonusValue') * UDF.select('$.Context.activity.value')\",\"alias\":\"UDF.select('$.Context.activity.currentRule.bonusValue') * UDF.select('$.Context.activity.value')\"},{\"expr\":\"'Normal'\",\"name\":\"Normal\"},{\"expr\":\"\",\"name\":\"\"},{\"expr\":\"\",\"name\":\"\"}]},{\"enabled\":true,\"action\":\"extendResults\",\"params\":[{\"expr\":\"'Data'\",\"name\":\"'Data'\"},{\"expr\":\"{}\",\"name\":\"{}\"}]}]`);
      } else {
        actions = JSON.parse(`[{\"enabled\":true,\"action\":\"addPoints\",\"params\":[{\"expr\":\"'${selectedPurseId}'\",\"name\":\"'${selectedPurseId}'\"},{\"expr\":\"\",\"name\":\"\"},{\"expr\":\"UDF.select('$.Context.activity.currentRule.bonusValue')\",\"name\":\"@Activity.CurrentRule.bonusValue\",\"alias\":\"@Activity.CurrentRule.bonusValue\"},{\"expr\":\"'Normal'\",\"name\":\"Normal\"},{\"expr\":\"\",\"name\":\"\"},{\"expr\":\"\",\"name\":\"\"}]},{\"enabled\":true,\"action\":\"extendResults\",\"params\":[{\"expr\":\"'Data'\",\"name\":\"'Data'\"},{\"expr\":\"{}\",\"name\":\"{}\"}]}]`);
      }

      let conditions = JSON.parse(`{\"group\":{\"operator\":\"and\",\"rules\":[{\"function\":\"eq\",\"enabled\":true,\"params\":[{\"expr\":\"UDF.select('$.Context.activity.type')\",\"name\":\"@Activity.type\",\"path\":\"Schema.Activity\",\"alias\":\"@Activity.type\"},{\"expr\":\"'Accrual'\",\"name\":\"'Accrual'\"}]},{\"function\":\"gte\",\"enabled\":true,\"params\":[{\"expr\":\"UDF.select('$.Context.activity.value')\",\"name\":\"@Activity.value\",\"path\":\"Schema.Activity\",\"alias\":\"@Activity.value\"},{\"expr\":\"${minSpend}\",\"name\":\"${minSpend}\"}]}]}}`);
      inputData = {
        ...inputData,
        actions: [{
          name: policyName,
          logicJSON: (JSON.stringify(actions))
        }],
        conditions: [{
          name: policyName,
          logicJSON: (JSON.stringify(conditions))
        }]
      };

      handlePromoPolicies(inputData)
    }
  };

  const fetchLocations = async () => {
    try {
      let data = await ApiService.getNamedList();
      data = data.map((d: any) => ({
        ...d,
        itemCount: d.count,
        description: d.name,
        id: d._id,
        lastUpdated: d.updatedAt,
        query: d.query
      }))
      setLocations(data);
      dispatch(setLocationNamedLists(data));
    } catch (err) {
      console.error("Failed to fetch Named Lists");
    }
  };

  const fetchSegments = async () => {
    try {
      let data = await ApiService.getSegments();
      data = data.map((d: any) => ({
        ...d,
        id: d._id,
        lastUpdated: d.updatedAt
      }))
      setSegments(data);
    } catch (err) {
      console.error("Failed to fetch Segments");
    }
  }

  const fetchMemberStatus = async () => {
    try {
      const data = await ApiService.getEnums(['MemberStatusType','AggregateType']);
      if(data){
        const memberStatusTypes = data.filter((e: any)=>e.type === 'MemberStatusType').map((d: any) => ({
          ...d,
          id: d._id,
          icon: UserCheck,
          color: 'bg-green-100 text-green-800',
          iconColor: 'text-green-600'
        }));
        setMemberStatus(memberStatusTypes);

        const aggregateTypes = data.filter((e: any)=>e.type === 'AggregateType').map((d: any) => ({
          ...d,
          id: d._id
        }));
        setAggregates(aggregateTypes);
        dispatch(setAggregatesEnumLists(aggregateTypes));
      }
    } catch (err) {
      console.error("Failed to fetch Member Status and Aggregates");
    }
  }

  const fetchActions = async () => {
    try {
      const data = await ApiService.getEnums(['Action']);
      setActionsStatus(data);
    } catch (err) {
      console.error("Failed to fetch Segments");
    }
  }

  const fetchproducts = async () => {
    try {
      let data = await ApiService.getNamedList('Product');
      data = data.map((d: any) => ({
        ...d,
        itemCount: d.count,
        description: d.name,
        id: d._id,
        lastUpdated: d.updatedAt,
        query: d.query
      }))
      setProducts(data);
      dispatch(setProductNamedLists(data));
    } catch (err) {
      console.error("Failed to fetch Named Lists");
    }
  };

  const handleTierGroupSubmit = (data: {
    name: string;
    description: string;
    divisions: string[];
    isPrimaryGroup: boolean;
  }) => {
    setTierGroupData(data);
    setTierGroupCompleted(true);
    setCurrentStep('tier-levels');
  };

  // Get steps based on policy type
  const getSteps = () => {
    if (selectedPolicyType === 'tier') {
      return [
        {
          id: 'policy' as Step,
          title: 'Policy Type',
          icon: FileText,
          completed: !!selectedPolicyType,
          disabled: false
        },
        {
          id: 'tier-group' as Step,
          title: 'Tier Group',
          icon: User,
          completed: tierGroupCompleted,
          disabled: !selectedPolicyType
        },
        {
          id: 'tier-levels' as Step,
          title: 'Tier Levels',
          icon: Tag,
          completed: tierLevelsCompleted,
          disabled: !tierGroupCompleted
        },
        {
          id: 'review' as Step,
          title: 'Review & Publish',
          icon: FileCheck,
          completed: false,
          disabled: !tierLevelsCompleted
        }
      ];
    } else if (selectedPolicyType === 'achievement') {
      return [
        {
          id: 'policy' as Step,
          title: 'Policy Type',
          icon: FileText,
          completed: !!selectedPolicyType,
          disabled: false
        },
        {
          id: 'select-tier' as Step,
          title: 'Select Tier',
          icon: Tag,
          completed: false,
          disabled: !selectedPolicyType
        },
        {
          id: 'bonus' as Step,
          title: 'Configure Bonus',
          icon: Tag,
          completed: false,
          disabled: true
        },
        {
          id: 'review' as Step,
          title: 'Review & Publish',
          icon: FileCheck,
          completed: false,
          disabled: true
        }
      ];
    } else if (selectedPolicyType === 'adjustment') {
      return [
        {
          id: 'policy' as Step,
          title: 'Policy Type',
          icon: FileText,
          completed: !!selectedPolicyType,
          disabled: false
        },
        {
          id: 'adjustment-config' as Step,
          title: 'Configuration',
          icon: Settings,
          completed: false,
          disabled: !selectedPolicyType
        },
        {
          id: 'review' as Step,
          title: 'Review & Publish',
          icon: FileCheck,
          completed: false,
          disabled: true
        }
      ];
    }

    return [
      {
        id: 'policy' as Step,
        title: 'Policy Type',
        icon: FileText,
        completed: !!selectedPolicyType,
        disabled: false
      },
      {
        id: 'template' as Step,
        title: 'Config',
        icon: Tag,
        completed: templateStepCompleted,
        disabled: !selectedPolicyType || selectedPolicyType !== 'promo'
      },
      {
        id: 'schedule' as Step,
        title: 'Schedule',
        icon: Calendar,
        completed: scheduleCompleted,
        disabled: !templateStepCompleted
      },
      {
        id: 'products' as Step,
        title: 'Products',
        icon: Package2,
        completed: productsCompleted,
        disabled: !templateStepCompleted
      },
      {
        id: 'locations' as Step,
        title: 'Locations',
        icon: MapPin,
        completed: locationsCompleted,
        disabled: !templateStepCompleted
      },
      {
        id: 'segments' as Step,
        title: 'Members',
        icon: User,
        completed: segmentsCompleted,
        disabled: !templateStepCompleted
      },
      {
        id: 'review' as Step,
        title: 'Review & Publish',
        icon: FileCheck,
        completed: false,
        disabled: !templateStepCompleted
      }
    ];
  };

  const handlePromoPolicies = async (policyFormData: CreateRule) => {

    try {
      const response = await ApiService.createPromoPolicy(policyFormData, 330);
      if (response) {
        const p_res = await ApiService.publishRule(selectedProgram, 330);
        backToPlocies();
      }
    }
    catch {
      console.log('Error when creating Promo Policy');
    }
  };

  const getRuleExecutionType = (type: string) => {
    if (type.includes('generic')) return 'Generic';
    else if (type.includes('mix')) return 'Mix and Match';
    else return 'Combo';
  }

  const getCreateRuleObject = (actionsVal: ActionOrCondition[] = [], conditionsVal: ActionOrCondition[] = []): CreateRule => {
    return {
      name: policyName || '',
      desc: policyDescription || '',
      program: selectedProgram || '',
      ruleFolder: selectedPromoFolder?._id || '',
      actions: actionsVal,
      conditions: conditionsVal,
      addToLog: !!templateConfig?.advancedState?.addResultToLog,
      applicableMemberStatus: memberStatus.filter((mem: any) => (selectedMemberStatus.includes(mem.id))).map((a: any) => a.label),
      availability: weeklySchedule || {
        sunday: { isEnabled: true, startHours: 0, startMins: 0, endHours: 23, endMins: 59 },
        monday: { isEnabled: true, startHours: 0, startMins: 0, endHours: 23, endMins: 59 },
        tuesday: { isEnabled: true, startHours: 0, startMins: 0, endHours: 23, endMins: 59 },
        wednesday: { isEnabled: true, startHours: 0, startMins: 0, endHours: 23, endMins: 59 },
        thursday: { isEnabled: true, startHours: 0, startMins: 0, endHours: 23, endMins: 59 },
        friday: { isEnabled: true, startHours: 0, startMins: 0, endHours: 23, endMins: 59 },
        saturday: { isEnabled: true, startHours: 0, startMins: 0, endHours: 23, endMins: 59 }
      },
      availableBudget: 1,
      availableRedemptions: 1,
      bonusType: templateConfig?.virtualCurrencies?.[0].activeInput === 'value' ? 'Points' : 'Multiplier',
      bonusValue: templateConfig?.virtualCurrencies?.[0].activeInput !== 'value' ? parseInt(multiplier) : parseInt(points) || 0,
      budget: parseInt(scheduleAdvancedOptions.budget),
      canPreview: !!templateConfig?.advancedState?.canPreview,
      controlGroups: selectedControlGroups?.map((s: any) => ({ _id: s })) || [],
      coolOffPeriod: 0,
      countLimit: parseInt(scheduleAdvancedOptions.countLimit),
      divisions: [],
      effectiveFrom: startDate,
      effectiveTo: endDate,
      excludedExpectedQty: 0,
      isGateRule: !!templateConfig?.advancedState?.folderGateRule,
      locations: selectedLocations?.length ? selectedLocations[0] : {
        name: "All Locations Included",
        isIncluded: true,
        inclusionParams: "{}",
        isWildCardSearch: false,
        query: "{}"
      },
      mandatorySegments: selectedMandatorySegments?.map((s: any) => ({ _id: s })) || [],
      maxActivityAge: parseInt(templateConfig?.advancedState?.maxActivityAge || 0) + '',
      org: '',
      perWeekLimit: parseInt(scheduleAdvancedOptions.perWeekLimit || '0'),
      perOfferLimit: parseInt(scheduleAdvancedOptions.perOfferLimit || '0'),
      perDayLimit: parseInt(scheduleAdvancedOptions?.perDayLimit || '0'),
      priority: parseInt(templateConfig?.advancedState?.priority || 0),
      ruleExecutionType: getRuleExecutionType(templateConfig?.configState?.quantityType || '') || "Generic",
      segments: selectedSegments?.map((s: any) => ({ _id: s })) || [],
      tierPolicyLevels: tierPolicies?.filter((p: any) => selectedTiers.includes(p.id)).map((a: any) => ({ level: a.name, policyId: a.policyId })) || [],
      mandatoryExpectedQty: primaryQuantity,
      mandatoryProducts: primaryProducts?.length ? primaryProducts[0] : {
        name: "No Products Selected",
        isDisabled: !productLists,
        isIncluded: true,
        isWildCardSearch: false,
        inclusionParams: "{}",
        query: "{}"
      },
      primaryExpectedQty: primaryQuantity,
      primaryProducts: primaryProducts?.length ? primaryProducts[0] : {
        name: "No Products Selected",
        isDisabled: !productLists,
        isIncluded: true,
        isWildCardSearch: false,
        inclusionParams: "{}",
        query: "{}"
      },
      secondaryExpectedQty: secondaryQuantity || 0,
      secondaryProducts: secondaryProducts?.length ? secondaryProducts[0] : {
        name: "No Products Selected",
        isDisabled: !productLists,
        isIncluded: true,
        isWildCardSearch: false,
        inclusionParams: "{}",
        query: "{}"
      },
      tertiaryExpectedQty: tertiaryQuantity || 0,
      tertiaryProducts: tertiaryProducts?.length ? tertiaryProducts[0] : {
        name: "No Products Selected",
        isDisabled: !productLists,
        isIncluded: true,
        isWildCardSearch: false,
        inclusionParams: "{}",
        query: "{}"
      },
      createdAt: new Date().toISOString(),
      createdBy: '',
      updatedAt: new Date().toISOString(),
      updatedBy: ''
    }
  }

  // Callback to update threshold type and quantity type from TemplateDrawer
  const handleThresholdTypeChange = (type: 'spend' | 'quantity' | 'none') => {
    setThresholdType(type);
  };

  const handleQuantityTypeChange = (type: 'mix-match' | 'combo' | 'generic') => {
    setQuantityType(type);
  };

  // Render the current step content
  const renderStepContent = () => {
    if (selectedPolicyType === 'tier') {
      switch (currentStep) {
        case 'policy':
          return (
            <PolicyTypeSelector
              policyTypes={policyTypes}
              selectedPolicyType={selectedPolicyType}
              onPolicySelect={handlePolicySelect}
            />
          );
        case 'tier-group':
          return (
            <TierGroupForm onSubmit={handleTierGroupSubmit} />
          );
        case 'tier-levels':
          return (
            <TierLevelsContent
              onSave={(tierLevels) => {
                setTierLevelsCompleted(true);
                setCurrentStep('review');
              }}
            />
          );
        case 'review':
          return (
            <div className="bg-white rounded-xl p-8 shadow-elevation-1">
              <h2 className="text-2xl font-semibold text-on-surface mb-6">Review & Publish</h2>
            </div>
          );
        case 'schedule':
          return (
            <Schedule
              onScheduleComplete={handleScheduleData}
              startDate={startDate}
              endDate={endDate}
              timezone={timezone}
              weeklySchedule={weeklySchedule}
            />
          );
        default:
          return null;
      }
    } else if (selectedPolicyType === 'achievement') {
      switch (currentStep) {
        case 'policy':
          return (
            <PolicyTypeSelector
              policyTypes={policyTypes}
              selectedPolicyType={selectedPolicyType}
              onPolicySelect={handlePolicySelect}
            />
          );
        case 'select-tier':
          return (
            <SelectTierContent
              onSelect={(tierId) => {
                setCurrentStep('bonus');
              }}
            />
          );
        case 'bonus':
          return (
            <BonusContent
              onSave={() => {
                setCurrentStep('review');
              }}
            />
          );
        case 'review':
          return (
            <div className="bg-white rounded-xl p-8 shadow-elevation-1">
              <h2 className="text-2xl font-semibold text-on-surface mb-6">Review & Publish</h2>
            </div>
          );
        default:
          return null;
      }
    } else if (selectedPolicyType === 'adjustment') {
      switch (currentStep) {
        case 'policy':
          return (
            <PolicyTypeSelector
              policyTypes={policyTypes}
              selectedPolicyType={selectedPolicyType}
              onPolicySelect={handlePolicySelect}
            />
          );
        case 'adjustment-config':
          return (
            <AdjustmentConfig
              onSave={() => {
                setCurrentStep('review');
              }}
            />
          );
        case 'review':
          return (
            <div className="bg-white rounded-xl p-8 shadow-elevation-1">
              <h2 className="text-2xl font-semibold text-on-surface mb-6">Review & Publish</h2>
            </div>
          );
        default:
          return null;
      }
    }

    switch (currentStep) {
      case 'policy':
        return (
          <PolicyTypeSelector
            policyTypes={policyTypes}
            selectedPolicyType={selectedPolicyType}
            onPolicySelect={handlePolicySelect}
          />
        );
      case 'template':
        return selectedPolicyType === 'promo' ? (
          <TemplateSelector
            templates={templates}
            selectedTemplate={selectedTemplate}
            onTemplateSelect={handleTemplateSelect}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedFilters={selectedFilters}
            onFilterToggle={(filter) => {
              if (filter === 'all') {
                setSelectedFilters(['all']);
              } else {
                setSelectedFilters(prev => {
                  if (prev.includes('all')) {
                    return [filter];
                  }
                  if (prev.includes(filter)) {
                    if (prev.length === 1) return prev;
                    return prev.filter(f => f !== filter);
                  }
                  return [...prev.filter(f => f !== 'all'), filter];
                });
              }
            }}
          />
        ) : null;
      case 'schedule':
        return (
          <Schedule
            startDate={startDate}
            endDate={endDate}
            timezone={timezone}
            weeklySchedule={weeklySchedule}
            onScheduleComplete={handleScheduleData}
          />
        );
      case 'products':
        return (
          <ProductCategorySelector
            items={productLists}
            primaryQuantity={minQuantity}
            secondaryQuantity={selectedTemplate?.defaultValues.secondaryQuantity?.toString() || '1'}
            tertiaryQuantity={selectedTemplate?.defaultValues.tertiaryQuantity?.toString() || '1'}
            quantityType={quantityType}
            onPrimaryQuantityChange={(qty) => {
              setPrimaryQuantity(parseInt(qty));
            }}
            onSecondaryQuantityChange={(qty) => {
              setSecondaryQuantity(parseInt(qty));
            }}
            onTertiaryQuantityChange={(qty) => {
              setTertiaryQuantity(parseInt(qty));
            }}

            onPrimarySelectionChange={(items) => {
              setPrimarySelectedItems(items);
              setPrimaryProducts(productLists.filter((item: any) => items.includes(item.id)).map((a: any) => ({ ...a, isIncluded: true, isDisabled: false })));
              if (items.length > 0) {
                setProductsCompleted(true);
              }
            }}
            onSecondarySelectionChange={(items) => {
              setSecondarySelectedItems(items);
              // setSelectedProducts([...primarySelectedItems, ...items]);
              setSecondaryProducts(productLists.filter((item: any) => items.includes(item.id)).map((a: any) => ({ ...a, isIncluded: true, isDisabled: false })));
            }}
            onTertiarySelectionChange={(items) => {
              setTertiarySelectedItems(items);
              // setSelectedProducts([...primarySelectedItems, ...secondarySelectedItems, ...items]);
              setTertiaryProducts(productLists.filter((item: any) => items.includes(item.id)).map((a: any) => ({ ...a, isIncluded: true, isDisabled: false })));
            }}
            primarySelectedItems={primarySelectedItems}
            secondarySelectedItems={secondarySelectedItems}
            tertiarySelectedItems={tertiarySelectedItems}
            showTertiaryByDefault={showTertiaryProducts}
          />
        );
        // return (
        //   <SelectableList
        //     title="Select Products"
        //     description="Choose which products this policy applies to"
        //     items={productLists}
        //     selectedItems={selectedProducts.map(a => a.id)}
        //     onSelectionChange={(items) => {
        //       setSelectedProducts(productLists.filter((item: any) => items.includes(item.id)).map((a: any) => ({ ...a, isIncluded: true, isDisabled: false })));
        //       if (items.length > 0) {
        //         setProductsCompleted(true);
        //       }
        //     }}
        //     icon={Package2}
        //     listType="products"
        //   />
        // );
      case 'locations':
        return (
          <SelectableList
            title="Select Locations"
            description="Choose which locations this policy applies to"
            items={locationLists}
            selectedItems={selectedLocations.map(a => a.id)}
            onSelectionChange={(items) => {
              setSelectedLocations(locationLists.filter((item: any) => items.includes(item.id)).map((a: any) => ({ ...a, isIncluded: true, isDisabled: false })));
              if (items.length > 0) {
                setLocationsCompleted(true);
              }
            }}
            icon={MapPin}
            listType="locations"
          />
        );
      case 'segments':
        return (
          <SegmentSelector
            items={segments}
            segments={selectedSegments}
            memberStatus={memberStatus || []}
            tierLevels={tierPolicies || []}
            mandatorySegments={selectedMandatorySegments}
            controlGroups={selectedControlGroups}
            selectedMemberStatus={selectedMemberStatus}
            selectedTierLevels={selectedTiers}
            onSegmentsChange={(items) => {
              // console.log('segments:', items)
              setSelectedSegments(items);
              // if (items.length > 0 || mandatorySegments.length > 0 || controlGroups.length > 0) {
              //   // setSegmentsCompleted(true);
              // }
            }}
            onMandatorySegmentsChange={(items) => {
              setMandatorySegments(items);
              setSelectedMandatorySegments(items);
              // if (items.length > 0 || segments.length > 0 || controlGroups.length > 0) {
              //   setSegmentsCompleted(true);
              // }
            }}
            onControlGroupsChange={(items) => {
              setControlGroups(items);
              setSelectedControlGroups(items);
              // Callback to update threshold type and quantity type from TemplateDrawer

              // if (items.length > 0 || segments.length > 0 || mandatorySegments.length > 0) {
              //   setSegmentsCompleted(true);
              // }
            }}
            onMemberStatusChange={(item) => {
              setSelectedMemberStatus(item)
            }}
            onTierLevelsChange={(item) => {
              setSelectedTiers(item)
            }}
          />
        );
      case 'review':
        // Determine which products to show in review based on quantity type
        return (
          <ReviewSection
            policyType={selectedPolicyType || 'promo'}
            template={selectedTemplate}
            policyName={policyName}
            policyDescription={policyDescription}
            startDate={startDate}
            endDate={endDate}
            timezone={timezone}
            weeklySchedule={weeklySchedule}
            selectedProducts={selectedProducts}
            selectedLocations={selectedLocations}
            selectedMembers={[...segments, ...selectedSegments, ...selectedMandatorySegments, ...selectedControlGroups, ...(memberStatus || []), ...(tierPolicies || []), ...selectedMemberStatus, ...selectedTiers]}
            productLists={productLists}
            locationLists={locationLists}
            memberLists={memberLists}
            activeRewardTypes={activeRewardTypes}
            points={points}
            multiplier={multiplier}
            cashback={cashback}
            minSpend={minSpend}
            minQuantity={minQuantity}
            segments={segments}
            selectedSegments={selectedSegments}
            memberStatus={memberStatus || []}
            tierLevels={tierPolicies || []}
            mandatorySegments={selectedMandatorySegments}
            controlGroups={selectedControlGroups}
            selectedMemberStatus={selectedMemberStatus}
            selectedTierLevel={selectedTiers}
            onEditSection={handleEditSection}
          />
        );
      default:
        return null;
    }
  };

  // Relevant portion to update

  const handleScheduleData = (data: ScheduleData) => {
    // console.log('schedule data:', data);
    setStartDate(data.startDate);
    setEndDate(data.endDate);
    setTimezone(data.timezone);

    // Helper function to parse time strings like "HH:MM" or ISO time strings
    const parseTimeString = (timeString: string | undefined) => {
      if (!timeString) return null;

      // For ISO date strings
      if (timeString.includes('T')) {
        const date = new Date(timeString);
        if (!isNaN(date.getTime())) {
          return date;
        }
      }

      // Handle "HH:MM" format
      const [hours, minutes] = timeString.split(':').map(Number);
      if (!isNaN(hours) && !isNaN(minutes)) {
        const date = new Date();
        date.setHours(hours, minutes, 0, 0);
        return date;
      }

      return null;
    };

    // Helper function to safely get hours and minutes
    const getHours = (timeString: string | undefined, defaultValue: number) => {
      const date = parseTimeString(timeString);
      return date ? date.getHours() : defaultValue;
    };

    const getMinutes = (timeString: string | undefined, defaultValue: number) => {
      const date = parseTimeString(timeString);
      return date ? date.getMinutes() : defaultValue;
    };

    const availability = {
      sunday: {
        isEnabled: data.weeklySchedule.sunday?.enabled ?? true,
        enabled: data.weeklySchedule.sunday?.enabled ?? true,
        startTime: data.weeklySchedule.sunday?.startTime,
        endTime: data.weeklySchedule.sunday?.endTime,
        startHours: getHours(data.weeklySchedule.sunday?.startTime, 0),
        startMins: getMinutes(data.weeklySchedule.sunday?.startTime, 0),
        endHours: getHours(data.weeklySchedule.sunday?.endTime, 23),
        endMins: getMinutes(data.weeklySchedule.sunday?.endTime, 59)
      },
      // Rest of the days...
      monday: {
        isEnabled: data.weeklySchedule.monday?.enabled ?? true,
        enabled: data.weeklySchedule.monday?.enabled ?? true,
        startTime: data.weeklySchedule.monday?.startTime,
        endTime: data.weeklySchedule.monday?.endTime,
        startHours: getHours(data.weeklySchedule.monday?.startTime, 0),
        startMins: getMinutes(data.weeklySchedule.monday?.startTime, 0),
        endHours: getHours(data.weeklySchedule.monday?.endTime, 23),
        endMins: getMinutes(data.weeklySchedule.monday?.endTime, 59)
      },
      tuesday: {
        isEnabled: data.weeklySchedule.tuesday?.enabled ?? true,
        enabled: data.weeklySchedule.tuesday?.enabled ?? true,
        startTime: data.weeklySchedule.tuesday?.startTime,
        endTime: data.weeklySchedule.tuesday?.endTime,
        startHours: getHours(data.weeklySchedule.tuesday?.startTime, 0),
        startMins: getMinutes(data.weeklySchedule.tuesday?.startTime, 0),
        endHours: getHours(data.weeklySchedule.tuesday?.endTime, 23),
        endMins: getMinutes(data.weeklySchedule.tuesday?.endTime, 59)
      },
      wednesday: {
        isEnabled: data.weeklySchedule.wednesday?.enabled ?? true,
        enabled: data.weeklySchedule.wednesday?.enabled ?? true,
        startTime: data.weeklySchedule.wednesday?.startTime,
        endTime: data.weeklySchedule.wednesday?.endTime,
        startHours: getHours(data.weeklySchedule.wednesday?.startTime, 0),
        startMins: getMinutes(data.weeklySchedule.wednesday?.startTime, 0),
        endHours: getHours(data.weeklySchedule.wednesday?.endTime, 23),
        endMins: getMinutes(data.weeklySchedule.wednesday?.endTime, 59)
      },
      thursday: {
        isEnabled: data.weeklySchedule.thursday?.enabled ?? true,
        enabled: data.weeklySchedule.thursday?.enabled ?? true,
        startTime: data.weeklySchedule.thursday?.startTime,
        endTime: data.weeklySchedule.thursday?.endTime,
        startHours: getHours(data.weeklySchedule.thursday?.startTime, 0),
        startMins: getMinutes(data.weeklySchedule.thursday?.startTime, 0),
        endHours: getHours(data.weeklySchedule.thursday?.endTime, 23),
        endMins: getMinutes(data.weeklySchedule.thursday?.endTime, 59)
      },
      friday: {
        isEnabled: data.weeklySchedule.friday?.enabled ?? true,
        enabled: data.weeklySchedule.friday?.enabled ?? true,
        startTime: data.weeklySchedule.friday?.startTime,
        endTime: data.weeklySchedule.friday?.endTime,
        startHours: getHours(data.weeklySchedule.friday?.startTime, 0),
        startMins: getMinutes(data.weeklySchedule.friday?.startTime, 0),
        endHours: getHours(data.weeklySchedule.friday?.endTime, 23),
        endMins: getMinutes(data.weeklySchedule.friday?.endTime, 59)
      },
      saturday: {
        isEnabled: data.weeklySchedule.saturday?.enabled ?? true,
        enabled: data.weeklySchedule.saturday?.enabled ?? true,
        startTime: data.weeklySchedule.saturday?.startTime,
        endTime: data.weeklySchedule.saturday?.endTime,
        startHours: getHours(data.weeklySchedule.saturday?.startTime, 0),
        startMins: getMinutes(data.weeklySchedule.saturday?.startTime, 0),
        endHours: getHours(data.weeklySchedule.saturday?.endTime, 23),
        endMins: getMinutes(data.weeklySchedule.saturday?.endTime, 59)
      }
    };

    setWeeklySchedule(availability);
    // console.log('availability', data.advancedOptions);
    setScheduleAdvancedOptions(data.advancedOptions);
  };
  const handleStepComplete = (step: string) => {
    // Your step completion logic
  };

  return (
    <div>
      <div className="w-full">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <a
              href="#"
              className="text-primary hover:text-primary/90 font-medium"
              onClick={(e) => {
                e.preventDefault();
                backToPlocies();
              }}
            >
              Policies
            </a>
            <span className="text-on-surface-variant mx-2">›</span>
            <span className="text-on-surface-variant">Create New Policy</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCancel}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container-highest transition-colors"
            >
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </button>
            <button
              onClick={handleSaveAsDraft}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container-highest transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save as Draft</span>
            </button>
            <button
              onClick={handlePreview}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-outline-variant text-primary hover:bg-primary/5 transition-colors"
            >
              <Eye className="w-4 h-4" />
              <span>Preview</span>
            </button>
            <button
              disabled
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/50 text-on-primary cursor-not-allowed transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save</span>
            </button>
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-outline-variant p-4 flex items-center justify-between z-10 ml-[72px]">
          <button
            onClick={handleBack}
            className={`px-6 py-3 rounded-lg transition-colors flex items-center gap-2 ${currentStep === 'policy'
              ? 'text-on-surface-variant cursor-not-allowed'
              : 'text-on-surface hover:bg-gray-50'
              }`}
            disabled={currentStep === 'policy'}
          >
            Back
          </button>

          <button
            onClick={handleContinue}
            className={`px-6 py-3 rounded-lg transition-colors flex items-center gap-2 ${(currentStep === 'policy' && !selectedPolicyType) ||
              (currentStep === 'template' && selectedPolicyType === 'promo' && !selectedTemplate)
              ? 'bg-gray-50 text-on-surface-variant cursor-not-allowed'
              : 'bg-primary text-on-primary hover:bg-primary/90'
              }`}
            disabled={
              (currentStep === 'policy' && !selectedPolicyType) ||
              (currentStep === 'template' && selectedPolicyType === 'promo' && !selectedTemplate)
            }
          >
            {currentStep === 'review' ? 'Publish Policy' : 'Continue'}
          </button>
        </div>

        <div className="mb-24">
          <div className="flex gap-8">
            <Stepper
              steps={getSteps()}
              currentStep={currentStep}
              onStepClick={handleStepClick}
            />
            <div className="flex-1 min-w-0">
              {renderStepContent()}
            </div>
          </div>
        </div>
      </div>

      <TemplateDrawer
        template={selectedTemplate}
        onClose={handleCloseTemplateDrawer}
        open={isTemplateDrawerOpen}
        policyName={policyName}
        segments={segments}
        policyDescription={policyDescription}
        onPolicyNameChange={setPolicyName}
        onPolicyDescriptionChange={setPolicyDescription}
        onUseTemplate={handleUseTemplate}
        onThresholdTypeChange={setThresholdType}
        onQuantityTypeChange={setQuantityType}
        initialThresholdType={thresholdType}
        initialQuantityType={quantityType}
        onVirtualCurrenciesChange={handleVirtualCurrenciesChange}
      />

      <PreviewDrawer
        open={isPreviewOpen}
        onClose={handleClosePreview}
        policyType={selectedPolicyType}
        template={selectedTemplate}
        policyName={policyName}
        policyDescription={policyDescription}
        startDate={startDate}
        endDate={endDate}
        timezone={timezone}
        weeklySchedule={weeklySchedule}
        selectedProducts={thresholdType === 'quantity' && (quantityType === 'combo' || quantityType === 'generic')
          ? [...primaryProducts, ...secondaryProducts, ...tertiaryProducts]
          : selectedProducts}
        selectedLocations={selectedLocations}
        selectedMembers={[...segments, ...mandatorySegments, ...controlGroups]}
        productLists={productLists}
        locationLists={locationLists}
        memberLists={memberLists}
        activeRewardTypes={activeRewardTypes}
        points={points}
        multiplier={multiplier}
        cashback={cashback}
        minSpend={minSpend}
        minQuantity={minQuantity}
        thresholdType={thresholdType}
        completedSteps={completedSteps}
      />
    </div>
  );
}