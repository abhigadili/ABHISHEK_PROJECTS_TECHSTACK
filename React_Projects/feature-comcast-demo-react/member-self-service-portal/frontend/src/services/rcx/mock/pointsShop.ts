import type { ProductCode, Benefit } from '../types';

export interface PointsShopItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  days: number;
  product: ProductCode;
  accent: Benefit['accent'];
}

/**
 * Static points-redemption catalogue. This is a member-app-native loyalty
 * currency shop, distinct from the ReactorCX-configured, eligibility-based
 * benefit catalogue in ./catalog.ts.
 */
export const POINTS_SHOP: PointsShopItem[] = [
  {
    id: 'PS-PEACOCK-15', name: '15 Days of Peacock Premium',
    description: 'Live sports, originals, and next-day TV for two weeks.',
    cost: 3500, days: 15, product: 'PEACOCK', accent: 'blue',
  },
  {
    id: 'PS-MOBILE-10', name: '10 Days Xfinity Mobile Credit',
    description: 'A line credit applied straight to your next bill.',
    cost: 5000, days: 10, product: 'MOBILE', accent: 'green',
  },
  {
    id: 'PS-SHIELD-20', name: '20 Days of Xfinity Shield',
    description: 'Whole-home protection across every connected device.',
    cost: 4200, days: 20, product: 'SHIELD', accent: 'purple',
  },
  {
    id: 'PS-TV-15', name: '15 Days Xfinity TV Boost',
    description: 'Unlock the Ultimate channel pack for two weeks.',
    cost: 6000, days: 15, product: 'TV', accent: 'orange',
  },
  {
    id: 'PS-INTERNET-7', name: '7 Days of Speed Boost',
    description: 'Double your Internet speed for a week, no equipment change.',
    cost: 2800, days: 7, product: 'INTERNET', accent: 'yellow',
  },
  {
    id: 'PS-VOICE-30', name: '30 Days Xfinity Voice',
    description: 'Unlimited nationwide calling for a full month.',
    cost: 1800, days: 30, product: 'VOICE', accent: 'red',
  },
];

export const SWEEPSTAKES = {
  id: 'SWP-2MO-ANY',
  name: 'Any Service, On Us',
  description: 'Use 1,000 points for a shot at 2 months of any Xfinity service, free.',
  cost: 1000,
  prizePool: [
    { id: 'PZ-INTERNET', name: 'Xfinity Internet', product: 'INTERNET' as ProductCode, accent: 'blue' as Benefit['accent'] },
    { id: 'PZ-MOBILE',   name: 'Xfinity Mobile',   product: 'MOBILE'   as ProductCode, accent: 'green' as Benefit['accent'] },
    { id: 'PZ-TV',       name: 'Xfinity TV',       product: 'TV'       as ProductCode, accent: 'purple' as Benefit['accent'] },
    { id: 'PZ-SHIELD',   name: 'Xfinity Shield',   product: 'SHIELD'   as ProductCode, accent: 'orange' as Benefit['accent'] },
    { id: 'PZ-PEACOCK',  name: 'Peacock Premium',  product: 'PEACOCK'  as ProductCode, accent: 'yellow' as Benefit['accent'] },
  ],
};

export const SURVEY = {
  id: 'SVY-STREAMING-HABITS',
  title: 'Tell us about your streaming habits',
  description: 'Four quick questions. Help us recommend better rewards for you.',
  reward: 500,
  minutes: 2,
  questions: [
    {
      id: 'q1', kind: 'choice' as const,
      prompt: 'How many hours a week do you spend streaming?',
      options: ['Under 5 hours', '5-10 hours', '10-20 hours', '20+ hours'],
    },
    {
      id: 'q2', kind: 'choice' as const,
      prompt: 'Which do you watch most?',
      options: ['Movies', 'TV series', 'Live sports', 'Gaming streams'],
    },
    {
      id: 'q3', kind: 'choice' as const,
      prompt: 'How do you usually discover new benefits?',
      options: ['Push notification', 'In the app', 'Email', 'Word of mouth'],
    },
    {
      id: 'q4', kind: 'rating' as const,
      prompt: 'How likely are you to recommend Xfinity Membership to a friend?',
    },
  ],
};
