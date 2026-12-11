import { motion } from 'framer-motion';
import comcastLogoImg from '@/assets/brand/comcast-logo.png';
import { AccountSwitcher } from './components/AccountSwitcher';
import { Sk, SkCircle } from './skeletons/Skeleton';
import { useRcxRevision } from '@/hooks/useRcx';
import type { Member } from '@/services/rcx/types';

const comcastLogo = comcastLogoImg.src;

export type Page = 'overview' | 'shop' | 'rewards' | 'activity';

const NAV: { id: Page; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'shop',     label: 'Shop' },
  { id: 'rewards',  label: 'Rewards' },
  { id: 'activity', label: 'Activity' },
];

export function Shell({ page, onNavigate, member, loading = false, children }: {
  page: Page;
  onNavigate: (p: Page) => void;
  /** the currently active member, from App's `view` - real in live mode, mock otherwise */
  member: Member | null;
  /** the member view is being (re)loaded: the header's member-specific pills show a skeleton, logo and nav stay */
  loading?: boolean;
  children: React.ReactNode;
}) {
  useRcxRevision();

  return (
    <div className="flex min-h-full flex-col bg-grey-5">
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div className="mx-auto grid min-h-[84px] max-w-[1680px] grid-cols-[auto_1fr_auto] items-center gap-4 px-8 py-5 lg:px-12">
          {/* logo - left */}
          <button onClick={() => onNavigate('overview')} className="flex shrink-0 items-center justify-self-start">
            <img src={comcastLogo} alt="Comcast" className="h-9 w-auto" />
          </button>

          {/* nav - true center of header */}
          <nav className="hidden items-center gap-1 justify-self-center md:flex">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => onNavigate(n.id)}
                className={`relative px-4 py-2 text-[14px] font-medium transition-colors ${
                  page === n.id ? 'text-grey-90' : 'text-grey-50 hover:text-grey-90'
                }`}
              >
                {n.label}
                {page === n.id && (
                  <motion.span layoutId="nav-underline"
                    className="absolute inset-x-3 -bottom-[15px] h-[2.5px] rounded-full bg-purple-50"
                    transition={{ duration: .3, ease: [.2, .7, .3, 1] }} />
                )}
              </button>
            ))}
          </nav>

          {/* actions - right */}
          <div className="flex items-center gap-2 justify-self-end">
            {loading || !member ? (
              <HeaderSkeleton />
            ) : (
              <AccountSwitcher currentMember={member} />
            )}
          </div>
        </div>

        {/* mobile nav */}
        <div className="flex gap-1 overflow-x-auto border-t border-line px-4 py-2 md:hidden">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => onNavigate(n.id)}
              className={`pill shrink-0 px-3.5 py-1.5 text-[13.5px] ${
                page === n.id ? 'bg-grey-90 text-white' : 'text-grey-70'
              }`}
            >
              {n.label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-14 border-t border-line bg-white">
        <div className="spectrum-rule h-[3px]" />
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-4 px-6 py-8">
          <img src={comcastLogo} alt="Comcast" className="h-6 w-auto opacity-70" />
          <span className="text-[12.5px] text-grey-40">Xfinity Membership</span>
        </div>
      </footer>
    </div>
  );
}

/** The header's right side while a member loads: avatar + name + tier, in the account pill's footprint. */
function HeaderSkeleton() {
  return (
    <div className="flex items-center gap-2" aria-hidden>
      <div className="flex items-center gap-2.5 py-1 pl-1 pr-2.5">
        <SkCircle size={32} />
        <div className="hidden space-y-1.5 sm:block">
          <Sk className="h-3 w-24" />
          <Sk className="h-2.5 w-12" />
        </div>
        <Sk className="h-3 w-3" />
      </div>
    </div>
  );
}
