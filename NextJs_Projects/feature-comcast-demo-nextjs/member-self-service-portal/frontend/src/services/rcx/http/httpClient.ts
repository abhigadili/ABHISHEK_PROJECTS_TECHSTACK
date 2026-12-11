import type { RcxClient } from '../client';
import type {
  Benefit, Member, EligibilityRule, AudienceBreakdown,
  EligibilityTrace, AuditEntry, Persona, Environment,
} from '../types';

/**
 * Live ReactorCX REST adapter.
 *
 * Not wired up yet - this file exists so the integration path is explicit.
 * Every method maps to a real RCX endpoint; fill in the paths and auth header
 * and the entire UI switches over with no component changes.
 *
 * Activate with:  NEXT_PUBLIC_RCX_MODE=http  NEXT_PUBLIC_RCX_BASE_URL=...  NEXT_PUBLIC_RCX_TOKEN=...
 */
export class HttpRcxClient implements RcxClient {
  constructor(
    private baseUrl: string,
    private token: string,
  ) {}

  private async req<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.token}`,
        ...(init?.headers ?? {}),
      },
    });
    if (!res.ok) throw new Error(`RCX ${res.status} ${res.statusText} - ${path}`);
    return res.json() as Promise<T>;
  }

  listBenefits(env: Environment = 'QA')       { return this.req<Benefit[]>(`/v1/benefits?environment=${env}`); }
  getBenefit(id: string)                      { return this.req<Benefit | null>(`/v1/benefits/${id}`); }
  createBenefit(draft: Partial<Benefit>)      { return this.req<Benefit>('/v1/benefits', { method: 'POST', body: JSON.stringify(draft) }); }
  updateBenefit(id: string, p: Partial<Benefit>) { return this.req<Benefit>(`/v1/benefits/${id}`, { method: 'PATCH', body: JSON.stringify(p) }); }
  publishBenefit(id: string, actor: Persona)  { return this.req<Benefit>(`/v1/benefits/${id}/publish`, { method: 'POST', body: JSON.stringify({ actorRole: actor.id }) }); }

  evaluateAudience(rule: EligibilityRule)     { return this.req<AudienceBreakdown>('/v1/audience/evaluate', { method: 'POST', body: JSON.stringify(rule) }); }
  traceMember(memberId: string, b: Benefit)   { return this.req<EligibilityTrace>(`/v1/members/${memberId}/eligibility-trace`, { method: 'POST', body: JSON.stringify({ benefitId: b.id }) }); }

  listMembers(q = '', limit = 25)             { return this.req<Member[]>(`/v1/members?q=${encodeURIComponent(q)}&limit=${limit}`); }
  getMember(id: string)                       { return this.req<Member | null>(`/v1/members/${id}`); }
  benefitsForMember(id: string)               { return this.req<Benefit[]>(`/v1/members/${id}/benefits`); }

  listAudit(limit = 50)                       { return this.req<AuditEntry[]>(`/v1/audit?limit=${limit}`); }
  recordAudit(e: Omit<AuditEntry, 'id' | 'at'>) { return this.req<AuditEntry>('/v1/audit', { method: 'POST', body: JSON.stringify(e) }); }
}
