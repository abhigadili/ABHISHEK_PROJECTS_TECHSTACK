import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Zap, UserRound, PackageX, Wand2 } from 'lucide-react';
import { demoBackend } from '@/services/rcx';
import { CAST } from '@/services/rcx/mock/seed';
import { useDemoStore } from '@/store/demoStore';
import type { ProductCode } from '@/services/rcx/types';
import { deriveTier } from '@/lib/utils';

const PEOPLE = [
  { key: 'eligible',   label: 'Denise Whitfield', note: 'Platinum · 3 services, 8 yrs · eligible' },
  { key: 'ineligible', label: 'Marcus Okafor',    note: 'Diamond via tenure · redeemed 92d ago' },
  { key: 'edge',       label: 'Rosa Castellano',  note: 'Diamond · 23.8 yrs · hidden tier' },
  { key: 'goldGaming', label: 'Devon Pierce',     note: 'Gold · gaming affinity' },
  { key: 'goldMovies', label: 'Priya Rahman',     note: 'Gold · movies affinity' },
  { key: 'fastTrack',  label: 'Elena Vargas',     note: 'Silver · 1 service · no Mobile yet' },
] as const;

/**
 * Operator surface. Hidden from the room - opens on Cmd/Ctrl + K.
 * Mirrors what was just configured in the ReactorCX console so the member app
 * reacts live. Becomes the scenario-reset tool once the real API is wired.
 */
export function DemoControl() {
  const { controlOpen, toggleControl, activeMemberId, setActiveMember } = useDemoStore();
  const [busy, setBusy] = useState('');

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); toggleControl(); }
      if (e.key === 'Escape' && controlOpen) toggleControl();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [controlOpen, toggleControl]);

  const be = demoBackend;
  if (!be) return null;

  const run = async (label: string, fn: () => Promise<unknown> | unknown) => {
    setBusy(label);
    try { await fn(); } finally { setTimeout(() => setBusy(''), 320); }
  };

  const addMobile = () =>
    run('mobile', () => be.ingestProductAdded(activeMemberId, 'MOBILE' as ProductCode));

  const exhaust = () =>
    run('exhaust', () => {
      const b = be.benefits.find((x) => x.id === 'BNF-ENT-30');
      if (b?.guardrails.totalInventory != null) b.guardrails.inventoryUsed = b.guardrails.totalInventory;
      be.emit();
    });

  const restock = () =>
    run('restock', () => {
      const b = be.benefits.find((x) => x.id === 'BNF-ENT-30');
      if (b?.guardrails.totalInventory != null) b.guardrails.inventoryUsed = Math.floor(b.guardrails.totalInventory * .73);
      be.emit();
    });

  const advance = (stepId: string) => run(stepId, () => be.advanceChallenge(activeMemberId, stepId));

  const tierUp = () =>
    run('tier', () => {
      const m = be.members.find((x) => x.id === activeMemberId);
      if (!m) return;
      // Demonstrates the tenure qualifying path specifically (the Mobile-add
      // button above demonstrates the service-count path) - tier is always
      // re-derived, never set directly, so it can't drift out of sync.
      m.tenureYears = Math.max(m.tenureYears, 10.1);
      m.tier = deriveTier(m.tenureYears, m.products.length);
      m.engagementScore = Math.max(m.engagementScore, 90);
      const unlocked = be.benefits.filter((b) => b.status === 'published');
      be.pushNotification(activeMemberId, {
        kind: 'tier_up',
        title: `You're ${m.tier} now`,
        body: `10 years with Xfinity unlocked ${Math.min(3, unlocked.length)} benefits. Limited-time rewards expire in 30 days.`,
        accent: 'purple',
      });
    });

  return (
    <>
      <button
        onClick={toggleControl}
        aria-label="Demo control"
        className="fixed bottom-5 right-5 z-40 h-2.5 w-2.5 rounded-full bg-gray-40 opacity-40 transition-opacity hover:opacity-100"
      />

      <AnimatePresence>
        {controlOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={toggleControl}
              className="fixed inset-0 z-40 bg-grey-90/25"
            />
            <motion.aside
              initial={{ x: 380, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 380, opacity: 0 }}
              transition={{ duration: .32, ease: [.2, .7, .3, 1] }}
              className="fixed right-0 top-0 z-50 flex h-full w-[360px] flex-col border-l border-line bg-white shadow-xfinLg"
            >
              <header className="flex items-center justify-between border-b border-line px-5 py-4">
                <div>
                  <div className="micro text-grey-50">Demo control</div>
                  <div className="t-sm mt-0.5 text-grey-50">Not shown to the room</div>
                </div>
                <button onClick={toggleControl} className="grid h-8 w-8 place-items-center rounded-full text-grey-50 hover:bg-grey-5 hover:text-grey-90">
                  <X size={16} />
                </button>
              </header>

              <div className="flex-1 space-y-6 overflow-y-auto p-5">
                <Section icon={<UserRound size={12} />} title="Active member">
                  <div className="space-y-1.5">
                    {PEOPLE.map((p) => {
                      const id = CAST[p.key].id;
                      const on = id === activeMemberId;
                      return (
                        <button
                          key={p.key}
                          onClick={() => setActiveMember(id)}
                          className={`w-full rounded-base border px-3 py-2.5 text-left transition-colors ${
                            on ? 'border-gray-90 bg-grey-5' : 'border-line hover:border-gray-40'
                          }`}
                        >
                          <div className="t-sm font-medium text-grey-90">{p.label}</div>
                          <div className="text-[11.5px] text-grey-50">{p.note}</div>
                        </button>
                      );
                    })}
                  </div>
                </Section>

                <Section icon={<Zap size={12} />} title="Fire an event">
                  <Btn on={busy === 'mobile'} onClick={addMobile}>Member adds Xfinity Mobile</Btn>
                  <Btn on={busy === 'tier'} onClick={tierUp}>Member hits 10 years tenure</Btn>
                </Section>

                <Section icon={<Wand2 size={12} />} title="Challenge progress">
                  <Btn on={busy === 's1'} onClick={() => advance('s1')}>Complete · visit member hub</Btn>
                  <Btn on={busy === 's2'} onClick={() => advance('s2')}>Complete · redeem a benefit</Btn>
                  <Btn on={busy === 's3'} onClick={() => advance('s3')}>Complete · activate Peacock</Btn>
                </Section>

                <Section icon={<PackageX size={12} />} title="Inventory">
                  <Btn on={busy === 'exhaust'} onClick={exhaust}>Exhaust Netflix inventory</Btn>
                  <Btn on={busy === 'restock'} onClick={restock}>Restore inventory</Btn>
                </Section>
              </div>

              <footer className="border-t border-line px-5 py-3">
                <div className="text-[11.5px] text-grey-50">
                  <kbd className="rounded-sm border border-grey-30 px-1.5 py-0.5 font-mono text-[10px]">⌘K</kbd> to toggle
                </div>
              </footer>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

const Section = ({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) => (
  <section>
    <div className="mb-2.5 flex items-center gap-1.5 text-grey-50">
      {icon}<span className="micro">{title}</span>
    </div>
    <div className="space-y-1.5">{children}</div>
  </section>
);

const Btn = ({ children, onClick, on }: { children: React.ReactNode; onClick: () => void; on?: boolean }) => (
  <button
    onClick={onClick}
    className={`w-full rounded-base border px-3 py-2.5 text-left t-sm transition-colors ${
      on ? 'border-green-50 bg-green-50/10 text-grey-90' : 'border-line text-grey-70 hover:border-gray-40 hover:text-grey-90'
    }`}
  >
    {children}
  </button>
);
