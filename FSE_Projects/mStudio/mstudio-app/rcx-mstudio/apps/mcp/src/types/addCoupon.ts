import { ProgramFilter } from './shared';
import { Coupon } from './coupons';

export interface AddCouponData {
  selectedCoupon: string;
  couponServiceNote: string;
}

export interface AddCouponPermissions {
  activity?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
  addCoupon?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
}

export interface AddCouponConfig {
  label?: string;
}

export interface AddCouponActionHandlers {
  addCoupon: () => void;
  closeSideNav: () => void;
  getCoupons: () => Coupon[];
}

// Re-export shared types
export type { ProgramFilter };
export type { Coupon };
