import { ProgramFilter } from './shared';

export interface Coupon {
  _id: string;
  name: string;
  cName: string;
  effectiveDate: string;
  expirationDate: string;
  redemptionDate?: string;
  status: 'Active' | 'Redeemed' | 'Cancelled' | 'Expired';
  timesUsed: number;
  isCancelled: boolean;
  expiresOn: string;
  member: string;
  activity?: string;
  code?: string;
  policyId?: {
    name: string;
    desc: string;
    ext: any;
    effectiveDate: string;
    expirationDate: string;
    isAppeasement: boolean;
  };
  showCancelBtn?: boolean;
  singleUse?: boolean;
}

// Re-export shared types
export type { ProgramFilter };

export interface CouponsPermissions {
  Activity?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
  redeemBenefit?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
  voidActiveCoupon?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
}

export interface CouponsConfig {
  label?: string;
  couponTypes?: Record<string, string>;
  showDateRangeFilter?: boolean;
  hideGlobalOffers?: boolean;
  restrictLinkedMemberOffers?: boolean;
  couponsErrorMessage?: string;
  'query-options'?: {
    sort?: Record<string, any>;
  };
  actions?: Array<{
    text: string;
    checkTimesUsed?: boolean;
    hideVoidForDuplicates?: boolean;
    showBasedOn?: string;
    permissions?: any;
    ref?: string;
    postActivity?: boolean;
  }>;
  'void-coupon'?: {
    extTxnPrefix?: string;
    'activity-template'?: any;
    successMessage?: string;
    errorMessage?: string;
    'confirm-dialog'?: {
      header: string;
      message: string;
      viewType: string;
    };
  };
  redeemBenefit?: boolean;
  markSingleUseRedeemed?: boolean;
}

export interface CouponActionHandlers {
  applyProgramFilter: (filter: ProgramFilter) => void;
  populateCoupons: () => void;
  cancelCoupon: (data: Coupon) => Promise<void>;
  redeemBenefit: (data: Coupon, action?: any) => void;
  voidCoupon: (data: Coupon, action?: any) => void;
  canDispCancelAct: (config: any, row: Coupon) => boolean;
}
