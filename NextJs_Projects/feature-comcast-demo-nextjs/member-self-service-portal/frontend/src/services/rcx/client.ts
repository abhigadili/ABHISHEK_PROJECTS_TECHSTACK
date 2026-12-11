import type {
  Benefit, Member, EligibilityRule, AudienceBreakdown,
  EligibilityTrace, AuditEntry, Persona, Environment,
} from './types';

/**
 * The contract every adapter implements.
 *
 * Today: MockRcxClient  (in-browser rule engine over seeded members)
 * Later: HttpRcxClient  (live ReactorCX REST API)
 *
 * UI code depends ONLY on this interface - see ./index.ts for the swap point.
 */
export interface RcxClient {
  // Benefits
  listBenefits(env?: Environment): Promise<Benefit[]>;
  getBenefit(id: string): Promise<Benefit | null>;
  createBenefit(draft: Partial<Benefit>): Promise<Benefit>;
  updateBenefit(id: string, patch: Partial<Benefit>): Promise<Benefit>;
  publishBenefit(id: string, actor: Persona): Promise<Benefit>;

  // Audience - the live evaluation that powers the rule builder
  evaluateAudience(rule: EligibilityRule): Promise<AudienceBreakdown>;
  traceMember(memberId: string, benefit: Benefit): Promise<EligibilityTrace>;

  // Members
  listMembers(query?: string, limit?: number): Promise<Member[]>;
  getMember(id: string): Promise<Member | null>;
  /** benefits currently surfaced to this member, after personalisation */
  benefitsForMember(memberId: string): Promise<Benefit[]>;

  // Audit
  listAudit(limit?: number): Promise<AuditEntry[]>;
  recordAudit(entry: Omit<AuditEntry, 'id' | 'at'>): Promise<AuditEntry>;
}
