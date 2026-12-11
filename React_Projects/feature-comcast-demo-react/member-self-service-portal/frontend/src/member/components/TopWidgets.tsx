import { motion } from 'framer-motion';
import { CreditCard, Crown, Gem, Award, Star, Timer, Wallet, Gift, ShieldCheck, ShieldOff, CalendarDays } from 'lucide-react';
import type {MemberView, Member, Tier } from '@/services/rcx/types';
import { TIER_STYLE, ACCENT, TIER_ORDER, estimatePoints, TENURE_THRESHOLD, SERVICE_THRESHOLD } from '@/lib/utils';

const TIERS = TIER_ORDER;
// Gem (faceted gemstone) reads visually as "diamond", so it belongs on the
// Diamond tier - Crown moves to Platinum instead.
const TIER_ICON: Record<Tier, typeof Crown> = { Silver: Award, Gold: Star, Platinum: Crown, Diamond: Gem };

function billFigure(m: Member) {
  let h = 0;
  for (let i = 0; i < m.id.length; i++) h = (h * 31 + m.id.charCodeAt(i)) >>> 0;
  return 89 + (h % 96);
}

/* ---------------- 1 · tier + progress ---------------- */
export function TierWidget({ view }: { view: MemberView }) {
  const m = view.member;
  const t = TIER_STYLE[m.tier];
  const tp = view.tierProgress;
  // Tier Credits (real, non-spendable, drives tier qualification) when the
  // live client provides it; reward points otherwise - the mock's own
  // tenure/service-based progress narrative has no credits concept.
  const hasTierCredits = m.tierCreditsBalance != null;
  const currentPoints = estimatePoints(m);
  const displayValue = hasTierCredits ? m.tierCreditsBalance! : currentPoints;
  const idx = TIERS.indexOf(m.tier);
  const Icon = TIER_ICON[m.tier];

  return (
    <div className="card widget-h relative flex flex-col overflow-hidden p-6">
      {/* decorative wash - keeps the card from reading empty at any content length */}
      <div className="pointer-events-none absolute inset-0" style={{
        background: `radial-gradient(140% 90% at 100% 0%, ${t.hex}14 0%, transparent 55%)`,
      }} />

      <div className="relative flex h-full flex-col">
        <div className="flex items-center justify-between">
          <span className="micro text-grey-50">Your tier</span>
          <span className="chip gap-1 px-2 py-0.5 text-[10.5px]" style={{ background: t.alt, color: t.ink }}>
            <Icon size={10} />{t.label}
          </span>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full" style={{ background: t.alt }}>
            <Icon size={20} style={{ color: t.hex }} strokeWidth={1.6} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="t-h1 num leading-none text-grey-90">{displayValue.toLocaleString()}</div>
            <div className="t-xs mt-1.5 text-grey-50">{hasTierCredits ? 'tier credits' : 'reward points'}</div>
          </div>
        </div>
        <div className="mt-2 text-[11px] leading-snug text-grey-40">
          {hasTierCredits ? 'Non-spendable - drives your tier' : 'Redeemable anytime - not tied to your tier'}
        </div>

        {/* Horizontal progress toward the next tier - one clear bar instead
            of a ring, with the actual numbers at each end so "how close" is
            legible at a glance instead of inferred from an arc. */}
        <div className="mt-5 flex flex-1 flex-col justify-center gap-2.5 rounded-base px-4 py-4" style={{ background: t.alt }}>
          <div className="t-xs font-semibold" style={{ color: t.ink }}>{tp.label}</div>
          {tp.next && (
            <>
              <div className="track h-2 bg-white/60">
                <motion.div className="h-full rounded-pill" style={{ background: t.hex }}
                  initial={{ width: 0 }} animate={{ width: `${tp.pct * 100}%` }}
                  transition={{ duration: .8, ease: [.2, .7, .3, 1] }} />
              </div>
              <div className="flex items-center justify-between text-[11px] num" style={{ color: t.ink }}>
                {hasTierCredits && tp.target != null ? (
                  <>
                    <span>{m.tierCreditsBalance!.toLocaleString()} credits</span>
                    <span className="opacity-70">{tp.target.toLocaleString()} for {tp.next}</span>
                  </>
                ) : (
                  <>
                    <span>{m.tenureYears.toFixed(1)}y / {m.products.length} services</span>
                    <span className="opacity-70">
                      {TENURE_THRESHOLD[tp.next]}y or {SERVICE_THRESHOLD[tp.next]} services for {tp.next}
                    </span>
                  </>
                )}
              </div>
            </>
          )}
        </div>

        {/* ladder - the one other progress visual, showing the full journey
            across all four tiers. Always true brand colour so it never
            shifts hue between members; reached vs. upcoming is signalled by
            label weight/colour only, keeping "Diamond" recognisably the same
            purple no matter who you're viewing. */}
        <div className="mt-5 flex gap-1.5">
          {TIERS.map((name, i) => {
            const s = TIER_STYLE[name];
            const reached = idx >= i;
            return (
              <div key={name} className="flex-1">
                <div className="h-1.5 rounded-pill" style={{ background: s.hex }} />
                <div className={`mt-1.5 truncate text-center text-[10px] font-semibold ${reached ? 'text-grey-70' : 'text-grey-40'}`}>
                  {name}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------------- 2 · billing ---------------- */
// Live members: every line is from the program - renewal dates and last
// payment from the member's Assets, autopay and paperless from the
// Preferences entity, the monthly figure from the catalog's list prices
// (and labelled as such - the API has no invoice). Mock members keep the
// illustrative bill.
const fmtDay = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

/** "$92.99" set as a hero figure: big dollars, quieter cents, the unit hanging off the baseline. */
const Money = ({ value, unit }: { value: number; unit?: string }) => {
  const [whole, cents] = value.toFixed(2).split('.');
  return (
    <span className="num inline-flex items-baseline">
      <span className="t-h1 leading-none text-grey-90">${Number(whole).toLocaleString()}</span>
      <span className="font-display text-[18px] font-semibold text-grey-60">.{cents}</span>
      {unit && <span className="ml-1.5 font-body text-[13px] font-medium text-grey-40">{unit}</span>}
    </span>
  );
};

export function BillingWidget({ view }: { view: MemberView }) {
  const b = view.billing;
  const p = view.member.preferences;
  if (b) {
    const autopay = p?.autopay ?? null;
    const paperless = p?.paperless ?? null;
    const tone = autopay ? { hex: '#008558', soft: '#d9f2ea' } : { hex: '#5a23b9', soft: '#f1ecf8' };
    const noRenew = b.services.filter((s) => !s.autoRenew);
    return (
      <div className="card widget-h relative flex flex-col overflow-hidden p-6">
        <div className="pointer-events-none absolute inset-0" style={{
          background: `radial-gradient(140% 90% at 100% 0%, ${tone.hex}14 0%, transparent 55%)`,
        }} />
        <div className="relative flex h-full flex-col">
          <div className="flex items-center justify-between">
            <span className="micro text-grey-50">Billing</span>
            {autopay != null && (
              <span className="chip gap-1 px-2 py-0.5 text-[10.5px]" style={{ background: tone.soft, color: tone.hex }}>
                {autopay ? <ShieldCheck size={10} /> : <ShieldOff size={10} />}
                Autopay {autopay ? 'on' : 'off'}
              </span>
            )}
          </div>

          <div className="mt-5 flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full" style={{ background: tone.soft }}>
              <CreditCard size={20} style={{ color: tone.hex }} strokeWidth={1.6} />
            </span>
            <div className="min-w-0 flex-1 leading-none">
              {b.planTotal != null
                ? <Money value={b.planTotal} unit="/mo" />
                : <span className="t-h1 num leading-none text-grey-90">{b.activeServiceCount}</span>}
              <div className="t-xs mt-1.5 text-grey-50">
                {b.planTotal != null
                  ? `${b.activeServiceCount} plan${b.activeServiceCount === 1 ? '' : 's'} at list price`
                  : `active service${b.activeServiceCount === 1 ? '' : 's'}`}
              </div>
            </div>
          </div>
          <div className="mt-2 text-[11px] leading-snug text-grey-40">
            {b.planTotal != null ? 'A guide from your plans - not your statement' : 'From your account'}
          </div>

          {/* the next renewal, given the room between the hero and the bottom
              row: date, plan, list price and auto-renew state, plus how far
              off it is - all from the member's assets and the catalog */}
          {b.nextRenewal && (() => {
            const plan = b.services.find((s) => s.name === b.nextRenewal!.serviceName);
            const days = Math.max(0, Math.round((+new Date(b.nextRenewal.date) - Date.now()) / 86_400_000));
            const when = days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`;
            return (
              <div className="mt-4 flex min-h-0 flex-1 flex-col rounded-base px-4 py-3.5" style={{ background: tone.soft }}>
                <div className="flex items-center justify-between">
                  <span className="micro" style={{ color: tone.hex }}>Next renewal</span>
                  <span className="chip bg-white/70 px-2 py-0.5 text-[10.5px]" style={{ color: tone.hex }}>{when}</span>
                </div>
                <div className="mt-2.5 flex items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/70">
                    <CalendarDays size={17} style={{ color: tone.hex }} strokeWidth={1.7} />
                  </span>
                  <div className="min-w-0">
                    <div className="font-display num text-[22px] font-bold leading-none tracking-tight text-grey-90">{fmtDay(b.nextRenewal.date)}</div>
                    <div className="mt-1 truncate t-xs text-grey-60">{b.nextRenewal.serviceName}</div>
                  </div>
                </div>
                <div className="mt-auto flex items-center justify-between border-t border-black/[.06] pt-2.5 text-[11.5px]">
                  <span className="num font-semibold text-grey-70">{plan?.price != null ? `$${plan.price.toFixed(2)}/mo` : 'List price n/a'}</span>
                  <span className={plan?.autoRenew === false ? 'text-grey-50' : 'font-medium'} style={plan?.autoRenew === false ? undefined : { color: tone.hex }}>
                    {plan?.autoRenew === false ? 'Auto-renew off' : 'Auto-renews'}
                  </span>
                </div>
              </div>
            );
          })()}

          <dl className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <dt className="micro text-grey-40">Last payment</dt>
              <dd className="mt-1 font-display num text-[15px] font-semibold text-grey-90">{b.lastPaymentDate ? fmtDay(b.lastPaymentDate) : '-'}</dd>
            </div>
            <div>
              <dt className="micro text-grey-40">{noRenew.length > 0 ? 'Auto-renew off' : 'Paperless'}</dt>
              <dd className="mt-1 truncate font-display text-[15px] font-semibold text-grey-90">
                {noRenew.length > 0 ? noRenew.map((x) => x.name).join(', ') : paperless == null ? '-' : paperless ? 'On' : 'Off'}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    );
  }

  const bill = billFigure(view.member);
  return (
    <div className="card widget-h flex flex-col p-5">
      <div className="flex h-full flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="micro text-grey-50">Billing</span>
          <CreditCard size={13} className="text-grey-40" />
        </div>

        <div>
          <div className="t-hero num text-grey-90">${bill}.40</div>
          <div className="t-xs mt-1 text-grey-50">Due September 8</div>
        </div>

        <div className="rounded-base bg-green-5 px-3 py-2.5">
          <div className="t-xs font-medium text-green-60">Autopay is on</div>
          <div className="text-[11.5px] text-green-60/80">Visa ending 4417 · saves $10/mo</div>
        </div>

        <dl className="space-y-2 border-t border-line pt-4">
          <div className="flex justify-between">
            <dt className="t-xs text-grey-50">Last payment</dt>
            <dd className="t-xs num text-grey-80">${bill}.40 · Aug 8</dd>
          </div>
          <div className="flex justify-between">
            <dt className="t-xs text-grey-50">Rewards credit applied</dt>
            <dd className="t-xs num font-medium text-green-50">−$15.00</dd>
          </div>
        </dl>

        <button className="btn btn-sm btn-outline w-full">View bill</button>
      </div>
    </div>
  );
}

/* ---------------- 3 · real-time notifications ---------------- */
const since = (iso: string) => {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

/**
 * Third dashboard tile: the member's wallet at a glance - how many rewards
 * are ready to use, the soonest to expire, and a way into the wallet tab.
 * Every line comes from the program's issued reward instances.
 */
export function WalletWidget({ view, onOpen }: { view: MemberView; onOpen: () => void }) {
  // Group copies of the same reward, like the wallet tab does.
  const groups = new Map<string, { name: string; imageUrl: string | null; count: number; expiresOn: string | null }>();
  for (const r of view.earnedRewards) {
    const key = r.policyId ?? r.upc ?? r.name;
    const g = groups.get(key) ?? { name: r.name, imageUrl: r.imageUrl, count: 0, expiresOn: null };
    g.count += 1;
    if (r.expiresOn && (!g.expiresOn || new Date(r.expiresOn) < new Date(g.expiresOn))) g.expiresOn = r.expiresOn;
    groups.set(key, g);
  }
  const list = [...groups.values()].sort((a, b) =>
    (a.expiresOn ? new Date(a.expiresOn).getTime() : Infinity) - (b.expiresOn ? new Date(b.expiresOn).getTime() : Infinity)
    || a.name.localeCompare(b.name));
  const soonest = list.find((g) => g.expiresOn);
  // Show the year when it isn't this one - "Aug 28" for a 2027 expiry reads as last week.
  const useBy = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, d.getFullYear() === new Date().getFullYear() ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="card widget-h flex flex-col p-6">
      <div className="flex shrink-0 items-center justify-between">
        <span className="micro text-grey-50">Your wallet</span>
        {soonest?.expiresOn && (
          <span className="chip gap-1 bg-purple-5 px-2 py-0.5 text-[10.5px] text-purple-60">
            <Timer size={10} /> Use by {useBy(soonest.expiresOn)}
          </span>
        )}
      </div>

      <div className="mt-5 flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-purple-5">
          <Wallet size={20} className="text-purple-60" strokeWidth={1.6} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="t-h1 num leading-none text-grey-90">{list.length}</div>
          <div className="t-xs mt-1.5 text-grey-50">{list.length === 1 ? 'reward ready to use' : 'rewards ready to use'}</div>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center py-6 text-center">
          <Wallet size={18} className="mb-2 text-grey-30" />
          <p className="t-xs text-grey-40">Nothing in your wallet yet.</p>
          <p className="mt-0.5 text-[11px] text-grey-30">Claim a reward and it lands here with its code.</p>
        </div>
      ) : (
        <div className="mt-4 min-h-0 flex-1 space-y-1.5 overflow-hidden">
          {/* the three soonest to expire; the rest is a count that is always
              visible below the rows, never something to scroll to */}
          {list.slice(0, 3).map((g) => (
            <div key={g.name} className="flex items-center gap-3 rounded-base bg-grey-5 px-3 py-1">
              <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-md bg-grey-10">
                {g.imageUrl ? <img src={g.imageUrl} alt="" className="h-full w-full object-cover" /> : <Gift size={14} className="text-grey-40" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate t-xs font-medium text-grey-90">{g.name}{g.count > 1 ? ` ×${g.count}` : ''}</div>
                <div className="text-[10.5px] text-grey-40">{g.expiresOn ? `Use by ${useBy(g.expiresOn)}` : 'No expiry'}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {list.length > 3 && (
        <div className="mt-2 shrink-0 px-1 text-[11px] text-grey-40">and {list.length - 3} more</div>
      )}
      <button onClick={onOpen} className="btn btn-sm btn-outline mt-3 w-full shrink-0">
        Open wallet
      </button>
    </div>
  );
}
