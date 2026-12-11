import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pencil, MapPin, Mail, ShieldCheck, ShieldOff, CalendarDays, QrCode, Home, Newspaper } from 'lucide-react';
import type { MemberPreferences, MemberView } from '@/services/rcx/types';
import { TIER_STYLE, INTEREST_LABEL, fmtDateLong } from '@/lib/utils';
import { MARKS } from './brands';
import { AccountQRModal } from './AccountQRModal';

const PRODUCT_LABEL: Record<string, { name: string; detail: string }> = {
  INTERNET: { name: 'Xfinity Internet', detail: 'Gigabit Extra · 1200 Mbps' },
  MOBILE:   { name: 'Xfinity Mobile',   detail: '2 lines · Unlimited' },
  TV:       { name: 'Xfinity TV',       detail: 'Ultimate · 185+ channels' },
  VOICE:    { name: 'Xfinity Voice',    detail: 'Unlimited nationwide' },
  SHIELD:   { name: 'Xfinity Shield',   detail: 'Whole-home protection' },
  PEACOCK:  { name: 'Peacock Premium',  detail: 'Included with your plan' },
};

/** Real autopay/paperless status in one line; null when the program hasn't recorded either. */
function billingLine(p: MemberPreferences): { label: string; on: boolean } | null {
  if (p.autopay == null && p.paperless == null) return null;
  if (p.autopay && p.paperless) return { label: 'Autopay + paperless on', on: true };
  if (p.autopay) return { label: 'Autopay on · paper billing', on: true };
  if (p.paperless) return { label: 'Paperless on · manual payments', on: true };
  return { label: 'Autopay + paperless off', on: false };
}

export function ProfileColumn({ view, onEditInterests }: {
  view: MemberView;
  onEditInterests: () => void;
}) {
  const m = view.member;
  const t = TIER_STYLE[m.tier];
  const p = m.preferences;
  // Live members: declared interests only - the inferred affinity is shown
  // separately below, never blended in. Mock members keep the old fallback.
  const interests = p ? m.interests : (m.interests?.length ? m.interests : [m.affinity]);
  const billing = p ? billingLine(p) : null;
  const [qrOpen, setQrOpen] = useState(false);

  return (
    <aside className="card flex flex-col overflow-hidden">
      {/* identity */}
      <div className="relative px-6 pb-6 pt-7 text-white" style={{ background: t.grad }}>
        <div className="flex items-center gap-3.5">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white/15 text-[17px] font-semibold ring-1 ring-white/25 backdrop-blur">
            {m.firstName[0]}{m.lastName[0]}
          </div>
          <div className="min-w-0">
            <h2 className="t-h2 leading-tight">{m.firstName} {m.lastName}</h2>
            <button
              onClick={() => setQrOpen(true)}
              title={`Loyalty ID ${m.id}`}
              className="mt-1.5 inline-flex max-w-full items-center gap-1.5 rounded-pill bg-white/15 px-2.5 py-1 text-[12px] font-medium text-white ring-1 ring-white/30 backdrop-blur transition-colors hover:bg-white/25"
            >
              <QrCode size={13} className="shrink-0" />
              {/* a loyalty ID can be long (an imported one is a 24-char hash): one line, clipped, full value on hover and in the QR sheet */}
              <span className="min-w-0 truncate">Loyalty ID {m.id}</span>
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="chip" style={{ background: t.hex, color: t.on }}>{t.label} member</span>
          {m.hiddenTier && (
            <span className="chip bg-white/15 text-white ring-1 ring-white/25">{m.hiddenTier}</span>
          )}
        </div>
      </div>

      <div className="space-y-6 p-6">
        {/* contact - live members: only what the program holds for them,
            every row straight from the member record, the TIER_STATUS
            panel's resolved market, or the Preferences entity */}
        <div className="space-y-2.5">
          {p ? (
            <>
              {m.market && <Row Icon={MapPin} label={m.market} />}
              {m.email && <Row Icon={Mail} label={m.email} />}
              <Row Icon={CalendarDays} label={`Member since ${fmtDateLong(m.enrolledAt)}`} />
              {m.householdId && <Row Icon={Home} label={`Household ${m.householdId}`} />}
              {(p.newsletter != null || p.specialOffers != null) && (
                <Row Icon={Newspaper}
                  label={[
                    p.newsletter != null ? `Newsletter ${p.newsletter ? 'on' : 'off'}` : null,
                    p.specialOffers != null ? `Special offers ${p.specialOffers ? 'on' : 'off'}` : null,
                  ].filter(Boolean).join(' · ')}
                  muted={!p.newsletter && !p.specialOffers} />
              )}
              {billing && <Row Icon={billing.on ? ShieldCheck : ShieldOff} label={billing.label} muted={!billing.on} />}
            </>
          ) : (
            <>
              <Row Icon={MapPin} label={`${m.city}, ${m.region}`} />
              <Row Icon={Mail}   label={m.email} />
              <Row Icon={CalendarDays} label={`Member since ${new Date().getFullYear() - Math.floor(m.tenureYears)} · ${Math.floor(m.tenureYears)} yrs`} />
              <Row Icon={ShieldCheck} label="Autopay + paperless on" />
            </>
          )}
        </div>

        {/* services */}
        <section>
          <div className="micro mb-3 text-grey-50">Your services</div>
          <div className="space-y-2">
            {/* live: one row per active asset (its own plan name); mock: one per service line */}
            {(m.services ?? m.products.map((p) => ({ code: p, name: PRODUCT_LABEL[p]?.name ?? p, detail: m.serviceDetails?.[p] ?? PRODUCT_LABEL[p]?.detail ?? null, sku: null }))).map((svc, i) => {
              const Mark = MARKS[svc.code];
              return (
                <motion.div key={svc.sku ?? `${svc.code}-${i}`} layout
                  initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: .3, delay: i * .04 }}
                  className="flex items-center gap-3 rounded-base bg-grey-5 px-3 py-2.5"
                >
                  {Mark && <Mark className="h-7 w-7 shrink-0" />}
                  <div className="min-w-0">
                    <div className="t-sm font-medium text-grey-90">{svc.name}</div>
                    {svc.detail && <div className="text-[11.5px] text-grey-50">{svc.detail}</div>}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* interests */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <span className="micro text-grey-50">Your interests</span>
            {/* Live members' interests are the program's Preferences entity.
                There is no portal write path for it yet, so no Edit until
                there is - a button that pretends to save is worse than none. */}
            {!p && (
              <button onClick={onEditInterests}
                className="inline-flex items-center gap-1 text-[12.5px] font-medium text-blue-60 hover:underline">
                <Pencil size={12} /> Edit
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {interests.map((i) => (
              <span key={i} className="chip bg-purple-5 text-purple-60">{INTEREST_LABEL[i]}</span>
            ))}
            {interests.length === 0 && (
              p ? (
                <span className="t-sm text-grey-50">No interests on file yet.</span>
              ) : (
                <button onClick={onEditInterests} className="t-sm text-grey-50 underline">
                  Add interests to personalise your rewards
                </button>
              )
            )}
          </div>

          {/* Inferred entries (category "Inferred", written by the affinity
              rules) are not shown: whether they belong beside declared
              interests is an open question for the program owner. */}

          {!p && (
            <p className="mt-3 text-[11.5px] leading-snug text-grey-40">
              We use these plus activity on your account to pick which rewards you see.
            </p>
          )}
        </section>
      </div>

      <AnimatePresence>
        {qrOpen && <AccountQRModal member={m} onClose={() => setQrOpen(false)} />}
      </AnimatePresence>
    </aside>
  );
}

const Row = ({ Icon, label, muted = false }: { Icon: typeof MapPin; label: string; muted?: boolean }) => (
  <div className="flex items-center gap-2.5">
    <Icon size={14} className="shrink-0 text-grey-40" />
    <span className={`t-sm truncate ${muted ? 'text-grey-40' : 'text-grey-60'}`}>{label}</span>
  </div>
);
