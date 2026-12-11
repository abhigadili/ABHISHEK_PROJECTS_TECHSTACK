import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { X, ShieldCheck } from 'lucide-react';
import type { Member } from '@/services/rcx/types';
import { TIER_STYLE } from '@/lib/utils';

export function AccountQRModal({ member, onClose }: {
  member: Member;
  onClose: () => void;
}) {
  const t = TIER_STYLE[member.tier];
  const payload = JSON.stringify({
    type: 'XFINITY_REWARDS_ACCOUNT',
    id: member.id,
    name: `${member.firstName} ${member.lastName}`,
    tier: member.tier,
  });

  // Portalled to <body> - triggered from inside ProfileColumn's overflow-hidden
  // card, which would otherwise clip a position:fixed child.
  return createPortal(
    <motion.div className="fixed inset-0 z-[60] grid place-items-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-grey-90/45 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 18, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: .32, ease: [.2, .7, .3, 1] }}
        className="relative w-full max-w-[380px] overflow-hidden rounded-xl bg-white shadow-xfinLg"
      >
        <button onClick={onClose} aria-label="Close"
          className="absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white ring-1 ring-white/30 backdrop-blur transition-colors hover:bg-white/30 focus-visible:bg-white/30">
          <X size={16} />
        </button>

        <div className="bg-expressive-br px-7 pb-6 pt-7 text-white">
          <div className="micro text-white/70">Xfinity Membership</div>
          <h3 className="t-h2 mt-1">Account card</h3>
          <p className="t-sm mt-1.5 text-white/75">Show this to a partner to verify your account.</p>
        </div>

        <div className="flex flex-col items-center p-7">
          <div className="rounded-lg bg-white p-4 ring-1 ring-line">
            <QRCodeSVG value={payload} size={188} fgColor="#141417" bgColor="#ffffff" level="M" />
          </div>

          <div className="mt-5 text-center">
            <div className="t-h3 text-grey-90">{member.firstName} {member.lastName}</div>
            <div className="mt-1 break-all font-mono text-[13px] tracking-[.08em] text-grey-50">{member.id}</div>
          </div>

          <span className="chip mt-3 px-3 py-1" style={{ background: t.alt, color: t.ink }}>
            {t.label} member
          </span>

          <div className="mt-5 flex items-center gap-1.5 text-[11.5px] text-grey-40">
            <ShieldCheck size={13} />
            Verified by Xfinity Membership
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
