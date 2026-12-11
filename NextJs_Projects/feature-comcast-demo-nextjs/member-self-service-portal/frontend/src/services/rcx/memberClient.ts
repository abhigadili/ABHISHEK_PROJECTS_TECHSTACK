import type { Claim, Interest, LedgerEntry, MemberView, OrderCoupon, OrderLine, ProductCode } from './types';

/**
 * The member-facing surface the app actually consumes (App.tsx and below).
 * This is distinct from `RcxClient` in ./client.ts, which models an
 * admin/rule-authoring surface (benefits CRUD, audience evaluation) that
 * nothing in the running app currently calls.
 *
 * `MockRcxClient` satisfies this structurally already - no `implements`
 * clause needed for it to be assignable here.
 */
export interface MemberFacingClient {
  getMemberView(memberId: string): Promise<MemberView>;
  /** activity history, loaded separately so the dashboard isn't held up by it */
  getLedger(memberId: string): Promise<LedgerEntry[]>;
  /** only what the Rewards page shows for the member: the ranked list and the wallet */
  getRewardsSlice(memberId: string): Promise<Pick<MemberView, 'presentment' | 'earnedRewards' | 'earnedOffers'>>;
  claimBenefit(memberId: string, benefitId: string): Promise<Claim>;
  redeemClaim(claimId: string): Promise<Claim>;
  setInterests(memberId: string, interests: Interest[]): Promise<void>;
  advanceChallenge(memberId: string, stepId: string): Promise<void>;
  /** the member opened the Rewards page - the program's HUB_VISIT (challenge enrolment / hub step) */
  visitHub(memberId: string): Promise<void>;
  ingestProductAdded(memberId: string, product: ProductCode): Promise<void>;
  /** Shop checkout: records every cart line as the activity the program expects. */
  placeOrder(memberId: string, lines: OrderLine[], coupons?: OrderCoupon[]): Promise<void>;
}
