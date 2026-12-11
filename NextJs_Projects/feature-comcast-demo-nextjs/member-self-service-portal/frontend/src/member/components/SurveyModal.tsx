import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Check, Loader2, ChevronLeft } from 'lucide-react';
import type { Survey } from '@/services/rcx/types';

export function SurveyModal({ survey, onClose, onSubmit }: {
  survey: Survey;
  onClose: () => void;
  onSubmit: () => Promise<void>;
}) {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const q = survey.questions[i];
  const last = i === survey.questions.length - 1;
  const answered = answers[q.id] != null;

  const next = async () => {
    if (!last) { setI((n) => n + 1); return; }
    setSubmitting(true);
    await onSubmit();
    setSubmitting(false);
    setDone(true);
  };

  return (
    <motion.div className="fixed inset-0 z-[60] grid place-items-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-grey-90/45 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 18, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: .32, ease: [.2, .7, .3, 1] }}
        className="relative w-full max-w-[480px] overflow-hidden rounded-xl bg-white shadow-xfinLg"
      >
        <button onClick={onClose} aria-label="Close"
          className="absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full text-grey-50 hover:bg-grey-10 hover:text-grey-90">
          <X size={16} />
        </button>

        {!done ? (
          <>
            <div className="border-b border-line px-7 pb-5 pt-7">
              <div className="mb-3 flex items-center gap-1.5">
                {survey.questions.map((_, idx) => (
                  <span key={idx} className="h-1.5 flex-1 rounded-pill"
                    style={{ background: idx <= i ? '#5a23b9' : '#ececf2' }} />
                ))}
              </div>
              <div className="micro text-grey-50">Question {i + 1} of {survey.questions.length}</div>
            </div>

            <div className="p-7">
              <AnimatePresence mode="wait">
                <motion.div key={q.id} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -14 }} transition={{ duration: .25 }}>
                  <h3 className="t-h4 mb-5 text-grey-90">{q.prompt}</h3>

                  {q.kind === 'choice' && (
                    <div className="space-y-2">
                      {q.options?.map((opt) => {
                        const on = answers[q.id] === opt;
                        return (
                          <button key={opt}
                            onClick={() => setAnswers((a) => ({ ...a, [q.id]: opt }))}
                            className={`flex w-full items-center justify-between rounded-base border px-4 py-3 text-left text-[13.5px] transition-colors ${
                              on ? 'border-purple-50 bg-purple-5 font-medium text-purple-60' : 'border-line text-grey-70 hover:border-grey-30'
                            }`}
                          >
                            {opt}
                            {on && <Check size={15} className="text-purple-60" />}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {q.kind === 'rating' && (
                    <div className="flex justify-center gap-2 py-3">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button key={n} onClick={() => setAnswers((a) => ({ ...a, [q.id]: n }))}
                          className="transition-transform hover:scale-110">
                          <Star size={30} fill={(answers[q.id] as number) >= n ? '#5a23b9' : 'none'}
                            stroke={(answers[q.id] as number) >= n ? '#5a23b9' : '#b1b1bd'} strokeWidth={1.6} />
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="mt-7 flex items-center gap-3">
                {i > 0 && (
                  <button onClick={() => setI((n) => n - 1)} className="btn-outline px-4">
                    <ChevronLeft size={15} />
                  </button>
                )}
                <button onClick={next} disabled={!answered || submitting} className="btn-accent flex-1 disabled:opacity-40">
                  {submitting ? <Loader2 size={15} className="animate-spin" /> : last ? 'Submit' : 'Next'}
                </button>
              </div>
            </div>
          </>
        ) : (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5 p-9 text-center">
            <motion.div
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }}
              className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-purple-50"
            >
              <Check size={26} color="#fff" />
            </motion.div>
            <div>
              <h3 className="t-h3 text-grey-90">Thanks for the feedback</h3>
              <p className="t-sm mt-1.5 text-grey-50">
                {survey.reward.toLocaleString()} points have been added to your balance.
              </p>
            </div>
            <button onClick={onClose} className="btn-outline w-full">Close</button>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}
