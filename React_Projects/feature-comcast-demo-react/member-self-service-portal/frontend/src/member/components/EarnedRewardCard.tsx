import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, Gift } from 'lucide-react';
import type { EarnedReward } from '@/services/rcx/types';
import { fmtDateLong } from '@/lib/utils';

export function EarnedRewardCard({ reward: r, index = 0 }: { reward: EarnedReward; index?: number }) {
  const [copied, setCopied] = useState(false);

  const [isCopied, setIsCopied] = useState(false);

  const copy = () => {
    navigator.clipboard?.writeText(r.code).catch(() => {});
    setCopied(true);
    setIsCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <>
      {copied && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.45,
            delay: index * 0.06,
            ease: [0.2, 0.7, 0.3, 1],
          }}
          className="flex flex-col overflow-hidden rounded-lg bg-white shadow-xfin transion-all hover:shadow-xfinLg"
        >
          <div className="relative h-28 overflow-hidden bg-grey-10">
            {r.imageUrl ? (
              <img
                src={r.imageUrl}
                alt={r.name}
                loading="lazy"
                className="overflow-hidden"
              />
            ) : (
              <div className="grid h-full place-items-center text-grey-30">
                <Gift size={22} />
              </div>
            )}
            <span className="chip absolute left-3 top-3 bg-purple-60 px-2 py-1 text-[10.5px] font-medium text-white">
              Earned Points
            </span>
          </div>

          <div className="flex flex-1 flex-col gap-3 p-5 items-center justify-between">
            <div>
              <h3 className="t-h4 text-grey-90">{r.name}</h3>
              <p className="t-sm mt-1 line-clamp-2 text-grey-50">
                {r.description}
              </p>
            </div>

            <button
              onClick={copy}
              className="col-5 flex-center group flex items-center justify-between gap-3 rounded-base border border-line bg-grey-5 px-3.5 py-2.5 text-left transition-colors hover:border-grey-30"
            >
              <span className="num truncate font-mono text-[13px] tracking-[.08em] text-grey-90">
                {r.code}
              </span>
              {copied ? (
                <Check size={14} className="shrink-0 text-purple-60" />
              ) : (
                <Copy
                  size={13}
                  className="shrink-0 text-grey-40 group-hover:text-grey-70"
                />
              )}
            </button>

            <div className="mt-auto flex items-center justify-between text-[11px] text-grey-50">
              <span>
                {r.usesLeft} use{r.usesLeft === 1 ? "" : "s"} left
              </span>
              <span>
                {r.expiresOn
                  ? `Expires ${fmtDateLong(r.expiresOn)}`
                  : "No expiration"}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </>
  );
}
