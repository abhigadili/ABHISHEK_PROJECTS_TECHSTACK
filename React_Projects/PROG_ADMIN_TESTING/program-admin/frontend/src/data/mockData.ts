import { 
  Gift, Tag, Flame, Wallet, Users, Trophy, Percent, DollarSign, UserPlus, Award, Settings,
  TrendingUp,
  ShoppingBag
} from 'lucide-react';
import type { PolicyType, Template, Policy, TemplateCategory } from '../types/types';

export const policyTypes = [
  {
    id: 'reward' as PolicyType,
    title: 'Reward',
    description: 'Create policies for rewarding member actions',
    icon: Gift,
    disabled: true
  },
  {
    id: 'promo' as PolicyType,
    title: 'Promotional',
    description: 'Set up promotional campaigns and offers',
    icon: Tag,
    disabled: false
  },
  {
    id: 'streak' as PolicyType,
    title: 'Streak',
    description: 'Define policies for consecutive actions',
    icon: Flame,
    disabled: true
  },
  {
    id: 'purse' as PolicyType,
    title: 'Purse',
    description: 'Manage point accumulation and spending',
    icon: Wallet,
    disabled: true
  },
  {
    id: 'tier' as PolicyType,
    title: 'Tier',
    description: 'Configure membership tier requirements',
    icon: Users,
    disabled: false
  },
  {
    id: 'achievement' as PolicyType,
    title: 'Achievement Bonus',
    description: 'Reward members for reaching milestones',
    icon: Award,
    disabled: false
  },
  {
    id: 'adjustment' as PolicyType,
    title: 'Adjustment',
    description: 'Configure adjustments from external sources',
    icon: Settings,
    disabled: false
  }
];

export const templates: Template[] = [
  {
    id: 'spend-more',
    title: 'Spend More & Get More',
    description: 'Reward customers who spend more with increasing rewards.',
    icon: TrendingUp,
    usageCount: 1200,
    tags: ['spend', 'reward', 'tier'],
    category: 'default' as TemplateCategory,
    defaultValues: {
      minSpend: 100,
      points: 10,
      secondaryQuantity: 5,
      tertiaryQuantity: 3,
      showTertiaryByDefault: false
    }
  },
  {
    id: 'first-purchase',
    title: 'Buy More & Get More',
    description: 'Encourage repeat purchases with increasing rewards.',
    icon: ShoppingBag,
    usageCount: 980,
    tags: ['purchase', 'reward'],
    category: 'default' as TemplateCategory,
    defaultValues: {
      minSpend: 50,
      points: 5,
      secondaryQuantity: 3,
      tertiaryQuantity: 2,
      showTertiaryByDefault: false
    }
  },
  {
    id: 'enrollment-bonus',
    title: 'Enrollment Bonus',
    description: 'Welcome new members with a special bonus.',
    icon: UserPlus,
    usageCount: 850,
    tags: ['enrollment', 'bonus'],
    category: 'default' as TemplateCategory,
    defaultValues: {
      minSpend: 0,
      points: 100,
      secondaryQuantity: 0,
      tertiaryQuantity: 0,
      showTertiaryByDefault: false
    }
  },
  {
    id: 'custom-template',
    title: 'Custom Promo',
    description: 'Create a custom promotion from scratch.',
    icon: Settings,
    usageCount: 450,
    tags: ['custom'],
    category: 'custom' as TemplateCategory,
    defaultValues: {
      minSpend: 0,
      points: 0,
      secondaryQuantity: 0,
      tertiaryQuantity: 0,
      showTertiaryByDefault: false
    }
  }
];

export const productCategories = [
  'Electronics', 'Fashion', 'Beauty', 'Home & Living', 'Sports & Fitness',
  'Food & Beverages', 'Travel', 'Entertainment', 'Wellness', 'Luxury Goods'
];

export const productLists = [
  {
    id: 'premium-products',
    name: 'Premium Products',
    description: 'High-end products eligible for premium rewards',
    lastUpdated: new Date(2024, 2, 15).toISOString(),
    itemCount: 250
  },
  {
    id: 'seasonal-products',
    name: 'Seasonal Products',
    description: 'Products for seasonal promotions and campaigns',
    lastUpdated: new Date(2024, 2, 10).toISOString(),
    itemCount: 180
  },
  ...productCategories.map((category, index) => ({
    id: `category-${index}`,
    name: `${category} Products`,
    description: `All products in the ${category.toLowerCase()} category`,
    lastUpdated: new Date(2024, 2, Math.floor(Math.random() * 28)).toISOString(),
    itemCount: Math.floor(Math.random() * 500) + 100
  })),
  {
    id: 'new-arrivals',
    name: 'New Arrivals',
    description: 'Recently added products with special rewards',
    lastUpdated: new Date(2024, 2, 20).toISOString(),
    itemCount: 75
  },
  {
    id: 'bestsellers',
    name: 'Bestsellers',
    description: 'Top-selling products with bonus points',
    lastUpdated: new Date(2024, 2, 18).toISOString(),
    itemCount: 100
  }
];

export const locationLists = [
  {
    id: 'flagship-stores',
    name: 'Flagship Stores',
    description: 'Premium retail locations with exclusive rewards',
    lastUpdated: new Date(2024, 2, 15).toISOString(),
    itemCount: 12
  },
  {
    id: 'mall-locations',
    name: 'Mall Locations',
    description: 'All stores located in shopping malls',
    lastUpdated: new Date(2024, 2, 14).toISOString(),
    itemCount: 85
  },
  {
    id: 'downtown-stores',
    name: 'Downtown Stores',
    description: 'Stores in city centers and business districts',
    lastUpdated: new Date(2024, 2, 13).toISOString(),
    itemCount: 45
  },
  {
    id: 'airport-stores',
    name: 'Airport Stores',
    description: 'Retail locations at major airports',
    lastUpdated: new Date(2024, 2, 12).toISOString(),
    itemCount: 28
  },
  {
    id: 'new-locations',
    name: 'New Locations',
    description: 'Recently opened stores with launch offers',
    lastUpdated: new Date(2024, 2, 20).toISOString(),
    itemCount: 15
  }
];

export const memberLists = [
  {
    id: 'platinum-members',
    name: 'Platinum Members',
    description: 'Top-tier loyalty program members',
    lastUpdated: new Date(2024, 2, 15).toISOString(),
    itemCount: 5000
  },
  {
    id: 'gold-members',
    name: 'Gold Members',
    description: 'Second-tier loyalty program members',
    lastUpdated: new Date(2024, 2, 14).toISOString(),
    itemCount: 15000
  },
  {
    id: 'silver-members',
    name: 'Silver Members',
    description: 'Entry-level loyalty program members',
    lastUpdated: new Date(2024, 2, 13).toISOString(),
    itemCount: 50000
  },
  {
    id: 'new-members',
    name: 'New Members',
    description: 'Members who joined in the last 30 days',
    lastUpdated: new Date(2024, 2, 20).toISOString(),
    itemCount: 2500
  },
  {
    id: 'birthday-month',
    name: 'Birthday Month Members',
    description: 'Members with birthdays this month',
    lastUpdated: new Date(2024, 2, 1).toISOString(),
    itemCount: 8500
  },
  {
    id: 'high-spenders',
    name: 'High Spenders',
    description: 'Members with high average transaction value',
    lastUpdated: new Date(2024, 2, 15).toISOString(),
    itemCount: 3000
  },
  {
    id: 'frequent-shoppers',
    name: 'Frequent Shoppers',
    description: 'Members who shop at least twice a month',
    lastUpdated: new Date(2024, 2, 15).toISOString(),
    itemCount: 12000
  }
];