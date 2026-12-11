import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Search, X, Check, Loader2 } from 'lucide-react';
import type { Member, Tier } from '@/services/rcx/types';
import { demoBackend, fetchRoster, RCX_MODE, type RosterMember } from '@/services/rcx';
import { useDemoStore } from '@/store/demoStore';
import { TIER_STYLE } from '@/lib/utils';

const NEUTRAL = { hex: '#8a8a94', on: '#ffffff' };

const Avatar = ({ firstName, lastName, tier, size = 34 }: {
  firstName: string; lastName: string; tier?: Tier; size?: number;
}) => {
  const t = tier ? TIER_STYLE[tier] : NEUTRAL;
  return (
    <div
      className="grid shrink-0 place-items-center rounded-full font-semibold"
      style={{ width: size, height: size, background: t.hex, color: t.on, fontSize: size * 0.36 }}
    >
      {firstName[0]}{lastName[0]}
    </div>
  );
};

/** A row in the switch-account list - name plus whatever identifying detail
 * the current data source can offer (mock: city; live: the real loyaltyId,
 * since that's what a demo operator actually needs to find an account). */
interface SwitchRow { id: string; firstName: string; lastName: string; tier?: Tier; sub: string }

/**
 * Header account pill: identity + tier at a glance, with a click-through
 * to switch which member the whole app is viewing as. Built for demo operators,
 * switching personas here is faster than the hidden Cmd+K drawer mid-conversation.
 *
 * Live mode, built for a program with thousands of members:
 * - opened: the account on screen, then the ten most recently enrolled
 *   members (GET /api/member/roster, read once after the dashboard paints)
 * - typing a loyalty ID: from two characters, a server-side prefix search
 *   (debounced) replaces the list with its top ten; the previous rows stay
 *   until the answer lands, so nothing flickers
 * - clearing the box brings the newest list back
 * Nothing is hard-coded; a member added in Nexus is there on the next load.
 */
const ROSTER_SIZE = 10;
const SEARCH_MIN = 2;
const SEARCH_DEBOUNCE_MS = 250;

type Section = 'current' | 'newest' | 'search';

export function AccountSwitcher({ currentMember }: { currentMember: Member | null }) {
  const { activeMemberId, setActiveMember } = useDemoStore();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const isLive = RCX_MODE === 'http';
  const [newest, setNewest] = useState<RosterMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [found, setFound] = useState<RosterMember[] | null>(null);
  const [searching, setSearching] = useState(false);

  // Opening: the newest members (cached from the warm-up).
  useEffect(() => {
    if (!isLive || !open) return;
    let cancelled = false;
    setLoading(true);
    fetchRoster('', ROSTER_SIZE, activeMemberId)
      .then((r) => { if (!cancelled) setNewest(r); })
      .catch(() => { if (!cancelled) setNewest([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [isLive, open, activeMemberId]);

  // Typing a loyalty ID: server-side prefix search from SEARCH_MIN characters.
  const query = q.trim();
  useEffect(() => {
    if (!isLive || !open) return;
    if (query.length < SEARCH_MIN) { setFound(null); setSearching(false); return; }
    let cancelled = false;
    setSearching(true);
    const t = setTimeout(() => {
      fetchRoster(query, ROSTER_SIZE, activeMemberId)
        .then((r) => { if (!cancelled) setFound(r); })
        .catch(() => { if (!cancelled) setFound([]); })
        .finally(() => { if (!cancelled) setSearching(false); });
    }, SEARCH_DEBOUNCE_MS);
    return () => { cancelled = true; clearTimeout(t); };
  }, [isLive, open, query, activeMemberId]);

  const choose = (m: RosterMember) => {
    setActiveMember(m.loyaltyId);
    setOpen(false);
  };

  const toRow = (x: RosterMember, section: Section): SwitchRow & { section: Section } => ({
    id: x.loyaltyId, firstName: x.firstName, lastName: x.lastName, tier: x.tier ?? undefined,
    sub: `Loyalty ID ${x.loyaltyId}${x.tier ? ` · ${x.tier}` : ''}`, section,
  });

  const results = useMemo((): (SwitchRow & { section: Section })[] => {
    const lower = query.toLowerCase();
    if (isLive) {
      if (query.length >= SEARCH_MIN) {
        // Server results once they land; until then the rows already on screen.
        if (found) return found.map((x) => toRow(x, 'search'));
      }
      const me: RosterMember | null = currentMember
        ? { loyaltyId: currentMember.id, firstName: currentMember.firstName, lastName: currentMember.lastName, tier: currentMember.tier }
        : null;
      const seen = new Set<string>();
      const take = (list: RosterMember[], section: Section) => list
        .filter((x) => !seen.has(x.loyaltyId) && (!lower || x.loyaltyId.toLowerCase().startsWith(lower)))
        .map((x) => { seen.add(x.loyaltyId); return toRow(x, section); });
      return [
        ...(me ? take([me], 'current') : []),
        ...take(newest, 'newest'),
      ];
    }
    const be = demoBackend;
    if (!be) return [];
    if (!lower) {
      // default: the six hand-placed demo personas
      const CAST_IDS = ['MBR-100007', 'MBR-100019', 'MBR-100031', 'MBR-100044', 'MBR-100058', 'MBR-100063'];
      return CAST_IDS.map((id) => be.members.find((x) => x.id === id)).filter((x): x is Member => !!x)
        .map((x) => ({ id: x.id, firstName: x.firstName, lastName: x.lastName, tier: x.tier, sub: x.city, section: 'newest' as Section }));
    }
    return be.members
      .filter((x) =>
        x.id.toLowerCase().includes(lower) ||
        `${x.firstName} ${x.lastName}`.toLowerCase().includes(lower))
      .slice(0, 8)
      .map((x) => ({ id: x.id, firstName: x.firstName, lastName: x.lastName, tier: x.tier, sub: x.city, section: 'search' as Section }));
  }, [query, isLive, found, newest, currentMember]);

  const SECTION_LABEL: Record<Section, string | null> = { current: null, newest: 'Newest members', search: 'Matches' };

  if (!currentMember) return null;
  const t = TIER_STYLE[currentMember.tier];

  return (
    <div className="relative">
      <button
        onClick={() => { setOpen((o) => !o); setQ(''); }}
        className="flex items-center gap-2.5 rounded-pill py-1 pl-1 pr-2.5 transition-colors hover:bg-grey-5"
      >
        <Avatar firstName={currentMember.firstName} lastName={currentMember.lastName} tier={currentMember.tier} />
        <div className="hidden text-left leading-tight sm:block">
          <div className="text-[13px] font-semibold text-grey-90">{currentMember.firstName} {currentMember.lastName}</div>
          <div className="flex items-center gap-1 text-[11.5px]">
            <span style={{ color: t.ink }}>{currentMember.tier}</span>
            <span className="text-grey-30">|</span>
            <span className="max-w-[160px] truncate text-grey-50" title={currentMember.id}>LID: {currentMember.id}</span>
          </div>
        </div>
        <ChevronDown size={14} className={`shrink-0 text-grey-40 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
              transition={{ duration: .18 }}
              className="absolute right-0 top-[calc(100%+8px)] z-50 w-[320px] overflow-hidden rounded-lg bg-white shadow-xfinLg ring-1 ring-line"
            >
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <span className="micro text-grey-50">
                  Switch account
                </span>
                <button onClick={() => setOpen(false)} className="grid h-6 w-6 place-items-center rounded-full text-grey-40 hover:bg-grey-10 hover:text-grey-90">
                  <X size={13} />
                </button>
              </div>

              <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
                {isLive && searching
                  ? <Loader2 size={14} className="shrink-0 animate-spin text-purple-60" />
                  : <Search size={14} className="shrink-0 text-grey-40" />}
                <input
                  autoFocus
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={isLive ? 'Search by loyalty ID…' : 'Search by name or member ID…'}
                  aria-label={isLive ? 'Search by loyalty ID' : 'Search members'}
                  className="w-full bg-transparent text-[13.5px] text-grey-90 placeholder:text-grey-40 focus:outline-none"
                />
              </div>

              <div className="max-h-[340px] overflow-y-auto p-2">
                {isLive && loading && results.length === 0 ? (
                  <p className="px-2 py-4 text-center text-[12.5px] text-grey-50">Loading members…</p>
                ) : results.length === 0 ? (
                  <p className="px-2 py-4 text-center text-[12.5px] text-grey-50">
                    {searching ? `Searching for "${query}"…` : query ? `No member with a loyalty ID starting "${query}"` : 'No members found'}
                  </p>
                ) : (
                  results.map((r, i) => {
                    const on = r.id === activeMemberId;
                    const label = SECTION_LABEL[r.section];
                    const showLabel = !!label && (i === 0 || results[i - 1].section !== r.section);
                    return (
                      <div key={r.id}>
                      {showLabel && <div className="micro px-2.5 pb-1 pt-2 text-grey-40">{label}</div>}
                      <button
                        onClick={() => choose({ loyaltyId: r.id, firstName: r.firstName, lastName: r.lastName, tier: r.tier ?? null })}
                        className={`flex w-full items-center gap-3 rounded-base px-2.5 py-2 text-left transition-colors ${
                          on ? 'bg-grey-5' : 'hover:bg-grey-5'
                        }`}
                      >
                        <Avatar firstName={r.firstName} lastName={r.lastName} tier={r.tier} size={30} />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[13px] font-medium text-grey-90">{r.firstName} {r.lastName}</div>
                          <div className="truncate text-[11px] text-grey-50">{r.sub}</div>
                        </div>
                        {r.tier && !isLive && (
                          <span className="chip shrink-0 px-1.5 py-0.5 text-[10px]" style={{ background: TIER_STYLE[r.tier].alt, color: TIER_STYLE[r.tier].ink }}>
                            {r.tier}
                          </span>
                        )}
                        {on && <Check size={14} className="shrink-0 text-blue-60" />}
                      </button>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
