export interface PolicyStep {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  completed: boolean;
  active: boolean;
}

export interface PolicyType {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  category: 'spend-based' | 'quantity-based' | 'time-based' | 'member-tier';
  features: string[];
  tags: string[];
}

export interface PromotionalTemplate {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  category: string;
  tags: string[];
  configuration: TemplateConfiguration;
}

export interface TemplateConfiguration {
  thresholdType: 'spend' | 'quantity' | 'time' | 'none';
  thresholdValue?: number;
  rewardType: 'points' | 'cashback' | 'discount' | 'free-item' | 'shipping';
  rewardValue: number;
  rewardPercentage?: number;
  isTiered: boolean;
  tiers?: RewardTier[];
  isStackable: boolean;
  hasTimeLimit: boolean;
  timeLimit?: number; // in hours
}

export interface RewardTier {
  threshold: number;
  reward: number;
  description: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  image?: string;
  description: string;
  inStock: boolean;
  tags: string[];
}

export interface ProductList {
  id: string;
  name: string;
  description: string;
  itemCount: number;
  lastUpdated: string;
  products: Product[];
}

export interface Location {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  type: 'flagship' | 'mall' | 'downtown' | 'airport' | 'outlet';
  isActive: boolean;
}

export interface LocationList {
  id: string;
  name: string;
  description: string;
  count: number;
  locations: Location[];
}

export interface MemberSegment {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  lastUpdated: string;
  criteria: SegmentCriteria;
}

export interface SegmentCriteria {
  tier?: string[];
  status?: string[];
  ageRange?: { min: number; max: number };
  location?: string[];
  purchaseHistory?: {
    minAmount?: number;
    minFrequency?: number;
    categories?: string[];
  };
}

export interface ScheduleConfiguration {
  timezone: string;
  startDate: string;
  endDate: string;
  coolOffPeriod: number; // in minutes
  weeklySchedule: WeeklySchedule;
  limits: ScheduleLimits;
}

export interface WeeklySchedule {
  [key: string]: {
    enabled: boolean;
    startTime: string;
    endTime: string;
  };
}

export interface ScheduleLimits {
  perDay: number;
  perWeek: number;
  perOffer: number;
  totalRedemptions: number;
  budgetCap: number;
}

export interface PromotionalPolicy {
  id: string;
  name: string;
  description: string;
  type: PolicyType;
  template: PromotionalTemplate;
  configuration: TemplateConfiguration;
  schedule: ScheduleConfiguration;
  products: ProductList[];
  locations: LocationList[];
  members: MemberSegment[];
  status: 'draft' | 'pending' | 'approved' | 'active' | 'paused' | 'expired';
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  approvedBy?: string;
  version: number;
}

export interface PolicyValidation {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface ValidationWarning {
  field: string;
  message: string;
  suggestion?: string;
}

export interface PolicyPreview {
  title: string;
  description: string;
  configuration: {
    type: string;
    threshold: string;
    reward: string;
  };
  requirements: {
    minimum: string;
    products?: string;
    locations?: string;
    members?: string;
  };
  schedule: {
    startDate: string;
    endDate: string;
    timezone: string;
  };
}
