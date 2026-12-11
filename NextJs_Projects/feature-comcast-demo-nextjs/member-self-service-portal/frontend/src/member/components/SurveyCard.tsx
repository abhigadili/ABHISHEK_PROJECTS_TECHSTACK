import { motion } from 'framer-motion';
import { ClipboardList, Clock, Check } from 'lucide-react';
import type { Survey } from '@/services/rcx/types';

export function SurveyCard({ survey, done, onStart }: {
  survey: Survey;
  done: boolean;
  onStart: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: .4, ease: [.2, .7, .3, 1] }}
      className="card relative max-w-[520px] overflow-hidden"
    >
      <div className="relative px-7 pb-6 pt-7 text-white bg-expressive-br">
        <div className="grid h-11 w-11 place-items-center rounded-full bg-white/15 ring-1 ring-white/25">
          <ClipboardList size={19} />
        </div>
        <h2 className="t-h2 mt-4 leading-tight">{survey.title}</h2>
        <p className="t-sm mt-2 text-white/75">{survey.description}</p>
      </div>

      <div className="p-7">
        <div className="mb-5 flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-[13px] text-grey-60">
            <Clock size={13} />{survey.minutes} min
          </div>
          <div className="flex items-center gap-1.5 text-[13px] font-medium text-purple-60">
            Earn {survey.reward.toLocaleString()} points
          </div>
        </div>

        {done ? (
          <div className="flex items-center justify-center gap-2 rounded-pill bg-green-5 py-2.5 text-[13.5px] font-medium text-green-60">
            <Check size={15} /> Completed - thanks for the feedback
          </div>
        ) : (
          <button onClick={onStart} className="btn-accent w-full">
            Start survey
          </button>
        )}
      </div>
    </motion.div>
  );
}
