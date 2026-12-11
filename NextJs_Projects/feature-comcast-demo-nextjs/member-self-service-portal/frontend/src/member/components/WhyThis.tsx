import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Info } from 'lucide-react';
import type { PersonalisationReason } from '@/services/rcx/types';
import { INTEREST_LABEL } from '@/lib/utils';

/** The disclosure that answers "why am I seeing this?" - rule plus signals. */
export function WhyThis({ reason, ink }: { reason: PersonalisationReason; ink: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-3">
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 text-[12px] font-medium transition-opacity hover:opacity-70"
        style={{ color: ink }}
      >
        <Info size={12} />
        {open ? 'Hide' : 'Why am I seeing this?'}
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: .24, ease: [.2, .7, .3, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-2.5 space-y-3 rounded-base border border-line bg-grey-5 p-3.5">
              <div>
                <div className="micro mb-1 text-grey-50">Rule</div>
                <p className="text-[12.5px] leading-snug text-grey-80">{reason.ruleLabel}</p>
              </div>

              {reason.declared.length > 0 && (
                <div>
                  <div className="micro mb-1.5 text-grey-50">You told us</div>
                  <div className="flex flex-wrap gap-1.5">

                    {reason.declared.flatMap((d)=>(
                      <>
                        <div className="rounded-sm bg-[#BBDDAA] px-2 py-0.5">
                            <span key={d}>
                              Observed on your account
                            </span>
                        </div>
                      </>
                    ))}
                    {reason.declared.map((r) => (
                      <span key={r} className="rounded-sm bg-white px-2 py-0.5 text-[11.5px] font-medium text-grey-80 ring-1 ring-line">
                        {INTEREST_LABEL[r]}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {reason.observed.length > 0 && (
                <div>
                  <div className="micro mb-1.5 text-grey-50">Observed on your account</div>
                  <ul className="space-y-1.5">
                    {reason.observed.map((s) => (
                      <li key={s.label} className="text-[12px] leading-snug text-grey-70">
                        <span className="text-grey-80">{s.label}</span> - {s.detail}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
